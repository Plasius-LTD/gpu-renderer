# Native world-panel rendering

See [ADR0056](../adrs/adr-0056-native-world-panels.md) for the boundary, inherited
disabled host rollout and release obligations. This optional path is published and independently qualified in0.2.71;
version0.2.70 does not contain it.

Each panel contains a neutral ID, world anchor/size, normalized image anchor UV,
opacity/depth mode, image revision and decoded straight-alpha display RGBA8.
Defaults are centre anchor UV, full opacity and scene depth. Explicit nulls are
invalid. IDs use1..64 ASCII letters/digits/underscore/dot/hyphen. Anchors and
camera positions are bounded to±1,000,000; sizes are0.000001..1000 world units.
Float32 rendering still requires an appropriate world origin and visible scale.
The host owns layout and image aspect. A bottom/tail UV can place a bubble's
speech point exactly on its actor anchor without screen-space offsets.

Validate all records/vectors, image dimensions, exact native byte-view lengths,
total16 MiB budget and active revisions before allocating/uploading a frame.
Copy changed bytes only after all projections are captured, rechecking their
native lengths; ordinary JS metadata cannot disguise shared/detached storage.
Premultiply the detached copy and discard it after upload. Cache only active
GPU texture/group/size/revision metadata and bounded draw entries. Image revisions
must increase for content or dimension changes; same revisions ignore source
bytes. Omitting worldPanels clears all current panel images. Expiry/account
changes must remove panels rather than only making them transparent.

Six vertices per panel carry anchor, local offset, UV and opacity. The production
shader applies the existing camera right/up basis and shared projection. This
keeps physical size/perspective and exact scene-depth compatibility. One bounded
vertex allocation and at most16 non-mipped textures support changing words.
Scene-depth quads sort far-to-near; overlay quads follow. Equal-depth IDs use
deterministic ASCII ordering. Opacity zero skips drawing. Counters report active
decoded bytes/uploads, not total driver memory or display completion.

The host should await renderAsync and retain only its latest CPU presentation
snapshot, with its own suitable deadline and caption-expiry policy. No speech
checker, glyph layout, worker transport, accessible DOM or input engine is
duplicated here. Reuse the owning public packages for those capabilities. This
path makes no model-transport, phone, frame-rate or hosting-cost claim.

The self-contained [installed consumer fixture](../../fixtures/native-world-panels/README.md)
includes its GPU helper, both module runners and strict type configuration.
Copy that committed fixture into an isolated archive-install directory; no
private qualification helper or repository-source alias is required.

Capture panel-array length once, validate that snapshot against the16-panel
ceiling and dense own keys, then use it for projection allocation. A producer
proxy cannot change the count between admission and allocation.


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
