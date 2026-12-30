#include "OptimizeSession.h"
#include "Mesh/OptimizeMeshEdit.h"
#include "Mesh/ClosedCaster.h"
#include "Light/OptimizeLightEdit.h"
#include "ECUOptimizeEditorLog.h"

#include "Components/StaticMeshComponent.h"
#include "Containers/Ticker.h"
#include "Editor.h"
#include "Editor/TransBuffer.h"
#include "Engine/Level.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/World.h"
#include "Misc/App.h"
#include "Misc/MessageDialog.h"
#include "Selection.h"
#include "Serialization/JsonSerializer.h"

namespace
{
const FString Unavailable = TEXT("{\"status\":\"unavailable\",\"reason\":\"No active editor session\"}");

AStaticMeshActor* Selected()
{
	if (!GEditor || GEditor->PlayWorld || GEditor->GetSelectedActorCount() != 1
		|| GEditor->GetSelectedComponentCount() || !GEditor->GetSelectedActors()) { return nullptr; }
	return GEditor->GetSelectedActors()->GetTop<AStaticMeshActor>();
}

void ReadHistory(FJsonObject& Data, UTransBuffer& Buffer)
{
	TArray<TSharedPtr<FJsonValue>> Entries;
	const int32 Top = Buffer.GetQueueLength() - Buffer.GetUndoCount() - 1;
	for (int32 I=0; I < Buffer.GetQueueLength(); ++I)
	{
		const FTransaction* Entry = Buffer.GetTransaction(I);
		if (!Entry) { return; }
		const FString Id = Entry->GetId().ToString();
		Entries.Add(MakeShared<FJsonValueString>(Id));
		if (I == Top) { Data.SetStringField(TEXT("top"),Id); }
	}
	Data.SetArrayField(TEXT("history"), Entries);
	Data.SetNumberField(TEXT("undone"), Buffer.GetUndoCount());
}

void ReadSelection(FJsonObject& Data, const FOptimizeMeshEdit& Edit)
{
	AStaticMeshActor* Actor = Selected();
	UStaticMeshComponent* Part = IsValid(Actor) ? Actor->GetStaticMeshComponent() : nullptr;
	UStaticMesh* Mesh = IsValid(Part) ? Part->GetStaticMesh() : nullptr;
	if (!IsValid(Mesh) || !Actor->GetWorld() || !Actor->GetLevel()) { return; }
	Data.SetStringField(TEXT("world"),Actor->GetWorld()->GetPathName());
	Data.SetStringField(TEXT("level"),Actor->GetLevel()->GetPathName());
	Data.SetStringField(TEXT("package"),Part->GetPackage()->GetName());
	Data.SetStringField(TEXT("actor"),Actor->GetPathName());
	Data.SetStringField(TEXT("actorGuid"),Actor->GetActorGuid().ToString());
	Data.SetStringField(TEXT("component"),Part->GetPathName());
	Data.SetStringField(TEXT("mesh"),Mesh->GetPathName());
	Data.SetBoolField(TEXT("on"), Edit.IsOn(*Part));
	Data.SetBoolField(TEXT("castShadow"), Part->CastShadow);
	Data.SetBoolField(TEXT("dynamic"), Part->bCastDynamicShadow);
	Data.SetBoolField(TEXT("hiddenShadow"), Part->bCastHiddenShadow);
	Data.SetBoolField(TEXT("staticShadow"), Part->bCastStaticShadow);
	Data.SetBoolField(TEXT("baked"), Part->HasStaticLighting());
	Data.SetBoolField(TEXT("twoSided"), Part->bCastShadowAsTwoSided);
	Data.SetBoolField(TEXT("receivesDecals"), Part->bReceivesDecals);
	if (Edit.IsTwoSided()) { Data.SetBoolField(TEXT("closed"), IsClosedCaster(*Part)); }
	Data.SetBoolField(TEXT("dirty"),Part->GetPackage()->IsDirty());
	Data.SetBoolField(TEXT("assetDirty"),Mesh->GetPackage()->IsDirty());
	Data.SetBoolField(TEXT("selected"),Actor->IsSelected());
}

class FLevelChange final : public TSharedFromThis<FLevelChange>
{
public:
	void Stop();
	FString Inspect(const FString& Id) const;
	FString Preview(const FString& CheckId, TOptional<double> Distance = {});
	FString Queue(bool bUndo, const FString& Id);

private:
	bool WatchHistory();
	bool Ready(bool bUndo) const;
	bool Confirm(bool bUndo) const;
	bool Finish(float, bool bUndo);
	FString Report(const FString& Status, const FString& Reason = FString()) const;

