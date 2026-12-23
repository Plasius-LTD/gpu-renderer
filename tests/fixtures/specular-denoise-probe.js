// Independent analytic radiance, reflected-edge and surface-identity oracle.
export function createSpecularProbe(){
 const width=128,height=128,count=width*height,raw=new Float32Array(count*4),truth=new Float32Array(count*4),hits=new Float32Array(count*60),hitWords=new Uint32Array(hits.buffer),rays=new Uint32Array(count*24),words=new Uint32Array(count);
 for(let p=0;p<count;p++){
  const x=p%width,y=Math.floor(p/width),o=p*4,h=p*60;
  let value=y<48?[2,1,.5]:y<72?(x<64?[.1,.15,.2]:[3,2,1]):y<96?(x<64?[1,1,1]:[1.3,1.3,1.3]):[32,24,18];
  if(y>=64&&y<72)value=x%2?[2,1,.5]:[.2,.1,.05];
  const noise=y<48?(((Math.imul(p+1,1664525)+1013904223)>>>8)%101/100-.5)*.6:0;
  raw.set([...value.map(v=>v*(1+noise)),1],o);truth.set([...value,1],o);words[p]=1|(1<<9);
  rays[p*24+2]=p;hitWords[h+1]=p;hitWords[h+2]=y<24?3:0;hitWords[h+3]=y>=72&&y<96&&x>=64?11:10;hitWords[h+4]=y<24?2:1;hitWords[h+7]=0xffffffff;
  hits[h+12]=2;hits.set([0,0,1,0],h+20);hits.set([0,0,1,0],h+24);hits.set([.7,.7,.7,1],h+36);hits.set([.1,y<24?0:1,1,1.5],h+44);hits[h+54]=y<24?1:0;
  if(y>=96){const kind=Math.floor(x/16);if(kind===0)hits[h+40]=5;if(kind===1){hits[h+46]=.5;hitWords[h+2]=3;}if(kind===2)hitWords[h+2]=2;if(kind===3)hitWords[h+3]=65536;if(kind===4)hitWords[h+7]=65536;if(kind===5)words[p]=1;if(kind===6)words[p]=0x80000000;if(kind===7){if(x<120)hitWords[h+2]=5;else rays[p*24+3]=1;}}
 }
 return {width,height,raw,truth,hits,rays,words};
}
export function evaluateSpecularProbe(probe,output,guides,{transmissionSpatial=true}={}){
 let input=0,error=0,constant=0,protectedError=0,identityError=0,invalid=0,guideFailures=0,edgeError=0;
 for(let p=0;p<probe.width*probe.height;p++){
  const y=Math.floor(p/probe.width),x=p%probe.width,o=p*4;
  if(y<96&&Math.abs(guides[o+3]-(y<24?(transmissionSpatial?32/255:0):64/255))>.001)guideFailures++;
  // Geometry capture does not read completion counts. The filter independently
  // rejects incomplete/invalid pixels, including every radiance channel.
  const invalidCount=y>=96&&x>=80&&x<112;
  if(y>=96&&Math.abs(guides[o+3]-(invalidCount?64/255:0))>.001)guideFailures++;
  if(invalidCount){for(let c=0;c<4;c++)if(output[o+c]!==0)invalid++;continue;}
  for(let c=0;c<3;c++){
   if(!Number.isFinite(output[o+c]))invalid++;
   const d=output[o+c]-probe.truth[o+c];
   if((transmissionSpatial&&y>=6&&y<18)||(y>=30&&y<42)){input+=(probe.raw[o+c]-probe.truth[o+c])**2;error+=d*d;}
   if(y>=54&&y<62&&(x===63||x===64))edgeError=Math.max(edgeError,Math.abs(d));
   if(y>=66&&y<70)constant=Math.max(constant,Math.abs(d));
   if(y>=78&&y<90&&(x===63||x===64))identityError=Math.max(identityError,Math.abs(d));
   if(y>=96||(!transmissionSpatial&&y<24))protectedError=Math.max(protectedError,Math.abs(output[o+c]-probe.raw[o+c]));
  }
 }
 const rmseRatio=Math.sqrt(error/input),result={rmseRatio,edgeError,detailError:constant,identityError,protectedError,invalid,guideFailures};
 if(!(rmseRatio<=.7)||edgeError>.005||constant>.005||identityError>.002||protectedError>.002||invalid||guideFailures)throw Error('Specular denoise acceptance failed: '+JSON.stringify(result));
 return {passed:true,...result,scope:'analytic-specular-not-converged-scene-or-motion'};
}

