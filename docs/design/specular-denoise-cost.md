# Bounded specular reconstruction and compact spatial kernels

Task [#218](https://github.com/Plasius-LTD/gpu-renderer/issues/218), parent
Story #2249 / Feature #2114 / Epic #2113. Experimental extension of ADR 0071.

Reuse the existing guided denoiser, resource ownership, count validity, primary
capture and presentation. Compare independent default-off
`renderer.denoise.compactKernel.enabled` and
`renderer.denoise.specularSpatial.enabled` under the existing guided parent.
No production activation, temporal history, transport change or Three.js.

The compact candidate uses a nine-tap tent kernel and configurable 1–6 passes.
The existing 25-tap filter remains limited to 1–5 passes and is the default.
Specular reconstruction adds a four-byte identity guide only when selected.
Encode bounded 16-bit object/material-reference IDs exactly; unsupported IDs
fail closed. First-hit class, shading normal, depth, identity and radiance edges
restrict mixing. Do not divide reflection/transmission by diffuse albedo.
Configurable defaults: two radius-one specular passes, maximum blend 0.8 and
range threshold 0.15 in bounded RGB. Invalid counts, emissive surfaces, alpha
blending and misses remain protected. Reuse original ping-pong textures.

Primary guides do not describe the reflected/refracted scene. Small-neighbourhood
filtering is experimental and must not be described as separated-lobe or temporal
reconstruction. Sharp reflected edges and silhouettes are acceptance cases.

Frozen analytic gates: retain all old HDR/texture/normal/protected/invalid gates;
compact diffuse RMSE <=1.10 times strong five-pass and <=0.8 times original
three-pass; specular smooth-patch RMSE <=0.7 times raw; reflection-step contrast
>=95%; no crossing identity/silhouette. Preserve disabled/default byte paths.
Run physical shaders, not just source reflection.

Native full-room: 1080p/4K, 1 actual SPP with sequence 32, 20 ordinary bounces / 2048 optical interfaces,
unchanged raw controls and cached lighting off. Compare independent and combined
modes, six alternating paired postprocess observations. Performance advancement
requires lower 95% paired improvement >=max(5%,2x baseline CV). Guide capture is
inside the render and outside filter timing; report its scope and allocations.
No converged/motion/80% fidelity or FPS claim from this screen. Retain every
failed candidate and all prior evidence. Run package/coverage/lint/types/build/
Zero-Three checks and exact-head CI; no main/CD release.
