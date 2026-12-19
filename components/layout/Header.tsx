'use client';

import React from 'react';
import Navbar, { NavbarProps } from '@/components/Navbar';

/**
 * Delegating wrapper keeping existing `<Header />` imports across storefront pages intact
 * while rendering the Phase 3 luxury `<Navbar />`.
 */
export default function Header({ categories = [] }: NavbarProps) {
  return <Navbar categories={categories} />;
}
