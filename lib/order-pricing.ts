import prisma from '@/lib/prisma';

export interface PromoDiscountResult {
  valid: boolean;
  code?: string;
  discountPercent: number;
  discountAmount: number;
  title?: string;
}

/**
 * Validates an active scheduled promotion coupon code against current time.
 */
export async function validatePromoDiscount(
  rawCode?: string | null,
  subtotal: number = 0
): Promise<PromoDiscountResult> {
  const cleanCode = (rawCode || '').toString().trim().toUpperCase();
  if (!cleanCode || subtotal <= 0) {
    return { valid: false, discountPercent: 0, discountAmount: 0 };
  }

  try {
    const now = new Date();
    const promo = await prisma.promotion.findFirst({
      where: {
        code: cleanCode,
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    });

    if (!promo || !promo.discountPercent || promo.discountPercent <= 0) {
      return { valid: false, discountPercent: 0, discountAmount: 0 };
    }

    const discountAmount = Math.round((subtotal * promo.discountPercent) / 100);
    return {
      valid: true,
      code: promo.code || cleanCode,
      discountPercent: promo.discountPercent,
      discountAmount: Math.min(discountAmount, subtotal),
      title: promo.title,
    };
  } catch (err) {
    console.warn('[validatePromoDiscount]:', err);
    return { valid: false, discountPercent: 0, discountAmount: 0 };
  }
}

export interface PincodeBlockStatus {
  blocked: boolean;
  reason?: string;
  city?: string | null;
  state?: string | null;
}

/**
 * Checks whether a 6-digit pincode is blocked under active BLACKLIST / WHITELIST AdminSettings.
 */
export async function checkPincodeBlockStatus(cleanPin: string): Promise<PincodeBlockStatus> {
  try {
    const [settings, pincodeRule] = await Promise.all([
      prisma.adminSettings.findUnique({ where: { id: 'default' } }),
      prisma.pincodeRule.findUnique({ where: { pincode: cleanPin } }),
    ]);

    const mode = settings?.pincodeMode || 'BLACKLIST';

    if (mode === 'BLACKLIST' && pincodeRule && pincodeRule.type === 'BLACKLIST' && pincodeRule.isActive) {
      return {
        blocked: true,
        reason: pincodeRule.reason || 'Restricted delivery zone',
        city: pincodeRule.city,
        state: pincodeRule.state,
      };
    }

    if (mode === 'WHITELIST' && (!pincodeRule || pincodeRule.type !== 'ALLOWED' || !pincodeRule.isActive)) {
      return {
        blocked: true,
        reason: 'This PIN code is outside our approved serviceable delivery network.',
      };
    }

    return { blocked: false };
  } catch (err) {
    console.warn('[checkPincodeBlockStatus]:', err);
    return { blocked: false };
  }
}
