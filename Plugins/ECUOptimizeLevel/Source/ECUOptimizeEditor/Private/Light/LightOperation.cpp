#include "OptimizeLightEdit.h"

#include "Components/PointLightComponent.h"
#include "Dom/JsonObject.h"
#include "UObject/UnrealType.h"

bool FOptimizeLightEdit::BindSettings(TOptional<double> Requested)
{
	if (!Target.IsValid()) { return Fail(TEXT("Missing point light")); }
	Fade = Target->MaxDistanceFadeRange;
	OriginalDistance = Target->MaxDrawDistance;
	bShadows = Target->CastShadows;
	if (IsShadowEdit())
	{
		if (Requested.IsSet()) { return Fail(TEXT("L03 does not accept a distance")); }
		if (!bShadows) { return Fail(TEXT("Shadows are already off")); }
		if (!FMath::IsFinite(OriginalDistance) || !FMath::IsFinite(Fade) || Fade < 0.f || !ReadScaling(DrawScale,bLegacy))
		{
			return Fail(TEXT("Cannot verify the current light distance settings"));
		}
		bDynamic = Target->CastDynamicShadows;
		bStatic = Target->CastStaticShadows;
		bDeep = Target->bCastDeepShadow;
		bVolumetric = Target->bCastVolumetricShadow;
		RayMode = Target->CastRaytracedShadow.GetValue();
		return true;
	}

	const double Limit = Requested.Get(0.0);
	if (!FMath::IsFinite(Limit) || Limit <= 0.0
		|| Limit > MAX_flt || static_cast<double>(static_cast<float>(Limit)) != Limit)
	{
		return Fail(TEXT("Missing light or invalid draw distance"));
	}
	if (!FMath::IsFinite(Fade) || Fade < 0.f || Fade > Limit)
	{
		return Fail(TEXT("Incompatible fade range"));
	}
	Distance = static_cast<float>(Limit);
	if (!ReadScaling(DrawScale,bLegacy) || !FMath::IsFinite(Distance * DrawScale) || Distance * DrawScale <= 0.f
		|| (bLegacy ? Fade : FMath::Max(0.001f,Fade * DrawScale)) > Distance * DrawScale)
	{
		return Fail(TEXT("Incompatible distance scaling"));
	}
	return true;
}

FProperty* FOptimizeLightEdit::EditField() const
{
	if (IsShadowEdit()) { return FindFProperty<FBoolProperty>(ULightComponentBase::StaticClass(),Property()); }
	return FindFProperty<FFloatProperty>(ULightComponent::StaticClass(),Property());
}

bool FOptimizeLightEdit::ExpectedValue(const UPointLightComponent& Part, bool bOriginal) const
{
	if (!IsShadowEdit())
	{
		return Part.CastShadows == bShadows && Part.MaxDrawDistance == (bOriginal ? 0.f : Distance);
	}
	return Part.CastShadows == bOriginal && Part.MaxDrawDistance == OriginalDistance
		&& Part.CastDynamicShadows == bDynamic && Part.CastStaticShadows == bStatic
		&& Part.bCastVolumetricShadow == bVolumetric && Part.bCastDeepShadow == bDeep
		&& Part.CastRaytracedShadow.GetValue() == RayMode;
}

void FOptimizeLightEdit::DescribePreview(FJsonObject& Data) const
{
	if (IsShadowEdit())
	{
		Data.SetBoolField(TEXT("proposed"),false);
		Data.SetStringField(TEXT("risk"),TEXT("Shadows from this light will disappear. Check nearby lit surfaces."));
		return;
	}
	Data.SetNumberField(TEXT("proposed"),Distance);
	Data.SetStringField(TEXT("risk"),TEXT("Check near, fade and far views for popping."));
}
