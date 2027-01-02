# Changelog

All notable changes to this project will be documented in this file.

## 0.1.0 - 2026-02-10

- Initial scaffold for `@plasius/gpu-renderer`.
- Added framework-agnostic WebGPU renderer lifecycle APIs.
- Added XR manager binding helper to integrate with `@plasius/gpu-xr`.
- Added unit tests, demo, and ADR documentation.

## [Unreleased]

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.4.0] - 2027-01-02

- **Added**
  - Bounded revisioned native world chunk snapshots, with exact replacement, stale/duplicate/cancelled rejection and shared material-range rebasing (#343).
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.3.1] - 2027-01-01
- Track the native directional shadow map around the camera on a stable light-space texel grid, shared with reflections.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.3.0] - 2026-12-30

- Require published gpu-shared 1.11.3 for renderer 0.3.0 compatibility in a strict installed consumer (#332).

- Add opt-in bounded native translucent mesh alpha, sorted indexed blend passes
  with depth-tested opaque overlap and separately sorted water reflection,
  preserving default opaque ABI and source behavior (#332).

- Record the independently verified0.2.71 world-panel publication, actual
  installed consumers/native GPU checks and remaining host/mobile gates.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.71] - 2026-12-26

- Capture native world-panel snapshot cardinality once before allocation so changing producer metadata cannot alter the validated count.

- Add opt-in native world panels with physical camera-facing anchors, true alpha,
  scene/overlay depth, bounded changing textures and lifecycle disposal (#326).
- Resolve only the existing development minimatch copy to compatible11.0.10,
  retaining cross-caller cache isolation and build/coverage glob controls (#326).

- Strengthen tokenless publication with a pinned npm client, an immediate current-main check and isolated OIDC publishing configuration.
- Resolve the existing development process launcher to compatible patched versions and verify batch-argument boundaries.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.70] - 2026-11-22

- Resolve newly required shared-demo public imports and verify bounded rejection of adversarial glob patterns against patched minimatch.

- Refresh supported npm dependency and security tooling baselines; preserve runtime API contracts (weekly maintenance, 2026-11-22).

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.69] - 2026-11-16

- Allow awaited reference frames to use bounded tiles and cooperative cancellation so new camera work need not wait for an obsolete full-frame batch; preserve all stationary samples and discard aborted progressive history.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.68] - 2026-11-16

- Reduce transient BVH bounds and instance-transform allocations during large-scene preparation while preserving stable hierarchy ordering and full stationary transport.
- Keep GPU device-loss observation bounded during repeated camera frames, removing each completed or timed-out waiter without weakening loss detection.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.67] - 2026-11-09

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Load the renderer's local harbor demo from a frozen install using public
    package entries and a browser import map (#35).

- **Security**
  - (placeholder)

## [0.2.66] - 2026-11-08

- **Added**
  - Native scene `renderAsync(frame, { signal, timeoutMs })` awaits GPU queue
    completion with one outstanding frame, cancellation and a bounded deadline.
    Terminal failures release owned resources, including when individual cleanup
    operations fail; synchronous rendering remains available between async frames.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.65] - 2026-11-08

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Preserve directly visible environment and emissive radiance by excluding
    primary camera hits from terminal MIS (#212).

- **Security**
  - (placeholder)

## [0.2.64] - 2026-11-08

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Resolve each legacy wavefront tile once after the final batch, avoiding
    config-slot exhaustion in fixed high-SPP frames (#299).

- **Security**
  - Bind trusted push CI and scheduled npm audit to the approved quarantine
    runner group (#301).

## [0.2.63] - 2026-11-05

- **Added**
  - Per-frame renderScale uses a bounded viewport within existing GPU allocations, resets progressive history on resolution changes, and restores full resolution when omitted.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.62] - 2026-11-05

- **Added**
  - (placeholder)

- **Changed**
  - Visit nearer instance-tree children first and reuse ray inverse directions
    and pending bounds distances, preserving canonical geometry-tree order and
    equal-distance winners, full geometry,
    sample counts and shading arithmetic (#292).
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.61] - 2026-11-03

- Release the internally owned wavefront GPU device exactly once on disposal,
  including one-shot render failures and repeated scene replacement (#279).

- Discover exact successful release CI without GitHub's stale remote status
  index; keep all explicit success and source checks at every release boundary (#277).

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.60] - 2026-11-02

- Fix canvas-animation pause/resume for inspection and reduced-motion hosts:
  expose `stop()`, cancel stale frame callbacks, and resume without a timeline jump
  (Task #272, site Story #2357).

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.59] - 2026-11-02

- Update build-tool glob and minimatch to their patched versions, with cancellation and bounded-pattern regressions.

- Add an optional inspection camera to the canvas animation renderer, projecting skinned vertices and scene anchors through shared camera matrices while preserving animation and follow-camera reset.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.58] - 2026-10-28

- Pack shared instance records across device-bounded texture rows with bounded uploads, padded storage diagnostics and early TLAS byte-budget checks.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.57] - 2026-10-27

- Add opt-in shared mesh BLAS/TLAS instancing with affine transforms and renderer-owned GPU resource byte budgets, allocation diagnostics and failure cleanup.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Stage large scene-buffer uploads in bounded sequential chunks to reduce temporary memory pressure during high-resolution initialization.

- **Security**
  - (placeholder)

## [0.2.56] - 2026-10-24

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Reject referenced canonical unlit workflows and declared unlit extension markers until an explicit unlit shading path exists, with a bounded diagnostic that preserves the caller's previous supported rendering path.

- **Security**
  - (placeholder)

## [0.2.55] - 2026-10-24

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Preserve canonical blend alpha exactly once and ignore factor/texture alpha for opaque materials through CPU/GPU packing and material sampling; retain legacy Wavefront alpha composition when mode is omitted.

- **Security**
  - (placeholder)

## [0.2.54] - 2026-10-21

- **Added**
  - (placeholder)

- **Changed**
  - Explain direct WebGPU control in the public README and keep dependency admission guidance in the development guide.

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.53] - 2026-10-20

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Map six additional canonical material texture channels, align canonical types with core 0.5.0, and reject unsupported UV selections or texture transforms before they can be silently ignored.

