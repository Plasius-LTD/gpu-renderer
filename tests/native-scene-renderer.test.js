import test from "node:test";
import assert from "node:assert/strict";
import { createNativeSceneRenderer, createStreamingSceneRenderer } from "../src/index.js";

function gpuFixture() {
  const calls = [];
  let loseDevice;
  const resource = (kind, descriptor) => ({
    kind,
    descriptor,
    destroy() {
      calls.push(["destroy", kind]);
    },
    createView() {
      return { kind: `${kind}-view` };
    },
  });
  const device = {
    limits: { maxTextureDimension2D: 8192 },
    lost: new Promise((resolve) => {
      loseDevice = resolve;
    }),
    queue: {
      writeTexture(destination, bytes) {
        calls.push([
          "upload-texture",
          destination.texture.descriptor.label,
          bytes.length,
        ]);
      },
      writeBuffer(...args) {
        calls.push([
          "write",
          args[0].descriptor.label,
          args[2].length,
          [...args[2]],
        ]);
      },
      submit() {
        calls.push(["submit"]);
      },
      onSubmittedWorkDone: () => Promise.resolve(),
    },
    createBuffer: (d) => resource("buffer", d),
    createTexture: (d) => {
      calls.push(["texture", d]);
      return resource("texture", d);
    },
    createShaderModule: (d) => ({
      ...d,
      getCompilationInfo: async () => ({ messages: [] }),
    }),
    createSampler: (d) => ({ ...d }),
    createBindGroupLayout: (d) => d,
    createPipelineLayout: (d) => d,
    createBindGroup: (d) => d,
    createRenderPipeline: (d) => {
      calls.push(["pipeline", d]);
      return d;
    },
    createCommandEncoder: () => ({
      beginRenderPass(d) {
        calls.push(["pass", d]);
        return {
          setPipeline(p) {
            calls.push(["use", p.label]);
          },
          setBindGroup(index, group) {
            calls.push(["bind", index, group]);
          },
          setVertexBuffer() {},
          setIndexBuffer(buffer, format) { calls.push(["index", d.label, buffer.descriptor.label, format]); },
          drawIndexed(n, instances, first) { calls.push(["draw-indexed", d.label, n, instances, first]); },
          draw(n, instances, first) {
            calls.push(["draw", n, instances, first]);
          },
          end() {},
        };
      },
      finish: () => ({}),
    }),
    destroy() {
      calls.push(["device-destroy"]);
    },
  };
  const context = {
    configure() {},
    unconfigure() {
      calls.push(["unconfigure"]);
    },
    getCurrentTexture: () => resource("canvas", {}),
  };
  const canvas = { width: 960, height: 540, getContext: () => context };
  const navigator = {
    gpu: {
      requestAdapter: async () => ({ requestDevice: async () => device }),
      getPreferredCanvasFormat: () => "bgra8unorm",
    },
  };
  return {
    calls,
    canvas,
    navigator,
    device,
    loseDevice: () => loseDevice({ reason: "unknown" }),
  };
}

const vertices = new Float32Array([
  -1, 0, 0, 0, 0, 1, 0.5, 0.2, 0.1, 0.6, 0, 0, 1, 0, 0, 0, 0, 1, 0.5, 0.2, 0.1,
  0.6, 0, 0, 0, 2, 0, 0, 0, 1, 0.5, 0.2, 0.1, 0.6, 0, 0,
]);
const frame = () => ({
  vertices,
  camera: { eye: [0, 3, 8], target: [0, 1, 0], fov: 54 },
  time: 1,
});

test("async native frames await completion and reject competing submissions before writes", async () => {
  const f = gpuFixture();
  let complete;
  f.device.queue.onSubmittedWorkDone = () =>
    new Promise((resolve) => {
      complete = resolve;
    });
  const renderer = await createNativeSceneRenderer(f);
  let resolved = false;
  const pending = renderer.renderAsync(frame()).then((result) => {
    resolved = true;
    return result;
  });
  const writes = f.calls.filter((c) => c[0] === "write").length;
  await Promise.resolve();
  assert.equal(resolved, false);
  assert.equal(renderer.getSnapshot().submittedFrames, 1);
  await assert.rejects(renderer.renderAsync(frame()), /busy/i);
  assert.throws(() => renderer.render(frame()), /busy/i);
  assert.equal(f.calls.filter((c) => c[0] === "write").length, writes);
  assert.equal(f.calls.filter((c) => c[0] === "submit").length, 1);
  complete();
  assert.equal((await pending).submittedFrames, 1);
  f.device.queue.onSubmittedWorkDone = async () => {};
  assert.equal((await renderer.renderAsync(frame())).submittedFrames, 2);
  renderer.render(frame());
  assert.equal(renderer.getSnapshot().submittedFrames, 3);
  renderer.destroy();
});

