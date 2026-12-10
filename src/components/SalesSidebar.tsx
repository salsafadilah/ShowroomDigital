'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  CarFront,
  FileBarChart2,
  Tag,
  UserCircle2,
  Globe,
  ShieldCheck,
  ChevronRight,
  ClipboardList,
  Activity,
  CalendarCheck,
  X,
} from 'lucide-react';

interface SalesSidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function SalesSidebar({ mobileOpen = false, onClose }: SalesSidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    { name: 'Dashboard Sales', href: '/sales', icon: LayoutDashboard },
    { name: 'Pesanan & Follow-up', href: '/sales/pesanan', icon: ShoppingBag },
    { name: 'Pipeline Lead', href: '/sales/pipeline', icon: ClipboardList },
    { name: 'Aktivitas Harian', href: '/sales/aktivitas', icon: Activity },
    { name: 'Test Drive', href: '/sales/test-drive', icon: CalendarCheck },
    { name: 'Pelanggan Saya', href: '/sales/pelanggan', icon: Users },
    { name: 'Katalog & Stok', href: '/sales/katalog', icon: CarFront },
    { name: 'Laporan Kinerja', href: '/sales/laporan', icon: FileBarChart2 },
    { name: 'Promo Aktif', href: '/sales/promo', icon: Tag },
    { name: 'Profil & Presensi', href: '/sales/profil', icon: UserCircle2 },
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 h-screen transition-transform duration-300 transform lg:static lg:translate-x-0 print:hidden ${
        mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}
    >
      <div className="p-6 border-b border-slate-800 flex items-center justify-between gap-2">
        <Link href="/sales" onClick={onClose} className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white shadow-md">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="font-black text-white text-base tracking-tight block">
              AUTOSALES <span className="text-emerald-400 text-xs font-normal">v1.0</span>
            </span>
            <span className="text-[10px] text-slate-400 font-medium block">
              Workspace Sales & CRM
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          aria-label="Tutup menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider px-3 mb-2 block">
          Menu Sales
        </span>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/sales'
              ? pathname === '/sales'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </div>
              {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-2">
        <Link
          href="/"
          target="_blank"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <Globe className="w-4 h-4 text-emerald-400" />
          <span>Lihat Website Customer</span>
        </Link>
        <Link
          href="/admin/login"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <ShieldCheck className="w-4 h-4 text-brand-400" />
          <span>Portal Admin</span>
        </Link>
      </div>
    </aside>
  );
}