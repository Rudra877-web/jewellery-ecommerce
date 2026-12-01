import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Shree Fashion Jewellery updates...');

  // 1. Update AdminSettings
  await prisma.adminSettings.upsert({
    where: { id: 'default' },
    update: {
      siteName: 'Shree Fashion Jewellery',
      siteLogo: '/images/logo.png',
      pincodeMode: 'BLACKLIST',
    },
    create: {
      id: 'default',
      siteName: 'Shree Fashion Jewellery',
      siteLogo: '/images/logo.png',
      pincodeMode: 'BLACKLIST',
      ownerWhatsappNumber: '+91 98765 43210',
      shiprocketSandbox: true,
      razorpayKeyId: 'rzp_test_jewellerymate',
      razorpayKeySecret: 'mock_razorpay_secret_key',
      whatsappProvider: 'meta',
    },
  });
  console.log('AdminSettings updated with Shree Fashion Jewellery.');

  // 2. Seed initial Blacklisted Pincodes
  const initialBlacklisted = [
    { pincode: '383205', city: 'Sabarkantha', state: 'Gujarat', reason: 'Unserviceable courier route / remote destination' },
    { pincode: '799001', city: 'Agartala', state: 'Tripura', reason: 'Remote courier transit restriction' },
    { pincode: '795001', city: 'Imphal', state: 'Manipur', reason: 'High RTO / Border courier delay' },
    { pincode: '190001', city: 'Srinagar', state: 'Jammu & Kashmir', reason: 'Hazardous air route security delay' },
  ];

  for (const item of initialBlacklisted) {
    await prisma.pincodeRule.upsert({
      where: { pincode: item.pincode },
      update: { type: 'BLACKLIST', reason: item.reason, isActive: true },
      create: {
        pincode: item.pincode,
        city: item.city,
        state: item.state,
        type: 'BLACKLIST',
        reason: item.reason,
        isActive: true,
      },
    });
  }
  console.log('Pincode rules initialized.');

  // 3. Seed Indian Festivals & Promotions
  const samplePromotions = [
    {
      title: 'Diwali Mahotsav — Anti-Tarnish Festive Glow',
      description: 'Exclusive 30% discount on all Waterproof Kundan & Polki bridal choker sets.',
      code: 'DIWALI30',
      discountPercent: 30,
      bannerText: 'Diwali Special: Flat 30% OFF on Festive Anti-Tarnish Sets!',
      festivalName: 'Diwali',
      targetType: 'CATEGORY',
      channel: 'ALL',
      startDate: new Date('2026-10-25T00:00:00Z'),
      endDate: new Date('2026-11-15T23:59:59Z'),
      isActive: true,
    },
    {
      title: 'Karwa Chauth Suhag Collection',
      description: 'Handcrafted 18K Gold Plated Mangalsutras & Meenakari Bangles with lifetime shine guarantee.',
      code: 'SUHAG25',
      discountPercent: 25,
      bannerText: 'Karwa Chauth Special: Buy 1 Get 1 on Anti-Tarnish Mangalsutras',
      festivalName: 'Karwa Chauth',
      targetType: 'ALL',
      channel: 'WHATSAPP',
      startDate: new Date('2026-10-15T00:00:00Z'),
      endDate: new Date('2026-11-02T23:59:59Z'),
      isActive: true,
    },
    {
      title: 'Dhanteras Prosperity Offer',
      description: 'Flat 20% off on all 18K PVD Coated Gold Finish Jewellery & Daily Wear Solitaires.',
      code: 'DHAN20',
      discountPercent: 20,
      bannerText: 'Celebrate Dhanteras with Eternal Anti-Tarnish Shine',
      festivalName: 'Dhanteras',
      targetType: 'ALL',
      channel: 'SMS',
      startDate: new Date('2026-10-28T00:00:00Z'),
      endDate: new Date('2026-11-10T23:59:59Z'),
      isActive: true,
    },
    {
      title: 'Monsoon Clearance Sale',
      description: 'Huge clearance savings on seasonal fashion and imitation jewellery.',
      code: 'CLEARANCE50',
      discountPercent: 50,
      bannerText: 'CLEARANCE BLOWOUT: Up to 60% OFF on Selected Designs!',
      festivalName: 'Clearance',
      targetType: 'ALL',
      channel: 'ALL',
      startDate: new Date('2026-07-01T00:00:00Z'),
      endDate: new Date('2026-12-31T23:59:59Z'),
      isActive: true,
    },
  ];

  for (const promo of samplePromotions) {
    const existing = await prisma.promotion.findFirst({ where: { title: promo.title } });
    if (!existing) {
      await prisma.promotion.create({ data: promo });
    }
  }
  console.log('Promotions and Festival Calendar seeded.');

  // 4. Update HeroSlides with Anti-Tarnish & Waterproof copy
  const heroUpdates = [
    {
      sortOrder: 1,
      title: 'The Royal Heritage Anti-Tarnish Bridal Collection',
      subtitle: '18K Micro Gold PVD Plated, Waterproof & Non-Fading Imitation Polki & Jewellery Sets.',
      ctaText: 'Explore Bridal Collection',
      ctaLink: '/category/necklaces',
    },
    {
      sortOrder: 2,
      title: 'Waterproof AAA+ Zirconia Solitaires',
      subtitle: 'Tarnish-resistant, sweatproof & hypoallergenic finishes in 18K Gold, Rose Gold & Silver Rhodium.',
      ctaText: 'Discover Solitaires',
      ctaLink: '/category/solitaires',
    },
    {
      sortOrder: 3,
      title: 'Signature Festive Kadas & Clearance',
      subtitle: 'Everyday comfort waterproof kadas and festival collections crafted to retain lifetime shine.',
      ctaText: 'Shop Clearance Sale',
      ctaLink: '/clearance',
    },
  ];

  const existingSlides = await prisma.heroSlide.findMany({ orderBy: { sortOrder: 'asc' } });
  for (let i = 0; i < existingSlides.length; i++) {
    const upd = heroUpdates[i];
    if (upd) {
      await prisma.heroSlide.update({
        where: { id: existingSlides[i].id },
        data: {
          title: upd.title,
          subtitle: upd.subtitle,
          ctaText: upd.ctaText,
          ctaLink: upd.ctaLink,
        },
      });
    }
  }
  console.log('HeroSlides updated to Anti-Tarnish & Waterproof copy.');

  // 5. Update Categories images & descriptions
  const categoryUpdates: Record<string, { image: string; description: string }> = {
    rings: {
      image: '/categories/rings.jpg',
      description: 'Anti-tarnish cocktail bands, adjustable vanki rings, and waterproof CZ solitaire rings in 18K Gold Plated & Rose Gold finishes.',
    },
    necklaces: {
      image: '/categories/necklaces.jpg',
      description: 'Royal bridal chokers, temple haarams, mangalsutras, and waterproof layered pendants crafted with 18K Micro Gold PVD plating.',
    },
    earrings: {
      image: '/categories/earrings.jpg',
      description: 'Lightweight anti-tarnish jhumkas, chandbali drops, daily wear studs, and hypoallergenic hoop earrings.',
    },
    'bangles-bracelets': {
      image: '/categories/bangles-bracelets.jpg',
      description: 'Waterproof Nakshi kadas, AAA+ zirconia tennis bracelets, meenakari cuffs, and everyday anti-tarnish bangles.',
    },
    bangles: {
      image: '/categories/bangles.jpg',
      description: 'Durable 18K Micro Gold PVD plated waterproof bangles and bridal kadas.',
    },
    bracelets: {
      image: '/categories/bracelets.jpg',
      description: 'Sweatproof daily wear link bracelets and dazzling zirconia cuffs.',
    },
    solitaires: {
      image: '/categories/solitaires.jpg',
      description: 'AAA+ Cubic Zirconia solitaire rings, studs, and pendants mounted on anti-tarnish stainless steel & brass.',
    },
    mangalsutra: {
      image: '/categories/mangalsutra.jpg',
      description: 'Waterproof modern and traditional anti-tarnish mangalsutras for comfortable everyday elegance.',
    },
  };

  for (const [slug, info] of Object.entries(categoryUpdates)) {
    await prisma.category.updateMany({
      where: { slug },
      data: { image: info.image, description: info.description },
    });
  }
  console.log('Categories updated with distinct thumbnails and anti-tarnish descriptions.');

  // 6. Clean all product names & descriptions of 22K / 925 / Solid Gold / Hallmark references and apply variants
  const cleanCopy = (text: string) =>
    text
      .replace(/\b22K Gold\b/gi, '18K Gold Plated')
      .replace(/\b22K\b/gi, '18K PVD')
      .replace(/\b14K Gold\b/gi, '18K Rose Gold Plated')
      .replace(/\b14K\b/gi, '18K PVD')
      .replace(/\b925 Pure Silver\b/gi, 'Anti-Tarnish Silver Rhodium')
      .replace(/\b925 Sterling Silver\b/gi, 'Anti-Tarnish Silver Rhodium')
      .replace(/\bSterling Silver\b/gi, 'Silver Rhodium')
      .replace(/\bSolid Gold\b/gi, '18K Micro Gold Plated')
      .replace(/\bPure Gold\b/gi, '18K PVD Gold Finish')
      .replace(/\bBIS Hallmarked?\b/gi, 'Anti-Tarnish Certified')
      .replace(/\bHallmarked\b/gi, 'Waterproof & Anti-Tarnish')
      .replace(/\bGIA Certified\b/gi, 'AAA+ Certified')
      .replace(/\bIGI Certified\b/gi, 'AAA+ Certified')
      .replace(/\bDiamond(s)?\b/gi, 'Cubic Zirconia')
      .replace(/\b18K white gold\b/gi, 'Silver Rhodium PVD');

  const allProducts = await prisma.product.findMany();
  console.log(`Updating ${allProducts.length} products with anti-tarnish specifications & attributes...`);

  for (const p of allProducts) {
    let sizes: string | null = null;
    // Some products have color options, some have sizes, some only have finish (testing conditional visibility!)
    const isRing = p.slug.includes('ring') || p.name.toLowerCase().includes('ring');
    const isBangle = p.slug.includes('bangle') || p.slug.includes('kada') || p.name.toLowerCase().includes('bangle') || p.name.toLowerCase().includes('kada');
    const isNecklace = p.slug.includes('necklace') || p.name.toLowerCase().includes('haaram') || p.name.toLowerCase().includes('choker');
    const isEarring = p.slug.includes('earring') || p.name.toLowerCase().includes('jhumka') || p.name.toLowerCase().includes('chandbali');

    if (isRing) {
      sizes = 'Free Size (Adjustable),Size 12,Size 14,Size 16,Size 18';
    } else if (isBangle) {
      sizes = '2.4,2.6,2.8,Openable / Adjustable';
    } else if (isNecklace) {
      sizes = 'Standard (With Adjustable Dori)';
    }

    const colors = isEarring
      ? '18K Gold Plated,Silver Rhodium'
      : isRing || isBangle
      ? '18K Gold Plated,Rose Gold,Silver Rhodium'
      : null;

    // Mark every ~4th high-demand/premium product as Clearance with special discount
    const isClearance = p.unitsSold > 20 || p.price > 8000;
    const clearancePrice = isClearance ? Math.round(p.price * 0.75) : null;

    await prisma.product.update({
      where: { id: p.id },
      data: {
        name: cleanCopy(p.name),
        description: cleanCopy(p.description),
        metal: 'Anti-Tarnish Brass & Stainless Steel',
        purity: '18K Micro Gold Plating / PVD',
        stone: p.stone === 'None' ? 'AAA+ Cubic Zirconia' : cleanCopy(p.stone || 'AAA+ Austrian Crystals'),
        sizes,
        colors,
        isClearance,
        clearancePrice,
        groupId: isRing ? 'GRP-RINGS' : isBangle ? 'GRP-BANGLES' : isNecklace ? 'GRP-NECK' : null,
      },
    });
  }
  console.log('Products successfully updated with Anti-Tarnish materials and size/color attributes.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
