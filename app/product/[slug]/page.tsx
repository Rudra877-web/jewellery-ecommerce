import React from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ProductDetailView from '@/components/product/ProductDetailView';
import prisma from '@/lib/prisma';
import { CategoryData, ProductData } from '@/types/jewellery';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ size?: string; color?: string; coupon?: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const [product, settings] = await Promise.all([
      prisma.product.findUnique({
        where: { slug },
        include: { category: true },
      }),
      prisma.adminSettings.findUnique({ where: { id: 'default' } }),
    ]);

    const brandName = settings?.siteName || 'Shree Fashion Jewellery';

    if (!product) {
      return { title: `Product Not Found | ${brandName}` };
    }

    const images = product.images.split('|').map((s) => s.trim()).filter(Boolean);

    return {
      title: `${product.name} | ${brandName}`,
      description: product.description,
      openGraph: {
        title: `${product.name} | ${brandName}`,
        description: product.description,
        images: images.length > 0 ? [{ url: images[0] }] : undefined,
      },
    };
  } catch {
    return { title: 'Anti-Tarnish Jewellery | Shree Fashion Jewellery' };
  }
}

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const { slug } = await params;
  const resolvedSearch = searchParams ? await searchParams : {};

  let rawProduct = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let rawGrouped: any[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let rawRelated: any[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let allCategoriesRaw: any[] = [];
  let brandName = 'Shree Fashion Jewellery';

  try {
    // 1. Fetch Product & AdminSettings
    const [prodRes, settingsRes] = await Promise.all([
      prisma.product.findUnique({
        where: { slug },
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
        },
      }),
      prisma.adminSettings.findUnique({ where: { id: 'default' } }),
    ]);

    rawProduct = prodRes;
    if (settingsRes?.siteName) brandName = settingsRes.siteName;

    if (rawProduct && rawProduct.status !== 'INACTIVE') {
      // 2. Fetch Grouped Products (sharing groupId) & Related Products & Categories
      const [groupedRes, relatedRes, categoriesRes] = await Promise.all([
        rawProduct.groupId
          ? prisma.product.findMany({
              where: {
                groupId: rawProduct.groupId,
                status: 'ACTIVE',
              },
              orderBy: { price: 'asc' },
            })
          : Promise.resolve([]),
        prisma.product.findMany({
          where: {
            categoryId: rawProduct.categoryId,
            id: { not: rawProduct.id },
            status: 'ACTIVE',
          },
          take: 4,
          orderBy: { unitsSold: 'desc' },
        }),
        prisma.category.findMany({
          orderBy: { sortOrder: 'asc' },
        }),
      ]);

      rawGrouped = groupedRes;
      rawRelated = relatedRes;
      allCategoriesRaw = categoriesRes;
    }
  } catch (err) {
    console.warn('[ProductPage] Database query skipped or failed:', err);
  }

  if (!rawProduct || rawProduct.status === 'INACTIVE') {
    notFound();
  }

  const product: ProductData = {
    id: rawProduct.id,
    sku: rawProduct.sku,
    name: rawProduct.name,
    slug: rawProduct.slug,
    description: rawProduct.description,
    price: rawProduct.price,
    mrp: rawProduct.mrp,
    stock: rawProduct.stock,
    metal: rawProduct.metal,
    purity: rawProduct.purity,
    stone: rawProduct.stone,
    occasion: rawProduct.occasion,
    gender: rawProduct.gender,
    weightGrams: rawProduct.weightGrams,
    images: rawProduct.images.split('|').map((s: string) => s.trim()).filter(Boolean),
    isBestseller: rawProduct.isBestseller,
    unitsSold: rawProduct.unitsSold,
    status: rawProduct.status as 'ACTIVE' | 'INACTIVE' | 'DRAFT',
    categoryId: rawProduct.categoryId,
    category: rawProduct.category,
    subcategory: rawProduct.subcategory,
    sizes: rawProduct.sizes || undefined,
    colors: rawProduct.colors || undefined,
    groupId: rawProduct.groupId || undefined,
    isClearance: rawProduct.isClearance,
    clearancePrice: rawProduct.clearancePrice || undefined,
    createdAt: rawProduct.createdAt.toISOString(),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapProductData = (p: any): ProductData => ({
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
    images: p.images.split('|').map((s: string) => s.trim()).filter(Boolean),
    isBestseller: p.isBestseller,
    unitsSold: p.unitsSold,
    status: p.status as 'ACTIVE' | 'INACTIVE' | 'DRAFT',
    categoryId: p.categoryId,
    subcategory: p.subcategory,
    sizes: p.sizes || undefined,
    colors: p.colors || undefined,
    groupId: p.groupId || undefined,
    isClearance: p.isClearance,
    clearancePrice: p.clearancePrice || undefined,
  });

  const groupedProducts: ProductData[] = rawGrouped.map(mapProductData);
  const relatedProducts: ProductData[] = rawRelated.map(mapProductData);

  const allCategories: CategoryData[] = allCategoriesRaw.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    sortOrder: c.sortOrder,
  }));

  const effectivePrice =
    product.isClearance && product.clearancePrice ? product.clearancePrice : product.price;

  // 4. Schema.org JSON-LD structured data for Google Shopping and Rich Results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images,
    description: product.description,
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: effectivePrice,
      itemCondition: 'https://schema.org/NewCondition',
      availability:
        product.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: brandName,
      },
    },
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
      {/* JSON-LD Product Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header categories={allCategories} />
      <main className="flex-1">
        <ProductDetailView
          product={product}
          groupedProducts={groupedProducts}
          relatedProducts={relatedProducts}
          initialSize={resolvedSearch.size}
          initialColor={resolvedSearch.color}
        />
      </main>
      <Footer />
    </div>
  );
}
