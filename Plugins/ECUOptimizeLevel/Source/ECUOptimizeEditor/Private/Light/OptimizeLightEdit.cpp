#include "OptimizeLightEdit.h"

#include "HAL/FileManager.h"
#include "Misc/PackageName.h"
#include "Modules/ModuleManager.h"

#include "Components/PointLightComponent.h"
#include "Editor.h"
#include "Editor/Transactor.h"
#include "Engine/Level.h"
#include "Engine/PointLight.h"
#include "Engine/World.h"
#include "LevelUtils.h"
#include "Misc/TransactionObjectEvent.h"
#include "ScopedTransaction.h"
#include "UObject/UnrealType.h"

namespace
{
bool LightMapEditable(const UPackage* Package)
{
	if (!Package || !Package->GetName().StartsWith(TEXT("/Game/"))) { return false; }
	FString Filename;
	return FPackageName::TryConvertLongPackageNameToFilename(Package->GetName(), Filename, FPackageName::GetMapPackageExtension())
		&& IFileManager::Get().FileExists(*Filename) && !IFileManager::Get().IsReadOnly(*Filename)
		&& !FModuleManager::Get().IsModuleLoaded(TEXT("MultiUserClient"));
}

// UE normalizes these other fields even on an unrelated light notification.
bool StableLightFields(const UPointLightComponent& Part)
{
	const auto Nonnegative = [](float Value){ return FMath::IsFinite(Value) && Value >= 0.f; };
	const auto UnitRange = [](float Value){ return Value >= 0.f && Value <= 1.f; };
	return FMath::IsFinite(Part.LightFalloffExponent) && Part.LightFalloffExponent >= UE_KINDA_SMALL_NUMBER
		&& Nonnegative(Part.SourceRadius) && Nonnegative(Part.SoftSourceRadius) && Nonnegative(Part.SourceLength)
		&& UnitRange(Part.InverseExposureBlend) && UnitRange(Part.SpecularScale) && UnitRange(Part.DiffuseScale)
		&& (Part.bUseInverseSquaredFalloff || Part.IntensityUnits == ELightUnits::Unitless)
		&& Nonnegative(Part.LightmassSettings.IndirectLightingSaturation)
		&& Part.LightmassSettings.ShadowExponent >= 0.5f && Part.LightmassSettings.ShadowExponent <= 8.f
		&& !Part.StashedLightFunctionMaterial;
}

bool LightEditorReady()
{
	return IsInGameThread() && GEditor && !GEditor->PlayWorld && !GIsTransacting && !GUndo
		&& !IsGarbageCollecting() && !UE::IsSavingPackage() && GEditor->CanTransact()
		&& !GEditor->IsTransactionActive() && !GEditor->GetSelectedComponentCount();
}
}

bool FOptimizeLightEdit::Fail(const TCHAR* Reason)
{
	Failure = Reason;
	return false;
}

bool FOptimizeLightEdit::Bind(APointLight* SelectedActor, UTransactor& Buffer, TOptional<double> Requested)
{
	if (!LightEditorReady() || !IsValid(SelectedActor) || ActorId.IsValid()
		|| &Buffer != GEditor->Trans.Get() || Buffer.GetUndoCount() != 0)
	{
		return Fail(TEXT("Expected the current idle history with no pending redo"));
	}
	Actor = SelectedActor;
	ActorId = SelectedActor->GetActorGuid();
	Target = Cast<UPointLightComponent>(SelectedActor->GetLightComponent());
	World = SelectedActor->GetWorld();
	Level = SelectedActor->GetLevel();
	Package = SelectedActor->GetPackage();
	History = &Buffer;
	for (int32 Index = 0; Index < Buffer.GetQueueLength(); ++Index)
	{
		const FTransaction* Entry = Buffer.GetTransaction(Index);
		if (!Entry || !Entry->GetId().IsValid())
		{
			return Fail(TEXT("Cannot bind the current transaction history"));
		}
		Earlier.Add(Entry->GetId());
	}
	if (!BindSettings(Requested)) { return false; }
	if (Target->LightGuid.IsValid() || Target->OriginalLightGuid.IsValid())
	{
		return Fail(TEXT("Editing this light could change precomputed lighting IDs"));
	}
	ActorPath = SelectedActor->GetPathName();
	ComponentPath = Target->GetPathName();
	Transform = Target->GetComponentTransform();
	Intensity = Target->Intensity;
	Radius = Target->AttenuationRadius;
	Color = Target->LightColor;
	Brightness = Target->GetColoredLightBrightness();
	if (!Validate(true)) { return Fail(TEXT("Expected a selected contributing movable light in a clean editable level")); }
	Baseline = UE::Transaction::DiffUtil::GetDiffableObject(Target.Get());
	return true;
}

