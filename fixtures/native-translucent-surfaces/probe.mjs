/** Actual native raster pixels and bounded queue-completion overhead, no fallback or wavefront. */
export async function qualifyNativeTranslucentSurfaces(api, canvas) {
 const gpu=globalThis.navigator.gpu;if(!gpu)throw Error("WebGPU unavailable");
 const checks=[],pixels={},images={},errors=[];let adapterInfo;
 const check=(name,condition)=>{if(!condition)throw Error("Native blend probe failed: "+name);checks.push(name);};
 const close=(a,b,t=3)=>a.every((v,i)=>Math.abs(v-b[i])<=t);
 const delta=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0);
 const imageClose=(a,b,t=1)=>a.width===b.width&&a.height===b.height&&a.data.every((v,i)=>Math.abs(v-b.data[i])<=t);
 const rgb=(r,g,b,a=255)=>({width:1,height:1,data:new Uint8Array([r,g,b,a])});
 const materials=[
  {}, // legacy opaque backing
  {baseColor:rgb(230,230,230,0)}, // opaque legacy ignores map alpha
  {alphaMode:"blend",baseColor:rgb(230,230,230,0)},
  {alphaMode:"blend",baseColor:rgb(230,230,230,128)},
  {alphaMode:"blend",baseColor:rgb(230,230,230),opacity:.5},
  {alphaMode:"blend",baseColor:rgb(230,230,230,128),opacity:.5},
  {alphaMode:"blend",baseColor:rgb(230,230,230),opacity:0},
  {alphaMode:"blend",opacity:.5},
 ];
 const make=async(create,options,readPixels=true,targetCanvas=canvas)=>{
  const context=targetCanvas.getContext("webgpu"),configure=context.configure.bind(context);
  let renderer,readback,rowBytes,width,height,ownedQueue,submit;
  context.configure=descriptor=>configure({...descriptor,usage:(descriptor.usage??GPUTextureUsage.RENDER_ATTACHMENT)|GPUTextureUsage.COPY_SRC});
  const navigator={gpu:{getPreferredCanvasFormat:()=>gpu.getPreferredCanvasFormat(),requestAdapter:async opts=>{
   const adapter=await gpu.requestAdapter(opts);if(!adapter)throw Error("No WebGPU adapter");
   adapterInfo={vendor:adapter.info?.vendor,architecture:adapter.info?.architecture,fallback:adapter.info?.isFallbackAdapter??adapter.isFallbackAdapter};
   check("nonfallback physical adapter",adapterInfo.fallback===false);
   return {limits:adapter.limits,features:adapter.features,requestDevice:async descriptor=>{
    const device=await adapter.requestDevice(descriptor);device.addEventListener("uncapturederror",event=>errors.push(event.error.message));
    ownedQueue=device.queue;submit=ownedQueue.submit.bind(ownedQueue);
    if(readPixels)ownedQueue.submit=commands=>{
     submit(commands);
     if(width!==targetCanvas.width||height!==targetCanvas.height){readback?.destroy();width=targetCanvas.width;height=targetCanvas.height;rowBytes=Math.ceil(width*4/256)*256;readback=device.createBuffer({size:rowBytes*height,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});}
     const encoder=device.createCommandEncoder();encoder.copyTextureToBuffer({texture:context.getCurrentTexture()},{buffer:readback,bytesPerRow:rowBytes},{width,height});submit([encoder.finish()]);
    };
    return device;
   }};
  }}};
  renderer=await create({canvas:targetCanvas,navigator,...options});
  const draw=async frame=>{
   const snapshot=await renderer.renderAsync(frame);if(!readPixels)return snapshot;
   await readback.mapAsync(GPUMapMode.READ);
   try{
    const bytes=new Uint8Array(readback.getMappedRange()),data=new Uint8ClampedArray(width*height*4),bgra=gpu.getPreferredCanvasFormat().startsWith("bgra");
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
     const source=y*rowBytes+x*4,target=(y*width+x)*4;
     data.set([bytes[source+(bgra?2:0)],bytes[source+1],bytes[source+(bgra?0:2)],bytes[source+3]],target);
    }
    return {width,height,data};
   }finally{readback.unmap();}
  };
  return {renderer,draw,destroy(){if(ownedQueue&&submit)ownedQueue.submit=submit;readback?.destroy();renderer.destroy();context.configure=configure;}};
 };
 const quad=(z,color,materialIndex,centre=[0,0],extent=1.25)=>{
  const [x,y]=centre, corners=[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]];
  return {materialIndex,vertices:corners.flatMap(([dx,dy])=>[x+dx*extent,y+dy*extent,z,0,0,1,...color,.75,0,0]),uv:corners.flatMap(([dx,dy])=>[(dx+1)/2,(dy+1)/2])};
 };
 const frame=(parts,camera={eye:[0,0,4],target:[0,0,0],fov:48},water=false)=>{
  let firstVertex=0;return {vertices:new Float32Array(parts.flatMap(p=>p.vertices)),texcoords:new Float32Array(parts.flatMap(p=>p.uv)),surfaces:parts.map(p=>{const range={firstVertex,vertexCount:p.vertices.length/12,materialIndex:p.materialIndex};firstVertex+=range.vertexCount;return range;}),camera,time:0,water};
 };
 const backing=(color)=>quad(-.6,color,0);
 const tint=[.85,.03,.03],blue=[.03,.03,.85],white=[.8,.8,.8];
 const pixel=(im,x=im.width/2,y=im.height/2)=>[...im.data.slice((Math.floor(y)*im.width+Math.floor(x))*4,(Math.floor(y)*im.width+Math.floor(x))*4+3)];
 const capture=(name,im)=>{
  pixels[name]=pixel(im);
  const output=document.createElement("canvas");output.width=im.width;output.height=im.height;
  output.getContext("2d").putImageData(new ImageData(im.data,im.width,im.height),0,0);images[name]=output.toDataURL("image/png");return pixels[name];
 };
 let candidate,legacy,opaquePerf,blendPerf,publishedPerf,opaqueControlImage;
 try{
  canvas.width=320;canvas.height=240;
  candidate=await make(api.createNativeSceneRenderer,{materials});
  for(const [name,colour] of [["red",tint],["blue",blue]]){
   const back=backing(colour);
   for(const [kind,index] of [["clear",null],["legacy-alpha0",1],["alpha0",2],["half-texture",3],["half-opacity",4],["quarter",5],["opacity0",6]]){
    const drawn=await candidate.draw(frame(index===null?[back]:[back,quad(.1,white,index)]));
    capture(kind+"-"+name,drawn);if(kind==="legacy-alpha0"&&name==="red")opaqueControlImage=drawn;
   }
   check("zero texture alpha preserves "+name,close(pixels["alpha0-"+name],pixels["clear-"+name]));
   check("zero factor preserves "+name,close(pixels["opacity0-"+name],pixels["clear-"+name]));
   check("half texture and factor match "+name,close(pixels["half-texture-"+name],pixels["half-opacity-"+name]));
  }
  const clear=delta(pixels["clear-red"],pixels["clear-blue"]),opaque=delta(pixels["legacy-alpha0-red"],pixels["legacy-alpha0-blue"]);
  const half=delta(pixels["half-texture-red"],pixels["half-texture-blue"]),quarter=delta(pixels["quarter-red"],pixels["quarter-blue"]);
  check("clear colours distinguish, opaque covers, neutral alpha interpolates",clear>55&&opaque<4&&half>clear*.35&&half<clear*.65&&quarter>half&&quarter<clear);
  const redNear=quad(.5,tint,7),greenFar=quad(.0,[.03,.8,.03],7),back=backing(blue);
  const overlap=await candidate.draw(frame([redNear,back,greenFar])),overlapReordered=await candidate.draw(frame([greenFar,back,redNear]));
  capture("blend-overlap",overlap);capture("blend-overlap-reversed-input",overlapReordered);
  check("back-to-front overlap independent of source order across image",imageClose(overlap,overlapReordered));
  const front=quad(.8,[.15,.5,.1],0),frontOnly=capture("opaque-occluder",await candidate.draw(frame([front])));
  check("opaque front geometry occludes translucent layer",close(frontOnly,capture("opaque-occluder-plus-blend",await candidate.draw(frame([redNear,front,greenFar])))));
  const reverseCamera={eye:[0,0,-4],target:[0,0,0],fov:48};
  const backwards=capture("blend-reverse-camera",await candidate.draw(frame([redNear,greenFar],reverseCamera)));
  check("reverse camera has its own stable back-to-front order",close(backwards,pixel(await candidate.draw(frame([greenFar,redNear],reverseCamera)))));
  const waterCamera={eye:[0,1.8,5],target:[0,.7,0],fov:54};
  const waterClear=await candidate.draw(frame([],waterCamera,true));
  const waterZero=await candidate.draw(frame([quad(0,[.03,.8,.03],6,[0,1.5],.7)],waterCamera,true));
  check("zero alpha leaves water and reflection unchanged",imageClose(waterClear,waterZero));
  const waterRed=quad(.1,tint,7,[0,1.5],.7),waterGreen=quad(-.1,[.03,.8,.03],7,[0,1.5],.7);
  const reflected=await candidate.draw(frame([waterRed,waterGreen],waterCamera,true));
  const reflectedReordered=await candidate.draw(frame([waterGreen,waterRed],waterCamera,true));
  capture("water-clear",waterClear);capture("water-translucent-reflection",reflected);
  let changedLowerPixels=0;
  for(let y=Math.floor(reflected.height*.6);y<reflected.height;y++)for(let x=0;x<reflected.width;x++)if(delta(pixel(waterClear,x,y),pixel(reflected,x,y))>8)changedLowerPixels++;
  check("translucent meshes contribute to visible reflected water",changedLowerPixels>10);
  check("reflected and direct depth ordering is source-order invariant",imageClose(reflected,reflectedReordered));
  candidate.destroy();candidate=null;
  // Same package version from public registry before change, independently imported.
  canvas.width=320;canvas.height=240;
  legacy=await make(api.createLegacy,{materials:[{},materials[1]]});
  const publishedOpaque=await legacy.draw(frame([backing(tint),quad(.1,white,1)]));capture("published-opaque",publishedOpaque);
  check("opaque legacy texture alpha compatibility against published renderer across image",imageClose(publishedOpaque,opaqueControlImage));
  legacy.destroy();legacy=null;

  // Equal vertices and depth layers; only material alpha opt-in differs.
  // No readback buffers during timing; measure JS synchronous submit and awaited queue completion.
  const opaqueCanvas=document.createElement("canvas"),blendCanvas=document.createElement("canvas"),publishedCanvas=document.createElement("canvas");
  for(const target of [opaqueCanvas,blendCanvas,publishedCanvas]){target.width=640;target.height=480;}
  opaquePerf=await make(api.createNativeSceneRenderer,{materials:[{}]},false,opaqueCanvas);
  blendPerf=await make(api.createNativeSceneRenderer,{materials:[{alphaMode:"blend",opacity:.5}]},false,blendCanvas);
  publishedPerf=await make(api.createLegacy,{materials:[{}]},false,publishedCanvas);
  const parts=[];
  for(let layer=0;layer<5;layer++)for(let y=0;y<20;y++)for(let x=0;x<20;x++)
   parts.push(quad(-layer*.055,[.1,.5,.35],0,[(x-9.5)*.1,(y-9.5)*.1],.048));
  // Collapse all same-material geometry into a single contiguous authored range.
  const perfFrame=frame([{materialIndex:0,vertices:parts.flatMap(p=>p.vertices),uv:parts.flatMap(p=>p.uv)}]);
  const bench=async target=>{
   const start=performance.now(),pending=target.renderer.renderAsync(perfFrame),submit=performance.now()-start;
   const snapshot=await pending;return {submit,completion:performance.now()-start,snapshot};
  };
  // Each renderer owns its own WebGPU device and separate canvas; alternate
  // completed submissions to reduce run-order drift.
  const measurements=[];
  const modes=[["opaque",opaquePerf],["blend",blendPerf],["publishedOpaque",publishedPerf]];
  for(let i=0;i<5;i++)for(const [,target] of modes)await bench(target);
  for(let i=0;i<40;i++){const row={};for(let j=0;j<modes.length;j++){const [name,target]=modes[(i+j)%modes.length];row[name]=await bench(target);}measurements.push(row);}
  const percentile=(values,p)=>[...values].sort((a,b)=>a-b)[Math.min(values.length-1,Math.floor(values.length*p))];
  const metrics=mode=>({submitMs:{median:percentile(measurements.map(x=>x[mode].submit),.5),p95:percentile(measurements.map(x=>x[mode].submit),.95)},completionMs:{median:percentile(measurements.map(x=>x[mode].completion),.5),p95:percentile(measurements.map(x=>x[mode].completion),.95)},snapshot:measurements.at(-1)[mode].snapshot});
  check("GPU validation remains clean",errors.length===0);
  return {checks,pixels,images,adapter:adapterInfo,errors,performance:{framesPerMode:40,triangles:4000,opaque:metrics("opaque"),blend:metrics("blend"),publishedOpaque:metrics("publishedOpaque"),displayPacingQualified:false},fixtureOnly:true};
 }finally{candidate?.destroy();legacy?.destroy();opaquePerf?.destroy();blendPerf?.destroy();publishedPerf?.destroy();}
}
