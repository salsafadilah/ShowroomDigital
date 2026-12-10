import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Katalog Mobil Baru & Bekas Bergaransi',
  description:
    'Jelajahi katalog mobil AutoShowroom: SUV, MPV, sedan, hatchback, hybrid, dan listrik dengan harga transparan serta simulasi kredit.',
  alternates: { canonical: '/katalog' },
  openGraph: {
    title: 'Katalog Mobil Baru & Bekas Bergaransi | AutoShowroom',
    description: 'Pilihan unit lengkap dengan inspeksi 175 titik dan harga transparan.',
    url: '/katalog',
  },
};

export default function KatalogLayout({ children }: { children: React.ReactNode }) {
  return children;
}