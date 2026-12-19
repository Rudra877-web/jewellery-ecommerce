// ============================================================================
// RING JOURNEY GEOMETRY, TIMINGS, EASINGS & PALETTE TOKENS
// Ported faithfully from ring-journey.html and tuned to Shree Fashion Jewellery.
// All coordinate numbers depend on the asset framing in `/public/journey/` and can
// be verified visually with `?calibrate=1`.
// ============================================================================

export type JourneyMode = 'desk' | 'mob';

/** Exact asset paths checked in `/public/journey/` */
export const JOURNEY_ASSET_PATHS = {
  ringHero: '/journey/ring-hero.png',
  boxOpen: '/journey/box-open.png',
  ringSecond: '/journey/ring-second.png',
  cardsLeft: '/journey/cards-left.png',
  cardsRight: '/journey/cards-right.png',
  handBare: '/journey/hand-bare.png',
  handRing: '/journey/hand-ring.png',
} as const;

/** Measured source pixel geometry (independent of viewport scale) */
export const G = {
  /** Hero solitaire cutout: square `n` px canvas, stone center `(sx, sy)`, total object width `ow` */
  ring: { n: 2048, sx: 1013, sy: 800, ow: 1772 },
  /** Second / oval solitaire cutout for Stage 3 -> 4 card-to-hand flight (`stw` = stone width) */
  oval: { n: 2048, sx: 1016, sy: 997, ow: 1732, stw: 700 },
  /** Open jewellery box: square `n` px canvas, cushion slot target `(ringX, ringY)` & opening width `ringOW` */
  box: { n: 2048, ringX: 1020, ringY: 1059, ringOW: 721 },
  /** Portrait hand shots (`hand-bare.png` & `hand-ring.png`): finger target `(sx, sy)`, stone width `stw`, wrist pivot `ocx` */
  hand: { w: 1360, h: 2048, sx: 856, sy: 782, stw: 80, ocx: 602 },
  /** Card stone anchor points inside `1024x1024` normalized photo cells */
  cellLeft: { n: 1024, sx: 516, sy: 644, ow: 676 },
  cellRight: { n: 1024, sx: 490, sy: 618, ow: 676 },
} as const;

/** Object width ratio of the hero ring relative to its full square canvas */
export const RING_WIDTH_RATIO = G.ring.ow / G.ring.n;

/**
 * Percentage from top where the lower box lip overlaps the ring band (`clip-path: inset(57.6% 0 0 0)`).
 * Adjust if your custom `box-open.png` velvet cushion rim sits higher or lower.
 */
export const BOX_FRONT_LIP_TOP_PCT = 57.6;

/** Reference virtual frames for uniform aspect-preserving scaling (`desk: 1440x900`, `mob: 390x844`) */
export interface JourneyFrameLayout {
  W: number;
  H: number;
  /** Hero ring stone center `(x, y)` and object width `w` in frame px */
  hero: { x: number; y: number; w: number };
  /** Open jewellery box top-left `(x, y)` and square size `w` in frame px */
  box: { x: number; y: number; w: number };
  /** Left card rect in Stage 3 */
  cardLeft: { x: number; y: number; w: number; h: number };
  /** Right expandable card rect in Stage 3 */
  cardRight: { x: number; y: number; w: number; h: number };
  /** Card label top offset */
  tY: number;
  /** Expanded card photo target stone center `(x, y)` and photo width `pw` */
  exp: { x: number; y: number; pw: number };
  /** Hand placement `(x, y)`, rendered height `h`, and pre-scale factor before settling */
  hand: { x: number; y: number; h: number; pre: number };
  /** Vertical distance the hand rises up on Stage 4 entry */
  riseY: number;
}

