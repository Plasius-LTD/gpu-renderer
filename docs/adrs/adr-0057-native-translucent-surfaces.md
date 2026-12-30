# ADR 0057: Bounded translucent native mesh surfaces

- Status: Accepted implementation candidate; publication and host adoption pending.
- Task: gpu-renderer#332, site Story2661 / Feature2637 / Epic2636. Host rollout remains disabled.

## Decision

Extend NativeSurfaceMaterial additively with explicit alphaMode 'blend' and
opacity 0..1. Default opaque ignores map alpha exactly as the previously
published raster implementation. Only blend mode samples the texture's alpha
multiplied with opacity. Existing vertex and UV buffers, opaque material uniform
bytes, and opaque fragment equations remain unchanged. Lazily select additional
blend pipelines and alpha parameter bind groups only when materials opt in.

Native main and reflection passes use deterministic per-triangle back-to-front
centroid depth sort in their actual camera directions. Index plans reference
the existing vertices and UVs; adjacent equal-material index ranges coalesce
draws. Opaque ranges write depth first, then blend ranges depth-test without
writing depth. Reflected blend geometry is drawn into linear HDR reflection when
water is enabled. Blended geometry does not write opaque shadow depth. Existing
world panels remain the independent unlit interface pass, rendered last.

This is source-over straight alpha in the existing raster display-colour
target (linear HDR reflection before water tone mapping), not ray transmission,
refraction, volumetric scattering, arbitrary intersecting-triangle order
independence or translucent shadow transport. No canonical wavefront, material
importer or Three.js behavior is altered.

## Bounds and lifecycle

Default maximum 32,768 blended triangles per frame, explicit range 1..200,000;
the existing overall vertex/range/material limits still apply. Validate the
complete plan before GPU writes; reject malformed alpha, nonfinite sort
direction and exceeded triangle bounds. Sort uses the camera direction and
source triangle ordinal tie-break, which is deterministic for a fixed source
snapshot. Nonintersecting separated layers have tested source-order invariance;
coplanar, intersecting or cyclic geometry may require a future order-independent
algorithm. Alpha-only opt-in never silently changes legacy opaque acceptance.

Each index buffer allocates at most 12 bytes per admitted transparent triangle,
rounded up to a bounded capacity. Reflection allocates its own index buffer
only when necessary; opaque-only renderers have no blend buffers/pipelines.
Allocated blend buffers can be reused in subsequent frames until teardown;
snapshot reports current plan bytes/draws, not peak allocations. No queue of
frames or new device is introduced. Asynchronous abort/device loss and uncertain
new-path submission failure terminate the existing owned renderer.

## Evidence

First-failing tests covered explicit alpha admission, bounds and actual index
draw order. Installed ESM/CJS and strict types are verified separately. Physical
Chromium and WebKit readback probes compare clear and opaque red/blue markers,
alpha-zero and opacity-zero, half/quarter multiplication, order permutations,
reverse camera, front opaque depth, water reflection and the public 0.2.71
opaque reference. Timing is bounded queue completion, not presented FPS. Final
consumer adoption and physical Mac mini game performance require separate
published package and host qualification; do not present candidate as released.

## Release compatibility

Generated 0.3.0 metadata exposed an existing strict-consumer peer mismatch
with published gpu-shared 1.11.2. The compatibility fix belongs to gpu-shared
(#227) and was published as 1.11.3, preserving its optional renderer 0.2 peer
while admitting qualified 0.3. Renderer declares this minimum and locks the
resolved published graph; do not bypass strict peer installation. Existing
clean type consumer and independent packed ESM/CJS/types/physical optics
check the actual 0.3 metadata with released shared.