test("invalid async inputs and already-aborted work leave a reusable renderer", async () => {
  const f = gpuFixture(),
    renderer = await createNativeSceneRenderer(f);
  for (const timeoutMs of [0, -1, 1.5, 60001, NaN, Infinity, "10"]) {
    await assert.rejects(
      renderer.renderAsync(frame(), { timeoutMs }),
      /timeout/i,
    );
  }
  for (const signal of [null, {}, { aborted: false }]) {
    await assert.rejects(renderer.renderAsync(frame(), { signal }), /signal/i);
  }
  const abort = new AbortController();
  abort.abort("private host reason");
  await assert.rejects(
    renderer.renderAsync(frame(), { signal: abort.signal }),
    (error) => {
      assert.match(error.message, /aborted/i);
      assert.ok(!error.message.includes("private host reason"));
      return true;
    },
  );
  await assert.rejects(
    renderer.renderAsync({ ...frame(), vertices: new Float32Array([NaN]) }),
    /vertices/i,
  );
  assert.equal(f.calls.filter((c) => c[0] === "submit").length, 0);
  assert.equal(renderer.getSnapshot().available, true);
  assert.equal(
    (await renderer.renderAsync(frame(), { timeoutMs: 60000 })).submittedFrames,
    1,
  );
  renderer.destroy();
});

test("completion support is required before async submission without breaking sync callers", async () => {
  const f = gpuFixture();
  delete f.device.queue.onSubmittedWorkDone;
  const renderer = await createNativeSceneRenderer(f);
  await assert.rejects(renderer.renderAsync(frame()), /completion/i);
  assert.equal(f.calls.filter((c) => c[0] === "submit").length, 0);
  renderer.render(frame());
  assert.equal(renderer.getSnapshot().submittedFrames, 1);
  renderer.destroy();
});

test("aborting submitted native work releases resources and removes the abort listener", async (t) => {
  const f = gpuFixture(),
    abort = new AbortController();
  let complete;
  f.device.queue.onSubmittedWorkDone = () =>
    new Promise((resolve) => {
      complete = resolve;
    });
  const remove = t.mock.method(abort.signal, "removeEventListener");
  const renderer = await createNativeSceneRenderer(f);
  const pending = renderer.renderAsync(frame(), { signal: abort.signal });
  const rejected = assert.rejects(pending, /aborted/i);
  abort.abort();
  await rejected;
  assert.equal(renderer.getSnapshot().available, false);
  assert.equal(
    remove.mock.calls.filter((c) => c.arguments[0] === "abort").length,
    1,
  );
  assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
  complete();
  await Promise.resolve();
  renderer.destroy();
  assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
  await assert.rejects(renderer.renderAsync(frame()), /destroyed/i);
});

test("native frame deadlines terminate stalled GPU work", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const f = gpuFixture();
  f.device.queue.onSubmittedWorkDone = () => new Promise(() => {});
  const renderer = await createNativeSceneRenderer(f);
  const rejected = assert.rejects(
    renderer.renderAsync(frame(), { timeoutMs: 10 }),
    /timed out/i,
  );
  t.mock.timers.tick(10);
  await rejected;
  assert.equal(renderer.getSnapshot().available, false);
  assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
});

test("successful completion removes its deadline and abort listener", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const f = gpuFixture(),
    abort = new AbortController();
  const remove = t.mock.method(abort.signal, "removeEventListener");
  const renderer = await createNativeSceneRenderer(f);
  await renderer.renderAsync(frame(), { signal: abort.signal });
  assert.equal(
    remove.mock.calls.filter((c) => c.arguments[0] === "abort").length,
    1,
  );
  t.mock.timers.tick(60001);
  abort.abort();
  assert.equal(renderer.getSnapshot().available, true);
  renderer.destroy();
});

test("queue failures reject native completion and release the device", async () => {
  for (const synchronous of [false, true]) {
    const f = gpuFixture();
    f.device.queue.onSubmittedWorkDone = () => {
      if (synchronous) throw new Error("private driver error");
      return Promise.reject(new Error("private driver error"));
    };
    const renderer = await createNativeSceneRenderer(f);
    await assert.rejects(renderer.renderAsync(frame()), (error) => {
      assert.match(error.message, /completion failed/i);
      assert.ok(!error.message.includes("private driver error"));
      return true;
    });
    assert.equal(renderer.getSnapshot().available, false);
    assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
  }
});

