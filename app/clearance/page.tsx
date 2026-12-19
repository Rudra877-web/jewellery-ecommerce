import React from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ClearanceView from '@/components/clearance/ClearanceView';
import prisma from '@/lib/prisma';
import { ProductData } from '@/types/jewellery';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Clearance Sale — Up to 50% Off | Shree Fashion Jewellery',
  description:
    'Exclusive limited-stock clearance on premium 18K micro gold PVD plated anti-tarnish jewellery, waterproof kadas, choker necklaces, and solitaire rings.',
};

export default async function ClearancePage() {
  let clearanceProducts: ProductData[] = [];

  try {
    const rawProducts = await prisma.product.findMany({
      where: {
        status: 'ACTIVE',
        isClearance: true,
      },
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
      orderBy: [{ unitsSold: 'desc' }, { price: 'asc' }],
    });

    clearanceProducts = rawProducts.map((p) => {
      const images = p.images ? p.images.split('|').map((s) => s.trim()) : [];
      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        mrp: p.mrp,
        stock: p.stock,
        metal: p.metal,
        purity: p.purity,
        stone: p.stone,
        occasion: p.occasion,
        gender: p.gender,
        weightGrams: p.weightGrams,
        unitsSold: p.unitsSold,
        images,
        isBestseller: p.isBestseller,
        status: p.status as 'ACTIVE' | 'INACTIVE' | 'DRAFT',
        categoryId: p.categoryId,
        category: p.category,
        subcategory: p.subcategory || undefined,
        sizes: p.sizes || undefined,
        colors: p.colors || undefined,
        groupId: p.groupId || undefined,
        isClearance: p.isClearance,
        clearancePrice: p.clearancePrice || undefined,
      };
    });

    // If clearance count is low, add high discount items as backup
    if (clearanceProducts.length < 4) {
      const backupProducts = await prisma.product.findMany({
        where: {
          status: 'ACTIVE',
          isClearance: false,
        },
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
        },
        take: 8,
        orderBy: { unitsSold: 'desc' },
      });

      const formattedBackup = backupProducts.map((p) => {
        const images = p.images ? p.images.split('|').map((s) => s.trim()) : [];
        return {
          id: p.id,
          sku: p.sku,
          name: p.name,
          slug: p.slug,
          description: p.description,
          price: p.price,
          mrp: p.mrp,
          stock: p.stock,
          metal: p.metal,
          purity: p.purity,
          stone: p.stone,
          occasion: p.occasion,
          gender: p.gender,
          weightGrams: p.weightGrams,
          unitsSold: p.unitsSold,
          images,
          isBestseller: p.isBestseller,
          status: p.status as 'ACTIVE' | 'INACTIVE' | 'DRAFT',
          categoryId: p.categoryId,
          category: p.category,
          subcategory: p.subcategory || undefined,
          sizes: p.sizes || undefined,
          colors: p.colors || undefined,
          groupId: p.groupId || undefined,
          isClearance: true,
          clearancePrice: Math.round(p.price * 0.75),
        };
      });

      clearanceProducts = [...clearanceProducts, ...formattedBackup];
    }
  } catch (err) {
    console.error('Error fetching clearance products:', err);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f1dcd0] flex flex-col">
      <Header />
      <main className="flex-1">
        <ClearanceView products={clearanceProducts} />
      </main>
      <Footer />
    </div>
  );
}
