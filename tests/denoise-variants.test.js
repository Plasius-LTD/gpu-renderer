import test from 'node:test';import assert from 'node:assert/strict';
import {analyzeWgslSource} from '@plasius/gpu-shader/node';
import {resolveGuidedDenoise,createGuidedSpatialDenoiser} from '../src/wavefront-guided-denoise.js';
import {GUIDED_CAPTURE_WGSL,GUIDED_FILTER_WGSL} from '../src/wavefront-guided-denoise-shader.js';
import {guidedDenoiseSources} from '../src/wavefront-guided-denoise-variants.js';
const parent='renderer.denoise.guidedSpatial.enabled',compact='renderer.denoise.compactKernel.enabled',specular='renderer.denoise.specularSpatial.enabled';
const args={[parent]:true,width:3840,height:2160,scratchView:{}};
test('independent denoise flags preserve legacy allocation and bound extended configuration',()=>{
 assert.equal(resolveGuidedDenoise({...args,[parent]:false,[compact]:true,[specular]:true}).additionalBytes,0);
 const base=resolveGuidedDenoise(args);assert.equal(base.compactKernel,false);assert.equal(base.specularSpatial,false);
 const c=resolveGuidedDenoise({...args,[compact]:true,guidedSpatialDenoise:{passes:6}});assert.equal(c.passes,6);assert.equal(c.textureBytes,base.textureBytes);
 const s=resolveGuidedDenoise({...args,featureFlags:{[specular]:true}});assert.equal(s.textureBytes-base.textureBytes,3840*2160*4);assert.ok(s.additionalBytes<s.maximumAdditionalBytes);
 assert.throws(()=>resolveGuidedDenoise({...args,guidedSpatialDenoise:{passes:6}}));
 for(const specularOptions of [{passes:0},{passes:4},{maximumBlend:1.1},{rangeSigma:0},{rangeSigma:NaN}])assert.throws(()=>resolveGuidedDenoise({...args,[specular]:true,guidedSpatialDenoise:{specular:specularOptions}}));
});
test('default shaders remain byte exact; enabled variants retain reflected ABI and bounded identity',()=>{
 assert.deepEqual(guidedDenoiseSources(resolveGuidedDenoise(args)),{capture:GUIDED_CAPTURE_WGSL,filter:GUIDED_FILTER_WGSL});
 for(const flags of [{[compact]:true},{[specular]:true},{[compact]:true,[specular]:true}]){
  const m=resolveGuidedDenoise({...args,...flags}),sources=guidedDenoiseSources(m);
  const cb=analyzeWgslSource(sources.capture,'capture').bindings,fb=analyzeWgslSource(sources.filter,'filter').bindings;
  assert.equal(cb.length,m.specularSpatial?7:6);assert.equal(fb.length,m.specularSpatial?9:8);
  if(m.specularSpatial){assert.match(sources.capture,/hit.objectId < 65535u/);assert.match(sources.capture,/hit.materialRefId == 0xffffffffu/);assert.match(sources.filter,/textureLoad\(surfaceIdentity,p,0\).x !=/);assert.match(sources.filter,/!is_specular\(albedo\)/);}
  if(m.compactKernel){assert.match(sources.filter,/var y=-1i;y<=1i/);assert.doesNotMatch(sources.filter,/var y=-2i;y<=2i/);}
 }
});
test('optional identity resource is bound to capture/filter only and always cleaned',async()=>{
 const resources=[],layouts=[],shaders=[];const device={limits:{maxTextureDimension2D:8192},queue:{writeBuffer(){}},createTexture:d=>{const t={...d,createView:()=>({label:d.label}),destroy(){t.destroyed=true;}};resources.push(t);return t;},createBuffer:d=>{const t={...d,destroy(){t.destroyed=true;}};resources.push(t);return t;},createShaderModule:d=>{shaders.push(d);return{getCompilationInfo:async()=>({messages:[]})};},createBindGroupLayout:d=>{layouts.push(d);return d;},createPipelineLayout:d=>d,createComputePipelineAsync:async d=>d,createBindGroup:d=>d};
 const constants={texture:{STORAGE_BINDING:1,TEXTURE_BINDING:2,COPY_SRC:4,COPY_DST:8},buffer:{UNIFORM:1,COPY_DST:2},shader:{COMPUTE:4}};
 const d=await createGuidedSpatialDenoiser(device,constants,{...args,[compact]:true,[specular]:true,guidedSpatialDenoise:{passes:6},pixelState:{},frameBuffer:{},hitBuffer:{},rayBuffer:{},counterBuffer:{},inputView:{},outputView:{}});
 assert.ok(d.identityTexture);assert.equal(resources.find(t=>t.format==='r32uint').size.width,3840);
 assert.equal(layouts[0].entries.at(-1).storageTexture.format,'r32uint');assert.equal(layouts[1].entries.find(e=>e.binding===8).texture.sampleType,'uint');assert.ok(!layouts[2].entries.some(e=>e.binding===8));
 assert.equal(shaders.length,2);d.destroy();assert.ok(resources.every(t=>t.destroyed));
});