test("device loss and explicit teardown settle pending work before late completion", async () => {
  for (const lose of [false, true]) {
    const f = gpuFixture();
    let complete;
    f.device.queue.onSubmittedWorkDone = () =>
      new Promise((resolve) => {
        complete = resolve;
      });
    const renderer = await createNativeSceneRenderer(f);
    const rejected = assert.rejects(
      renderer.renderAsync(frame()),
      lose ? /device.*lost/i : /destroyed/i,
    );
    if (lose) f.loseDevice();
    else renderer.destroy();
    await rejected;
    assert.equal(renderer.getSnapshot().available, false);
    assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
    complete();
    await Promise.resolve();
    renderer.destroy();
    assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
  }
});

test("partial GPU submission failures terminate the renderer without leaking driver details", async () => {
  for (const operation of ["writeBuffer", "submit"]) {
    const f = gpuFixture();
    const renderer = await createNativeSceneRenderer(f);
    f.device.queue[operation] = () => {
      throw new Error("private driver failure");
    };
    await assert.rejects(renderer.renderAsync(frame()), (error) => {
      assert.match(error.message, /submission failed/i);
      assert.ok(!error.message.includes("private driver failure"));
      return true;
    });
    assert.equal(renderer.getSnapshot().available, false);
    assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
    assert.equal(
      f.calls.filter((c) => c[0] === "texture").length,
      f.calls.filter((c) => c[0] === "destroy" && c[1] === "texture").length,
    );
  }
});

test("teardown attempts all resources even when context cleanup fails", async () => {
  const f = gpuFixture();
  f.canvas.getContext().unconfigure = () => {
    throw new Error("cleanup failure");
  };
  const renderer = await createNativeSceneRenderer(f);
  renderer.render(frame());
  assert.throws(() => renderer.destroy(), /cleanup failure/);
  assert.equal(renderer.getSnapshot().available, false);
  assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
  assert.equal(
    f.calls.filter((c) => c[0] === "texture").length,
    f.calls.filter((c) => c[0] === "destroy" && c[1] === "texture").length,
  );
  renderer.destroy();
});

test("a terminal async wait still rejects when resource cleanup throws", async () => {
  const f = gpuFixture();
  f.canvas.getContext().unconfigure = () => {
    throw new Error("cleanup failure");
  };
  f.device.queue.onSubmittedWorkDone = () => {
    throw new Error("queue failure");
  };
  const renderer = await createNativeSceneRenderer(f);
  await assert.rejects(renderer.renderAsync(frame()), /completion failed/i);
  assert.equal(renderer.getSnapshot().available, false);
  assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
});

test("a missing completion promise terminates submitted work", async () => {
  const f = gpuFixture();
  f.device.queue.onSubmittedWorkDone = () => undefined;
  const renderer = await createNativeSceneRenderer(f);
  await assert.rejects(renderer.renderAsync(frame()), /completion failed/i);
  assert.equal(renderer.getSnapshot().available, false);
});

test("the default deadline bounds the wait and consumes a late queue rejection", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const f = gpuFixture();
  let rejectCompletion;
  f.device.queue.onSubmittedWorkDone = () =>
    new Promise((_, reject) => {
      rejectCompletion = reject;
    });
  const renderer = await createNativeSceneRenderer(f);
  const rejected = assert.rejects(renderer.renderAsync(frame()), /timed out/i);
  t.mock.timers.tick(4999);
  assert.equal(renderer.getSnapshot().available, true);
  t.mock.timers.tick(1);
  await rejected;
  rejectCompletion(new Error("late driver failure"));
  await Promise.resolve();
  assert.equal(renderer.getSnapshot().available, false);
  assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
});

test("an abort during submission is observed before waiting for completion", async () => {
  const f = gpuFixture(),
    controller = new AbortController();
  const renderer = await createNativeSceneRenderer(f);
  f.device.queue.submit = () => controller.abort();
  await assert.rejects(
    renderer.renderAsync(frame(), { signal: controller.signal }),
    /aborted/i,
  );
  assert.equal(renderer.getSnapshot().available, false);
  assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
});

test("unavailable callbacks cannot prevent device-loss cleanup", async () => {
  for (const synchronous of [false, true]) {
    const f = gpuFixture();
    let complete;
    f.device.queue.onSubmittedWorkDone = () =>
      new Promise((resolve) => {
        complete = resolve;
      });
    const renderer = await createNativeSceneRenderer({
      ...f,
      onUnavailable() {
        if (synchronous) throw new Error("host callback failure");
        return Promise.reject(new Error("host callback failure"));
      },
    });
    const rejected = assert.rejects(
      renderer.renderAsync(frame()),
      /device.*lost/i,
    );
    f.loseDevice();
    await rejected;
    complete();
    await Promise.resolve();
    assert.equal(renderer.getSnapshot().available, false);
    assert.equal(f.calls.filter((c) => c[0] === "device-destroy").length, 1);
  }
});

