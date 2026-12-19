'use client';

import { create } from 'zustand';

interface JourneyState {
  /** True when RingJourney owns the viewport and pauses Lenis scrolling */
  isActive: boolean;
  /** True once initial intro reveal finishes (or skipped via reduced-motion) */
  introDone: boolean;
  /** Navbar opacity coordinated by journey stage (0..1) */
  navOpacity: number;
  /** Current continuous timeline position (0..4) */
  pos: number;
  /** True when Navbar fullscreen menu, search, or account dropdown is open */
  navbarOverlayOpen: boolean;
  setIsActive: (active: boolean) => void;
  setIntroDone: (done: boolean) => void;
  setNavOpacity: (opacity: number) => void;
  setPos: (pos: number) => void;
  setNavbarOverlayOpen: (open: boolean) => void;
}

export const useJourneyStore = create<JourneyState>((set) => ({
  isActive: false,
  introDone: false,
  navOpacity: 1,
  pos: 0,
  navbarOverlayOpen: false,
  setIsActive: (isActive) => set({ isActive }),
  setIntroDone: (introDone) => set({ introDone }),
  setNavOpacity: (navOpacity) => set({ navOpacity }),
  setPos: (pos) => set({ pos }),
  setNavbarOverlayOpen: (navbarOverlayOpen) => set({ navbarOverlayOpen }),
}));
