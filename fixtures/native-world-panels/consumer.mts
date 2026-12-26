import { createNativeSceneRenderer, type NativeWorldPanel, type NativeSceneFrame } from '@plasius/gpu-renderer';
declare const canvas: HTMLCanvasElement;
const panel: NativeWorldPanel = { id: 'caption', anchor: [0, 2, 0], size: [1, .5], anchorUv: [.5, 1], opacity: .8, depth: 'scene', imageRevision: 0, image: { width: 3, height: 5, data: new Uint8ClampedArray(60) } };
const frame: NativeSceneFrame = { vertices: new Float32Array(), camera: { eye: [0, 0, 4], target: [0, 0, 0] }, worldPanels: [panel] };
async function qualify() {
  const renderer = await createNativeSceneRenderer({ canvas, worldPanels: true });
  const active: number | undefined = (await renderer.renderAsync(frame)).worldPanels?.active;
  void active;
}
void qualify;
// @ts-expect-error world surfaces require a physical depth policy.
const invalid: NativeWorldPanel = { ...panel, depth: 'screen' };
void invalid;
