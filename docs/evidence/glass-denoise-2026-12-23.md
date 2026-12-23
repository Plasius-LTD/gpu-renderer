# Canonical glass denoise and cost screen — 23 December 2026

Task [#218](https://github.com/Plasius-LTD/gpu-renderer/issues/218),
Story [#2249](https://github.com/Plasius-LTD/plasius-ltd-site/issues/2249),
Feature [#2114](https://github.com/Plasius-LTD/plasius-ltd-site/issues/2114).
Experimental, default off. No production, full-frame FPS or 80%-fidelity claim.

The previous specular filter never admitted the room's glass: production
transmission hits have type 3, while its synthetic glass incorrectly used type 0.
The retained 4K guide contained zero transmission-class pixels. The correction
now guides all 59,714 glass pixels at 4K and 14,931 at 1080p. Grain is softened,
but high-contrast optical grain remains visibly unresolved at one sample/pixel.

Five compact passes cost less than six, with identical glass/glossy output.
The 4K timing gate passes; the 1080p timing gate does not. Five passes also leave
more visible broad wall mottling, despite passing the existing analytic gates.
Therefore this is an optional cost/quality experiment, **not** a demonstrated
matched-quality full-scene improvement or a replacement for the six-pass glass
preset. The independent early-finalization experiment preserves HDR exactly but
does not improve time on this device and remains disabled.

## Implementation and controls

- `renderer.denoise.transmissionSpatial.enabled` requires guided/specular parents.
  Admit canonical type-3 optical hits only with opaque coverage, supported kinds,
  representable exact object/material identity and no emission. Keep alpha,
  misses, rejected hits and invalid sample counts protected. No new texture.
- `renderer.denoise.finalizeSpecularEarly.enabled` independently skips later
  specular copies only when final-output parity and explicit f16 staging match.
  Unsupported configurations retain the existing copy path. It still dispatches
  the diffuse passes; fewer stores did not translate into lower measured cost.
- Execute the canonical production hit-classification WGSL in the physical
  probe. Require positive native glass-guide coverage before timing.
- Room controls retain six-pass **glass + gloss**, with separate **lighter
  smoothing** (five compact passes) and **early finish** experiments. Preflight
  uses the selected pass count and flags. All remote/default behavior stays off.

The renderer modules were measured at commit
[`f69cda8`](https://github.com/Plasius-LTD/gpu-renderer/commit/f69cda8f5f6294c6ea80d7f748b5a3f9a0668b95).
Transport remains the frozen `cf989ec3dc0ade6d2917d7fa097c769e12604b7a`
reference plus the previously retained bounded-submission laboratory overlays;
lighting is `846d6215397fad0a8f53bcf990428e71863f9936`, shared is
`b68f8682735fa8bffb5179d5e11342521a2f9446`. The
[machine-readable results](glass-denoise-2026-12-23.json) retain source-content
hashes, configuration, timings, controls and image hashes.

## Physical and image results

Apple M2 Max, Apple/Metal-3 physical WebGPU; native 1920×1080 and 3840×2160.
Frozen room, sofa, Eames, astronaut and filled glass: 354,246 triangles,
one actual sample/pixel, 32-sample sequence period, fixed-pattern seed 7,
20 ordinary bounces and a separate 2048-interface cap. No sample, ray, BSDF,
MIS, termination, material or raw-HDR change.

Both native resolutions pass:

- Exact raw HDR/display/ray/count controls and unchanged raw input after filtering.
  All 2,073,600 / 8,294,400 requested camera samples complete.
- Exact prior strong-filter and previous combined-filter HDR controls.
- Zero invalid or protected-pixel changes. The glass correction changes only
  transmission-class pixels; other classes remain bit-identical.
- Early finalization is bitwise HDR-equivalent to corrected six-pass filtering.
- Five-pass glass **and glossy** pixels are bit-identical to six-pass output.
  Diffuse reconstruction changes, so full-image equivalence is not claimed.

The correction changes 13,484 / 54,051 glass pixels. Their total RGB sum is
0.995890 / 0.995622 of raw. This measures spatial-estimator bias, not recovered
detail or transport energy conservation. Raw energy remains unchanged.

| Analytic control | Result |
| --- | ---: |
| Corrected glass/gloss smooth-patch RMSE / raw | 0.248946 |
| Five-pass diffuse RMSE / strong five-pass reference | 0.807017 |
| Five-pass diffuse RMSE / original three-pass reference | 0.582795 |
| Five-pass texture relative error | 0.062967% |
| Maximum default two-pass specular reflection-edge error | 0.0000976622 |
| Maximum default specular detail error | 0.0000488311 |
| Maximum identity-boundary error | 0.000195265 |
| Invalid pixels / guide failures | 0 / 0 |

Six physical early-finalization configurations cover local/total pass pairs
1/3, 2/4, 1/5, 3/5, 2/6 and 3/6, including parity fallback. Every pair has zero
HDR differences and passes the unchanged edge/detail limits. Known-truth tests
reject no-op filtering, reflected-edge blur, identity leakage and invalid output.
Synthetic patch improvement is not a percentage improvement in room quality.

## Paired timing and limits

Ten alternating warmup applications precede six alternating measured pairs per
comparison in the final 4K/1080p screens. All measured observations are retained.
The earlier accepted 1080p screen used one warmup per output; its different
protocol and results remain separately recorded, not pooled or substituted.

GPU timestamps cover filtering plus tone mapping, excluding primary-guide
capture, presentation and readback. Completed postprocess jobs include encoding,
submission, completion and presentation but exclude readback. The diagnostic
full-room render captures several guide sets for same-input comparisons; it is
not an end-to-end production FPS benchmark.

| Resolution | Six-pass GPU median | Five-pass GPU median | Paired mean saving | Lower 95% CI | Required | Timing gate |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1080p | 8.454 ms | 7.078 ms | 14.79% | 2.15% | 16.96% | Fail: variance |
| 4K | 18.547 ms | 15.958 ms | 13.93% | 12.80% | 5.00% | Pass |

Postprocess-job medians are 10.05→8.45 ms at 1080p and 19.95→17.55 ms at 4K.
The gate is `max(5%, 2 × baseline coefficient of variation)`; 1080p baseline CV
was 8.48%, versus 0.99% at 4K. Timing drift at 1080p remains unexplained. No
outliers were removed. The 4K cost gate does not establish matched full-scene
quality: the visible diffuse mottling trade-off still needs converged references.

The early-finalization candidate was about 2% slower in the final paired GPU
screens. Neither resolution passes its improvement gate. Do not recommend it as
a performance fix on this evidence.

Five-pass application-visible added filter allocation, borrowing caller scratch:
49,767,936 bytes at 1080p and 199,067,136 bytes at 4K (47.462 / 189.845 MiB).
Only 256 uniform bytes are saved versus six passes; textures are unchanged.
This is not a meaningful memory reduction or a physical VRAM-residency claim.
Multi-variant laboratory peaks and diagnostic staging are reported separately
in the JSON and are not one-mode production allocations.

## Workload isolation and retained evidence

Other active chats held model/training work during accepted captures. Continuous
monitoring recorded empty shared-model residency, no detected isolated inference
processes and no missing samples (maximum gap 1.079 seconds). Browser foreground
checks and process inventories were retained. This detects known competition;
it does not prove absence of every unrelated machine workload. All owned devices,
benchmark browsers and servers were released before other chats resumed.

Two pre-acquisition refusals are retained: the first incorrectly counted the
idle shared daemon; a listening-PID regression corrected that monitor defect.
The second correctly detected newly loaded shared-model work. After waiting,
the shared model was unloaded from memory without deleting its files/service.
Accepted captures contain no detected overlap. The first accepted 1080p screen
and every previous rejected/contended archive remain intact.

Native PNGs, linear-HDR chunks, guides, source copies, warmups, every timing pair,
monitor records and portable tests are archived under `output/playwright/`:

- `renderer-glass-denoise-1080p-2026-12-23`: pre-acquisition monitor refusal.
- `renderer-glass-quiet-1080p-2026-12-23`: first corrected native control.
- `renderer-glass-quiet-4k-2026-12-23`: pre-acquisition real-workload refusal.
- `renderer-glass-uncontended-4k-2026-12-23`: final native 4K screen.
- `renderer-glass-five-1080p-2026-12-23`: final native 1080p screen and delivery evidence.

The 4K archive's original seal remains unchanged. Its read-only history verifier
finished after sealing and added one receipt; that receipt is separately hashed
in the final archive rather than rewriting the original seal or deleting it.
The original 44 known historical unlisted files are also retained. This exception
does not alter any rendered image, timing or original manifested file.

624 package tests pass, with 96.2% line coverage and both changed renderer modules
at 100%. Lint, type checks, build, package inspection, runtime dependency audit
and Zero-Three gates pass. Required exact-head CI/review status is tracked in the
PR and Task. No main/CD release or production flag activation is part of this work.

## Remaining work

High-contrast glass/visor grain and broad diffuse mottling remain at 1 SPP.
Primary guides cannot identify all reflected/refracted scene boundaries, so
weakening range guards to blur those features is not accepted. Retain six-pass
glass smoothing as the conservative local preset; five-pass remains an explicit
trade-off. Next qualification needs stable repeated 1080p timing, converged
full-scene HDR references, motion tests and the agreed 4/5 quality categories.
Neither a 24-FPS claim nor a white-paper adaptive-performance claim is justified.

Display previews only; native PNG/HDR evidence remains in the archives:

![Corrected six-pass glass filtering](glass-denoise-2026-12-23/4k-six.jpg)
![Optional five-pass cost experiment](glass-denoise-2026-12-23/4k-five.jpg)
