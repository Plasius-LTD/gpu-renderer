import { createGpuRenderer } from "./renderer-webgpu-runtime.js";
import { planNativeTranslucency } from "./native-translucent-surfaces.js";
import { nativeSceneShader } from "./native-scene-shader.js";
import {
  validateNativeMaterials,
  validateNativeAlpha,
  createNativeMaterialTextures,
} from "./native-surface-materials.js";

const STRIDE = 12;
const UNIFORM_BYTES = 256;
const SHADOW_SIZE = 2048;
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const length = Math.hypot(...a);
  return a.map((v) => v / length);
};
const finiteVector = (a) =>
  Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);

function validateFrame(frame, maxVertices, materialCount, captureBlendRanges = false) {
  const { vertices, camera: inputCamera, time = 0, texcoords, surfaces } = frame ?? {};
  const camera = captureBlendRanges && inputCamera ? {eye:Array.isArray(inputCamera.eye)?[...inputCamera.eye]:inputCamera.eye,target:Array.isArray(inputCamera.target)?[...inputCamera.target]:inputCamera.target,fov:inputCamera.fov} : inputCamera;
  if (
    !(vertices instanceof Float32Array) ||
    vertices.length % (STRIDE * 3) !== 0 ||
    vertices.length > maxVertices * STRIDE ||
    !vertices.every(Number.isFinite)
  ) {
    throw new Error(
      `vertices must contain bounded, finite interleaved triangles (12 floats per vertex); received ${vertices?.length ?? 0} floats; first nonfinite component ${vertices instanceof Float32Array ? vertices.findIndex((v) => !Number.isFinite(v)) : "unknown"}.`,
    );
  }
  if (
    !finiteVector(camera?.eye) ||
    !finiteVector(camera?.target) ||
    Math.hypot(...sub(camera.eye, camera.target)) < 0.001 ||
    !Number.isFinite(camera.fov ?? 54) ||
    (camera.fov ?? 54) < 10 ||
    (camera.fov ?? 54) > 120
  ) {
    throw new Error(
      "camera must provide distinct finite eye/target vectors and a 10–120 degree fov.",
    );
  }
  if (!Number.isFinite(time)) throw new Error("time must be finite.");
  if (!Number.isFinite(frame.waterLevel ?? 0))
    throw new Error("waterLevel must be finite.");
  if (
    frame.wakes !== undefined &&
    (!Array.isArray(frame.wakes) ||
      frame.wakes.length > 4 ||
      frame.wakes.some(
        (w) => !Array.isArray(w) || w.length !== 3 || !w.every(Number.isFinite),
      ))
  ) {
    throw new Error(
      "wakes must contain at most four finite [x, z, heading] entries.",
    );
  }
  const count = vertices.length / STRIDE;
  if (
    texcoords !== undefined &&
    (!(texcoords instanceof Float32Array) ||
      texcoords.length !== count * 2 ||
      !texcoords.every(Number.isFinite))
  ) {
    throw new Error(
      "texcoords must contain two finite coordinates per vertex.",
    );
  }
  const capturedRanges = captureBlendRanges ? [] : null;
  if (surfaces !== undefined) {
    const surfaceCount = surfaces?.length;
    if (
      !Array.isArray(surfaces) ||
      !Number.isInteger(surfaceCount) || surfaceCount < 0 || surfaceCount > 256 ||
      !texcoords
    ) {
      throw new Error(
        "surfaces require texcoords and at most 256 contiguous draw ranges.",
      );
    }
    let end = 0;
    for (let i=0;i<surfaceCount;i++) {
      const range=surfaces[i];
      if (!range) throw new Error("surface ranges must cover triangles in order and reference a valid material.");
      const {firstVertex,vertexCount,materialIndex} = range;
      if (
        firstVertex !== end ||
        !Number.isInteger(vertexCount) ||
        vertexCount <= 0 ||
        vertexCount % 3 !== 0 ||
        !Number.isInteger(materialIndex) ||
        materialIndex < 0 ||
        materialIndex >= materialCount
      ) {
        throw new Error(
          "surface ranges must cover triangles in order and reference a valid material.",
        );
      }
      end += vertexCount;
      if (capturedRanges) capturedRanges.push({firstVertex,vertexCount,materialIndex});
    }
    if (end !== count)
      throw new Error("surface ranges must cover every vertex exactly once.");
  }
  return { ...frame, vertices, camera, time, texcoords, surfaces: capturedRanges && surfaces !== undefined ? capturedRanges : surfaces };
}

