# Denoiser alternatives investigation

Task gpu-renderer #218, site Story #2249 / Feature #2114. The existing
`renderer.denoise.guidedSpatial.enabled` gate remains default off. This is a
laboratory comparison, with no production algorithm or transport change.

The target is less than 5 ms for native 4K denoising on M2 Max WebGPU, with
matched fidelity. Record filtering plus tone mapping separately from guide
capture, diagnostic readback, full rendering and submission latency. A fast
candidate that loses fidelity does not meet the target.

## Published approaches and integration gaps

- [NRD REBLUR/RELAX](https://github.com/NVIDIA-RTX/NRD): temporal reconstruction
  with normals, roughness, view depth, motion and separated diffuse/specular
  inputs. Published RTX 4080/1440p numbers cannot predict M2 Max/4K performance.
  Its normal path targets opaque surfaces, not general glass transparency.
  Integration requires a WebGPU implementation/port and a new signal contract.
- [AMD FidelityFX Denoiser](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/denoiser/):
  reflection tile lists, reprojection, variance and small cached neighbourhoods.
  Useful architecture references; the documented HLSL/GLSL implementation and
  reflection inputs are not a direct replacement for our composite radiance.
- [SVGF](https://research.nvidia.com/labs/rtr/publication/schied2017spatiotemporal/):
  temporal accumulation and variance-guided spatial filtering. Requires history,
  motion, disocclusion and invalidation tests. Repeated identical sample seeds
  do not provide new observations. Glass needs reflected/refracted guides.
- [Open Image Denoise](https://www.openimagedenoise.org/documentation.html):
  a useful native quality reference with a Metal device backend. Its C/C++/Metal
  interface is not an in-browser WebGPU integration. No CPU readback/server
  inference is proposed as the real-time path.

## Immediate controlled experiments

Retain the six-pass corrected glass filter as the control. Compare:

1. Algebraic evaluation of the same spatial weights: repeated squaring for
   the normal power and one exponential for the combined depth/colour exponent.
   This isolates expensive arithmetic; f32 rounding may differ and is measured.
2. Separable guided filtering: alternating horizontal/vertical diffuse kernels
   with paired radii, keeping the existing two local glass/gloss passes. A
   bilateral filter is not exactly separable; treat this as an approximation.
3. The combined arithmetic/separable candidate.
4. Four-pass separable and two-pass compact configurations to locate the cost
   floor. Record quality failures rather than accepting them as improvements.

The experimental source transformer lives only in test fixtures. It validates
known seams and fails closed on source drift. The production source, flags,
defaults, texture ABI and transport remain unchanged. No new dependencies or
Three.js. Work is implemented in an isolated branch above PR #324.

## Frozen requirements and evidence

Before timing, require physical WGSL compilation, unchanged raw radiance,
complete counts, finite output and unchanged protected/invalid pixels. Run
existing analytic texture, constant HDR, normal, identity and reflected-edge
guards. For adoption, diffuse RMSE must remain <=1.10 of the strong reference
and <=0.80 of legacy; optical smooth-patch RMSE <=0.70 of raw. Do not weaken
these limits. Rejected quality candidates may receive explicitly labelled cost
screens to show the trade-off, but cannot qualify as matched-quality gains.

Use the frozen full room/sofa/Eames/astronaut/filled-glass scene, native 1080p
and 4K, one actual SPP, 32-sample sequence, seed 7 and unchanged optical budget.
Require exact previous raw and six-pass HDR controls. Ten alternating warmup
applications precede six alternating pairs; retain every observation. Keep
known GPU workloads paused and continuously monitored. Preserve all existing
archives and retain failed attempts. No temporal-quality or frame-rate claim.

Review native images in addition to synthetic metrics. Lower 95% timing bound
must meet max(5%, twice baseline CV), with the sub-5-ms target reported separately.
All allocations and staging are measured honestly. A temporal replacement
requires separately tracked history/reprojection design before implementation.
