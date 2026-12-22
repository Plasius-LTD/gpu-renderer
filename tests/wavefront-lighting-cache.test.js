import test from 'node:test';
import assert from 'node:assert/strict';
import { lightingCacheOptions, createLightingCacheFrameState, LIGHTING_CACHE_FLAGS } from '../src/wavefront-lighting-cache.js';

const epochs = { geometry: 'g1', materials: 'm1', lighting: 'l1', transport: 't1', sampling: 's1' };
test('lighting caches are independent, disabled by default and allocate no off-state storage', () => {
  assert.equal(lightingCacheOptions().bytes, 0);
  assert.equal(lightingCacheOptions().enabled, false);
  assert.equal(lightingCacheOptions({ diffuse: true }).flags, 1);
  assert.equal(lightingCacheOptions({ staticShadows: true }).flags, 2);
  assert.equal(lightingCacheOptions({ diffuse: true, staticShadows: true }).flags, 3);
  assert.equal(LIGHTING_CACHE_FLAGS.diffuse, 'renderer.lighting.diffuseCache.enabled');
  assert.equal(LIGHTING_CACHE_FLAGS.staticShadows, 'renderer.lighting.staticShadowCache.enabled');
});
test('admission counts both banks and tile records before allocation', () => {
  const o = lightingCacheOptions({ diffuse: true, staticShadows: true });
  assert.equal(o.bytes, 2 * o.bankBytes + 512);
  assert.ok(o.bytes <= 128 * 1024 ** 2);
  assert.equal(o.markOffset + o.tilePixels * 16, o.bankBytes / 4);
  const rejected = lightingCacheOptions({ diffuse: true, allocationCapBytes: 1024 });
  assert.equal(rejected.enabled, false);
  assert.equal(rejected.bytes, 0);
  assert.match(rejected.reason, /allocation-cap/);
  assert.equal(lightingCacheOptions({ diffuse: true }, { maxBufferSize: 16 }).enabled, false);
  assert.equal(lightingCacheOptions({ diffuse: true }, { maxStorageBuffersPerShaderStage: 10 }).enabled, true);
  assert.equal(lightingCacheOptions({ diffuse: true }, { maxStorageBuffersPerShaderStage: 9 }).enabled, false);
});
test('all numerical controls reject invalid or unsupported input', () => {
  for (const options of [
    { diffuse: 'yes' }, { staticShadows: 1 }, { diffuseEntries: 7 }, { shadowEntries: 0 },
    { cellSize: 0 }, { normalBins: 0 }, { minimumObservations: 0 },
    { maximumObservations: 2, minimumObservations: 4 }, { relativeError: -1 },
    { roughnessFloor: 2 }, { baseColourFloor: 0 }, { allocationCapBytes: NaN },
    { tilePixels: -1 }, { diagnostics: 'true' }, { diffuseEntries: 2 ** 31 },
  ]) assert.throws(() => lightingCacheOptions(options));
});
test('only a successful frame publishes a new bank; abort preserves the prior bank', () => {
  const s = createLightingCacheFrameState();
  const cold = s.begin(epochs);
  assert.equal(cold.clear, true);
  assert.equal(cold.read, 0);
  assert.equal(cold.write, 1);
  assert.throws(() => s.begin(epochs), /active/);
  s.complete(cold);
  const warm = s.begin(epochs);
  assert.equal(warm.clear, false);
  assert.equal(warm.read, 1);
  s.abort(warm);
  const retry = s.begin(epochs);
  assert.equal(retry.read, 1);
  assert.equal(retry.clear, false);
  assert.notEqual(retry.generation, warm.generation);
  s.complete(retry);
  assert.throws(() => s.complete(warm), /active/);
});
test('each scene revision invalidates both banks and failed invalidation cannot revive stale data', () => {
  for (const field of Object.keys(epochs)) {
    const s = createLightingCacheFrameState();
    s.complete(s.begin(epochs));
    const changed = { ...epochs, [field]: 'changed' };
    const f = s.begin(changed);
    assert.equal(f.clear, true);
    s.abort(f);
    const retry = s.begin(epochs);
    assert.equal(retry.clear, true);
    s.complete(retry);
  }
});
test('epochs must be explicit stable revisions, and disposal rejects future work', () => {
  const s = createLightingCacheFrameState();
  for (const e of [null, {}, { ...epochs, lighting: '' }, { ...epochs, geometry: NaN }]) assert.throws(() => s.begin(e));
  const f = s.begin(epochs);
  assert.throws(() => s.abort({ ...f }), /active/);
  s.abort(f);
  s.dispose();
  assert.throws(() => s.begin(epochs), /disposed/);
});
