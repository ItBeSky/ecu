#include "ClosedCaster.h"

#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Materials/Material.h"
#include "StaticMeshResources.h"

namespace
{
// Check actual raster LOD triangles. Weld coincident UV/normal seams by exact position.
// Each edge must occur once in each direction. Missing shadow sections leave a hole.
bool ClosedLOD(const FStaticMeshLODResources& Lod, const UStaticMeshComponent& Component)
{
	const FPositionVertexBuffer& Positions = Lod.VertexBuffers.PositionVertexBuffer;
	if (!Positions.GetAllowCPUAccess() || !Positions.GetVertexData() || !Lod.IndexBuffer.GetAllowCPUAccess() || Lod.Sections.IsEmpty())
	{
		return false;
	}
	const FIndexArrayView Indices = Lod.IndexBuffer.GetArrayView();
	TMap<FVector3f, int32> Corners;
	TMap<FIntPoint, int32> Directed;
	TArray<FIntVector> Faces;
	double Volume6 = 0;
	FVector Origin = FVector::ZeroVector;
	for (const FStaticMeshSection& Section : Lod.Sections)
	{
		if (!Section.NumTriangles) { continue; }
		const UMaterialInterface* Surface = Component.GetMaterial(Section.MaterialIndex);
		const UMaterial* Base = IsValid(Surface) ? Surface->GetMaterial() : nullptr;
		if (!Section.bCastShadow || !IsValid(Base) || Surface->GetBlendMode() != BLEND_Opaque
			|| Base->IsPropertyConnected(MP_WorldPositionOffset)
			|| uint64(Section.FirstIndex) + uint64(Section.NumTriangles) * 3 > uint64(Indices.Num()))
		{
			return false;
		}
		for (uint32 Face = 0; Face < Section.NumTriangles; ++Face)
		{
			int32 V[3];
			FVector3f P[3];
			for (int32 J = 0; J < 3; ++J)
			{
				const uint32 Index = Indices[Section.FirstIndex + Face * 3 + J];
				if (Index >= Positions.GetNumVertices()) { return false; }
				P[J] = Positions.VertexPosition(Index);
				if (P[J].ContainsNaN()) { return false; }
				V[J] = Corners.FindOrAdd(P[J], Corners.Num());
			}
			if (FVector3f::CrossProduct(P[1]-P[0], P[2]-P[0]).IsNearlyZero()) { return false; }
			if (Faces.IsEmpty()) { Origin = FVector(P[0]); }
			Volume6 += FVector::DotProduct(FVector(P[0])-Origin,
				FVector::CrossProduct(FVector(P[1])-Origin, FVector(P[2])-Origin));
			const int32 Id = Faces.Emplace(V[0], V[1], V[2]);
			for (int32 J = 0; J < 3; ++J)
			{
				const FIntPoint Edge(V[J], V[(J+1)%3]);
				if (Directed.Contains(Edge)) { return false; }
				Directed.Add(Edge, Id);
			}
		}
	}
	// Require one connected shell with nonzero volume. A double-faced sheet is unsafe.
	if (Corners.Num() < 4 || Faces.Num() < 4 || !FMath::IsFinite(Volume6) || FMath::IsNearlyZero(Volume6)) { return false; }
	TBitArray<> Visited(false, Faces.Num());
	TArray<int32> Queue = {0};
	Visited[0] = true;
	for (int32 Index = 0; Index < Queue.Num(); ++Index)
	{
		const FIntVector& Face = Faces[Queue[Index]];
		for (int32 J = 0; J < 3; ++J)
		{
			const int32* Other = Directed.Find(FIntPoint(Face[(J+1)%3], Face[J]));
			if (!Other) { return false; }
			if (!Visited[*Other])
			{
				Visited[*Other] = true;
				Queue.Add(*Other);
			}
		}
	}
	return Queue.Num() == Faces.Num();
}
}

bool IsClosedCaster(const UStaticMeshComponent& Component)
{
	const UStaticMesh* Mesh = Component.GetStaticMesh();
	if (!IsValid(Mesh) || Mesh->IsCompiling() || Mesh->GetPackage()->IsDirty()
		|| (Mesh->HasValidNaniteData() && !Component.IsDisallowNanite())
		|| Component.GetComponentTransform().GetScale3D().GetAbsMin() <= UE_SMALL_NUMBER)
	{
		return false;
	}
	const FStaticMeshRenderData* Data = Mesh->GetRenderData();
	if (!Data || Data->LODResources.IsEmpty()) { return false; }
	for (const FStaticMeshLODResources& Lod : Data->LODResources)
	{
		if (!ClosedLOD(Lod, Component)) { return false; }
	}
	return true;
}
