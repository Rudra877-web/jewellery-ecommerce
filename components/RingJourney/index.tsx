'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';
import {
  JOURNEY_COLORS,
  INTRO_TIMING,
  JourneyMode,
  LAY,
  SEGMENT_DURATIONS,
  STEP_LOCK_MS,
  WHEEL_CONFIG,
  clamp,
  cubic,
  getBoxStoneTarget,
  lerp,
  mixHex,
  sub,
} from '@/lib/journey/geometry';
import { JourneyAssetManifest } from '@/lib/journey/assets';
import { useJourneyStore } from '@/lib/journey/store';
import { useCartStore } from '@/lib/cart-store';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { ScrollTrigger } from '@/lib/motion/gsap';
import { CategoryData, HeroSlideData, ProductData } from '@/types/jewellery';
import HeroStage from './HeroStage';
import BoxStage from './BoxStage';
import OverlayLayer from './OverlayLayer';
import CalibrationOverlay from './CalibrationOverlay';

export interface RingJourneyProps {
  ready?: boolean;
  brandName?: string;
  slides?: HeroSlideData[];
  categories?: CategoryData[];
  featuredProducts?: ProductData[];
  assetManifest: JourneyAssetManifest;
}

const MAX_STAGE = 2; // Stages 1 (0) & 2 (1), plus Stage 3 backdrop preview/exit (2)

function isOverlayBlockingJourney(): boolean {
  if (useCartStore.getState().isDrawerOpen) return true;
  if (useJourneyStore.getState().navbarOverlayOpen) return true;
  return Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
}

