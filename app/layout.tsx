import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans, Inter } from 'next/font/google';
import './globals.css';
import CartDrawer from '@/components/cart/CartDrawer';
import WhatsAppFloatingWidget from '@/components/layout/WhatsAppFloatingWidget';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import StorefrontShell from '@/components/providers/StorefrontShell';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#1C1917',
};

export const metadata: Metadata = {
  title: 'Shree Fashion Jewellery | Anti-Tarnish & Waterproof Fashion Jewellery',
  description:
    'Discover exquisite 18K Micro Gold PVD Plated, Waterproof & Anti-Tarnish Fashion Jewellery, AAA+ Cubic Zirconia & Polki crafted for modern elegance. Hypoallergenic, skin-safe & insured pan-India delivery.',
  keywords: [
    'Shree Fashion Jewellery',
    'Anti-Tarnish Jewellery',
    'Waterproof Jewellery',
    'Fashion Jewellery',
    'Imitation Jewellery',
    '18K Gold Plated',
    'CZ Solitaires',
    'Polki Chokers',
    'Bridal Kadas',
  ],
  openGraph: {
    title: 'Shree Fashion Jewellery | Anti-Tarnish & Waterproof Jewellery',
    description: '18K Micro Gold PVD Plated, Waterproof & Anti-Tarnish Fashion Jewellery with lifetime non-fading shine.',
    url: 'https://jewellery-ecommerce-opal.vercel.app',
    siteName: 'Shree Fashion Jewellery',
    locale: 'en_IN',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorantGaramond.variable} ${plusJakartaSans.variable} ${inter.variable} overflow-x-hidden`}>
      <body className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917] antialiased overflow-x-hidden max-w-full">
        <StorefrontShell>
          {children}
          <CartDrawer />
          <WhatsAppFloatingWidget />
          <MobileBottomNav />
        </StorefrontShell>
      </body>
    </html>
  );
}
