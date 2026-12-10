import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hubungi Sales & Lokasi Showroom',
  description:
    'Hubungi tim sales AutoShowroom untuk konsultasi unit, simulasi kredit, test drive, dan kunjungan showroom.',
  alternates: { canonical: '/kontak' },
};

export default function KontakLayout({ children }: { children: React.ReactNode }) {
  return children;
}