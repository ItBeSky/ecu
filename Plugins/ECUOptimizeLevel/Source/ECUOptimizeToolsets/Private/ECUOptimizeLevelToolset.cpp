#include "ECUOptimizeLevelToolset.h"

#include "OptimizeSession.h"
#include "Modules/ModuleManager.h"
#include "ToolsetRegistry/UToolsetRegistry.h"

FString UECUOptimizeLevelToolset::InspectChange(const FString& RequestId) { return FOptimizeSession::Inspect(RequestId); }
FString UECUOptimizeLevelToolset::PreviewSelected(const FString& CheckId) { return FOptimizeSession::Preview(CheckId); }
FString UECUOptimizeLevelToolset::PreviewLightDistance(double Distance) { return FOptimizeSession::PreviewLightDistance(Distance); }
FString UECUOptimizeLevelToolset::ApplyChange(const FString& Reference) { return FOptimizeSession::Apply(Reference); }
FString UECUOptimizeLevelToolset::UndoChange(const FString& Transaction) { return FOptimizeSession::Undo(Transaction); }

class FECUOptimizeToolsetsModule final : public IModuleInterface
{
	bool bRegistered = false;
public:
	virtual void StartupModule() override
	{
		if (!IsRunningCommandlet() && UToolsetRegistry::IsAvailable())
		{
			FOptimizeSession::Start();
			UToolsetRegistry::RegisterToolsetClass(UECUOptimizeLevelToolset::StaticClass());
			bRegistered = true;
		}
	}

	virtual void ShutdownModule() override
	{
		if (bRegistered)
		{
			if (UToolsetRegistry::IsAvailable())
			{
				UToolsetRegistry::UnregisterToolsetClass(UECUOptimizeLevelToolset::StaticClass());
			}
			FOptimizeSession::Stop();
			bRegistered = false;
		}
	}
};

IMPLEMENT_MODULE(FECUOptimizeToolsetsModule, ECUOptimizeToolsets)
