# ADR 0071: Independently gated surface-lighting and visibility caches

Status: Experimental; physical qualification required. Task: [renderer #320](https://github.com/Plasius-LTD/gpu-renderer/issues/320), under [Story #2362](https://github.com/Plasius-LTD/plasius-ltd-site/issues/2362) and [Feature #2114](https://github.com/Plasius-LTD/plasius-ltd-site/issues/2114).

## Decision

Provide two independent, default-off experimental switches:

- `renderer.lighting.diffuseCache.enabled`
- `renderer.lighting.staticShadowCache.enabled`

They inherit the adaptive-renderer rollout boundary. Local qualification may select either child independently; neither changes production flag values. Three.js is prohibited, including as a fallback.

Static-shadow caching memoizes the complete visibility query, with bit-exact origin, direction, range and medium state. Full keys are compared after hashing. A collision is a miss. The native visibility function runs on every miss, preserving its collision and optical semantics.

Diffuse caching is an explicitly approximate hybrid mode. A bounded world-space cell stores completed indirect response divided by the live base colour, for first-hit opaque rough surfaces in vacuum only. Object, material, position and shading normal are part of the key. Direct lighting, textures and material evaluation remain live. Metallic, emissive, transmitting, coated, sheen and optical-history surfaces are excluded. The rough dielectric specular component in an eligible opaque material is part of this approximation; this is not an exact Lambertian irradiance estimator.

Cells require a configurable minimum observation count and relative spread-of-mean guard. These are reuse guards, not statistical confidence claims: nearby samples can be correlated. Observations are gathered only during the frame that first creates a cell, preventing repeated identical warm frames from inflating its count. Uncertain cells use the original transport until the scene epoch is reset. V1 does not progressively improve or evict populated cells.

Each frame reads an immutable bank and writes a separate bank within one GPU arena. The cache-specific surface layout omits the unused accumulation binding, keeping the existing ten-storage-buffer device requirement. The canonical layout is unchanged. Diffuse keys are reserved in a separate dispatch before accumulation; no invocation reads a partially published key. A complete successful frame publishes the bank. Cancellation, failure or invalidation discards pending writes. Epochs cover geometry, materials, lighting, transport and sampling; missing epochs reject cache activation. Camera position is deliberately absent from the epoch because cells are world-space; view-dependent materials are protected.

No frame reuse, radiance reprojection, changed camera-sample counts, changed bounce limits or new performance governor is introduced. Tile-local observation records and bounded hash tables are admitted before allocation, with a configurable 128 MiB default cap. Allocated bytes are application-visible allocations, not exact physical VRAM. Disabled caches allocate nothing and compile no cache pipelines.

## Qualification

Freeze the full native scene, sampler, depth policy and reference before comparing cache-off, each child and both children. Report cold construction, warm frame time, update overhead, cache coverage and allocations separately at native 1080p and 4K. Cold/no-reuse and exact-shadow controls must preserve the reference image and sample accounting. Diffuse reuse must satisfy retained image/energy/silhouette requirements and at least 4/5 in each agreed visual category against full-fidelity references before adoption. Timing alone cannot qualify it.

Require portable lifecycle/admission tests, assembled WGSL compilation, GPU collision/invalidation/protected-material controls and real-device scene captures. Preserve failed candidates and historical evidence. No performance, 24 FPS or memory-reduction claim follows from implementation alone. Disable either child independently to restore its native work; disabling both restores the unchanged dispatcher.

## Initial qualification outcome

The [22 December native screen](../evidence/lighting-cache-screen-2026-12-22.md)
completed both resolutions and rejected adoption. Exact shadow reuse preserved
all pixels but was slower. Diffuse reuse reduced segments yet introduced visible
cell patches; no mode passed the timing confidence gate. The experiment remains
default off. Reconstructing and validating diffuse reuse, improving exact-shadow
coverage, and converged-reference/motion qualification are required before rollout.
