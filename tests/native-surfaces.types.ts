import {
  createNativeSceneRenderer,
  type NativeSceneFrame,
  type NativeSurfaceMaterial,
  type NativeWorldPanel,
} from "../src/index.js";
declare const canvas: HTMLCanvasElement;
const material: NativeSurfaceMaterial = {
  baseColor: {
    width: 1,
    height: 1,
    data: new Uint8ClampedArray([255, 255, 255, 255]),
  },
  normalScale: 0.5,
  clearcoat: 0.7,
  clearcoatRoughness: 0.24,
  clearcoatMap: { width: 1, height: 1, data: new Uint8Array([180, 128, 255, 255]) },
};
const renderer = await createNativeSceneRenderer({
  canvas,
  materials: [material],
});
const frame: NativeSceneFrame = {
  vertices: new Float32Array(36),
  texcoords: new Float32Array(6),
  surfaces: [{ firstVertex: 0, vertexCount: 3, materialIndex: 0 }],
  camera: { eye: [0, 1, 3], target: [0, 0, 0] },
};
renderer.render(frame);
const completed = await renderer.renderAsync(frame, { signal: new AbortController().signal, timeoutMs: 5000 });
const completedFrames: number = completed.submittedFrames;
void completedFrames;
// @ts-expect-error completion deadlines use numeric milliseconds.
void renderer.renderAsync(frame, { timeoutMs: "5000" });
// Existing callers still compile unchanged.
renderer.render({ vertices: frame.vertices, camera: frame.camera });
// @ts-expect-error material uploads use decoded RGBA8 bytes, never float colour arrays.
material.baseColor = { width: 1, height: 1, data: new Float32Array(4) };
// @ts-expect-error every textured range requires a material reference.
frame.surfaces = [{ firstVertex: 0, vertexCount: 3 }];

import { validateNativeSurfaceMaterials } from '../src/index.js';
validateNativeSurfaceMaterials([material]);

const worldPanel: NativeWorldPanel = {
  id: 'caption', anchor: [0, 2, 0], size: [1, .5], anchorUv: [.5, 1],
  opacity: .8, depth: 'scene', imageRevision: 0,
  image: { width: 3, height: 5, data: new Uint8ClampedArray(60) },
};
const withPanels = await createNativeSceneRenderer({ canvas, worldPanels: true });
const panelFrame: NativeSceneFrame = { vertices: new Float32Array(), camera: frame.camera, worldPanels: [worldPanel] };
const panelSnapshot = await withPanels.renderAsync(panelFrame);
const activePanels: number | undefined = panelSnapshot.worldPanels?.active;
void activePanels;
// @ts-expect-error world panels have physical anchors, not screen labels.
const badDepth: NativeWorldPanel = { ...worldPanel, depth: 'screen' };
// @ts-expect-error constructor admission is an explicit boolean.
void createNativeSceneRenderer({ canvas, worldPanels: 'yes' });
void badDepth;

const translucent: NativeSurfaceMaterial = {alphaMode:"blend",opacity:.5};
const blendedRenderer = await createNativeSceneRenderer({canvas,materials:[translucent],maxTransparentTriangles:32});
const blendedSnapshot = blendedRenderer.render(frame);
const blendIndices: number | undefined = blendedSnapshot.translucency?.indexBytes;
void blendIndices;
// @ts-expect-error native material opacity is numeric
const invalidOpacity: NativeSurfaceMaterial = {alphaMode:"blend",opacity:"half"};
void invalidOpacity;

import { createStreamingSceneRenderer, type StreamingSceneFrame } from "../src/index.js";
const stream = await createStreamingSceneRenderer({ canvas, maxChunks: 2, maxVertices: 6 });
const chunkFrame: StreamingSceneFrame = {
  revision: 0, chunks: [{ id: "ground", vertices: new Float32Array(36) }], camera: frame.camera,
};
const chunkRevision: number | null = stream.render(chunkFrame, { signal: new AbortController().signal }).revision;
void chunkRevision;
// @ts-expect-error incoming snapshots require a numeric revision
stream.render({ ...chunkFrame, revision: "0" });
// @ts-expect-error voxel mesh uploads use float vertices
stream.render({ ...chunkFrame, chunks: [{ id: "ground", vertices: new Uint8Array(36) }] });
// @ts-expect-error each incoming chunk requires an identity
stream.render({ ...chunkFrame, chunks: [{ vertices: new Float32Array(36) }] });
stream.destroy();
