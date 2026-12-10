import React from 'react';
import { redirect } from 'next/navigation';
import PortalShell from '@/components/PortalShell';
import { getCurrentAdmin } from '@/lib/auth';

export const metadata = {
  title: 'Portal Sales - AutoShowroom Penjualan Mobil',
  description: 'Workspace sales untuk follow-up pesanan, pelanggan, katalog, dan laporan kinerja.',
};

export const dynamic = 'force-dynamic';

export default function SalesLayout({ children }: { children: React.ReactNode }) {
  const admin = getCurrentAdmin();
  if (!admin) {
    redirect('/sales/login');
  }
  if (admin.role !== 'Sales') {
    redirect('/admin');
  }

  return (
    <PortalShell variant="sales" nama={admin.nama} role={admin.role}>
      {children}
    </PortalShell>
  );
}