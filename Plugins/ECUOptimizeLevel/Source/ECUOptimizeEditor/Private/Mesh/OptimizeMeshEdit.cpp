#include "OptimizeMeshEdit.h"
#include "ClosedCaster.h"
#include "ECUOptimizeEditorLog.h"

#include "Components/StaticMeshComponent.h"
#include "Editor.h"
#include "Editor/Transactor.h"
#include "Engine/Level.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/World.h"
#include "LevelUtils.h"
#include "HAL/FileManager.h"
#include "Misc/PackageName.h"
#include "Modules/ModuleManager.h"
#include "ScopedTransaction.h"
#include "UObject/UnrealType.h"

namespace
{
bool EditableMap(const UPackage* Package)
{
	if (!Package || !Package->GetName().StartsWith(TEXT("/Game/"))) { return false; }
	FString Filename;
	return FPackageName::TryConvertLongPackageNameToFilename(Package->GetName(), Filename, FPackageName::GetMapPackageExtension())
		&& IFileManager::Get().FileExists(*Filename) && !IFileManager::Get().IsReadOnly(*Filename)
		&& !FModuleManager::Get().IsModuleLoaded(TEXT("MultiUserClient"));
}

bool EditorReady()
{
	return IsInGameThread() && GEditor && !GEditor->PlayWorld && !GIsTransacting && !GUndo
		&& !IsGarbageCollecting() && !UE::IsSavingPackage() && GEditor->CanTransact()
		&& !GEditor->IsTransactionActive() && !GEditor->GetSelectedComponentCount();
}
}

bool FOptimizeMeshEdit::Fail(const TCHAR* Reason)
{
	Failure = Reason;
	return false;
}

bool FOptimizeMeshEdit::Bind(AStaticMeshActor* SelectedActor, UTransactor& Buffer)
{
	if (!EditorReady() || !IsValid(SelectedActor) || ActorId.IsValid()
		|| &Buffer != GEditor->Trans.Get() || Buffer.GetUndoCount() != 0)
	{
		return Fail(TEXT("Expected the current idle history with no pending redo"));
	}
	Actor = SelectedActor;
	ActorId = SelectedActor->GetActorGuid();
	Target = SelectedActor->GetStaticMeshComponent();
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
	if (Target.IsValid())
	{
		Asset = Target->GetStaticMesh();
		ActorPath = SelectedActor->GetPathName();
		ComponentPath = Target->GetPathName();
		AssetPath = Asset.IsValid() ? Asset->GetPathName() : FString();
		Transform = Target->GetComponentTransform();
		bCastsShadow = Target->CastShadow;
		bReceives = Target->bReceivesDecals;
		bTwoSided = Target->bCastShadowAsTwoSided;
		if (IsCastShadow() && Target->bCastHiddenShadow) { return Fail(TEXT("Hidden shadow dependency")); }
		if (IsCastShadow() && (Target->bCastStaticShadow || Target->HasStaticLighting()))
		{ return Fail(TEXT("Static or baked shadow dependency")); }
		if ((IsTwoSided() || IsCastShadow()) && !bCastsShadow) { return Fail(TEXT("Cast Shadow is off")); }
		if (IsTwoSided() && !IsClosedCaster(*Target.Get())) { return Fail(TEXT("Cannot confirm closed shadow geometry")); }
	}
	return Validate(true) || Fail(TEXT("Select an eligible native movable mesh in a clean editable level"));
}

bool FOptimizeMeshEdit::IsOn(const UStaticMeshComponent& Component) const
{
	if (IsCastShadow()) { return Component.CastShadow; }
	return IsTwoSided() ? Component.bCastShadowAsTwoSided : Component.bReceivesDecals;
}

bool FOptimizeMeshEdit::MatchesControls(const UStaticMeshComponent& Component) const
{
	if (IsCastShadow())
	{
		// CastShadow is the edited field. Preserve all other shadow obligations across notifications.
		return Component.Mobility == EComponentMobility::Movable && Component.bCastDynamicShadow
			&& !Component.bCastHiddenShadow && !Component.bCastStaticShadow && !Component.HasStaticLighting()
			&& Component.bCastShadowAsTwoSided == bTwoSided && Component.bReceivesDecals == bReceives
			&& Component.IsVisible() && !Component.bHiddenInGame;
	}
	return Component.CastShadow == bCastsShadow && (!IsTwoSided() ||
		(bCastsShadow && Component.bCastDynamicShadow && Component.bReceivesDecals == bReceives
			&& IsClosedCaster(Component)));
}

