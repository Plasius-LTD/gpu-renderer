# ADR 0058: Bounded revisioned native scene transitions

Status: Accepted implementation candidate; host adoption and publication pending.
Task: gpu-renderer#343, first slice of gpu-renderer#158, site Story #1685,
Feature #1681, Epic #1680. Existing rollout flags unchanged.

A traversal receives asynchronous chunk results outside the native renderer.
Without a common revisioned draw contract, late results and duplicated chunks
can overwrite an already traversed scene. Add `createStreamingSceneRenderer`,
a thin adapter over the existing native WebGPU raster path. The host submits
the exact complete loaded working set, including current camera and surface
data. Strictly increasing safe-integer revision admission, unique chunk IDs,
finite complete triangles, shared layout, bounded local material ranges and
pre-submission cancellation protect the transition. Only successful submission
advances revision. Empty sets clear geometry; absent IDs no longer draw.

Validate before allocating the aggregate geometry: at most maxVertices
(3..600000, default 300000), maxChunks (1..4096, default 256), 256 surface
ranges, and 256 characters per chunk ID. The aggregate vertex and optional UV
arrays are 48 and 8 bytes per vertex respectively; existing native buffer
limits and blend/material/world-panel limits continue to apply. The caller
retains ownership of input arrays. This does not impose a global process
memory guarantee: current/native preceding frame aggregates and caller-owned
retrieval data may coexist while transitioning. The native renderer owns GPU
buffers; reuse capacity rather than allocate per chunk, and release on teardown.
No per-chunk GPU residency or incremental upload claim is made.

The native synchronous render operation submits immediately, with a checked
abort before submission; cancellation after submission cannot undo GPU work.
The snapshot tracks the last submitted working set, not completed presentation;
native device loss makes the renderer unavailable and prevents subsequent
submissions. Destroy is idempotent.

Remaining #158 scope: asynchronous chunk retrieval/lifetime, incremental
residency, clip planes, picking, selection and dedicated pass integration.
No site routes, save state, model generation, animation package or rollout
controls change. The 100-step traversal, draw-range rebasing, negative-control
and loss tests exercise the actual native renderer via a controlled WebGPU
device fixture. The optional physical qualification probe in
`tests/browser/streaming-scene-physical-probe.mjs` runs the built ESM entry on
headless Chrome using an existing Playwright install (set `PLAYWRIGHT_MODULE`
if not installed in the package). On Apple Metal-3, red → green → empty →
red produced three different canvas hashes and reproduced the original red
hash exactly. Stale/aborted submissions preserved the current revision and
GPU submission count; no uncaptured GPU errors occurred and teardown reported
unavailable. This is actual canvas output, not FPS or hosted traversal evidence.
