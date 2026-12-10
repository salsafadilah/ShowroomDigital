'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { TestDrive, TestDriveStatus } from '@/lib/types';
import {
  CalendarCheck,
  RefreshCw,
  Phone,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  CarFront,
} from 'lucide-react';

const STATUSES: TestDriveStatus[] = [
  'Menunggu Konfirmasi',
  'Dijadwalkan',
  'Selesai',
  'Dibatalkan',
];

const badge = (status: TestDriveStatus) => {
  if (status === 'Dijadwalkan') return 'bg-blue-100 text-blue-800';
  if (status === 'Selesai') return 'bg-emerald-100 text-emerald-800';
  if (status === 'Dibatalkan') return 'bg-rose-100 text-rose-800';
  return 'bg-amber-100 text-amber-800';
};

export default function SalesTestDrivePage() {
  const [testDrives, setTestDrives] = useState<TestDrive[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'Semua' | TestDriveStatus>('Semua');
  const [updatingId, setUpdatingId] = useState('');

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch('/api/test-drives', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) setTestDrives(json.data);
    } catch (err) {
      console.error('Failed to load test drives', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatus = async (id: string, status: TestDriveStatus) => {
    try {
      setUpdatingId(id);
      const res = await fetch('/api/test-drives', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      const json = await res.json();
      if (json.success) fetchData(true);
      else alert(json.error || 'Gagal memperbarui status.');
    } catch (err: any) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setUpdatingId('');
    }
  };

  const filtered = testDrives.filter((item) => (filter === 'Semua' ? true : item.status === filter));
  const pending = testDrives.filter((item) => item.status === 'Menunggu Konfirmasi').length;
  const scheduled = testDrives.filter((item) => item.status === 'Dijadwalkan').length;
  const done = testDrives.filter((item) => item.status === 'Selesai').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Permintaan Test Drive
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Konfirmasi jadwal test drive pelanggan, hubungi via WhatsApp, dan perbarui statusnya.
          </p>
        </div>
        <button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
          Perbarui
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm bg-amber-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Menunggu</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-2xl font-black text-amber-800 mt-1 block">{pending}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-sm bg-blue-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Dijadwalkan</span>
            <CalendarCheck className="w-4 h-4 text-blue-500" />
          </div>
          <span className="text-2xl font-black text-blue-800 mt-1 block">{scheduled}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm bg-emerald-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Selesai</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{done}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total</span>
            <CarFront className="w-4 h-4 text-slate-400" />
          </div>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{testDrives.length}</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-1.5 text-xs">
        {(['Semua', ...STATUSES] as const).map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-3 py-1.5 rounded-lg font-bold transition ${
              filter === item
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200">
          <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Memuat test drive...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200">
          <CalendarCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">Belum ada permintaan test drive</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${badge(item.status)}`}>
                  {item.status}
                </span>
                <span className="text-[9px] text-slate-400">
                  Diajukan {new Date(item.dibuat).toLocaleDateString('id-ID')}
                </span>
              </div>

              <div>
                <span className="font-bold text-sm text-slate-900 block">{item.mobilNama}</span>
                <span className="text-[11px] text-slate-500">{item.nama} • {item.email}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-[11px]">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <CalendarCheck className="w-3.5 h-3.5 text-slate-400" />
                  {item.tanggal} • {item.jam} WIB
                </div>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  Showroom AutoShowroom
                </div>
                {item.catatan && <p className="text-slate-600">{item.catatan}</p>}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${item.noHp.replace(/^0/, '62')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-[10px] font-bold"
                >
                  <Phone className="w-3 h-3" />
                  WhatsApp
                </a>
                <select
                  value={item.status}
                  onChange={(e) => handleStatus(item.id, e.target.value as TestDriveStatus)}
                  disabled={updatingId === item.id}
                  className="flex-1 px-2 py-2 rounded-xl border border-slate-200 text-[10px] font-bold bg-white disabled:opacity-50"
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex items-center justify-between text-xs">
        <span className="text-slate-500">Perubahan status akan langsung terlihat di dashboard pelanggan.</span>
        <Link href="/sales" className="font-bold text-emerald-600 hover:text-emerald-700">
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}