export default function RingJourney({
  ready = true,
  brandName = 'Shree Fashion Jewellery',
  slides = [],
  categories = [],
  featuredProducts = [],
  assetManifest,
}: RingJourneyProps) {
  const isReducedMotion = useReducedMotion();
  const { stop: stopLenis, start: startLenis, scrollTo } = useSmoothScroll();

  const setStoreActive = useJourneyStore((s) => s.setIsActive);
  const setStoreIntroDone = useJourneyStore((s) => s.setIntroDone);
  const setStoreNavOpacity = useJourneyStore((s) => s.setNavOpacity);
  const setStorePos = useJourneyStore((s) => s.setPos);

  const [mode, setMode] = useState<JourneyMode>('desk');
  const [journeyActive, setJourneyActive] = useState(true);
  const [calibrateOpen, setCalibrateOpen] = useState(false);
  const [hudState, setHudState] = useState({
    pos: 0,
    target: 0,
    scale: 1,
    ox: 0,
    oy: 0,
    navOp: 1,
    frozen: false,
  });

  // DOM refs driven directly in RAF at 60fps
  const s0Ref = useRef<HTMLElement | null>(null);
  const s1Ref = useRef<HTMLElement | null>(null);
  const s2Ref = useRef<HTMLElement | null>(null);
  const f0Ref = useRef<HTMLDivElement | null>(null);
  const f1Ref = useRef<HTMLDivElement | null>(null);
  const f2Ref = useRef<HTMLDivElement | null>(null);
  const topFrameRef = useRef<HTMLDivElement | null>(null);

  const ghostRef = useRef<HTMLHeadingElement | null>(null);
  const taglineRef = useRef<HTMLDivElement | null>(null);
  const scrollBtnRef = useRef<HTMLButtonElement | null>(null);
  const cartBtnRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const boxBackRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLDivElement | null>(null);

  const ring1Ref = useRef<HTMLDivElement | null>(null);
  const ring1InRef = useRef<HTMLDivElement | null>(null);
  const glow1Ref = useRef<HTMLDivElement | null>(null);
  const refl1Ref = useRef<HTMLDivElement | null>(null);
  const boxFrontRef = useRef<HTMLDivElement | null>(null);

  // Mutable animation engine state
  const engineRef = useRef({
    pos: 0,
    target: 0,
    last: 0,
    stepStart: -1e9,
    queued: 0,
    introDone: false,
    frozenByCalibrate: false,
    vw: 1440,
    vh: 900,
    scale: 1,
    ox: 0,
    oy: 0,
    mode: 'desk' as JourneyMode,
    rafId: 0,
    flushTimer: 0,
    quietTimer: 0,
    armed: true,
    lastAbs: 0,
    ty: null as number | null,
    active: true,
  });

  // Derived editorial strings from DB
  const primaryHeroProduct = featuredProducts[0] || null;
  const secondaryHeroProduct = featuredProducts[1] || featuredProducts[0] || null;
  const rawSlideTitle = slides[0]?.title?.trim() || '';
  const heroTagline =
    rawSlideTitle && rawSlideTitle.length <= 28
      ? rawSlideTitle
      : '18K PVD Atelier, yours';
  const ghostWord =
    brandName?.toLowerCase().includes('shree') ? 'Solitaires' : brandName || 'Solitaires';

  // Core pure-DOM render pass (60fps, zero React re-renders)
  const renderFrame = useCallback(() => {
    const st = engineRef.current;
    const L = LAY[st.mode];
    const vh = st.vh || window.innerHeight || 900;
    const s = st.scale || 1;
    const pos = st.pos;

    const uA = clamp(pos);
    const uB = clamp(pos - 1);
    const a = cubic(sub(uA, 0, 0.63));
    const b = cubic(uB);

    const Y = [-vh * a, vh * (1 - a) - vh * b, vh * (1 - b)];
    const secs = [s0Ref.current, s1Ref.current, s2Ref.current];
    secs.forEach((el, i) => {
      if (!el) return;
      el.style.transform = `translate3d(0,${Y[i]}px,0)`;
      el.style.visibility = Math.abs(Y[i]) >= vh - 0.5 ? 'hidden' : 'visible';
    });

    const fy = (i: number) => Y[i] / s;

    // Ring 1: Hero -> Open Velvet Box
    const bx = L.box;
    const bw = bx.w;
    const boxStone = getBoxStoneTarget(L);
    const r = cubic(sub(uA, 0.03, 0.66));
    const rx = lerp(L.hero.x, boxStone.x, r);
    const ry = lerp(L.hero.y, boxStone.y + fy(1), r);
    const rw = lerp(L.hero.w, boxStone.w, r);

    const r1 = ring1Ref.current;
    if (r1) {
      if (pos < 2 - 1e-4) {
        r1.style.display = '';
        const drawnY = r <= 0 ? L.hero.y : ry;
        const tx = rx - (513 / 1024) * rw; // G.ring.sx / G.ring.n * rw (1013/2048 * rw)
        const ty = drawnY - (800 / 2048) * rw; // G.ring.sy / G.ring.n * rw
        const _txExact = rx - (1013 / 2048) * rw;
        void tx;
        r1.style.transform = `translate(${_txExact}px,${ty}px) scale(${rw / 1000})`;
      } else {
        r1.style.display = 'none';
      }
    }

    if (glow1Ref.current) {
      glow1Ref.current.style.opacity = String(lerp(1, 0.5, r));
    }
    if (refl1Ref.current) {
      refl1Ref.current.style.opacity = String(0.32 * (1 - clamp(r * 3)));
    }

    // Clipped box front lip follows Stage 2 box section
    const bf = boxFrontRef.current;
    if (bf) {
      if (pos > 0 && pos < 2) {
        bf.style.display = '';
        bf.style.transform = `translate(${bx.x}px,${bx.y + fy(1)}px) scale(${bw / 1000})`;
        bf.style.opacity = String(sub(r, 0.8, 0.97));
      } else {
        bf.style.display = 'none';
      }
    }

    // Headline color wipe (grey -> espresso/gold)
    if (headlineRef.current) {
      const lines = Array.from(headlineRef.current.children) as HTMLElement[];
      lines.forEach((ln, i) => {
        const t = sub(uA, 0.6 + 0.06 * i, 0.76 + 0.06 * i);
        ln.style.opacity = String(clamp((uA - 0.6) / 0.03));
        const paintEl = (el: HTMLElement, kind?: string) => {
          const dest = kind === 'accent' ? JOURNEY_COLORS.gold : JOURNEY_COLORS.creamInk;
          el.style.color = mixHex(JOURNEY_COLORS.headlineGrey, dest, t);
        };
        if (ln.dataset.c) {
          paintEl(ln, ln.dataset.c);
        } else {
          paintEl(ln, 'ink');
          const first = ln.firstElementChild as HTMLElement | null;
          if (first) paintEl(first, first.dataset.c || 'accent');
        }
      });
    }

    // Category list stagger
    if (listRef.current) {
      const items = Array.from(listRef.current.children) as HTMLElement[];
      items.forEach((li, i) => {
        const t = cubic(sub(uA, 0.66 + 0.02 * i, 0.84 + 0.02 * i));
        li.style.opacity = String(t);
        li.style.transform = `translateY(${(1 - t) * 14}px)`;
      });
    }

    // Coordinate Navbar fade like reference (visible on hero once ready; fades out during Stage 2+)
    const navOp = st.active
      ? st.introDone || ready || isReducedMotion
        ? 1 - sub(uA, 0, 0.25)
        : 0
      : 1;
    setStoreNavOpacity(navOp);
    setStorePos(pos);
  }, [isReducedMotion, ready, setStoreNavOpacity, setStorePos]);

  const computeLayout = useCallback(() => {
    const st = engineRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const nextMode: JourneyMode = vw < 820 || vw < vh * 0.9 ? 'mob' : 'desk';

    if (nextMode !== st.mode) {
      st.mode = nextMode;
      setMode(nextMode);
    }

    const L = LAY[nextMode];
    const s = Math.min(vw / L.W, vh / L.H);
    const ox = (vw - L.W * s) / 2;
    const oy = (vh - L.H * s) / 2;

    st.vw = vw;
    st.vh = vh;
    st.scale = s;
    st.ox = ox;
    st.oy = oy;

    [f0Ref.current, f1Ref.current, f2Ref.current, topFrameRef.current].forEach((f) => {
      if (f) {
        f.style.width = `${L.W}px`;
        f.style.height = `${L.H}px`;
        f.style.transform = `translate(${ox}px,${oy}px) scale(${s})`;
      }
    });

    if (boxBackRef.current) {
      boxBackRef.current.style.left = `${L.box.x}px`;
      boxBackRef.current.style.top = `${L.box.y}px`;
      boxBackRef.current.style.width = `${L.box.w}px`;
      boxBackRef.current.style.height = `${L.box.w}px`;
    }

    renderFrame();
  }, [renderFrame]);

  // Release Journey back into normal document scroll cleanly
  const releaseJourney = useCallback(
    (scrollBelow = true) => {
      const st = engineRef.current;
      if (!st.active) return;
      st.active = false;
      st.frozenByCalibrate = false;
      if (st.rafId) cancelAnimationFrame(st.rafId);
      setJourneyActive(false);
      setStoreActive(false);
      setStoreNavOpacity(1);

      startLenis();
      window.setTimeout(() => {
        ScrollTrigger.refresh();
        if (scrollBelow) {
          const targetEl = document.getElementById('journey-after');
          if (targetEl) {
            scrollTo(targetEl, false);
          } else {
            window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
          }
        }
      }, 60);
    },
    [scrollTo, setStoreActive, setStoreNavOpacity, startLenis]
  );

  // Re-engage Journey when user scrolls back to very top
  const reenterJourney = useCallback(() => {
    const st = engineRef.current;
    if (st.active || isReducedMotion) return;
    st.active = true;
    st.pos = MAX_STAGE;
    st.target = MAX_STAGE;
    setJourneyActive(true);
    setStoreActive(true);
    stopLenis();
    window.scrollTo(0, 0);
    computeLayout();
  }, [computeLayout, isReducedMotion, setStoreActive, stopLenis]);

  const goToStageRef = useRef<(rawTarget: number) => boolean>(() => false);

  // Step-by-step queue & lock driver ported from ring-journey.html
  const goToStage = useCallback(
    (rawTarget: number) => {
      const st = engineRef.current;
      if (st.frozenByCalibrate || !st.active) return false;

      // Pressing down past the final stage releases cleanly into normal storefront scroll
      if (rawTarget > MAX_STAGE && Math.abs(st.pos - MAX_STAGE) <= 1e-3) {
        releaseJourney(true);
        return true;
      }

      const nextTarget = clamp(rawTarget, 0, MAX_STAGE);
      const isBusy =
        Math.abs(st.pos - st.target) > 1e-3 ||
        (performance.now() - st.stepStart < STEP_LOCK_MS && !isReducedMotion);

      if (nextTarget === st.target && !isBusy) return false;

      if (isBusy) {
        const d = Math.sign(rawTarget - st.target);
        if (d) st.queued = d;
        return true;
      }

      st.stepStart = performance.now();
      st.target = nextTarget;
      st.queued = 0;

      if (isReducedMotion) {
        st.pos = nextTarget;
        renderFrame();
        return true;
      }

      st.last = st.stepStart;

      const scheduleFlush = () => {
        window.clearTimeout(st.flushTimer);
        if (!st.queued) return;
        const waitMs = Math.max(0, STEP_LOCK_MS - (performance.now() - st.stepStart)) + 10;
        st.flushTimer = window.setTimeout(() => {
          const q = st.queued;
          st.queued = 0;
          if (q) {
            goToStageRef.current(st.target + q);
          }
        }, waitMs);
      };

      const tick = (now: number) => {
        if (!st.active || st.frozenByCalibrate) return;
        const dt = Math.min(0.05, (now - st.last) / 1000);
        st.last = now;
        const seg = st.target > st.pos ? Math.floor(st.pos + 1e-9) : Math.ceil(st.pos - 1e-9) - 1;
        const dir = Math.sign(st.target - st.pos);
        const step = dt / SEGMENT_DURATIONS[clamp(seg, 0, 3)];
        st.pos = dir > 0 ? Math.min(st.target, st.pos + step) : Math.max(st.target, st.pos - step);
        renderFrame();

        if (calibrateOpen) {
          setHudState({
            pos: st.pos,
            target: st.target,
            scale: st.scale,
            ox: st.ox,
            oy: st.oy,
            navOp: useJourneyStore.getState().navOpacity,
            frozen: st.frozenByCalibrate,
          });
        }

        if (st.pos !== st.target) {
          st.rafId = requestAnimationFrame(tick);
          return;
        }
        scheduleFlush();
      };

      st.rafId = requestAnimationFrame(tick);
      return true;
    },
    [calibrateOpen, isReducedMotion, releaseJourney, renderFrame]
  );

  useEffect(() => {
    goToStageRef.current = goToStage;
  }, [goToStage]);

  // Dev console missing `/public/journey/` reporter + URL `?calibrate=1` / `?pos=...` hydration
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && assetManifest.missing.length > 0) {
      console.info(
        `[RingJourney] Missing custom assets in /public/journey/ (using studio SVG placeholders):\n${assetManifest.missing
          .map((f) => `  - /public/journey/${f}`)
          .join('\n')}`
      );
    }

    const params = new URLSearchParams(window.location.search);
    const isCal = params.get('calibrate') === '1';
    const rawPosParam = params.get('pos');

    const raf = window.requestAnimationFrame(() => {
      if (isCal) {
        setCalibrateOpen(true);
      }
      if (rawPosParam !== null) {
        const parsed = parseFloat(rawPosParam);
        if (!Number.isNaN(parsed)) {
          const clampedPos = clamp(parsed, 0, MAX_STAGE);
          const st = engineRef.current;
          st.frozenByCalibrate = true;
          st.introDone = true;
          st.pos = clampedPos;
          st.target = clampedPos;
          setStoreIntroDone(true);
          renderFrame();
          setHudState({
            pos: clampedPos,
            target: clampedPos,
            scale: st.scale,
            ox: st.ox,
            oy: st.oy,
            navOp: useJourneyStore.getState().navOpacity,
            frozen: true,
          });
        }
      }
    });

    return () => window.cancelAnimationFrame(raf);
  }, [assetManifest.missing, renderFrame, setStoreIntroDone]);

  // Lock Lenis while active & play Preloader -> Reference Intro Sequence
  useEffect(() => {
    const st = engineRef.current;
    if (isReducedMotion) {
      st.active = false;
      st.introDone = true;
      setStoreActive(false);
      setStoreIntroDone(true);
      setStoreNavOpacity(1);
      startLenis();
      return;
    }

    computeLayout();
    setStoreActive(true);
    stopLenis();

    if (!ready) return;
    if (st.introDone) return;

    let cancelled = false;

    const runIntro = () => {
      if (cancelled || st.introDone || st.frozenByCalibrate) return;

      const uiNodes = [taglineRef.current, scrollBtnRef.current, cartBtnRef.current].filter(
        Boolean
      ) as HTMLElement[];
      uiNodes.forEach((el) => {
        el.style.opacity = '0';
      });
      if (ghostRef.current) ghostRef.current.style.opacity = '0';

      const anims: Animation[] = [];

      uiNodes.forEach((el, i) => {
        anims.push(
          el.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: INTRO_TIMING.uiDuration,
            delay: INTRO_TIMING.uiBaseDelay + i * INTRO_TIMING.uiStagger,
            easing: 'ease-out',
            fill: 'forwards',
          })
        );
      });

      const R0 = INTRO_TIMING.ringDelay;
      if (ring1InRef.current) {
        anims.push(
          ring1InRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: INTRO_TIMING.ringFadeDuration,
            delay: R0,
            easing: 'linear',
            fill: 'both',
          })
        );
        anims.push(
          ring1InRef.current.animate(
            [
              { transform: 'translateY(8.5%)', filter: 'brightness(0.6)' },
              { transform: 'translateY(0)', filter: 'brightness(1)' },
            ],
            {
              duration: INTRO_TIMING.ringRiseDuration,
              delay: R0 + INTRO_TIMING.ringRiseDelayOffset,
              easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
              fill: 'both',
            }
          )
        );
      }

      if (glow1Ref.current) {
        anims.push(
          glow1Ref.current.animate(
            [
              { opacity: 0, transform: 'translate(-50%, -50%) scale(0.85)' },
              { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
            ],
            {
              duration: INTRO_TIMING.glowDuration,
              delay: R0,
              easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
              fill: 'both',
            }
          )
        );
      }

      if (ghostRef.current) {
        anims.push(
          ghostRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: INTRO_TIMING.ghostDuration,
            delay: R0 + INTRO_TIMING.ghostDelayOffset,
            easing: 'ease-out',
            fill: 'forwards',
          })
        );
      }

      const finish = () => {
        if (cancelled || st.introDone) return;
        st.introDone = true;
        setStoreIntroDone(true);
        uiNodes.forEach((el) => {
          el.style.opacity = '1';
        });
        if (ghostRef.current) ghostRef.current.style.opacity = '1';
        anims.forEach((a) => {
          try {
            a.commitStyles?.();
            a.cancel();
          } catch {
            // Safe ignore if detached
          }
        });
        if (glow1Ref.current) glow1Ref.current.style.transform = 'translate(-50%, -50%)';
        renderFrame();
      };

      Promise.all(anims.map((a) => a.finished)).then(finish).catch(finish);
      window.setTimeout(finish, INTRO_TIMING.introFailsafeTimeout);
    };

    const journeyImgs = Array.from(
      document.querySelectorAll('#ring-journey-root img')
    ) as HTMLImageElement[];
    Promise.race([
      Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        ...journeyImgs.map((img) =>
          img.decode ? img.decode().catch(() => {}) : Promise.resolve()
        ),
      ]),
      new Promise((resolve) => window.setTimeout(resolve, 700)),
    ]).then(runIntro);

    return () => {
      cancelled = true;
    };
  }, [
    computeLayout,
    isReducedMotion,
    ready,
    renderFrame,
    setStoreActive,
    setStoreIntroDone,
    setStoreNavOpacity,
    startLenis,
    stopLenis,
  ]);

  // Global listeners: wheel, touch swipe, keyboard, resize + re-entry at page top
  useEffect(() => {
    if (isReducedMotion) return;

    const st = engineRef.current;

    const handleResize = () => {
      computeLayout();
      if (calibrateOpen) {
        setHudState((prev) => ({
          ...prev,
          scale: st.scale,
          ox: st.ox,
          oy: st.oy,
        }));
      }
    };

    const handleWheel = (e: WheelEvent) => {
      // Strictly never intercept wheel when CartDrawer, Navbar menu, or any modal is open
      if (isOverlayBlockingJourney()) return;

      // Released mode: re-enter journey if scrolled to top and scrolling upward
      if (!st.active) {
        if ((window.scrollY || 0) <= 2 && e.deltaY < -4) {
          e.preventDefault();
          reenterJourney();
        }
        return;
      }

      e.preventDefault();
      if (st.frozenByCalibrate) return;

      const abs = Math.abs(e.deltaY);
      const now = performance.now();

      window.clearTimeout(st.quietTimer);
      st.quietTimer = window.setTimeout(() => {
        st.armed = true;
        st.lastAbs = 0;
      }, WHEEL_CONFIG.quietReArmMs);

      if (
        !st.armed &&
        abs >= WHEEL_CONFIG.spikeDelta &&
        abs > st.lastAbs * WHEEL_CONFIG.spikeMultiplier &&
        now - st.stepStart > WHEEL_CONFIG.spikeMinElapsedMs
      ) {
        st.armed = true;
      }

      st.lastAbs = abs;
      if (!st.armed || !st.introDone || abs < WHEEL_CONFIG.minDelta) return;

      const dir = e.deltaY > 0 ? 1 : -1;
      if (goToStage(st.target + dir)) {
        st.armed = false;
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (isOverlayBlockingJourney() || !st.active) return;
      st.ty = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isOverlayBlockingJourney() || !st.active) return;
      e.preventDefault();
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isOverlayBlockingJourney() || !st.active || st.frozenByCalibrate) return;
      if (st.ty === null || !st.introDone) return;
      const endY = e.changedTouches[0]?.clientY ?? st.ty;
      const d = st.ty - endY;
      st.ty = null;
      if (Math.abs(d) > 40) {
        goToStage(st.target + (d > 0 ? 1 : -1));
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOverlayBlockingJourney() || !st.active || !st.introDone || st.frozenByCalibrate) {
        return;
      }
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        goToStage(st.target + 1);
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        goToStage(st.target - 1);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(st.flushTimer);
      window.clearTimeout(st.quietTimer);
      if (st.rafId) cancelAnimationFrame(st.rafId);
      setStoreActive(false);
      setStoreNavOpacity(1);
      startLenis();
    };
  }, [
    calibrateOpen,
    computeLayout,
    goToStage,
    isReducedMotion,
    reenterJourney,
    setStoreActive,
    setStoreNavOpacity,
    startLenis,
  ]);

  const handleCalibrateScrub = useCallback(
    (nextPos: number) => {
      const st = engineRef.current;
      st.frozenByCalibrate = true;
      st.introDone = true;
      st.pos = clamp(nextPos, 0, MAX_STAGE);
      st.target = st.pos;
      setStoreIntroDone(true);
      renderFrame();
      setHudState({
        pos: st.pos,
        target: st.target,
        scale: st.scale,
        ox: st.ox,
        oy: st.oy,
        navOp: useJourneyStore.getState().navOpacity,
        frozen: true,
      });
    },
    [renderFrame, setStoreIntroDone]
  );

  const handleReleaseLive = useCallback(() => {
    const st = engineRef.current;
    st.frozenByCalibrate = false;
    setHudState((prev) => ({ ...prev, frozen: false }));
  }, []);

  const L = LAY[mode];

  // Reduced-motion accessibility fallback: clean stacked crawlable editorial sections
  if (isReducedMotion) {
    return (
      <div className="w-full" id="ring-journey-root">
        <HeroStage
          sectionRef={s0Ref}
          frameRef={f0Ref}
          ghostRef={ghostRef}
          taglineRef={taglineRef}
          scrollBtnRef={scrollBtnRef}
          cartBtnRef={cartBtnRef}
          mode={mode}
          taglineText={heroTagline}
          ghostText={ghostWord}
          featuredProduct={primaryHeroProduct}
          onScrollNext={() => {}}
          isReducedMotion
        />
        <BoxStage
          sectionRef={s1Ref}
          frameRef={f1Ref}
          listRef={listRef}
          boxBackRef={boxBackRef}
          headlineRef={headlineRef}
          mode={mode}
          categories={categories}
          hasBoxImage={assetManifest.available['box-open.png']}
          isReducedMotion
        />
        <div id="journey-after" />
      </div>
    );
  }

  return (
    <div id="ring-journey-root" className="relative w-full">
      {/* Document-flow spacer so releasing below shows natural vertical rhythm */}
      <div style={{ height: '100svh' }} aria-hidden="true" />

      {/* Active Fixed Full-Viewport Journey Stage */}
      <div
        className={
          journeyActive
            ? 'fixed inset-0 z-30 overflow-hidden'
            : 'relative -mt-[100svh] h-[100svh] overflow-hidden'
        }
      >
        <HeroStage
          sectionRef={s0Ref}
          frameRef={f0Ref}
          ghostRef={ghostRef}
          taglineRef={taglineRef}
          scrollBtnRef={scrollBtnRef}
          cartBtnRef={cartBtnRef}
          mode={mode}
          taglineText={heroTagline}
          ghostText={ghostWord}
          featuredProduct={primaryHeroProduct}
          onScrollNext={() => goToStage(1)}
          isReducedMotion={false}
        />

        <BoxStage
          sectionRef={s1Ref}
          frameRef={f1Ref}
          listRef={listRef}
          boxBackRef={boxBackRef}
          headlineRef={headlineRef}
          mode={mode}
          categories={categories}
          hasBoxImage={assetManifest.available['box-open.png']}
          isReducedMotion={false}
        />

        {/* Stage 3 Obsidian Destination Backdrop (visible at pos 1.5 -> 2 before full Stage 3-4) */}
        <section
          ref={s2Ref}
          id="journey-stage-preview"
          aria-label="Featured Solitaire Editions"
          style={{
            backgroundColor: JOURNEY_COLORS.darkBg,
            color: JOURNEY_COLORS.champagneText,
          }}
          className="absolute inset-0 overflow-hidden will-change-transform"
        >
          <div
            ref={f2Ref}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: L.W,
              height: L.H,
              transformOrigin: '0 0',
            }}
            className="flex items-center justify-center px-8"
          >
            <div className="max-w-3xl text-center space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#c9a45c]/35 text-[#c9a45c] text-[10px] uppercase tracking-[0.26em]">
                <Sparkles className="w-3 h-3" />
                <span>Curated Editions</span>
              </div>
              <h2 className="font-serif text-4xl sm:text-6xl font-light text-[#f1dcd0]">
                {primaryHeroProduct?.name || 'Royal Solitaire Editions'}
                {secondaryHeroProduct &&
                secondaryHeroProduct.id !== primaryHeroProduct?.id
                  ? ` & ${secondaryHeroProduct.name}`
                  : ''}
              </h2>
              <p className="text-xs sm:text-sm text-[#a8998c] max-w-md mx-auto">
                Scroll down or continue to explore full solitaire specifications and curated storefront pieces below.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => releaseJourney(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
                >
                  <span>Explore Storefront</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {primaryHeroProduct && (
                  <Link
                    href={`/product/${primaryHeroProduct.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#c9a45c]/40 hover:border-[#c9a45c] text-[#f1dcd0] text-xs uppercase tracking-[0.2em] transition-colors"
                  >
                    <span>View {primaryHeroProduct.name}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Flying Ring + Clipped Box Lip Overlay (active when journey owns screen) */}
        {journeyActive && (
          <OverlayLayer
            topFrameRef={topFrameRef}
            ring1Ref={ring1Ref}
            ring1InRef={ring1InRef}
            glow1Ref={glow1Ref}
            refl1Ref={refl1Ref}
            boxFrontRef={boxFrontRef}
            hasRingHero={assetManifest.available['ring-hero.png']}
            hasBoxImage={assetManifest.available['box-open.png']}
            frameWidth={L.W}
            frameHeight={L.H}
          />
        )}

        {/* Quick Skip Button while active (top-right on mobile so it never touches Add to Cart or BottomNav; bottom-right on desktop) */}
        {journeyActive && (
          <button
            type="button"
            onClick={() => releaseJourney(true)}
            className="fixed top-[84px] right-4 lg:top-auto lg:bottom-6 lg:right-6 z-40 px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-full border border-[#c9a45c]/45 bg-[#0a0a0a]/80 backdrop-blur-md text-[10px] uppercase tracking-[0.2em] text-[#e7cfa0] hover:bg-[#c9a45c] hover:text-[#0a0a0a] transition-colors"
          >
            Skip Journey
          </button>
        )}

        {/* Dev Calibration Reticles & Missing File Checklist (`?calibrate=1`) */}
        {calibrateOpen && (
          <CalibrationOverlay
            mode={mode}
            scale={hudState.scale}
            offsetX={hudState.ox}
            offsetY={hudState.oy}
            pos={hudState.pos}
            target={hudState.target}
            navOpacity={hudState.navOp}
            manifest={assetManifest}
            onScrubPos={handleCalibrateScrub}
            onReleaseLive={handleReleaseLive}
            isFrozen={hudState.frozen}
          />
        )}
      </div>

      {/* Anchor target scrolled to upon releasing Journey */}
      <div id="journey-after" />
    </div>
  );
}
