// Named local presets; the internal renderer controls remain independently configurable.
export function roomDenoiseSettings(value) {
 const experiments={
  'guided-compact':{'renderer.denoise.compactKernel.enabled':true},
  'guided-specular':{'renderer.denoise.specularSpatial.enabled':true},
  'guided-combined':{'renderer.denoise.compactKernel.enabled':true,'renderer.denoise.specularSpatial.enabled':true},
  'guided-glass':{'renderer.denoise.compactKernel.enabled':true,'renderer.denoise.specularSpatial.enabled':true,'renderer.denoise.transmissionSpatial.enabled':true},
  'guided-glass-five':{'renderer.denoise.compactKernel.enabled':true,'renderer.denoise.specularSpatial.enabled':true,'renderer.denoise.transmissionSpatial.enabled':true},
  'guided-glass-fast':{'renderer.denoise.compactKernel.enabled':true,'renderer.denoise.specularSpatial.enabled':true,'renderer.denoise.transmissionSpatial.enabled':true,'renderer.denoise.finalizeSpecularEarly.enabled':true},
 };
 if(Object.hasOwn(experiments,value)){
  const flags=Object.freeze(experiments[value]);
  const passes=value==='guided-glass-five'?5:flags['renderer.denoise.compactKernel.enabled']?6:5;
  return Object.freeze({enabled:true,flags,options:Object.freeze({passes,demodulateAlbedo:true})});
 }
 if(!['off','guided','guided-low-spp'].includes(value))throw new RangeError('Unknown guided denoise preset');
 return Object.freeze({enabled:value!=='off',options:Object.freeze(value==='guided-low-spp'?{passes:5,demodulateAlbedo:true}:{})});
}