bool FOptimizeMeshEdit::Validate(bool bExpectedOn) const
{
	if (!EditorReady() || !History.IsValid() || History.Get() != GEditor->Trans.Get()
		|| History->GetUndoCount() != 0 || !World.IsValid() || !Level.IsValid() || !Package.IsValid()
		|| World.Get() != GEditor->GetEditorWorldContext().World() || World->WorldType != EWorldType::Editor
		|| Level.Get() != World->GetCurrentLevel() || Level.Get() != World->PersistentLevel
		|| FLevelUtils::IsLevelLocked(Level.Get()) || Level->GetPackage() != Package.Get()
		|| Package->IsDirty() != !bExpectedOn || !EditableMap(Package.Get()))
	{
		return false;
	}
	if (!Actor.IsValid() || !ActorId.IsValid() || Actor->GetActorGuid() != ActorId
		|| Actor->GetClass() != AStaticMeshActor::StaticClass() || !Actor->IsEditable()
		|| Actor->IsTemplate() || Actor->IsPackageExternal() || Actor->IsChildActor()
		|| Actor->GetLevel() != Level.Get() || Actor->GetPackage() != Package.Get()
		|| Actor->IsHidden() || Actor->IsTemporarilyHiddenInEditor() || Actor->GetAttachParentActor()
		|| Actor->GetPathName() != ActorPath || Actor->GetRootComponent() != Target.Get()
		|| !Actor->IsSelected() || GEditor->GetSelectedActorCount() != 1)
	{
		return false;
	}
	UStaticMeshComponent* Component = Target.Get();
	const FBoolProperty* Field = FindFProperty<FBoolProperty>(UPrimitiveComponent::StaticClass(), Property());
	return Component && Component == Actor->GetStaticMeshComponent() && Component->GetOwner() == Actor.Get()
		&& Component->GetClass() == UStaticMeshComponent::StaticClass()
		&& Component->CreationMethod == EComponentCreationMethod::Native && !Component->IsTemplate()
		&& Component->IsRegistered() && Component->GetPackage() == Package.Get()
		&& Component->HasAnyFlags(RF_Transactional) && Component->Mobility == EComponentMobility::Movable
		&& Asset.IsValid() && Component->GetStaticMesh() == Asset.Get() && !Asset->GetPackage()->IsDirty()
		&& !Asset->IsCompiling() && Asset->GetPathName() == AssetPath && Component->GetPathName() == ComponentPath
		&& Component->IsVisible() && !Component->bHiddenInGame && MatchesControls(*Component)
		&& Component->GetComponentTransform().Equals(Transform)
		&& Field && Component->CanEditChange(Field) && Field->GetPropertyValue_InContainer(Component) == bExpectedOn;
}

bool FOptimizeMeshEdit::HistoryMatches(int32 Added, int32 Undone) const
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
bool FOptimizeMeshEdit::CheckRecord() const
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
	return Changed.Num() == 1 && Changed[0] == FName(Property());
}

bool FOptimizeMeshEdit::Ready(bool bUndo) const
{
	if (bBusy || bUndo != bApplied || !Validate(!bUndo)) { return false; }
	return bUndo ? History->CanUndo() && CheckRecord() : !TransactionId.IsValid() && HistoryMatches(0);
}