bool FOptimizeLightEdit::MatchesControls(const UPointLightComponent& Part) const
{
	float Scale = 0.f;
	bool bLegacyNow = false;
	// UE skips near-black lights and lights with no view channels, even with visibility enabled.
	if (IsShadowEdit() && (Part.ViewLightingChannels.GetMaskForStruct() == 0
		|| Part.GetColoredLightBrightness() != Brightness || Brightness.IsAlmostBlack()))
	{
		return false;
	}
	return Actor.IsValid() && Actor->GetPathName() == ActorPath && !Actor->GetAttachParentActor()
		&& !Actor->IsHidden() && !Actor->IsTemporarilyHiddenInEditor() && Actor->GetRootComponent() == &Part
		&& Part.GetPathName() == ComponentPath && Part.GetComponentTransform().Equals(Transform)
		&& Part.Mobility == EComponentMobility::Movable && Part.IsVisible() && !Part.bHiddenInGame && Part.bAffectsWorld
		&& FMath::IsFinite(Intensity) && Intensity > 0.f && Part.Intensity == Intensity
		&& FMath::IsFinite(Radius) && Radius > 0.f && Part.AttenuationRadius == Radius
		&& Part.LightColor == Color && (Color.R || Color.G || Color.B)
		&& !Part.LightGuid.IsValid() && !Part.OriginalLightGuid.IsValid() && Part.MaxDistanceFadeRange == Fade
		&& ReadScaling(Scale,bLegacyNow) && Scale == DrawScale && bLegacyNow == bLegacy;
}

bool FOptimizeLightEdit::Validate(bool bOriginal, int32 Undone) const
{
	if (!LightEditorReady() || !History.IsValid() || History.Get() != GEditor->Trans.Get()
		|| History->GetUndoCount() != Undone || !World.IsValid() || !Level.IsValid() || !Package.IsValid()
		|| World.Get() != GEditor->GetEditorWorldContext().World() || World->WorldType != EWorldType::Editor
		|| Level.Get() != World->GetCurrentLevel() || Level.Get() != World->PersistentLevel
		|| FLevelUtils::IsLevelLocked(Level.Get()) || Level->GetPackage() != Package.Get()
		|| Package->IsDirty() != !bOriginal || !LightMapEditable(Package.Get()))
	{
		return false;
	}
	if (!Actor.IsValid() || !ActorId.IsValid() || Actor->GetActorGuid() != ActorId
		|| Actor->GetClass() != APointLight::StaticClass() || !Actor->IsEditable()
		|| Actor->IsTemplate() || Actor->IsPackageExternal() || Actor->IsChildActor()
		|| Actor->GetLevel() != Level.Get() || Actor->GetPackage() != Package.Get()
		|| !Actor->IsSelected() || GEditor->GetSelectedActorCount() != 1)
	{
		return false;
	}
	UPointLightComponent* Component = Target.Get();
	const FProperty* Field = EditField();
	return Component && Component == Actor->GetLightComponent() && Component->GetOwner() == Actor.Get()
		&& Component->GetClass() == UPointLightComponent::StaticClass()
		&& Component->CreationMethod == EComponentCreationMethod::Native && !Component->IsTemplate()
		&& Component->IsRegistered() && Component->ShouldRender() && Component->ShouldComponentAddToScene()
		&& FMath::IsFinite(Brightness.R) && FMath::IsFinite(Brightness.G) && FMath::IsFinite(Brightness.B)
		&& (Brightness.R > 0.f || Brightness.G > 0.f || Brightness.B > 0.f)
		&& Component->GetColoredLightBrightness() == Brightness && StableLightFields(*Component)
		&& Component->GetPackage() == Package.Get()
		&& Component->HasAnyFlags(RF_Transactional) && Component->Mobility == EComponentMobility::Movable
		&& MatchesControls(*Component)
		&& Field && Field->HasAnyPropertyFlags(CPF_Edit) && Component->CanEditChange(Field)
		&& ExpectedValue(*Component,bOriginal);
}

