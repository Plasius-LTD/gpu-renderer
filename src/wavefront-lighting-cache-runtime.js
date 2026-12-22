import { lightingCacheOptions, createLightingCacheFrameState } from './wavefront-lighting-cache.js';
import { withLightingCaches, lightingCacheCopyWgsl } from './wavefront-lighting-cache-shader.js';

const check = (condition, message) => { if (!condition) throw new Error(message); };
const STAT_NAMES = ['shadowQueries', 'shadowHits', 'shadowInserts', 'shadowInsertMisses', 'diffuseEligible', 'diffuseHits', 'diffuseNewCells', 'diffuseObservations', 'diffuseSpreadVetoes', 'diffuseCollisions', 'diffuseInvalid', 'diffuseMisses'];

/** Internal experimental GPU integration. Callers own scene epochs and frame success. */
export async function createLightingCacheRuntime({ device, source, traceLayoutDescriptor, options, wait = p => p, usage = globalThis.GPUBufferUsage, shaderStage = globalThis.GPUShaderStage }) {
  const config = lightingCacheOptions(options, device.limits);
  if (!config.enabled) return { enabled: false, reason: config.reason, memoryBytes: 0, destroy() {} };
  const buffers = [];
  const make = (label, size, flags) => { const b = device.createBuffer({ label, size, usage: flags }); buffers.push(b); return b; };
  let state = createLightingCacheFrameState(), token = null, mode = 0, disposed = false;
  try {
    const layout = device.createBindGroupLayout({ label: 'lighting-cache-bindings', entries: [
      { binding: 0, visibility: shaderStage.COMPUTE, buffer: { type: 'storage' } },
      { binding: 1, visibility: shaderStage.COMPUTE, buffer: { type: 'uniform' } },
    ] });
    check(traceLayoutDescriptor?.entries?.some(e => e.binding === 3 && e.buffer), 'Missing canonical accumulation binding');
    const traceLayout = device.createBindGroupLayout({ ...traceLayoutDescriptor, label: 'lighting-cache-trace-layout', entries: traceLayoutDescriptor.entries.filter(e => e.binding !== 3) });
    const pipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [traceLayout, layout] });
    const shader = withLightingCaches(source);
    const module = device.createShaderModule({ label: 'experimental-lighting-caches', code: shader });
    const info = await wait(module.getCompilationInfo());
    const errors = info.messages.filter(m => m.type === 'error');
    check(!errors.length, `Lighting cache WGSL failed: ${errors.map(m => `${m.lineNum}:${m.linePos} ${m.message}`).join('; ')}`);
    const pipelines = {};
    for (const entryPoint of ['resolveSurfaceRecords', 'reserveDiffuseLightingCells', 'collectDiffuseLightingCells']) {
      pipelines[entryPoint] = await wait(device.createComputePipelineAsync({ label: `lighting-cache-${entryPoint}`, layout: pipelineLayout, compute: { module, entryPoint } }));
    }
    const copySource = lightingCacheCopyWgsl();
    const copyModule = device.createShaderModule({ label: 'lighting-cache-copy', code: copySource });
    const copyPipeline = await wait(device.createComputePipelineAsync({ label: 'lighting-cache-copy', layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }), compute: { module: copyModule, entryPoint: 'copyLightingCacheBank' } }));
    const copyGroups = Math.ceil(config.markOffset / 256);
    const copyWidth = Math.min(copyGroups, device.limits.maxComputeWorkgroupsPerDimension ?? 65535);
    const arena = make('lighting-cache-arena', 2 * config.bankBytes, usage.STORAGE | usage.COPY_SRC | usage.COPY_DST);
    const diagnostic = make('lighting-cache-diagnostic', 256, usage.STORAGE | usage.COPY_DST);
    const uniform = make('lighting-cache-config', 256, usage.UNIFORM | usage.COPY_DST);
    const groups = [0, 1].map(read => device.createBindGroup({ layout, entries: [
      { binding: 0, resource: { buffer: arena } },
      { binding: 1, resource: { buffer: uniform } },
    ] }));
    let last = null, publishedBank = 0;
    const active = () => check(!disposed && token !== null, 'No active lighting cache frame');
    return {
      enabled: true, config, pipelines, pipelineLayout, source: shader, copySource, memoryBytes: config.bytes,
      createTraceGroup(entries) { return device.createBindGroup({ layout: traceLayout, entries: entries.filter(e => e.binding !== 3) }); },
      get bindGroup() { active(); return groups[token.read]; },
      get flags() { return mode; },
      get evidence() { return last; },
      beginFrame({ epochs, diffuse = config.diffuse, staticShadows = config.staticShadows, diagnostics = false, reset = false } = {}) {
        check(!disposed && !token, 'Lighting cache disposed or frame active');
        check(typeof diffuse === 'boolean' && typeof staticShadows === 'boolean' && typeof diagnostics === 'boolean' && typeof reset === 'boolean', 'Cache frame flags must be boolean');
        check((!diffuse || config.diffuse) && (!staticShadows || config.staticShadows), 'Requested cache was not allocated');
        if (reset) { state.dispose(); state = createLightingCacheFrameState(); }
        mode = Number(diffuse) | (Number(staticShadows) << 1);
        // Do not mix training observations from different cache combinations.
        token = state.begin({ ...epochs, transport: `${epochs?.transport ?? ''}|lighting-cache-mode:${mode}` });
        // Validate the original epoch as well; a generated suffix is not evidence.
        try {
          const validation = createLightingCacheFrameState(); validation.abort(validation.begin(epochs)); validation.dispose();
          const data = new ArrayBuffer(256), u = new Uint32Array(data), f = new Float32Array(data);
          u.set([mode, config.diffuseOffset, config.shadowOffset, config.markOffset, config.diffuseEntries, config.shadowEntries, config.minimumObservations, config.maximumObservations]);
          f.set([config.cellSize, config.normalBins, config.roughnessFloor, config.baseColourFloor, config.relativeError, config.absoluteError], 8);
          u.set([token.generation, Number(diagnostics), config.tilePixels, 0], 16);
          u.set([token.read * config.bankBytes / 4, token.write * config.bankBytes / 4, copyWidth, 0], 20);
          device.queue.writeBuffer(uniform, 0, data);
          const encoder = device.createCommandEncoder({ label: 'lighting-cache-frame-begin' });
          if (token.clear) { encoder.clearBuffer(arena); }
          else {
            const pass = encoder.beginComputePass({ label: 'lighting-cache-bank-copy' });
            pass.setPipeline(copyPipeline); pass.setBindGroup(0, groups[token.read]);
            pass.dispatchWorkgroups(copyWidth, Math.ceil(copyGroups / copyWidth)); pass.end();
          }
          encoder.clearBuffer(arena, token.write * config.bankBytes, 256);
          device.queue.submit([encoder.finish()]);
          last = { cold: token.clear, flags: mode, generation: token.generation, allocatedBytes: config.bytes, diagnostics, published: false };
        } catch (error) { state.abort(token); token = null; throw error; }
        return last;
      },
      beginTile(encoder, pixels) {
        active(); check(Number.isInteger(pixels) && pixels > 0 && pixels <= config.tilePixels, 'Cache tile capacity exceeded');
        if (mode & 1) encoder.clearBuffer(arena, token.write * config.bankBytes + config.markOffset * 4, config.tilePixels * 64);
      },
      collectTile(encoder, traceGroup, offsets, pixels) {
        active(); check(Number.isInteger(pixels) && pixels > 0 && pixels <= config.tilePixels, 'Cache tile capacity exceeded');
        if (!(mode & 1)) return;
        // Separate dispatches publish keys before any accumulation can read them.
        for (const entry of ['reserveDiffuseLightingCells', 'collectDiffuseLightingCells']) {
          const pass = encoder.beginComputePass({ label: entry });
          pass.setPipeline(pipelines[entry]); pass.setBindGroup(0, traceGroup, offsets); pass.setBindGroup(1, groups[token.read]);
          pass.dispatchWorkgroups(Math.ceil(pixels / 64)); pass.end();
        }
      },
      completeFrame() { active(); publishedBank = token.write; state.complete(token); token = null; last.published = true; },
      abortFrame() { if (token) { state.abort(token); token = null; } },
      async readStatistics(readBuffer) {
        check(!disposed && token === null && last?.published && last.diagnostics, 'Statistics require a completed diagnostic frame');
        const encoder = device.createCommandEncoder({ label: 'lighting-cache-statistics' });
        encoder.copyBufferToBuffer(arena, publishedBank * config.bankBytes, diagnostic, 0, 256);
        device.queue.submit([encoder.finish()]);
        const values = new Uint32Array(await readBuffer(diagnostic, 256));
        return Object.fromEntries(STAT_NAMES.map((name, i) => [name, values[i]]));
      },
      destroy() { if (disposed) return; disposed = true; state.dispose(); token = null; for (const b of buffers) b.destroy(); },
    };
  } catch (error) { state.dispose(); for (const b of buffers) b.destroy(); throw error; }
}
