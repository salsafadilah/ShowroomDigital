import React from 'react';
import { redirect } from 'next/navigation';
import PortalShell from '@/components/PortalShell';
import { getCurrentAdmin } from '@/lib/auth';

export const metadata = {
  title: 'Panel Admin - AutoShowroom Penjualan Mobil',
  description: 'Sistem rekap pesanan, manajemen mobil, dan laporan penjualan showroom.',
};

// selalu cek login admin di server pada setiap request
export const dynamic = 'force-dynamic';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = getCurrentAdmin();
  if (!admin) {
    redirect('/admin/login');
  }
  if (admin.role === 'Sales') {
    redirect('/sales');
  }

  return (
    <PortalShell variant="admin" nama={admin.nama} role={admin.role}>
      {children}
    </PortalShell>
  );
}