bool FOptimizeLightEdit::HistoryMatches(int32 Added, int32 Undone) const
{
	if (!History.IsValid() || History.Get() != GEditor->Trans.Get()
		|| History->GetQueueLength() != Earlier.Num() + Added || History->GetUndoCount() != Undone)
	{
		return false;
	}
	for (int32 Index = 0; Index < Earlier.Num(); ++Index)
	{
		const FTransaction* Entry = History->GetTransaction(Index);
		if (!Entry || Entry->GetId() != Earlier[Index])
		{
			return false;
		}
	}
	return true;
}

// Require one new transaction with one property change. Never search past the top.
bool FOptimizeLightEdit::CheckRecord() const
{
	if (!TransactionId.IsValid() || Earlier.Contains(TransactionId) || !Target.IsValid()
		|| !Package.IsValid() || !HistoryMatches(1))
	{
		return false;
	}
	const FTransaction* Record = History->GetTransaction(Earlier.Num());
	if (!Record || Record->GetId() != TransactionId || Record->HasExpired()
		|| Record->GetPrimaryObject() != Target.Get() || !Record->ContainsObject(Target.Get()))
	{
		return false;
	}
	// The clean map becomes dirty on Modify(). UE 5.9 UPackage::SetDirtyFlag captures
	// the package in the same transaction so Undo can restore its previous dirty state.
	if (Record->GetRecordCount() != 2 || Target->GetPackage() != Package.Get()
		|| !Package->IsDirty() || !Record->ContainsObject(Package.Get()))
	{
		return false;
	}
	const FTransactionDiff Diff = Record->GetHistoricDiff();
	const TSharedPtr<FTransactionObjectEvent>* Found = Diff.DiffMap.Find(FName(*Target->GetPathName()));
	if (Diff.DiffMap.Num() != 1 || !Found || !Found->IsValid() || (*Found)->HasNonPropertyChanges())
	{
		return false;
	}
	const TArray<FName>& Changed = (*Found)->GetChangedProperties();
	const FProperty* Field = EditField();
	return Field && Changed.Num() == 1 && Changed[0] == Field->GetFName();
}

// A live transaction is insufficient if another tool changed the component outside Undo history.
bool FOptimizeLightEdit::Unchanged(bool bAfter) const
{
	return Target.IsValid() && !UE::Transaction::DiffUtil::GenerateObjectDiff(bAfter ? AppliedState : Baseline,
		UE::Transaction::DiffUtil::GetDiffableObject(Target.Get())).HasChanged();
}

bool FOptimizeLightEdit::Ready(bool bUndo) const
{
	if (bBusy || bUndo != bApplied || !Validate(!bUndo) || !Unchanged(bUndo)) { return false; }
	return bUndo ? History->CanUndo() && CheckRecord() : !TransactionId.IsValid() && HistoryMatches(0);
}

bool FOptimizeLightEdit::Apply()
{
	if (bBusy || TransactionId.IsValid() || !Validate(true) || !HistoryMatches(0))
	{
		return Fail(TEXT("Stale light, package, or history"));
	}
	TGuardValue<bool> Guard(bBusy, true);
	if (!WriteSetting()) { return false; }
	if (!Validate(false) || !CheckRecord())
	{
		return Fail(TEXT("Expected one transaction with the light, its map package and only the previewed property changed"));
	}
	AppliedState = UE::Transaction::DiffUtil::GetDiffableObject(Target.Get());
	bApplied = true;
	return true;
}

