import test from 'node:test';
import assert from 'node:assert/strict';
import { createLightingCacheRuntime } from '../src/wavefront-lighting-cache-runtime.js';

const source = 'fn scene_ray_visibility_blocked(testRay: RayRecord, maxDistance: f32) -> bool {return false;}\nfn resolveSurfaceRecords() {\n  let scatter = scatter_direction(ray, hit);\n}';
const epochs = { geometry: 'g', materials: 'm', lighting: 'l', transport: 't', sampling: 's' };
const usage = { STORAGE: 1, COPY_SRC: 2, COPY_DST: 4, UNIFORM: 8 };
function harness(failure) {
  const calls = [], buffers = [];
  const pass = { setPipeline: p => calls.push(['pipeline', p]), setBindGroup: (...args) => calls.push(['group', ...args]), dispatchWorkgroups: n => calls.push(['dispatch', n]), end: () => calls.push(['end']) };
  const encoder = { clearBuffer: (...args) => calls.push(['clear', ...args]), copyBufferToBuffer: (...args) => { assert.notEqual(args[0], args[2], 'WebGPU forbids same-buffer copies'); calls.push(['copy', ...args]); }, beginComputePass: d => { calls.push(['pass', d]); return pass; }, finish: () => ({ command: true }) };
  const device = {
    limits: {},
    createBuffer(d) { if (failure === 'buffer' && buffers.length === 1) throw Error('allocation failed'); const b = { ...d, destroyed: false, destroy() { this.destroyed = true; } }; buffers.push(b); return b; },
    createBindGroupLayout: d => d, createPipelineLayout: d => d, createBindGroup: d => d,
    createShaderModule: () => ({ getCompilationInfo: async () => ({ messages: failure === 'wgsl' ? [{ type: 'error', lineNum: 3, linePos: 2, message: 'bad shader' }] : [] }) }),
    createComputePipelineAsync: async d => { if (failure === 'pipeline') throw Error('pipeline failed'); return d; },
    createCommandEncoder: () => encoder,
    queue: { writeBuffer: (...args) => calls.push(['write', ...args]), submit: args => calls.push(['submit', args]) },
  };
  return { calls, buffers, encoder, create: options => createLightingCacheRuntime({ device, source, traceLayoutDescriptor: { entries: [{ binding: 0, buffer: {} }, { binding: 3, buffer: {} }] }, options, usage, shaderStage: { COMPUTE: 4 } }) };
}
test('off-state and rejected allocations create no buffers or pipelines', async () => {
  const h = harness();
  const off = await h.create(); assert.equal(off.enabled, false); off.destroy();
  const rejected = await h.create({ diffuse: true, allocationCapBytes: 1 }); assert.match(rejected.reason, /cap/);
  assert.equal(h.buffers.length, 0); assert.equal(h.calls.length, 0);
});
test('frame publication, diagnostic readback and warm reuse preserve immutable banks', async () => {
  const h = harness(), r = await h.create({ diffuse: true, staticShadows: true });
  assert.equal(r.enabled, true); assert.equal(h.buffers.reduce((n, b) => n + b.size, 0), r.memoryBytes);
  assert.deepEqual(r.createTraceGroup([{ binding: 0 }, { binding: 3 }]).entries, [{ binding: 0 }]);
  assert.ok(!r.pipelineLayout.bindGroupLayouts[0].entries.some(e => e.binding === 3));
  assert.throws(() => r.bindGroup, /active/);
  assert.equal(r.beginFrame({ epochs, diagnostics: true }).cold, true);
  assert.equal(r.flags, 3); assert.equal(r.bindGroup.entries[0].resource.buffer, h.buffers[0]);
  assert.throws(() => r.beginFrame({ epochs }), /active/);
  r.beginTile(h.encoder, 100); r.collectTile(h.encoder, {}, [0], 100);
  assert.equal(h.calls.filter(c => c[0] === 'dispatch').length, 2);
  assert.throws(() => r.beginTile(h.encoder, 20000), /capacity/);
  assert.throws(() => r.collectTile(h.encoder, {}, [], 0), /capacity/);
  r.completeFrame(); assert.equal(r.evidence.published, true);
  const stats = await r.readStatistics(async (buffer, bytes) => { assert.equal(buffer, h.buffers[1]); assert.equal(bytes, 256); const data = new Uint32Array(64); data[1] = 17; return data.buffer; });
  assert.equal(stats.shadowHits, 17);
  assert.equal(r.beginFrame({ epochs }).cold, false);
  assert.equal(r.bindGroup.entries[0].resource.buffer, h.buffers[0]);
  assert.ok(h.calls.some(c => c[0] === 'pass' && c[1].label === 'lighting-cache-bank-copy'));
  assert.ok(!h.calls.some(c => c[0] === 'copy' && c[1] === c[3]));
  r.abortFrame(); r.abortFrame();
  assert.equal(r.beginFrame({ epochs }).cold, false); r.completeFrame();
  assert.equal(r.beginFrame({ epochs, reset: true }).cold, true); r.abortFrame();
  r.destroy(); r.destroy(); assert.ok(h.buffers.every(b => b.destroyed));
  assert.throws(() => r.beginFrame({ epochs }), /disposed/);
});
test('independent shadow mode encodes no diffuse work and switching modes invalidates', async () => {
  const h = harness(), r = await h.create({ diffuse: true, staticShadows: true });
  r.beginFrame({ epochs, diffuse: false });
  const before = h.calls.length;
  r.beginTile(h.encoder, 100); r.collectTile(h.encoder, {}, [], 100);
  assert.equal(h.calls.length, before); r.completeFrame();
  assert.equal(r.beginFrame({ epochs, staticShadows: false }).cold, true); r.completeFrame();
  await assert.rejects(() => r.readStatistics(async () => new ArrayBuffer(256)), /diagnostic/);
  r.destroy();
});
test('bad epochs, flags and compilation failures cannot publish stale cache contents', async () => {
  const h = harness(), r = await h.create({ diffuse: true });
  assert.throws(() => r.beginFrame({ epochs, staticShadows: true }), /allocated/);
  assert.throws(() => r.beginFrame({ epochs, diffuse: 'yes' }), /boolean/);
  assert.throws(() => r.beginFrame({ epochs: { ...epochs, transport: '' } }), /epoch/);
  r.beginFrame({ epochs }); r.completeFrame(); r.destroy();
  for (const failure of ['wgsl', 'pipeline', 'buffer']) {
    const f = harness(failure);
    await assert.rejects(() => f.create({ diffuse: true }), /failed/);
    assert.ok(f.buffers.every(b => b.destroyed));
  }
});