- **Security**
  - (placeholder)

## [0.2.52] - 2026-10-20

- Restore consumer-first rendering examples and API guides; correct unsupported shared-helper imports and separate implementation/release notes.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.51] - 2026-10-18

- Reuse immutable mesh, material, acceleration and lighting resources for camera-only wavefront updates, avoiding repeated CPU scene preparation during inspection.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.50] - 2026-10-18

- Fix fixed-wavefront dielectric queue overflow and concurrent per-path writes by selecting one probability-weighted continuation; preserve total internal reflection energy and avoid spurious metal refraction siblings.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.49] - 2026-10-14

- Opt-in progressive wavefront accumulation of linear radiance, sample-weighted history, explicit reset and camera/scene invalidation for still-frame inspection.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.48] - 2026-10-11

- Expose native material preflight validation and transfer the reviewed demo adapters plus their tests to the shared material-study runtime for production reuse (#230).

- Correct vertical grab direction in the material-review camera for mouse, touch and keyboard orbit; preserve horizontal, pan and zoom directions (#230).

- Replace the material review camera toolbar with a five-second focus gesture guide; keep direct mouse/touch movement independent of keyboard modes, with replay and dismissal (#230).

- Update the existing brace-expansion development override to 5.0.12 for patched denial-of-service advisories (#230).

- Fix native normal maps losing detail at close range; add a source-demo camera adapter using shared orbit, truck, pan, dolly and zoom controls with keyboard/touch support (#230).

- Fix full varnish wear to exactly match the uncoated endpoint; replace random rope strands with shorter, finer guide-aligned tufts and bounded denser nap (#230).

- Add a versioned material-ageing profile and crate adapter with independent 30% rope fraying / 90% varnish-wear review defaults; preserve fibre roots across wear edits and retain coating islands within heavily scuffed wood (#230).

- Add bounded, deterministic curved rope fibres to the chest review fixture, with matte exposed-fibre materials and comparison/detail views (#230).

- Support spatial clearcoat coverage and roughness maps; keep the crate fixture's rope and hardware uncoated and vary its wood varnish with a deterministic wear preset (#230).

- Separate optional neutral varnish/clearcoat reflection from the coloured native surface, with independent roughness and Fresnel attenuation (#230).

- Add bounded, mip-filtered authored colour, normal and ORM materials to native surfaces, with optional UVs and draw ranges shared by the main and reflection passes (#230).

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.47] - 2026-10-09

- **Added**
  - Added `createCanonicalWavefrontMeshInputs` to adapt decoded canonical model
    geometry, material factors, and texture samples to Wavefront renderer inputs.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.2.46] - 2026-09-29

- Add native showcase surface drawing with filtered shadows, HDR planar water
  reflections, analytic waves, four-sample antialiasing and bounded resource ownership.
- Add an optional multipass `encodeFrame` hook to the existing renderer lifecycle.

- **Added**
  - Internal reflected adaptive budget/count metadata, optional bounded classifier
    and packed-history buffers, and lazy allocation admission with a 128 MiB cap.
    This is infrastructure only; per-pixel dispatch and site controls remain pending.
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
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
[0.2.46]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.46
[0.2.47]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.47
[0.2.48]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.48
[0.2.49]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.49
[0.2.50]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.50
[0.2.51]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.51
[0.2.52]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.52
[0.2.53]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.53
[0.2.54]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.54
[0.2.55]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.55
[0.2.56]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.56
[0.2.57]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.57
[0.2.58]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.58
[0.2.59]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.59
[0.2.60]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.60
[0.2.61]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.61
[0.2.62]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.62
[0.2.63]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.63
[0.2.64]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.64
[0.2.65]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.65
[0.2.66]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.66
[0.2.67]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.67
[0.2.68]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.68
[0.2.69]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.69
[0.2.70]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.70
[0.2.71]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.2.71
[0.3.0]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.3.0
[0.3.1]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.3.1
[0.4.0]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.4.0
