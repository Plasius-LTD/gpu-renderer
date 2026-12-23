# ADR 0071: Configurable low-SPP guided reconstruction

Status: experimental, default behavior unchanged.

Task: [gpu-renderer#218](https://github.com/Plasius-LTD/gpu-renderer/issues/218).
Extends [ADR0049](adr-0049-guided-spatial-denoise.md) and [ADR0052](adr-0052-rough-cloth-guided-reconstruction.md).

## Context

One completed camera sample can leave substantial diffuse lighting variance.
The existing three-pass GPU filter protects detail but has a bounded footprint.
Filtering base colour together with lighting can also obscure texture signal.

## Decision

Keep the existing independent, default-off guided denoiser. Allow one to five
power-of-two a-trous steps and opt-in albedo demodulation on already eligible
diffuse surfaces. Reuse the two filter textures, resolve the appropriate parity,
and apply the count-dependent raw-image blend only on the last pass. Keep
roughness, material, mapped-normal, depth and valid-count protection unchanged.

The original three-pass, cloth-only behavior remains the default. No temporal
reuse, variance stopping, transport, sampler, lighting-cache or ray-count change
is part of this decision. Three.js remains prohibited.

## Consequences and qualification

Additional passes cost GPU time; the only additional allocation is aligned
uniform slots. The existing allocation cap applies before GPU allocation.
The [test contract](../design/low-spp-guided-denoise.md) freezes analytic guards
and native-image comparison requirements. A smoother noisy input is not evidence
of converged correctness or an 80% fidelity score. No production rollout is
implied. Disable the guided flag to restore raw presentation.

The [retained screen](../evidence/low-spp-denoise-2026-12-23.md) requires explicit
half-float rounding for extended reconstruction to avoid accumulated narrowing
drift. This numerical correction is confined to extended/demodulated settings,
preserving the original default. Native results remain experimental.
