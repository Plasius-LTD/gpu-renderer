/** Experimental cache policy. Not enabled by any production renderer path. */
export const LIGHTING_CACHE_FLAGS = Object.freeze({
  diffuse: 'renderer.lighting.diffuseCache.enabled',
  staticShadows: 'renderer.lighting.staticShadowCache.enabled',
});

export const LIGHTING_CACHE_LAYOUT = Object.freeze({ headerWords: 64, diffuseWords: 24, shadowWords: 32, markWords: 16 });

const requireValue = (condition, message) => { if (!condition) throw new RangeError(message); };
export function lightingCacheOptions(input = {}, limits = {}) {
  const o = {
    diffuse: false, staticShadows: false, diagnostics: false,
    diffuseEntries: 262144, shadowEntries: 262144, tilePixels: 16384,
    cellSize: 0.04, normalBins: 1023, minimumObservations: 8, maximumObservations: 65536,
    relativeError: 0.2, absoluteError: 0.002, roughnessFloor: 0.85, baseColourFloor: 0.05,
    allocationCapBytes: 128 * 1024 ** 2, ...input,
  };
  for (const k of ['diffuse', 'staticShadows', 'diagnostics']) requireValue(typeof o[k] === 'boolean', `${k} must be boolean`);
  for (const k of ['diffuseEntries', 'shadowEntries']) requireValue(Number.isInteger(o[k]) && o[k] > 0 && o[k] <= 2 ** 24 && (o[k] & (o[k] - 1)) === 0, `${k} must be a bounded power of two`);
  for (const k of ['tilePixels', 'normalBins', 'minimumObservations', 'maximumObservations', 'allocationCapBytes']) requireValue(Number.isSafeInteger(o[k]) && o[k] > 0 && o[k] <= 0xffffffff, `${k} must be a positive u32`);
  for (const k of ['cellSize', 'baseColourFloor']) requireValue(Number.isFinite(o[k]) && o[k] > 0, `${k} must be positive`);
  for (const k of ['relativeError', 'absoluteError', 'roughnessFloor']) requireValue(Number.isFinite(o[k]) && o[k] >= 0 && o[k] <= 1, `${k} must be in [0, 1]`);
  requireValue(o.baseColourFloor <= 1 && o.normalBins <= 32767 && o.maximumObservations <= 2 ** 20, 'Unsupported cache precision');
  requireValue(o.minimumObservations <= o.maximumObservations, 'Minimum observations exceed maximum');
  const flags = Number(o.diffuse) | (Number(o.staticShadows) << 1);
  const diffuseOffset = LIGHTING_CACHE_LAYOUT.headerWords;
  const shadowOffset = diffuseOffset + (o.diffuse ? o.diffuseEntries * LIGHTING_CACHE_LAYOUT.diffuseWords : 0);
  const markOffset = shadowOffset + (o.staticShadows ? o.shadowEntries * LIGHTING_CACHE_LAYOUT.shadowWords : 0);
  const bankBytes = flags ? (markOffset + (o.diffuse ? o.tilePixels * LIGHTING_CACHE_LAYOUT.markWords : 0)) * 4 : 0;
  const requestedBytes = flags ? 2 * bankBytes + 512 : 0;
  let reason = flags ? null : 'disabled';
  if (requestedBytes > o.allocationCapBytes) reason = 'allocation-cap-exceeded';
  if (2 * bankBytes > Math.min(limits.maxBufferSize ?? Infinity, limits.maxStorageBufferBindingSize ?? Infinity)) reason = 'device-buffer-limit-exceeded';
  if (flags && (limits.maxStorageBuffersPerShaderStage ?? 10) < 10) reason = 'device-storage-binding-limit-exceeded';
  const enabled = flags !== 0 && reason === null;
  return Object.freeze({ ...o, flags, enabled, reason, diffuseOffset, shadowOffset, markOffset, bankBytes, requestedBytes, bytes: enabled ? requestedBytes : 0 });
}

function epochKey(epochs) {
  return JSON.stringify(['geometry', 'materials', 'lighting', 'transport', 'sampling'].map(k => {
    const v = epochs?.[k];
    requireValue((typeof v === 'string' && v.length > 0) || (Number.isSafeInteger(v) && v >= 0), `Missing or invalid ${k} epoch`);
    return v;
  }));
}

/** No partially rendered frame is ever promoted. Tokens cannot be replayed. */
export function createLightingCacheFrameState() {
  let bank = 0, revision = null, generation = 0, current = null, disposed = false;
  const validate = token => requireValue(current !== null && current === token, 'No matching active cache frame');
  return {
    begin(epochs) {
      requireValue(!disposed, 'Cache is disposed');
      requireValue(!current, 'Cache frame already active');
      const key = epochKey(epochs);
      const clear = revision !== key || generation === 0xffffffff;
      if (clear) revision = null;
      generation = generation === 0xffffffff ? 1 : generation + 1;
      current = Object.freeze({ read: bank, write: 1 - bank, generation, clear, key });
      return current;
    },
    complete(token) { validate(token); bank = token.write; revision = token.key; current = null; },
    abort(token) { validate(token); current = null; },
    dispose() { disposed = true; revision = null; current = null; },
  };
}
