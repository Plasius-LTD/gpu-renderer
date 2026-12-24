# Denoiser alternatives: native M2 Max investigation

Task [#218](https://github.com/Plasius-LTD/gpu-renderer/issues/218), site
Story #2249 / Feature #2114. Executed 24 December 2026. Research only; production
renderer source, defaults, remote flags, sampling and transport are unchanged.

**No tested alternative meets the native 4K sub-5-ms target at matched quality.**
Changing arithmetic barely improves cost. Separable and reduced-pass filters
run faster but fail the frozen diffuse-quality gate and visibly leave more
noise/structured mottling. They remain test fixtures, not new runtime options.

## Comparison with existing real-time solutions

| Approach reviewed | Useful mechanisms | Integration gap in this WebGPU renderer |
| --- | --- | --- |
| NRD REBLUR / RELAX | Temporal reconstruction, separate diffuse/specular signals, material demodulation and surface guides | Requires signal separation, motion/history and a WGSL integration. Its ordinary denoisers target opaque surfaces; general glass transparency is not directly supported. |
| FidelityFX Denoiser | Tile classification, reprojection, variance and cached small spatial kernels | Its reflection-specific inputs and HLSL/GLSL kernels need integration/porting; it is not a denoiser for our combined image by substitution. |
| SVGF-style reconstruction | Reuse valid earlier samples and use variance to control spatial filtering | Requires independently sampled frames, history validation, motion and disocclusion handling. Current spatial filtering has no temporal reconstruction. |
| Apple MPS SVGF | Native Metal temporal denoising with motion and current/previous depth-normal textures | Native Metal API, not a browser WebGPU call. Potential native reference/integration option, not benchmarked here. |
| Open Image Denoise | Learned image reconstruction with auxiliary albedo/normal and Apple Metal support | C/C++/Metal interface; not a browser WebGPU replacement. Useful for a separately measured native quality reference. |

Primary references checked 24 December 2026:
[NRD](https://github.com/NVIDIA-RTX/NRD),
[FidelityFX](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/denoiser/),
[SVGF paper](https://research.nvidia.com/labs/rtr/publication/schied2017spatiotemporal/),
[Apple MPS](https://developer.apple.com/documentation/metalperformanceshaders/mpssvgfdenoiser),
[OIDN](https://www.openimagedenoise.org/documentation.html).
The NRD documentation reports 2.55 ms for diffuse+specular REBLUR on RTX 4080
at native 1440p. That supports investigating its architecture; it does not
establish performance on M2 Max at 4K. None of these libraries was integrated
or benchmarked in this experiment. No external runtime dependency was added.

## What was measured here

Physical Apple M2 Max / Metal-3 WebGPU, full 354,246-triangle room including
sofa, Eames, astronaut and filled glass. Native 1920x1080 and 3840x2160, one
completed camera sample/pixel, 32-sample sequence, seed 7, 20 ordinary bounces
and separate 2048 optical-interface cap. Raw HDR, full sample/ray controls,
the prior strong filter and corrected six-pass output match frozen references.
The denoiser shares its actual production resources, ABI and source assembly;
only a test-server injection selects experimental shader transformations.

Ten alternating warmup applications precede six alternating measured pairs.
All observations are in the [JSON](denoise-alternatives-2026-12-24.json).
GPU timestamps include filtering and tone mapping, exclude primary-guide
capture, presentation and readback. Completed postprocess-job time is also
retained. These are not full-frame render times or FPS measurements.

| Candidate | 1080p paired control -> candidate median | 4K paired control -> candidate median | Diffuse RMSE / strong reference | Disposition |
| --- | ---: | ---: | ---: | --- |
| Algebraic weights, six passes | 4.522 -> 4.456 ms | 18.186 -> 18.088 ms | 0.977 | Analytic quality passes; improvement confidence gate fails at both resolutions |
| Separable diffuse, six passes | 6.291 -> 3.506 ms | 18.252 -> 10.912 ms | 2.501 | Reject quality; optical pixels are bit-identical to control |
| Separable + algebraic, six passes | 6.029 -> 3.473 ms | 18.317 -> 11.010 ms | 2.501 | Reject quality |
| Separable + algebraic, four passes | 6.062 -> 2.556 ms | 18.317 -> 7.930 ms | 4.590 | Reject quality |
| Compact kernel, two passes | 6.062 -> 2.359 ms | 18.317 -> 7.307 ms | 4.070 | Reject quality |

The frozen diffuse limit is <=1.10 of the strong reference and <=0.80 of legacy.
No threshold was relaxed. All candidates pass constant/texture/normal/identity/
reflected-edge and invalid/protected guards, but those guards alone do not
establish adequate denoising. Native previews confirm worse wall/floor noise
and grid-like residual structure for the separable candidate.

Arithmetic changes 919 / 3,946 native pixels with maximum RGB difference
0.000488 / 0.000977 from the six-pass control. It is not bit-identical. Its
paired savings are 1.44% / 0.42%, with lower 95% bounds 0.09% / -0.23%; both
fail the required 5% minimum. There is no justification to ship the additional
algorithm variant for this measured gain.

The separable six-pass 4K cost saving is about 40%, with a lower 95% bound of
40.01%, but its quality failure rejects adoption. Faster rejected candidates
are retained to show the cost/quality frontier, not advertised as improvements.

The 1080p control varies between measurement blocks (4.52-6.29 ms). Report each
candidate against its own alternating control, not the fastest unrelated run.
This is not proof of a stable sub-5-ms 1080p solution. No observations were
removed. Tone mapping without filtering costs 0.164 / 0.754 ms; most of this
postprocess cost comes from filtering. The arithmetic screen does not by itself
prove a bandwidth, cache or driver bottleneck.

All candidates preserve raw radiance, validity and protected pixels. The
separable-only version preserves glass/gloss filtered HDR exactly. Algebraic
versions have small rounding changes; the two-pass version also changes final
half-float staging. None fixes high-contrast 1-SPP optical grain.

Textures are unchanged: six-pass added allocation remains 49,768,192 bytes at
1080p and 199,067,392 bytes at 4K with borrowed scratch. Reducing pass uniforms
does not meaningfully reduce memory. These are allocated bytes, not physical
VRAM residency. Candidate resources are destroyed between comparisons.

## Direction supported by this investigation

Investigate a WebGPU temporal, variance-guided reconstruction path with
separated diffuse and specular signals, material demodulation, selective tile
work and small spatial kernels. Keep full-resolution geometry/texture edges.
Lower-resolution diffuse reconstruction with edge-aware upsampling is another
candidate to measure, not an assumed quality-preserving shortcut.

For glass, primary surface normals/depth are insufficient to describe the
reflected/refracted scene. Design secondary-hit/virtual-surface guidance and
explicit conservative rejection for unsupported optical paths before temporal
reuse. Camera cuts, newly visible surfaces, moving objects, changing light and
new samples must all be tested. Repeating the same seed/image is not evidence
of convergence or temporal noise reduction.

This requires a separate tracked history/signal contract before implementation;
the current within-frame denoiser is not silently changed. The existing 4K
filter already uses about 190 MiB of its 192 MiB allocation cap. Temporal buffers
must be explicitly budgeted and existing storage reconsidered; do not silently
raise the cap or describe fewer passes as lower texture memory.

Sub-5 ms remains a measured goal, not an established feasibility claim for all
M2 Max/4K scenes. Require cold-frame quality, camera motion, disocclusions,
converged HDR comparisons and the agreed 4/5 categories as well as throughput.

## Evidence and delivery

Experimental shader source: commit `8de078a8cbef98cce70b1f4da5f73d0d1e753c39`,
`tests/fixtures/denoise-alternatives.js`. Production denoiser: unchanged from
`046d332d30655bac7a09f3253997455d709b3c63`. Transport and asset provenance are
identical to the [previous qualification](glass-denoise-2026-12-23.md).

Accepted archives:

- `output/playwright/renderer-denoise-alternatives-1080p-2026-12-23`
  (folder label retained; actual execution is 24 December, recorded in receipts).
  Seal `e9ad84820a4d047d98771f57c8b82461f71a964af1463afd23b37d2e4f6bd535`.
- `output/playwright/renderer-denoise-alternatives-4k-2026-12-24`.
  Final seal and exact-head CI are recorded in Task #218 / the delivery PR.

Known GPU/model workloads were held or monitored quiet. Continuous monitoring
recorded zero models/competing inference processes and maximum gaps of 1.065 /
1.205 seconds. This is not proof of machine-wide exclusivity. Browser foreground
checks passed. Owned GPU devices, browser sessions and servers were cleaned up.

The first host test invocation omitted Node's required experimental VM flag;
its failure log is retained and the prescribed validation command passed.
Two pre-acquisition launcher inventory refusals are retained. Six offline CLI
analysis files were excluded from runtime acquisition inputs, with checks that
they are not imported by runtime modules; the 192-input ceiling was unchanged.
Those offline analyses remain in the sealed 1080p archive. No GPU timeout or
quality limit was relaxed. Verification confirms 45,479 manifested files in
165 prior archives unchanged, retaining the 45 documented historical unlisted
files without repairing prior exceptions.

632 package tests pass with 96.2% line coverage; 270 portable harness tests pass
in each laboratory. Lint, type checks, build, package inspection, runtime audit
and source/dependency/bundle/tarball/SBOM Zero-Three gates pass. Exact-head pushed
CI status is retained in the delivery PR and Task #218. No production/main/CD
release or remote flag change is part of this investigation.

Reduced display previews only; native PNGs and linear HDR remain authoritative:

![Six-pass control](denoise-alternatives-2026-12-24/reference-display-preview.jpg)
![Rejected separable six-pass filter](denoise-alternatives-2026-12-24/separable-display-preview.jpg)