bool FOptimizeLightEdit::WriteSetting()
{
	UPointLightComponent* Component = Target.Get();
	FProperty* Field = EditField();
	{
		const FText Title = IsShadowEdit() ? NSLOCTEXT("ECUOptimizeLevel", "LightShadows", "Disable Light Cast Shadows")
			: NSLOCTEXT("ECUOptimizeLevel", "Limit", "Set Light Max Draw Distance");
		FScopedTransaction Transaction(TEXT("ECUOptimizeLevel"),Title,Component);
		if (!Transaction.IsOutstanding() || !GUndo)
		{
			return Fail(TEXT("Could not start a distinct editor transaction"));
		}
		TransactionId = GUndo->GetContext().TransactionId;
		if (!TransactionId.IsValid() || !Component->Modify() || !GUndo || !GUndo->ContainsObject(Component))
		{
			return Fail(TEXT("Could not record the original light"));
		}
		Component = Target.Get();
		if (!Component) { return Fail(TEXT("Light disappeared before notification")); }
		Component->PreEditChange(Field);
		// PreEditChange temporarily unregisters the component. Recheck identity and expected value after callbacks.
		Component = Target.Get();
		if (!Component) { return Fail(TEXT("Light disappeared during notification")); }
		const bool bStillMatches = Actor.IsValid() && !GEditor->PlayWorld && !GEditor->GetSelectedComponentCount()
			&& Actor->GetActorGuid() == ActorId && Actor->GetLightComponent() == Component
			&& Actor->IsSelected() && GEditor->GetSelectedActorCount() == 1
			&& World.Get() == GEditor->GetEditorWorldContext().World() && Actor->GetLevel() == Level.Get()
			&& Component->GetPackage() == Package.Get() && Component->MaxDistanceFadeRange == Fade
			&& ExpectedValue(*Component,true) && MatchesControls(*Component)
			&& History.Get() == GEditor->Trans.Get()
			&& GUndo && GUndo->GetContext().TransactionId == TransactionId;
		if (bStillMatches)
		{
			if (IsShadowEdit()) { Component->SetCastShadows(false); }
			else { Component->SetMaxDrawDistance(Distance); }
		}
		FPropertyChangedEvent Event(Field, bStillMatches ? EPropertyChangeType::ValueSet : EPropertyChangeType::Unspecified);
		Component = Target.Get();
		if (!Component) { return Fail(TEXT("Light disappeared after the change")); }
		Component->PostEditChangeProperty(Event);
		if (!bStillMatches)
		{
			return Fail(TEXT("Light changed while preparing the edit"));
		}
	}
	return true;
}

bool FOptimizeLightEdit::Undo()
{
	if (bBusy || !bApplied || !Validate(false))
	{
		return Fail(TEXT("Missing or stale light receipt"));
	}
	TGuardValue<bool> Guard(bBusy, true);
	const int32 Top = History->GetQueueLength() - History->GetUndoCount() - 1;
	const FTransaction* Current = Top >= 0 ? History->GetTransaction(Top) : nullptr;
	if (!Current || Current->GetId() != TransactionId)
	{
		return Fail(TEXT("Transaction is no longer on top"));
	}
	// UE can skip expired entries. Never yield, search backwards or retry after issuing undo.
	if (!History->CanUndo() || !CheckRecord())
	{
		return Fail(TEXT("The light transaction is no longer safe to undo"));
	}
	bApplied = false;
	if (!GEditor->UndoTransaction() || !Validate(true,1) || !Unchanged(false)
		|| !HistoryMatches(1, 1) || !History->GetTransaction(Earlier.Num())
		|| History->GetTransaction(Earlier.Num())->GetId() != TransactionId)
	{
		return Fail(TEXT("Could not confirm Undo. Inspect the editor before any further action"));
	}
	return true;
}
