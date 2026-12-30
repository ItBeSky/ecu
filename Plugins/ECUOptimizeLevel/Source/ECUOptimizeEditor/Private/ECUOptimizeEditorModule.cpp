// Copyright ECUOptimizeLevel authors. All Rights Reserved.

#include "ECUOptimizeEditorModule.h"

#include "ECUOptimizeEditorLog.h"
#include "Modules/ModuleManager.h"

DEFINE_LOG_CATEGORY(LogECUOptimizeEditor);

void FECUOptimizeEditorModule::StartupModule()
{
	UE_LOG(LogECUOptimizeEditor, Verbose, TEXT("ECUOptimizeEditor started"));
}

void FECUOptimizeEditorModule::ShutdownModule()
{
	UE_LOG(LogECUOptimizeEditor, Verbose, TEXT("ECUOptimizeEditor shut down"));
}

IMPLEMENT_MODULE(FECUOptimizeEditorModule, ECUOptimizeEditor)
