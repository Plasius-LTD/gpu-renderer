import { nativeFrameWgsl, nativeProjectWgsl } from "./native-scene-shader.js";

export const nativeWorldPanelShader = /* wgsl */ `
${nativeFrameWgsl}
${nativeProjectWgsl}
@group(1) @binding(0) var panelImage: texture_2d<f32>;
@group(1) @binding(1) var panelSampler: sampler;
struct PanelVertex {
  @builtin(position) clip: vec4f,
  @location(0) uv: vec2f,
  @location(1) opacity: f32,
};
@vertex fn panelVertex(@location(0) anchor: vec3f, @location(1) offset: vec2f,
  @location(2) uv: vec2f, @location(3) opacity: f32) -> PanelVertex {
  let position = anchor + frame.right.xyz * offset.x + frame.up.xyz * offset.y;
  return PanelVertex(project(position), uv, opacity);
}
@fragment fn panelFragment(panel: PanelVertex) -> @location(0) vec4f {
  // Canvas RGBA is premultiplied once on upload; scene presentation is display colour.
  return textureSample(panelImage, panelSampler, panel.uv) * panel.opacity;
}
`;
