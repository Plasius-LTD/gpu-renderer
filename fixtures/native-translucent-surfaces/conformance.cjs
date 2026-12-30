const test=require('node:test'),assert=require('node:assert/strict');
const {nativeBlendGpu}=require('./gpu-fixture.cjs');
module.exports=function qualify(api,format){
 const tri=z=>[-1,0,z,0,0,1,.5,.5,.5,.8,0,0,1,0,z,0,0,1,.5,.5,.5,.8,0,0,0,2,z,0,0,1,.5,.5,.5,.8,0,0];
 const frame={vertices:new Float32Array([...tri(2),...tri(0),...tri(-2)]),texcoords:new Float32Array(18),surfaces:[
  {firstVertex:0,vertexCount:3,materialIndex:1},{firstVertex:3,vertexCount:3,materialIndex:0},{firstVertex:6,vertexCount:3,materialIndex:1}
 ],camera:{eye:[0,0,4],target:[0,0,0]},water:false};
 const materials=[{}, {alphaMode:'blend',opacity:.5}];
 test(format+' installed native translucent ordering and bounded receipt',async()=>{
  const fixture=nativeBlendGpu(),renderer=await api.createNativeSceneRenderer({...fixture,materials,maxTransparentTriangles:2});
  try{
   const result=await renderer.renderAsync(frame);assert.deepEqual(result.translucency,{triangles:2,drawCalls:1,reflectionDrawCalls:0,indexBytes:24});
   assert.deepEqual(fixture.calls.find(x=>x[0]==='buffer-upload'&&x[1]==='native.blend-indices')[2],[6,7,8,0,1,2]);
   assert(fixture.calls.some(x=>x[0]==='draw-indexed'&&x[1]==='native.scene'));
   assert.equal(renderer.render({...frame,surfaces:undefined,texcoords:undefined}).translucency,undefined);
  }finally{renderer.destroy();}
 });
 test(format+' invalid alpha and triangle cap fail before submission',async()=>{
  assert.throws(()=>api.validateNativeSurfaceMaterials([{opacity:.5}]),/opacity/);
  const fixture=nativeBlendGpu(),renderer=await api.createNativeSceneRenderer({...fixture,materials,maxTransparentTriangles:1});
  try{const before=fixture.calls.length;assert.throws(()=>renderer.render(frame),/budget/);assert.equal(fixture.calls.length,before);}finally{renderer.destroy();}
 });
 test(format+' cancellation is terminal and resources disposed',async()=>{
  const fixture=nativeBlendGpu(),renderer=await api.createNativeSceneRenderer({...fixture,materials});
  let complete;fixture.device.queue.onSubmittedWorkDone=()=>new Promise(resolve=>{complete=resolve;});
  const abort=new AbortController(),result=renderer.renderAsync(frame,{signal:abort.signal});const rejection=assert.rejects(result,/aborted/);
  abort.abort();await rejection;complete();assert.equal(renderer.getSnapshot().available,false);renderer.destroy();
 });
};
