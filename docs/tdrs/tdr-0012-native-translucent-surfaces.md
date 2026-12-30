# TDR 0012: Native raster blend verification

Task #332, [ADR0057](../adrs/adr-0057-native-translucent-surfaces.md).

The new API adds opt-in alphaMode "blend", multiplicative opacity, and a
bounded transparent triangle budget, while the opaque material ABI is
untouched. Source-over blending is separate from world-panel alpha, and
separate from physically based wavefront transmission.

## Verification protocol

1. Fail-first validation for invalid alpha and exceeded triangle budget; capture
   validated material scalars and frame ranges before asynchronous GPU work.
2. Verify exact original indices ordered back-to-front, adjacent material draw
   coalescing, independent reflected camera ordering, shadow exclusion and blend
   depth-write disabled. Opaque-only rendering allocates no blend resources.
3. Build, lint, types including installed strict consumers, all unit and policy
   tests, changed-source LCOV, production audit, packed export and zero-Three
   checks. Keep existing dependency ownership.
4. The independent tarball consumer compares actual physical Chromium and WebKit
   GPU readback against the separately installed public 0.2.71 opaque reference.
   Clear red/blue markers distinguish; legacy opaque ignores alpha and covers
   both; alpha zero and opacity zero preserve exact backdrop; half and quarter
   factors interpolate; source order permutations preserve the overlap image;
   nearer opaque geometry occludes transparent layers; water reflection changes
   only with visible blend and reversals preserve output. No software fallback
   or wavefront is used. Readback instrumentation does not change draw code.
5. Timing uses equal 4,000-triangle submissions at 640×480, 40 rotating samples
   for each of published opaque, candidate opaque and candidate blended.
   Synchronous submit and awaited queue completion are reported separately,
   with no copy/readback during timing. This is not presented FPS or final game
   qualification. The bounded blend plan has 48,000 live index bytes and one
   draw for the same-material fixture.

The fixture's source, instructions and output screenshots are independent of
private content. The candidate remains unpublished. An immutable archive
receipt, exact source SHA, physical samples and normal CI are prerequisite
evidence for any subsequent authorized publication, not a substitute for it.
