'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Order, SalesActivity, SalesActivityType } from '@/lib/types';
import {
  Activity,
  Plus,
  RefreshCw,
  Phone,
  MessageCircle,
  MapPin,
  CarFront,
  Handshake,
  FileText,
  Clock,
  CalendarCheck,
} from 'lucide-react';

interface CurrentStaff {
  id: string;
  nama: string;
  role: string;
}

const ACTIVITY_TYPES: SalesActivityType[] = [
  'Telepon',
  'WhatsApp',
  'Kunjungan',
  'Test Drive',
  'Negosiasi',
  'Lainnya',
];

const typeStyle = (tipe: SalesActivityType) => {
  switch (tipe) {
    case 'Telepon':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'WhatsApp':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Kunjungan':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'Test Drive':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Negosiasi':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
};

const typeIcon = (tipe: SalesActivityType) => {
  if (tipe === 'Telepon') return Phone;
  if (tipe === 'WhatsApp') return MessageCircle;
  if (tipe === 'Kunjungan') return MapPin;
  if (tipe === 'Test Drive') return CarFront;
  if (tipe === 'Negosiasi') return Handshake;
  return FileText;
};

function normalizeName(value: string | undefined): string {
  return (value || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function SalesAktivitasPage() {
  const [activities, setActivities] = useState<SalesActivity[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentStaff, setCurrentStaff] = useState<CurrentStaff | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tipe, setTipe] = useState<SalesActivityType>('WhatsApp');
  const [orderId, setOrderId] = useState('');
  const [catatan, setCatatan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [resActivities, resOrders, resMe] = await Promise.all([
        fetch('/api/sales/activities', { cache: 'no-store' }),
        fetch('/api/orders', { cache: 'no-store' }),
        fetch('/api/admin/me', { cache: 'no-store' }),
      ]);
      const [jsonActivities, jsonOrders, jsonMe] = await Promise.all([
        resActivities.json(),
        resOrders.json(),
        resMe.json(),
      ]);
      if (jsonActivities.success) setActivities(jsonActivities.data);
      if (jsonOrders.success) setOrders(jsonOrders.data);
      if (jsonMe.success) setCurrentStaff(jsonMe.data);
    } catch (err) {
      console.error('Failed to load activities', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const myOrders = orders.filter((order) => {
    if (!currentStaff) return false;
    if (order.idSales) return order.idSales === currentStaff.id;
    return normalizeName(order.salesHandler) === normalizeName(currentStaff.nama);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setMessage('');
      const res = await fetch('/api/sales/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipe, catatan, orderId: orderId || undefined }),
      });
      const json = await res.json();
      if (json.success) {
        setCatatan('');
        setOrderId('');
        setMessage('Aktivitas berhasil dicatat.');
        fetchData(true);
      } else {
        setMessage(json.error || 'Gagal mencatat aktivitas.');
      }
    } catch (err: any) {
      setMessage('Terjadi kesalahan: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const todayActivities = activities.filter((activity) => {
    const date = new Date(activity.tanggal).getTime();
    return date >= today.getTime() && date < tomorrow.getTime();
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Aktivitas Harian Sales
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Catat telepon, WhatsApp, kunjungan, test drive, dan negosiasi agar follow-up tidak terlewat.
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
        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm bg-emerald-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Hari Ini</span>
            <CalendarCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{todayActivities.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Aktivitas</span>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{activities.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Lead Saya</span>
            <Handshake className="w-4 h-4 text-brand-500" />
          </div>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{myOrders.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Terakhir</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-xs font-black text-slate-900 mt-2 block">
            {activities[0]
              ? new Date(activities[0].tanggal).toLocaleString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '-'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              Catat Aktivitas Baru
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Semua aktivitas tersimpan sebagai riwayat CRM.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Jenis Aktivitas</label>
              <select
                value={tipe}
                onChange={(e) => setTipe(e.target.value as SalesActivityType)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold bg-white"
              >
                {ACTIVITY_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Pesanan Terkait (Opsional)</label>
              <select
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
              >
                <option value="">Tidak terkait pesanan</option>
                {myOrders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.customer.nama} — {order.mobilNama}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Catatan Aktivitas</label>
              <textarea
                rows={4}
                required
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Contoh: Customer minta simulasi DP 20% tenor 48 bulan via WhatsApp..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
              />
            </div>

            {message && (
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-600">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {submitting ? 'Menyimpan...' : 'Simpan Aktivitas'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100">
            <Link href="/sales/pipeline" className="text-xs font-bold text-emerald-600 hover:text-emerald-700">
              Buka Pipeline Lead
            </Link>
          </div>
        </div>

        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-base">Timeline Aktivitas</h3>
            <p className="text-xs text-slate-500 mt-0.5">Riwayat aktivitas terbaru yang Anda catat.</p>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500">Memuat aktivitas...</p>
            </div>
          ) : activities.length === 0 ? (
            <div className="py-16 text-center">
              <Activity className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500 font-medium">Belum ada aktivitas tercatat.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
              {activities.map((activity) => {
                const Icon = typeIcon(activity.tipe);
                const relatedOrder = orders.find((order) => order.id === activity.orderId);
                return (
                  <div key={activity.id} className="p-4 flex items-start gap-3 hover:bg-slate-50/60">
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${typeStyle(activity.tipe)}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-700">
                          {activity.tipe}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(activity.tanggal).toLocaleString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 mt-1">{activity.catatan}</p>
                      {relatedOrder && (
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {relatedOrder.nomorPesanan} • {relatedOrder.customer.nama} • {relatedOrder.mobilNama}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}