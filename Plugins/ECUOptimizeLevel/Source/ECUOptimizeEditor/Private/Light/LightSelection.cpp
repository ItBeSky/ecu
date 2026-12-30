#include "OptimizeLightEdit.h"

#include "Components/PointLightComponent.h"
#include "Dom/JsonObject.h"
#include "Editor.h"
#include "Engine/Level.h"
#include "Engine/PointLight.h"
#include "Engine/World.h"
#include "Misc/MessageDialog.h"
#include "HAL/IConsoleManager.h"
#include "Selection.h"

bool FOptimizeLightEdit::ReadScaling(float& Scale, bool& bLegacy)
{
	IConsoleManager& Console = IConsoleManager::Get();
	const IConsoleVariable* Multiplier = Console.FindConsoleVariable(TEXT("r.LightMaxDrawDistanceScale"));
	const IConsoleVariable* Legacy = Console.FindConsoleVariable(TEXT("r.LightMaxDrawDistanceScale.UseLegacyFadeBehavior_WillBeRemoved"));
	if (!Multiplier || !Legacy) { return false; }
	Scale = Multiplier->GetFloat();
	bLegacy = Legacy->GetInt() != 0;
	return FMath::IsFinite(Scale) && Scale > 0.f;
}

APointLight* FOptimizeLightEdit::Selected()
{
	if (!GEditor || GEditor->PlayWorld || GEditor->GetSelectedActorCount() != 1
		|| GEditor->GetSelectedComponentCount() || !GEditor->GetSelectedActors()) { return nullptr; }
	return GEditor->GetSelectedActors()->GetTop<APointLight>();
}

void FOptimizeLightEdit::ReadSelection(FJsonObject& Data)
{
	APointLight* Owner = Selected();
	UPointLightComponent* Part = IsValid(Owner) ? Cast<UPointLightComponent>(Owner->GetLightComponent()) : nullptr;
	if (!IsValid(Part) || !Owner->GetWorld() || !Owner->GetLevel()) { return; }
	Data.SetStringField(TEXT("world"),Owner->GetWorld()->GetPathName());
	Data.SetStringField(TEXT("level"),Owner->GetLevel()->GetPathName());
	Data.SetStringField(TEXT("package"),Part->GetPackage()->GetName());
	Data.SetStringField(TEXT("actor"),Owner->GetPathName());
	Data.SetStringField(TEXT("actorGuid"),Owner->GetActorGuid().ToString());
	Data.SetStringField(TEXT("component"),Part->GetPathName());
	Data.SetStringField(TEXT("lightGuid"),Part->LightGuid.ToString());
	Data.SetStringField(TEXT("originalLightGuid"),Part->OriginalLightGuid.ToString());
	Data.SetStringField(TEXT("mobility"),Part->Mobility == EComponentMobility::Movable ? TEXT("Movable")
		: Part->Mobility == EComponentMobility::Stationary ? TEXT("Stationary") : TEXT("Static"));
	Data.SetBoolField(TEXT("castShadows"),Part->CastShadows);
	Data.SetBoolField(TEXT("dynamicShadows"),Part->CastDynamicShadows);
	Data.SetBoolField(TEXT("staticShadows"),Part->CastStaticShadows);
	Data.SetBoolField(TEXT("volumetricShadow"),Part->bCastVolumetricShadow);
	Data.SetBoolField(TEXT("deepShadow"),Part->bCastDeepShadow);
	Data.SetNumberField(TEXT("rayMode"),Part->CastRaytracedShadow.GetValue());
	Data.SetBoolField(TEXT("bVisible"),Part->IsVisible());
	Data.SetBoolField(TEXT("bAffectsWorld"),Part->bAffectsWorld);
	Data.SetBoolField(TEXT("selected"),Owner->IsSelected());
	Data.SetBoolField(TEXT("dirty"),Part->GetPackage()->IsDirty());
	if (FMath::IsFinite(Part->Intensity)) { Data.SetNumberField(TEXT("intensity"),Part->Intensity); }
	if (FMath::IsFinite(Part->AttenuationRadius)) { Data.SetNumberField(TEXT("radius"),Part->AttenuationRadius); }
	if (FMath::IsFinite(Part->MaxDrawDistance)) { Data.SetNumberField(TEXT("maxDrawDistance"),Part->MaxDrawDistance); }
	if (FMath::IsFinite(Part->MaxDistanceFadeRange)) { Data.SetNumberField(TEXT("maxDistanceFadeRange"),Part->MaxDistanceFadeRange); }
	float Scale = 0.f;
	bool bLegacyNow = false;
	if (ReadScaling(Scale,bLegacyNow))
	{
		Data.SetNumberField(TEXT("scale"),Scale);
		Data.SetBoolField(TEXT("legacyFade"),bLegacyNow);
	}
}

bool FOptimizeLightEdit::Confirm(bool bUndo) const
{
	if (GIsRunningUnattendedScript || !Target.IsValid() || !Package.IsValid()) { return false; }
	if (IsShadowEdit())
	{
		const FString Prompt = FString::Printf(
			TEXT("ECU L03 %s\n%s\nPackage %s\nCast Shadows %s on this point light only.\n")
			TEXT("Check the shadow and the illuminated reference surface.\n%s\nNo save. Continue?"),
			bUndo ? TEXT("Undo") : TEXT("Apply"), *ComponentPath, *Package->GetName(),
			bUndo ? TEXT("off to on") : TEXT("on to off"),
			bUndo ? *Id().ToString() : TEXT("Confirm that nearby objects may lose shadows from this light."));
		return FMessageDialog::Open(EAppMsgType::YesNo,EAppReturnType::No,FText::FromString(Prompt)) == EAppReturnType::Yes;
	}
	const FString Limit = FString::Printf(TEXT("%.9g"), Distance);
	const FString Question = FString::Printf(
		TEXT("ECU L01 %s\n%s\nPackage %s\nMax Draw Distance %s to %s UE units on this light only.\n")
		TEXT("Fade range %.9g and distance scale %.9g stay unchanged.\nCheck near, fade and far views for popping.\n%s\nNo save. Continue?"),
		bUndo ? TEXT("Undo") : TEXT("Apply"), *ComponentPath, *Package->GetName(),
		bUndo ? *Limit : TEXT("0 (unlimited)"), bUndo ? TEXT("0 (unlimited)") : *Limit,
		Fade, DrawScale, bUndo ? *Id().ToString() : TEXT("Confirm that distant lighting may disappear."));
	return FMessageDialog::Open(EAppMsgType::YesNo,EAppReturnType::No,FText::FromString(Question)) == EAppReturnType::Yes;
}
