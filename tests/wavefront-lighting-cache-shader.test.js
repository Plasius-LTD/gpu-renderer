import test from 'node:test';
import assert from 'node:assert/strict';
import { withLightingCaches, lightingCacheWgsl, lightingCacheCopyWgsl } from '../src/wavefront-lighting-cache-shader.js';

const source = 'fn scene_ray_visibility_blocked(testRay: RayRecord, maxDistance: f32) -> bool { return false; }\nfn resolveSurfaceRecords() {\n  let scatter = scatter_direction(ray, hit);\n}';
test('warm-bank copy stays on GPU and bounds each invocation to the immutable table region', () => {
  const code = lightingCacheCopyWgsl();
  assert.match(code, /index >= params.words\[0\].w/);
  assert.match(code, /atomicStore\(&arena\[params.words\[5\].y \+ index\], atomicLoad\(&arena\[params.words\[5\].x \+ index\]\)\)/);
});
test('disabled shader is unchanged and enabled injection fails closed on seam drift', () => {
  assert.equal(withLightingCaches(source, false), source);
  assert.throws(() => withLightingCaches(''), /seam/);
  assert.throws(() => withLightingCaches(source + source), /seam/);
  const s = withLightingCaches(source);
  assert.match(s, /fn uncached_scene_ray_visibility_blocked/);
  assert.match(s, /if \(lighting_cache_surface\(ray, hit\)\) \{ return; \}/);
  assert.equal(s.split('fn scene_ray_visibility_blocked(').length, 2);
});
test('shadow keys retain the full ray and finite range; hash collisions require complete equality', () => {
  const s = lightingCacheWgsl();
  for (const field of ['origin', 'direction', 'mediumStack', 'mediumStackDepth', 'mediumRefId', 'flags', 'throughput', 'bounce', 'sampleId', 'sourcePixelId']) assert.match(s, new RegExp(`ray\\.${field}`));
  assert.match(s, /bitcast<u32>\(maxDistance\)/);
  assert.match(s, /i < 25u/);
  assert.match(s, /uncached_scene_ray_visibility_blocked\(ray, maxDistance\)/);
});
test('diffuse reuse preserves live material evaluation and excludes optical and layered surfaces', () => {
  const s = lightingCacheWgsl();
  for (const guard of ['ray.bounce != 0u', 'hit.materialKind != 0u', 'hit.materialResponse', 'hit.materialExtension.z', 'hit.material.z < 0.999', 'ray.mediumStackDepth', 'sample_weight() != 1.0', 'path_logical_depth(ray) != 0u']) assert.ok(s.includes(guard), guard);
  assert.match(s, /resolve_complete_path_tree/);
  assert.match(s, /total.xyz - pathNodes\[root\].directRadiance/);
  assert.match(s, /mean \* hit.color.xyz/);
  assert.match(s, /lightingCacheArena\[lightingCacheConfig.banks.y \+ entry \+ 17u\].*lightingCacheConfig.frame.x/);
  assert.equal((s.match(/@group\(1\).*var<storage/g) ?? []).length, 1);
  assert.match(s, /atomicLoad\(&lightingCacheArena\[lightingCacheConfig.banks.x \+ index\]\)/);
  assert.match(s, /reserveDiffuseLightingCells/);
  assert.match(s, /collectDiffuseLightingCells/);
});