test("native scene submits actual geometry, shadows, reflection and water with antialiasing", async () => {
  const f = gpuFixture();
  const renderer = await createNativeSceneRenderer(f);
  assert.equal(renderer.getSnapshot().submittedFrames, 0);
  renderer.render(frame());
  assert.equal(f.calls.filter((c) => c[0] === "submit").length, 1);
  assert.equal(f.calls.filter((c) => c[0] === "pass").length, 3);
  for (const name of ["shadow", "surface", "sky", "water"]) {
    assert.ok(
      f.calls.some((c) => c[0] === "use" && c[1].includes(name)),
      name,
    );
  }
  assert.ok(
    f.calls.some((c) => c[0] === "pipeline" && c[1].multisample?.count === 4),
  );
  assert.equal(renderer.getSnapshot().vertexCount, 3);
  assert.equal(renderer.getSnapshot().submittedFrames, 1);
  assert.equal(renderer.getSnapshot().backend, "webgpu-raster");
  renderer.destroy();
  assert.throws(() => renderer.render(frame()), /destroyed/i);
});

test("native scene reuses targets until resize and releases every allocation", async () => {
  const f = gpuFixture();
  const renderer = await createNativeSceneRenderer(f);
  renderer.render(frame());
  const count = f.calls.filter((c) => c[0] === "texture").length;
  renderer.render(frame());
  assert.equal(f.calls.filter((c) => c[0] === "texture").length, count);
  f.canvas.width = 640;
  renderer.render(frame());
  assert.ok(f.calls.some((c) => c[0] === "destroy" && c[1] === "texture"));
  renderer.destroy();
  const destroyed = f.calls.filter((c) => c[0] === "destroy").length;
  renderer.destroy();
  assert.equal(f.calls.filter((c) => c[0] === "destroy").length, destroyed);
  assert.equal(
    f.calls.filter((c) => c[0] === "texture").length,
    f.calls.filter((c) => c[0] === "destroy" && c[1] === "texture").length,
  );
});

test("invalid input is rejected before GPU submission", async () => {
  const f = gpuFixture();
  const renderer = await createNativeSceneRenderer({ ...f, maxVertices: 6 });
  for (const value of [
    new Float32Array(1),
    new Float32Array(108),
    new Float32Array([NaN, ...vertices.slice(1)]),
  ]) {
    assert.throws(
      () => renderer.render({ ...frame(), vertices: value }),
      /vertices/i,
    );
  }
  assert.throws(
    () =>
      renderer.render({
        ...frame(),
        camera: { eye: [0, 0, 0], target: [0, 0, 0] },
      }),
    /camera/i,
  );
  assert.throws(() => renderer.render({ ...frame(), time: Infinity }), /time/i);
  assert.equal(f.calls.filter((c) => c[0] === "submit").length, 0);
  renderer.destroy();
});

test("device loss stops submission and exposes an unavailable status", async () => {
  const f = gpuFixture();
  const renderer = await createNativeSceneRenderer(f);
  f.loseDevice();
  await Promise.resolve();
  assert.equal(renderer.getSnapshot().available, false);
  assert.throws(() => renderer.render(frame()), /device.*lost/i);
  renderer.destroy();
});

test("pipeline validation failure releases allocations and rejects readiness", async () => {
  const f = gpuFixture();
  f.device.createRenderPipelineAsync = async () => {
    throw new Error("pipeline rejected");
  };
  await assert.rejects(createNativeSceneRenderer(f), /pipeline rejected/);
  assert.ok(f.calls.some((c) => c[0] === "destroy"));
  assert.ok(f.calls.some((c) => c[0] === "unconfigure"));
});

test("shader validation failure and invalid budgets fail closed", async () => {
  const f = gpuFixture();
  f.device.createShaderModule = () => ({
    getCompilationInfo: async () => ({
      messages: [{ type: "error", lineNum: 1, message: "invalid" }],
    }),
  });
  await assert.rejects(
    createNativeSceneRenderer(f),
    /shader compilation failed/,
  );
  await assert.rejects(
    createNativeSceneRenderer({ ...f, maxVertices: Infinity }),
    /maxVertices/,
  );
});

