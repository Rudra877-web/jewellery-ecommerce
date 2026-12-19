export type RingAssetMode = 'glb' | 'sequence' | 'procedural';

export const RING_GLB_PATH = '/models/ring.glb';
export const RING_SEQUENCE_DIR = '/ring-seq';
export const RING_SEQUENCE_COUNT = 120;

export function getSequenceFrameUrl(indexOneBased: number): string {
  const padded = String(indexOneBased).padStart(4, '0');
  return `${RING_SEQUENCE_DIR}/frame_${padded}.webp`;
}

/**
 * Resolves the active RingViewer asset mode in strict priority order:
 * 1. /public/models/ring.glb -> 'glb'
 * 2. /public/ring-seq/frame_0001.webp -> 'sequence'
 * 3. Neither present -> 'procedural' (Three.js / R3F gold + diamond placeholder)
 */
export async function detectRingAssetMode(signal?: AbortSignal): Promise<RingAssetMode> {
  try {
    const glbRes = await fetch(RING_GLB_PATH, { method: 'HEAD', signal });
    if (glbRes.ok) {
      return 'glb';
    }
  } catch {
    // Aborted or unavailable; continue fallback checks
  }

  try {
    const seqRes = await fetch(getSequenceFrameUrl(1), { method: 'HEAD', signal });
    if (seqRes.ok) {
      return 'sequence';
    }
  } catch {
    // Aborted or unavailable
  }

  return 'procedural';
}
