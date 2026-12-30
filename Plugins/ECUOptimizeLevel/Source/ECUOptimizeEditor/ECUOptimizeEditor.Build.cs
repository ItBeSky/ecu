// Copyright ECUOptimizeLevel authors. All Rights Reserved.

using UnrealBuildTool;

public class ECUOptimizeEditor : ModuleRules
{
	public ECUOptimizeEditor(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

		PublicDependencyModuleNames.AddRange(new string[]
		{
			"Core"
		});

		PrivateDependencyModuleNames.AddRange(new string[]
		{
			"CoreUObject",
			"Engine",
			"Json",
			"UnrealEd"
		});
	}
}
