// Copyright ECUOptimizeLevel authors. All Rights Reserved.

#include "Misc/AutomationTest.h"
#include "Modules/ModuleManager.h"

#if WITH_DEV_AUTOMATION_TESTS

IMPLEMENT_SIMPLE_AUTOMATION_TEST(
	FECUOptimizeEditorModuleIsLoadedTest,
	"ECUOptimizeLevel.ECUOptimizeEditor.Module.IsLoaded",
	EAutomationTestFlags::EditorContext | EAutomationTestFlags::ProductFilter)

bool FECUOptimizeEditorModuleIsLoadedTest::RunTest(const FString& Parameters)
{
	return TestTrue(TEXT("ECUOptimizeEditor is loaded"), FModuleManager::Get().IsModuleLoaded(TEXT("ECUOptimizeEditor")));
}

#endif // WITH_DEV_AUTOMATION_TESTS
