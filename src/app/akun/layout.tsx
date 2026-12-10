import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard Akun Pelanggan',
  description: 'Kelola pesanan, dokumen, wishlist, dan jadwal test drive Anda di AutoShowroom.',
  robots: { index: false, follow: false },
};

export default function AkunLayout({ children }: { children: React.ReactNode }) {
  return children;
}