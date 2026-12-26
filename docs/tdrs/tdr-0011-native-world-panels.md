# TDR 0011: Native world-panel qualification

Use the native scene's256-byte frame binding and extracted unchanged WGSL frame/
projection fragments. Interface vertices carry world anchors plus local offsets;
the vertex shader uses the current scene right/up basis. Use4× multisampling,
depth32float, depth-write off and less-equal/always policies. Premultiply copied
RGBA8 bytes once and blend with one/one-minus-src-alpha over display colour.
Do not route imported unlit materials through this interface API.

Pure input capture precedes frame GPU work. Bound keys before descriptor reads,
reject accessors/sparse arrays and use native typed-array getters/brand checks.
Recheck changed views after all projections are captured. Preserve image-view
boundaries, snapshot coordinates and release copied bytes after upload. Reuse
the existing lifecycle and busy fence rather than introducing another queue.

Tests derive from the requirements: legacy opt-out, physical geometry and tail
offset, alpha/depth/order, revision reuse/resize/removal, complete validation,
budgets, byte/prototype/detachment races, pending completion, loss and disposal.
Run unchanged canonical/material/transport tests and actual packed ESM/CJS/types.
Keep every changed JavaScript source in LCOV; shader coverage remains the standing
exception, with real compilation/execution still required.

The independent browser fixture bundles the actual installed archive. Read its
production frame into a GPU readback buffer before presentation, adding only
COPY_SRC usage and a copy submission. Assert actual pixels, opacity once,
occlusion/overlay, perspective, billboarding, anchor, updates/removal and no GPU
validation errors. Chromium/WebKit on a nonfallback Apple GPU are functional
evidence; they do not establish phone audio, frame pacing or cloud capacity.
Retain failed Canvas2D/cleared-swapchain readback attempts and corrected results.
