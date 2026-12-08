import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { createShiprocketOrder } from '@/lib/shiprocket';
import { sendOwnerOrderWhatsAppNotification } from '@/lib/whatsapp';
import { checkAdminSession } from '@/lib/admin-auth';
import { appendStatusHistory, buildCourierTrackingUrl, StatusHistoryEntry } from '@/lib/order-status';

export async function GET(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const status = req.nextUrl.searchParams.get('status') || 'ALL';
    const internalStatus = req.nextUrl.searchParams.get('internalStatus') || 'ALL';

    const where: Record<string, unknown> = {};
    if (status !== 'ALL') {
      where.orderStatus = status;
    }
    if (internalStatus !== 'ALL') {
      where.internalStatus = internalStatus;
    }

    const rawOrders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            product: {
              select: { dispatchCity: true },
            },
          },
        },
      },
    });

    const orders = rawOrders.map((ord) => ({
      ...ord,
      items: ord.items.map(({ product, ...it }) => ({
        ...it,
        dispatchCity: it.dispatchCity || product?.dispatchCity || null,
      })),
    }));

    return NextResponse.json({ success: true, orders });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

// Actions: retry-shiprocket or resend-whatsapp
export async function POST(req: NextRequest) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
    }

    const body = await req.json();
    const { action, orderId } = body;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (action === 'retry-shiprocket') {
      const adminSettings = await prisma.adminSettings.findUnique({ where: { id: 'default' } });
      const shiprocketCreds = {
        email: adminSettings?.shiprocketEmail,
        password: adminSettings?.shiprocketPassword,
        sandbox: adminSettings?.shiprocketSandbox ?? true,
      };

      const result = await createShiprocketOrder(
        {
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          shippingAddress: order.shippingAddress,
          city: order.city,
          state: order.state,
          pincode: order.pincode,
          totalAmount: order.totalAmount,
          subtotal: order.subtotal,
          paymentMethod: order.paymentMethod,
          items: order.items.map((it) => ({
            name: it.name,
            sku: it.sku,
            quantity: it.quantity,
            price: it.price,
          })),
        },
        shiprocketCreds
      );

      if (result.success) {
        const updated = await prisma.order.update({
          where: { id: order.id },
          data: {
            shiprocketOrderId: result.shiprocketOrderId,
            shipmentId: result.shipmentId,
            awbCode: result.awbCode,
            courierName: result.courierName,
            trackingUrl: result.trackingUrl,
            shiprocketStatus: 'SHIPMENT_CREATED',
            shiprocketError: result.error || null,
          },
        });
        const msg = result.awbCode
          ? `Shiprocket order synchronized with AWB: ${result.awbCode}`
          : `Shiprocket order #${result.shiprocketOrderId} created, but AWB is pending (${result.error || 'Check wallet balance/KYC in Shiprocket'}).`;
        return NextResponse.json({ success: true, message: msg, order: updated });
      } else {
        await prisma.order.update({
          where: { id: order.id },
          data: { shiprocketError: result.error || 'Retry failed' },
        });
        return NextResponse.json({ error: result.error || 'Shiprocket retry failed.' }, { status: 500 });
      }
    }

    if (action === 'resend-whatsapp') {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const result = await sendOwnerOrderWhatsAppNotification({
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerEmail: order.customerEmail,
        shippingAddress: order.shippingAddress,
        city: order.city,
        state: order.state,
        pincode: order.pincode,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        items: order.items.map((it) => ({
          name: it.name,
          sku: it.sku,
          quantity: it.quantity,
          price: it.price,
        })),
        adminOrderUrl: `${appUrl}/admin/orders/${order.orderNumber}`,
      });

      return NextResponse.json({
        success: result.success,
        message: result.success ? 'WhatsApp alert dispatched to owner.' : result.error,
      });
    }

    if (action === 'update-status') {
      const { orderStatus, paymentStatus, customerNote, internalStatus, internalNote } = body;

      const historyEntries: StatusHistoryEntry[] = [];
      const nowIso = new Date().toISOString();

      if (orderStatus && orderStatus !== order.orderStatus) {
        historyEntries.push({
          timestamp: nowIso,
          scope: 'CUSTOMER',
          status: orderStatus,
          note: customerNote?.trim() || undefined,
        });
      } else if (customerNote !== undefined && customerNote !== order.customerNote && customerNote.trim()) {
        historyEntries.push({
          timestamp: nowIso,
          scope: 'CUSTOMER',
          status: orderStatus || order.orderStatus,
          note: customerNote.trim(),
        });
      }

      if (internalStatus && internalStatus !== order.internalStatus) {
        historyEntries.push({
          timestamp: nowIso,
          scope: 'INTERNAL',
          status: internalStatus,
          note: internalNote?.trim() || undefined,
        });
      } else if (internalNote !== undefined && internalNote !== order.internalNote && internalNote.trim()) {
        historyEntries.push({
          timestamp: nowIso,
          scope: 'INTERNAL',
          status: internalStatus || order.internalStatus,
          note: internalNote.trim(),
        });
      }

      const updated = await prisma.order.update({
        where: { id: order.id },
        data: {
          orderStatus: orderStatus || undefined,
          paymentStatus: paymentStatus || undefined,
          customerNote: customerNote !== undefined ? customerNote.trim() || null : undefined,
          internalStatus: internalStatus || undefined,
          internalNote: internalNote !== undefined ? internalNote.trim() || null : undefined,
          statusHistory:
            historyEntries.length > 0
              ? appendStatusHistory(order.statusHistory, historyEntries)
              : undefined,
        },
        include: { items: true },
      });

      return NextResponse.json({
        success: true,
        message: `Updated order ${order.orderNumber} progress (Customer: ${updated.orderStatus}, Internal: ${updated.internalStatus}).`,
        order: updated,
      });
    }

    if (action === 'update-city-tracking') {
      const {
        itemIds,
        dispatchCity,
        trackingNumber,
        courierName,
        trackingUrl,
        markAsShipped = true,
        saveCityToProduct = false,
      } = body;

      const cleanCity = (dispatchCity || '').toString().trim();
      const cleanTracking = (trackingNumber || '').toString().trim();
      const cleanCourier = (courierName || 'Blue Dart').toString().trim();

      if (!cleanCity) {
        return NextResponse.json({ error: 'Product / Dispatch City is required.' }, { status: 400 });
      }
      if (!cleanTracking) {
        return NextResponse.json({ error: 'Tracking number / AWB code is required.' }, { status: 400 });
      }

      const resolvedUrl =
        (trackingUrl || '').toString().trim() || buildCourierTrackingUrl(cleanCourier, cleanTracking);

      const targetItems = Array.isArray(itemIds) && itemIds.length > 0
        ? order.items.filter((it) => itemIds.includes(it.id))
        : order.items;

      if (targetItems.length === 0) {
        return NextResponse.json({ error: 'No matching items found for city tracking assignment.' }, { status: 400 });
      }

      const targetIds = targetItems.map((it) => it.id);

      await prisma.orderItem.updateMany({
        where: { id: { in: targetIds } },
        data: {
          dispatchCity: cleanCity,
          trackingNumber: cleanTracking,
          courierName: cleanCourier,
          trackingUrl: resolvedUrl,
        },
      });

      // Optionally persist dispatchCity back onto the Product catalog entries
      if (saveCityToProduct) {
        const productIds = Array.from(
          new Set(targetItems.map((it) => it.productId).filter((pid): pid is string => Boolean(pid)))
        );
        if (productIds.length > 0) {
          await prisma.product.updateMany({
            where: { id: { in: productIds } },
            data: { dispatchCity: cleanCity },
          });
        }
      }

      const nowIso = new Date().toISOString();
      const shouldMarkShipped =
        Boolean(markAsShipped) &&
        order.orderStatus !== 'DELIVERED' &&
        order.orderStatus !== 'CANCELLED';

      const newHistory = appendStatusHistory(order.statusHistory, [
        {
          timestamp: nowIso,
          scope: 'SHIPMENT',
          status: shouldMarkShipped ? 'SHIPPED' : order.orderStatus,
          city: cleanCity,
          trackingNumber: cleanTracking,
          note: `Dispatched from ${cleanCity} via ${cleanCourier} (Tracking: ${cleanTracking})`,
        },
      ]);

      const coversAllItems = targetIds.length === order.items.length;
      const updatedOrder = await prisma.order.update({
        where: { id: order.id },
        data: {
          awbCode: coversAllItems || !order.awbCode ? cleanTracking : order.awbCode,
          courierName: coversAllItems || !order.courierName ? `${cleanCourier} (${cleanCity})` : order.courierName,
          trackingUrl: coversAllItems || !order.trackingUrl ? resolvedUrl : order.trackingUrl,
          orderStatus: shouldMarkShipped ? 'SHIPPED' : undefined,
          internalStatus: shouldMarkShipped ? 'DISPATCHED' : undefined,
          statusHistory: newHistory,
        },
        include: { items: true },
      });

      return NextResponse.json({
        success: true,
        message: `Assigned tracking ${cleanTracking} (${cleanCourier}) for product city "${cleanCity}".`,
        order: updatedOrder,
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    );
  }
}