test("surface-only and empty scenes remain bounded at large display sizes", async () => {
  const f = gpuFixture();
  f.canvas.width = 8000;
  f.canvas.height = 8000;
  const renderer = await createNativeSceneRenderer(f);
  renderer.render({
    ...frame(),
    vertices: new Float32Array(),
    water: false,
    wakes: [[1, 2, 3]],
  });
  const snapshot = renderer.getSnapshot();
  assert.ok(snapshot.width * snapshot.height <= 1920 * 1080);
  assert.equal(snapshot.width, snapshot.height);
  assert.ok(!f.calls.some((c) => c[0] === "use" && c[1] === "native.water"));
  renderer.render({
    ...frame(),
    camera: { eye: [0, 3, 0], target: [0, 0, 0] },
  });
  assert.throws(
    () => renderer.render({ ...frame(), wakes: [[NaN, 0, 0]] }),
    /wakes/,
  );
  assert.throws(
    () => renderer.render({ ...frame(), waterLevel: NaN }),
    /waterLevel/,
  );
  renderer.destroy();
});

const solidMap = {
  width: 1,
  height: 1,
  data: new Uint8Array([180, 100, 50, 255]),
};
test("textured geometry binds authored materials and UVs in both colour passes", async () => {
  const f = gpuFixture();
  const renderer = await createNativeSceneRenderer({
    ...f,
    materials: [{ baseColor: solidMap }],
  });
  const uploads = f.calls.filter((c) => c[0] === "upload-texture").length;
  const textured = {
    ...frame(),
    texcoords: new Float32Array([0, 0, 1, 0, 0, 1]),
    surfaces: [{ firstVertex: 0, vertexCount: 3, materialIndex: 0 }],
  };
  renderer.render(textured);
  assert.equal(f.calls.filter((c) => c[0] === "draw" && c[3] === 0).length, 2);
  assert.ok(
    f.calls.some(
      (c) => c[0] === "write" && c[1] === "native.surface-uvs" && c[2] === 6,
    ),
  );
  renderer.render(textured);
  assert.equal(
    f.calls.filter((c) => c[0] === "upload-texture").length,
    uploads,
  );
  renderer.destroy();
});
test("missing UVs and invalid material ranges reject before frame submission", async () => {
  const f = gpuFixture();
  const renderer = await createNativeSceneRenderer({ ...f, materials: [{}] });
  const uv = new Float32Array(6),
    range = { firstVertex: 0, vertexCount: 3, materialIndex: 0 };
  for (const properties of [
    { texcoords: new Float32Array([NaN, 0, 0, 0, 0, 0]) },
    { texcoords: new Float32Array(4) },
    { surfaces: [range] },
    { texcoords: uv, surfaces: {} },
    { texcoords: uv, surfaces: [{ ...range, firstVertex: 3 }] },
    { texcoords: uv, surfaces: [{ ...range, materialIndex: 1 }] },
    { texcoords: uv, surfaces: [{ ...range, vertexCount: 2 }] },
    { texcoords: uv, surfaces: [] },
    { texcoords: uv, surfaces: new Array(257).fill(range) },
    { texcoords: uv, surfaces: [null] },
  ])
    assert.throws(
      () => renderer.render({ ...frame(), ...properties }),
      /surface|texcoords/i,
    );
  assert.equal(f.calls.filter((c) => c[0] === "submit").length, 0);
  renderer.destroy();
});
test("a material upload failure releases textures and the rendering context", async () => {
  const f = gpuFixture();
  f.device.queue.writeTexture = () => {
    throw new Error("upload failed");
  };
  await assert.rejects(createNativeSceneRenderer(f), /upload failed/);
  assert.equal(
    f.calls.filter((c) => c[0] === "texture").length,
    f.calls.filter((c) => c[0] === "destroy" && c[1] === "texture").length,
  );
  assert.ok(f.calls.some((c) => c[0] === "unconfigure"));
});

test("caller material-list mutation cannot change the uploaded material range", async () => {
  const f = gpuFixture(),
    materials = [{}];
  const renderer = await createNativeSceneRenderer({ ...f, materials });
  materials.push({});
  assert.throws(
    () =>
      renderer.render({
        ...frame(),
        texcoords: new Float32Array(6),
        surfaces: [{ firstVertex: 0, vertexCount: 3, materialIndex: 1 }],
      }),
    /valid material/,
  );
  renderer.destroy();
});

test("native materials upload independent clearcoat strength and roughness", async () => {
  const f = gpuFixture();
  const renderer = await createNativeSceneRenderer({
    ...f,
    materials: [{ clearcoat: 0.5, clearcoatRoughness: 0.25 }],
  });
  const parameters = f.calls.filter(
    (c) => c[0] === "write" && c[1] === "native.material-parameters",
  );
  assert.deepEqual(parameters[0][3], [0, 0, 0, 0]);
  assert.deepEqual(parameters[1][3], [0, 0, 0.5, 0.25]);
  renderer.destroy();
});

