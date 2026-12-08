import prisma from '@/lib/prisma';
import { lookupPincode, statesMatch } from '@/lib/pincode';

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
  scope?: 'PINCODE' | 'STATE' | 'WHITELIST';
  excludedState?: string | null;
}

/**
 * Checks whether a 6-digit pincode (or its resolved/submitted state) is blocked
 * under active BLACKLIST / WHITELIST AdminSettings, PincodeRule, and StateRule.
 */
export async function checkPincodeBlockStatus(
  cleanPin: string,
  submittedState?: string | null,
  preResolvedState?: string | null
): Promise<PincodeBlockStatus> {
  try {
    const [settings, pincodeRule, activeStateRules] = await Promise.all([
      prisma.adminSettings.findUnique({ where: { id: 'default' } }),
      prisma.pincodeRule.findUnique({ where: { pincode: cleanPin } }),
      prisma.stateRule.findMany({ where: { isActive: true } }),
    ]);

    const mode = settings?.pincodeMode || 'BLACKLIST';

    let resolvedState =
      preResolvedState ||
      (pincodeRule?.state && pincodeRule.state !== 'State' && pincodeRule.state !== 'India'
        ? pincodeRule.state
        : null);
    if (!resolvedState && activeStateRules.length > 0 && cleanPin.length === 6) {
      const loc = await lookupPincode(cleanPin);
      resolvedState = loc?.state || null;
    }

    const matchedExcludedState = activeStateRules.find(
      (r) =>
        r.type === 'BLACKLIST' &&
        (statesMatch(r.state, resolvedState) || statesMatch(r.state, submittedState))
    );
    const matchedAllowedState = activeStateRules.find(
      (r) =>
        r.type === 'ALLOWED' &&
        (statesMatch(r.state, resolvedState) || statesMatch(r.state, submittedState))
    );

    if (mode === 'BLACKLIST') {
      // 1. Explicit PIN blacklist
      if (pincodeRule && pincodeRule.type === 'BLACKLIST' && pincodeRule.isActive) {
        return {
          blocked: true,
          scope: 'PINCODE',
          reason: pincodeRule.reason || 'Restricted delivery zone',
          city: pincodeRule.city,
          state: pincodeRule.state || resolvedState,
        };
      }

      // 2. Active State Exclusion (unless overridden by an explicit ALLOWED PIN rule)
      const hasPinOverride = pincodeRule && pincodeRule.type === 'ALLOWED' && pincodeRule.isActive;
      if (matchedExcludedState && !hasPinOverride) {
        const reasonSuffix = matchedExcludedState.reason ? ` (${matchedExcludedState.reason})` : '';
        return {
          blocked: true,
          scope: 'STATE',
          excludedState: matchedExcludedState.state,
          reason: `Shipping is excluded for state ${matchedExcludedState.state}${reasonSuffix}`,
          state: matchedExcludedState.state,
        };
      }

      return { blocked: false };
    }

    if (mode === 'WHITELIST') {
      if (pincodeRule && pincodeRule.type === 'BLACKLIST' && pincodeRule.isActive) {
        return {
          blocked: true,
          scope: 'PINCODE',
          reason: pincodeRule.reason || 'Restricted delivery zone',
          city: pincodeRule.city,
          state: pincodeRule.state || resolvedState,
        };
      }

      const isPinAllowed = pincodeRule && pincodeRule.type === 'ALLOWED' && pincodeRule.isActive;
      if (isPinAllowed) {
        return { blocked: false };
      }

      if (matchedExcludedState) {
        const reasonSuffix = matchedExcludedState.reason ? ` (${matchedExcludedState.reason})` : '';
        return {
          blocked: true,
          scope: 'STATE',
          excludedState: matchedExcludedState.state,
          reason: `Shipping is excluded for state ${matchedExcludedState.state}${reasonSuffix}`,
          state: matchedExcludedState.state,
        };
      }

      if (matchedAllowedState) {
        return { blocked: false };
      }

      return {
        blocked: true,
        scope: 'WHITELIST',
        reason: 'This PIN code / state is outside our approved serviceable delivery network.',
      };
    }

    return { blocked: false };
  } catch (err) {
    console.warn('[checkPincodeBlockStatus]:', err);
    return { blocked: false };
  }
}
