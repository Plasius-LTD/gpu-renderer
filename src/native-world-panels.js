import { nativeWorldPanelShader } from "./native-world-panel-shader.js";

const LIMIT = 16, BYTE_LIMIT = 16 * 1024 * 1024, STRIDE = 8;
const invalid = () => new TypeError("Invalid native world panels.");
const typedPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const nativeBuffer = Object.getOwnPropertyDescriptor(typedPrototype, "buffer").get;
const nativeLength = Object.getOwnPropertyDescriptor(typedPrototype, "length").get;
function checkedBytes(value, expected) {
  if (!(value instanceof Uint8Array || value instanceof Uint8ClampedArray) || !ArrayBuffer.isView(value) || !(nativeBuffer.call(value) instanceof ArrayBuffer) || nativeLength.call(value) !== expected) throw invalid();
  return value;
}
function record(value, fields, required = fields) {
  if (!value || typeof value !== "object" || ![null, Object.prototype].includes(Object.getPrototypeOf(value))) throw invalid();
  const keys = Reflect.ownKeys(value);
  if (keys.length > fields.length || keys.some(key => !fields.includes(key))) throw invalid();
  const copy = Object.create(null);
  for (const key of keys) { const d = Object.getOwnPropertyDescriptor(value, key);if (!d || !("value" in d)) throw invalid();copy[key] = d.value; }
  if (required.some(key => !Object.hasOwn(copy, key))) throw invalid();
  return copy;
}
const number = (value, min, max) => typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
function vector(value, count, min, max) {
  if (!Array.isArray(value) || value.length !== count || Reflect.ownKeys(value).length !== count + 1) throw invalid();
  return Array.from({ length: count }, (_, index) => {
    const d = Object.getOwnPropertyDescriptor(value, String(index));if (!d || !("value" in d) || !number(d.value, min, max)) throw invalid();return d.value;
  });
}

