'use client';

import { create } from 'zustand';

interface BrandState {
  siteName: string;
  siteLogo: string;
  ownerWhatsappNumber: string;
  loaded: boolean;
  fetchBrand: () => Promise<void>;
  setBrand: (data: { siteName?: string; siteLogo?: string; ownerWhatsappNumber?: string }) => void;
}

export const useBrandStore = create<BrandState>((set, get) => ({
  siteName: 'Shree Fashion Jewellery',
  siteLogo: '/images/logo.png',
  ownerWhatsappNumber: '+916352273970',
  loaded: false,

  fetchBrand: async () => {
    if (get().loaded) return;
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      const data = await res.json();
      if (data?.settings) {
        set({
          siteName: data.settings.siteName || 'Shree Fashion Jewellery',
          siteLogo: data.settings.siteLogo || '/images/logo.png',
          ownerWhatsappNumber: data.settings.ownerWhatsappNumber || '+916352273970',
          loaded: true,
        });
      }
    } catch {
      set({ loaded: true });
    }
  },

  setBrand: (data) =>
    set((state) => ({
      siteName: data.siteName !== undefined ? data.siteName : state.siteName,
      siteLogo: data.siteLogo !== undefined ? data.siteLogo : state.siteLogo,
      ownerWhatsappNumber:
        data.ownerWhatsappNumber !== undefined ? data.ownerWhatsappNumber : state.ownerWhatsappNumber,
      loaded: true,
    })),
}));
