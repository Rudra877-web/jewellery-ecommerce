import fs from 'node:fs';
import path from 'node:path';
import {
  JourneyAssetFilename,
  JourneyAssetManifest,
  REQUIRED_JOURNEY_FILENAMES,
} from './assets';

/**
 * Checks `/public/journey/` strictly on the server so `<RingJourney />` only requests
 * files that exist (preventing client 404 errors) and can report missing files cleanly.
 */
export function resolveJourneyAssetsServer(): JourneyAssetManifest {
  const journeyDir = path.join(process.cwd(), 'public', 'journey');
  const available = {} as Record<JourneyAssetFilename, boolean>;
  const missing: JourneyAssetFilename[] = [];

  for (const filename of REQUIRED_JOURNEY_FILENAMES) {
    const exists = fs.existsSync(path.join(journeyDir, filename));
    available[filename] = exists;
    if (!exists) {
      missing.push(filename);
    }
  }

  return { available, missing };
}
