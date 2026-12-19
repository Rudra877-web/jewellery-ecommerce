import React from 'react';
import Header from '@/components/layout/Header';
import RingJourneyShowcase from '@/components/RingJourney/RingJourneyShowcase';
import TrustBar from '@/components/home/TrustBar';
import Collection from '@/components/Collection';
import FeaturedSolitaire from '@/components/Collection/FeaturedSolitaire';
import Story from '@/components/Story';
import BestSellingSection from '@/components/home/BestSellingSection';
import Footer from '@/components/layout/Footer';
import prisma from '@/lib/prisma';
import { resolveJourneyAssetsServer } from '@/lib/journey/assets-server';
import { CategoryData, HeroSlideData, ProductData } from '@/types/jewellery';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let categories: CategoryData[] = [];
  let slides: HeroSlideData[] = [];
  let products: ProductData[] = [];
  let brandName = 'Shree Fashion Jewellery';

  try {
    // 1. Fetch categories
    const rawCategories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { products: { where: { status: 'ACTIVE' } } },
        },
      },
    });

    categories = rawCategories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      image: c.image,
      sortOrder: c.sortOrder,
      _count: { products: c._count.products },
    }));

    // 2. Fetch brand settings & active hero slides from admin database
    const [settings, rawSlides] = await Promise.all([
      prisma.adminSettings.findUnique({ where: { id: 'default' } }),
      prisma.heroSlide.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
    ]);

    if (settings?.siteName) {
      brandName = settings.siteName;
    }

    slides = rawSlides.map((s) => ({
      id: s.id,
      title: s.title,
      subtitle: s.subtitle,
      ctaText: s.ctaText,
      ctaLink: s.ctaLink,
      imageUrl: s.imageUrl,
      sortOrder: s.sortOrder,
      isActive: s.isActive,
    }));

    // 3. Fetch Best Selling products (ranked by unitsSold, then isBestseller flag)
    const rawProducts = await prisma.product.findMany({
      where: { status: 'ACTIVE' },
      orderBy: [
        { unitsSold: 'desc' },
        { isBestseller: 'desc' },
        { createdAt: 'desc' },
      ],
      take: 8,
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    products = rawProducts.map((p) => ({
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
      images: p.images.split('|').map((s) => s.trim()).filter(Boolean),
      isBestseller: p.isBestseller,
      unitsSold: p.unitsSold,
      status: p.status as 'ACTIVE' | 'INACTIVE' | 'DRAFT',
      categoryId: p.categoryId,
      category: p.category,
      subcategory: p.subcategory,
      sizes: p.sizes || undefined,
      colors: p.colors || undefined,
      groupId: p.groupId || undefined,
      isClearance: p.isClearance,
      clearancePrice: p.clearancePrice || undefined,
      createdAt: p.createdAt.toISOString(),
    }));
  } catch (err) {
    console.warn(
      '[HomePage] Database query skipped or failed during build/prerender:',
      err instanceof Error ? err.message : err
    );
  }

  const journeyAssetManifest = resolveJourneyAssetsServer();
  const featuredSolitaire =
    products.find(
      (p) =>
        p.category?.slug === 'solitaires' ||
        p.name.toLowerCase().includes('solitaire')
    ) || products[0] || null;

  // Featured solitaire & ring products passed to RingJourney
  const journeyProducts = [
    featuredSolitaire,
    ...products.filter((p) => p.id !== featuredSolitaire?.id),
  ].filter(Boolean) as ProductData[];

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
      {/* 1. Navbar */}
      <Header categories={categories} />

      {/* 2. Cinematic Preloader + 4-Stage Ring Journey (Stages 1-2 active) */}
      <RingJourneyShowcase
        slides={slides}
        categories={categories}
        featuredProducts={journeyProducts.slice(0, 2)}
        brandName={brandName}
        assetManifest={journeyAssetManifest}
      />

      {/* 2.5 Royal Heritage Assurance Trust Bar */}
      <TrustBar />

      {/* 3. Pinned Horizontal-Scroll Collections Section */}
      <Collection categories={categories} />

      {/* 4. Featured "The Solitaire" Sequential Detail Spotlight */}
      <FeaturedSolitaire product={featuredSolitaire} />

      {/* 5. Pinned Word-by-Word Storytelling & Dark Blue Silk Section */}
      <Story />

      {/* 6. Best Selling Products Section */}
      <BestSellingSection products={products} />

      {/* 7. Footer */}
      <Footer />
    </div>
  );
}
