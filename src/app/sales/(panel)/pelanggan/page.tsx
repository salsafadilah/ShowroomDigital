'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Order } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';
import {
  Users,
  Search,
  Phone,
  Mail,
  MapPin,
  ShoppingBag,
  RefreshCw,
  UserCheck,
  Repeat,
  Wallet,
  ArrowUpRight,
} from 'lucide-react';

interface CurrentStaff {
  id: string;
  nama: string;
  role: string;
}

interface CustomerRow {
  key: string;
  nama: string;
  noHp: string;
  email: string;
  alamat: string;
  kota: string;
  totalPesanan: number;
  totalNilai: number;
  terakhirPesan: string;
  daftarPesanan: string[];
  salesHandlers: string[];
  isMine: boolean;
}

function normalizeName(value: string | undefined): string {
  return (value || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function SalesPelangganPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentStaff, setCurrentStaff] = useState<CurrentStaff | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<'Semua' | 'Pelanggan Saya'>('Semua');

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [resOrders, resMe] = await Promise.all([
        fetch('/api/orders', { cache: 'no-store' }),
        fetch('/api/admin/me', { cache: 'no-store' }),
      ]);
      const [jsonOrders, jsonMe] = await Promise.all([resOrders.json(), resMe.json()]);
      if (jsonOrders.success) setOrders(jsonOrders.data);
      if (jsonMe.success) setCurrentStaff(jsonMe.data);
    } catch (err) {
      console.error('Failed to load customers', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const customerMap = new Map<string, CustomerRow>();
  for (const order of orders) {
    const key = order.customer.noHp || order.customer.email || order.customer.nama;
    const handler = order.salesHandler || 'Tim Sales Showroom';
    const existing = customerMap.get(key);
    const mine = !!currentStaff
      ? order.idSales
        ? order.idSales === currentStaff.id
        : normalizeName(handler) === normalizeName(currentStaff.nama)
      : false;

    if (existing) {
      existing.totalPesanan += 1;
      if (order.status !== 'Dibatalkan') existing.totalNilai += order.mobilHarga || 0;
      if (new Date(order.tanggal) > new Date(existing.terakhirPesan)) {
        existing.terakhirPesan = order.tanggal;
      }
      existing.daftarPesanan.push(order.nomorPesanan);
      if (!existing.salesHandlers.includes(handler)) existing.salesHandlers.push(handler);
      existing.isMine = existing.isMine || mine;
    } else {
      customerMap.set(key, {
        key,
        nama: order.customer.nama,
        noHp: order.customer.noHp,
        email: order.customer.email,
        alamat: order.customer.alamat,
        kota: order.customer.kota,
        totalPesanan: 1,
        totalNilai: order.status !== 'Dibatalkan' ? order.mobilHarga || 0 : 0,
        terakhirPesan: order.tanggal,
        daftarPesanan: [order.nomorPesanan],
        salesHandlers: [handler],
        isMine: mine,
      });
    }
  }

  const customers = Array.from(customerMap.values()).sort(
    (a, b) => new Date(b.terakhirPesan).getTime() - new Date(a.terakhirPesan).getTime()
  );

  const filtered = customers.filter((c) => {
    if (scope === 'Pelanggan Saya' && !c.isMine) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.nama.toLowerCase().includes(q) ||
      c.noHp.includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.kota.toLowerCase().includes(q)
    );
  });

  const myCustomers = customers.filter((c) => c.isMine).length;
  const repeatCustomers = customers.filter((c) => c.totalPesanan > 1).length;
  const totalPotential = customers.reduce((sum, c) => sum + c.totalNilai, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Pelanggan & Histori Follow-up
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Database pelanggan showroom dengan riwayat pemesanan dan sales penanggung jawab.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
            Perbarui
          </button>
          <Link
            href="/sales/pesanan"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20"
          >
            <ShoppingBag className="w-4 h-4" />
            Kelola Pesanan
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Pelanggan</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{customers.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm bg-emerald-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Pelanggan Saya</span>
            <UserCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{myCustomers}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Repeat Buyer</span>
            <Repeat className="w-4 h-4 text-blue-500" />
          </div>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{repeatCustomers}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nilai Pembelian</span>
            <Wallet className="w-4 h-4 text-purple-500" />
          </div>
          <span className="text-sm font-black text-brand-700 mt-2 block truncate">{formatRupiah(totalPotential)}</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama pelanggan, nomor telepon, email, kota..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {(['Semua', 'Pelanggan Saya'] as const).map((item) => (
            <button
              key={item}
              onClick={() => setScope(item)}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                scope === item
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500">Memuat pelanggan...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Nama Customer</th>
                  <th className="py-3 px-4">Kontak</th>
                  <th className="py-3 px-4">Alamat & Kota</th>
                  <th className="py-3 px-4 text-center">Total Pesanan</th>
                  <th className="py-3 px-4">Total Nilai</th>
                  <th className="py-3 px-4">Sales Handler</th>
                  <th className="py-3 px-4">Terakhir</th>
                  <th className="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                      Tidak ada pelanggan yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((cust) => (
                    <tr key={cust.key} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900 block">{cust.nama}</span>
                          {cust.totalPesanan > 1 && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[9px] font-black uppercase">
                              Repeat
                            </span>
                          )}
                          {cust.isMine && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9px] font-black uppercase">
                              Saya
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 block">{cust.email}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-800">{cust.noHp}</td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 block">{cust.kota}</span>
                        <span className="text-[11px] text-slate-400 block truncate max-w-[180px]">{cust.alamat}</span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-slate-900">{cust.totalPesanan}</td>
                      <td className="py-3.5 px-4 font-black text-brand-700">{formatRupiah(cust.totalNilai)}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
                          {cust.salesHandlers.map((handler) => (
                            <span
                              key={handler}
                              className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-semibold"
                            >
                              {handler.replace(/\(.*?\)/g, '').trim()}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {new Date(cust.terakhirPesan).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <a
                            href={`https://wa.me/${cust.noHp.replace(/^0/, '62')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold transition"
                          >
                            <Phone className="w-3 h-3" />
                            WA
                          </a>
                          <Link
                            href="/sales/pesanan"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
                            title={`Pesanan: ${cust.daftarPesanan.join(', ')}`}
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <span className="font-bold text-slate-900 flex items-center gap-2">
            <Mail className="w-4 h-4 text-brand-600" />
            Email Pelanggan
          </span>
          <p className="text-slate-500 mt-1">Gunakan email untuk mengirim katalog, promo, dan simulasi kredit.</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <span className="font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            Wilayah Pelanggan
          </span>
          <p className="text-slate-500 mt-1">Filter alamat & kota membantu prioritas kunjungan dan test drive.</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <span className="font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-purple-600" />
            Kepemilikan Lead
          </span>
          <p className="text-slate-500 mt-1">Label &quot;Saya&quot; menandai pelanggan dari pesanan yang Anda tangani.</p>
        </div>
      </div>
    </div>
  );
}