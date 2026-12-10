'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Globe, LogOut, ShoppingBag, ShieldCheck, Menu } from 'lucide-react';

export default function SalesHeader({
  nama,
  role,
  onMenuClick,
}: {
  nama: string;
  role: string;
  onMenuClick?: () => void;
}) {
  const router = useRouter();
  const inisial = nama
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  const namaTampil = nama.replace(/\(.*?\)/g, '').trim();

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/sales/login');
    router.refresh();
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 print:hidden">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider hidden sm:inline">
          Workspace Sales, Follow-up & CRM
        </span>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
        >
          <Globe className="w-3.5 h-3.5 text-emerald-600" />
          Lihat Web Pembeli
        </Link>

        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
            {inisial}
          </div>
          <div className="text-left hidden sm:block">
            <span className="text-xs font-bold text-slate-900 block leading-tight">{namaTampil}</span>
            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-2.5 h-2.5" />
              {role}
            </span>
          </div>
          <Link
            href="/admin/login"
            title="Portal Admin"
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-brand-600" />
            Admin
          </Link>
          <button
            onClick={handleLogout}
            title="Logout"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}