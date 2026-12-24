import {guidedDenoiseSources} from '../../src/wavefront-guided-denoise-variants.js';

// Laboratory only: no production selector, runtime export or dependency.
export const ALTERNATIVES=Object.freeze(['reference','arithmetic','separable','combined']);
function once(source,before,after){
 if(source.split(before).length!==2)throw Error('Alternative denoise source seam changed');
 return source.replace(before,after);
}
export function alternativeSources(config,method='reference'){
 if(!ALTERNATIVES.includes(method))throw Error('Unknown denoise alternative');
 const sources=guidedDenoiseSources(config);
 if(method==='reference')return sources;
 if(!config.compactKernel)throw Error('Denoise alternatives require compact kernels');
 let filter=sources.filter;
 if(method==='arithmetic'||method==='combined'){
  filter=once(filter,'fn kernel(offset:i32)',`fn normal_power_64(value:f32)->f32 {
  let p2=value*value;let p4=p2*p2;let p8=p4*p4;
  let p16=p8*p8;let p32=p16*p16;return p32*p32;
}
fn kernel(offset:i32)`);
  filter=once(filter,'pow(normalDot,64.0)','normal_power_64(normalDot)');
  filter=once(filter,'exp(-dot(colorDelta,colorDelta)/0.01)\n        *exp(-depthDelta/max(depthLimit,0.00001))',
   'exp(-dot(colorDelta,colorDelta)/0.01-depthDelta/max(depthLimit,0.00001))');
 }
 if(method==='separable'||method==='combined'){
  const specular=config.specularSpatial?'specular':'false';
  const original=config.specularSpatial?'select(i32(settings.step),1,specular)':'i32(settings.step)';
  filter=once(filter,`let offset=vec2<i32>(x,y)*${original};`,`
      // Paired axes/radii 1,1,4,4,16,16. This is an approximation because
      // guided bilateral weights depend on the current reconstructed signal.
      let vertical=(settings.step & 42u) != 0u;
      if (!${specular} && ((vertical && x!=0) || (!vertical && y!=0))) {continue;}
      let diffuseStep=i32(select(settings.step,settings.step/2u,vertical));
      let offset=vec2<i32>(x,y)*select(diffuseStep,1,${specular});`);
 }
 return {...sources,filter};
}

// Test-server injection reuses the production resource lifecycle and ABI.
// The built npm package never imports this file or exposes the laboratory key.
export function patchAlternativeRuntime(source){
 source=once(source,"import {guidedDenoiseSources} from './wavefront-guided-denoise-variants.js';",
  "import {alternativeSources} from '/__lab/denoise-alternatives.mjs';");
 return once(source,'guidedDenoiseSources(memory)',"alternativeSources(memory,options.laboratoryAlternative??'reference')");
}
