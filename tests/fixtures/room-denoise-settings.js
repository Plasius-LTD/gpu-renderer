// Named local presets; the internal renderer controls remain independently configurable.
export function roomDenoiseSettings(value) {
 if(!['off','guided','guided-low-spp'].includes(value))throw new RangeError('Unknown guided denoise preset');
 return Object.freeze({enabled:value!=='off',options:Object.freeze(value==='guided-low-spp'?{passes:5,demodulateAlbedo:true}:{})});
}
