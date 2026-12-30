using UnrealBuildTool;

public class ECUOptimizeToolsets : ModuleRules
{
	public ECUOptimizeToolsets(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
		PrivateDependencyModuleNames.AddRange(new string[] {
			"Core", "CoreUObject", "Engine", "ECUOptimizeEditor", "ToolsetRegistry", "ToolsetCore"
		});
	}
}
