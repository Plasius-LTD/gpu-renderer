import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeWgslSource} from '@plasius/gpu-shader/node';
import {resolveGuidedDenoise} from '../src/wavefront-guided-denoise.js';
import {guidedDenoiseSources} from '../src/wavefront-guided-denoise-variants.js';
import {createSpecularProbe,probeHitClassification} from './fixtures/specular-denoise-probe.js';
import {WAVEFRONT_SHADER_KERNELS_WGSL} from '../src/wavefront-shader-kernels.js';

const parent='renderer.denoise.guidedSpatial.enabled',spec='renderer.denoise.specularSpatial.enabled';
const glass='renderer.denoise.transmissionSpatial.enabled',early='renderer.denoise.finalizeSpecularEarly.enabled';
const args={[parent]:true,[spec]:true,width:1920,height:1080,scratchView:{}};
test('transmission and early completion require their parents and allocate no extra texture',()=>{
 const baseline=resolveGuidedDenoise(args);
 assert.equal(baseline.transmissionSpatial,false);assert.equal(baseline.finalizeSpecularEarly,false);
 assert.deepEqual(resolveGuidedDenoise({...args,[parent]:false,[glass]:true,[early]:true}),{enabled:false,additionalBytes:0});
 const inactive=resolveGuidedDenoise({...args,[spec]:false,[glass]:true,[early]:true});
 assert.equal(inactive.transmissionSpatial,false);assert.equal(inactive.finalizeSpecularEarly,false);
 assert.deepEqual(guidedDenoiseSources(inactive),guidedDenoiseSources(resolveGuidedDenoise({...args,[spec]:false})));
 for(const name of [glass,early]){
  const enabled=resolveGuidedDenoise({...args,featureFlags:{enabled:{[name]:true}}});
  assert.equal(enabled.additionalBytes,baseline.additionalBytes);
 }
});
test('canonical transmission is admitted only explicitly; rejected and alpha hits stay excluded',()=>{
 const prior=guidedDenoiseSources(resolveGuidedDenoise(args));
 assert.deepEqual(guidedDenoiseSources(resolveGuidedDenoise({...args,[glass]:false,[early]:false})),prior);
 const sources=guidedDenoiseSources(resolveGuidedDenoise({...args,[glass]:true}));
 assert.match(sources.capture,/hit.hitType == 3u && optical/);
 assert.match(sources.capture,/hit.material.z >= 0.999/);
 assert.match(sources.capture,/all\(hit.emission.xyz <= vec3<f32>\(0.0\)\)/);
 assert.equal(analyzeWgslSource(sources.capture,'capture').bindings.length,7);
 const p=createSpecularProbe(),words=new Uint32Array(p.hits.buffer);
 assert.equal(words[2],3,'glass fixture must reproduce canonical transmission hit type');
 assert.equal(words[24*128*60+2],0);
 assert.equal(words[(100*128+32)*60+2],2,'miss must use canonical miss type');
 assert.equal(words[(100*128+112)*60+2],5,'unresolved optical position stays protected');
 assert.match(probeHitClassification(WAVEFRONT_SHADER_KERNELS_WGSL),/hitType = 3u/);
 assert.match(probeHitClassification(WAVEFRONT_SHADER_KERNELS_WGSL),/hitType = 5u/);
 assert.throws(()=>probeHitClassification(''),/seam changed/);
});
test('early finalization only specializes matching final-output parity with explicit f16 staging',()=>{
 for(let total=1;total<=6;total++)for(let local=1;local<=3;local++){
  const config=resolveGuidedDenoise({...args,[early]:true,'renderer.denoise.compactKernel.enabled':true,guidedSpatialDenoise:{passes:total,demodulateAlbedo:true,specular:{passes:local}}});
  const actual=guidedDenoiseSources(config).filter;
  const reference=guidedDenoiseSources({...config,finalizeSpecularEarly:false}).filter;
  const admitted=total>local&&total%2===local%2;
  if(!admitted){assert.equal(actual,reference);continue;}
  assert.match(actual,/Early finalized specular pixels already occupy the final output/);
  assert.match(actual,/guided_value\(pixel,vec4<f32>\(quantizeToF16\(color.xyz\),color.w\)\)/);
  assert.equal(analyzeWgslSource(actual,'early-filter').bindings.length,9);
 }
 const legacy=resolveGuidedDenoise({...args,[early]:true,guidedSpatialDenoise:{passes:3,specular:{passes:1}}});
 assert.equal(guidedDenoiseSources(legacy).filter,guidedDenoiseSources({...legacy,finalizeSpecularEarly:false}).filter);
});
