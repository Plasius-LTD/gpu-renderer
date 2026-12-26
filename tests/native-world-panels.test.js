import test from "node:test";
import assert from "node:assert/strict";
import { createNativeSceneRenderer } from "../src/native-scene-renderer.js";
import { worldPanelGpu } from "../fixtures/native-world-panels/gpu-fixture.cjs";

const panel = (overrides = {}) => ({ id: "caption", anchor: [0, 0, 0], size: [2, 1], anchorUv: [.5, 1], opacity: 1, depth: "scene", imageRevision: 0, image: { width: 1, height: 1, data: new Uint8Array([200, 100, 50, 128]) }, ...overrides });
const frame = (worldPanels) => ({ vertices: new Float32Array(), camera: { eye: [0, 0, 3], target: [0, 0, 0], fov: 54 }, water: false, ...(worldPanels === undefined ? {} : { worldPanels }) });
const uploads = f => f.calls.filter(call => call[0] === "texture-upload" && call[1].descriptor.label.startsWith("native.world-panel"));

test("world panels are explicit opt-in and legacy frames keep their snapshot", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer(f);
  assert.equal(renderer.render(frame()).worldPanels, undefined);
  const before = f.calls.length;
  assert.throws(() => renderer.render(frame([panel()])), /World panels are not enabled/);
  assert.equal(f.calls.length, before);renderer.destroy();
});
test("invalid world-panel enable options fail before device creation", async () => {
  for (const worldPanels of [null, 0, "yes", {}]) {
    const f = worldPanelGpu();await assert.rejects(createNativeSceneRenderer({ ...f, worldPanels }), /world panels/i);assert.equal(f.calls.length, 0);
  }
});
test("native panel pipelines blend premultiplied alpha after scene geometry without writing depth", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });
  const snapshot = renderer.render(frame([panel()]));assert.deepEqual(snapshot.worldPanels, { active: 1, textureBytes: 4, uploads: 1 });
  const pipelines = f.calls.filter(call => call[0] === "pipeline" && call[1].label.startsWith("native.world-panel"));assert.equal(pipelines.length, 2);
  for (const [, pipeline] of pipelines) { assert.equal(pipeline.depthStencil.depthWriteEnabled, false);assert.equal(pipeline.multisample.count, 4);assert.equal(pipeline.fragment.targets[0].blend.color.srcFactor, "one");assert.equal(pipeline.fragment.targets[0].blend.color.dstFactor, "one-minus-src-alpha"); }
  assert.deepEqual(uploads(f)[0][2], [100, 50, 25, 128]);
  const used = f.calls.filter(call => call[0] === "use").map(call => call[1]);assert(used.lastIndexOf("native.world-panel.scene") > used.lastIndexOf("native.surface"));
  const vertices = f.calls.find(call => call[0] === "buffer-upload" && call[1] === "native.world-panel.vertices")[2];
  assert.deepEqual(vertices.slice(0, 8), [0, 0, 0, -1, 1, 0, 0, 1]);renderer.destroy();
});
test("world-panel revisions update textures without reconstructing the renderer and removal releases them", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true }), value = panel();
  renderer.render(frame([value]));const pipelineCount = f.calls.filter(call => call[0] === "pipeline").length;
  for (let i = 0; i < 20; i++) renderer.render(frame([{ ...value, anchor: [i, 1, 0] }]));assert.equal(uploads(f).length, 1);
  renderer.render(frame([{ ...value, imageRevision: 1 }]));assert.equal(uploads(f).length, 2);assert.equal(f.calls.filter(call => call[0] === "pipeline").length, pipelineCount);
  const old = uploads(f)[0][1];renderer.render(frame([{ ...value, imageRevision: 2, image: { width: 2, height: 1, data: new Uint8Array(8) } }]));
  assert.equal(f.calls.filter(call => call[0] === "destroy" && call[1] === old.id).length, 1);
  assert.deepEqual(renderer.render(frame()).worldPanels, { active: 0, textureBytes: 0, uploads: 3 });
  renderer.destroy();renderer.destroy();assert.equal(f.calls.filter(call => call[0] === "device-destroy").length, 1);
});
test("duplicate, stale, invalid and excessive panels fail before any GPU work", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });renderer.render(frame([panel({ imageRevision: 2 })]));
  const invalid = [null, {}, Array.from({ length: 17 }, (_, i) => panel({ id: "p" + i })), [panel(), panel()], [panel({ imageRevision: 1 })], [panel({ id: "private text!" })], [panel({ anchor: [Infinity, 0, 0] })], [panel({ size: [-1, 1] })], [panel({ anchorUv: [2, 0] })], [panel({ opacity: 2 })], [panel({ depth: "screen" })], [panel({ imageRevision: 2.5 })], [panel({ image: { width: 0, height: 1, data: new Uint8Array() } })], [panel({ image: { width: 1, height: 1, data: new Uint8Array(3) } })], [panel({ image: { width: 1, height: 1, data: new Uint8Array(new SharedArrayBuffer(4)) } })]];
  for (const worldPanels of invalid) { const before = f.calls.length;assert.throws(() => renderer.render(frame(worldPanels)), /Invalid native world panels/);assert.equal(f.calls.length, before); }
  assert.equal(renderer.render(frame([panel({ imageRevision: 3 })])).worldPanels.active, 1);renderer.destroy();
});
test("the complete panel input and changed bytes are captured before the first GPU write", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true }), value = panel(), original = f.device.queue.writeBuffer;
  f.device.queue.writeBuffer = (...args) => { value.image.data.fill(0);value.anchor[0] = 900;original(...args); };
  renderer.render(frame([value]));assert.deepEqual(uploads(f)[0][2], [100, 50, 25, 128]);
  const vertices = f.calls.find(call => call[0] === "buffer-upload" && call[1] === "native.world-panel.vertices")[2];assert.equal(vertices[0], 0);renderer.destroy();
});
test("pending GPU completion rejects competing updates and abort destroys world textures", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true }), abort = new AbortController();
  let complete;f.device.queue.onSubmittedWorkDone = () => new Promise(resolve => { complete = resolve; });
  const pending = renderer.renderAsync(frame([panel()]), { signal: abort.signal });const rejected = assert.rejects(pending, /aborted/i), before = f.calls.length;
  assert.throws(() => renderer.render(frame([panel({ imageRevision: 1 })])), /busy/i);assert.equal(f.calls.length, before);
  abort.abort();await rejected;assert.equal(renderer.getSnapshot().worldPanels.active, 0);complete();renderer.destroy();
});
test("GPU upload failure is contained and releases every owned panel resource", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true }), original = f.device.queue.writeTexture;
  f.device.queue.writeTexture = (destination, bytes, ...rest) => { if (destination.texture.descriptor.label.startsWith("native.world-panel")) throw Error("private fixture producer");return original(destination, bytes, ...rest); };
  assert.throws(() => renderer.render(frame([panel()])), error => /Native world panel rendering failed/.test(error.message) && !error.message.includes("private fixture"));
  assert.equal(renderer.getSnapshot().available, false);assert.equal(renderer.getSnapshot().worldPanels.active, 0);assert.equal(f.calls.filter(call => call[0] === "device-destroy").length, 1);renderer.destroy();
});
test("panel dimensions cannot underflow the actual float32 world geometry", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });
  const before = f.calls.length;assert.throws(() => renderer.render(frame([panel({ size: [Number.MIN_VALUE, 1] })])), /Invalid native world panels/);assert.equal(f.calls.length, before);renderer.destroy();
});
test("non-power-of-two speech canvases retain their exact aspect and byte budget", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });
  const image = { width: 3, height: 5, data: new Uint8ClampedArray(60) };
  assert.deepEqual(renderer.render(frame([panel({ image })])).worldPanels, { active: 1, textureBytes: 60, uploads: 1 });renderer.destroy();
});
test("scene panels sort back-to-front and explicit world overlays draw afterward", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });
  const image = red => ({ width: 1, height: 1, data: new Uint8Array([red, 0, 0, 255]) });
  renderer.render(frame([panel({ id: 'near', image: image(200) }), panel({ id: 'overlay', anchor: [0, 0, -20], depth: 'overlay', image: image(90) }), panel({ id: 'far', anchor: [0, 0, -5], image: image(20) })]));
  const bound = f.calls.filter(call => call[0] === 'bind' && call[1] === 1 && call[2].entries[0].resource.texture?.descriptor.label === 'native.world-panel.texture');
  assert.deepEqual(bound.map(call => call[2].entries[0].resource.texture.bytes[0]), [20, 200, 90]);
  const overlay = f.calls.find(call => call[0] === 'pipeline' && call[1].label === 'native.world-panel.overlay')[1];assert.equal(overlay.depthStencil.depthCompare, 'always');renderer.destroy();
});
test("panel metadata and sparse/accessor arrays cannot invoke producers or bypass capture", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });let reads = 0;
  const accessor = Object.defineProperty(panel(), 'opacity', { get() { reads++;throw Error('private getter'); } });
  const vector = [0, 0, 0];Object.defineProperty(vector, '0', { get() { reads++;throw Error('private getter'); } });
  for (const values of [[accessor], [panel({ anchor: vector })], new Array(1), [panel({ anchor: new Array(3) })], [panel({ extra: true })], [panel({ image: { ...panel().image, extra: true } })]]) {
    const before = f.calls.length;assert.throws(() => renderer.render(frame(values)), /Invalid native world panels/);assert.equal(f.calls.length, before);
  }
  assert.equal(reads, 0);renderer.destroy();
});
test("active decoded bytes are capped before texture allocation and exact maximum remains supported", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });
  const image = { width: 1024, height: 1024, data: new Uint8Array(4 * 1024 * 1024) };
  const before = f.calls.length;assert.throws(() => renderer.render(frame(Array.from({ length: 5 }, (_, i) => panel({ id: 'p' + i, image })))), /Invalid native world panels/);assert.equal(f.calls.length, before);
  // Record byte counts only for the bounded stress fixture, avoiding huge mock logs.
  f.device.queue.writeTexture = (destination, bytes) => { f.calls.push(['bounded-upload', bytes.byteLength]); };
  assert.equal(renderer.render(frame(Array.from({ length: 4 }, (_, i) => panel({ id: 'p' + i, image })))).worldPanels.textureBytes, 16 * 1024 * 1024);renderer.destroy();
});
test("detached image bytes and unchanged-revision dimension changes are rejected", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true }), data = new Uint8Array(4);structuredClone(data, { transfer: [data.buffer] });
  assert.throws(() => renderer.render(frame([panel({ image: { width: 1, height: 1, data } })])), /Invalid native world panels/);
  renderer.render(frame([panel()]));const before = f.calls.length;
  assert.throws(() => renderer.render(frame([panel({ image: { width: 2, height: 1, data: new Uint8Array(8) } })])), /Invalid native world panels/);assert.equal(f.calls.length, before);renderer.destroy();
});
test("zero-opacity panels do not draw and device loss clears their owned resources", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });
  renderer.render(frame([panel({ opacity: 0 })]));assert.equal(f.calls.filter(call => call[0] === 'use' && call[1].startsWith('native.world-panel')).length, 0);
  f.lose();await Promise.resolve();assert.equal(renderer.getSnapshot().available, false);assert.equal(renderer.getSnapshot().worldPanels.active, 0);renderer.destroy();
});
test("native panel initialization failure never exposes a shader producer exception", async () => {
  const f = worldPanelGpu(), create = f.device.createShaderModule;
  f.device.createShaderModule = descriptor => descriptor.label === 'native.world-panel.shader' ? { getCompilationInfo: async () => ({ messages: [{ type: 'error', message: 'private fixture' }] }) } : create(descriptor);
  await assert.rejects(createNativeSceneRenderer({ ...f, worldPanels: true }), error => error.message === 'Native world panel initialization failed.');assert.equal(f.calls.filter(call => call[0] === 'device-destroy').length, 1);
});
test("byte metadata cannot conceal shared storage or execute an accessor", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });let reads = 0;
  const shared = new Uint8Array(new SharedArrayBuffer(4));Object.defineProperty(shared, 'buffer', { get() { reads++;return new ArrayBuffer(4); } });
  const before = f.calls.length;assert.throws(() => renderer.render(frame([panel({ image: { width: 1, height: 1, data: shared } })])), /Invalid native world panels/);assert.equal(f.calls.length, before);assert.equal(reads, 0);renderer.destroy();
});
test("a later projection cannot shrink an earlier image before its copy", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });
  const buffer = new ArrayBuffer(4, { maxByteLength: 8 }), data = new Uint8Array(buffer), anchor = new Proxy([0, 0, 0], { getOwnPropertyDescriptor(target, key) { if (key === '0') buffer.resize(0);return Reflect.getOwnPropertyDescriptor(target, key); } });
  const before = f.calls.length;assert.throws(() => renderer.render(frame([panel({ id: 'first', image: { width: 1, height: 1, data } }), panel({ id: 'second', anchor })])), /Invalid native world panels/);assert.equal(f.calls.length, before);renderer.destroy();
});
test("explicit null panel options are invalid rather than becoming defaults", async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });
  for (const field of ['opacity', 'depth', 'anchorUv']) { const before = f.calls.length;assert.throws(() => renderer.render(frame([panel({ [field]: null })])), /Invalid native world panels/);assert.equal(f.calls.length, before); }renderer.destroy();
});

test('captures the panel array count once before allocating its frame projection', async () => {
  const f = worldPanelGpu(), renderer = await createNativeSceneRenderer({ ...f, worldPanels: true });let reads = 0;
  const input = new Proxy([panel()], { get(target, key, receiver) { if (key === 'length') { reads++;return 1; }return Reflect.get(target, key, receiver); } });
  try { assert.equal(renderer.render(frame(input)).worldPanels.active, 1);assert.equal(reads, 1); }
  finally { renderer.destroy(); }
});
