# Compact and specular denoise screen — 23 December 2026

Task [#218](https://github.com/Plasius-LTD/gpu-renderer/issues/218),
Story [#2249](https://github.com/Plasius-LTD/plasius-ltd-site/issues/2249),
Feature [#2114](https://github.com/Plasius-LTD/plasius-ltd-site/issues/2114).
Status: experimental; no production activation or qualified frame-rate claim.

Correction from the subsequent canonical-hit audit: the synthetic glass in this
screen used ordinary hit type 0. Native transmission emits type 3, which this
version did not admit. The retained 4K guide contains zero transmission-class
pixels; all 59,714 glass pixels stayed protected. Therefore the synthetic error
reduction below does **not** establish native glass denoising. The original
receipts, images, hashes and timing observations are preserved unchanged. See
[canonical glass qualification](glass-denoise-2026-12-23.md) for the correction.

The compact filter is a promising cost reduction. The bounded glass/glossy
filter passes the analytic reflection-edge tests, but substantial high-contrast
1-SPP grain remains in the room. Do not describe the glass as fully denoised or
these images as converged. Both mechanisms remain independently default off.

## Change and frozen acceptance

The existing strong filter performs five 25-tap passes. The compact candidate
performs six nine-tap passes: 54 rather than 125 neighbour positions per eligible
diffuse pixel, with a similar maximum spatial footprint. This reduces nominal
neighbour work; it does not guarantee a particular GPU-time saving.

The optional specular path uses primary mapped normals, distance, class and an
exact packed object/material identity, with two radius-one passes by default.
It never divides reflected/transmitted light by diffuse albedo. Range, normal,
depth and identity gates limit mixing, and the maximum blend is 0.8. Large IDs
remain protected in newly eligible specular surfaces. Existing rough-surface
filtering retains its previous eligibility rules. No ray, BSDF, MIS, sample
sequence, termination or raw-radiance change is part of this experiment.

Frozen analytic limits remain unchanged: compact RMSE <=1.10 times the strong
filter and <=0.8 times the original filter; texture error <=0.5%; specular
smooth-patch RMSE <=0.7 times input; reflection edge/detail and identity guards;
invalid/protected pixels and constant-HDR requirements. No threshold was relaxed.

## Physical correctness

All analytic controls executed on physical Apple Metal WebGPU. Results were
identical in the accepted 1080p and 4K campaigns:

| Analytic measurement | Result |
| --- | ---: |
| Compact diffuse RMSE / strong filter | 0.976744 |
| Compact diffuse RMSE / original three-pass filter | 0.705365 |
| Specular smooth-patch RMSE / raw | 0.238472 |
| Combined smooth-patch RMSE / raw | 0.248946 |
| Maximum reflected-edge absolute error | 0.0000976622 |
| Maximum reflected stripe-detail error | 0.0000488311 |
| Maximum object-identity boundary error | 0.000195265 |
| Compact texture relative error | 0.370277% |
| Compact normal-detail relative error | 0.0629646% |
| Constant HDR error / invalid pixels / guide failures | 0 / 0 / 0 |

The approximately 75% specular error reduction is from known-truth synthetic
patches, not a percentage improvement in full-room quality. The independent
oracle rejects a no-op filter, blurred reflected edges, identity leakage,
protected-pixel changes and nonzero output from invalid counts.

The native scene retains 354,246 triangles, the room, sofa, Eames chair,
astronaut and filled glass. Both campaigns use one actual camera sample per
pixel, a 32-sample sequence period, fixed-pattern seed 7, 20 ordinary bounces
and a separate 2048-interface cap. Resolution is native 1920×1080 / 3840×2160;
the small analytic probes are not performance substitutes.

- Completed samples: 2,073,600 / 8,294,400, exactly as requested.
- Raw HDR, displayed raw output and ray/count controls match the frozen native
  references. Raw input remains unchanged after all filters.
- The strong-filter HDR is bitwise identical to the prior sealed strong output.
- Every candidate has zero invalid pixels and zero changes to its protected
  pixels. Native PNGs, HDR chunks, source pins and guide records are retained.
- Combined filtered mean RGB is 0.975018 / 0.973881 of raw; the strong filter is
  0.966707 / 0.965655. These biased spatial estimates are not energy-conservation
  or recovered-detail claims. Raw energy remains unchanged.

## Timings: screening only

Each comparison uses six alternating pairs on the same native rendered input.
GPU timestamps cover filtering plus tone mapping, excluding presentation,
primary-guide capture and readback. Completed postprocess jobs additionally
include encoding, submission, completion and presentation, but exclude readback.
Guide capture is additional work inside the diagnostic render. The benchmark
captures both guide sets to support same-input comparisons; that is not a
production one-mode cost measurement.

Local model activity overlapped these campaigns, and timing variance was high.
These values must not be promoted as an uncontended benchmark or matched-quality
performance qualification. In particular, do not compare the 1080p and 4K
absolute values as resolution scaling evidence.

| Mode | 1080p paired baseline → candidate GPU ms | 4K paired baseline → candidate GPU ms |
| --- | ---: | ---: |
| Compact only | 22.184 → 13.238 | 29.524 → 16.646 |
| Specular only | 19.137 → 26.706 | 30.179 → 38.339 |
| Combined | 24.642 → 16.679 | 30.933 → 20.972 |

At 4K the compact-only numerical confidence gate passes: lower 95% paired
improvement 28.72%, versus the variance-derived requirement 24.84%. Other
comparisons fail their numerical gates. The background-work limitation still
prevents promoting the compact result as a qualified performance gain. The
full values, paired bounds, job medians and allocation totals are in the
[machine-readable results](specular-denoise-2026-12-23.json).

Diagnostic render jobs, including readbacks, took 37.836 s / 39.933 s under the
recorded workload. They are not unprofiled steady-state frame times. Denoise-only
timings are not FPS, and this does not establish the 24-FPS or 80%-fidelity goal.

## Allocation and remaining noise

With borrowed scratch, compact mode owns 39.5525 / 158.2048 MiB, essentially
unchanged from strong mode (one extra 256-byte uniform slot). Combined mode owns
47.4626 / 189.8455 MiB. Its exact identity guide adds four bytes per pixel:
7.910 / 31.641 MiB. All remain within the unchanged per-denoiser 192-MiB cap.
These are application-visible allocations, not physical VRAM residency. The
comparison retains multiple denoisers simultaneously; that larger benchmark
peak is recorded separately and is not a single-mode allocation claim.

The first-hit guide describes the glass/visor surface, not objects seen through
or reflected by it. Conservative range gates therefore preserve substantial
high-contrast 1-SPP grain. Removing those gates would also smear real reflection
detail; this iteration does not do that. Reflected/refracted hit guidance or
separated lighting lobes, converged scene references and motion tests remain
further work. The spatial filter cannot reconstruct missing samples reliably.

These display previews are downscaled; native originals and linear HDR remain
in the archives and are the comparison evidence:

| Prior strong filter | Combined experiment |
| --- | --- |
| ![Strong filter preview](specular-denoise-2026-12-23/4k-strong.jpg) | ![Combined preview](specular-denoise-2026-12-23/4k-combined.jpg) |

## Provenance, failures and validation

Renderer source: [ab83329](https://github.com/Plasius-LTD/gpu-renderer/commit/ab83329).
Corrected oracle: [126c2a6](https://github.com/Plasius-LTD/gpu-renderer/commit/126c2a6).
Room presets/preflight: [3334326](https://github.com/Plasius-LTD/gpu-renderer/commit/3334326).
Transport remains renderer `cf989ec3dc0ade6d2917d7fa097c769e12604b7a`, lighting
`846d6215397fad0a8f53bcf990428e71863f9936`, shared
`b68f8682735fa8bffb5179d5e11342521a2f9446` and performance
`484ed17f41d57237e879e7a8413b447a40c24119`. Source hashes are retained per archive.

Two unsuccessful attempts remain intact. The first found an oracle mistake:
completion-count invalidity belongs to the filter, not geometry capture. The
correction additionally requires every invalid output channel to be zero. The
first 4K attempt stopped at 416/510 completed tiles at the aggregate 60-second
frame deadline during background activity; it is not an accepted render.

The retry separates a 240-second whole-frame limit from the existing 30-second
GPU-operation waits and 60-second inactivity guard. Only strictly increasing,
validated completed-tile acknowledgements renew inactivity. Duplicate progress
cannot extend it, and the absolute frame/campaign deadlines still release
resources. Fake-clock regressions cover stalls, total deadline, invalid progress,
insufficient remaining time, cleanup and preservation of GPU errors. Quality and
performance thresholds are unchanged.

Package validation: 621 tests pass, 96.19% line coverage; both changed renderer
source modules appear in LCOV at 100% line coverage. Lint, type checks, build,
package checks, runtime dependency audit and all Zero-Three artifact checks pass.
Native harness: 262 checks for the initial campaigns, 265 for the progressing
frame retry. Browser checks cover independent selection, reset to off, physical
combined preflight and desktop/narrow layout. Only a missing favicon was logged.

See the archive seals and retained validation inventory below. No main merge,
production flag change, CD release, white-paper advancement or local publishing
is part of this delivery. Existing renderer #259 holds remain unchanged.

| Retained local archive | SHA-256 of `evidence.sha256` |
| --- | --- |
| `renderer-specular-denoise-1080p-2026-12-23` — oracle rejection | `4b36393d73685b787b8faab933be62d295f01f86eccc58f5b64036a278d18464` |
| `renderer-specular-corrected-1080p-2026-12-23` — accepted native controls | `311fe624399be3dad4a070369efe996e81d23b3a7a48e6129f8e34873f826da9` |
| `renderer-specular-corrected-4k-2026-12-23` — aggregate deadline | `a100136ffbd51bbac07fdc973afb30aefd1cf2c39400570d98d21a413ddc2142` |
| `renderer-specular-progress-4k-2026-12-23` — accepted native controls | `698e4070ead9d7709b06b65dda60af3aed5c1b4805915fce07c4fa892281102f` |

Read-only history verification confirms all 41,775 manifested files across 158
prior archives unchanged. The 44 previously known unlisted historical files
remain unchanged; history was not repaired or silently cleaned. The final new
archive has 743 files / 396,821,967 bytes and passes strict inventory verification.
