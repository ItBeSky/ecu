// Editor-only, one-shot receipt for the selected native light.
#pragma once

#include "CoreMinimal.h"
#include "Misc/TransactionCommon.h"

class FJsonObject;
class APointLight;
class UPointLightComponent;
class UTransactor;
class ULevel;
class UWorld;

enum class EOptimizeLightOperation : uint8 { DrawDistance, CastShadows };

class FOptimizeLightEdit final
{
public:
	explicit FOptimizeLightEdit(EOptimizeLightOperation InOperation) : Operation(InOperation) {}
	bool IsShadowEdit() const { return Operation == EOptimizeLightOperation::CastShadows; }
	const TCHAR* Check() const { return IsShadowEdit() ? TEXT("L03") : TEXT("L01"); }
	const TCHAR* Property() const { return IsShadowEdit() ? TEXT("CastShadows") : TEXT("MaxDrawDistance"); }
	bool Bind(APointLight* SelectedActor, UTransactor& Buffer, TOptional<double> Requested);
	static APointLight* Selected();
	static void ReadSelection(FJsonObject& Data);
	bool Confirm(bool bUndo) const;
	bool Ready(bool bUndo) const;
	void DescribePreview(FJsonObject& Data) const;
	bool Apply();
	bool Undo();
	FGuid Id() const { return TransactionId; }
	const FString& Error() const { return Failure; }

private:
	static bool ReadScaling(float& Scale, bool& bLegacyFade);
	bool BindSettings(TOptional<double> Requested);
	FProperty* EditField() const;
	bool ExpectedValue(const UPointLightComponent& Part, bool bOriginal) const;
	bool WriteSetting();
	bool Validate(bool bOriginal, int32 Undone = 0) const;
	bool MatchesControls(const UPointLightComponent& Part) const;
	bool CheckRecord() const;
	bool HistoryMatches(int32 Added, int32 Undone = 0) const;
	bool Fail(const TCHAR* Reason);

	TWeakObjectPtr<APointLight> Actor;
	TWeakObjectPtr<UPointLightComponent> Target;
	EOptimizeLightOperation Operation;
	float Distance = 0.f;
	float OriginalDistance = 0.f;
	bool bDynamic = false;
	bool bStatic = false;
	bool bDeep = false;
	bool bVolumetric = false;
	uint8 RayMode = 0;
	float Fade = 0.f;
	float DrawScale = 0.f;
	bool bLegacy = false;
	float Intensity = 0.f;
	float Radius = 0.f;
	FColor Color = FColor::Black;
	bool bShadows = false;
	FString ActorPath;
	FString ComponentPath;
	FTransform Transform;
	FLinearColor Brightness = FLinearColor::Black;
	UE::Transaction::FDiffableObject Baseline;
	UE::Transaction::FDiffableObject AppliedState;
	bool Unchanged(bool bAfter) const;
	TWeakObjectPtr<UWorld> World;
	TWeakObjectPtr<ULevel> Level;
	TWeakObjectPtr<UPackage> Package;
	TWeakObjectPtr<UTransactor> History;
	TArray<FGuid> Earlier;
	FGuid ActorId;
	FGuid TransactionId;
	FString Failure;
	bool bApplied = false;
	bool bBusy = false;
};
