import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryView from '@/components/category/CategoryView';
import prisma from '@/lib/prisma';
import { CategoryData, ProductData } from '@/types/jewellery';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === 'all') {
    return {
      title: 'All Jewellery Collections | Shree Fashion Jewellery',
      description: 'Explore our complete catalogue of 18K Micro Gold PVD Plated, Anti-Tarnish & Waterproof fashion jewellery.',
    };
  }

  try {
    const category = await prisma.category.findUnique({
      where: { slug },
    });

    if (!category) return { title: 'Category Not Found | Shree Fashion Jewellery' };

    return {
      title: `${category.name} Collection | Shree Fashion Jewellery`,
      description: category.description || `Waterproof & anti-tarnish ${category.name} crafted in 18K micro gold PVD plating.`,
    };
  } catch {
    return { title: 'Collections | Shree Fashion Jewellery' };
  }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  let allCategories: CategoryData[] = [];
  let currentCategory: CategoryData = {
    id: 'all',
    name: 'All Creations',
    slug: 'all',
    description: 'Explore our complete repertoire of timeless royal Indian fine jewellery.',
    sortOrder: 0,
  };
  let products: ProductData[] = [];

  try {
    // 1. Fetch all categories for navigation
    const allCategoriesRaw = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
    });

    allCategories = allCategoriesRaw.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      image: c.image,
      sortOrder: c.sortOrder,
    }));

    let productsQueryWhere: Record<string, unknown> = { status: 'ACTIVE' };

    if (slug !== 'all') {
      const foundCategory = allCategoriesRaw.find((c) => c.slug === slug);
      if (!foundCategory) {
        notFound();
      }
      currentCategory = {
        id: foundCategory.id,
        name: foundCategory.name,
        slug: foundCategory.slug,
        description: foundCategory.description,
        image: foundCategory.image,
        sortOrder: foundCategory.sortOrder,
      };
      productsQueryWhere = {
        status: 'ACTIVE',
        categoryId: foundCategory.id,
      };
    }

    // 2. Fetch products in this category
    const rawProducts = await prisma.product.findMany({
      where: productsQueryWhere,
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
      orderBy: [
        { unitsSold: 'desc' },
        { isBestseller: 'desc' },
      ],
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
    console.warn('[CategoryPage] Database query skipped or failed:', err);
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
      <Header categories={allCategories} />
      <div className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-6">
              <div className="h-12 w-64 rounded-xl luxury-skeleton" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-2xl luxury-skeleton" />
                ))}
              </div>
            </div>
          }
        >
          <CategoryView
            category={currentCategory}
            initialProducts={products}
            allCategories={allCategories}
          />
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}
