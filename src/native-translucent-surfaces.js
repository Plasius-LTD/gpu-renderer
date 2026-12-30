// Native triangle alpha order uses the existing vertex/UV layout via a bounded
// index plan. Exact source-over for nonintersecting depth layers; centroid sort
// is approximate for intersecting/cyclic triangles, not volumetric transport.
const STRIDE = 12;
const depthAt = (vertices, first, direction) => {
  let depth = 0;
  for (let vertex = first; vertex < first + 3; vertex++) {
    const offset = vertex * STRIDE;
    depth += vertices[offset] * direction[0] + vertices[offset + 1] * direction[1] + vertices[offset + 2] * direction[2];
  }
  return depth;
};

function sortedIndices(triangles, vertices, direction) {
  const sorted = triangles.map((triangle) => ({
    ...triangle,
    depth: depthAt(vertices, triangle.firstVertex, direction),
  }));
  sorted.sort((a, b) => b.depth - a.depth || a.firstVertex - b.firstVertex);
  const indices = new Uint32Array(sorted.length * 3);
  const ranges = [];
  for (let i = 0; i < sorted.length; i++) {
    const { firstVertex, materialIndex } = sorted[i], firstIndex = i * 3;
    indices[firstIndex] = firstVertex;
    indices[firstIndex + 1] = firstVertex + 1;
    indices[firstIndex + 2] = firstVertex + 2;
    const previous = ranges.at(-1);
    if (previous?.materialIndex === materialIndex) previous.indexCount += 3;
    else ranges.push({ firstIndex, indexCount: 3, materialIndex });
  }
  return { indices, ranges };
}

/** Validate range count before allocation; called only after native frame validation. */
export function planNativeTranslucency(frame, blendModes, maxTriangles) {
  if (!frame.surfaces) return null;
  let count = 0;
  const opaque = [], blend = [];
  for (const range of frame.surfaces) {
    if (!blendModes[range.materialIndex]) opaque.push(range);
    else {
      count += range.vertexCount / 3;
      if (count > maxTriangles) throw new RangeError("Native transparent triangle budget exceeded.");
      blend.push(range);
    }
  }
  if (!count) return null;
  const triangles = [];
  for (const range of blend)
    for (let firstVertex = range.firstVertex; firstVertex < range.firstVertex + range.vertexCount; firstVertex += 3)
      triangles.push({ firstVertex, materialIndex: range.materialIndex });
  const delta = frame.camera.target.map((value, i) => value - frame.camera.eye[i]);
  const length = Math.hypot(...delta);
  if (!Number.isFinite(length) || length < .001) throw new RangeError("Invalid transparent camera direction.");
  const direction = delta.map(value => value / length);
  return {
    opaque,
    count,
    main: sortedIndices(triangles, frame.vertices, direction),
    reflection: frame.water === false ? null : sortedIndices(triangles, frame.vertices, [direction[0], -direction[1], direction[2]]),
  };
}