function frameUniforms(frame, width, height, reflected = false) {
  const eye = [...frame.camera.eye];
  let forward = unit(sub(frame.camera.target, eye));
  const referenceUp = Math.abs(forward[1]) > 0.999 ? [0, 0, 1] : [0, 1, 0];
  const right = unit(cross(forward, referenceUp));
  const up = unit(cross(right, forward));
  const waterLevel = frame.waterLevel ?? 0;
  if (reflected) {
    eye[1] = 2 * waterLevel - eye[1];
    forward = [forward[0], -forward[1], forward[2]];
    right[1] *= -1;
    up[1] *= -1;
  }
  const sun = unit([-0.62, 0.48, 0.62]);
  const lightForward = sun.map((x) => -x);
  const lightRight = unit(cross(lightForward, [0, 1, 0]));
  const lightUp = unit(cross(lightRight, lightForward));
  const uniforms = new Float32Array(64);
  uniforms.set(eye, 0);
  uniforms.set(right, 4);
  uniforms.set(up, 8);
  uniforms.set(forward, 12);
  uniforms.set(
    [
      Math.tan(((frame.camera.fov ?? 54) * Math.PI) / 360),
      width / height,
      frame.time,
      0.86,
    ],
    16,
  );
  uniforms.set(sun, 20);
  uniforms.set(lightRight, 24);
  uniforms.set(lightUp, 28);
  uniforms.set(lightForward, 32);
  // lightProject spans +/-34 world units. Snap the unreflected camera
  // in light space so both passes sample exactly the same depth texture.
  const anchor = frame.camera.eye;
  const pitch = 68 / SHADOW_SIZE;
  const project = axis => axis.reduce((sum, value, i) => sum + value * anchor[i], 0);
  const x = Math.round(project(lightRight) / pitch) * pitch;
  const y = Math.round(project(lightUp) / pitch) * pitch;
  const z = project(lightForward) - 45;
  uniforms.set(lightForward.map((v, i) =>
    lightRight[i] * x + lightUp[i] * y + v * z), 36);
  uniforms.set([width, height, waterLevel, 0], 40);
  (frame.wakes ?? []).forEach((wake, index) =>
    uniforms.set([...wake, 0], 44 + index * 4),
  );
  uniforms.set([(frame.wakes ?? []).length, reflected ? 1 : 0, 0, 0], 60);
  return uniforms;
}