/** Internal native pass; the scene owns its device, frame basis, depth and disposal. */
export async function createNativeWorldPanels({ device, format, uniformLayout, own, release }) {
  const states = new Map();let draws = [], destroyed = false, uploadCount = 0, vertexBuffer;
  const snapshot = () => ({ active: states.size, textureBytes: [...states.values()].reduce((sum, state) => sum + state.width * state.height * 4, 0), uploads: uploadCount });
  const destroy = () => {
    if (destroyed) return;destroyed = true;draws = [];
    const textures = [...states.values()].map(state => state.texture);states.clear();
    let failed = false;
    for (const resource of [...textures, ...(vertexBuffer ? [vertexBuffer] : [])]) { try { release(resource); } catch { failed = true; } }
    if (failed) throw new Error("Native world panel disposal failed.");
  };
  try {
    const shader = device.createShaderModule({ label: "native.world-panel.shader", code: nativeWorldPanelShader });
    const compilation = await shader.getCompilationInfo?.();
    if (compilation?.messages.some(message => message.type === "error")) throw new Error();
    const textureLayout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: 2, texture: { sampleType: "float" } }, { binding: 1, visibility: 2, sampler: { type: "filtering" } }] });
    const sampler = device.createSampler({ addressModeU: "clamp-to-edge", addressModeV: "clamp-to-edge", minFilter: "linear", magFilter: "linear" });
    const create = device.createRenderPipelineAsync?.bind(device) ?? device.createRenderPipeline.bind(device);
    const pipelines = {};
    for (const depth of ["scene", "overlay"]) pipelines[depth] = await create({
      label: "native.world-panel." + depth,
      layout: device.createPipelineLayout({ bindGroupLayouts: [uniformLayout, textureLayout] }),
      vertex: { module: shader, entryPoint: "panelVertex", buffers: [{ arrayStride: STRIDE * 4, attributes: [{ shaderLocation: 0, offset: 0, format: "float32x3" }, { shaderLocation: 1, offset: 12, format: "float32x2" }, { shaderLocation: 2, offset: 20, format: "float32x2" }, { shaderLocation: 3, offset: 28, format: "float32" }] }] },
      fragment: { module: shader, entryPoint: "panelFragment", targets: [{ format, blend: { color: { srcFactor: "one", dstFactor: "one-minus-src-alpha", operation: "add" }, alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha", operation: "add" } } }] },
      primitive: { topology: "triangle-list", cullMode: "none" }, depthStencil: { format: "depth32float", depthWriteEnabled: false, depthCompare: depth === "overlay" ? "always" : "less-equal" }, multisample: { count: 4 },
    });
    vertexBuffer = own(device.createBuffer({ label: "native.world-panel.vertices", size: LIMIT * 6 * STRIDE * 4, usage: 0x28 }));
    return {
      prepare(input, camera) {
        try {
          if (destroyed) throw invalid();
          const values = input === undefined ? [] : input;
          const count = Array.isArray(values) ? values.length : NaN;
          if (!Number.isInteger(count) || count < 0 || count > LIMIT || Reflect.ownKeys(values).length !== count + 1) throw invalid();
          const eye = vector(camera.eye, 3, -1000000, 1000000), target = vector(camera.target, 3, -1000000, 1000000), fov = camera.fov ?? 54;
          if (!number(fov, 10, 120)) throw invalid();
          const forward = target.map((value, index) => value - eye[index]), length = Math.hypot(...forward);
          if (length < .001) throw invalid();
          let total = 0;const ids = new Set();
          const entries = Array.from({ length: count }, (_, index) => {
            const d = Object.getOwnPropertyDescriptor(values, String(index));if (!d || !("value" in d)) throw invalid();
            const p = record(d.value, ["id", "anchor", "size", "anchorUv", "opacity", "depth", "imageRevision", "image"], ["id", "anchor", "size", "imageRevision", "image"]);
            if (typeof p.id !== "string" || !/^[A-Za-z0-9_.-]{1,64}$/u.test(p.id) || ids.has(p.id) || !Number.isSafeInteger(p.imageRevision) || p.imageRevision < 0) throw invalid();ids.add(p.id);
            const anchor = vector(p.anchor, 3, -1000000, 1000000), size = vector(p.size, 2, .000001, 1000), anchorUv = vector(p.anchorUv === undefined ? [.5, .5] : p.anchorUv, 2, 0, 1), opacity = p.opacity === undefined ? 1 : p.opacity, depth = p.depth === undefined ? "scene" : p.depth;
            if (!number(opacity, 0, 1) || !["scene", "overlay"].includes(depth)) throw invalid();
            const image = record(p.image, ["width", "height", "data"]);
            if (![image.width, image.height].every(value => Number.isInteger(value) && value >= 1 && value <= 1024)) throw invalid();
            checkedBytes(image.data, image.width * image.height * 4);
            total += image.width * image.height * 4;if (total > BYTE_LIMIT) throw invalid();
            const previous = states.get(p.id);
            if (previous && (p.imageRevision < previous.revision || p.imageRevision === previous.revision && (image.width !== previous.width || image.height !== previous.height))) throw invalid();
            return { id: p.id, anchor, size, anchorUv, opacity, depth, revision: p.imageRevision, width: image.width, height: image.height, source: previous?.revision === p.imageRevision ? undefined : image.data, distance: anchor.reduce((sum, value, index) => sum + (value - eye[index]) * forward[index] / length, 0) };
          });
          entries.sort((a, b) => Number(a.depth === "overlay") - Number(b.depth === "overlay") || b.distance - a.distance || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
          const vertices = new Float32Array(entries.length * 6 * STRIDE);
          const captured = entries.map((p, index) => {
            const bytes = p.source ? new Uint8Array(checkedBytes(p.source, p.width * p.height * 4)) : undefined;
            if (bytes) for (let i = 0; i < bytes.length; i += 4) { const alpha = bytes[i + 3] / 255;bytes[i] = Math.round(bytes[i] * alpha);bytes[i + 1] = Math.round(bytes[i + 1] * alpha);bytes[i + 2] = Math.round(bytes[i + 2] * alpha); }
            [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]].forEach(([u, v], corner) => vertices.set([...p.anchor, (u - p.anchorUv[0]) * p.size[0], (p.anchorUv[1] - v) * p.size[1], u, v, p.opacity], (index * 6 + corner) * STRIDE));
            return { id: p.id, revision: p.revision, width: p.width, height: p.height, depth: p.depth, opacity: p.opacity, bytes };
          });
          return { entries: captured, vertices, camera: { eye, target, fov } };
        } catch { throw invalid(); }
      },
      commit(prepared) {
        const active = new Set(prepared.entries.map(entry => entry.id));
        for (const [id, state] of states) if (!active.has(id)) { states.delete(id);release(state.texture); }
        for (const p of prepared.entries) {
          let state = states.get(p.id);
          if (state && (state.width !== p.width || state.height !== p.height)) { states.delete(p.id);release(state.texture);state = undefined; }
          if (!state) {
            const texture = own(device.createTexture({ label: "native.world-panel.texture", size: [p.width, p.height], format: "rgba8unorm", usage: 0x06 }));
            state = { texture, width: p.width, height: p.height, revision: p.revision, group: device.createBindGroup({ layout: textureLayout, entries: [{ binding: 0, resource: texture.createView() }, { binding: 1, resource: sampler }] }) };states.set(p.id, state);
          }
          if (p.bytes) { device.queue.writeTexture({ texture: state.texture }, p.bytes, { bytesPerRow: p.width * 4, rowsPerImage: p.height }, { width: p.width, height: p.height, depthOrArrayLayers: 1 });p.bytes = undefined;uploadCount++;state.revision = p.revision; }
        }
        if (prepared.vertices.byteLength) device.queue.writeBuffer(vertexBuffer, 0, prepared.vertices);
        draws = prepared.entries.map(({ id, depth, opacity }) => ({ id, depth, opacity }));
      },
      draw(pass, mainGroup) {
        if (!draws.length) return;
        pass.setVertexBuffer(0, vertexBuffer);pass.setBindGroup(0, mainGroup);
        draws.forEach((entry, index) => { if (entry.opacity === 0) return;pass.setPipeline(pipelines[entry.depth]);pass.setBindGroup(1, states.get(entry.id).group);pass.draw(6, 1, index * 6); });
      },
      snapshot, destroy,
    };
  } catch { throw new Error("Native world panel initialization failed."); }
}