	const TCHAR* Check() const { return Light ? Light->Check() : Edit.Check(); }
	FGuid IdOfEdit() const { return Light ? Light->Id() : Edit.Id(); }
	bool Execute(bool bUndo)
	{
		if (Light) { return bUndo ? Light->Undo() : Light->Apply(); }
		return bUndo ? Edit.Undo() : Edit.Apply();
	}

	TOptional<FOptimizeLightEdit> Light;
	FOptimizeMeshEdit Edit;
	const FString SessionId = FGuid::NewGuid().ToString();
	FString Reference;
	FString Receipt;
	FString Request;
	FString Outcome;
	TWeakObjectPtr<UTransBuffer> Buffer;
	FTSTicker::FDelegateHandle Timer;
	FDelegateHandle HistoryListener;
	FDelegateHandle SelectionListener;
	uint64 Revision = 0;
	uint64 Bound = 0;
	double Deadline = 0.0;
	bool bBusy = false;
	bool bStopped = false;
};

TSharedPtr<FLevelChange> ActiveChange;

void FLevelChange::Stop()
{
	bStopped = true;
	FTSTicker::GetCoreTicker().RemoveTicker(Timer);
	if (Buffer.IsValid()) { Buffer->OnTransactionStateChanged().Remove(HistoryListener); }
	USelection::SelectionChangedEvent.Remove(SelectionListener);
}

bool FLevelChange::WatchHistory()
{
	UTransBuffer* Current = GEditor ? Cast<UTransBuffer>(GEditor->Trans.Get()) : nullptr;
	if (!Current) { return false; }
	if (Current == Buffer.Get()) { return true; }
	if (Buffer.IsValid()) { Buffer->OnTransactionStateChanged().Remove(HistoryListener); }
	Buffer = Current;
	HistoryListener = Current->OnTransactionStateChanged().AddLambda(
		[Weak = AsWeak()](const FTransactionContext&, ETransactionStateEventType Type)
		{
			if (Type == ETransactionStateEventType::TransactionStarted || Type == ETransactionStateEventType::UndoRedoStarted)
			{
				if (auto Self = Weak.Pin()) { ++Self->Revision; }
			}
		});
	if (!SelectionListener.IsValid())
	{
		SelectionListener = USelection::SelectionChangedEvent.AddLambda([Weak = AsWeak()](UObject*)
		{
			if (auto Self = Weak.Pin()) { ++Self->Revision; }
		});
	}
	return true;
}

FString FLevelChange::Report(const FString& Status, const FString& Reason) const
{
	TSharedRef<FJsonObject> Data = MakeShared<FJsonObject>();
	Data->SetStringField(TEXT("status"),Status);
	Data->SetStringField(TEXT("reason"),Reason);
	Data->SetStringField(TEXT("session"),SessionId);
	Data->SetNumberField(TEXT("pid"),FPlatformProcess::GetCurrentProcessId());
	Data->SetStringField(TEXT("project"),FApp::GetProjectName());
	const bool bReadLight = Status == TEXT("observed") ? FOptimizeLightEdit::Selected() != nullptr : Light.IsSet();
	Data->SetStringField(TEXT("check"),bReadLight ? (Light ? Light->Check() : TEXT("L01")) : Edit.Check());
	Data->SetStringField(TEXT("property"),bReadLight ? (Light ? Light->Property() : TEXT("MaxDrawDistance")) : Edit.Property());
	if (Status == TEXT("preview") && Light)
	{
		Data->SetStringField(TEXT("reference"),Reference);
		Light->DescribePreview(*Data);
	}
	else if (Status == TEXT("preview"))
	{
		Data->SetStringField(TEXT("reference"),Reference);
		Data->SetBoolField(TEXT("proposed"),false);
		Data->SetStringField(TEXT("risk"),Edit.IsCastShadow() ? TEXT("This mesh will stop casting shadows. Inspect nearby surfaces.")
			: Edit.IsTwoSided() ? TEXT("Check both sides for light leaks.") : TEXT("Projected markings could disappear."));
	}
	if (Status == TEXT("applied") || Status == TEXT("restored"))
	{
		Data->SetStringField(TEXT("transaction"),IdOfEdit().ToString());
	}
	if (bBusy) { Data->SetStringField(TEXT("requestId"),Request); }
	if (bReadLight) { FOptimizeLightEdit::ReadSelection(*Data); }
	else { ReadSelection(*Data,Edit); }
	if (UTransBuffer* Current = GEditor ? Cast<UTransBuffer>(GEditor->Trans.Get()) : nullptr)
	{
		ReadHistory(*Data,*Current);
	}
	FString Json;
	FJsonSerializer::Serialize(Data, TJsonWriterFactory<>::Create(&Json));
	return Json;
}

FString FLevelChange::Inspect(const FString& Id) const
{
	if (Id.IsEmpty()) { return Report(bStopped ? TEXT("unresolved") : TEXT("observed")); }
	if (!Request.Equals(Id,ESearchCase::CaseSensitive)) { return Report(TEXT("refused"),TEXT("Unknown confirmation request")); }
	return bBusy ? Report(TEXT("pending")) : Outcome;
}

bool FLevelChange::Ready(bool bUndo) const
{
	return !bStopped && !FApp::IsUnattended() && !IsEngineExitRequested()
		&& Bound == Revision && FPlatformTime::Seconds() < Deadline && (Light ? Light->Ready(bUndo) : Edit.Ready(bUndo));
}

FString FLevelChange::Preview(const FString& CheckId, TOptional<double> Distance)
{
	const bool bLightShadow = !Distance.IsSet() && CheckId.Equals(TEXT("L03"),ESearchCase::CaseSensitive);
	const bool bDistance = Distance.IsSet() && CheckId.Equals(TEXT("L01"),ESearchCase::CaseSensitive);
	const bool bShadow = CheckId.Equals(TEXT("SM09"),ESearchCase::CaseSensitive);
	const bool bCaster = CheckId.Equals(TEXT("SM17"),ESearchCase::CaseSensitive);
	if (bStopped || bBusy || (!bLightShadow && !bDistance && !bCaster && !bShadow && !CheckId.Equals(TEXT("SM19"),ESearchCase::CaseSensitive)) || !WatchHistory())
	{
		return Report(TEXT("unavailable"),TEXT("Requires an idle editor and a supported preview"));
	}
	if (!Receipt.IsEmpty() && Ready(true))
	{
		return Report(TEXT("unavailable"),TEXT("An active edit still has a live Undo receipt"));
	}
	Reference.Reset();
	Receipt.Reset();
	Light.Reset();
	Edit = FOptimizeMeshEdit(bCaster ? EMeshOperation::MeshCastShadow
		: bShadow ? EMeshOperation::ShadowTwoSided : EMeshOperation::ReceivesDecals);
	if (bDistance || bLightShadow)
	{
		Light.Emplace(bLightShadow ? EOptimizeLightOperation::CastShadows : EOptimizeLightOperation::DrawDistance);
		if (!Light->Bind(FOptimizeLightEdit::Selected(),*Buffer.Get(),Distance))
		{
			return Report(TEXT("unavailable"),Light->Error());
		}
	}
	else if (!Edit.Bind(Selected(),*Buffer.Get()))
	{
		return Report(TEXT("unavailable"),Edit.Error());
	}
	Bound = Revision;
	Deadline = FPlatformTime::Seconds() + 120.0;
	Reference = FGuid::NewGuid().ToString();
	return Report(TEXT("preview"));
}

FString FLevelChange::Queue(bool bUndo, const FString& Id)
{
	FString& Token = bUndo ? Receipt : Reference;
	if (bBusy || bStopped || Token.IsEmpty() || !Token.Equals(Id,ESearchCase::CaseSensitive))
	{
		return Report(TEXT("refused"),TEXT("No matching live reference"));
	}
	Token.Reset();
	if (!Ready(bUndo))
	{
		return Report(TEXT("refused"),TEXT("Expired reference or changed selection, history, or level"));
	}
	// The MCP call itself suppresses modal dialogs. Ask on the next editor tick.
	Request = FGuid::NewGuid().ToString();
	Outcome.Reset();
	bBusy = true;
	Timer = FTSTicker::GetCoreTicker().AddTicker(FTickerDelegate::CreateSP(AsShared(), &FLevelChange::Finish,bUndo));
	UE_LOG(LogECUOptimizeEditor, Display, TEXT("Queued %s %s %s"), Check(), bUndo ? TEXT("Undo") : TEXT("Apply"), *Request);
	return Report(TEXT("pending"));
}

bool FLevelChange::Confirm(bool bUndo) const
{
	if (Light) { return Light->Confirm(bUndo); }
	AStaticMeshActor* Actor = Selected();
	if (!Actor || !Actor->GetStaticMeshComponent() || GIsRunningUnattendedScript) { return false; }
	UStaticMeshComponent* Part = Actor->GetStaticMeshComponent();
	const TCHAR* Risk = Edit.IsCastShadow() ? TEXT("Only this mesh's shadow changes. Inspect both sides.")
		: Edit.IsTwoSided() ? TEXT("Cast Shadow stays on. Check both sides for light leaks.")
		: bUndo ? TEXT("Projected markings may return.") : TEXT("Projected markings could disappear.");
	const TCHAR* Consent = Edit.IsCastShadow() ? TEXT("Confirm this caster is decorative and no lighting or gameplay depends on its shadow.")
		: Edit.IsTwoSided() ? TEXT("Confirm this closed mesh needs no two-sided shadow.")
		: TEXT("Confirm the receiver is decorative and has no dependent behavior.");
	const FString Question = FString::Printf(
		TEXT("ECU %s %s\n%s\nPackage %s\nShared mesh %s\n%s %s on this component only.\n%s\n%s\nNo save. Continue?"),
		Edit.Check(), bUndo ? TEXT("Undo") : TEXT("Apply"), *Part->GetPathName(), *Part->GetPackage()->GetName(),
		*Part->GetStaticMesh()->GetPathName(), Edit.Label(), bUndo ? TEXT("off to on") : TEXT("on to off"),
		Risk, bUndo ? *IdOfEdit().ToString() : Consent);
	return FMessageDialog::Open(EAppMsgType::YesNo,EAppReturnType::No,FText::FromString(Question)) == EAppReturnType::Yes;
}

bool FLevelChange::Finish(float, bool bUndo)
{
	if (!Ready(bUndo) || !Confirm(bUndo) || !Ready(bUndo))
	{
		Outcome = Report(TEXT("refused"),TEXT("Cancelled, expired, or state changed"));
	}
	else if (!Execute(bUndo))
	{
		bStopped = true;
		Outcome = Report(TEXT("unresolved"),Light ? Light->Error() : Edit.Error());
	}
	else
	{
		if (!bUndo)
		{
			Receipt = IdOfEdit().ToString();
			Bound = Revision;
			Deadline = FPlatformTime::Seconds() + 120.0;
		}
		Outcome = Report(bUndo ? TEXT("restored") : TEXT("applied"));
		UE_LOG(LogECUOptimizeEditor, Display, TEXT("Verified %s %s request %s transaction %s"),
			Check(), bUndo ? TEXT("Undo") : TEXT("Apply"), *Request, *IdOfEdit().ToString());
	}
	bBusy = false;
	return false;
}
}

