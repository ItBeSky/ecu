#pragma once

#include "CoreMinimal.h"

/** Access from the editor toolset. Live references never survive editor shutdown. */
class ECUOPTIMIZEEDITOR_API FOptimizeSession final
{
public:
	static void Start();
	static void Stop();
	static FString Inspect(const FString& RequestId);
	static FString Preview(const FString& CheckId);
	static FString PreviewLightDistance(double Distance);
	static FString Apply(const FString& Reference);
	static FString Undo(const FString& Transaction);
};
