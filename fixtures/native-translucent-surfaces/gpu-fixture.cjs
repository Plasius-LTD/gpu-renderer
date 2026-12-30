function nativeBlendGpu() {
  const calls = [];let next = 0, lose;
  const resource = (kind, descriptor) => ({ kind, descriptor, id: ++next,
    destroy() { calls.push(["destroy", this.id, descriptor.label]); },
    createView() { return { texture: this }; },
  });
  const device = {
    limits: { maxTextureDimension2D: 8192 }, lost: new Promise(resolve => { lose = resolve; }),
    queue: {
      writeTexture(destination, bytes) { destination.texture.bytes = [...bytes];calls.push(["texture-upload", destination.texture, [...bytes]]); },
      writeBuffer(buffer, offset, bytes) { calls.push(["buffer-upload", buffer.descriptor.label, [...bytes]]); },
      submit() { calls.push(["submit"]); }, onSubmittedWorkDone: async () => {},
    },
    createBuffer(descriptor) { calls.push(["buffer", descriptor]);return resource("buffer", descriptor); },
    createTexture(descriptor) { const value = resource("texture", descriptor);calls.push(["texture", value]);return value; },
    createShaderModule(descriptor) { calls.push(["shader", descriptor]);return { getCompilationInfo: async () => ({ messages: [] }) }; },
    createSampler: descriptor => descriptor, createBindGroupLayout: descriptor => descriptor,
    createPipelineLayout: descriptor => descriptor, createBindGroup: descriptor => descriptor,
    createRenderPipeline(descriptor) { calls.push(["pipeline", descriptor]);return descriptor; },
    createCommandEncoder: () => ({ beginRenderPass(descriptor) {
      calls.push(["pass", descriptor]);return {
        setPipeline(pipeline) { calls.push(["use", pipeline.label]); },
        setBindGroup(index, group) { calls.push(["bind", index, group]); },
        setVertexBuffer(...args) { calls.push(["vertex-buffer", ...args]); },
        setIndexBuffer(...args) { calls.push(["index-buffer", ...args]); },
        drawIndexed(...args) { calls.push(["draw-indexed", descriptor.label, ...args]); },
        draw(...args) { calls.push(["draw", ...args]); }, end() {},
      };
    }, finish: () => ({}) }),
    destroy() { calls.push(["device-destroy"]); },
  };
  const context = { configure() {}, unconfigure() {}, getCurrentTexture: () => resource("canvas", {}) };
  const canvas = { width: 320, height: 240, getContext: () => context };
  const navigator = { gpu: { requestAdapter: async () => ({ requestDevice: async () => device }), getPreferredCanvasFormat: () => "bgra8unorm" } };
  return { calls, canvas, navigator, device, lose: () => lose({ reason: "unknown" }) };
}
module.exports = { nativeBlendGpu };
