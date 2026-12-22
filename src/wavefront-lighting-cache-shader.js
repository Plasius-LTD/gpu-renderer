const replaceOne = (source, seam, replacement) => {
  if (source.split(seam).length !== 2) throw new Error('Lighting cache shader seam drift');
  return source.replace(seam, replacement);
};

// WebGPU forbids copyBufferToBuffer within one buffer, even for disjoint ranges.
// One bounded compute copy preserves the two-bank snapshot without host readback.
export function lightingCacheCopyWgsl() {
  return /* wgsl */ `
struct LightingCacheCopyConfig { words: array<vec4<u32>, 6> };
@group(0) @binding(0) var<storage, read_write> arena: array<atomic<u32>>;
@group(0) @binding(1) var<uniform> params: LightingCacheCopyConfig;
@compute @workgroup_size(256)
fn copyLightingCacheBank(@builtin(global_invocation_id) id: vec3<u32>) {
  let index = id.x + id.y * params.words[5].z * 256u;
  if (index >= params.words[0].w) { return; }
  atomicStore(&arena[params.words[5].y + index], atomicLoad(&arena[params.words[5].x + index]));
}`;
}

/** Adds an isolated group without modifying the off-state transport module. */
export function withLightingCaches(source, enabled = true) {
  if (!enabled) return source;
  let result = replaceOne(source, 'fn scene_ray_visibility_blocked(', 'fn uncached_scene_ray_visibility_blocked(');
  result = replaceOne(result, '  let scatter = scatter_direction(ray, hit);', '  if (lighting_cache_surface(ray, hit)) { return; }\n  let scatter = scatter_direction(ray, hit);');
  return result + lightingCacheWgsl();
}