export const LAY: Record<JourneyMode, JourneyFrameLayout> = {
  desk: {
    W: 1440,
    H: 900,
    hero: { x: 718, y: 470, w: 809 },
    box: { x: 108, y: 24, w: 888 },
    cardLeft: { x: 58, y: 40, w: 649, h: 820 },
    cardRight: { x: 734, y: 40, w: 647, h: 820 },
    tY: 62,
    exp: { x: 720, y: 470, pw: 1000 },
    hand: { x: -20, y: -40, h: 1010, pre: 0.8 },
    riseY: 360,
  },
  mob: {
    W: 390,
    H: 844,
    hero: { x: 192, y: 420, w: 347 },
    box: { x: 121, y: 377, w: 340 },
    cardLeft: { x: 16, y: 24, w: 358, h: 392 },
    cardRight: { x: 16, y: 428, w: 358, h: 392 },
    tY: 40,
    exp: { x: 195, y: 440, pw: 430 },
    hand: { x: -10, y: 360, h: 560, pre: 0.8 },
    riseY: 260,
  },
};

/** Reference segment durations in seconds: [0->1 Hero->Box, 1->2 Box->Cards, 2->3 Expand, 3->4 Hand] */
export const SEGMENT_DURATIONS: readonly [number, number, number, number] = [1.9, 0.75, 0.5, 3.45];

/** Minimum cooldown lock per step gesture in milliseconds */
export const STEP_LOCK_MS = 1100;

/** Reference intro sequence delays & durations in milliseconds */
export const INTRO_TIMING = {
  uiDuration: 320,
  uiBaseDelay: 60,
  uiStagger: 40,
  ringDelay: 450, // R0
  ringFadeDuration: 170,
  ringRiseDuration: 620,
  ringRiseDelayOffset: 150, // R0 + 150
  glowDuration: 780,
  ghostDuration: 600,
  ghostDelayOffset: 100, // R0 + 100
  assetWaitTimeout: 4000,
  introFailsafeTimeout: 2500,
} as const;

/** Wheel re-arming thresholds matching inertial trackpad detection */
export const WHEEL_CONFIG = {
  quietReArmMs: 300,
  minDelta: 4,
  spikeDelta: 20,
  spikeMultiplier: 1.8,
  spikeMinElapsedMs: 600,
} as const;

/** Shree Fashion Jewellery Palette (Alternating Obsidian & Warm Champagne/Cream) */
export const JOURNEY_COLORS = {
  darkBg: '#0a0a0a',
  creamBg: '#e9e3d9',
  creamInk: '#1a1410',
  creamMuted: '#6a5d51',
  gold: '#c9a45c',
  goldLight: '#e7cfa0',
  goldDeep: '#8e6f34',
  champagneText: '#f1dcd0',
  headlineGrey: '#c2b9ac', // Inactive starting tone on cream Stage 2 before color reveal
} as const;

// ----------------------------------------------------------------------------
// Mathematical Easing & Color Interpolation Helpers (from ring-journey.html)
// ----------------------------------------------------------------------------
export const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const cubic = (t: number): number => 1 - Math.pow(1 - t, 3);
export const quad = (t: number): number => 1 - (1 - t) * (1 - t);
export const expo = (t: number): number => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const inout = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const sub = (u: number, a: number, b: number): number => clamp((u - a) / (b - a));

export function mixHex(c1: string, c2: string, t: number): string {
  const parse = (h: string): [number, number, number] => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
  const [r1, g1, b1] = parse(c1);
  const [r2, g2, b2] = parse(c2);
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(
    lerp(b1, b2, t)
  )})`;
}

/** Compute hero ring stone position & box target stone position inside a frame */
export function getBoxStoneTarget(layout: JourneyFrameLayout) {
  const bx = layout.box;
  const bw = bx.w;
  return {
    x: bx.x + (G.box.ringX / G.box.n) * bw,
    y: bx.y + (G.box.ringY / G.box.n) * bw,
    w: ((G.box.ringOW / G.box.n) * bw) / RING_WIDTH_RATIO,
  };
}
