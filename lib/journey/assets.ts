export const REQUIRED_JOURNEY_FILENAMES = [
  'ring-hero.png',
  'box-open.png',
  'ring-second.png',
  'cards-left.png',
  'cards-right.png',
  'hand-bare.png',
  'hand-ring.png',
] as const;

export type JourneyAssetFilename = (typeof REQUIRED_JOURNEY_FILENAMES)[number];

export interface JourneyAssetManifest {
  available: Record<JourneyAssetFilename, boolean>;
  missing: JourneyAssetFilename[];
}