// Execute the actual production hit classification in the physical initializer.
// Explicit extraction fails on source drift; no second classification formula.
export function probeHitClassification(source){
 const start=source.indexOf('  var hitType = 0u;'),end=source.indexOf('  atomicAdd(&counters.hitCount, 1u);',start);
 const emission=source.match(/fn emission_power\(emission: vec4<f32>\) -> f32 \{[^}]+\}/)?.[0];
 if(start<0||end<start||!emission)throw Error('Canonical hit classification seam changed');
 return emission+`\nfn classify_probe(hitMaterialKind:u32,hitEmission:vec4<f32>,hitMaterial:vec4<f32>,hitMaterialExtension:vec4<f32>,unresolvedOpticalPosition:bool)->u32{var positionError=0.0;\n`+source.slice(start,end)+'return hitType;}';
}
export async function runSpecularDenoiseProbe(signal,{compactKernel=false,transmissionSpatial=true,finalizeSpecularEarly=false,passes=compactKernel?6:5,specularPasses=2,compareEarly=false}={}){
 const {createGuidedSpatialDenoiser}=await import('/src/wavefront-guided-denoise.js');
 const {createTextureReader}=await import('./native-guided-postprocess.js');
 const {assertShaderModuleCompiles}=await import('/src/wavefront-runtime-support.js');
 const {WAVEFRONT_SHADER_KERNELS_WGSL}=await import('/src/wavefront-shader-kernels.js');
 const adapter=await navigator.gpu.requestAdapter();if(adapter?.info.isFallbackAdapter!==false)throw Error('Physical GPU required');
 const device=await adapter.requestDevice(),owned=[],probe=createSpecularProbe();let denoiser,earlyDenoiser;
 const wait=async promise=>{let timer;try{const v=await Promise.race([promise,new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('Specular probe timeout')),30000))]);if(signal.aborted)throw Error('Specular probe cancelled');return v;}finally{clearTimeout(timer);}};
 const buffer=(data,usage)=>{const b=device.createBuffer({size:typeof data==='number'?data:data.byteLength,usage:usage|GPUBufferUsage.COPY_DST});owned.push(b);if(typeof data!=='number')device.queue.writeBuffer(b,0,data);return b;};
 const texture=format=>{const t=device.createTexture({size:[128,128],format,usage:GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING});owned.push(t);return t;};
 const read=async(b,size)=>{const staging=buffer(size,GPUBufferUsage.MAP_READ);const e=device.createCommandEncoder();e.copyBufferToBuffer(b,0,staging,0,size);device.queue.submit([e.finish()]);await wait(staging.mapAsync(GPUMapMode.READ));const data=staging.getMappedRange().slice(0);staging.unmap();return data;};
 try{
  device.pushErrorScope('validation');const raw=texture('rgba16float'),scratch=texture('rgba16float'),display=texture('rgba8unorm');
  const frame=new Uint32Array(80);frame.set([128,128]);const counters=new Uint32Array(32);counters[0]=16384;
  const options={
   'renderer.denoise.guidedSpatial.enabled':true,'renderer.denoise.compactKernel.enabled':compactKernel,'renderer.denoise.specularSpatial.enabled':true,'renderer.denoise.transmissionSpatial.enabled':transmissionSpatial,'renderer.denoise.finalizeSpecularEarly.enabled':finalizeSpecularEarly,guidedSpatialDenoise:{passes,demodulateAlbedo:true,specular:{passes:specularPasses}},width:128,height:128,inputView:raw.createView(),scratchView:scratch.createView(),outputView:display.createView(),pixelState:buffer(probe.words,GPUBufferUsage.STORAGE),frameBuffer:buffer(frame,GPUBufferUsage.UNIFORM),rayBuffer:buffer(probe.rays,GPUBufferUsage.STORAGE),hitBuffer:buffer(probe.hits,GPUBufferUsage.STORAGE),counterBuffer:buffer(counters,GPUBufferUsage.STORAGE)};
  const constants={texture:GPUTextureUsage,buffer:GPUBufferUsage,shader:GPUShaderStage};
  denoiser=await wait(createGuidedSpatialDenoiser(device,constants,options));
  const source=buffer(probe.raw,GPUBufferUsage.STORAGE),module=device.createShaderModule({code:probeHitClassification(WAVEFRONT_SHADER_KERNELS_WGSL)+`
   @group(0) @binding(0) var<storage,read> source:array<vec4<f32>>;@group(0) @binding(1) var raw:texture_storage_2d<rgba16float,write>;
   @group(0) @binding(2) var<storage,read_write> hits:array<u32>;
   fn hit_vec(h:u32)->vec4<f32>{return bitcast<vec4<f32>>(vec4<u32>(hits[h],hits[h+1u],hits[h+2u],hits[h+3u]));}
   @compute @workgroup_size(64) fn initialize(@builtin(global_invocation_id) id:vec3<u32>){if(id.x>=16384u){return;}textureStore(raw,vec2<i32>(i32(id.x%128u),i32(id.x/128u)),source[id.x]);
    let h=id.x*60u;if(hits[h+2u]!=2u){hits[h+2u]=classify_probe(hits[h+4u],hit_vec(h+40u),hit_vec(h+44u),hit_vec(h+52u),hits[h+2u]==5u);}}`});
  await wait(assertShaderModuleCompiles(module,'specular-input'));const pipeline=await wait(device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'initialize'}}));
  const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:source}},{binding:1,resource:raw.createView()},{binding:2,resource:{buffer:options.hitBuffer}}]});
  const e=device.createCommandEncoder();let p=e.beginComputePass();p.setPipeline(pipeline);p.setBindGroup(0,group);p.dispatchWorkgroups(256);p.end();
  const capture=denoiser.capture(0);p=e.beginComputePass();p.setPipeline(capture.pipeline);p.setBindGroup(0,capture.bindGroup,[0]);p.dispatchWorkgroups(256);p.end();denoiser.encode(e);device.queue.submit([e.finish()]);await wait(device.queue.onSubmittedWorkDone());
  const reader=await createTextureReader({device,makeBuffer:buffer,read,wait,width:128,height:128});const output=await reader(denoiser.filteredView),guides=await reader(denoiser.albedoTexture.createView());
  const result=evaluateSpecularProbe(probe,output,guides,{transmissionSpatial});
  if(compareEarly){
   earlyDenoiser=await wait(createGuidedSpatialDenoiser(device,constants,{...options,'renderer.denoise.finalizeSpecularEarly.enabled':!finalizeSpecularEarly}));
   const encoder=device.createCommandEncoder(),capture=earlyDenoiser.capture(0),pass=encoder.beginComputePass();pass.setPipeline(capture.pipeline);pass.setBindGroup(0,capture.bindGroup,[0]);pass.dispatchWorkgroups(256);pass.end();earlyDenoiser.encode(encoder);device.queue.submit([encoder.finish()]);await wait(device.queue.onSubmittedWorkDone());
   const candidate=await reader(earlyDenoiser.filteredView);let differences=0;
   const a=new Uint32Array(output.buffer),b=new Uint32Array(candidate.buffer);for(let i=0;i<a.length;i++)if(a[i]!==b[i])differences++;
   if(differences)throw Error('Early specular HDR mismatch: '+differences);
   result.earlyExact={passed:true,differences,passes,specularPasses};
  }
  const validation=await wait(device.popErrorScope());if(validation)throw Error(validation.message);
  return result;
 }finally{earlyDenoiser?.destroy();denoiser?.destroy();owned.forEach(r=>r.destroy());device.destroy();}
}
