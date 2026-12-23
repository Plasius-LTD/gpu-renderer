# ADR 0072: Bounded specular reconstruction and compact kernels

Status: experimental, independently default off. Task #218 / Story #2249 / Feature #2114.

Extend the existing guided renderer instead of adding a dependency or changing
path transport. Compare a nine-tap tent kernel with the existing 25-tap kernel.
Allow six compact passes; retain five as the established-kernel maximum.

For opt-in specular reconstruction, capture primary mapped normal/depth, surface
class and exact bounded object/material identity. Add one r32uint texture only
when enabled, admitted under the existing denoise cap. Reject unsupported IDs,
alpha-blended inputs, emissions, misses and invalid sample counts. Never demodulate
reflection/transmission with diffuse albedo. Bound pass count, range and blend.

Primary guidance cannot establish reflection/refraction scene edges. Keep the
experiment disabled until analytic edge/detail tests and native comparisons
support a specific use. This is not temporal or separated-lobe reconstruction.
Existing default sources, transport, raw output and prior evidence remain intact.
Three.js remains prohibited. See the [test contract](../design/specular-denoise-cost.md).
