/** Functional pixels only; this fixture does not qualify frame pacing or phones. */
export async function qualifyNativeWorldPanels(api, canvas) {
  const checks = [], errors = [], devices = [];let adapterInfo, renderer, readback, readbackWidth, readbackHeight, rowBytes, ownedQueue, originalSubmit;
  const check = (name, passed) => { if (!passed) throw Error('Native world-panel probe failed: ' + name);checks.push(name); };
  const actualGpu = globalThis.navigator.gpu;
  if (!actualGpu) throw Error('WebGPU is unavailable');
  const context = canvas.getContext('webgpu'), configure = context.configure.bind(context);
  // Readback-only usage/queue instrumentation; production rendering stays unchanged.
  context.configure = descriptor => configure({ ...descriptor, usage: (descriptor.usage ?? GPUTextureUsage.RENDER_ATTACHMENT) | GPUTextureUsage.COPY_SRC });
  const navigator = { gpu: {
    getPreferredCanvasFormat: () => actualGpu.getPreferredCanvasFormat(),
    requestAdapter: async options => {
      const adapter = await actualGpu.requestAdapter(options);
      if (!adapter) return null;
      adapterInfo = { vendor: adapter.info?.vendor ?? null, architecture: adapter.info?.architecture ?? null, fallback: adapter.info?.isFallbackAdapter ?? adapter.isFallbackAdapter ?? null };
      return { limits: adapter.limits, features: adapter.features, requestDevice: async descriptor => {
        const device = await adapter.requestDevice(descriptor);devices.push(device);
        device.addEventListener('uncapturederror', event => errors.push(event.error.message));
        ownedQueue = device.queue;originalSubmit = ownedQueue.submit.bind(ownedQueue);
        ownedQueue.submit = commands => {
          originalSubmit(commands);
          if (readbackWidth !== canvas.width || readbackHeight !== canvas.height) {
            readback?.destroy();readbackWidth = canvas.width;readbackHeight = canvas.height;rowBytes = Math.ceil(canvas.width * 4 / 256) * 256;
            readback = device.createBuffer({ size: rowBytes * canvas.height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
          }
          const encoder = device.createCommandEncoder();
          encoder.copyTextureToBuffer({ texture: context.getCurrentTexture() }, { buffer: readback, bytesPerRow: rowBytes }, { width: canvas.width, height: canvas.height });
          originalSubmit([encoder.finish()]);
        };
        return device;
      } };
    },
  } };
  const read = async () => {
    await readback.mapAsync(GPUMapMode.READ);
    try {
      const bytes = new Uint8Array(readback.getMappedRange()), data = new Uint8ClampedArray(readbackWidth * readbackHeight * 4), bgra = actualGpu.getPreferredCanvasFormat().startsWith('bgra');
      for (let y = 0; y < readbackHeight; y++) for (let x = 0; x < readbackWidth; x++) {
        const source = y * rowBytes + x * 4, target = (y * readbackWidth + x) * 4;
        data.set([bytes[source + (bgra ? 2 : 0)], bytes[source + 1], bytes[source + (bgra ? 0 : 2)], bytes[source + 3]], target);
      }
      return { width: readbackWidth, height: readbackHeight, data };
    } finally { readback.unmap(); }
  };
  const pixel = (image, x = canvas.width / 2, y = canvas.height / 2) => [...image.data.slice((Math.floor(y) * image.width + Math.floor(x)) * 4, (Math.floor(y) * image.width + Math.floor(x)) * 4 + 3)];
  const close = (a, b, tolerance = 3) => a.every((value, index) => Math.abs(value - b[index]) <= tolerance);
  const redWidth = image => { let count = 0;for (let x = 0; x < image.width; x++) { const p = pixel(image, x, image.height / 2);if (p[0] > 240 && p[1] < 15 && p[2] < 15) count++; }return count; };
  const image = alpha => ({ width: 1, height: 1, data: new Uint8Array([255, 0, 0, alpha]) });
  const panel = (extra = {}) => ({ id: 'caption', anchor: [0, 0, 0], size: [2, 1], imageRevision: 0, image: image(128), ...extra });
  const frame = (worldPanels, extra = {}) => ({ vertices: new Float32Array(), camera: { eye: [0, 0, 4], target: [0, 0, 0], fov: 54 }, water: false, time: 0, worldPanels, ...extra });
  const draw = async value => { await renderer.renderAsync(value, { timeoutMs: 5000 });return read(); };
  try {
    renderer = await api.createNativeSceneRenderer({ canvas, navigator, worldPanels: true });
    const background = await draw(frame([])), base = pixel(background);
    const translucent = pixel(await draw(frame([panel()])));
    check('true half-alpha composite', close(translucent, base.map((value, index) => (index === 0 ? 128 : 0) + value * 127 / 255)));
    check('transparent pixels preserve the world', close(pixel(await draw(frame([panel({ imageRevision: 1, image: image(0) })]))), base));
    check('opacity multiplies alpha once', close(pixel(await draw(frame([panel({ imageRevision: 2, image: image(255), opacity: .5 })]))), base.map((value, index) => (index === 0 ? 127.5 : 0) + value * .5)));
    const solid = panel({ imageRevision: 3, image: image(255) });
    const near = redWidth(await draw(frame([solid]))), uploads = renderer.getSnapshot().worldPanels.uploads;
    const far = redWidth(await draw(frame([solid], { camera: { eye: [0, 0, 8], target: [0, 0, 0], fov: 54 } })));
    check('physical size changes with distance', near > 0 && far > 0 && near / far > 1.8 && near / far < 2.2);
    const turned = redWidth(await draw(frame([solid], { camera: { eye: [4, 0, 0], target: [0, 0, 0], fov: 54 } })));
    check('billboards face the same scene camera', Math.abs(turned - near) <= 4);
    check('camera changes reuse the image revision', renderer.getSnapshot().worldPanels.uploads === uploads);
    const anchored = await draw(frame([{ ...solid, anchorUv: [.5, 1] }]));
    check('bottom anchor extends upward in world space', close(pixel(anchored, canvas.width / 2, canvas.height / 2 - 20), [255, 0, 0]) && close(pixel(anchored, canvas.width / 2, canvas.height / 2 + 20), pixel(background, canvas.width / 2, canvas.height / 2 + 20)));
    const corners = [[-1, -1, 1], [1, -1, 1], [-1, 1, 1], [-1, 1, 1], [1, -1, 1], [1, 1, 1]];
    const vertices = new Float32Array(corners.flatMap(position => [...position, 0, 0, 1, .1, .4, .1, .7, 0, 0]));
    const occluder = pixel(await draw(frame([], { vertices })));
    check('world labels obey scene depth', close(pixel(await draw(frame([panel({ image: image(255) })], { vertices }))), occluder));
    check('overlay icons retain world placement over scenery', close(pixel(await draw(frame([panel({ image: image(255), depth: 'overlay' })], { vertices }))), [255, 0, 0]));
    check('omitted snapshot removes prior speech pixels', close(pixel(await draw(frame(undefined, { vertices }))), occluder));
    check('removed images release active byte accounting', renderer.getSnapshot().worldPanels.active === 0 && renderer.getSnapshot().worldPanels.textureBytes === 0);
    for (let revision = 0; revision < 12; revision++) await draw(frame([panel({ imageRevision: revision, image: image(revision % 2 ? 128 : 255) })]));
    check('repeated speech updates retain bounded active resources', renderer.getSnapshot().worldPanels.active === 1 && renderer.getSnapshot().worldPanels.textureBytes === 4);
    check('GPU validation remains clean', errors.length === 0);
    return { checks, passed: checks.length, adapter: adapterInfo, backend: renderer.getSnapshot().backend, readbackOnlyInstrumentation: true, fixtureOnly: true, framePacingQualified: false, phoneQualified: false };
  } finally { if (ownedQueue && originalSubmit) ownedQueue.submit = originalSubmit;readback?.destroy();renderer?.destroy();context.configure = configure;for (const device of devices) device.destroy(); }
}
