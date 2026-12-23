import {GUIDED_CAPTURE_WGSL,GUIDED_FILTER_WGSL} from './wavefront-guided-denoise-shader.js';

// Keep the established default shader byte path. Each optional transformation
// has one explicit seam; assembled reflection and device tests cover the result.
function once(source,before,after){
 if(source.split(before).length!==2)throw new Error('Guided denoise shader seam changed');
 return source.replace(before,after);
}
export function guidedDenoiseSources(config){
 let capture=GUIDED_CAPTURE_WGSL,filter=GUIDED_FILTER_WGSL;
 if(config.compactKernel){
  filter=once(filter,'select(select(1.0,4.0,abs(offset)==1),6.0,offset==0)','select(1.0,2.0,offset==0)');
  filter=once(filter,'var y=-2i;y<=2i','var y=-1i;y<=1i');
  filter=once(filter,'var x=-2i;x<=2i','var x=-1i;x<=1i');
 }
 if(config.specularSpatial){
  const {passes,maximumBlend,rangeSigma}=config.specular;
  capture=once(capture,'@compute @workgroup_size(64)','@group(0) @binding(6) var identityOutput:texture_storage_2d<r32uint,write>;\n@compute @workgroup_size(64)');
  capture=once(capture,'  let eligible=','  var eligible=');
  capture=once(capture,'  var normalDepth=vec4<f32>(0.0);',`
  // No hashing/collisions: large/unknown identities stay protected.
  let identityValid=hit.objectId < 65535u && (hit.materialRefId < 65535u || hit.materialRefId == 0xffffffffu);
  let optical=hit.materialKind == 2u || hit.materialKind == 3u || hit.materialExtension.z > 0.001;
  eligible=eligible && all(hit.emission.xyz <= vec3<f32>(0.0));
  let specularEligible=!eligible && identityValid && hit.hitType == 0u && hit.materialKind <= 3u
    && hit.material.z >= 0.999 && all(hit.emission.xyz <= vec3<f32>(0.0));
  let surfaceClass=select(select(0.0,select(1.0,0.5,cloth),eligible),select(0.25,0.125,optical),specularEligible);
  eligible=eligible || specularEligible;
  let materialKey=select(hit.materialRefId,65535u,hit.materialRefId == 0xffffffffu);
  textureStore(identityOutput,pixel,vec4<u32>(select(0xffffffffu,(hit.objectId<<16u)|materialKey,identityValid),0u,0u,0u));
  var normalDepth=vec4<f32>(0.0);`);
  capture=once(capture,'select(0.0,select(1.0, 0.5, cloth),eligible)','surfaceClass');
  if(config.transmissionSpatial){
   capture=once(capture,'identityValid && hit.hitType == 0u','identityValid && (hit.hitType == 0u || (hit.hitType == 3u && optical))');
  }
  filter=once(filter,'fn completed_count(',`@group(0) @binding(8) var surfaceIdentity:texture_2d<u32>;
fn is_specular(a:vec4<f32>) -> bool {return a.w > 0.0 && a.w < 0.4;}
fn completed_count(`);
  filter=filter.replaceAll('albedo.w < 0.75 || settings.demodulateAlbedo != 0u','(albedo.w < 0.75 || settings.demodulateAlbedo != 0u) && !is_specular(albedo)');
  filter=once(filter,'return vec4<f32>(mix(raw.xyz,filtered.xyz,blend),raw.w);',`return vec4<f32>(mix(raw.xyz,filtered.xyz,blend*select(1.0,${maximumBlend.toFixed(9)},is_specular(textureLoad(albedoGuide,pixel,0)))),raw.w);`);
  filter=once(filter,'  let geometry=textureLoad(normalDepth,pixel,0);',`
  let specular=is_specular(albedo);
  // Later diffuse steps must not broaden the specular footprint.
  if (specular && settings.step > ${2**(passes-1)}u) {
    var value=center;
    if (settings.step == settings.finalStep) {value=guided_value(pixel,value);}
    textureStore(filterOutput,pixel,vec4<f32>(quantizeToF16(value.xyz),value.w));return;
  }
  let geometry=textureLoad(normalDepth,pixel,0);`);
  filter=once(filter,'      let offset=vec2<i32>(x,y)*i32(settings.step);',`
      if (specular && (abs(x)>1 || abs(y)>1)) {continue;}
      let offset=vec2<i32>(x,y)*select(i32(settings.step),1,specular);`);
  filter=once(filter,'      let normalDot=',`      if (specular && textureLoad(surfaceIdentity,p,0).x != textureLoad(surfaceIdentity,pixel,0).x) {continue;}
      let normalDot=`);
  filter=once(filter,'      let signal=other.xyz/cloth_modulation(a);',`
      if (specular && normalDot < 0.98) {continue;}
      let signal=other.xyz/cloth_modulation(a);`);
  filter=once(filter,'      let weight=kernel(x)*kernel(y)*pow(normalDot,64.0)',`
      if (specular && any(abs(rangeDelta)>vec3<f32>(${rangeSigma.toFixed(9)}))) {continue;}
      let weight=kernel(x)*kernel(y)*pow(normalDot,64.0)`);
  // Only specialize when the last local pass writes the final ping-pong target.
  // Explicit intermediate rounding is necessary to match the old storage/read
  // boundary before the final blend. Three-pass non-demodulated storage retains
  // its device-defined narrowing, so it deliberately keeps the reference path.
  if(config.finalizeSpecularEarly && config.passes>passes && config.passes%2===passes%2
    && (config.passes>3 || config.demodulateAlbedo)){
   filter=once(filter,'  let center=textureLoad(filterInput,pixel,0);\n','');
   filter=once(filter,'  if (center.w == 0.0 || albedo.w == 0.0)',`
  // Early finalized specular pixels already occupy the final output.
  if (is_specular(albedo) && settings.step > ${2**(passes-1)}u) {return;}
  let center=textureLoad(filterInput,pixel,0);
  if (center.w == 0.0 || albedo.w == 0.0)`);
   filter=once(filter,'  if (settings.step == settings.finalStep) { color=guided_value(pixel,color); }',`
  if (specular && settings.step == ${2**(passes-1)}u) {
    color=guided_value(pixel,vec4<f32>(quantizeToF16(color.xyz),color.w));
  } else if (settings.step == settings.finalStep) { color=guided_value(pixel,color); }`);
  }
 }
 return {capture,filter};
}
