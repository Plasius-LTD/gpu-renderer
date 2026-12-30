import {createNativeSceneRenderer,type NativeSurfaceMaterial,type NativeSceneFrame} from '@plasius/gpu-renderer';
declare const canvas:HTMLCanvasElement;
const materials:NativeSurfaceMaterial[]=[{alphaMode:'opaque'}, {alphaMode:'blend',opacity:.5}];
const frame:NativeSceneFrame={vertices:new Float32Array(36),texcoords:new Float32Array(6),surfaces:[{firstVertex:0,vertexCount:3,materialIndex:1}],camera:{eye:[0,0,4],target:[0,0,0]}};
async function qualify(){const renderer=await createNativeSceneRenderer({canvas,materials,maxTransparentTriangles:24});const snapshot=await renderer.renderAsync(frame);const bytes:number|undefined=snapshot.translucency?.indexBytes;void bytes;renderer.destroy();}
void qualify;
// @ts-expect-error opacity must be numeric.
const invalid:NativeSurfaceMaterial={alphaMode:'blend',opacity:'0.5'};
void invalid;
