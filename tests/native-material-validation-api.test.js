import test from 'node:test';
import assert from 'node:assert/strict';
import * as renderer from '../src/index.js';

test('shared authors use the same native material validation before allocating a GPU', () => {
  assert.equal(typeof renderer.validateNativeSurfaceMaterials,'function');
  assert.doesNotThrow(()=>renderer.validateNativeSurfaceMaterials([{clearcoat:.7}]));
  assert.throws(()=>renderer.validateNativeSurfaceMaterials([{clearcoat:2}]),/clearcoat/);
  assert.throws(()=>renderer.validateNativeSurfaceMaterials([{baseColor:{width:1,height:1,data:new Uint8Array(3)}}]),/RGBA8/);
});

test('native surface alpha is explicit, bounded and defaults to legacy opaque',()=>{
 assert.doesNotThrow(()=>renderer.validateNativeSurfaceMaterials([{alphaMode:'blend',opacity:.4},{baseColor:{width:1,height:1,data:new Uint8Array([255,255,255,0])}}]));
 for(const material of [{alphaMode:'transmission'},{opacity:.5},{alphaMode:'opaque',opacity:0},{alphaMode:'blend',opacity:NaN},{alphaMode:'blend',opacity:-1},{alphaMode:'blend',opacity:1.1}]){
  assert.throws(()=>renderer.validateNativeSurfaceMaterials([material]),/alphaMode|opacity/);
 }
});
