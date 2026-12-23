# ADR 0073: Canonical transmission guides and early specular finalization

Status: experimental, default off. Task #218 / Story #2249 / Feature #2114.

ADR 0072's implementation admitted only hit type 0. Production intersection
classifies opaque-coverage transmission as type 3. The retained native guide
shows no transmission coverage, despite the synthetic probe's success. Preserve
that historical evidence and correct the fixture to execute canonical hit
classification before capture. Native acceptance must include actual glass guides.

Add `renderer.denoise.transmissionSpatial.enabled`, requiring the existing guided
and specular parents, for type-3 optical hits with supported kind, exact identity,
opaque coverage and no emission. Keep invalid counts, missed/rejected hits and
alpha protected. Do not change transport, ray samples or the material estimator.

Independently gate redundant-copy elimination with
`renderer.denoise.finalizeSpecularEarly.enabled`. Finalize only when the local
specular pass already writes the final output texture and explicit f16 staging
matches the old write/read boundary. Later diffuse passes may skip those stores:
they reject specular neighbours and never need their subsequently copied values.
Other parity/count/rounding configurations retain the established path. Require
bitwise HDR equality across physical probe configurations and full native frames.

No extra textures, temporal reuse or separated reflected-scene guides are added.
Primary guidance still cannot distinguish every reflected/refracted edge. Both
children default off, evaluated by the existing host flag snapshot; disabling
them restores the previous behavior. No capability or production activation is
introduced. Preserve all prior image/energy gates and require monitored paired
native tests; reduced postprocess cost is not a full-frame FPS claim. Three.js
remains prohibited. See the [design](../design/glass-denoise-qualification.md).
