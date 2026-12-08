import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkAdminSession } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get('search') || '';
    const categoryId = req.nextUrl.searchParams.get('categoryId') || '';

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (categoryId && categoryId !== 'all') {
      where.categoryId = categoryId;
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    });

    return NextResponse.json({ success: true, products });
  } catch (err: unknown) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

// Create new product manually
export async function POST(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const body = await req.json();
    const {
      sku,
      name,
      description,
      price,
      mrp,
      stock,
      metal,
      purity,
      stone,
      occasion,
      gender,
      weightGrams,
      images,
      isBestseller,
      categoryId,
      subcategory,
      status,
      sizes,
      colors,
      groupId,
      isClearance,
      clearancePrice,
      dispatchCity,
    } = body;

    if (!sku || !name || !categoryId || !price) {
      return NextResponse.json({ error: 'SKU, Name, Category and Price are required.' }, { status: 400 });
    }

    const slug = `${name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-')}-${sku.toLowerCase()}`;

    const product = await prisma.product.create({
      data: {
        sku: sku.trim(),
        name: name.trim(),
        slug,
        description: description?.trim() || `${name} - Anti-Tarnish & Waterproof Fashion Jewellery`,
        price: parseFloat(price),
        mrp: parseFloat(mrp || price),
        stock: parseInt(stock, 10) || 10,
        metal: metal || 'Stainless Steel & Brass',
        purity: purity || '18K Micro Gold PVD',
        stone: stone || 'AAA+ Cubic Zirconia',
        occasion: occasion || 'Festive',
        gender: gender || 'Women',
        weightGrams: parseFloat(weightGrams) || 12.0,
        images: images || '/products/gold-floral-ring.jpg',
        isBestseller: Boolean(isBestseller),
        categoryId,
        subcategory,
        status: status || 'ACTIVE',
        sizes: sizes?.trim() || null,
        colors: colors?.trim() || null,
        groupId: groupId?.trim() || null,
        isClearance: Boolean(isClearance),
        clearancePrice: clearancePrice ? parseFloat(clearancePrice) : null,
        dispatchCity: dispatchCity?.trim() || null,
      },
    });

    return NextResponse.json({ success: true, product });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create product' },
      { status: 500 }
    );
  }
}

// Fast patch for best-seller toggle or status toggle
export async function PATCH(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const { id, isBestseller, status, dispatchCity } = await req.json();

    const data: Record<string, unknown> = {};
    if (typeof isBestseller === 'boolean') data.isBestseller = isBestseller;
    if (typeof status === 'string') data.status = status;
    if (dispatchCity !== undefined) data.dispatchCity = typeof dispatchCity === 'string' ? dispatchCity.trim() || null : null;

    const updated = await prisma.product.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (err: unknown) {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}
