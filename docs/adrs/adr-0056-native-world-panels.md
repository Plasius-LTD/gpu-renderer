# ADR 0056: Bounded native world-interface panels

- Status: Accepted; published and qualified in0.2.71. Host adoption remains separate.
- Task: gpu-renderer#326; site Story2661 / Feature2637 / Epic2636.
- Host rollout: registered `hearthward.family-playtest.enabled`, disabled.

## Decision

Add explicit constructor `worldPanels: true` and an optional complete
`NativeSceneFrame.worldPanels` snapshot. Lazily initialize the ESM panel module
only for an admitted constructor. Legacy native frames retain their existing
snapshot/API; nonempty panels without opt-in fail rather than disappear.

The native renderer owns camera-facing physical quads, alpha compositing,
texture updates and resource disposal. Reuse the scene's actual frame basis,
projection, depth target and multisample pass. Factor its existing WGSL frame
and projection fragments without changing their equations. Draw panels after
world/water geometry, with depth-write disabled. Scene panels use scene depth;
explicit overlay panels retain world placement and size while ignoring depth.
Sort deterministically back-to-front, followed by overlays.

These are explicit unlit interface images in display colour. Straight-alpha
RGBA8 is copied and premultiplied once, then sampled/blended as premultiplied
display colour over the already presented scene shading. This does not change
canonical/model PBR alpha interpretation, introduce an unlit material workflow,
erase markers or waive [ADR0042's refusal](adr-0042-canonical-unlit-refusal.md).
Canonical model import and wavefront transport retain their existing contracts.

## Bounds and ownership

Allow16 active images and16 MiB decoded active RGBA8, with integer dimensions
1..1024. Non-mipped interface images need not be power-of-two; this preserves
ordinary1024×768 speech canvases without padded uploads. Keep legacy material
dimensions/mipmaps unchanged. Validate complete input before frame GPU work,
capture scalar projections and changed bytes, and reject malformed/accessor,
duplicate/stale, detached/shared or excessive inputs with fixed errors.
Read native typed-array metadata without invoking caller overrides, and
revalidate changed views after projection capture. No pixels/text/object dumps.

Unchanged active revisions reuse textures. Changes upload without reconstructing
the renderer; resizing/removal destroys prior allocations. Removed IDs retain
no tombstones. Revision monotonicity applies during each active lifetime; hosts
own account/actor/generation fences. Clear temporary copied bytes after upload.
Device loss, cancellation, timeout and teardown clear panel ownership through
the existing native lifecycle. A new-path synchronous submission failure also
terminates uncertain state. The renderer queues no frames or retries.

Hosts own approved speech, rasterization/fonts, accessible full text, playback
timing and expiry, permitted anchors, culling, picking, theme and rollout. The
library grants no capability. Existing showcase flags retain their own scope;
the new host uses its registered feature/capability decisions. Disable admission
and dispose presentation for rollback. No new service, secret, vendor setting,
local publication or production deployment path is introduced.

## Verification

Require first-failing input/lifecycle tests, legacy regressions, all changed
JavaScript in LCOV at >=80%, strict public types and actual archive/registry
consumers. Physical Chromium and WebKit GPU probes must establish alpha, depth,
perspective, camera-facing/tail anchors, updates/removal and clean validation.
Use readback-only COPY_SRC/queue instrumentation before presentation; queue
completion and Canvas2D readback alone do not prove visible swapchain pixels.
Do not replace production equations or relax assertions. Retain fixture failures.
Phone acoustics/rendering and frame pacing remain separate host release gates.

Preserve weekly dependency/release ownership. The only dependency prerequisite
here is compatible minimatch11.0.10 in the existing development range, with a
first-failing cache-isolation test and full audit0. Required README publisher
verification and approved main/cd.yml/production publication precede adoption.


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