/** Native raster surfaces. The caller owns simulation, animation and scheduling. */
export async function createNativeSceneRenderer(options = {}) {
  if (options.worldPanels !== undefined && typeof options.worldPanels !== "boolean") throw new TypeError("Invalid native world panels option.");
  const maxVertices = options.maxVertices ?? 300_000;
  const materials = options.materials ?? [];
  validateNativeMaterials(materials);
  const materialCount = materials.length;
  const alphaMaterials = materials.map(validateNativeAlpha);
  const blendModes = alphaMaterials.map((material) => material.alphaMode === "blend");
  const hasBlendMaterials = blendModes.some(Boolean);
  const maxTransparentTriangles = options.maxTransparentTriangles === undefined ? 32768 : options.maxTransparentTriangles;
  if (!Number.isInteger(maxTransparentTriangles) || maxTransparentTriangles < 1 || maxTransparentTriangles > 200000)
    throw new RangeError("maxTransparentTriangles must be an integer between 1 and 200000.");
  if (
    !Number.isInteger(maxVertices) ||
    maxVertices < 3 ||
    maxVertices > 600_000
  ) {
    throw new Error("maxVertices must be an integer between 3 and 600000.");
  }
  let base;
  let worldPanelPass;
  let destroyed = false;
  let available = true;
  let targets = null;
  let vertexBuffer = null;
  let uvBuffer = null;
  let vertexCapacity = 0;
  let blendIndexBuffer = null, reflectionIndexBuffer = null, blendCapacity = 0, reflectionCapacity = 0;
  let pendingBlend = null;
  let pendingFrame = null;
  let pendingCompletion = null;
  let submittedFrames = 0;
  let vertexCount = 0;
  const owned = new Set();
  const own = (resource) => {
    owned.add(resource);
    return resource;
  };
  const release = (resource) => {
    resource.destroy();
    owned.delete(resource);
  };
  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    pendingCompletion?.(new Error("Native scene renderer was destroyed."));
    pendingFrame = null;
    pendingBlend = null;
    let cleanupError;
    const attempt = (cleanup) => {
      try {
        cleanup();
      } catch (error) {
        cleanupError ??= error;
      }
    };
    attempt(() => worldPanelPass?.destroy());
    attempt(() => base?.destroy());
    for (const resource of owned) attempt(() => resource.destroy());
    owned.clear();
    attempt(() => base?.device.destroy?.());
    if (cleanupError) throw cleanupError;
  };

  try {
    base = await createGpuRenderer({
      ...options,
      alpha: false,
      encodeFrame: encode,
    });
    const { device, format } = base;
    device.lost?.then(() => {
      const notify = !destroyed;
      available = false;
      try { worldPanelPass?.destroy(); } catch { /* Lost-device cleanup cannot expose producer errors. */ }
      pendingCompletion?.(new Error("WebGPU device was lost."));
      if (notify) {
        try {
          Promise.resolve(
            options.onUnavailable?.(
              "WebGPU device lost. Reload the demo to reconnect.",
            ),
          ).catch(() => {});
        } catch {
          /* Host callbacks cannot prevent completion cleanup. */
        }
      }
    });
    const module = device.createShaderModule({
      label: "plasius.native-scene",
      code: nativeSceneShader,
    });
    const compilation = await module.getCompilationInfo?.();
    const shaderErrors =
      compilation?.messages.filter((m) => m.type === "error") ?? [];
    if (shaderErrors.length)
      throw new Error(
        `Native scene shader compilation failed: ${shaderErrors.map((m) => `${m.lineNum}: ${m.message}`).join("; ")}`,
      );
    const uniformLayout = device.createBindGroupLayout({
      entries: [
        {
          binding: 0,
          visibility: 3,
          buffer: { type: "uniform", minBindingSize: UNIFORM_BYTES },
        },
      ],
    });
    const shadowLayout = device.createBindGroupLayout({
      entries: [
        { binding: 0, visibility: 2, texture: { sampleType: "depth" } },
        { binding: 1, visibility: 2, sampler: { type: "comparison" } },
      ],
    });
    const reflectionLayout = device.createBindGroupLayout({
      entries: [
        { binding: 0, visibility: 2, texture: { sampleType: "float" } },
        { binding: 1, visibility: 2, sampler: { type: "filtering" } },
      ],
    });
    const materialLayoutEntries = [
        ...[0, 1, 2, 5].map((binding) => ({
          binding,
          visibility: 2,
          texture: { sampleType: "float" },
        })),
        { binding: 3, visibility: 2, sampler: { type: "filtering" } },
        {
          binding: 4,
          visibility: 2,
          buffer: { type: "uniform", minBindingSize: 16 },
        },
      ];
    const materialLayout = device.createBindGroupLayout({entries: materialLayoutEntries});
    const blendMaterialLayout = hasBlendMaterials ? device.createBindGroupLayout({entries:[...materialLayoutEntries,{binding:6,visibility:2,buffer:{type:"uniform",minBindingSize:16}}]}) : null;
    const blendGroups = [];
    const materialSampler = device.createSampler({
      addressModeU: "repeat",
      addressModeV: "repeat",
      minFilter: "linear",
      magFilter: "linear",
      mipmapFilter: "linear",
      maxAnisotropy: 4,
    });
    const materialGroups = createNativeMaterialTextures(
      device,
      materials,
      own,
    ).map((material, index) => {
      const params = own(
        device.createBuffer({
          size: 16,
          usage: 0x48,
          label: "native.material-parameters",
        }),
      );
      device.queue.writeBuffer(
        params,
        0,
        new Float32Array([
          material.normalScale,
          material.authored ? 1 : 0,
          material.clearcoat,
          material.clearcoatRoughness,
        ]),
      );
      const entries = [
          { binding: 0, resource: material.baseColor },
          { binding: 1, resource: material.normal },
          { binding: 2, resource: material.orm },
          { binding: 3, resource: materialSampler },
          { binding: 4, resource: { buffer: params } },
          { binding: 5, resource: material.clearcoatMap },
        ];
      if (index > 0 && blendModes[index - 1]) {
        const opacity = own(device.createBuffer({size:16,usage:0x48,label:"native.blend-parameters"}));
        device.queue.writeBuffer(opacity,0,new Float32Array([alphaMaterials[index - 1].opacity,0,0,0]));
        blendGroups[index] = device.createBindGroup({layout:blendMaterialLayout,entries:[...entries,{binding:6,resource:{buffer:opacity}}]});
      }
      return device.createBindGroup({layout:materialLayout,entries});
    });
    const uniformBuffer = own(
      device.createBuffer({
        label: "native.frame",
        size: UNIFORM_BYTES,
        usage: 0x48,
      }),
    );
    const reflectionBuffer = own(
      device.createBuffer({
        label: "native.reflected-frame",
        size: UNIFORM_BYTES,
        usage: 0x48,
      }),
    );
    const bindUniform = (buffer) =>
      device.createBindGroup({
        layout: uniformLayout,
        entries: [{ binding: 0, resource: { buffer } }],
      });
    const mainGroup = bindUniform(uniformBuffer);
    const reflectedGroup = bindUniform(reflectionBuffer);
    const shadowTexture = own(
      device.createTexture({
        label: "native.shadow",
        size: [SHADOW_SIZE, SHADOW_SIZE],
        format: "depth32float",
        usage: 0x14,
      }),
    );
    const shadowView = shadowTexture.createView();
    const shadowGroup = device.createBindGroup({
      layout: shadowLayout,
      entries: [
        { binding: 0, resource: shadowView },
        {
          binding: 1,
          resource: device.createSampler({
            compare: "less-equal",
            minFilter: "linear",
            magFilter: "linear",
          }),
        },
      ],
    });
    const reflectionSampler = device.createSampler({
      minFilter: "linear",
      magFilter: "linear",
    });
    const attributes = [0, 1, 2, 3].map((i) => ({
      shaderLocation: i,
      offset: i * 12,
      format: "float32x3",
    }));
    const createPipeline =
      device.createRenderPipelineAsync?.bind(device) ??
      device.createRenderPipeline.bind(device);
    const pipeline = (
      label,
      vertex,
      fragment,
      colourFormat,
      samples,
      layouts,
      geometry = false,
      blend = false,
    ) =>
      createPipeline({
        label: `native.${label}`,
        layout: device.createPipelineLayout({ bindGroupLayouts: layouts }),
        vertex: {
          module,
          entryPoint: vertex,
          ...(geometry
            ? {
                buffers: [
                  {
                    arrayStride: STRIDE * 4,
                    attributes:
                      vertex === "shadowVertex"
                        ? attributes.slice(0, 1)
                        : attributes,
                  },
                  ...(vertex === "shadowVertex"
                    ? []
                    : [
                        {
                          arrayStride: 8,
                          attributes: [
                            {
                              shaderLocation: 4,
                              offset: 0,
                              format: "float32x2",
                            },
                          ],
                        },
                      ]),
                ],
              }
            : {}),
        },
        ...(fragment
          ? {
              fragment: {
                module,
                entryPoint: fragment,
                targets: [{ format: colourFormat, ...(blend ? {blend:{
                  color:{operation:"add",srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"},
                  alpha:{operation:"add",srcFactor:"one",dstFactor:"one-minus-src-alpha"},
                }} : {}) }],
              },
            }
          : {}),
        primitive: { topology: "triangle-list", cullMode: "none" },
        depthStencil: {
          format: "depth32float",
          depthWriteEnabled: !blend && label !== "sky" && label !== "reflection-sky",
          depthCompare: "less-equal",
        },
        multisample: { count: samples },
      });
    const shadowPipeline = await pipeline(
      "shadow",
      "shadowVertex",
      null,
      null,
      1,
      [uniformLayout],
      true,
    );
    const surfacePipeline = await pipeline(
      "surface",
      "surfaceVertex",
      "surfaceFragment",
      format,
      4,
      [uniformLayout, shadowLayout, materialLayout],
      true,
    );
    const skyPipeline = await pipeline(
      "sky",
      "fullscreenVertex",
      "skyFragment",
      format,
      4,
      [uniformLayout],
    );
    const waterPipeline = await pipeline(
      "water",
      "fullscreenVertex",
      "waterFragment",
      format,
      4,
      [uniformLayout, shadowLayout, materialLayout, reflectionLayout],
    );
    const reflectedSurfacePipeline = await pipeline(
      "reflection-surface",
      "surfaceVertex",
      "reflectionSurface",
      "rgba16float",
      1,
      [uniformLayout, shadowLayout, materialLayout],
      true,
    );
    const reflectedSkyPipeline = await pipeline(
      "reflection-sky",
      "fullscreenVertex",
      "reflectionSky",
      "rgba16float",
      1,
      [uniformLayout],
    );

    const blendPipeline = hasBlendMaterials ? await pipeline("surface-blend","surfaceVertex","surfaceBlendFragment",format,4,[uniformLayout,shadowLayout,blendMaterialLayout],true,true) : null;
    const reflectedBlendPipeline = hasBlendMaterials ? await pipeline("reflection-blend","surfaceVertex","reflectionBlendSurface","rgba16float",1,[uniformLayout,shadowLayout,blendMaterialLayout],true,true) : null;
    if (options.worldPanels === true) {
      const { createNativeWorldPanels } = await import("./native-world-panels.js");
      worldPanelPass = await createNativeWorldPanels({ device, format, uniformLayout, own, release });
    }

    function ensureTargets() {
      const limit = Math.min(device.limits.maxTextureDimension2D, 3840);
      const requestedWidth = Math.max(1, Number(base.canvas.width) || 1);
      const requestedHeight = Math.max(1, Number(base.canvas.height) || 1);
      const scale = Math.min(
        1,
        limit / requestedWidth,
        limit / requestedHeight,
        Math.sqrt((1920 * 1080) / (requestedWidth * requestedHeight)),
      );
      const width = Math.max(1, Math.floor(requestedWidth * scale));
      const height = Math.max(1, Math.floor(requestedHeight * scale));
      base.canvas.width = width;
      base.canvas.height = height;
      if (targets?.width === width && targets?.height === height) return;
      if (targets) for (const texture of targets.textures) release(texture);
      const reflectionWidth = Math.min(1280, Math.max(1, Math.ceil(width / 2)));
      const reflectionHeight = Math.max(
        1,
        Math.round((height * reflectionWidth) / width),
      );
      const texture = (
        label,
        w,
        h,
        pixelFormat,
        sampleCount = 1,
        usage = 0x10,
      ) =>
        own(
          device.createTexture({
            label,
            size: [w, h],
            format: pixelFormat,
            sampleCount,
            usage,
          }),
        );
      const colour = texture("native.msaa-colour", width, height, format, 4);
      const depth = texture(
        "native.msaa-depth",
        width,
        height,
        "depth32float",
        4,
      );
      const reflection = texture(
        "native.reflection",
        reflectionWidth,
        reflectionHeight,
        "rgba16float",
        1,
        0x14,
      );
      const reflectionDepth = texture(
        "native.reflection-depth",
        reflectionWidth,
        reflectionHeight,
        "depth32float",
      );
      const reflectionView = reflection.createView();
      targets = {
        width,
        height,
        reflectionWidth,
        reflectionHeight,
        colour: colour.createView(),
        depth: depth.createView(),
        reflection: reflectionView,
        reflectionDepth: reflectionDepth.createView(),
        textures: [colour, depth, reflection, reflectionDepth],
        reflectionGroup: device.createBindGroup({
          layout: reflectionLayout,
          entries: [
            { binding: 0, resource: reflectionView },
            { binding: 1, resource: reflectionSampler },
          ],
        }),
      };
    }

    function encode({ encoder, view }) {
      const depthAttachment = (depthView) => ({
        view: depthView,
        depthLoadOp: "clear",
        depthClearValue: 1,
        depthStoreOp: "store",
      });
      const drawGeometry = (pass, p, uniforms) => {
        pass.setPipeline(p);
        pass.setBindGroup(0, uniforms);
        if (p !== shadowPipeline) pass.setBindGroup(1, shadowGroup);
        if (vertexCount > 0) {
          pass.setVertexBuffer(0, vertexBuffer);
          if (p === shadowPipeline) {
            if (pendingBlend) { for (const range of pendingBlend.opaque) pass.draw(range.vertexCount,1,range.firstVertex); }
            else pass.draw(vertexCount);
          } else {
            pass.setVertexBuffer(1, uvBuffer);
            if (pendingFrame.surfaces) {
              for (const range of pendingBlend?.opaque ?? pendingFrame.surfaces) {
                pass.setBindGroup(2, materialGroups[range.materialIndex + 1]);
                pass.draw(range.vertexCount, 1, range.firstVertex);
              }
            } else {
              pass.setBindGroup(2, materialGroups[0]);
              pass.draw(vertexCount);
            }
          }
        }
      };
      const drawBlend = (pass, p, uniforms, plan, buffer) => {
        if (!plan) return;
        pass.setPipeline(p);
        pass.setBindGroup(0,uniforms);
        pass.setBindGroup(1,shadowGroup);
        pass.setVertexBuffer(0,vertexBuffer);
        pass.setVertexBuffer(1,uvBuffer);
        pass.setIndexBuffer(buffer,"uint32");
        for (const range of plan.ranges) {
          pass.setBindGroup(2,blendGroups[range.materialIndex+1]);
          pass.drawIndexed(range.indexCount,1,range.firstIndex);
        }
      };
      const shadowPass = encoder.beginRenderPass({
        label: "native.shadow",
        colorAttachments: [],
        depthStencilAttachment: depthAttachment(shadowView),
      });
      drawGeometry(shadowPass, shadowPipeline, mainGroup);
      shadowPass.end();
      const reflectedPass = encoder.beginRenderPass({
        label: "native.reflection",
        colorAttachments: [
          {
            view: targets.reflection,
            loadOp: "clear",
            storeOp: "store",
            clearValue: [0, 0, 0, 1],
          },
        ],
        depthStencilAttachment: depthAttachment(targets.reflectionDepth),
      });
      reflectedPass.setPipeline(reflectedSkyPipeline);
      reflectedPass.setBindGroup(0, reflectedGroup);
      reflectedPass.draw(3);
      drawGeometry(reflectedPass, reflectedSurfacePipeline, reflectedGroup);
      drawBlend(reflectedPass,reflectedBlendPipeline,reflectedGroup,pendingBlend?.reflection,reflectionIndexBuffer);
      reflectedPass.end();
      const pass = encoder.beginRenderPass({
        label: "native.scene",
        colorAttachments: [
          {
            view: targets.colour,
            resolveTarget: view,
            loadOp: "clear",
            storeOp: "discard",
            clearValue: [0, 0, 0, 1],
          },
        ],
        depthStencilAttachment: depthAttachment(targets.depth),
      });
      pass.setPipeline(skyPipeline);
      pass.setBindGroup(0, mainGroup);
      pass.draw(3);
      if (pendingFrame.water !== false) {
        pass.setPipeline(waterPipeline);
        pass.setBindGroup(1, shadowGroup);
        pass.setBindGroup(2, materialGroups[0]);
        pass.setBindGroup(3, targets.reflectionGroup);
        pass.draw(3);
      }
      drawGeometry(pass, surfacePipeline, mainGroup);
      drawBlend(pass,blendPipeline,mainGroup,pendingBlend?.main,blendIndexBuffer);
      worldPanelPass?.draw(pass, mainGroup);
      pass.end();
    }

    const assertReady = () => {
      if (destroyed) throw new Error("Native scene renderer was destroyed.");
      if (!available) throw new Error("WebGPU device was lost.");
      if (pendingCompletion) throw new Error("Native scene renderer is busy.");
    };
    const getSnapshot = () => ({
      backend: "webgpu-raster",
      available: available && !destroyed,
      submittedFrames,
      vertexCount,
      shadowMapSize: SHADOW_SIZE,
      samples: 4,
      width: targets?.width ?? 0,
      height: targets?.height ?? 0,
      ...(pendingBlend ? {translucency:{triangles:pendingBlend.count,drawCalls:pendingBlend.main.ranges.length,reflectionDrawCalls:pendingBlend.reflection?.ranges.length??0,indexBytes:pendingBlend.main.indices.byteLength+(pendingBlend.reflection?.indices.byteLength??0)}} : {}),
      ...(worldPanelPass ? { worldPanels: worldPanelPass.snapshot() } : {}),
    });
    const prepare = (input) => {
      const validatedFrame = validateFrame(input, maxVertices, materialCount, hasBlendMaterials);
      if (!worldPanelPass && validatedFrame.worldPanels !== undefined && (!Array.isArray(validatedFrame.worldPanels) || validatedFrame.worldPanels.length)) throw new Error("World panels are not enabled.");
      const blend = hasBlendMaterials ? planNativeTranslucency(validatedFrame,blendModes,maxTransparentTriangles) : null;
      const panels = worldPanelPass?.prepare(validatedFrame.worldPanels, validatedFrame.camera);
      if (panels) validatedFrame.camera = panels.camera;
      delete validatedFrame.worldPanels;
      return { validatedFrame, panels, blend };
    };
    const submit = (validatedFrame, panels, blend) => {
      pendingFrame = validatedFrame;
      pendingBlend = blend;
      const data = pendingFrame.vertices;
      ensureTargets();
      if (data.byteLength > vertexCapacity) {
        if (vertexBuffer) release(vertexBuffer);
        if (uvBuffer) release(uvBuffer);
        vertexCapacity = Math.min(
          maxVertices * STRIDE * 4,
          Math.max(4096, 2 ** Math.ceil(Math.log2(data.byteLength))),
        );
        uvBuffer = own(
          device.createBuffer({
            label: "native.surface-uvs",
            size: Math.ceil(vertexCapacity / (STRIDE * 4)) * 8,
            usage: 0x28,
          }),
        );
        vertexBuffer = own(
          device.createBuffer({
            label: "native.surface-vertices",
            size: vertexCapacity,
            usage: 0x28,
          }),
        );
      }
      if (pendingFrame.texcoords?.byteLength)
        device.queue.writeBuffer(uvBuffer, 0, pendingFrame.texcoords);
      const uploadBlendIndices = (plan, reflected) => {
        if (!plan) return;
        let buffer = reflected ? reflectionIndexBuffer : blendIndexBuffer;
        let capacity = reflected ? reflectionCapacity : blendCapacity;
        if (plan.indices.byteLength > capacity) {
          if (buffer) release(buffer);
          capacity = Math.min(maxTransparentTriangles*12, Math.max(12,2**Math.ceil(Math.log2(plan.indices.byteLength))));
          buffer = own(device.createBuffer({label:reflected?"native.reflection-blend-indices":"native.blend-indices",size:capacity,usage:0x18}));
          if (reflected) { reflectionIndexBuffer=buffer;reflectionCapacity=capacity; }
          else { blendIndexBuffer=buffer;blendCapacity=capacity; }
        }
        device.queue.writeBuffer(buffer,0,plan.indices);
      };
      if (pendingBlend) { uploadBlendIndices(pendingBlend.main,false);uploadBlendIndices(pendingBlend.reflection,true); }
      vertexCount = data.length / STRIDE;
      if (data.byteLength) device.queue.writeBuffer(vertexBuffer, 0, data);
      device.queue.writeBuffer(
        uniformBuffer,
        0,
        frameUniforms(pendingFrame, targets.width, targets.height),
      );
      device.queue.writeBuffer(
        reflectionBuffer,
        0,
        frameUniforms(
          pendingFrame,
          targets.reflectionWidth,
          targets.reflectionHeight,
          true,
        ),
      );
      if (panels) worldPanelPass.commit(panels);
      base.renderOnce(pendingFrame.time * 1000);
      submittedFrames++;
      return getSnapshot();
    };
    const terminate = () => {
      try {
        destroy();
      } catch {
        /* Preserve the original frame failure after best-effort cleanup. */
      }
    };

    return {
      render(input) {
        assertReady();
        const { validatedFrame, panels, blend } = prepare(input);
        if (!worldPanelPass && !blend) return submit(validatedFrame, panels, blend);
        try { return submit(validatedFrame, panels, blend); }
        catch { terminate();throw new Error(blend ? "Native translucent rendering failed." : "Native world panel rendering failed."); }
      },
      async renderAsync(input, { signal, timeoutMs = 5000 } = {}) {
        if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60000)
          throw new RangeError(
            "Native frame timeout must be an integer from 1 to 60000ms.",
          );
        if (
          signal !== undefined &&
          (!signal ||
            typeof signal.aborted !== "boolean" ||
            typeof signal.addEventListener !== "function" ||
            typeof signal.removeEventListener !== "function")
        )
          throw new TypeError("Native frame signal must be an AbortSignal.");
        if (signal?.aborted) throw new Error("Native scene render aborted.");
        if (typeof device.queue.onSubmittedWorkDone !== "function")
          throw new Error("Native GPU completion is unavailable.");
        assertReady();
        const { validatedFrame, panels, blend } = prepare(input);
        let snapshot;
        try {
          snapshot = submit(validatedFrame, panels, blend);
        } catch {
          terminate();
          throw new Error("Native GPU submission failed.");
        }
        return new Promise((resolve, reject) => {
          let settled = false,
            timer;
          const finish = (error, terminal = false) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            signal?.removeEventListener("abort", abort);
            pendingCompletion = null;
            if (terminal) terminate();
            if (error) reject(error);
            else resolve(snapshot);
          };
          const abort = () =>
            finish(new Error("Native scene render aborted."), true);
          pendingCompletion = (error) => finish(error, true);
          timer = setTimeout(
            () => finish(new Error("Native GPU completion timed out."), true),
            timeoutMs,
          );
          signal?.addEventListener("abort", abort, { once: true });
          if (signal?.aborted) {
            abort();
            return;
          }
          try {
            const completion = device.queue.onSubmittedWorkDone();
            if (!completion || typeof completion.then !== "function")
              throw new Error("Missing completion promise.");
            Promise.resolve(completion).then(
              () => finish(),
              () => finish(new Error("Native GPU completion failed."), true),
            );
          } catch {
            finish(new Error("Native GPU completion failed."), true);
          }
        });
      },
      getSnapshot,
      destroy,
    };
  } catch (error) {
    destroy();
    throw error;
  }
}
