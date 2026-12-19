import fs from 'node:fs';
import path from 'node:path';
import type { RingAssetMode } from '@/components/RingViewer/detectRingAsset';

/**
 * Server-side ring asset resolver (zero browser 404 console noise).
 * Priority order: /public/models/ring.glb > /public/ring-seq/frame_0001.webp > procedural R3F.
 */
export function resolveRingAssetModeServer(): RingAssetMode {
  const publicDir = path.join(process.cwd(), 'public');
  if (fs.existsSync(path.join(publicDir, 'models', 'ring.glb'))) {
    return 'glb';
  }
  if (fs.existsSync(path.join(publicDir, 'ring-seq', 'frame_0001.webp'))) {
    return 'sequence';
  }
  return 'procedural';
}
