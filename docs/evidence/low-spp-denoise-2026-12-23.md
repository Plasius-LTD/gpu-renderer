# Low-SPP guided reconstruction: 23 December 2026

Task [#218](https://github.com/Plasius-LTD/gpu-renderer/issues/218),
Story [site#2249](https://github.com/Plasius-LTD/plasius-ltd-site/issues/2249),
Feature [site#2114](https://github.com/Plasius-LTD/plasius-ltd-site/issues/2114).
Status: experimental quality/cost screen; no production rollout.

The extended GPU denoiser visibly reduces diffuse wall mottling at one completed
sample per pixel. It costs more GPU time. Glass, glossy areas and protected
detailed normals remain noisy. This does not qualify converged quality, motion,
the 80% fidelity target, or 24 FPS.

## Implemented change and first rejected attempt

[Source b11f891](https://github.com/Plasius-LTD/gpu-renderer/tree/b11f891)
adds configurable 1–5 a-trous passes and optional diffuse albedo demodulation.
The candidate uses five passes with demodulation. Existing three-pass defaults,
completed-count blending, material/normal/depth guards and raw transport remain
unchanged. Intermediate textures are reused and the raw blend executes once.

The first candidate failed the frozen improvement gate: flat-patch RMSE increased
by 25.4%. Explicit `quantizeToF16` before extended-mode storage eliminated that
regression. The failed capture remains sealed. A second attempt passed analytic
checks but stopped before native rendering because the old experiment harness
rejected guided denoising with bounded optical scheduling. A new explicit
comparison admission retains the other isolation guards and captures first-hit
guides before optical mutation; tests cover that integration. No production
transport or rollout restriction was removed.

## Physical analytic regression

Physical Apple Metal WebGPU execution, using unchanged acceptance thresholds:

| Check | Standard | Extended |
|---|---:|---:|
| Flat diffuse RGB RMSE | 0.00237835 | 0.00171755 |
| Cloth error / noisy input error | 0.0197353 | 0.0131083 |
| Maximum texture-relative error | 0.06297% | 0.20752% |
| Maximum normal-detail-relative error | 0.06296% | 0.06296% |
| Constant HDR error | 0 | 0 |
| Invalid pixels / failed guides | 0 / 0 | 0 / 0 |

Ordinary RMSE improves 27.8%, exceeding the predeclared 20% minimum; cloth RMSE
improves 33.6%. Texture error remains below the unchanged 0.5% threshold. Depth,
normal, protected-material and incomplete-count cases pass. New-source default
metrics exactly equal the frozen old-source metrics. These small analytic probes
establish correctness behavior, not native frame performance.

## Native full-room comparison

Both runs use the full 354,246-triangle room, Eames, cloth seat, astronaut and
filled glass. Native dimensions are 1920×1080 and 3840×2160, one actual camera
sample per pixel, sequence period 32, 20 ordinary bounces and a 2048-interface
optical allowance. Cached diffuse lighting and static shadow caches are off.

Raw float32 HDR, display and complete ray/segment counts exactly match the
retained canonical controls at both resolutions. Filtering uses the existing
RGBA16F texture; its raw bytes are unchanged afterward. Protected pixels are
bit-identical between filter modes. No invalid output or GPU validation failure
occurred. Both devices and owned browser/server resources were released.

Six alternating paired postprocess runs reuse each same raw GPU image:

| Resolution | Standard GPU | Extended GPU | Standard job | Extended job |
|---|---:|---:|---:|---:|
| 1080p | 4.293 ms | 6.881 ms | 5.35 ms | 7.85 ms |
| 4K | 17.334 ms | 28.115 ms | 18.50 ms | 29.55 ms |

Values are medians. GPU timestamps include filtering and tone mapping, excluding
presentation and guide capture. Job time includes encoding, submission,
presentation and queue completion, excluding readbacks. Guide capture is inside
the diagnostic full-room render and is not independently timed. Full transport
remains far from the frame-rate target; these are **postprocess costs**, not total
frame times or a speedup claim.

The extended filter adds 512 uniform bytes over the existing filter, with no new
full-screen texture. Each filter owns about 39.55 MiB at 1080p / 158.20 MiB at 4K
when borrowing the renderer scratch texture. The A/B experiment holds both
filters, about 79.10 / 316.41 MiB, plus shared renderer resources and diagnostic
staging. These are application-visible allocations, not physical VRAM residency.

A wall ROI selected after viewing the scene shows 77.0% / 79.4% lower local
pixel-to-neighbour variation than standard smoothing. This is descriptive,
not error against converged truth. Mean RGB is 3.33% / 3.43% below noisy raw
(standard: 3.43% / 3.52% below). Spatial reconstruction remains biased; no
energy-conservation or full-fidelity claim is inferred from smoothing.

## Visual review and reproduction

4K standard and extended previews, resized only for display; native originals
and losslessly encoded HDR remain in the sealed archives:

![Standard three-pass reconstruction](low-spp-denoise-2026-12-23/4k-legacy.jpg)
![Extended five-pass reconstruction](low-spp-denoise-2026-12-23/4k-candidate.jpg)

The local room offers **Guided denoising → On — stronger low-SPP smoothing**.
Its automated physical preflight compares standard/extended analytic results
before rendering. The independent `renderer.denoise.guidedSpatial.enabled` flag
still defaults off; standard mode retains its existing defaults. Raw/cleaned
comparison and exports remain available.

[Machine-readable results](low-spp-denoise-2026-12-23.json) contain source pins,
memory, measurements and archive seals. Local archives under `output/playwright/`:

| Archive | SHA-256 of evidence manifest |
|---|---|
| `renderer-guided-denoise-native-1080p-2026-12-23` | `e154e43bd6fa2cbfff8a4454d487e533d1544531dc411154a8c469e62e3f1827` |
| `renderer-guided-denoise-native-4k-2026-12-23` | `44a0e516b74781c34fdb34a90e40ddbb33d65da7115472f3ade76b97c44bd0a5` |

The final history audit verified all 40,107 manifested files across 154 prior
archives unchanged. The 44 previously known unlisted historical files are still
reported, not silently repaired or omitted. New archives have strict inventories.

Portable validation: 614 package tests, 96.18% line coverage; both changed source
modules appear at 100% line coverage. The native harness has 262 passing tests.
Lint, types, build, package and Zero-Three gates pass. CI after push remains a
separate delivery gate; no main/CD release, live flag change or white-paper
performance advancement is implied.

Follow-up: separate diffuse/specular reconstruction for currently protected
noise, reduce filter cost, and qualify moving views and converged image quality.
Neither wider blurring nor rejected lighting-cache output may stand in for those
checks. Three.js remains prohibited.
