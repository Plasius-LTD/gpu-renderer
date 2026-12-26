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


## Published qualification (26 December 2026)

Normal main/cd.yml/production published0.2.71 at
85727594ac7619b5a08bd98ca3867edea6dc9c1f after exact-main CI51918363030;
CD51918533064 succeeded. The owner-authenticated current publisher readback
matched Plasius-LTD/gpu-renderer → cd.yml → production before dispatch.
The sealed78-file archive, SBOM and zero-Three evidence were independently
downloaded and digest-checked. Anonymous registry bytes equal the archive;
tag/source, integrity, signed provenance and npm signature verification pass.
Fresh archive and registry installs each pass10 ESM/CJS consumers, strict
NodeNext .mts/.cts declarations with skipLibCheck:false and audit0. Each also
passes13 native Chromium and13 native WebKit pixel/depth/alpha/camera/update/
removal checks on nonfallback Apple GPUs, with zero external requests.

The initial generated0.3.0 preparation failed the unchanged clean type-consumer
gate because the published gpu-shared optional peer remains in0.2.x. Its PR329
was closed unmerged and its CD cancelled; it was never published. The additive
pre1.0 API instead shipped through a fresh normal patch preparation/PR330. No
peer range, test, quality threshold or workflow was relaxed. All temporary
reviewed locked-ref runner admissions were removed before unlock/deletion;
unrelated group settings and main admission were preserved.

See [sanitized evidence](../release-evidence/native-world-panels-0.2.71.json).
These functional package checks do not qualify physical iPhone rendering/audio,
frame pacing, application adoption, hosted gameplay or zero incremental cost.
The consuming family's remote rollout remains disabled.
