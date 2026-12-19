import React from 'react';
import Link from 'next/link';
import { ArrowRight, Flame } from 'lucide-react';
import { ProductData } from '@/types/jewellery';
import ProductCard from '@/components/product/ProductCard';

interface BestSellingSectionProps {
  products: ProductData[];
}

export default function BestSellingSection({ products }: BestSellingSectionProps) {
  return (
    <section className="py-12 sm:py-20 bg-[#0e0d0b] text-[#f1dcd0] border-b border-[#c9a45c]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 border-b border-[#c9a45c]/20 pb-5 sm:pb-6 gap-3 sm:gap-4">
          <div className="space-y-1.5 sm:space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.25em] uppercase text-[#c9a45c]">
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#c9a45c]" />
              <span>Most Adored Creations</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#f1dcd0]">
              Best Selling Jewellery
            </h2>
            <p className="text-xs sm:text-sm text-[#f1dcd0]/65 font-light">
              Ranked by our patrons’ cherished orders across India. Handcrafted to order.
            </p>
          </div>

          <Link
            href="/category/all?sort=bestseller"
            className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs uppercase tracking-widest font-semibold text-[#f1dcd0] hover:text-[#c9a45c] group transition-colors self-start md:self-auto pt-1"
          >
            <span>View All Masterpieces</span>
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Products Grid: 2 columns on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
          {products.slice(0, 8).map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              indexLabel={String(idx + 1).padStart(2, '0')}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
