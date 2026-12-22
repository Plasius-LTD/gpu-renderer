# Diffuse-lighting and static-shadow cache screen — 22 December 2026

Task [#320](https://github.com/Plasius-LTD/gpu-renderer/issues/320); [ADR 0071](../adrs/adr-0071-experimental-lighting-caches.md); [machine-readable measurements](lighting-cache-screen-2026-12-22.json).

**Experimental, not qualified for adoption.** Both native campaigns completed (58 frames total). Shadow reuse is exact but slower; diffuse reuse changes the image visibly and does not establish a matched-quality speedup. Keep both selectors disabled.

## Workload and timing

Apple M2 Max, WebGPU Metal, full 354,246-triangle room with the Eames chair, sofa, astronaut and filled glass. Native 1920 × 1080 and 3840 × 2160; one completed camera sample per pixel, sequence period 32, seed 7, 20 ordinary and 2,048 separately capped optical events. Denoise and splitting disabled. The camera, materials, assets, environment, sampling, limits and cache configuration were unchanged between resolutions.

| Resolution | Mode | Paired baseline ms | Cold cache ms | Warm cache ms | Mean improvement | Lower 95% bound |
|---|---|---:|---:|---:|---:|---:|
| 1080p | shadow | 10477.50 | 10764.15 | 10613.70 | -1.33% | -18.94% |
| 1080p | diffuse | 10394.85 | 10618.20 | 9672.80 | 6.92% | -25.17% |
| 1080p | combined | 11475.50 | 11677.55 | 10346.65 | 9.84% | 2.18% |
| 4k | shadow | 39506.05 | 40825.10 | 41026.90 | -3.90% | -44.55% |
| 4k | diffuse | 39660.35 | 40904.15 | 36369.80 | 8.29% | 1.51% |
| 4k | combined | 39285.95 | 39960.65 | 35606.00 | 9.36% | 4.71% |

Two balanced timing pairs per mode are exploratory. The retained paired percentage calculation uses a two-sided Student t 95% interval. All timing screens failed. The 4K combined lower bound, 4.71%, is below the 5% minimum; it must not be rounded into a pass. These are complete-job measurements, not isolated GPU pass timings or sustained frame rates. Cold/warm refers to lighting-cache construction/reuse; shader-driver startup is separate.

## Image and work findings

All cold controls, shadow-only warm controls and final cache-off controls are bit-exact in linear HDR and display, with unchanged path accounting. The 13 GPU eligibility/query-key and 16 immutable-bank/copy controls passed at both resolutions. All completed camera sample counts are correct; no device loss, timeout or invalid radiance occurred in these two successful campaigns.

| Resolution | Baseline segments | Warm diffuse segments | Reduction | Diffuse NRMSE | Relative energy drift | Shadow reuse |
|---|---:|---:|---:|---:|---:|---:|
| 1080p | 5,202,622 | 3,584,752 | 31.10% | 0.450996 | 0.004201% | 3.533% |
| 4k | 20,814,836 | 15,730,345 | 24.43% | 0.457125 | 0.005496% | 0.883% |

Diffuse images have distracting cell-shaped patches on walls and floor. Small mean energy drift does not establish local fidelity. The unchanged NRMSE screen fails; comparison against a noisy one-sample control includes changed noise and cannot replace a converged reference or the agreed 4/5-per-category visual assessment. No full-fidelity score is claimed.

The current diffuse lookup has no spatial reconstruction and switches between accepted cell means and native fallback. Cell publication, validity and reconstruction require isolated image tests before another candidate is eligible for adoption. Exact shadows preserve correctness but the bounded full-query table covers too little work: only 262,144 queries are reused at either resolution, while 4K requests 29,683,018 queries. Hash-only matching or approximate visibility is not a valid shortcut.

Primary intersections, direct lighting, protected material transport and unchanged scheduling still run. Fewer segments are not proportional GPU-time savings; the cache also adds lookup, copy and training work. A causal pass-time breakdown for this candidate remains required.

## Memory and rollout

The paired runner keeps 119,538,688 application-visible cache bytes resident, approximately 114 MiB, including during its uncached control jobs. Both banks, tile observation records, uniform and diagnostic buffers are included. This remains under the configurable 128 MiB admission cap. A wholly disabled cache runtime creates no cache resources or pipelines. These allocations are not a physical VRAM residency measurement, and no memory saving is claimed.

The selectors `renderer.lighting.diffuseCache.enabled` and `renderer.lighting.staticShadowCache.enabled` remain internal, independent and default off. Production registration/consumer integration, camera and lighting changes, scene invalidation image controls, broader scenes, converged-reference quality and longer matched-quality timing remain open. Production and renderer #259 holds are unchanged. Three.js is prohibited, including fallback.

## Validation and provenance

622 package tests passed, zero skipped; 96.25% overall line coverage and 100% for every changed source module. Lint, types, runtime dependency audit, build, package checks and Zero-Three source/dependency/artifact gates passed. Each laboratory passed 259 portable checks before GPU acquisition. [Source-commit CI](https://github.com/Plasius-LTD/gpu-renderer/actions/runs/51030391254) passed; source commit `20eeed32c19ceb51592d02e1603a5d3b979f4fbb` is pinned in both archives.

Each archive contains native PNGs, full linear-HDR chunks, independent decoded-image checks, counters, configuration, source hashes, elapsed times and cleanup receipts. Raw data is retained locally, not published in this repository. The public JSON records hashes and derived measurements without implying that the multi-gigabyte archives are downloadable here.

| Archive | SHA-256 of complete evidence manifest |
|---|---|
| `renderer-lighting-cache-copy-1080p-2026-12-22` | `12369b2648f637db0678ac4abbfbdb7983b08deb3ddefc4605299f3830fd4ccd` |
| `renderer-lighting-cache-copy-4k-2026-12-22` | `6cba46dace36b24f8b4c1a871cdd7ce3266606dc017f42a8e834d33bcfc96f93` |

The 4K history verification checked 150 prior archives and 37,910 manifested files unchanged; 44 already-recorded unlisted historical files remain explicit. Both new archive inventories are strict. Earlier binding-limit, setup-deadline and same-buffer-copy failures remain separately sealed; none supplies accepted timings. No prior evidence was rewritten.
