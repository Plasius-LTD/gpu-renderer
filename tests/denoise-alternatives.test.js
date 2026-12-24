import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolveGuidedDenoise} from '../src/wavefront-guided-denoise.js';
import {guidedDenoiseSources} from '../src/wavefront-guided-denoise-variants.js';
import {alternativeSources,patchAlternativeRuntime,ALTERNATIVES} from './fixtures/denoise-alternatives.js';

const config=resolveGuidedDenoise({width:128,height:128,'renderer.denoise.guidedSpatial.enabled':true,'renderer.denoise.compactKernel.enabled':true,'renderer.denoise.specularSpatial.enabled':true,'renderer.denoise.transmissionSpatial.enabled':true,guidedSpatialDenoise:{passes:6,demodulateAlbedo:true}});
test('reference experiment preserves both production shader sources exactly',()=>{
 assert.deepEqual(alternativeSources(config,'reference'),guidedDenoiseSources(config));
});
test('experimental methods are bounded and require compact kernels',()=>{
 assert.throws(()=>alternativeSources(config,'unknown'),/Unknown/);
 assert.throws(()=>alternativeSources({...config,compactKernel:false},'separable'),/compact/);
 assert.deepEqual(ALTERNATIVES,['reference','arithmetic','separable','combined']);
});
test('arithmetic variant retains sample, edge, identity and transport guards',()=>{
 const original=guidedDenoiseSources(config),value=alternativeSources(config,'arithmetic');
 assert.equal(value.capture,original.capture);
 assert.match(value.filter,/normal_power_64\(normalDot\)/);
 assert.doesNotMatch(value.filter,/pow\(normalDot,64\.0\)/);
 for(const guard of ['!valid_pixel(p)','normalDot < 0.9','normalDot < 0.98','textureLoad(surfaceIdentity,p,0)','abs(rangeDelta)','quantizeToF16(color.xyz)'])assert.ok(value.filter.includes(guard));
});
test('separable approximation changes diffuse offsets only and pairs spatial radii',()=>{
 const shader=alternativeSources(config,'separable').filter;
 assert.match(shader,/if \(!specular &&/);
 assert.match(shader,/select\(diffuseStep,1,specular\)/);
 for(let pass=0;pass<6;pass++){
  const step=2**pass,vertical=(step&42)!==0;
  assert.equal(vertical?step/2:step,2**(2*Math.floor(pass/2)));
 }
 assert.equal(alternativeSources(config,'separable').capture,guidedDenoiseSources(config).capture);
});
test('combined method contains both independent transformations without modifying capture',()=>{
 const value=alternativeSources(config,'combined');
 assert.match(value.filter,/normal_power_64/);assert.match(value.filter,/diffuseStep/);
 assert.equal(value.capture,guidedDenoiseSources(config).capture);
});
test('fixture runtime injection fails closed on source drift and is opt-in',()=>{
 const source=readFileSync(new URL('../src/wavefront-guided-denoise.js',import.meta.url),'utf8');
 const result=patchAlternativeRuntime(source);
 assert.match(result,/options.laboratoryAlternative\?\?'reference'/);
 assert.throws(()=>patchAlternativeRuntime(result),/seam/);
 assert.throws(()=>patchAlternativeRuntime(source.replace('guidedDenoiseSources(memory)','unknown(memory)')),/seam/);
 assert.ok(!source.includes('laboratoryAlternative'));
});
