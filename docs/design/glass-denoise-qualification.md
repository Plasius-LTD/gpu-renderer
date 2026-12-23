# Live glass denoise qualification

Task #218 / Story #2249 / Feature #2114; follows ADR 0072 and PR #323.
The retained native guide image contains zero transmission-class pixels: all
59,714 pixels in the filled-glass region remain class zero. Canonical traversal
uses hit type 3 for transmission; the previous specular capture only admitted
type 0. The synthetic probe incorrectly used type 0 for transmissive material.
Preserve that evidence and document the correction; do not rewrite its receipts.

Add default-off `renderer.denoise.transmissionSpatial.enabled` under the existing
guided/specular parents. Admit canonical type-3 transmissive surfaces with opacity
>=0.999, valid representable IDs, no emission and supported material kinds.
Keep alpha coverage, misses, rejected intersections and invalid counts protected.
No path transport change or extra rays. The flag-off source remains unchanged.
Use canonical hit classification in the physical fixture, and require positive
transmission-guide coverage in the native glass region before timing.

Add an independent default-off `renderer.denoise.finalizeSpecularEarly.enabled`.
When the last specular pass already writes the final ping-pong texture, apply
its existing blend there with the same intermediate half-float rounding, then
skip later stores for those pixels. Other parity/count combinations use the
existing path. Require exact filtered HDR equivalence to the non-skipping path,
including invalid counts, HDR and odd/even pass configurations. No new texture.

Preserve all existing analytic image limits. Add canonical transmission, alpha,
miss/emissive/rejected-hit and live-glass coverage regressions. Compare previous
combined filtering, corrected glass filtering and the exact early-finalization
variant. Only consider range/blend tuning if known-truth reflection tests and
retained linear-HDR comparisons support it; never remove edge gates to hide noise.

Run full-room native 1080p and 4K with unchanged assets/transport/sampler/counts.
Six alternating paired GPU and completed-postprocess observations per comparison;
retain raw/filtered HDR, PNG, guide classifications, failures and source hashes.
Require an empty local-model workload monitor before GPU acquisition and during
measurement; stop/mark the campaign rejected if model activity or missing
monitor evidence is detected. Record process snapshots and foreground stability.
Do not claim machine-wide exclusivity solely from one service endpoint.

Keep the 30-second operation, 60-second inactivity, 240-second whole-frame and
absolute campaign deadlines. Use new once-only archive directories, never edit
sealed evidence. Local package/coverage/changed-source LCOV/lint/types/build/
package/Zero-Three checks, browser preflight and exact-head CI remain required.
No production rollout, release, renderer #259 hold change or Three.js.

After the first corrected 1080p screen, also test the existing five-pass compact
configuration. It must retain diffuse RMSE <=1.10 of the strong reference and
<=0.80 of the legacy reference, with all original specular/edge/identity guards.
Reject it if these gates fail. Record ten alternating warmup applications before
each six-pair comparison; retain every measured observation. This is a configured
pass-count experiment, not a transport change. Preserve the first screen and
report warmup protocol differences explicitly.