test("coating maps are bound in main and reflected draws and released on teardown", async () => {
  const f = gpuFixture();
  const renderer = await createNativeSceneRenderer({
    ...f,
    materials: [
      {
        clearcoat: 1,
        clearcoatRoughness: 1,
        clearcoatMap: {
          width: 1,
          height: 1,
          data: new Uint8Array([0, 128, 255, 255]),
        },
      },
    ],
  });
  renderer.render({
    ...frame(),
    water: true,
    texcoords: new Float32Array(6),
    surfaces: [{ firstVertex: 0, vertexCount: 3, materialIndex: 0 }],
  });
  const bindings = f.calls.filter((c) => c[0] === "bind" && c[1] === 2);
  assert.equal(bindings.length, 3);
  assert.equal(bindings[0][2], bindings[2][2]);
  assert.ok(bindings[0][2].entries.find((e) => e.binding === 5)?.resource);
  assert.ok(
    f.calls.some(
      (c) =>
        c[0] === "upload-texture" && c[1] === "native.material.1.clearcoatMap",
    ),
  );
  renderer.destroy();
  assert.equal(
    f.calls.filter((c) => c[0] === "texture").length,
    f.calls.filter((c) => c[0] === "destroy" && c[1] === "texture").length,
  );
});

function alphaGeometry(){
 const triangle=(z)=>{const copy=new Float32Array(vertices);for(let i=0;i<3;i++)copy[i*12+2]=z;return [...copy];};
 return {...frame(),vertices:new Float32Array([...triangle(3),...triangle(1),...triangle(0),...triangle(-1)]),texcoords:new Float32Array(24),surfaces:[
  {firstVertex:0,vertexCount:3,materialIndex:1},
  {firstVertex:3,vertexCount:3,materialIndex:0},
  {firstVertex:6,vertexCount:3,materialIndex:2},
  {firstVertex:9,vertexCount:3,materialIndex:1}
 ],camera:{eye:[0,0,8],target:[0,0,0]},water:false};
}
test("native translucent ranges draw ordered indices after opaque depth and exclude blend from opaque shadow", async()=>{
 const f=gpuFixture();
 const renderer=await createNativeSceneRenderer({...f,materials:[{}, {alphaMode:"blend",opacity:.5}, {alphaMode:"blend"}]});
 const snapshot=renderer.render(alphaGeometry());
 const blend=f.calls.find(c=>c[0]==="pipeline"&&c[1].label==="native.surface-blend")[1];
 assert.equal(blend.depthStencil.depthWriteEnabled,false);
 assert.deepEqual(blend.fragment.targets[0].blend.color,{operation:"add",srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"});
 assert.deepEqual(f.calls.find(c=>c[0]==="write"&&c[1]==="native.blend-indices")[3],[9,10,11,6,7,8,0,1,2]);
 assert.equal(snapshot.translucency.triangles,3);
 assert.equal(f.calls.filter(c=>c[0]==="draw-indexed"&&c[1]==="native.scene").length,3);
 assert.equal(f.calls.filter(c=>c[0]==="draw-indexed"&&c[1]==="native.reflection").length,0);
 const shadowUse=f.calls.findIndex(c=>c[0]==="use"&&c[1]==="native.shadow");
 assert.deepEqual(f.calls[shadowUse+2],["draw",3,1,3]);
 renderer.render({...alphaGeometry(),camera:{eye:[0,0,-8],target:[0,0,0]},water:true});
 const writes=f.calls.filter(c=>c[0]==="write"&&c[1]==="native.blend-indices");
 assert.deepEqual(writes.at(-1)[3],[0,1,2,6,7,8,9,10,11]);
 assert(f.calls.some(c=>c[0]==="draw-indexed"&&c[1]==="native.reflection"));
 renderer.destroy();
});
test("opaque callers allocate no blend pipeline/index resources and overflow rejects before writes",async()=>{
 const f=gpuFixture(),renderer=await createNativeSceneRenderer(f);
 renderer.render(frame());
 assert.equal(renderer.getSnapshot().translucency,undefined);
 assert(!f.calls.some(c=>c[0]==="pipeline"&&c[1].label.includes("blend")));
 renderer.destroy();
 const g=gpuFixture(),limited=await createNativeSceneRenderer({...g,materials:[{}, {alphaMode:"blend"}, {alphaMode:"blend"}],maxTransparentTriangles:2});
 const before=g.calls.length;
 assert.throws(()=>limited.render(alphaGeometry()),/transparent triangle budget/i);
 assert.equal(g.calls.length,before);
 limited.destroy();
});

test("translucent alpha and range metadata are captured before device wait and index submission",async()=>{
 const f=gpuFixture(), material={alphaMode:"blend",opacity:.4};
 const request=f.navigator.gpu.requestAdapter;
 f.navigator.gpu.requestAdapter=async()=>{material.opacity=2;return request();};
 const renderer=await createNativeSceneRenderer({...f,materials:[{}, material, {alphaMode:"blend"}]});
 const parameter=f.calls.find(c=>c[0]==="write"&&c[1]==="native.blend-parameters");
 assert(Math.abs(parameter[3][0]-.4)<1e-6);
 const input=alphaGeometry();let reads=0;
 Object.defineProperty(input.surfaces[0],"vertexCount",{get(){return ++reads===1?3:3000000;}});
 assert.equal(renderer.render(input).translucency.triangles,3);
 assert.equal(reads,1);
 renderer.destroy();
});

test("shadow footprint tracks translated players on the light texel grid, including reflection", async () => {
  const f = gpuFixture();
  const renderer = await createNativeSceneRenderer(f);
  const pitch = 68 / 2048;
  function draw(eye) {
    f.calls.length = 0;
    renderer.render({ ...frame(), camera: { eye, target: [eye[0], eye[1], eye[2]-1] } });
    const records = f.calls.filter(c => c[0] === "write" && c[2] === 64);
    assert.equal(records.length, 2);
    const data = records[0][3];
    assert.deepEqual(data.slice(24,39), records[1][3].slice(24,39));
    const origin = data.slice(36,39);
    const dot = (p, offset) => p.reduce((a,x,i) => a+x*data[offset+i], 0);
    const offset = eye.map((x,i) => x-origin[i]);
    for (const axis of [24,28]) {
      assert.ok(Math.abs(dot(offset,axis)) <= pitch/2 + 0.00002);
      const pixel = dot(origin,axis)/pitch;
      assert.ok(Math.abs(pixel-Math.round(pixel)) < 0.001);
    }
    assert.ok(Math.abs(dot(offset,32)-45)<0.00002);
    return origin;
  }
  try {
    assert.deepEqual(draw([0,0,0]),draw([0.001,0,0.001]));
    draw([75,3,-60]);
    draw([-72,9,-72]);
    draw([70,4,70]);
  } finally { renderer.destroy(); }
});

const streamFrame = (revision, chunks, overrides = {}) => ({
  ...frame(),
  vertices: undefined,
  revision,
  chunks,
  ...overrides,
});
const chunk = (id, x = 0) => ({
  id,
  vertices: vertices.map((value, index) => index % 12 === 0 ? value + x : value),
});

test("streaming scene traversals replace the exact native draw set and reject stale snapshots", async () => {
  const f = gpuFixture();
  const renderer = await createStreamingSceneRenderer({ ...f, maxVertices: 6, maxChunks: 2 });
  assert.equal(renderer.getSnapshot().revision, null);
  for (let i = 0; i < 100; i++) {
    const result = renderer.render(streamFrame(i, [chunk(`tile-${i}`, i), chunk(`tile-${i+1}`, i+1)]));
    assert.deepEqual(result.chunkIds, [`tile-${i}`, `tile-${i+1}`]);
    assert.equal(result.vertexCount, 6);
    assert.equal(result.revision, i);
    const upload = f.calls.filter(c => c[0] === "write" && c[1] === "native.surface-vertices").at(-1);
    assert.deepEqual(upload[3], [...chunk("first", i).vertices, ...chunk("second", i+1).vertices]);
  }
  const before = f.calls.length;
  assert.throws(() => renderer.render(streamFrame(99, [chunk("stale")])), /revision/i);
  assert.equal(f.calls.length, before);
  const empty = renderer.render(streamFrame(100, []));
  assert.equal(empty.vertexCount, 0);
  assert.deepEqual(empty.chunkIds, []);
  assert.equal(f.calls.filter(c => c[0] === "submit").length, 101);
  renderer.destroy();
  renderer.destroy();
  assert.equal(f.calls.filter(c => c[0] === "device-destroy").length, 1);
  assert.throws(() => renderer.render(streamFrame(101, [])), /destroyed/i);
});

test("streaming scene rejects invalid/cancelled snapshots before native GPU upload", async () => {
  const f = gpuFixture();
  const renderer = await createStreamingSceneRenderer({ ...f, maxChunks: 2, maxVertices: 6 });
  renderer.render(streamFrame(0, [chunk("retained")]));
  const before = f.calls.length;
  const controller = new AbortController();
  controller.abort();
  assert.throws(() => renderer.render(streamFrame(1, [chunk("aborted")]), { signal: controller.signal }), /abort/i);
  for (const [chunks, error] of [
    [[chunk("a"), chunk("a")], /duplicate/i],
    [[chunk("a"), chunk("b"), chunk("c")], /chunks/i],
    [[{ id: "a", vertices: new Float32Array(108) }], /vertices/i],
    [[{ id: "", vertices }], /id/i],
    [[{ id: "a", vertices: new Float32Array(35) }], /triangle/i],
    [[{ id: "a", vertices: new Float32Array(36).fill(NaN) }], /finite/i],
    [[{ ...chunk("a"), texcoords: new Float32Array(5) }], /texcoords/i],
    [[{ ...chunk("a"), texcoords: new Float32Array(6) }, chunk("b")], /layout/i],
  ]) assert.throws(() => renderer.render(streamFrame(1, chunks)), error);
  assert.equal(f.calls.length, before);
  assert.deepEqual(renderer.getSnapshot().chunkIds, ["retained"]);
  assert.equal(renderer.getSnapshot().revision, 0);
  assert.equal(renderer.render(streamFrame(1, [chunk("replacement")])).revision, 1);
  renderer.destroy();
});

test("streaming native chunk material ranges rebase into the existing GPU material draws", async () => {
  const f = gpuFixture();
  const renderer = await createStreamingSceneRenderer({
    ...f, maxVertices: 6, materials: [{}, {}],
  });
  const textured = (id, materialIndex) => ({
    ...chunk(id),
    texcoords: new Float32Array([0,0,1,0,0,1]),
    surfaces: [{ firstVertex: 0, vertexCount: 3, materialIndex }],
  });
  const before = f.calls.length;
  const result = renderer.render(streamFrame(0, [textured("ground", 0), textured("structure", 1)]));
  assert.equal(result.vertexCount, 6);
  const draws = f.calls.slice(before).filter(c => c[0] === "draw");
  assert.equal(draws.filter(c => c[1] === 3 && c[2] === 1 && c[3] === 3).length, 2);
  const calls = f.calls.length;
  assert.throws(() => renderer.render(streamFrame(1, [textured("bad", 2)])), /material/i);
  assert.throws(() => renderer.render(streamFrame(1, [{ ...textured("bad", 0), surfaces: [] }])), /range/i);
  assert.equal(f.calls.length, calls);
  renderer.destroy();
});

test("streaming bounds and loss fail closed without submitting another frame", async () => {
  const f = gpuFixture();
  await assert.rejects(createStreamingSceneRenderer({ ...f, maxChunks: 4097 }), /maxChunks/);
  assert.equal(f.calls.length, 0);
  const renderer = await createStreamingSceneRenderer({ ...f, maxVertices: 900, materials: [{}] });
  renderer.render(streamFrame(0, [chunk("first")]));
  const before = f.calls.length;
  assert.throws(() => renderer.render(streamFrame(NaN, [])), /revision/);
  assert.throws(() => renderer.render(streamFrame(1, null)), /chunks/i);
  assert.throws(() => renderer.render(streamFrame(1, []), { signal: {} }), /AbortSignal/);
  assert.throws(() => renderer.render(streamFrame(1, [{
    id: "oversized-ranges", vertices: new Float32Array(257 * 36),
    texcoords: new Float32Array(257 * 6),
    surfaces: Array.from({ length: 257 }, (_, i) => ({ firstVertex: i * 3, vertexCount: 3, materialIndex: 0 })),
  }])), /256/);
  assert.throws(() => renderer.render(streamFrame(1, [{
    ...chunk("missing-uv"), surfaces: [{ firstVertex: 0, vertexCount: 3, materialIndex: 0 }],
  }])), /UVs/);
  assert.equal(f.calls.length, before);
  const snapshot = renderer.getSnapshot();
  snapshot.chunkIds.push("untrusted");
  assert.deepEqual(renderer.getSnapshot().chunkIds, ["first"]);
  f.loseDevice();
  await Promise.resolve();
  assert.equal(renderer.getSnapshot().available, false);
  const submitted = f.calls.filter(c => c[0] === "submit").length;
  assert.throws(() => renderer.render(streamFrame(1, [])), /unavailable/);
  renderer.destroy();
  assert.equal(f.calls.filter(c => c[0] === "submit").length, submitted);
  assert.equal(f.calls.filter(c => c[0] === "device-destroy").length, 1);
});
