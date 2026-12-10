'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { SalesSummary } from '@/lib/sales';
import { formatRupiah } from '@/lib/utils';
import {
  Printer,
  RefreshCw,
  TrendingUp,
  Award,
  Trophy,
  Star,
  CalendarDays,
  Sparkles,
  Target,
  Percent,
  CalendarCheck,
  Building2,
  CarFront,
  BarChart3,
} from 'lucide-react';

type Period = 'Bulan Ini' | '3 Bulan' | '1 Tahun' | 'Semua';

const MONTHS_ID = [
  'januari',
  'februari',
  'maret',
  'april',
  'mei',
  'juni',
  'juli',
  'agustus',
  'september',
  'oktober',
  'november',
  'desember',
];

function parsePeriode(periode: string): Date | null {
  const [monthName, year] = (periode || '').toLowerCase().split(' ');
  const monthIndex = MONTHS_ID.indexOf(monthName);
  if (monthIndex === -1) return null;
  return new Date(Number(year) || 0, monthIndex, 1);
}

export default function SalesLaporanPage() {
  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<Period>('3 Bulan');

  const fetchSummary = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch('/api/sales/summary', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) setSummary(json.data);
    } catch (err) {
      console.error('Failed to load sales report', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const cutoff = useMemo(() => {
    const now = new Date();
    if (period === 'Bulan Ini') return new Date(now.getFullYear(), now.getMonth(), 1);
    if (period === '3 Bulan') {
      const date = new Date(now);
      date.setMonth(date.getMonth() - 3);
      date.setHours(0, 0, 0, 0);
      return date;
    }
    if (period === '1 Tahun') {
      const date = new Date(now);
      date.setFullYear(date.getFullYear() - 1);
      date.setHours(0, 0, 0, 0);
      return date;
    }
    return new Date(0);
  }, [period]);

  const report = useMemo(() => {
    if (!summary) return null;
    const now = Date.now();
    const ordersInPeriod = summary.ownOrders.filter((order) => {
      const date = new Date(order.tanggal).getTime();
      return !isNaN(date) && date >= cutoff.getTime() && date <= now;
    });
    const completed = ordersInPeriod.filter((o) => o.status === 'Selesai');
    const revenue = completed.reduce((sum, o) => sum + (o.mobilHarga || 0), 0);
    const processing = ordersInPeriod.filter((o) => o.status === 'Diproses').length;
    const pending = ordersInPeriod.filter((o) => o.status === 'Menunggu Konfirmasi').length;
    const cancelled = ordersInPeriod.filter((o) => o.status === 'Dibatalkan').length;

    const unitMap = new Map<string, { nama: string; merek: string; unit: number; revenue: number }>();
    for (const order of completed) {
      const key = `${order.mobilMerek}:::${order.mobilNama}`;
      const existing = unitMap.get(key);
      if (existing) {
        existing.unit += 1;
        existing.revenue += order.mobilHarga || 0;
      } else {
        unitMap.set(key, {
          nama: order.mobilNama,
          merek: order.mobilMerek,
          unit: 1,
          revenue: order.mobilHarga || 0,
        });
      }
    }
    const topUnits = Array.from(unitMap.values()).sort((a, b) => b.unit - a.unit || b.revenue - a.revenue);

    const brandMap = new Map<string, { merek: string; unit: number; revenue: number }>();
    for (const order of completed) {
      const merek = order.mobilMerek || 'Lainnya';
      const existing = brandMap.get(merek);
      if (existing) {
        existing.unit += 1;
        existing.revenue += order.mobilHarga || 0;
      } else {
        brandMap.set(merek, { merek, unit: 1, revenue: order.mobilHarga || 0 });
      }
    }
    const brandMix = Array.from(brandMap.values())
      .map((item) => ({
        ...item,
        persentase: completed.length > 0 ? Math.round((item.unit / completed.length) * 100) : 0,
      }))
      .sort((a, b) => b.unit - a.unit || b.revenue - a.revenue);

    const presensiInPeriod = summary.presensi.filter((item) => {
      if (period === 'Semua') return true;
      const date = parsePeriode(item.periode);
      return date ? date >= cutoff && date.getTime() <= now : false;
    });

    const reviewsInPeriod = summary.reviews.filter((review) => {
      const date = new Date(review.tanggal).getTime();
      return !isNaN(date) && date >= cutoff.getTime() && date <= now;
    });

    return {
      ordersInPeriod,
      completed,
      revenue,
      processing,
      pending,
      cancelled,
      topUnits,
      brandMix,
      presensiInPeriod,
      reviewsInPeriod,
    };
  }, [summary, cutoff, period]);

  if (loading || !summary || !report) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500">Menyiapkan laporan kinerja sales...</p>
      </div>
    );
  }

  const { profile, stats, monthly, leaderboard } = summary;
  const maxMonthRevenue = Math.max(...monthly.map((m) => m.revenue), 1);
  const completionRate =
    report.ordersInPeriod.length > 0
      ? Math.round((report.completed.length / report.ordersInPeriod.length) * 100)
      : 0;

  return (
    <div className="space-y-8 font-sans text-slate-900 print:text-black print:space-y-6">
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">AUTOSHOWROOM INDONESIA</h1>
            <p className="text-xs font-bold text-slate-700 mt-0.5 uppercase tracking-wide">
              Laporan Kinerja & Evaluasi Sales Executive
            </p>
            <p className="text-[10px] text-slate-500 mt-1">
              Jl. Otomotif Raya No. 88, Cilandak, Jakarta Selatan 12430 • management@autoshowroom.co.id
            </p>
          </div>
          <div className="text-right border-l-2 border-slate-300 pl-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Dokumen Internal</span>
            <span className="text-sm font-black text-slate-900 block mt-0.5">{profile.nama}</span>
            <span className="text-[10px] text-slate-500 block mt-1">
              Periode: {period} • Dicetak {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
            <span className="text-[10px] text-slate-500 block">Username: @{profile.username} • Role: {profile.role}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow print:hidden">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Laporan Personal Sales
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Laporan Kinerja & Analisis Closing</h1>
          <p className="text-xs text-slate-500 mt-1">
            Fokus pada performa pribadi, pipeline, unit terlaris, presensi, review, dan peringkat tim.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
            {(['Bulan Ini', '3 Bulan', '1 Tahun', 'Semua'] as Period[]).map((item) => (
              <button
                key={item}
                onClick={() => setPeriod(item)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  period === item ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <button
            onClick={() => fetchSummary(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
            Perbarui
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            Cetak Laporan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:grid-cols-4 print:gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:border-slate-300 print:shadow-none">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Closing Periode</span>
          <div className="text-xl font-black text-emerald-600 mt-1">
            {report.completed.length} <span className="text-xs font-semibold text-slate-500">Unit</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">{report.ordersInPeriod.length} pesanan ditangani</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:border-slate-300 print:shadow-none">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Omzet Closing</span>
          <div className="text-lg font-black text-brand-600 mt-1 truncate">{formatRupiah(report.revenue)}</div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Akumulasi status selesai</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:border-slate-300 print:shadow-none">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Konversi Closing</span>
          <div className="text-xl font-black text-slate-900 mt-1">{completionRate}%</div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            {report.processing} diproses • {report.pending} pending
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:border-slate-300 print:shadow-none">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Kepuasan Pelanggan</span>
          <div className="text-xl font-black text-amber-600 mt-1 flex items-center gap-1">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            {stats.averageRating.toFixed(1)} / 5
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">{stats.totalReviews} review total</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/50 flex items-center justify-center text-emerald-600">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900">Tren Closing 6 Bulan</h2>
                <p className="text-xs text-slate-500">Volume unit dan nilai omzet closing pribadi.</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
              <CalendarDays className="w-3.5 h-3.5 text-slate-500" />
              Rolling
            </span>
          </div>

          <div className="h-48 flex items-end justify-between gap-2 sm:gap-4 pt-4 border-b border-slate-100">
            {monthly.map((month) => {
              const heightPct = Math.max((month.revenue / maxMonthRevenue) * 100, month.unit > 0 ? 8 : 2);
              return (
                <div key={month.key} className="flex-1 flex flex-col items-center justify-end gap-2 h-full">
                  <span className="text-[10px] font-bold text-slate-700">{month.unit}</span>
                  <div className="w-full max-w-[40px] flex items-end justify-center flex-1">
                    <div
                      className={`w-full rounded-t-lg ${
                        month.unit > 0 ? 'bg-gradient-to-t from-emerald-600 to-emerald-400' : 'bg-slate-200'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${month.unit} unit • ${formatRupiah(month.revenue)}`}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500">{month.label}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-xs mt-3">
            <span className="font-semibold text-slate-600 flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-emerald-500" />
              Omzet closing per bulan
            </span>
            <span className="font-bold text-slate-900">Total: {formatRupiah(monthly.reduce((sum, m) => sum + m.revenue, 0))}</span>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-200/50 flex items-center justify-center text-brand-600">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Pencapaian Target Bulan Ini</h2>
              <p className="text-xs text-slate-500">Target unit dan omzet yang ditetapkan showroom.</p>
            </div>
          </div>

          <div className="space-y-5 text-xs">
            <div>
              <div className="flex justify-between font-bold text-slate-700 mb-1.5">
                <span>Target Unit</span>
                <span>{stats.completedThisMonth} / {stats.targetBulanan} unit</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(stats.targetUnitPercent, 100)}%` }} />
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 mt-1 block">{stats.targetUnitPercent}% tercapai</span>
            </div>
            <div>
              <div className="flex justify-between font-bold text-slate-700 mb-1.5">
                <span>Target Omzet</span>
                <span className="truncate ml-2">{formatRupiah(stats.revenueThisMonth)} / {formatRupiah(stats.targetOmzet)}</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-brand-500 rounded-full" style={{ width: `${Math.min(stats.targetOmzetPercent, 100)}%` }} />
              </div>
              <span className="text-[10px] font-semibold text-brand-600 mt-1 block">{stats.targetOmzetPercent}% tercapai</span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Closing</span>
                <span className="text-lg font-black text-slate-900">{stats.completed} unit</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Omzet</span>
                <span className="text-sm font-black text-slate-900 block truncate">
                  {formatRupiah(summary.ownOrders.filter((o) => o.status === 'Selesai').reduce((sum, o) => sum + o.mobilHarga, 0))}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                <span>Komisi Closing Bulan Ini ({stats.komisiPersen}%)</span>
                <span>{formatRupiah(stats.commissionThisMonth)}</span>
              </div>
              <span className="text-[10px] text-emerald-600 mt-1 block">
                Total estimasi komisi: {formatRupiah(stats.commissionTotal)}
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/50 flex items-center justify-center text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Unit Terlaris Saya</h2>
              <p className="text-xs text-slate-500">Unit yang paling sering Anda closing-kan pada periode ini.</p>
            </div>
          </div>

          {report.topUnits.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs font-medium">Belum ada closing pada periode ini.</div>
          ) : (
            <div className="space-y-2">
              {report.topUnits.map((item, index) => (
                <div key={`${item.merek}-${item.nama}`} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-[10px] font-black ${
                      index === 0 ? 'bg-amber-400 text-amber-950' : 'bg-slate-200 text-slate-600'
                    }`}>
                      #{index + 1}
                    </span>
                    <div className="min-w-0">
                      <span className="font-bold text-xs text-slate-900 block truncate">{item.nama}</span>
                      <span className="text-[10px] text-slate-500">{item.merek} • {formatRupiah(item.revenue)}</span>
                    </div>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                    {item.unit} unit
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200/50 flex items-center justify-center text-blue-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Merek Favorit Pelanggan Saya</h2>
              <p className="text-xs text-slate-500">Distribusi merek dari unit yang Anda closing-kan.</p>
            </div>
          </div>

          {report.brandMix.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs font-medium">Belum ada data merek pada periode ini.</div>
          ) : (
            <div className="space-y-4">
              {report.brandMix.map((item) => (
                <div key={item.merek}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-slate-900">{item.merek} <span className="text-[10px] text-slate-400 font-medium">({item.unit} unit)</span></span>
                    <span className="font-bold text-slate-700">{item.persentase}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full" style={{ width: `${item.persentase}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-500 font-semibold block mt-1">{formatRupiah(item.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/50 flex items-center justify-center text-amber-600">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Leaderboard & Reward Tim Sales</h2>
              <p className="text-xs text-slate-500">Peringkat tim berdasarkan penjualan (50%), presensi (25%), dan review (25%).</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
            <Award className="w-3.5 h-3.5 text-slate-500" />
            Skor 100
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider bg-slate-50/80">
                <th className="py-3 px-3 font-bold rounded-l-xl text-center">Rank</th>
                <th className="py-3 px-3 font-bold">Nama Sales</th>
                <th className="py-3 px-3 font-bold text-center">Unit Closing</th>
                <th className="py-3 px-3 font-bold text-right">Nilai Penjualan</th>
                <th className="py-3 px-3 font-bold text-center rounded-r-xl">Total Skor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {leaderboard.map((item) => (
                <tr key={item.nama} className={item.isCurrent ? 'bg-emerald-50/50' : 'hover:bg-slate-50/60'}>
                  <td className="py-3 px-3 text-center">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-black ${
                      item.peringkat === 1
                        ? 'bg-amber-400 text-amber-950'
                        : item.peringkat === 2
                        ? 'bg-slate-200 text-slate-700'
                        : item.peringkat === 3
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-100 text-slate-500'
                    }`}>
                      #{item.peringkat}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">
                    {item.nama.replace(/\(.*?\)/g, '').trim()} {item.isCurrent && <span className="text-[10px] text-emerald-600">(Anda)</span>}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-slate-900">{item.unit} unit</td>
                  <td className="py-3 px-3 text-right font-semibold text-slate-700">{formatRupiah(item.revenue)}</td>
                  <td className="py-3 px-3 text-center">
                    <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-black ${
                      item.isCurrent ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {item.totalSkor.toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/50 flex items-center justify-center text-emerald-600">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Presensi Sales</h2>
              <p className="text-xs text-slate-500">Rekap kehadiran pada periode laporan.</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-center">
              <span className="text-[10px] font-bold text-emerald-700 uppercase block">Hadir</span>
              <span className="text-xl font-black text-emerald-800">{report.presensiInPeriod.reduce((sum, p) => sum + p.hadir, 0)}</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-center">
              <span className="text-[10px] font-bold text-amber-700 uppercase block">Izin</span>
              <span className="text-xl font-black text-amber-800">{report.presensiInPeriod.reduce((sum, p) => sum + p.izin, 0)}</span>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-center">
              <span className="text-[10px] font-bold text-rose-700 uppercase block">Alpa</span>
              <span className="text-xl font-black text-rose-800">{report.presensiInPeriod.reduce((sum, p) => sum + p.alpa, 0)}</span>
            </div>
          </div>

          {report.presensiInPeriod.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-xs font-medium">Belum ada data presensi pada periode ini.</div>
          ) : (
            <div className="space-y-2">
              {report.presensiInPeriod.map((item) => {
                const pct = item.totalHariKerja > 0 ? Math.round((item.hadir / item.totalHariKerja) * 100) : 0;
                return (
                  <div key={item.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-800">{item.periode}</span>
                    <span className="text-[10px] text-slate-500">{item.hadir}/{item.totalHariKerja} hari</span>
                    <span className="font-black text-emerald-600">{pct}%</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/50 flex items-center justify-center text-amber-600">
              <Star className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Review Pelanggan</h2>
              <p className="text-xs text-slate-500">Umpan balik pelanggan atas pelayanan Anda.</p>
            </div>
          </div>

          {report.reviewsInPeriod.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-xs font-medium">Belum ada review pada periode ini.</div>
          ) : (
            <div className="space-y-2.5">
              {report.reviewsInPeriod.map((review) => (
                <div key={review.id} className="p-3 rounded-xl bg-amber-50/50 border border-amber-100 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{review.customerNama}</span>
                    <span className="flex items-center gap-0.5 font-bold text-amber-600">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {review.rating}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-1">{review.komentar}</p>
                  <span className="text-[10px] text-slate-400 block mt-1">
                    {new Date(review.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
            <CarFront className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900">Rincian Pesanan Saya ({period})</h2>
            <p className="text-xs text-slate-500">Semua pesanan yang ditangani pada periode laporan.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider bg-slate-50/80">
                <th className="py-3 px-3 font-bold rounded-l-xl">No. Pesanan</th>
                <th className="py-3 px-3 font-bold">Pelanggan</th>
                <th className="py-3 px-3 font-bold">Unit</th>
                <th className="py-3 px-3 font-bold">Metode</th>
                <th className="py-3 px-3 font-bold text-right">Nilai</th>
                <th className="py-3 px-3 font-bold text-center rounded-r-xl">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {report.ordersInPeriod.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">Belum ada pesanan pada periode ini.</td>
                </tr>
              ) : (
                report.ordersInPeriod.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{order.nomorPesanan}</td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 block">{order.customer.nama}</span>
                      <span className="text-[10px] text-slate-500">{order.customer.kota}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{order.mobilNama}</td>
                    <td className="py-3 px-3 text-slate-500">{order.metodePembayaran}</td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">{formatRupiah(order.mobilHarga)}</td>
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        order.status === 'Selesai'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.status === 'Diproses'
                          ? 'bg-blue-100 text-blue-800'
                          : order.status === 'Dibatalkan'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="hidden print:block pt-8 mt-8 border-t border-slate-300">
        <div className="grid grid-cols-2 text-center text-xs">
          <div>
            <p className="font-semibold text-slate-600">Dibuat Oleh:</p>
            <div className="h-20"></div>
            <p className="font-black text-slate-900 uppercase">{profile.nama}</p>
            <p className="text-[10px] text-slate-500">Sales Executive</p>
          </div>
          <div>
            <p className="font-semibold text-slate-600">Mengetahui & Menyetujui:</p>
            <div className="h-20"></div>
            <p className="font-black text-slate-900 uppercase">Fajar Pratama, S.E., M.M.</p>
            <p className="text-[10px] text-slate-500">Direktur Utama AutoShowroom</p>
          </div>
        </div>
      </div>

      <div className="print:hidden bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-start gap-3 text-xs">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <Percent className="w-4 h-4" />
        </div>
        <div>
          <span className="font-bold text-slate-900 block">Cara Membaca Laporan</span>
          <p className="text-slate-500 mt-1">
            Closing dihitung dari pesanan berstatus Selesai pada periode terpilih. Konversi membandingkan closing
            dengan seluruh pesanan yang Anda tangani. Skor reward menggabungkan penjualan, presensi, dan rating review.
          </p>
        </div>
      </div>
    </div>
  );
}