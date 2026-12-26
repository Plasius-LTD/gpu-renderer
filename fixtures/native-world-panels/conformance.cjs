const test = require('node:test');
const assert = require('node:assert/strict');
const { worldPanelGpu } = require('./gpu-fixture.cjs');
module.exports = function qualify(api, format) {
  const panel = extra => ({ id: 'weather-caption', anchor: [0, 1, 0], size: [2, 1], imageRevision: 0, image: { width: 1, height: 1, data: new Uint8ClampedArray([200, 100, 50, 128]) }, ...extra });
  const frame = worldPanels => ({ vertices: new Float32Array(), camera: { eye: [0, 0, 4], target: [0, 0, 0] }, water: false, worldPanels });
  test(format + ' actual native world-panel constructor and premultiplied upload', async () => {
    const f = worldPanelGpu(), renderer = await api.createNativeSceneRenderer({ ...f, worldPanels: true });
    try {
      assert.deepEqual(renderer.render(frame([panel()])).worldPanels, { active: 1, textureBytes: 4, uploads: 1 });
      const upload = f.calls.find(call => call[0] === 'texture-upload' && call[1].descriptor.label === 'native.world-panel.texture');assert.deepEqual(upload[2], [100, 50, 25, 128]);
    } finally { renderer.destroy(); }
  });
  test(format + ' image revisions and removal remain bounded', async () => {
    const f = worldPanelGpu(), renderer = await api.createNativeSceneRenderer({ ...f, worldPanels: true });
    try {
      renderer.render(frame([panel()]));renderer.render(frame([panel()]));assert.equal(renderer.getSnapshot().worldPanels.uploads, 1);
      renderer.render(frame([panel({ imageRevision: 2 })]));const before = f.calls.length;
      assert.throws(() => renderer.render(frame([panel({ imageRevision: 1 })])), /Invalid native world panels/);assert.equal(f.calls.length, before);
      assert.deepEqual(renderer.render(frame([])).worldPanels, { active: 0, textureBytes: 0, uploads: 2 });
    } finally { renderer.destroy(); }
  });
  test(format + ' cancellation cannot retain a stale world surface', async () => {
    const f = worldPanelGpu(), renderer = await api.createNativeSceneRenderer({ ...f, worldPanels: true }), abort = new AbortController();
    let complete;f.device.queue.onSubmittedWorkDone = () => new Promise(resolve => { complete = resolve; });
    const pending = renderer.renderAsync(frame([panel()]), { signal: abort.signal });const rejection = assert.rejects(pending, /aborted/i);abort.abort('private fixture');await rejection;complete();
    assert.equal(renderer.getSnapshot().available, false);assert.equal(renderer.getSnapshot().worldPanels.active, 0);renderer.destroy();
  });
  test(format + ' established root APIs and legacy native snapshots remain available', async () => {
    for (const key of ['createGpuRenderer', 'createNativeSceneRenderer', 'createWavefrontPathTracingComputeRenderer']) assert.equal(typeof api[key], 'function');
    assert(Array.isArray(api.createDefaultWavefrontSceneObjects()));api.validateNativeSurfaceMaterials([]);
    const f = worldPanelGpu(), renderer = await api.createNativeSceneRenderer(f);try { assert.equal(renderer.render(frame(undefined)).worldPanels, undefined); } finally { renderer.destroy(); }
  });
  test(format + ' captures native panel snapshot cardinality once', async () => {
    const f = worldPanelGpu(), renderer = await api.createNativeSceneRenderer({ ...f, worldPanels: true });let reads = 0;
    const values = new Proxy([panel()], { get(target, key, receiver) { if (key === 'length') { reads++;return 1; }return Reflect.get(target, key, receiver); } });
    try { assert.equal(renderer.render(frame(values)).worldPanels.active, 1);assert.equal(reads, 1); } finally { renderer.destroy(); }
  });

};
