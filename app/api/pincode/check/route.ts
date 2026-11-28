import { NextRequest, NextResponse } from 'next/server';
import { lookupPincode } from '@/lib/pincode';
import { checkShiprocketServiceability } from '@/lib/shiprocket';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { pincode } = await req.json();

    if (!pincode || typeof pincode !== 'string') {
      return NextResponse.json({ error: 'Valid 6-digit pincode is required' }, { status: 400 });
    }

    const cleanPin = pincode.trim().replace(/\D/g, '');
    if (cleanPin.length !== 6) {
      return NextResponse.json({ error: 'Please enter a valid 6-digit Indian pincode' }, { status: 400 });
    }

    // 1. Resolve city / state
    const locationInfo = await lookupPincode(cleanPin);

    // 2. Fetch admin settings and check Pincode Rules (Blacklist / Whitelist)
    let settings = null;
    let pincodeRule = null;
    try {
      settings = await prisma.adminSettings.findUnique({ where: { id: 'default' } });
      pincodeRule = await prisma.pincodeRule.findUnique({ where: { pincode: cleanPin } });
    } catch (dbErr) {
      console.warn('[Pincode Check]: Could not fetch admin settings / rules from DB', dbErr);
    }

    const mode = settings?.pincodeMode || 'BLACKLIST';

    // Blacklist check: if pincode is blacklisted, block delivery immediately
    if (mode === 'BLACKLIST') {
      if (pincodeRule && pincodeRule.type === 'BLACKLIST' && pincodeRule.isActive) {
        return NextResponse.json({
          success: true,
          pincode: cleanPin,
          city: pincodeRule.city || locationInfo?.city || 'Your Area',
          state: pincodeRule.state || locationInfo?.state || 'India',
          serviceable: false,
          blacklisted: true,
          codAvailable: false,
          reason: pincodeRule.reason || 'Delivery is restricted to this PIN code.',
          error: `Delivery is currently unserviceable to PIN code ${cleanPin} (${pincodeRule.reason || 'Restricted delivery zone'}).`,
        });
      }
    } else if (mode === 'WHITELIST') {
      const isAllowed = pincodeRule && pincodeRule.type === 'ALLOWED' && pincodeRule.isActive;
      if (!isAllowed) {
        return NextResponse.json({
          success: true,
          pincode: cleanPin,
          city: locationInfo?.city || 'Your Area',
          state: locationInfo?.state || 'India',
          serviceable: false,
          blacklisted: true,
          codAvailable: false,
          reason: 'This PIN code is outside our pre-approved delivery serviceable network.',
          error: `Delivery is currently unserviceable to PIN code ${cleanPin}.`,
        });
      }
    }

    // 3. Query Shiprocket serviceability
    const creds = {
      email: settings?.shiprocketEmail || process.env.SHIPROCKET_EMAIL,
      password: settings?.shiprocketPassword || process.env.SHIPROCKET_PASSWORD,
      sandbox: settings?.shiprocketSandbox ?? true,
    };

    const shiprocketResult = await checkShiprocketServiceability(cleanPin, '110001', 0.5, true, creds);

    return NextResponse.json({
      success: true,
      pincode: cleanPin,
      city: locationInfo?.city || 'Your Area',
      state: locationInfo?.state || 'India',
      serviceable: shiprocketResult.serviceable,
      courierName: shiprocketResult.courierName,
      estimatedDeliveryDays: shiprocketResult.estimatedDeliveryDays,
      codAvailable: shiprocketResult.codAvailable,
      shippingRate: shiprocketResult.rate,
      mockMode: shiprocketResult.mockMode,
    });
  } catch (err: unknown) {
    console.error('Pincode check error:', err);
    return NextResponse.json({ error: 'Failed to verify pincode serviceability' }, { status: 500 });
  }
}
