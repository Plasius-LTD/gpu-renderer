import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveGuidedDenoise,createGuidedSpatialDenoiser} from '../src/wavefront-guided-denoise.js';

const constants={texture:{STORAGE_BINDING:1,TEXTURE_BINDING:2,COPY_SRC:4,COPY_DST:8},buffer:{UNIFORM:1,COPY_DST:2},shader:{COMPUTE:4}};
const args={width:32,height:32,'renderer.denoise.guidedSpatial.enabled':true,inputView:{id:'raw'},outputView:{id:'display'},scratchView:{id:'borrowed-a'},pixelState:{},frameBuffer:{},hitBuffer:{},rayBuffer:{},counterBuffer:{}};
function fakeDevice(){
 const writes=[],passes=[],resources=[];
 const device={limits:{maxTextureDimension2D:8192},queue:{writeBuffer:(_b,_o,v)=>writes.push(new Uint32Array(v.buffer.slice(0)))},
 createTexture:d=>{const r={...d,createView:()=>({id:d.label}),destroy(){r.destroyed=true;}};resources.push(r);return r;},
 createBuffer:d=>{const r={...d,destroy(){r.destroyed=true;}};resources.push(r);return r;},
 createShaderModule:d=>({...d,getCompilationInfo:async()=>({messages:[]})}),
 createBindGroupLayout:d=>d,createPipelineLayout:d=>d,createComputePipelineAsync:async d=>d,createBindGroup:d=>d};
 const encoder={beginComputePass:d=>{const r={...d};passes.push(r);return{setPipeline:p=>{r.pipeline=p.compute.entryPoint;},setBindGroup:(_i,g,offsets)=>{r.group=g;r.offset=offsets[0];},dispatchWorkgroups(){},end(){}};}};
 return {device,encoder,writes,passes,resources};
}
test('guided pass configuration preserves defaults and validates bounded controls before allocation',()=>{
 const base=resolveGuidedDenoise(args);assert.equal(base.passes,3);assert.equal(base.demodulateAlbedo,false);assert.equal(base.uniformBytes,1024);
 for(const passes of [1,2,4,5]){const c=resolveGuidedDenoise({...args,guidedSpatialDenoise:{passes,demodulateAlbedo:true}});assert.equal(c.passes,passes);assert.equal(c.uniformBytes,(passes+1)*256);assert.equal(c.additionalBytes,32*32*20+c.uniformBytes);}
 for(const passes of [0,6,1.5,NaN,Infinity,'5'])assert.throws(()=>resolveGuidedDenoise({...args,guidedSpatialDenoise:{passes}}));
 for(const demodulateAlbedo of [1,null,'true'])assert.throws(()=>resolveGuidedDenoise({...args,guidedSpatialDenoise:{demodulateAlbedo}}));
 assert.throws(()=>resolveGuidedDenoise({...args,guidedSpatialDenoise:{passes:5,maximumAdditionalBytes:32*32*20+1024}}));
});
test('every pass count resolves the actual final texture and blends only on its last configured step',async()=>{
 for(const count of [1,2,3,4,5]){
  const f=fakeDevice(),d=await createGuidedSpatialDenoiser(f.device,constants,{...args,guidedSpatialDenoise:{passes:count,demodulateAlbedo:true}});
  const expected=count%2?args.scratchView:{id:'guided-denoise.scratch-b'};
  assert.deepEqual(d.filteredView,expected);
  const payload=f.writes[0];assert.equal(payload.length,(count+1)*64);
  for(let slot=0;slot<count;slot++){assert.equal(payload[slot*64+2],2**slot);assert.equal(payload[slot*64+6],1);assert.equal(payload[slot*64+7],2**(count-1));}
  assert.equal(payload[count*64+3],0);
  d.encode(f.encoder,{timestampWrites:{querySet:{},beginningOfPassWriteIndex:2,endOfPassWriteIndex:3}});
  assert.equal(f.passes.length,count+1);assert.equal(f.passes[0].timestampWrites.beginningOfPassWriteIndex,2);
  assert.equal(f.passes.at(-1).timestampWrites.endOfPassWriteIndex,3);
  assert.deepEqual(f.passes.at(-1).group.entries.find(e=>e.binding===1).resource,expected);
  for(let i=0;i<count;i++){assert.equal(f.passes[i].offset,i*256);assert.notEqual(f.passes[i].group.entries.find(e=>e.binding===1).resource,f.passes[i].group.entries.find(e=>e.binding===6).resource);}
  d.encode(f.encoder,{filtered:false});assert.equal(f.passes.at(-1).offset,count*256);
  d.destroy();assert.ok(f.resources.every(x=>x.destroyed));
 }
});

// Explicit narrowing prevents accumulating truncation bias in extended modes.
test('extended filter rounds half-float output while retaining the legacy default',async()=>{
 const {GUIDED_FILTER_WGSL}=await import('../src/wavefront-guided-denoise-shader.js');
 assert.match(GUIDED_FILTER_WGSL,/settings.finalStep > 4u \|\| settings.demodulateAlbedo != 0u/);
 assert.match(GUIDED_FILTER_WGSL,/quantizeToF16\(color.xyz\)/);
});
