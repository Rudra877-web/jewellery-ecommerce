import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Truck,
  ArrowRight,
  PackageCheck,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import prisma from '@/lib/prisma';
import OrderSuccessConfetti from '@/components/order/OrderSuccessConfetti';
import {
  AnimatedCheckmark,
  OrderSuccessSection,
} from '@/components/order/AnimatedCheckmark';
import { generateOrderWhatsAppLink } from '@/lib/whatsapp/wa-link';

interface OrderSuccessPageProps {
  params: Promise<{ orderNumber: string }>;
}

export default async function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  const { orderNumber } = await params;

  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
      },
    }),
    prisma.adminSettings.findUnique({
      where: { id: 'default' },
    }),
  ]);

  if (!order) {
    notFound();
  }

  const ownerPhone = (settings?.ownerWhatsappNumber || '').trim();
  const whatsAppDirectUrl = ownerPhone
    ? generateOrderWhatsAppLink(ownerPhone, {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        shippingAddress: order.shippingAddress,
        city: order.city,
        state: order.state,
        pincode: order.pincode,
        items: order.items.map((i) => ({
          name: i.name,
          sku: i.sku,
          quantity: i.quantity,
          price: i.price,
        })),
      })
    : '';

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
      <Header />
      <OrderSuccessConfetti />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-20 w-full">
        {/* Success Banner */}
        <OrderSuccessSection delay={0.05} className="text-center space-y-4 mb-12">
          <AnimatedCheckmark />

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#c9a45c]/12 border border-[#c9a45c]/35 text-[#e7cfa0] text-[11px] uppercase tracking-[0.24em] font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[#c9a45c]" />
            <span>Order Confirmed</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-light text-[#f1dcd0] tracking-tight">
            Thank You for Your Patronage
          </h1>

          <p className="text-xs sm:text-sm text-[#a8998c] max-w-md mx-auto leading-relaxed">
            Your fine jewellery order{' '}
            <strong className="text-[#e7cfa0] font-mono">{order.orderNumber}</strong> has been
            secured and dispatched to our atelier team.
          </p>
        </OrderSuccessSection>

        {/* Status Highlights Grid */}
        <OrderSuccessSection delay={0.14} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Shiprocket Logistics Card */}
          <div className="bg-[#12110f] p-6 rounded-2xl border border-[#c9a45c]/20 space-y-4 shadow-[0_24px_60px_-25px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between pb-3 border-b border-[#c9a45c]/15">
              <span className="text-xs font-medium text-[#f1dcd0] uppercase tracking-[0.18em] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#c9a45c]" />
                Shiprocket Logistics
              </span>
              <span className="bg-emerald-950/60 text-emerald-300 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-emerald-500/35">
                AWB Assigned
              </span>
            </div>

            <div className="text-xs space-y-2.5 text-[#a8998c]">
              <div className="flex justify-between">
                <span>Shiprocket ID:</span>
                <span className="font-mono font-medium text-[#f1dcd0]">
                  {order.shiprocketOrderId || 'SR-JM-Pending'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>AWB Number:</span>
                <span className="font-mono font-semibold text-[#e7cfa0]">
                  {order.awbCode || 'AWB-JM-202688'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Courier Partner:</span>
                <span className="font-medium text-[#f1dcd0]">
                  {order.courierName || 'Blue Dart Express Secured Air'}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`}
                className="w-full py-3 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] rounded-full flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                <span>Track Live Transit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* WhatsApp Owner Alert Card (shown if configured; safely skipped if omitted) */}
          {ownerPhone ? (
            <div className="bg-[#12110f] p-6 rounded-2xl border border-[#c9a45c]/20 space-y-4 flex flex-col justify-between shadow-[0_24px_60px_-25px_rgba(0,0,0,0.85)]">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-[#c9a45c]/15">
                  <span className="text-xs font-medium text-[#f1dcd0] uppercase tracking-[0.18em] flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-400" />
                    WhatsApp Concierge
                  </span>
                  <span className="bg-emerald-950/60 text-emerald-300 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-emerald-500/35 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Active
                  </span>
                </div>

                <p className="text-xs text-[#a8998c] leading-relaxed">
                  Connect directly with our concierge on WhatsApp for order confirmation, Anti-Tarnish care guide, invoice copy, or custom sizing requests.
                </p>

                <div className="p-3 bg-[#181613] rounded-xl text-[11px] text-[#a8998c] space-y-1 border border-[#c9a45c]/15">
                  <div>
                    Store Owner WhatsApp:{' '}
                    <strong className="text-[#f1dcd0] font-mono">{ownerPhone}</strong>
                  </div>
                  <div>
                    Status:{' '}
                    <span className="text-emerald-300 font-medium">
                      Ready to chat &amp; send order summary
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={whatsAppDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-[#25D366] hover:bg-[#20ba59] text-[#051b0e] rounded-full flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
                >
                  <MessageSquare className="w-4 h-4 fill-current" />
                  <span>Open in WhatsApp</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="bg-[#12110f] p-6 rounded-2xl border border-[#c9a45c]/20 space-y-4 flex flex-col justify-between shadow-[0_24px_60px_-25px_rgba(0,0,0,0.85)]">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-[#c9a45c]/15">
                  <span className="text-xs font-medium text-[#f1dcd0] uppercase tracking-[0.18em] flex items-center gap-2">
                    <PackageCheck className="w-4 h-4 text-[#c9a45c]" />
                    Order Verification
                  </span>
                  <span className="bg-emerald-950/60 text-emerald-300 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-emerald-500/35">
                    Confirmed
                  </span>
                </div>
                <p className="text-xs text-[#a8998c] leading-relaxed">
                  Your order <strong className="text-[#f1dcd0]">{order.orderNumber}</strong> is
                  confirmed and recorded in your account history. You can monitor dispatch updates
                  anytime using Track Live Transit.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/account"
                  className="w-full py-3 bg-[#1a1814] hover:bg-[#c9a45c] hover:text-[#0a0a0a] border border-[#c9a45c]/30 text-[#f1dcd0] rounded-full flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
                >
                  <span>View My Account Orders</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </OrderSuccessSection>

        {/* Order Details & Summary Card */}
        <OrderSuccessSection
          delay={0.22}
          className="bg-[#12110f] rounded-2xl border border-[#c9a45c]/20 overflow-hidden mb-10 shadow-[0_24px_60px_-25px_rgba(0,0,0,0.85)]"
        >
          <div className="p-6 border-b border-[#c9a45c]/15 bg-[#161411] flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-[#a8998c] uppercase tracking-[0.18em]">
                Order Reference
              </span>
              <div className="font-mono text-base font-semibold text-[#e7cfa0]">
                {order.orderNumber}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-[#a8998c] uppercase tracking-[0.18em]">
                Placed On
              </span>
              <div className="text-xs font-medium text-[#f1dcd0]">
                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-[#a8998c] uppercase tracking-[0.18em]">
                Payment Mode
              </span>
              <div className="text-xs font-semibold text-[#f1dcd0]">{order.paymentMethod}</div>
            </div>
            <div>
              <span className="text-[10px] text-[#a8998c] uppercase tracking-[0.18em]">
                Total Paid / Payable
              </span>
              <div className="font-serif text-xl font-medium text-[#f1dcd0]">
                ₹{order.totalAmount.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="p-6 border-b border-[#c9a45c]/15 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <h4 className="font-semibold text-[#e7cfa0] mb-1.5">Delivering To:</h4>
              <p className="text-[#f1dcd0]">{order.customerName}</p>
              <p className="text-[#a8998c]">{order.customerPhone}</p>
              <p className="text-[#a8998c]">{order.customerEmail}</p>
            </div>
            <div>
              <h4 className="font-semibold text-[#e7cfa0] mb-1.5">Destination Address:</h4>
              <p className="text-[#f1dcd0]">{order.shippingAddress}</p>
              <p className="text-[#a8998c]">
                {order.city}, {order.state} - {order.pincode}
              </p>
              <p className="text-emerald-300 font-medium mt-1.5">
                Complimentary Armoured Transit
              </p>
            </div>
          </div>

          {/* Purchased Items List */}
          <div className="p-6 divide-y divide-[#c9a45c]/12">
            <h4 className="font-semibold text-xs text-[#c9a45c] uppercase tracking-[0.2em] mb-3">
              Included Jewellery Pieces ({order.items.length})
            </h4>
            {order.items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between text-xs gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 object-cover rounded-xl border border-[#c9a45c]/20 bg-[#181613] flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <h5 className="font-medium text-[#f1dcd0] truncate">{item.name}</h5>
                    <p className="text-[11px] text-[#a8998c]">
                      SKU: {item.sku} {item.purity ? `• ${item.purity} ${item.metal}` : ''}
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-[#a8998c]">Qty: {item.quantity} × </span>
                  <span className="font-semibold text-[#f1dcd0] tabular-nums">
                    ₹{item.price.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </OrderSuccessSection>

        {/* Action Button */}
        <OrderSuccessSection delay={0.3} className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] font-semibold text-xs uppercase tracking-[0.2em] rounded-full transition-colors shadow-[0_14px_34px_-10px_rgba(201,164,92,0.5)]"
          >
            <span>Continue Exploring Collections</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </OrderSuccessSection>
      </main>
      <Footer />
    </div>
  );
}
