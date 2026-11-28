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

  // 4. Update products with Anti-Tarnish specs, Sizes & Colors, and Clearance
  const allProducts = await prisma.product.findMany();
  console.log(`Updating ${allProducts.length} products with anti-tarnish specifications & attributes...`);

  for (const p of allProducts) {
    let sizes = null;
    let colors = '18K Gold Plated,Rose Gold,Silver Rhodium';
    const isRing = p.slug.includes('ring') || p.name.toLowerCase().includes('ring');
    const isBangle = p.slug.includes('bangle') || p.slug.includes('kada') || p.name.toLowerCase().includes('bangle') || p.name.toLowerCase().includes('kada');
    const isNecklace = p.slug.includes('necklace') || p.slug.includes('haaram') || p.slug.includes('choker');

    if (isRing) {
      sizes = 'Free Size (Adjustable),Size 12,Size 14,Size 16,Size 18';
    } else if (isBangle) {
      sizes = '2.4,2.6,2.8,Openable / Adjustable';
    } else if (isNecklace) {
      sizes = 'Standard (With Adjustable Dori),16 Inch,18 Inch';
    }

    // Mark every 4th product as Clearance with special discount
    const isClearance = p.unitsSold > 20 || p.price > 8000;
    const clearancePrice = isClearance ? Math.round(p.price * 0.75) : null;

    await prisma.product.update({
      where: { id: p.id },
      data: {
        metal: 'Anti-Tarnish Brass & Stainless Steel',
        purity: '18K Micro Gold Plating / PVD',
        stone: p.stone === 'None' ? 'AAA+ Cubic Zirconia' : p.stone || 'AAA+ Austrian Crystals',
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
