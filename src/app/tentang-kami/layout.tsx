import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tentang AutoShowroom Indonesia',
  description:
    'Kenali AutoShowroom: showroom mobil terpercaya dengan standar inspeksi 175 titik, garansi mesin, dan layanan pembiayaan.',
  alternates: { canonical: '/tentang-kami' },
};

export default function TentangKamiLayout({ children }: { children: React.ReactNode }) {
  return children;
}