bool FOptimizeMeshEdit::Apply()
{
	if (bBusy || TransactionId.IsValid() || !Validate(true) || !HistoryMatches(0))
	{
		return Fail(TEXT("Stale component, package, or history"));
	}
	TGuardValue<bool> Guard(bBusy, true);
	UStaticMeshComponent* Component = Target.Get();
	FBoolProperty* Field = FindFProperty<FBoolProperty>(UPrimitiveComponent::StaticClass(), Property());
	{
		const FText Title = IsCastShadow() ? NSLOCTEXT("SM17", "Disable", "Disable Mesh Cast Shadow")
			: IsTwoSided() ? NSLOCTEXT("SM09", "Disable", "Disable Shadow Two Sided")
			: NSLOCTEXT("SM19", "Disable", "Disable Receives Decals");
		const TCHAR* Context = IsCastShadow() ? TEXT("ECUOptimizeLevelSM17")
			: IsTwoSided() ? TEXT("ECUOptimizeLevelSM09") : TEXT("ECUOptimizeLevelSM19");
		FScopedTransaction Transaction(Context, Title, Component);
		if (!Transaction.IsOutstanding() || !GUndo)
		{
			return Fail(TEXT("Could not start a distinct editor transaction"));
		}
		TransactionId = GUndo->GetContext().TransactionId;
		if (!TransactionId.IsValid() || Target.Get() != Component || !Component->Modify()
			|| Target.Get() != Component || !GUndo || !GUndo->ContainsObject(Component))
		{
			return Fail(TEXT("Could not record the original component"));
		}
		Component->PreEditChange(Field);
		// PreEditChange temporarily unregisters the component. Recheck identity and expected value after callbacks.
		Component = Target.Get();
		if (!Component)
		{
			return Fail(TEXT("Component was destroyed while preparing the edit"));
		}
		const bool bStillMatches = Actor.IsValid()
			&& (!IsCastShadow() || (!Actor->IsHidden() && !Actor->IsTemporarilyHiddenInEditor()))
			&& Actor->GetActorGuid() == ActorId && Actor->GetStaticMeshComponent() == Component
			&& Actor->IsSelected() && GEditor->GetSelectedActorCount() == 1
			&& World.Get() == GEditor->GetEditorWorldContext().World() && Actor->GetLevel() == Level.Get()
			&& Component->GetPackage() == Package.Get() && Asset.IsValid() && Component->GetStaticMesh() == Asset.Get()
			&& Component->GetComponentTransform().Equals(Transform) && MatchesControls(*Component)
			&& !Asset->GetPackage()->IsDirty() && !GEditor->PlayWorld && Actor->GetPathName() == ActorPath
			&& Field->GetPropertyValue_InContainer(Component) && History.Get() == GEditor->Trans.Get()
			&& GUndo && GUndo->GetContext().TransactionId == TransactionId;
		if (bStillMatches)
		{
			if (IsCastShadow()) { Component->CastShadow = false; }
			else if (IsTwoSided()) { Component->bCastShadowAsTwoSided = false; }
			else { Component->SetReceivesDecals(false); }
		}
		FPropertyChangedEvent Event(Field, bStillMatches ? EPropertyChangeType::ValueSet : EPropertyChangeType::Unspecified);
		Component = Target.Get();
		if (!Component) { return Fail(TEXT("Component disappeared before the change notification")); }
		Component->PostEditChangeProperty(Event);
		if (!bStillMatches)
		{
			return Fail(TEXT("Component changed while preparing the edit"));
		}
	}
	if (!Validate(false))
	{
		return Fail(TEXT("Mesh or editor state differs after the change"));
	}
	if (!CheckRecord())
	{
		return Fail(TEXT("Expected one component, its map package and only the previewed property"));
	}
	UE_LOG(LogECUOptimizeEditor, Display, TEXT("%s verified %s: %s.%s on -> off, package %s clean -> dirty"),
		Check(), *TransactionId.ToString(), *Target->GetPathName(), Property(), *Package->GetName());
	bApplied = true;
	return true;
}

bool FOptimizeMeshEdit::Undo()
{
	if (bBusy || !bApplied || !Validate(false))
	{
		return Fail(TEXT("Missing or stale edit receipt"));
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
		return Fail(TEXT("The mesh transaction is no longer safe to undo"));
	}
	bApplied = false;
	if (!GEditor->UndoTransaction() || !Target.IsValid() || !Actor.IsValid()
		|| Actor->GetStaticMeshComponent() != Target.Get() || !IsOn(*Target.Get())
		|| Actor->GetActorGuid() != ActorId || !Actor->IsSelected() || GEditor->GetSelectedActorCount() != 1
		|| !Asset.IsValid() || Target->GetStaticMesh() != Asset.Get() || Asset->GetPackage()->IsDirty()
		|| Target->GetPathName() != ComponentPath || !Target->GetComponentTransform().Equals(Transform)
		|| !MatchesControls(*Target.Get()) || !Package.IsValid() || Package->IsDirty()
		|| !HistoryMatches(1, 1) || !History->GetTransaction(Earlier.Num())
		|| History->GetTransaction(Earlier.Num())->GetId() != TransactionId)
	{
		return Fail(TEXT("Could not confirm Undo. Inspect the editor before any further action"));
	}
	return true;
}
