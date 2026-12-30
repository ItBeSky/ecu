#pragma once

#include "CoreMinimal.h"
#include "ToolsetRegistry/ToolsetDefinition.h"
#include "ECUOptimizeLevelToolset.generated.h"

/** Confirmed ECU level changes for one selected component. Only SM19, SM09, SM17, L01 and L03 are supported. Never saves. */
UCLASS(BlueprintType, Hidden)
class UECUOptimizeLevelToolset final : public UToolsetDefinition
{
	GENERATED_BODY()

public:
	/** Read the selected target or the outcome of one confirmation. No edits.
	 * @param RequestId Empty for the current selection, or the ID returned by a pending request. */
	UFUNCTION(meta = (AICallable, AIAccessMode = "Read"), Category = "ECU Optimize Level")
	static FString InspectChange(const FString& RequestId);

	/** Bind a short-lived read-only preview of disabling Receives Decals (SM19), Shadow Two Sided (SM09) mesh Cast Shadow (SM17) or point light Cast Shadows (L03) on one selected component.
	 * @param CheckId Only SM19, SM09, SM17 and L03 are supported. */
	UFUNCTION(meta = (AICallable, AIAccessMode = "Read"), Category = "ECU Optimize Level")
	static FString PreviewSelected(const FString& CheckId);

	/** Bind a read-only L01 preview for one selected native movable point light with unlimited draw distance.
	 * @param Distance Explicit positive draw distance in UE units. Must accommodate the existing fade range. */
	UFUNCTION(meta = (AICallable, AIAccessMode = "Read"), Category = "ECU Optimize Level")
	static FString PreviewLightDistance(double Distance);

	/** Request the separately confirmed previewed change for one selected component. Never saves.
	 * @param Reference Current preview identifier issued by this editor.
	 */
	UFUNCTION(meta = (AICallable, AIAccessMode = "Write"), Category = "ECU Optimize Level")
	static FString ApplyChange(const FString& Reference);

	/** Request confirmation to undo only this editor's most recent verified component change.
	 * @param Transaction Identifier from the live Apply receipt.
	 */
	UFUNCTION(meta = (AICallable, AIAccessMode = "Write"), Category = "ECU Optimize Level")
	static FString UndoChange(const FString& Transaction);
};
