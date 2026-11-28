import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkAdminSession } from '@/lib/admin-auth';

// Standard Indian Festivals for Jewellery E-Commerce Marketing
export const INDIAN_FESTIVALS = [
  { name: 'Makar Sankranti & Pongal', month: 1, day: 14, defaultDiscount: 15, tag: 'Harvest & Gold Buying' },
  { name: 'Republic Day Sale', month: 1, day: 26, defaultDiscount: 20, tag: 'National Celebration' },
  { name: "Valentine's Week", month: 2, day: 14, defaultDiscount: 20, tag: 'Rings & Hearts Season' },
  { name: 'Maha Shivratri', month: 3, day: 8, defaultDiscount: 15, tag: 'Auspicious Blessings' },
  { name: 'Holi Dhamaka', month: 3, day: 25, defaultDiscount: 20, tag: 'Festival of Colors' },
  { name: 'Chaitra Navratri / Ugadi', month: 4, day: 9, defaultDiscount: 20, tag: 'New Year Celebrations' },
  { name: 'Akshaya Tritiya (Major Gold/Jewellery Rush)', month: 5, day: 10, defaultDiscount: 25, tag: 'Peak Jewellery Buying Day' },
  { name: 'Raksha Bandhan', month: 8, day: 19, defaultDiscount: 20, tag: 'Gifting For Sisters' },
  { name: 'Janmashtami', month: 8, day: 26, defaultDiscount: 15, tag: 'Devotional Collection' },
  { name: 'Ganesh Chaturthi', month: 9, day: 7, defaultDiscount: 20, tag: 'Grand Festive Welcome' },
  { name: 'Sharad Navratri & Durga Puja', month: 10, day: 3, defaultDiscount: 25, tag: '9 Days Of Dandiya & Elegance' },
  { name: 'Karwa Chauth (Massive Jewellery Demand)', month: 10, day: 20, defaultDiscount: 30, tag: 'Suhag & Bridal Jewellery' },
  { name: 'Dhanteras (Supreme Jewellery Buying Festival)', month: 11, day: 10, defaultDiscount: 25, tag: 'Auspicious Wealth Buying' },
  { name: 'Diwali Lakshmi Pujan', month: 11, day: 12, defaultDiscount: 30, tag: 'The Royal Deepawali Dhamaka' },
  { name: 'Wedding Season & Year-End Clearance', month: 12, day: 25, defaultDiscount: 35, tag: 'Grand Winter Nuptials' },
];

export async function GET(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const promotions = await prisma.promotion.findMany({
      orderBy: { startDate: 'asc' },
    });

    const products = await prisma.product.findMany({
      where: { status: 'ACTIVE' },
      select: {
        id: true,
        sku: true,
        name: true,
        price: true,
        slug: true,
        sizes: true,
        colors: true,
        images: true,
      },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      promotions,
      festivals: INDIAN_FESTIVALS,
      products,
    });
  } catch (error: unknown) {
    console.error('Error fetching promotions:', error);
    return NextResponse.json({ error: 'Failed to fetch promotions' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      description,
      code,
      discountPercent = 20,
      festivalName,
      startDate,
      endDate,
      channel = 'WHATSAPP',
      productLink,
    } = body;

    if (!title || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Promotion title, start date, and end date are required.' },
        { status: 400 }
      );
    }

    const created = await prisma.promotion.create({
      data: {
        title: title.trim(),
        description: description?.trim() || '',
        code: (code || `FESTIVE${discountPercent}`).trim().toUpperCase(),
        discountPercent: parseInt(discountPercent, 10) || 20,
        festivalName: festivalName?.trim() || null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        channel: channel || 'WHATSAPP',
        productLink: productLink?.trim() || null,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Promotion scheduled successfully.',
      promotion: created,
    });
  } catch (error: unknown) {
    console.error('Error creating promotion:', error);
    return NextResponse.json({ error: 'Failed to create promotion' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Promotion ID is required.' }, { status: 400 });
    }

    await prisma.promotion.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Promotion deleted successfully.',
    });
  } catch (error: unknown) {
    console.error('Error deleting promotion:', error);
    return NextResponse.json({ error: 'Failed to delete promotion' }, { status: 500 });
  }
}