void FOptimizeSession::Start()
{
	if (IsInGameThread() && !ActiveChange && !IsRunningCommandlet())
	{
		ActiveChange = MakeShared<FLevelChange>();
	}
}

void FOptimizeSession::Stop()
{
	if (ActiveChange)
	{
		ActiveChange->Stop();
		ActiveChange.Reset();
	}
}

FString FOptimizeSession::Inspect(const FString& Id)
{
	return IsInGameThread() && ActiveChange ? ActiveChange->Inspect(Id) : Unavailable;
}

FString FOptimizeSession::Preview(const FString& CheckId)
{
	return IsInGameThread() && ActiveChange ? ActiveChange->Preview(CheckId) : Unavailable;
}

FString FOptimizeSession::PreviewLightDistance(double Distance)
{
	return IsInGameThread() && ActiveChange ? ActiveChange->Preview(TEXT("L01"),Distance) : Unavailable;
}

FString FOptimizeSession::Apply(const FString& Reference)
{
	return IsInGameThread() && ActiveChange ? ActiveChange->Queue(false, Reference) : Unavailable;
}

FString FOptimizeSession::Undo(const FString& Transaction)
{
	return IsInGameThread() && ActiveChange ? ActiveChange->Queue(true, Transaction) : Unavailable;
}
