import { createNativeSceneRenderer } from "./native-scene-renderer.js";

/**
 * Submit complete, revisioned working sets assembled from already-loaded
 * world chunks. The caller owns retrieval and generation; the native renderer
 * owns its GPU resources and the bounded frame upload.
 * @param {import("./index.js").StreamingSceneOptions} options
 */
export async function createStreamingSceneRenderer(options) {
  const maxChunks = options.maxChunks ?? 256;
  const maxVertices = options.maxVertices ?? 300_000;
  if (!Number.isInteger(maxChunks) || maxChunks < 1 || maxChunks > 4096)
    throw new RangeError("maxChunks must be an integer between 1 and 4096.");
  const materialCount = options.materials?.length ?? 0;
  const renderer = await createNativeSceneRenderer(options);
  /** @type {number | null} */
  let revision = null;
  /** @type {string[]} */
  let chunkIds = [];
  let destroyed = false;
  const getSnapshot = () => ({ ...renderer.getSnapshot(), revision, chunkIds: [...chunkIds] });
  return {
    /** @param {import("./index.js").StreamingSceneFrame} input
     * @param {{signal?: AbortSignal}} [control]
     */
    render(input, { signal } = {}) {
      if (destroyed) throw new Error("Streaming scene renderer was destroyed.");
      if (!renderer.getSnapshot().available) throw new Error("Streaming scene renderer is unavailable.");
      if (signal !== undefined && (!signal || typeof signal.aborted !== "boolean" ||
          typeof signal.addEventListener !== "function" || typeof signal.removeEventListener !== "function"))
        throw new TypeError("Streaming frame signal must be an AbortSignal.");
      if (signal?.aborted) throw new Error("Streaming scene render aborted.");
      const { revision: nextRevision, chunks, ...frame } = input;
      if (!Number.isSafeInteger(nextRevision) || nextRevision < 0 || (revision !== null && nextRevision <= revision))
        throw new RangeError("Streaming scene revision must be a strictly increasing safe integer.");
      if (!Array.isArray(chunks) || chunks.length > maxChunks)
        throw new RangeError("Streaming scene exceeds its maxChunks budget.");
      /** @type {Set<string>} */
      const ids = new Set();
      let vertexCount = 0;
      let hasUvs = false;
      let hasRanges = false;
      /** @type {NonNullable<import("./index.js").NativeSceneFrame["surfaces"]>} */
      const surfaces = [];
      for (const [index, chunk] of chunks.entries()) {
        const { id, vertices, texcoords, surfaces: ranges } = chunk;
        if (typeof id !== "string" || id.length < 1 || id.length > 256)
          throw new TypeError("Streaming chunk id must contain 1–256 characters.");
        if (ids.has(id)) throw new Error("Duplicate streaming chunk id.");
        ids.add(id);
        if (!(vertices instanceof Float32Array) || vertices.length === 0 || vertices.length % 36 !== 0)
          throw new TypeError("Streaming chunks must contain interleaved triangles.");
        const count = vertices.length / 12;
        if (vertexCount + count > maxVertices)
          throw new RangeError("Streaming scene exceeds its maxVertices budget.");
        if (!vertices.every(Number.isFinite))
          throw new TypeError("Streaming chunk vertices must be finite.");
        if (index === 0) {
          hasUvs = texcoords !== undefined;
          hasRanges = ranges !== undefined;
        }
        if (hasUvs !== (texcoords !== undefined) || hasRanges !== (ranges !== undefined))
          throw new Error("All streaming chunks must share the same surface layout.");
        if (texcoords !== undefined && (!(texcoords instanceof Float32Array) || texcoords.length !== count * 2 || !texcoords.every(Number.isFinite)))
          throw new TypeError("Streaming chunk texcoords must contain two finite values per vertex.");
        if (ranges !== undefined) {
          if (!hasUvs || !Array.isArray(ranges) || ranges.length + surfaces.length > 256)
            throw new RangeError("Streaming material ranges require UVs and at most 256 total ranges.");
          let end = 0;
          for (const range of ranges) {
            const { firstVertex, vertexCount: length, materialIndex } = range;
            if (firstVertex !== end || !Number.isInteger(length) || length <= 0 || length % 3 !== 0 ||
                !Number.isInteger(materialIndex) || materialIndex < 0 || materialIndex >= materialCount)
              throw new Error("Streaming material ranges must cover complete triangles and use valid materials.");
            surfaces.push({ firstVertex: vertexCount + firstVertex, vertexCount: length, materialIndex });
            end += length;
          }
          if (end !== count) throw new Error("Streaming material ranges must cover the entire chunk.");
        }
        vertexCount += count;
      }
      // All geometry budgets and local ranges have been checked before allocating
      // the exact aggregate. The native entry still validates the final frame.
      const vertices = new Float32Array(vertexCount * 12);
      const texcoords = hasUvs ? new Float32Array(vertexCount * 2) : undefined;
      let offset = 0;
      for (const chunk of chunks) {
        vertices.set(chunk.vertices, offset * 12);
        if (texcoords && chunk.texcoords) texcoords.set(chunk.texcoords, offset * 2);
        offset += chunk.vertices.length / 12;
      }
      if (signal?.aborted) throw new Error("Streaming scene render aborted.");
      renderer.render({ ...frame, vertices, texcoords, surfaces: hasRanges ? surfaces : undefined });
      revision = nextRevision;
      chunkIds = [...ids];
      return getSnapshot();
    },
    getSnapshot,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      chunkIds = [];
      revision = null;
      renderer.destroy();
    },
  };
}
