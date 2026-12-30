// Editor-only, one-shot receipt for the selected native mesh component.
#pragma once

#include "CoreMinimal.h"

class AStaticMeshActor;
class UStaticMesh;
class UStaticMeshComponent;
class UTransactor;
class ULevel;
class UWorld;

enum class EMeshOperation : uint8 { ReceivesDecals, ShadowTwoSided, MeshCastShadow };

class FOptimizeMeshEdit final
{
public:
	explicit FOptimizeMeshEdit(EMeshOperation InOperation = EMeshOperation::ReceivesDecals) : Operation(InOperation) {}
	bool IsTwoSided() const { return Operation == EMeshOperation::ShadowTwoSided; }
	bool IsCastShadow() const { return Operation == EMeshOperation::MeshCastShadow; }
	bool IsOn(const UStaticMeshComponent& Component) const;
	const TCHAR* Check() const { return IsCastShadow() ? TEXT("SM17") : IsTwoSided() ? TEXT("SM09") : TEXT("SM19"); }
	const TCHAR* Property() const { return IsCastShadow() ? TEXT("CastShadow") : IsTwoSided() ? TEXT("bCastShadowAsTwoSided") : TEXT("bReceivesDecals"); }
	const TCHAR* Label() const { return IsCastShadow() ? TEXT("Cast Shadow") : IsTwoSided() ? TEXT("Shadow Two Sided") : TEXT("Receives Decals"); }
	bool Bind(AStaticMeshActor* SelectedActor, UTransactor& Buffer);
	bool Apply();
	bool Undo();
	bool Ready(bool bUndo) const;
	FGuid Id() const { return TransactionId; }
	const FString& Error() const { return Failure; }

private:
	bool MatchesControls(const UStaticMeshComponent& Component) const;
	bool Validate(bool bExpectedOn) const;
	bool CheckRecord() const;
	bool HistoryMatches(int32 Added, int32 Undone = 0) const;
	bool Fail(const TCHAR* Reason);

	TWeakObjectPtr<AStaticMeshActor> Actor;
	TWeakObjectPtr<UStaticMeshComponent> Target;
	TWeakObjectPtr<UStaticMesh> Asset;
	TWeakObjectPtr<UWorld> World;
	TWeakObjectPtr<ULevel> Level;
	TWeakObjectPtr<UPackage> Package;
	TWeakObjectPtr<UTransactor> History;
	TArray<FGuid> Earlier;
	FGuid ActorId;
	FString ActorPath;
	FString ComponentPath;
	FString AssetPath;
	FTransform Transform;
	EMeshOperation Operation;
	bool bReceives = false;
	bool bCastsShadow = false;
	bool bTwoSided = false;
	FGuid TransactionId;
	FString Failure;
	bool bApplied = false;
	bool bBusy = false;
};
