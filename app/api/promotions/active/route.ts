import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const now = new Date();
    const promotions = await prisma.promotion.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { discountPercent: 'desc' },
      take: 5,
    });

    return NextResponse.json({ success: true, promotions });
  } catch (err: unknown) {
    console.error('[Active Promotions GET]:', err);
    return NextResponse.json({ success: false, promotions: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json();
    const cleanCode = (code || '').toString().trim().toUpperCase();

    if (!cleanCode) {
      return NextResponse.json({ error: 'Please enter a promo coupon code.' }, { status: 400 });
    }

    const now = new Date();
    const promo = await prisma.promotion.findFirst({
      where: {
        code: cleanCode,
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    });

    if (!promo) {
      return NextResponse.json(
        { error: `Coupon code "${cleanCode}" is invalid or not active during this schedule window.` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      code: promo.code,
      discountPercent: promo.discountPercent || 0,
      title: promo.title,
    });
  } catch (err: unknown) {
    console.error('[Validate Promo Code]:', err);
    return NextResponse.json({ error: 'Failed to validate coupon code.' }, { status: 500 });
  }
}
