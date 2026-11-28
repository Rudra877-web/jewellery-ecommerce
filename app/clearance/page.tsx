import React from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/product/ProductCard';
import prisma from '@/lib/prisma';
import { ProductData } from '@/types/jewellery';
import { Sparkles, Flame, ShieldCheck, Tag } from 'lucide-react';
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
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Clearance Hero Banner */}
        <section className="relative bg-gradient-to-br from-red-950 via-stone-950 to-stone-900 text-white py-12 sm:py-16 overflow-hidden border-b border-red-900/50">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-600/20 via-transparent to-transparent pointer-events-none" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/30 border border-red-500/50 text-red-200 text-xs font-bold uppercase tracking-widest shadow-inner animate-pulse">
              <Flame className="w-4 h-4 text-red-400" />
              <span>Limited Stock • Final Reductions</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white">
              Festive Clearance Sale
            </h1>

            <p className="max-w-2xl mx-auto text-xs sm:text-sm text-stone-300 font-light leading-relaxed">
              Discover up to <span className="font-bold text-[#D4AF37]">50% savings</span> on our handcrafted
              18K micro gold PVD plated anti-tarnish & waterproof designs. Each piece carries our lifetime non-fading
              guarantee.
            </p>

            <div className="pt-2 flex flex-wrap justify-center gap-4 text-[11px] text-stone-300">
              <span className="flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#D4AF37]" />
                Extra festive discount applied automatically
              </span>
              <span className="text-stone-600">•</span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                100% Anti-Tarnish & Waterproof
              </span>
            </div>
          </div>
        </section>

        {/* Product Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex items-center justify-between pb-6 border-b border-stone-200">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                Clearance Creations
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Showing {clearanceProducts.length} items on clearance
              </p>
            </div>

            <span className="text-xs px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 font-bold uppercase tracking-wider">
              Special Clearance Pricing
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 pt-8">
            {clearanceProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
