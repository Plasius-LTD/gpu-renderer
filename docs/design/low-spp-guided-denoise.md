# Low-SPP guided spatial reconstruction

Task [#218](https://github.com/Plasius-LTD/gpu-renderer/issues/218), Story
#2249, Feature #2114, Epic #2113. Reuse
`renderer.denoise.guidedSpatial.enabled`; production rollout is unchanged.

Extend the existing guided filter with configurable one to five a-trous passes
and optional base-colour demodulation for its already eligible rough surfaces.
Defaults remain three passes and cloth-only demodulation. The test candidate is
five passes with broader albedo demodulation. Preserve mapped-normal, depth,
colour, invalid-count and material gates. No temporal history, extra camera rays,
transport change, new dependency or Three.js fallback is permitted.

The final output must follow ping-pong parity; apply the actual-count/raw blend
once, on the last selected pass. Configuration, allocation admission, all
uniform slots and timestamps must reflect the selected pass count. Additional
uniform storage is `(passes + 1) * 256` bytes; pixel allocations are unchanged.
Disabled denoising creates no new resources. Options are bounded and validated.

Tests precede implementation: default parity, odd/even outputs, final blend,
uniform alignment, invalid options, allocation/cleanup, reflected WGSL, constant
HDR, texture detail, protected/invalid pixels and edge rejection. On synthetic
one-SPP flat noise, require at least 20% lower RMSE than the existing filter;
retain existing half-float/texture/edge guards. Do not relax failed thresholds.

On the physical GPU, render the unchanged full room at native 1080p and 4K,
one actual SPP, 32-sample sequence, 20 ordinary/2048 capped optical events.
Capture primary guides before optical queue mutation. Keep lighting caches off.
Compare raw, existing and candidate outputs from the same immutable raw input.
Retain PNG/HDR, guide data, source hashes, exact counts and disabled controls.
Measure five or more paired postprocess GPU/job intervals separately from guide
capture, render cost and readback. Disclose resident comparison resources.

Noise suppression is not recovered detail or convergence. Converged-reference,
motion stability, full material/scene coverage and release gates remain required
before broader claims. Preserve previous evidence. Update README, Unreleased
CHANGELOG, ADR guidance and measured results, then run package/coverage, lint,
types, build, package/Zero-Three and exact-head CI. No main/CD release is proposed.

## Retained result

The [23 December comparison](../evidence/low-spp-denoise-2026-12-23.md) records
the rejected first attempt, explicit half-float rounding correction, passed
analytic gates and native 1080p/4K images. It reports added filter time and
remaining protected-surface noise without claiming converged quality or FPS.
