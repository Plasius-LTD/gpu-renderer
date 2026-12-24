# Changelog

All notable changes to this project will be documented in this file.

## 0.1.0 - 2026-02-10

- Initial scaffold for `@plasius/gpu-renderer`.
- Added framework-agnostic WebGPU renderer lifecycle APIs.
- Added XR manager binding helper to integrate with `@plasius/gpu-xr`.
- Added unit tests, demo, and ADR documentation.

## [Unreleased]

- Investigate real-time denoiser alternatives and retain native 1080p/4K paired
  cost/quality evidence (#218). Add fixture-only arithmetic/separable candidates
  and regression-tested comparison metrics. Reject faster configurations that
  fail diffuse-quality requirements; document temporal and optical guidance gaps
  without changing production rendering or claiming a sub-5-ms 4K solution.

- Add explicit canonical transmission eligibility and exact early specular
  finalization behind separate default-off denoise flags (#218). Correct the
  physical probe to execute production hit classification, protect unsupported
  hits and retain prior evidence. Add independent glass/early-finish presets.
  Retain monitored native 1080p/4K comparisons and an optional five-pass compact
  cost screen. Preserve glass/gloss HDR; document diffuse mottling, inconclusive
  1080p timing and remaining high-contrast grain without promoting the experiment.

- Add independent default-off compact-kernel and bounded specular denoise
  experiments (#218), optional exact surface-identity guidance and analytic
  reflection-edge regressions. Add independently selectable local room presets
  with physical preflight. Preserve standard defaults and raw transport. Retain
  native 1080p/4K exact controls, analytic reflection/detail checks and provisional
  paired timing evidence; glass grain and uncontended performance remain open.

- Add configurable 1–5-pass guided reconstruction and opt-in diffuse albedo
  demodulation for low-SPP experiments (#218). Keep three passes and cloth-only
  demodulation as defaults, protect optical/material boundaries, and apply the
  raw-image blend once. Raw HDR and transport remain unchanged. Add a local
  stronger-smoothing preset with automated physical comparison; explicitly round
  extended half-float output to avoid accumulating truncation drift.

- Add experimental coverage-first progressive GPU sum/count storage, bounded
  focus/stationary work ownership, GPU target generation and native-room prefix
  qualification controls (#286, site#2367). Preserve absolute camera ordinals,
  complete-path normalization and existing disabled allocation/source defaults.
  History admission uses a separate explicit192MiB cap. Released consumer
  integration, moving-camera qualification and matched-quality gains remain gates.
- Retain native1080p/4K progressive-to-canonical8-SPP bitwise HDR equality,
  full-scene budget admission and independent256-ordinal/reset controls. Preserve
  the rough-split cold-operation timeout despite a successful warm retry; no
  convergence, sustained60Hz, matched-quality speedup or total-memory claim.
- Finish progressive queue frontiers immediately after their last GPU work unit,
  avoiding an empty completion batch; preserve original GPU/observer errors and
  invalidate failed history before reuse, with requirements-first regressions.

- Retain the completed native1080p/4K host A/B evidence: exact HDR/count/ray/
  command identity, 7.91/31.64MiB less known host budget backing storage and no
  meaningful completed-job speed gain. Record GPU tile hotspots and separately
  tracked optical, any-hit, compact-storage and material-proposal investigations;
  no runtime candidate or performance improvement is claimed (#169, site#2362).

- Resume controlled performance experiments under explicit provisional user
  acceptance of convergence, retaining failed reference screens (ADR0069).
  Add byte-identical per-tile configuration batching and independent lazy
  uniform-host-map allocation controls, default off in the native fixture.
  Add native CPU workload measurements, exact byte/allocation regressions and
  full-fidelity1080p/4K paired job/HDR/ray/profile capture. No shader/transport/
  resolution/SPP/material change or physical-VRAM/real-time claim (#169).

- Retain the failed corrected1080p convergence screen at unchanged limits and
  add CPU production-WGSL attribution of ordinary BSDF proposal variance. Compare
  canonical and controlled shared lobe weights against an independent physical
  BSDF integral, including null events and conditional first/second moments.
  Preserve sampler/BSDF/PDF bodies and production shaders/defaults; isolated
  variance reduction is not adaptive or GPU-time qualification (#271).

- Prepare a read-only native adaptive image screen that revalidates complete
  corrected references before admitting radial captures. Check exact scene and
  source identity, native tile/sample/histogram accounting, optical telemetry and
  retained allocations; compare global and every SPP tier against both independent
  references using existing lighting metrics and frozen quality limits. Incomplete
  references and uncertain/failing tiers remain blocked/red. No renderer, GPU pass,
  flag rollout or adaptive-performance claim changes (#174).

- Preserve underlying capture/device failures before checking unavailable
  sky-comparison flag metadata; add a failure-first error-precedence regression
  without changing GPU setup bounds (#234).

- Correct ordinary BSDF proposal/PDF consistency: keep rejected glossy draws as
  null events, remove unreported emissive/portal continuation guidance and its
  arbitrary emissive discount, and retain explicit light NEE. Add production-WGSL
  quadrature/physical probes, preserve exact historical shader reconstructions,
  and require a new fixed baseline. No adaptive/performance claim (#271).

- Patch only the affected minimatch/glob development-tool overrides following
  the30-October advisories. Add portable lock-graph, coverage-pattern and
  pre-aborted-directory-traversal regressions; runtime dependencies and renderer
  shaders are unchanged (#234).

- Add a laboratory-only fixed32-SPP uniform/cosine sky-NEE comparison using the
  existing default-off environment-importance flag. Retain actual resolved bits,
  independent reference keys, all HDR/probe/count evidence and same-seed
  continuation identity; restore scene controls on failure/cancellation. Add
  portable regressions and a read-only pinned-metric attribution tool. Production
  transport, defaults, quality thresholds and adaptive-performance gate remain
  unchanged (#234).

- Preserve the original reference-probe GPU failure or timeout when cancellation
  occurs concurrently. Check cancellation after successful waits, retaining
  unconditional timer/device cleanup and the30-second operation bound. Add
  portable error-precedence and cancellation regressions; sampling is unchanged
  (#234).

- Reject duplicate stable-sampler frame indices as independent convergence
  evidence. Add a fixture-only frame-indexed transport reference specialization,
  exact CPU/GPU draw probe and coherent source hashes; retain fixed camera
  points and byte-identical production stable sampling. Preserve and reject the
  initial duplicate reference batch rather than claiming zero noise (#234).

- Replace the obsolete development-only brace-expansion override with the
  patched5.0.12 range, clearing nine propagated tooling audit findings without
  changing the production dependency graph. Add dependency-graph and benign
  glob/expansion regression tests (#234).

- Automate native full-room convergence prequalification at uniform32/128/256
  SPP and independent transport seeds7/19. Preserve per-lane HDR/count/source
  evidence and successful setup observations; add a read-only verifier reusing
  gpu-lighting metrics with frozen convergence/energy screens. Partial/failed
  evidence cannot qualify; transport and adaptive defaults are unchanged (#234).

- Retain streamed64 byte/segment equivalence and passing explicit2048 optical
  controls at unchanged image tolerances. Complete and independently verify all
  six native1080p/4K uniform32 captures (995,328,000 samples,120 HDR chunks), plus
  the deep independent CPU contrast reference. Preserve failed setup/execution
  attempts and distinguish expected pedestal contrast from missing-tail loss.
  Adaptive performance, full-scene convergence and release remain gated (#234).

- Keep optional streamed optical journals explicit about queue boundaries and
  ordinary logical-node depth. Address surface records by logical ownership and
  compare sampled pure-chain prefixes by physical ordinal, not temporary array
  position; reject ordinary-scattered histories rather than certifying them.

- Bound optical diagnostic camera-sample submissions by the existing renderer
  pass ceiling, awaiting completion per chunk without resetting sample ordinals,
  phase state or count/radiance sums. Retain the2048-interface whole-tile timeout;
  keep the30-second operation limit and image gates unchanged. Retain pipeline
  setup-stage failures separately from submitted GPU execution (#234).

- Stream bounded smooth zero-direct optical chains on GPU within logical path
  nodes, keeping physical sample ordinals and ordinary queue/storage limits.
  Keep the optical flag off and default64; validate explicit limits up to2048.
  Count internal queries with optional lazy telemetry and label queue histograms;
  add ownership/normalization, memory, fail-closed readback and off-path tests.
  Preserve failed controls; physical image qualification remains required
  (#234, ADR0067). No adaptive/performance or band-removal claim is made.

- Add a default-off, independently capped smooth optical-interface allowance
  without increasing ordinary scattering limits. Bound added tile storage and
  physical dispatch/telemetry; preserve disabled frame bytes and sample identity.
  Add canonical TIR/counter/energy regressions and explicit automated room/furnace
  controls. Image/adaptive qualification remains gated (#234, ADR 0066).

- Retain passing optical-budget furnace controls at ordinary20/32 plus64
  interfaces:301,989,888 camera samples, unchanged mean/row tolerances and all4
  HDR hashes identical between ordinary limits. Preserve failed off-controls and
  original tail records; native1080p/4K recapture/image review remains pending.

- Add an all-pixel RGB furnace gate without replacing original central gates:
  reproduce severe filled-glass edge loss beyond the ROI, retain3 new1080p
  captures and cancel the larger matrix on the known failure. Record canonical
  optical64 exhaustion and independent128/1024-event reference evidence; validate
  actual reference API limits/depths. Adaptive remains paused (#234).

- Add a default-off original-ray optical-tail diagnostic with an explicit bounded
  allowance, canonical-prefix checks and private scratch; factor its linear
  chain helper without assembling it into production yet. Add numerical struct-
  assignment interpreter litmus coverage; physical shaders are not rewritten to
  accommodate the interpreter. No renderer-memory or performance gain is claimed.

- Preserve the rejected first long-tail trace: independently regenerating a
  camera direction differed by one ULP. Reuse the exact captured96-byte primary
  packet instead; retain the strict prefix gate, completed earlier diagnostics
  on later failure, and cleanup on partial diagnostic allocation failure.

- Correct avoidable smooth bounded+nested optical roulette variance by using
  cumulative prospective throughput with outgoing-medium IOR compensation;
  preserve radiance/BSDF weights, event horizons, sampling dimensions and ordinary/
  split/rough behavior. Add canonical numerical and assembled physical slab
  regressions; image/adaptive qualification remains gated (#234).

- Exclude reversible relative-IOR scaling from bounded nested optical branch
  importance, retaining tint/transmission loss and reciprocal branch PDF
  compensation. Require unit returned weight for every escaped lossless slab
  path; preserve separate failed roulette-only image controls (#234).

- Forward existing bounded canonical selected-sample journals into the optical
  furnace controls to isolate tails/roulette without changing image samples or
  production transport (#234).

- Preserve independent optical/lighting attribution: eight256-SPP controls and
  two native1080p source-isolation captures retain434,700,288 completed camera
  samples. The pedestal-reflection region reproduces independently, but empty/
  index-one furnace row gates still fail at20/32 events. Keep image/adaptive
  gates closed; no production transport or performance claim changes (#234).

- Retain independent optical-reference EXR/linear HDR and read-only row
  comparison tooling; add an explicit32-event diagnostic beside the unchanged
 20-event controls. Failed furnace gates remain failures, not new baselines.

- Add development-only automated known-radiance glass/water furnace and pedestal
  attribution controls, with frozen HDR/count gates, plus room sky-only/sun-only
  lighting isolation. These diagnostics do not qualify room banding or adaptive
  performance and do not change production transport (#234).

- Retain all six native1080p/4K MIS-corrected controls and matched before/after
  evidence:995,328,000 camera samples,120 HDR chunks and3,393,415,448 path segments
  independently reconcile. All13 GPU estimator modes pass frozen tolerances;
  the broad water band persists at both resolutions, so image/energy correctness
  and adaptive performance/publication remain gated (#234).

- Distinguish ordinary diffuse and partial optical inputs in the MIS contract
  preflight; preserve its rejected first native attempt and add an assembled
  numerical regression for all 13 modes. No renderer/tolerance change (#234).

- Correct environment MIS to use the previous surface's actual competing PDF,
  including light-class probability and hemisphere support; preserve unsampled
  procedural glow and portal fallback. Reuse direction.w without growing ray
  records/resources. Add portable estimator regressions and mandatory assembled
  GPU proposal/component/furnace preflight. Native image/banding qualification
  remains pending; adaptive performance remains paused (#234, ADR 0064).

- Retain all six native1080p/4K controls after the absent-normal correction:
  995,328,000 completed camera samples, all120 HDR chunks, actual counts,
  preflights and cleanup independently verify. Physical normal controls and
  diagnostic non-mutation pass; the broad water band persists. Record a separate
  unresolved secondary environment MIS PDF counterexample without changing
  transport or claiming image, energy or adaptive-performance qualification (#234).

- Correct absent normal maps to preserve authored normals across CPU triangle,
  GPU material and GPU mesh packing, without changing real map bytes or scales.
  Add portable red regressions and assembled missing/authored/zero-scale normal
  preflight. The matched selected-ray physical diagnostic completes with unchanged
  HDR/PNG and all eight histories; it exposes pedestal/base-reflection paths, not
  image convergence or a proven banding fix. New-source native qualification and
  adaptive performance remain gated (#234).

- Retain the complete six-lane native 1080p/4K uniform-32/depth-20 rim follow-up:
  all 995,328,000 camera samples, 120 HDR chunks, native images and cleanup verify.
  Earlier evidence remains unchanged. The water band is still visible and the
  selected-ray physical diagnostic is blocked by unavailable dropdown approval;
  image qualification and adaptive performance remain open (#234).

- Add explicit, bounded successful-sample optical journals to the local uniform
  room fixture, using original compiled camera/bounce transport without sample
  commits. Read original post-surface direct/terminal radiance and termination
  reasons before queue swap; validate complete identities and radiance records.
  Validate URL selections before GPU work, restore diagnostic modes and
  clean private buffers on failures. Preserve failure-only behavior and all
  source-bound scene evidence; diagnostic-inclusive timing is not performance
  evidence. This supports residual banding analysis, not a banding fix (#234).

- Certify unresolved nested optical positions across exact coplanar internal
  diagonals using a bounded existing-BVH search, reverse shared edges and matching
  mesh/medium/material ownership. Retain the native 4K rejection and add exact
  integer-determinant, topology, crease, malformed-BVH and canonical preflight
  regressions. No tolerance, count, ABI or allocation relaxation. Add a validated
  development-only 4K-first qualification order; all six lanes remain required.
  Banding/image qualification remains open and adaptive performance paused (#234).

- Replace a constant infinity sentinel rejected by physical WGSL preflight with
  finite initialization and the existing candidate-valid bit; nearest-point
  selection remains unchanged. Retain the failed preflight and red regression
  before the corrected native qualification (#234).

- Certify reconstructed nested-volume points against projected triangle edges,
  using an error filter and the existing exact predicate. Select the nearest
  certified adjacent binary32 neighbour when required; reject unresolvable
  interiors with reason 8 before hidden-boundary traversal. Preserve exact
  barycentric edges, ordinary/non-volume paths, normal error, record layouts and
  count gates. Add near-edge, exact-sign, nearest-neighbour, unresolved and
  canonical device regressions; native/image qualification remains open (#234).

- Interpolate triangle-edge offsets before adding the large base coordinate so
  the retained 4K rim hit does not round outside its face and miss the adjacent
  glass exit. Add sign/axis/vertex-order and fused/non-fused regressions plus a
  canonical physical preflight. No hit/count/medium tolerance, ABI, allocation,
  BSDF, bounce or sampling-policy change. Native recapture and banding review
  remain separate required gates; adaptive performance stays paused (#234).

- Retain automated native room qualification: three 1080p uniform-32-SPP/20-bounce
  captures pass count/HDR/cleanup checks, but the water band remains and the 4K
  empty-glass lane rejects an independently reproduced in-plane rim reconstruction
  defect. Record blocked later lanes, exact sources/hashes, visual limits and
  restored UI state. Browser access works; adaptive/image/release gates remain
  open. No additional runtime transport change is claimed (#234).

- Preserve the first automated physical qualification failure and correct the
  tiny-normal-component origin rounding that collapsed a glass-wall point onto
  its bottom. Clear the same projected error on the dominant axis only; add the
  exact ray/next-exit and signed/translated/permuted regressions and a physical
  preflight case. Qualification summaries retain the root failed-capture identity
  instead of masking it. Full native scene/image qualification remains open (#234).

- Correct the four first-principles findings: nested small/grazing collision
  admission and normal scaling, error-aware optical origins in existing hit
  metadata, smooth partial-transmission weight/diffuse mixture, and independent
  transport dimensions with unchanged fixed camera coordinates. Preserve frozen
  rejected regressions and all prior captures; extend assembled GPU preflight and
  add sequential, fail-closed 1080p/4K room qualification. Flags remain default off;
  physical full-scene image/performance qualification is still pending (#234,
  sampling #203, ADR 0063).

- Add a first-principles collision/sampling/optical review, repeatable canonical
  WGSL counterexamples and retained current-build physical evidence. Reproduce
  fixed determinant cutoff, origin feature-size and partial-transmission defects;
  preserve runtime behaviour and prior captures. Record a completed radial
  1080p independent-transport control without promoting it to uniform/full-scene
  or performance qualification (#234, sampling #203).

- Replace the cancellation-sensitive nested optical edge fallback with exact
  integer determinants of the original binary32 inputs. Physical build 021d27c
  rejected a valid neighbouring ray; permitted floating-point reassociation
  reproduces the paired-float defect. Retain strict outside/inside, far-wall,
  axis/winding and device gates; add independent BigInt and unsigned-executor
  regressions. No default, BSDF, count, buffer or pass changes. Bounded private
  scratch/arithmetic costs and physical qualification remain pending (#234,
  ADR 0062).

- Expose the existing fixed-camera/independent-transport diagnostic in the room
  to isolate optical banding without changing camera sampling or production
  defaults. Add conditional multi-interface slab tests and physical preflight;
  retain known-bad fixed-pattern evidence. Room visual/performance comparison
  remains pending (#234, lighting #105).

- Preserve representable interior coordinates when nested optical hit positions
  round onto an adjacent triangle bound, preventing a distinct bottom exit from
  collapsing to zero distance. Keep exact edge/vertex hits, strict cursors and
  medium/count guards; add captured-corner, sign/bounds and physical preflight
  regressions. No new allocations; full-frame qualification pending (#234, ADR 0060).

- Make the optical ordering preflight verify successive traversal queries and
  exact event identities against frozen 20 nm references, replacing unsupported
  bit equality between distinct WGSL call sites. Retain direct cursor checks;
  runtime transport is unchanged. Physical follow-up remains pending (#234).

- Preserve grazing nested-plane dot remainders across multiply/add contraction;
  add the exact physical rounding regression and fused/non-fused checks. Retain
  both device ordering records on failure without relaxing the 20 nm gate.
  No new allocations or flag-off changes; physical qualification and incremental
  GPU timing remain pending (#234, ADR 0059).

- Preserve nearby glass exit/re-entry ordering by computing nested triangle hit
  distance from the original plane rather than normalized projected edge weights.
  Keep shared-edge coverage, strict cursors, flag-off arithmetic and failure gates.
  Add exact-ray ordering/cursor regressions and device probes; no new allocations
  or performance claim. Full physical recapture remains pending (#234, ADR 0058).

- Correct nested-mode triangle-edge classification so adjacent glass faces use
  consistent projected edge tests instead of independent barycentric rejections.
  Preserve opaque culling, occupied-volume exits, strict hit cursors and sample
  rejection. Add captured-ray and seam probes; high-SPP physical recapture and
  timing qualification remain pending (#234, ADR 0057).

- Add bounded failure-only canonical ray/hit journaling for the high-SPP glass
  missing-exit investigation. Reuse compiled transport and the retained sample
  configuration without accepting failed images or changing ordinary dispatch
  work. The transport correction and physical recapture remain pending (#234).

- Admit room optical diagnostics up to 20 bounces from shared lighting settings,
  retaining six on Reset. Reuse the unchanged eight-bounce rough-splitting bound
  and reject incompatible controls before asset/GPU work; no shader change (#233).

- Expose lighting-owned pedestal clearance inside advanced glass diagnostics;
  preserve zero/reset contact, identify separated captures and retain evidence.
  No transport or sampling change; physical contact isolation remains pending (#233).

- Fix the canonical optical WGSL's reserved `smooth` identifier, which blocked
  room rendering at compilation preflight. Add assembled-source token regression
  coverage without changing transport, layouts or feature flags (#234).

- Simplify the local room demo into scene and sampling presets, an image-first
  layout with a compact Focus / How to navigate panel, and collapsed
  advanced/laboratory tools. Remove numeric camera fields; reuse configurable
  package defaults for the existing viewpoints and close-ups.
  Preserve prior images with an explicit stale state after edits; retain all
  diagnostic switches, validation and provenance without changing transport (#239).

- Add default-off rough optical transmission with matched GGX BSDF/PDF,
  partial-transmission energy and diffuse response, bounded continuation and
  medium-aware shadow collision checks. Reject untracked/alpha-covered volume
  inputs; preserve opaque backface culling and count-once sampling. Add numerical
  and assembled-device probes plus room controls (#234). Physical and image
  qualification remain pending; no translucency-volume or performance claim.

- Keep nested bookkeeping crossings on the original ray line with a bounded
  distance cursor; preserve adjacent glass exits and incremental absorption.
  Add cursor/reset GPU probes and matching failure-only replay (#234).
- Add independent default-off bounded dielectric sampling and actual-media
  refraction flags, optical medium metadata, guarded overlap traversal, and
  glass/water diagnostic controls with analytic GPU qualification probes (#234).
- Reconstruct nested optical mesh hits on the triangle and retain immediately
  adjacent positive-distance exits; add bounded failure-ray evidence and a
  configurable room bounce limit for rim/long-path regression capture (#234).

- Retain failing native diagnostic tile, ray telemetry and final-sample termination
  counters without accepting incomplete captures; readback failures preserve the
  original error (#233).

- Add local off/empty/filled tumbler controls and glass close-up framing, reusing
  the lighting reference geometry. Retain dimensions, fill, IOR, overlap and
  geometry in receipts; display the known air-relative refraction limitation.
  This is a diagnostic scene, not qualified nested-water transport (#233).

- Add independently flagged layered clearcoat with separate normal/scale,
  corrected texture channels, full-base Fresnel attenuation and matching sampling
  and PDF. Reuse existing hit-record padding and metadata allocation. Add explicit
  adjustable local seat-wood varnish variants without rewriting source assets
  (#232); retain physical shader checks and same-camera room evidence.
  Experimental, no transmission or performance qualification claimed.

- Add selectable original-daylight/cool-evening local room lighting and bounded
  intensity controls; refresh lighting on cached-model renders and retain the
  complete lighting snapshot. No runtime or authored-material changes (#226).

- Preserve authored material colour instead of raising dark channels to an
  ambient-dependent floor in BSDF and terminal helpers. Add analytic CPU/GPU
  colour regressions and source/decoded-map capture audits (#226); no added rays,
  passes or runtime resources. Full cloth-fidelity qualification remains open.

- Add opt-in canonical cloth-response diagnostics comparing normal maps on/off
  and centred/averaged camera samples under a configurable raking light, with
  normal-correction and detail-signal measurements; no runtime changes (#226).

- Add configurable cloth close-up and uniform-SPP fixture controls with
  same-frame GPU colour/normal inspection, validated counts and retained private
  diagnostic evidence; no transport or material changes (#225).

- Preserve per-slot texture transforms without downsampling source detail; add
  independently flagged Charlie sheen and mapped-normal/high-SPP cloth
  reconstruction. Add material/energy/guide regression probes (#224).

- Add a centre-reference control for local sofa/spacesuit material inspection,
  forwarding layout, reset and capture identity without changing transport (#220).

- Make the local room SPP ceiling configurable through the supported 1–256 range;
  derive radial tiers and propagate the ceiling through sequence, dispatch and
  count verification, preserving default behavior and tile-bounded queues (#223).

- Include eligible rough cloth in opt-in guided GPU denoising, with geometric
  guides and bounded colour-detail reconstruction; preserve protected surfaces,
  raw transport, pass counts and memory allocation (#222).

- Honor explicit mesh sidedness in CPU/GPU traversal, preserving matching transmissive-medium exits; orthonormalize normal-map frames and repair invalid reflection hemispheres consistently before BSDF evaluation/sampling (#221). Add physical surface-validity probes; no extra allocations or dispatches in rendering.

- Align room controls/Reset with swapped Eames and standing-reference positions; disclose the first seating model's proportion-preserving uniform 1.5 m width override, revised after review of the 2.1 m trial (#220).

- Correct per-texture UV0/UV1 sampling and normal tangents without increasing GPU record sizes; add physical parity probes, narrower FOV and private multi-model references (#220).

- Admit checksum-bound replacement rooms in the native adaptive reference fixture
  with model-specific geometry counts and labels, retaining the original Eames,
  transport and default public room (#219).

- Add default-off GPU guided spatial denoising to the native adaptive room lane,
  with first-hit guides, completed-count weighting, same-input raw/cleaned
  controls and separate timing/HDR evidence (renderer#218, site#2249).

- Add default-off bounded rough-bounce splitting with 2/1 or 2/2/1 schedules,
  branch-decorrelated lighting, half-throughput/count-once accounting and capped
  tile-local allocations. Add room controls and same-sampler native comparisons;
  keep production defaults and all disabled shader bytes unchanged.
  Account for expanded continuation queues in indirect-workgroup upper-bound
  telemetry without changing encoded commands or measured ray counts.

- Add a separate room-plus-Eames reference page with native 1080p/4K rendering,
  interior camera/placement controls and retained count/HDR/source evidence;
  reuse existing GPU transport and preserve the previous studio comparison.

- Restore fast fixed-pattern as the local six-bounce reference default, retain
  explicit stable comparison and prevent stale/mislabelled sampler evidence.
  Characterize cross-event correlation without modifying either shader or
  production flags; brightness and performance qualification remain open.

- Add a separately admitted native 4K, six-bounce corrected stable-pattern
  visual reference capture; preserve four-bounce baselines and production defaults.
  Verify actual counts and bit-identical repeated HDR on a physical Apple GPU;
  keep the preview hidden until capture succeeds and retain the native image.

- Record native stable-pattern correction results: brightness and static
  repeatability pass at 1080p/4K, but grain remains and the old speed advantage
  is lost. Select it for further fixed-camera experiments, not production.

- Add default-off stable-pattern correction candidate with centre-first camera
  points and temporally stable, spatial/event-decorrelated lighting sampling;
  preserve the rejected shared-point experiment and exact disabled path.
  Add native Eames camera-control, GPU parity and unchanged brightness gates.

- Add default-off fixed relative sampling experiment covering all camera/light
  sample dimensions, centre-first camera rays, exact disabled-source preservation,
  native Eames repeatability and common-reference brightness/error controls.

- Add mutually exclusive default-off Owen–Sobol and independent-random sampling
  flags without changing the legacy sequence or buffer ABI. Cover progressive
  prefixes, scrambling and remote snapshots; add full-source Eames causal
  brightness-band controls, physical GPU word parity and separate timing capture.

- Add original-Eames native trace using canonical shared Product Studio scene
  construction and lighting-owned source fidelity admission. Preserve original
  textures/materials and geometry, record setup separately, and reject asset or
  renderer-scene mismatches without substituting a simpler workload.

- Link native radial physical traces with exact GPU-completed counts, separate
  CPU/GPU diagnostics and lower-SPP timing savings. Preserve failed 4K fusion
  identity and reduced-prefix image differences; no real-time or quality approval.

- Disable optional hit fusion by default in the native adaptive trace after its
  4K equal-budget identity control failed; retain ordinary/fused isolation evidence
  and keep the original identity tolerance unchanged.

- Bound native HDR evidence uploads through lighting-owned lossless chunks;
  retain display snapshots before asynchronous encoding and report upload errors.

- Add opt-in native radial adaptive tracing with cached per-tile tier plans,
  partial-tile full-screen output/count gathering, separate timing-only and
  CPU/GPU/HDR diagnostics. Preserve canonical fixed transport and public defaults.

- Fix native screening fixture adapter reuse: obtain a fresh adapter for each
  independent resolution/device and test consumed-adapter and failure handling.
  Retain physical full-frame results showing both resolutions over the 60 Hz
  budget, without treating fixed-path measurements as adaptive qualification.

- **Added**
  - Full native 1080p/4K fixed32 screening page and explicit 1080p/60 Hz minimum
    acceptance. Includes all tiles and GPU presentation commands; reports shortfalls
    without treating short runs, tiny probes or missing quality evidence as success.
  - Opt-in completion-driven frame loop with a drain promise, single-flight
    scheduling, next-frame budget hooks and truthful elapsed/confirmed-tile
    progress. Default diagnostic readbacks off; existing GPU waits and transport
    unchanged. Adds independent-work/identity verification, not a speedup claim.
  - Opt-in per-frame CPU attribution: separate host preparation/encoding/upload/
    submit spans, GPU waits, post-job readback, API counts and known temporary
    buffer bytes. Includes bounded browser timing markers and paired profiler
    off/on adaptive diagnostics; no transport or scheduling changes.
  - Independent experimental prepared-path options for immediate hit consumption
    and zero-work empty queues. Reuse canonical traversal/shading bodies, preserve
    fixed shader bytes and command order, and retain source-bound paired/physical
    safety evidence. No temporal ray cache, allocation saving, public enablement
    or matched-quality performance claim.
  - Experimental shared-round adaptive scheduler: range-based GPU worklists,
    compacted fused prepare/commit, reflected phase ABI and batched configuration
    uploads around unchanged transport. Adds paired image/timing and physical
    safety diagnostics. Public adaptation remains off; no matched-quality,
    real-time or memory-reduction claim is made.
  - Internal opt-in complete compute-pass timestamp pairs for physical diagnostics;
    default public telemetry descriptors and memory remain unchanged.
  - Before/after physical diagnostic fixture with equal-budget identity control,
    preassigned reduced tiers, reference images, actual queue/timestamp telemetry
    and lighting-owned quality/timing gates. No rollout or claimed speedup.
  - Experimental integration of branch-owned transport with compacted sampling:
    canonical complete-tree camera-sample production followed by selected-tier
    completed-count normalization, using existing capped storage. Bootstrap now
    binds 64-byte PathNode roots. Public adaptation and performance claims remain
    off; fixed equivalence is against the separately corrected PR 214 baseline.
    Retained physical complete-sample, diffuse same-prefix and failure evidence
    with a dated publication-readiness ledger; no matched-quality speedup claim.
  - Internal default-off prepared-sample coordinator composing validated bootstrap,
    compacted camera generation and the unchanged shared bounce command loop.
    Counts preparation dispatch overhead without claiming actual-ray telemetry;
    completed-count production, public enablement and qualification remain open.
  - Internal compacted-sample bootstrap validating worklists before resetting
    counters and selected per-sample path/accumulation records. Reuses existing
    buffers and canonical shader fragments; fixed shader bytes remain unchanged.
    Public adaptive rendering and performance claims remain disabled.
  - Internal prepared-primary frame-encoder entry sharing the unchanged continuation
    command loop with fixed rendering. No adaptive dispatcher, GPU allocation or
    public enablement is introduced; fixed command traces remain equivalent.
  - Tier-qualified internal camera-sample commits for compacted scheduling, with
    a reflected 48-byte version-2 configuration in unchanged 256-byte slots.
    Unselected tiers retain counts/sums; whole-tile actual-count resolve and fixed
    transport are unchanged. Public adaptive rendering remains disabled.
  - Internal compacted camera-ray generation reusing canonical fixed camera WGSL,
    with reflected interfaces, immutable config validation and indirect dispatch.
    Fixed assembled transport remains byte-identical; bounce/resolve and site
    integration are not enabled by this stage.
  - Internal tile/tier primary-pixel compaction with workgroup scans, indirect
    arguments, failure/overflow veto and cap-accounted immutable config slots.
    This is not connected to live adaptive rendering;
    bounded Apple Metal-3 worklist checks passed; transport, image and performance
    qualification remain pending.
  - Internal complete-camera-sample commit and float32 sum/actual-count resolve,
    reflected packing/layout checks, invalid-sample rejection, and capped tile
    scratch/configuration allocation. Not connected to live transport; adaptive
    image, split-path and performance qualification remain pending.
  - Internal reflected adaptive budget/count metadata, optional bounded classifier
    and packed-history buffers, and lazy allocation admission with a 128 MiB cap.
    This is infrastructure only; per-pixel dispatch and site controls remain pending.
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Corrected the internal count-resolve physical fixture to use WGSL's specified
    division accuracy instead of bit-exact CPU/GPU equality; exact count and sum
    checks remain enforced, with no transport or image-tolerance changes.
  - Exclude primary camera environment/emissive visibility from terminal MIS
    without changing secondary non-delta or delta weighting. Add fixed
    1/32/128-SPP linear-HDR/count probes. All 24 controlled Apple Metal-3 lanes
    passed; full-scene/noise/baseline qualification remains pending.
  - Replace shared sibling radiance/throughput addresses with tile/depth-owned
    path nodes and a single complete-camera-sample reduction in both resolve modes.
    Reject incomplete/overflowing paths visibly and expose optional completion
    integrity readback; retain failure status through denoise and subsequent samples.
  - Exclude ideal metals from dielectric splitting, share entering/exiting
    refraction ratios, retain total-internal-reflection energy and compensate
    both siblings for a shared roulette decision. Focused physical checks are
    retained; broad transport/image/performance qualification remains outstanding.
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.45] - 2026-09-07

- **Added**
  - (placeholder)

- **Changed**
  - Refreshed compatible @plasius/* lockfile resolutions to the latest published releases.
 - (placeholder)

- **Fixed**
  - Documented verified locked-branch runner admission for trusted push checks,
    including exact-commit verification and removal before branch updates.
  - Restored trusted-push-only CI on explicit self-hosted runners, preserving
    required check names and excluding external fork execution; bounded scheduled
    dependency validation to self-hosted main runs.
  - Preserved hosted pull-request isolation, bounded validation runtime, and
    disabled package-manager cache finalization on self-hosted main validation.
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.44] - 2026-08-31

- **Added**
  - Added an explicit consent-, flag-, and capability-gated helper that converts
    coarse renderer health observations into the closed shared feedback
    diagnostics packet for approved generator and GPU demo surfaces.

- **Changed**
  - Updated `@plasius/gpu-shared` to the protected-CD-published 1.1.1 release
    that exposes the focused feedback-diagnostics contract, and revalidated
    the renderer against the registry artifact.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.43] - 2026-08-31

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Negotiated scene-derived `maxStorageBufferBindingSize` and, when required,
    `maxBufferSize` before WebGPU device creation so large mesh/BVH scenes fail
    early on unsupported adapters and render on adapters that expose sufficient
    non-default limits.
  - Corrected wavefront memory telemetry to match every persistent GPU buffer
    descriptor exactly once, including placeholder records, combined BVH and
    emissive metadata, mesh sources, and aligned frame/build config buffers,
    while removing the nonexistent material-table allocation.

- **Security**
  - (placeholder)

## [0.2.42] - 2026-08-31

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Made fixed-SPP ray-count reduction stack-safe for the supported
    4K/eight-bounce/128-SPP envelope by replacing unbounded argument spreading
    with a constant-stack linear maximum scan.
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.41] - 2026-08-30

- **Added**
  - Added opt-in fixed-SPP ray-count and timing telemetry to awaited
    `renderFrame({ readStats: true })` results, including exact primary,
    continuation, total path-segment, and per-bounce counts plus WebGPU
    timestamp-query timing with an explicit queue-completion fallback.

- **Changed**
  - Switched WGSL preflight diagnostics to the standard
    `GPUShaderModule.getCompilationInfo()` API and request the 21 sampled
    textures already required by the final material shader when the adapter
    exposes that limit.

- **Fixed**
  - Fixed final assembled WGSL compilation by making triangle initialization
    resilient to record-field additions and aligning the trace bind-group
    layout with all declared material-extension textures.

- **Security**
  - (placeholder)

## [0.2.40] - 2026-08-30

- **Added**
  - (placeholder)

- **Changed**
  - Updated internal GPU dependencies to their surviving clean lines and refreshed the esbuild resolution.
  - Bound diagnostics to the focused shared-package subpath and canonical
    contract-version export, and enabled complete declaration checking with the
    published WebXR type definitions.

- **Fixed**
  - Removed a duplicate public mesh `extensions` declaration and replaced
    unresolved ambient XR session references with the `@plasius/gpu-xr` state
    contract.

- **Security**
  - Updated the development-tool dependency graph to the patched
    `brace-expansion` release after the feedback release audit.
  - Kept feedback diagnostics separate from general renderer snapshots and
    excluded user-captured pixels, DOM, player data, URLs, filenames, exact
    measurements, adapter identity and raw warnings from the output contract.
  - Added permanent fail-closed Zero-Three validation for manifests, source,
    locks, installed dependency graphs, declarations, bundles, npm tarballs,
    CycloneDX SBOMs, and active documentation, with digest-bound evidence
    retained and attested by CI/CD.
  - Pinned patched transitive npm dependencies to clear the current audit baseline.
  - Replaced token-based npm publication with a two-phase exact-main OIDC workflow, immutable tarball/SBOM hand-off, isolated pull-request validation, and fail-closed integrity checks.
  - Added fail-closed source and npm-package admission for the administrative contributor registry and pinned the CI/CD runtime to Node.js 24.18.0 LTS.
  - (placeholder)

## [0.2.39] - 2026-07-10

- **Added**
  - Existing renderer contract coverage continues to verify the public shared
    runtime and package export surfaces.

- **Changed**
  - Updated `@plasius/gpu-shared` to the stable 1.x line (`^1.0.12`).
  - Refreshed ESLint, globals, and TypeScript development baselines; TypeScript
    7 is now the package development baseline.

- **Fixed**
  - Regenerated `package-lock.json` from the refreshed manifests and documented
    the Node.js 24/runtime compatibility baseline.

- **Security**
  - Runtime dependency audit remains clear of high-severity vulnerabilities.

## [0.2.38] - 2026-07-10

- **Added**
  - Added bounded nested-medium stacks, Beer-Lambert segment attenuation,
    reflected/transmitted branch bookkeeping, and bounded spectral dispersion
    helpers for wavefront transport.
  - Added normalization and atlas retention for authored `KHR_materials_*`
    factors and extension textures.

- **Changed**
  - Changed GPU ray and triangle records to carry medium-stack state and
    texture-backed material-extension records.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.37] - 2026-07-10

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Removed the deterministic cached-indirect radiance contribution from strict
    physical transport so low-SPP Product Studio renders no longer gain shadows
    or reflections from a fixed probe approximation instead of actual path
    termination and continuation.

- **Security**
  - (placeholder)

## [0.2.36] - 2026-07-09

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Fixed deterministic cached-indirect transport so enabling
    `renderer.transport.deterministicLowSppIndirect.enabled` no longer switches
    from deterministic indirect lighting at 1-4 SPP to stochastic residual
    continuation at 8 SPP and above.

- **Security**
  - (placeholder)

## [0.2.35] - 2026-07-09

- **Added**
  - Added `renderer.transport.deterministicLowSppIndirect.enabled` as a
    strict-mode Product Studio transport flag for deterministic low-SPP indirect
    radiance evaluation.
  - Added transport contribution diagnostics for direct explicit light, cached
    indirect light, stochastic residual light, zero terminations, and a
    deterministic checksum.

- **Changed**
  - Changed deterministic low-SPP indirect mode to suppress the first stochastic
    residual continuation, replacing it with auditable deterministic radiance
    probes that use physical visibility and direct-light evaluation.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.34] - 2026-07-03

- **Added**
  - (placeholder)

- **Changed**
  - Changed emissive light metadata upload to resolve stable triangle ids back
    to the BVH-ordered triangle buffer before writing GPU light records.

- **Fixed**
  - Fixed multi-bounce source-stable renders so terminal emissive continuation
    hits are MIS-weighted against direct emissive sampling instead of adding
    full softbox radiance as sparse stippled pixels.

- **Security**
  - (placeholder)

## [0.2.33] - 2026-07-03

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Fixed professional Animation Adventure travel so repeated locomotion clips
    advance by accumulated root-motion distance instead of a single unlooped
    root translation.

- **Security**
  - (placeholder)

## [0.2.32] - 2026-07-03

- **Added**
  - Added `createProfessionalAnimatedSceneRenderer`, a fail-closed WebGPU
    Animation Adventure surface with textured skinned GLB diagnostics,
    root-motion-required movement validation, cinematic follow camera state,
    and no 2D proxy fallback.

- **Changed**
  - Expanded animated GLB parsing to report UVs, normals, material/texture
    counts, diffuse and normal texture availability, missing texture buffers,
    and per-clip root translation distance.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.31] - 2026-07-03

- **Added**
  - Added `renderer.transport.sourceStableDirectLighting.enabled` as a strict
    physical Product Studio transport flag for source-stable direct-light
    validation.
  - Added `presentationOutput: "tone-mapped" | "linear"` for denoise-off
    Product Studio validation captures.

- **Changed**
  - Changed source-stable direct lighting to reuse deterministic direct-light
    evaluation while removing direct-light sample dependence on adjacent pixel
    ids and frame-index shimmer.
  - Changed emissive light metadata upload to resolve stable triangle ids back
    to the BVH-ordered triangle buffer before writing GPU light records.

- **Fixed**
  - Fixed multi-bounce source-stable renders so terminal emissive continuation
    hits are MIS-weighted against direct emissive sampling instead of adding
    full softbox radiance as sparse stippled pixels.

- **Security**
  - (placeholder)

## [0.2.30] - 2026-07-03

- **Added**
  - Added composable strict low-SPP transport experiment flags for stable
    sample routing, strict zero overflow, deferred low-SPP Russian roulette,
    deterministic direct lighting, Product Studio environment importance, and
    product transport telemetry.

- **Changed**
  - Changed wavefront renderer config, frame stats, and snapshots to expose the
    requested/effective transport experiment set and packed shader bitfield.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.29] - 2026-07-02

- **Added**
  - Added Animation Adventure movement diagnostics to animated scene snapshots,
    including active movement mode, expected/actual speed, movement distance,
    root-motion source, loop count, and foot-slide warnings.

- **Changed**
  - Changed animated scene character motion to resolve from beat-scoped
    movement requirements so stationary action beats hold their route anchor
    instead of being dragged along later route segments.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.28] - 2026-07-02

- **Added**
  - Added the boolean `renderer.transport.strictPhysicalLowSppLighting` rollout
    path, including direct/nested feature-flag input support and frame stats for
    strict physical low-SPP lighting validation.
  - Added strict physical termination diagnostics for absorption/null
    throughput, Russian roulette, and strict max-depth termination.

- **Changed**
  - Changed strict low-SPP wavefront lighting to sample procedural sunlight as a
    shadow-tested directional source, procedural sky over the visible
    hemisphere, and emissive triangles by area-weighted emission power with
    matching MIS PDFs.

- **Fixed**
  - Prevented strict physical low-SPP renders from using terminal ambient rescue
    for max-depth, null-throughput, or queue-overflow termination.

- **Security**
  - (placeholder)

## [0.2.27] - 2026-07-02

- **Added**
  - Added a renderer-owned animated scene surface for adventure playback with scripted beats, route motion, blend snapshots, and bezier-lag camera follow.
  - Added animated camera mode integration with `@plasius/gpu-camera`,
    including editor, spectator, third-person, and first-person view snapshots
    plus head-look intent state.
  - Added a renderer-owned model-tree leaf material lab with procedural branches, close-up leaf rendering controls, quality tiers, and offscreen renderer telemetry for GPU Demo model iteration.

- **Changed**
  - Updated renderer dependencies to consume the `@plasius/gpu-shared` v1 line
    and the next `@plasius/gpu-camera` camera-rig release.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.26] - 2026-07-02

- **Added**
  - Added animated camera mode integration with `@plasius/gpu-camera`,
    including editor, spectator, third-person, and first-person view snapshots
    plus head-look intent state.

- **Changed**
  - Added `@plasius/gpu-camera` as a runtime dependency for shared animated
    character camera rig resolution.

- **Fixed**
  - Fixed Animation Adventure skinned GLB canvas drawing so Peasant Girl renders
    as a filled mesh instead of a sparse stroked/wireframe triangle subset under
    task `#117`.

- **Security**
  - (placeholder)

## [0.2.25] - 2026-07-01

- **Added**
  - Added renderer-owned skinned GLB ingestion for Animation Adventure,
    including mesh/skin/clip parsing, Mixamo node-name retargeting, CPU
    skinning for the active clip, model-derived canvas drawing, and snapshot
    renderability diagnostics under task `#114`.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.24] - 2026-07-01

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Fixed Animation Adventure canvas projection so farm props and the visible
    Peasant Girl proxy stay grounded on the route plane, with improved crop
    soil, tree, cart, crate, and character drawing plus snapshot diagnostics for
    character visibility and prop ground anchors under task `#108`.

- **Security**
  - (placeholder)

## [0.2.23] - 2026-07-01

- **Added**
  - (placeholder)

- **Changed**
  - Updated runtime GPU dependencies to `@plasius/gpu-shared` `^1.0.2` and
    `@plasius/gpu-xr` `^0.1.16` so downstream GPU Demo consumers do not pull
    stale shared runtime packages transitively.
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.22] - 2026-06-30

- **Added**
  - Added a renderer-owned animated scene surface for adventure playback with scripted beats, route motion, blend snapshots, and bezier-lag camera follow.
  - Added a renderer-owned model-tree leaf material lab with procedural branches, close-up leaf rendering controls, quality tiers, and offscreen renderer telemetry for GPU Demo model iteration.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.21] - 2026-06-29

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Added the missing `samplesPerPixel` field to the WGSL frame config and
    matching CPU uniform payload so live Product Studio wavefront shaders compile
    in browser runtimes that validate the assembled shader strictly.

- **Security**
  - (placeholder)

## [0.2.20] - 2026-06-29

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Removed a duplicate `radical_inverse_vdc` WGSL helper definition from the
    assembled wavefront compute shader so stricter live-browser compilers do not
    reject validation-scene startup before first frame.

- **Security**
  - (placeholder)

## [0.2.19] - 2026-06-28

- **Added**
  - Added a named wavefront sample-dimension registry plus low-discrepancy 2D
    sampling helpers for camera jitter, BSDF continuation, and direct/emissive
    light selection.
  - Added machine-checkable high-SPP denoise-independence thresholds for
    structural artifacts, invalid samples, baseline noise, and sheen/chrome/wood
    detail retention.

- **Changed**
  - Changed wavefront jitter/light sampling to use explicit sample-dimension
    constants instead of ad hoc numeric offsets in shader code.

- **Fixed**
  - Prevented denoise-on output from qualifying a high-SPP validation report
    when the paired denoise-off result still contains structural artifacts.

## [0.2.18] - 2026-06-22

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.17] - 2026-06-22

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.16] - 2026-06-22

- **Added**
  - (placeholder)

- **Changed**
  - Wavefront transport now derives continuation and visibility-ray origin offsets
    from geometric/shading-normal agreement and ray direction instead of a fixed
    shading-normal bias.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.15] - 2026-06-22

- **Added**
  - (placeholder)

- **Changed**
  - Changed wavefront terminal and direct-light accumulation to preserve HDR
    linear radiance through accumulation and deferred resolve, while sanitizing
    only invalid or half-float-overflow samples before presentation.

- **Fixed**
  - Fixed the renderer's legacy per-sample `4.0` radiance clamp so HDR
    fireflies are now measured through `radianceDiagnostics` and
    `transportGuardrails` instead of being silently biased out of the linear
    estimator path.
  - Fixed medium handoff fallback so invalid medium ids and unsupported nested
    medium transitions keep the current ray medium instead of propagating a
    broken or pretend stack state.

- **Security**
  - (placeholder)

## [0.2.14] - 2026-06-22

- **Added**
  - Added deterministic numeric transport-validation helpers and unit coverage
    for BSDF PDF consistency, furnace-style reflectance bounds, and bounded
    terminal-environment residual handling in the wavefront renderer.

- **Changed**
  - Split the renderer and wavefront implementation into purpose-specific
    modules while preserving the existing public package exports, and updated
    source syntax checks to cover every JavaScript file under `src/`.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.13] - 2026-06-22

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.12] - 2026-06-22

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.11] - 2026-06-22

- **Added**
  - Added ADR 0017 to document physical deferred-throughput continuation,
    invalid-throughput fallback, and rollout expectations for
    `renderer.transport.physicalEstimator`.
  - Added terminal-radiance diagnostics to awaited wavefront frame stats so
    callers can measure total terminal luminance, ambient-residual luminance,
    and ambient-residual share during renderer validation.
  - Added `updateCamera(...)` support for wavefront renderers so validation
    views can animate camera movement without rebuilding mesh buffers.
  - Added `gpuWorkerJobs` diagnostics to wavefront frame stats so callers can
    inspect completed compute-dispatch jobs per frame, per second, and per
    command submission alongside the existing GPU parallelism figures.
  - Added `transportGuardrails` summaries to awaited wavefront frame stats so
    validation harnesses can read throughput, submission, queue-overflow,
    memory, and device-loss health from one structured result.
  - Added `gpuParallelism` diagnostics to wavefront frame stats and snapshots so
    consumers can inspect adapter compute limits, direct workgroups,
    indirect-dispatch estimates, and whether a frame exposes multi-workgroup GPU
    parallelism.
  - Added optional equirectangular `environmentMap` sampling for wavefront
    tracing so environment misses and surface environment estimates can use a
    bound radiance texture before falling back to procedural sky/ambient values.
  - Added default-on `deferredPathResolve` support for wavefront tracing so
    surface traversal records material responses and terminal source radiance
    before the output pass resolves the path backward into pixel accumulation.
  - Added design and ADR coverage for shadow-tested direct light and bounded
    bounce attenuation in deferred wavefront path resolution.
  - Added display-quality material-response support for sheen, clearcoat, and
    decoded base-colour, metallic-roughness, normal, and occlusion maps in the
    wavefront mesh path.
  - Added GPU hit-time material atlas sampling for display-quality wavefront
    tracing so exact hit UVs now drive base-colour, metallic-roughness, normal,
    occlusion, and emissive texture evaluation on the GPU instead of relying on
    CPU-baked triangle averages.
  - Added ADR and design coverage for generic glTF material transport so
    specular colour, sheen colour, transmission, clearcoat, and IOR can travel
    through the shared wavefront shading path instead of being inferred from
    demo-specific material names.
  - Added ADR and design coverage for environment-driven glossy surface
    response so specular, sheen, and clearcoat shading can use reflection-
    aligned environment radiance instead of leaning primarily on a sun-only
    highlight proxy.
  - Added ADR and design coverage for prefiltered HDRI, BRDF LUT, and MIS-based
    environment lighting in the wavefront display-quality path.
  - Added ADR/design coverage and public contract support for authored volume
    transport so mesh materials can derive Beer-Lambert media from glTF-style
    attenuation inputs while preserving shell thickness in GPU material
    packing.
  - Added adaptive `renderFrame(...)` sampling controls so callers can cap a
    frame with `frameTimeBudgetMs`, guarantee a `minimumSamplesPerPixel`, and
    inspect actual `renderedSamplesPerPixel` separately from the configured SPP
    ceiling.
  - Added `createWavefrontAdaptiveSamplingLevels(...)` so consumers can hand
    wavefront SPP adaptation to `@plasius/gpu-performance` without duplicating
    renderer-specific ladder construction in app or demo code.
  - Added ADR 0016 for the mixed environment/emissive direct-light MIS
    contract used by the wavefront display-quality renderer.

- **Fixed**
  - Clamped wavefront tile capacity against the depth-scaled path-vertex
    storage binding so supported high-depth reference renders stay within
    `maxStorageBufferBindingSize`.
  - Raised the bounded wavefront `maxDepth` ceiling to 32 so offline/reference
    renders can request 20-bounce paths without being clamped by renderer
    configuration.
  - Fixed release metadata preparation on protected `main` so repositories that
    only require pull-request mediation can fall back to a `github.token` PR
    path instead of failing immediately on missing `RELEASE_PREP_TOKEN`.
  - Fixed deferred wavefront continuation to record sanitized physical
    throughput segments instead of heuristic path-response colours, with
    explicit delta-lobe tagging and bounded terminal fallback for invalid
    continuation throughput.
  - Awaited wavefront frame waits now scale their submitted-work timeout by
    actual triangle load as well as pass count, preventing mesh-heavy
    validation frames from failing early while the GPU is still legitimately
    finishing the submitted work.
  - Awaited high-SPP wavefront frames now break first-frame GPU work into
    progressive 1-SPP submission slices with bounded wait windows, which avoids
    queueing an entire heavy validation frame ahead of a single completion wait
    and materially reduces browser-side device-loss risk on mesh renders.
  - Fixed the display-quality `cpu-upload` mesh path so uploaded triangle
    records preserve raw material factors, atlas rects, and texture settings
    for GPU hit-time sampling instead of baking CPU-side averages that could
    corrupt leather, wood, and chrome shading with the wrong atlas region.
  - Fixed awaited `>= 8 spp` wavefront scheduling to stay tile-major while the
    accumulation buffer is tile-local, preventing repeated-tile/striped image
    corruption and stalled validation captures on higher-SPP frames.

- **Changed**
  - Raised the bounded wavefront `maxDepth` ceiling to 32 so offline/reference
    renders can request 20-bounce paths without being clamped by renderer
    configuration.
  - Changed internal wavefront frame batching and dispatch-diagnostics plumbing
    to live in a dedicated runtime helper module so scheduling concerns stay
    separated from shader and pipeline assembly.
  - Changed display-quality mesh tracing to default to `accelerationBuildMode:
    "cpu-upload"` so stable CPU-built BVH uploads are used for validation and
    demo rendering unless callers explicitly opt into the experimental GPU-side
    BVH construction path.
  - Changed wavefront frame dispatch to split large tile/sample workloads into
    bounded command submissions instead of encoding an entire high-resolution
    frame into one command buffer.
  - Changed display-quality wavefront tracing to pack HDRI importance-sampling
    PDFs and CDFs into one GPU texture so the MIS path stays compatible with
    adapters that expose only the existing 10 trace-stage storage buffers.
  - Changed wavefront terminal/direct environment estimates to consume
    `environmentLighting.sunlitBaseline` as a time-of-day daylight floor instead
    of relying only on restrained ambient colour.
  - Changed deferred wavefront surface resolution to allow explicit
    shadow-tested direct lighting before terminal continuation resolution and to
    remap extremely dark bounce responses to a small scene-brightness floor.
  - Changed wavefront denoise to adapt its kernel strength to SPP and to skip
    the intermediate full-screen scratch pass for 4+ SPP frames, reducing blur
    and denoise cost on cleaner renders.
  - Changed async wavefront frame rendering to wait for submitted GPU work and
    to batch higher-SPP workloads more defensibly, while raising the SPP ceiling
    from 64 to 256 for higher-end GPUs.
  - Changed awaited high-SPP wavefront rendering to fence submitted GPU work
    once per `renderFrame(...)` call instead of after every intermediate command
    submission.
  - Changed wavefront scene, mesh, triangle, material, and hit records to carry
    generic glTF-style specular colour, sheen colour, and transmission inputs
    in addition to the existing roughness, metallic, clearcoat, and IOR data.
  - Changed direct and terminal wavefront surface environment shading to sample
    reflection-aligned environment radiance for glossy materials before adding
    narrower sun highlights, improving leather, chrome, and polished-surface
    response without model-specific rules.
  - Changed wavefront environment-lighting setup to prepare roughness-aware HDRI
    resources, a BRDF integration LUT, and HDRI importance-sampling tables for
    display-quality renders.
  - Changed wavefront continuation sampling to emit BSDF PDFs for diffuse,
    conductor, clearcoat, and transmission paths so environment misses and
    explicit HDRI samples can use MIS instead of the older light-guidance
    heuristics.
  - Changed wavefront explicit direct lighting to use a one-sample
    environment/emissive mixture with solid-angle-normalized area-light PDFs
    and BSDF-semantic eligibility instead of the older material-kind/bounce
    gate.

- **Fixed**
  - Fixed low-sample wavefront renders so non-emissive surface hits receive a
    deterministic sky, sun, and portal-light estimate before random continuation.
  - Reduced deterministic environment fill on direct surface hits so ambient
    rescue lighting no longer washes dark materials toward the full scene
    ambient colour.
  - Fixed wavefront output-probe readback so higher-SPP validation renders wait
    for submitted GPU work before mapping the staging buffer, avoiding
    `GPUBuffer.mapAsync(...)` lifetime failures during probe capture.
  - Fixed display-quality environment misses so non-delta BSDF paths now apply
    MIS weighting against the HDRI direction PDF instead of overcounting raw
    sky radiance on termination.

- **Security**
  - (placeholder)

## [0.2.1] - 2026-06-06

- **Added**
  - Added deterministic wavefront reference helpers for primary-ray creation,
    triangle-hit evaluation, nearest-hit selection, and environment-miss
    fallback alongside regression tests for task-level acceptance coverage.
  - Added ADR coverage for mesh BVH wavefront path tracing as the display-quality
    baseline.

- **Changed**
  - Promoted the mesh BVH wavefront renderer source into the canonical
    `src/wavefront-compute.js` module so source, typings, tests, and package
    builds no longer drift behind generated artifacts.
  - Changed wavefront mesh tracing to dispatch bounce intersection and
    surface-resolution work from GPU-authored active-ray counts instead of the
    fixed tile capacity after queue compaction.
  - Changed the npm CD workflow to prepare package version and changelog
    metadata locally, then publish the validated tag while persisting release
    metadata through an automation PR branch instead of direct protected-main
    pushes.

- **Fixed**
  - Fixed wavefront source ownership so display-quality mesh BVH code is not
    hidden behind a legacy module split.
  - Preserved the wavefront mode/workgroup constants, shader-source helper,
    one-shot frame helper, and `renderFrame(...)` compatibility wrapper while
    promoting the mesh BVH renderer source.
  - Fixed a production performance regression where compacted continuation
    queues still scheduled full-capacity per-bounce workgroups.
  - Fixed low-sample wavefront surface traces so terminal non-emissive surface
    collisions use an environment-derived ambient floor instead of a flat or
    missing fallback.
  - Fixed release metadata versioning, demo dependencies, and one-shot
    wavefront cleanup blockers found during PR validation.

- **Security**
  - (placeholder)

## [0.1.14] - 2026-06-04

- **Added**
  - Added wavefront path-tracing queue/buffer contracts and bounce-schedule
    metadata beneath `createRayTracingRenderPlan(...)`.
  - Added a tiled WebGPU wavefront compute renderer with scene-object buffers,
    GPU ray queues, hit records, material continuation, emissive/environment
    termination, ambient residual expiry, denoise resolve, and presentation.
  - Added triangle mesh normalization, GPU-source mesh packing, triangle/BVH
    buffer contracts, and display-quality guards requiring mesh BVH input.
  - Added GPU mesh-source buffer packing and GPU build-pass entry points for
    triangle assembly, GPU Morton leaf sorting, sorted leaf materialization,
    and deterministic, level-concurrent BVH node construction.
  - Added public BVH sort-stage and build-level scheduling metadata for worker/queue
    integration.
  - Expanded GPU hit records with primitive id, material reference, medium
    reference, barycentric coordinates, and UV coordinates.
  - Added mesh BVH tests for flat normals, smooth normals, stable triangle
    identity, leaf splitting, and GPU record layout stability.
  - Added public scene-object packing/config helpers for Product Studio and
    other package consumers.
  - Updated the browser demo to mount the wavefront compute renderer directly
    and consume a `@plasius/gpu-lighting` environment preset.
  - Added `samplesPerPixel` support for GPU wavefront renders so quality
    presets can accumulate multiple primary-ray samples without increasing
    tile-queue buffer size.
  - Added a two-stage full-frame GPU denoise pass that filters linear
    `rgba16float` radiance through a scratch texture after all tiles complete,
    then tone-maps into the final `rgba8unorm` output while avoiding tile-local
    denoise artifacts.
  - Added GPU emissive-triangle continuation guidance stored in the BVH buffer
    tail so active diffuse rays sample finite mesh light geometry more often
    without adding a ninth trace storage buffer or separate direct-light/shadow
    accumulation path.
  - Added WebGPU environment-light portal records so rooms and studio interiors
    can guide and gate sky/HDRI contribution through openings such as windows.

- **Changed**
  - Wavefront environment misses now evaluate a direction-aware sky/key-light
    environment payload instead of only using a flat environment colour.
  - Wavefront environment misses now respect `environmentPortalMode`; in
    `guide-and-gate` mode, misses outside configured portals fall back to the
    ambient residual instead of receiving full sky radiance.
  - Display-quality wavefront configuration now uses GPU-built mesh
    acceleration; CPU-built mesh acceleration is treated as debug-only.
  - Replaced the one-thread BVH internal-node build kernel with bottom-up
    level dispatches so parent nodes at the same depth build concurrently on
    the GPU.
  - Reordered mesh BVH leaves on the GPU by Morton-style centroid keys before
    internal node construction, avoiding author/index-order BVH layout as the
    display-quality baseline.
  - Removed the direct `@plasius/gpu-shared` dependency from the renderer to
    keep shared demo adapters dependent on the renderer rather than the reverse.
  - Wavefront surface resolution now removes the separate direct key-light
    accumulation term, clamps high-energy path samples in linear radiance, and
    applies a bounded estimator weight to guided emissive hits while relying on
    active emissive/environment path hits plus ambient residual expiry for
    preview output.
  - Wavefront primary-ray jitter and bounce sampling now use mixed
    pixel/sample/bounce/frame seeds to reduce row-correlated low-sample noise.
  - Wavefront frames now reuse a static GPU-built mesh BVH after the first
    acceleration build and batch tile/sample tracing, tile output, optional
    denoise, and presentation into one frame command submission.

- **Fixed**
  - Fixed primary-ray jitter seeding to use absolute screen pixel ids instead
    of tile-local pixel ids, preventing repeated sampling patterns across
    tiles.
  - Fixed environment portal WGSL reserved-word usage and now request the
    required 9-storage-buffer trace limit from capable WebGPU adapters before
    creating the mesh-BVH trace pipeline.
  - Fixed the WebGPU hit-buffer stride to match the WGSL `HitRecord` layout
    and added a continuation-queue capacity guard, preventing tile-row
    corruption in mesh BVH wavefront renders.

- **Security**
  - (placeholder)

## [0.1.12] - 2026-05-13

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.11] - 2026-05-13

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.10] - 2026-04-02

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.9] - 2026-03-23

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.8] - 2026-03-15

- **Added**
  - ADR, TDR, and test-first planning coverage for the ray-tracing-first
    hybrid render graph and range-banded scene representations.
  - Added `createRayTracingRenderPlan(...)` plus public render-stage,
    representation-band, and acceleration-structure policy exports.
  - Expanded renderer worker manifests with stable visual snapshot input
    boundaries and RT-first render-planning metadata.
  - Added tests covering stable snapshot ingestion, required denoise/temporal
    stages, representation-band policies, and acceleration-structure classes.

- **Changed**
  - TDR-0003 now reflects the implemented RT-first render-planning helpers.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.7] - 2026-03-14

- **Added**
  - Added frame lifecycle hooks and frame-id generation support to
    `createGpuRenderer(...)`.
  - Added `createRendererDebugHooks(...)` for opt-in `@plasius/gpu-debug`
    frame sampling tied to negotiated frame targets.
  - Added ADR, TDR, and design docs for renderer frame hook integration.
  - Added renderer worker profile and manifest exports for `realtime` and `xr`
    DAG scheduling across `@plasius/gpu-worker` and
    `@plasius/gpu-performance`.
  - Added ADR, TDR, and design docs for renderer frame-stage DAG manifests.

- **Changed**
  - Clarified renderer guidance for adaptive frame targets and debug
    instrumentation.
  - Clarified that frame hooks cover correlation while worker manifests cover
    renderer stage scheduling.
  - Raised the minimum `@plasius/gpu-xr` dependency to `^0.1.7` so npm
    installs resolve the published adaptive XR session helpers by default.
  - Updated GitHub Actions workflows to run JavaScript actions on Node 24,
    refreshed core workflow action versions, and switched Codecov uploads to
    the Codecov CLI.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.6] - 2026-03-04

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.2] - 2026-03-01

- **Added**
  - `lint`, `typecheck`, and security audit scripts for local and CI enforcement.

- **Changed**
  - CI now fails early on lint/typecheck/runtime dependency audit before build/test.

- **Fixed**
  - Pack-check regex cleanup to remove an unnecessary path escape.

- **Security**
  - Runtime dependency vulnerability checks are now enforced in CI.

## [0.1.1] - 2026-02-28

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.0] - 2026-02-11

- **Added**
  - Initial release.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)
[0.1.1]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.1
[0.1.2]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.2
[0.1.6]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.6
[0.1.7]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.7
[0.1.8]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.8
[0.1.9]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.9
[0.1.10]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.10
[0.1.11]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.11
[0.1.12]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.12
[0.1.14]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.1.14
[0.2.1]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.1
[0.2.11]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.11
[0.2.12]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.12
[0.2.13]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.13
[0.2.14]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.14
[0.2.15]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.15
[0.2.16]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.16
[0.2.17]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.17
[0.2.18]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.18
[0.2.19]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.19
[0.2.20]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.20
[0.2.21]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.21
[0.2.22]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.22
[0.2.23]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.23
[0.2.24]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.24
[0.2.25]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.25
[0.2.26]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.26
[0.2.27]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.27
[0.2.28]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.28
[0.2.29]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.29
[0.2.30]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.30
[0.2.31]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.31
[0.2.32]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.32
[0.2.33]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.33
[0.2.34]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.34
[0.2.35]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.35
[0.2.36]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.36
[0.2.37]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.37
[0.2.38]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.38
[0.2.39]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.39
[0.2.40]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.40
[0.2.41]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.41
[0.2.42]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.42
[0.2.43]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.43
[0.2.44]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.44
[0.2.45]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.45
