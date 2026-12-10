import type { Metadata } from 'next';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'AutoShowroom - Penjualan Mobil Baru & Bekas Terpercaya',
    template: '%s | AutoShowroom Indonesia',
  },
  description:
    'Showroom mobil terbaik dengan pilihan unit terlengkap, garansi mesin 1 tahun, inspeksi 175 titik, dan simulasi kredit termurah.',
  keywords: [
    'jual mobil',
    'showroom mobil',
    'mobil bekas berkualitas',
    'kredit mobil',
    'simulasi kredit mobil',
    'AutoShowroom Indonesia',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'AutoShowroom Indonesia',
    title: 'AutoShowroom - Penjualan Mobil Baru & Bekas Terpercaya',
    description:
      'Pilihan mobil bergaransi dengan inspeksi 175 titik, simulasi kredit, dan layanan sales profesional.',
    url: '/',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80',
        width: 1200,
        height: 630,
        alt: 'AutoShowroom Indonesia',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AutoShowroom - Penjualan Mobil Baru & Bekas Terpercaya',
    description: 'Showroom mobil bergaransi dengan inspeksi 175 titik dan simulasi kredit termurah.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased flex flex-col">
        {children}
      </body>
    </html>
  );
}

