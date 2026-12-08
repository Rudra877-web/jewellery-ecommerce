import { WhatsAppProvider, OrderWhatsAppDetails, WhatsAppNotificationResult } from './types';
import { MetaWhatsAppProvider } from './meta-provider';
import { MockWhatsAppProvider } from './mock-provider';
import prisma from '@/lib/prisma';

export interface SendWhatsAppNotificationOptions {
  force?: boolean;
  notifyCustomer?: boolean;
  notifyOwner?: boolean;
}

/**
 * Resolves the active WhatsApp provider instance based on environment variables and database settings.
 * Prioritizes Meta WhatsApp Cloud API whenever credentials are present.
 */
export async function getWhatsAppProvider(): Promise<{
  provider: WhatsAppProvider;
  ownerPhone: string;
  providerType: string;
}> {
  let settings = null;
  try {
    settings = await prisma.adminSettings.findUnique({
      where: { id: 'default' },
    });
  } catch (err) {
    console.warn('[WhatsApp] Could not load admin settings from DB, falling back to env:', err);
  }

  const ownerPhone = (
    settings?.ownerWhatsappNumber !== undefined
      ? settings.ownerWhatsappNumber
      : process.env.OWNER_WHATSAPP_NUMBER || ''
  ).trim();

  const providerType = (settings?.whatsappProvider || 'meta').toLowerCase().trim();

  // Resolve Meta Cloud API credentials from Server-Side Env or DB settings
  const token = (
    process.env.WHATSAPP_ACCESS_TOKEN ||
    process.env.WHATSAPP_TOKEN ||
    settings?.whatsappToken ||
    ''
  ).trim();

  const phoneId = (
    process.env.WHATSAPP_PHONE_NUMBER_ID ||
    settings?.whatsappPhoneId ||
    ''
  ).trim();

  const businessAccountId = (process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim();

  // If explicitly disabled/skipped or direct link mode without server messaging
  if (providerType === 'skip' || providerType === 'none' || providerType === 'direct') {
    return {
      provider: new MockWhatsAppProvider(),
      ownerPhone,
      providerType,
    };
  }

  // If user explicitly configured mock
  if (providerType === 'mock') {
    return {
      provider: new MockWhatsAppProvider(),
      ownerPhone,
      providerType,
    };
  }

  // Meta WhatsApp Cloud API
  if (token && phoneId) {
    return {
      provider: new MetaWhatsAppProvider({
        token,
        phoneNumberId: phoneId,
        businessAccountId,
      }),
      ownerPhone,
      providerType: 'meta',
    };
  }

  // If Meta credentials are not configured, skip cleanly without blocking orders
  console.info(
    '[WhatsApp] Optional Meta WhatsApp Cloud API credentials not configured — automated messaging will be skipped cleanly.'
  );

  return {
    provider: new MockWhatsAppProvider(),
    ownerPhone,
    providerType: 'skipped',
  };
}

/**
 * Dispatch retry-safe order notification to store owner and customer via Meta WhatsApp Cloud API.
 * Updates order record with dispatch status, timestamps, and retry counters.
 */
export async function sendOrderWhatsAppNotification(
  order: OrderWhatsAppDetails,
  options?: SendWhatsAppNotificationOptions
): Promise<WhatsAppNotificationResult> {
  const { force = false, notifyCustomer = false, notifyOwner = true } = options || {};

  // 1. Check existing order state for idempotency & retry-safety
  if (!force && order.orderNumber) {
    try {
      const existingOrder = await prisma.order.findUnique({
        where: { orderNumber: order.orderNumber },
        select: { whatsappSent: true, whatsappRetryCount: true },
      });

      if (existingOrder?.whatsappSent) {
        console.log(
          `[WhatsApp] Notification already dispatched for order ${order.orderNumber}. Skipping duplicate.`
        );
        return {
          success: true,
          messageId: 'already_dispatched',
          provider: 'cached',
        };
      }
    } catch {
      // Non-blocking query error, proceed with dispatch
    }
  }

  // 2. Resolve provider
  const { provider, ownerPhone, providerType } = await getWhatsAppProvider();

  // If provider was skipped or direct-only without credentials, skip server dispatch cleanly without failing order
  if (providerType === 'skipped' || providerType === 'skip' || providerType === 'none' || providerType === 'direct') {
    console.info(
      `[WhatsApp] Skipped automated WhatsApp dispatch for order ${order.orderNumber} (provider mode: ${providerType}). Order continues cleanly.`
    );
    return {
      success: true,
      skipped: true,
      messageId: `skipped_${providerType}_${Date.now()}`,
      provider: providerType,
    };
  }

  let finalResult: WhatsAppNotificationResult = {
    success: true,
    skipped: true,
    error: 'No WhatsApp recipient configured — skipped cleanly',
    provider: provider.name,
  };

  // 3. Dispatch to Store Owner (if ownerPhone is provided; else skip cleanly)
  if (notifyOwner && ownerPhone) {
    finalResult = await provider.sendOrderConfirmationToOwner(ownerPhone, order);
  }

  // 4. Dispatch to Customer (if enabled and phone provided)
  if (notifyCustomer && order.customerPhone && provider.sendOrderConfirmationToCustomer) {
    try {
      const custResult = await provider.sendOrderConfirmationToCustomer(order.customerPhone, order);
      if (finalResult.skipped && custResult.success) {
        finalResult = custResult;
      }
      if (!custResult.success) {
        console.warn(
          `[WhatsApp Customer Notification Warning]: ${custResult.error}`
        );
      }
    } catch (custErr) {
      console.warn('[WhatsApp Customer Notification Exception]:', custErr);
    }
  }

  // 5. Update Order Record with dispatch metadata
  if (order.orderNumber && !finalResult.skipped) {
    try {
      await prisma.order.update({
        where: { orderNumber: order.orderNumber },
        data: {
          whatsappSent: finalResult.success,
          whatsappError: finalResult.success ? null : (finalResult.error?.slice(0, 500) || 'Dispatch failed'),
          whatsappSentAt: finalResult.success ? new Date() : null,
          whatsappRetryCount: { increment: 1 },
        },
      });
    } catch (err) {
      console.error('[WhatsApp DB Status Update Error]:', err);
    }
  }

  return finalResult;
}

/**
 * Backward-compatible wrapper for existing order creation and Razorpay verification callers.
 */
export async function sendOwnerOrderWhatsAppNotification(
  order: OrderWhatsAppDetails
): Promise<WhatsAppNotificationResult> {
  return sendOrderWhatsAppNotification(order, { notifyOwner: true, notifyCustomer: true });
}