export function lightingCacheWgsl() {
  const code = /* wgsl */ `
struct LightingCacheConfig {
  tables: vec4<u32>, // flags, diffuse offset, shadow offset, tile marks offset
  limits: vec4<u32>, // diffuse capacity, shadow capacity, min/max observations
  surface: vec4<f32>, // cell size, normal bins, roughness floor, colour floor
  quality: vec4<f32>, // relative and absolute spread-of-mean limits
  frame: vec4<u32>, // generation, diagnostics, tile capacity, reserved
  banks: vec4<u32>, // read/write word offsets within one arena
};
@group(1) @binding(0) var<storage, read_write> lightingCacheArena: array<atomic<u32>>;
@group(1) @binding(1) var<uniform> lightingCacheConfig: LightingCacheConfig;
fn lighting_cache_read(index: u32) -> u32 {
  return atomicLoad(&lightingCacheArena[lightingCacheConfig.banks.x + index]);
}

fn lighting_cache_stat(index: u32) {
  if (lightingCacheConfig.frame.y != 0u) { atomicAdd(&lightingCacheWrite[index], 1u); }
}
fn lighting_cache_hash_step(hash: u32, word: u32) -> u32 {
  var value = (hash ^ word) * 0x85ebca6bu;
  value ^= value >> 13u;
  return value * 0xc2b2ae35u;
}
fn lighting_shadow_key(ray: RayRecord, maxDistance: f32) -> array<u32, 25> {
  return array<u32, 25>(
    ray.rayId, ray.parentRayId, ray.sourcePixelId, ray.sampleId,
    ray.bounce, ray.mediumRefId, ray.flags, ray.mediumStackDepth,
    bitcast<u32>(ray.origin.x), bitcast<u32>(ray.origin.y), bitcast<u32>(ray.origin.z), bitcast<u32>(ray.origin.w),
    bitcast<u32>(ray.direction.x), bitcast<u32>(ray.direction.y), bitcast<u32>(ray.direction.z), bitcast<u32>(ray.direction.w),
    bitcast<u32>(ray.throughput.x), bitcast<u32>(ray.throughput.y), bitcast<u32>(ray.throughput.z), bitcast<u32>(ray.throughput.w),
    ray.mediumStack.x, ray.mediumStack.y, ray.mediumStack.z, ray.mediumStack.w, bitcast<u32>(maxDistance));
}
fn scene_ray_visibility_blocked(ray: RayRecord, maxDistance: f32) -> bool {
  if ((lightingCacheConfig.tables.x & 2u) == 0u) { return uncached_scene_ray_visibility_blocked(ray, maxDistance); }
  lighting_cache_stat(0u);
  let key = lighting_shadow_key(ray, maxDistance);
  var hash = 0x811c9dc5u;
  for (var i = 0u; i < 25u; i++) { hash = lighting_cache_hash_step(hash, key[i]); }
  let entry = lightingCacheConfig.tables.z + (hash & (lightingCacheConfig.limits.y - 1u)) * 32u;
  var matches = lightingCacheRead[entry] == 1u;
  for (var i = 0u; i < 25u; i++) { matches = matches && lightingCacheRead[entry + 1u + i] == key[i]; }
  if (matches) { lighting_cache_stat(1u); return lightingCacheRead[entry + 26u] != 0u; }
  let blocked = uncached_scene_ray_visibility_blocked(ray, maxDistance);
  let claim = atomicCompareExchangeWeak(&lightingCacheWrite[entry], 0u, 1u);
  if (claim.exchanged) {
    // No thread reads this bank's shadow payload until the frame has completed.
    for (var i = 0u; i < 25u; i++) { atomicStore(&lightingCacheWrite[entry + 1u + i], key[i]); }
    atomicStore(&lightingCacheWrite[entry + 26u], select(0u, 1u, blocked));
    lighting_cache_stat(2u);
  } else { lighting_cache_stat(3u); }
  return blocked;
}

fn lighting_diffuse_key(hit: HitRecord) -> array<u32, 10> {
  let position = vec3<i32>(floor(hit.position.xyz / lightingCacheConfig.surface.x));
  let normal = vec3<i32>(round(surface_shading_normal(hit) * lightingCacheConfig.surface.y));
  return array<u32, 10>(bitcast<u32>(position.x), bitcast<u32>(position.y), bitcast<u32>(position.z),
    bitcast<u32>(normal.x), bitcast<u32>(normal.y), bitcast<u32>(normal.z),
    hit.objectId, hit.materialRefId, hit.materialSlot, bitcast<u32>(hit.material.x));
}
fn lighting_diffuse_entry(key: array<u32, 10>) -> u32 {
  var hash = 0x811c9dc5u;
  for (var i = 0u; i < 10u; i++) { hash = lighting_cache_hash_step(hash, key[i]); }
  return lightingCacheConfig.tables.y + (hash & (lightingCacheConfig.limits.x - 1u)) * 24u;
}
fn lighting_cache_eligible(ray: RayRecord, hit: HitRecord) -> bool {
  if (path_logical_depth(ray) != 0u || ray.bounce != 0u || ray.mediumRefId != 0u || ray.mediumStackDepth != 0u || any(ray.mediumStack != vec4<u32>(0u))) { return false; }
  if (sample_weight() != 1.0 || any(ray.throughput.xyz != vec3<f32>(1.0))) { return false; }
  if (hit.materialKind != 0u || hit.hitType != 0u || hit.material.x < lightingCacheConfig.surface.z) { return false; }
  if (hit.material.y > 0.001 || hit.materialExtension.z > 0.001 || hit.material.z < 0.999) { return false; }
  if (any(hit.materialResponse != vec4<f32>(0.0)) || any(hit.emission.xyz > vec3<f32>(0.0))) { return false; }
  if (any(hit.color.xyz < vec3<f32>(lightingCacheConfig.surface.w)) || !path_radiance_valid(hit.color.xyz)) { return false; }
  if (any(abs(hit.position.xyz / lightingCacheConfig.surface.x) >= vec3<f32>(1073741824.0))) { return false; }
  return ray.rayId < lightingCacheConfig.frame.z;
}
fn lighting_cache_surface(ray: RayRecord, hit: HitRecord) -> bool {
  if ((lightingCacheConfig.tables.x & 1u) == 0u || !lighting_cache_eligible(ray, hit)) { return false; }
  lighting_cache_stat(4u);
  let key = lighting_diffuse_key(hit);
  let entry = lighting_diffuse_entry(key);
  var matches = lightingCacheRead[entry] == 1u && lightingCacheRead[entry + 16u] == 0u;
  for (var i = 0u; i < 10u; i++) { matches = matches && lightingCacheRead[entry + 1u + i] == key[i]; }
  let count = lightingCacheRead[entry + 11u];
  if (matches && count >= lightingCacheConfig.limits.z && count <= lightingCacheConfig.limits.w) {
    let mean = vec3<f32>(bitcast<f32>(lightingCacheRead[entry + 12u]), bitcast<f32>(lightingCacheRead[entry + 13u]), bitcast<f32>(lightingCacheRead[entry + 14u])) / f32(count);
    let lum = radiance_luminance(mean);
    let variance = max(bitcast<f32>(lightingCacheRead[entry + 15u]) / f32(count) - lum * lum, 0.0);
    let tolerance = lightingCacheConfig.quality.y + lightingCacheConfig.quality.x * lum;
    if (path_radiance_valid(mean) && variance / max(f32(count) - 1.0, 1.0) <= tolerance * tolerance) {
      let radiance = mean * hit.color.xyz;
      if (path_radiance_valid(radiance)) {
        // Terminal kind 32 identifies hybrid cached indirect response in this isolated pipeline.
        record_weighted_terminal(ray, radiance, 32u);
        atomicAdd(&counters.terminatedCount, 1u);
        lighting_cache_stat(5u);
        return true;
      }
    }
    lighting_cache_stat(8u);
  } else { lighting_cache_stat(11u); }
  let mark = lightingCacheConfig.tables.w + ray.rayId * 16u;
  atomicStore(&lightingCacheWrite[mark], 1u);
  for (var i = 0u; i < 10u; i++) { atomicStore(&lightingCacheWrite[mark + 1u + i], key[i]); }
  atomicStore(&lightingCacheWrite[mark + 11u], bitcast<u32>(hit.color.x));
  atomicStore(&lightingCacheWrite[mark + 12u], bitcast<u32>(hit.color.y));
  atomicStore(&lightingCacheWrite[mark + 13u], bitcast<u32>(hit.color.z));
  atomicStore(&lightingCacheWrite[mark + 14u], ray.sourcePixelId);
  atomicStore(&lightingCacheWrite[mark + 15u], ray.sampleId);
  return false;
}

fn lighting_mark_key(mark: u32) -> array<u32, 10> {
  var key: array<u32, 10>;
  for (var i = 0u; i < 10u; i++) { key[i] = atomicLoad(&lightingCacheWrite[mark + 1u + i]); }
  return key;
}
@compute @workgroup_size(64)
fn reserveDiffuseLightingCells(@builtin(global_invocation_id) globalId: vec3<u32>) {
  if (globalId.x >= config.tilePixelCount) { return; }
  let mark = lightingCacheConfig.tables.w + globalId.x * 16u;
  if (atomicLoad(&lightingCacheWrite[mark]) != 1u) { return; }
  let key = lighting_mark_key(mark);
  let entry = lighting_diffuse_entry(key);
  let claim = atomicCompareExchangeWeak(&lightingCacheWrite[entry], 0u, 1u);
  if (claim.exchanged) {
    for (var i = 0u; i < 10u; i++) { atomicStore(&lightingCacheWrite[entry + 1u + i], key[i]); }
    atomicStore(&lightingCacheWrite[entry + 17u], lightingCacheConfig.frame.x);
    lighting_cache_stat(6u);
  }
}
fn lighting_atomic_add_float(index: u32, value: f32) -> bool {
  var old = atomicLoad(&lightingCacheWrite[index]);
  for (var attempt = 0u; attempt < 128u; attempt++) {
    let next = bitcast<f32>(old) + value;
    if (!(next >= 0.0 && next < 3.402823e38)) { return false; }
    let result = atomicCompareExchangeWeak(&lightingCacheWrite[index], old, bitcast<u32>(next));
    if (result.exchanged) { return true; }
    old = result.old_value;
  }
  return false;
}
@compute @workgroup_size(64)
fn collectDiffuseLightingCells(@builtin(global_invocation_id) globalId: vec3<u32>) {
  let root = globalId.x;
  if (root >= config.tilePixelCount) { return; }
  let mark = lightingCacheConfig.tables.w + root * 16u;
  if (atomicLoad(&lightingCacheWrite[mark]) != 1u) { return; }
  let key = lighting_mark_key(mark);
  let entry = lighting_diffuse_entry(key);
  var matches = atomicLoad(&lightingCacheWrite[entry]) == 1u;
  for (var i = 0u; i < 10u; i++) { matches = matches && atomicLoad(&lightingCacheWrite[entry + 1u + i]) == key[i]; }
  if (!matches) { lighting_cache_stat(9u); return; }
  // Never count the same warm-frame observations again as new evidence.
  if (atomicLoad(&lightingCacheWrite[entry + 17u]) != lightingCacheConfig.frame.x) { return; }
  let total = resolve_complete_path_tree(root, atomicLoad(&lightingCacheWrite[mark + 14u]), atomicLoad(&lightingCacheWrite[mark + 15u]));
  if (total.w != 1.0) { return; }
  let colour = vec3<f32>(bitcast<f32>(atomicLoad(&lightingCacheWrite[mark + 11u])), bitcast<f32>(atomicLoad(&lightingCacheWrite[mark + 12u])), bitcast<f32>(atomicLoad(&lightingCacheWrite[mark + 13u])));
  let indirect = (total.xyz - pathNodes[root].directRadiance) / colour;
  if (!path_radiance_valid(indirect)) { atomicStore(&lightingCacheWrite[entry + 16u], 1u); lighting_cache_stat(10u); return; }
  let previous = atomicAdd(&lightingCacheWrite[entry + 11u], 1u);
  if (previous >= lightingCacheConfig.limits.w) { atomicStore(&lightingCacheWrite[entry + 16u], 1u); return; }
  let lum = radiance_luminance(indirect);
  let r = lighting_atomic_add_float(entry + 12u, indirect.x);
  let g = lighting_atomic_add_float(entry + 13u, indirect.y);
  let b = lighting_atomic_add_float(entry + 14u, indirect.z);
  let v = lighting_atomic_add_float(entry + 15u, lum * lum);
  if (!(r && g && b && v)) { atomicStore(&lightingCacheWrite[entry + 16u], 1u); lighting_cache_stat(10u); }
  lighting_cache_stat(7u);
}
`;
  return code
    .replaceAll(/lightingCacheRead\[([^\]]+)\]/g, 'lighting_cache_read($1)')
    .replaceAll(/lightingCacheWrite\[([^\]]+)\]/g, 'lightingCacheArena[lightingCacheConfig.banks.y + $1]');
}
