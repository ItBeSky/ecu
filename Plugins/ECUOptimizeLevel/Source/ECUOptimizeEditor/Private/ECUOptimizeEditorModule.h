// Copyright ECUOptimizeLevel authors. All Rights Reserved.

#pragma once

#include "Modules/ModuleInterface.h"

/** Starts and stops the ECUOptimizeEditor module. */
class FECUOptimizeEditorModule final : public IModuleInterface
{
public:
	virtual void StartupModule() override;
	virtual void ShutdownModule() override;
};
