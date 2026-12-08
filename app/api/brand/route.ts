import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const settings = await prisma.adminSettings.findUnique({
      where: { id: 'default' },
      select: {
        siteName: true,
        siteLogo: true,
        ownerWhatsappNumber: true,
      },
    });

    return NextResponse.json({
      success: true,
      settings: {
        siteName: settings?.siteName || 'Shree Fashion Jewellery',
        siteLogo: settings?.siteLogo || '/images/logo.png',
        ownerWhatsappNumber:
          settings?.ownerWhatsappNumber !== undefined
            ? settings.ownerWhatsappNumber
            : process.env.OWNER_WHATSAPP_NUMBER || '+916352273970',
      },
    });
  } catch (err) {
    console.warn('[Public Brand GET]:', err);
    return NextResponse.json({
      success: true,
      settings: {
        siteName: 'Shree Fashion Jewellery',
        siteLogo: '/images/logo.png',
        ownerWhatsappNumber: process.env.OWNER_WHATSAPP_NUMBER || '+916352273970',
      },
    });
  }
}
