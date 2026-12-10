'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import SalesSidebar from './SalesSidebar';
import SalesHeader from './SalesHeader';

interface PortalShellProps {
  variant: 'admin' | 'sales';
  nama: string;
  role: string;
  children: React.ReactNode;
}

export default function PortalShell({ variant, nama, role, children }: PortalShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 font-sans text-slate-900 print:h-auto print:overflow-visible print:block">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {variant === 'admin' ? (
        <AdminSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      ) : (
        <SalesSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      )}

      <div className="flex-1 flex flex-col min-w-0 h-screen print:h-auto print:block">
        {variant === 'admin' ? (
          <AdminHeader nama={nama} role={role} onMenuClick={() => setMobileOpen(true)} />
        ) : (
          <SalesHeader nama={nama} role={role} onMenuClick={() => setMobileOpen(true)} />
        )}
        <main
          ref={mainRef}
          className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto animate-fade-in print:p-0 print:overflow-visible print:block"
        >
          {children}
        </main>
      </div>
    </div>
  );
}