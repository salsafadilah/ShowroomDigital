'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { SalesSummary } from '@/lib/sales';
import { formatRupiah } from '@/lib/utils';
import {
  ShoppingBag,
  Clock,
  BadgeDollarSign,
  Users,
  Star,
  CalendarCheck,
  Target,
  ArrowUpRight,
  ChevronRight,
  Phone,
  CarFront,
  ClipboardList,
  RefreshCw,
  Award,
  Trophy,
  MessageSquare,
  CheckCircle2,
  TrendingUp,
  Percent,
  ExternalLink,
  Wallet,
  CalendarClock,
  Activity,
} from 'lucide-react';

export default function SalesDashboardPage() {
  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch('/api/sales/summary', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) {
        setSummary(json.data);
        setError('');
      } else {
        setError(json.error || 'Gagal memuat ringkasan sales.');
      }
    } catch (err: any) {
      setError(err.message || 'Gagal memuat ringkasan sales.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleClaim = async (orderId: string) => {
    if (!summary) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Menunggu Konfirmasi',
          salesHandler: `${summary.profile.nama} (Sales Executive)`,
          idSales: summary.profile.id,
        }),
      });
      const json = await res.json();
      if (json.success) loadData(true);
      else alert(json.error || json.message || 'Gagal mengambil pesanan.');
    } catch (err: any) {
      alert('Terjadi kesalahan: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500">Memuat workspace sales...</p>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
        <p className="text-sm font-bold text-rose-700">{error || 'Data sales tidak tersedia.'}</p>
        <button
          onClick={() => loadData()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Coba Lagi
        </button>
      </div>
    );
  }

  const { profile, stats, monthly, topUnits, leaderboard, reviews, unassignedOrders } = summary;
  const maxMonthRevenue = Math.max(...monthly.map((m) => m.revenue), 1);
  const followUpOrders = [...summary.ownOrders.filter((o) => o.status === 'Menunggu Konfirmasi'), ...unassignedOrders]
    .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Selamat datang, {profile.nama.split(' ')[0]}
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Pantau pipeline pesanan, target closing, follow-up pelanggan, dan performa Anda di satu tempat.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs shadow-sm transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
            Perbarui
          </button>
          <Link
            href="/sales/pesanan"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition"
          >
            <ClipboardList className="w-4 h-4" />
            Kelola Pesanan
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Pesanan Ditangani</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-slate-900">{stats.ownOrders}</span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Dari total {stats.totalOrders} pesanan showroom
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm space-y-3 bg-amber-50/20">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-xs font-bold uppercase tracking-wider">Perlu Follow-up</span>
            <div className="p-2 rounded-lg bg-amber-100 text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-amber-800">{stats.pendingFollowUp}</span>
            <span className="text-[11px] text-amber-700 block mt-0.5 font-medium">
              {stats.pendingOwn} milik Anda + {stats.unassignedOrders} belum ditangani
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Closing 3 Bulan</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-slate-900">{stats.completedLast3Months}</span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Total closing Anda: {stats.completed} unit
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Omzet 3 Bulan</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <BadgeDollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-xl font-black text-brand-700 truncate block">
              {formatRupiah(stats.revenueLast3Months)}
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Closing bulan ini: {stats.completedThisMonth} unit
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Target Unit Bulan Ini</span>
            <Target className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-xl font-black text-slate-900">
              {stats.completedThisMonth}/{stats.targetBulanan}
            </span>
            <span className="text-[11px] font-bold text-emerald-600">{stats.targetUnitPercent}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: `${Math.min(stats.targetUnitPercent, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Target Omzet Bulan Ini</span>
            <TrendingUp className="w-4 h-4 text-brand-500" />
          </div>
          <div className="flex items-end justify-between gap-1">
            <span className="text-sm font-black text-slate-900 truncate">{formatRupiah(stats.revenueThisMonth)}</span>
            <span className="text-[11px] font-bold text-brand-600">{stats.targetOmzetPercent}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full"
              style={{ width: `${Math.min(stats.targetOmzetPercent, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Konversi Closing</span>
            <Percent className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-xl font-black text-slate-900">{stats.conversionRate}%</span>
            <span className="text-[10px] font-semibold text-slate-500">
              {stats.completed} dari {summary.ownOrders.filter((o) => o.status !== 'Dibatalkan').length} pesanan
            </span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-slate-800 rounded-full"
              style={{ width: `${Math.min(stats.conversionRate, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Kepuasan & Presensi</span>
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-xl font-black text-slate-900">{stats.averageRating.toFixed(1)} / 5</span>
            <span className="text-[10px] font-semibold text-slate-500">{stats.totalReviews} review</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700">
            <CalendarCheck className="w-3.5 h-3.5" />
            Kehadiran {stats.attendancePercentage}% ({stats.latestPeriod})
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm bg-emerald-50/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Komisi Bulan Ini</span>
            <Wallet className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="text-lg font-black text-emerald-800 block truncate">
            {formatRupiah(stats.commissionThisMonth)}
          </span>
          <span className="text-[10px] text-slate-500 block mt-1">
            Rate {stats.komisiPersen}% • Total {formatRupiah(stats.commissionTotal)}
          </span>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Pipeline Lead Pribadi</h3>
            <p className="text-xs text-slate-500 mt-0.5">Posisi lead Anda di setiap tahap penjualan.</p>
          </div>
          <Link href="/sales/pipeline" className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
            Buka Pipeline
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {(
            [
              ['Baru', 'bg-slate-50 text-slate-700 border-slate-200'],
              ['Follow-up', 'bg-amber-50 text-amber-800 border-amber-200'],
              ['Negosiasi', 'bg-blue-50 text-blue-800 border-blue-200'],
              ['Closing', 'bg-emerald-50 text-emerald-800 border-emerald-200'],
              ['Lost', 'bg-rose-50 text-rose-800 border-rose-200'],
            ] as const
          ).map(([stage, cls]) => (
            <div key={stage} className={`p-3 rounded-xl border ${cls}`}>
              <span className="text-[10px] font-bold uppercase tracking-wider block">{stage}</span>
              <span className="text-2xl font-black mt-1 block">{summary.pipelineSummary[stage]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Performa Closing 6 Bulan</h3>
              <p className="text-xs text-slate-500 mt-0.5">Jumlah unit dan omzet pesanan berstatus selesai atas nama Anda.</p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
              {profile.username}
            </span>
          </div>

          <div className="h-52 flex items-end justify-between gap-2 sm:gap-4 pt-4 border-b border-slate-100">
            {monthly.map((month) => {
              const heightPct = Math.max((month.revenue / maxMonthRevenue) * 100, month.unit > 0 ? 8 : 2);
              return (
                <div key={month.key} className="flex-1 flex flex-col items-center justify-end gap-2 h-full">
                  <span className="text-[10px] font-bold text-slate-700">{month.unit}</span>
                  <div className="w-full max-w-[42px] flex items-end justify-center flex-1">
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

          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-600">
              <span className="w-3 h-3 rounded bg-emerald-500" />
              Omzet closing per bulan
            </div>
            <Link href="/sales/laporan" className="font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              Laporan lengkap
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                Leaderboard Sales
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Peringkat kinerja tim berdasarkan penjualan, presensi, dan review.</p>
            </div>
            <Link href="/sales/laporan" className="text-xs font-bold text-emerald-600 hover:text-emerald-700">
              Detail
            </Link>
          </div>

          <div className="space-y-2">
            {leaderboard.slice(0, 6).map((item) => (
              <div
                key={item.nama}
                className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border ${
                  item.isCurrent ? 'border-emerald-200 bg-emerald-50/60' : 'border-slate-100 bg-slate-50/40'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-[10px] font-black ${
                      item.peringkat === 1
                        ? 'bg-amber-400 text-amber-950'
                        : item.peringkat === 2
                        ? 'bg-slate-300 text-slate-800'
                        : item.peringkat === 3
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    #{item.peringkat}
                  </span>
                  <div className="min-w-0">
                    <span className={`font-bold text-xs block truncate ${item.isCurrent ? 'text-emerald-800' : 'text-slate-900'}`}>
                      {item.nama.replace(/\(.*?\)/g, '').trim()} {item.isCurrent ? '(Anda)' : ''}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {item.unit} unit • {formatRupiah(item.revenue)}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-black text-slate-900 shrink-0">{item.totalSkor.toFixed(1)}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex items-center gap-2 text-[10px] text-slate-500 font-medium bg-slate-50 p-2.5 rounded-xl">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            Skor gabungan: Penjualan 50%, Presensi 25%, Review 25%.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Pesanan Perlu Follow-up</h3>
              <p className="text-xs text-slate-500 mt-0.5">Pesanan milik Anda dan lead baru yang belum ditangani sales.</p>
            </div>
            <Link href="/sales/pesanan" className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              Semua Pesanan
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">No. Pesanan</th>
                  <th className="py-3 px-4">Pelanggan</th>
                  <th className="py-3 px-4">Unit</th>
                  <th className="py-3 px-4">Penanganan</th>
                  <th className="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {followUpOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400 font-medium">
                      Tidak ada pesanan yang perlu di-follow-up saat ini.
                    </td>
                  </tr>
                ) : (
                  followUpOrders.map((order) => {
                    const isMine = summary.ownOrders.some((o) => o.id === order.id);
                    return (
                      <tr key={order.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{order.nomorPesanan}</td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900 block">{order.customer.nama}</span>
                          <span className="text-[11px] text-slate-500 block">{order.customer.noHp}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-800 block truncate max-w-[180px]">
                            {order.mobilNama}
                          </span>
                          <span className="text-emerald-700 font-bold text-[11px]">{formatRupiah(order.mobilHarga)}</span>
                        </td>
                        <td className="py-3 px-4">
                          {isMine ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                              Pesanan Saya
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold">
                              Belum Ditangani
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <a
                              href={`https://wa.me/${order.customer.noHp.replace(/^0/, '62')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              title="Chat WhatsApp"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                            {isMine ? (
                              <Link
                                href="/sales/pesanan"
                                className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                                title="Kelola pesanan"
                              >
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                            ) : (
                              <button
                                onClick={() => handleClaim(order.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 text-[10px] font-bold"
                              >
                                Ambil
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <CarFront className="w-4 h-4 text-brand-600" />
              Unit Terlaris Anda
            </h3>
            {topUnits.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">Belum ada closing unit.</p>
            ) : (
              <div className="space-y-2">
                {topUnits.slice(0, 4).map((unit) => (
                  <div key={`${unit.merek}-${unit.nama}`} className="flex items-center justify-between gap-2 text-xs p-2 rounded-xl bg-slate-50">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-900 block truncate">{unit.nama}</span>
                      <span className="text-[10px] text-slate-500">
                        {unit.merek} • {formatRupiah(unit.revenue)}
                      </span>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                      {unit.unit} unit
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                Review Terbaru
              </h3>
              <span className="text-[10px] font-bold text-slate-500">{stats.averageRating.toFixed(1)} / 5</span>
            </div>
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">Belum ada review pelanggan untuk Anda.</p>
            ) : (
              reviews.slice(0, 3).map((review) => (
                <div key={review.id} className="p-3 rounded-xl bg-amber-50/50 border border-amber-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs">{review.customerNama}</span>
                    <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-600">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {review.rating}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-2">{review.komentar}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-amber-500" />
                Reminder Follow-up
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {stats.remindersToday} jatuh tempo hari ini • {stats.remindersOverdue} terlambat
              </p>
            </div>
            <Link href="/sales/pipeline" className="text-xs font-bold text-emerald-600 hover:text-emerald-700">
              Atur Pipeline
            </Link>
          </div>

          {summary.reminders.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Belum ada reminder. Atur jadwal follow-up dari pipeline atau detail pesanan.
            </p>
          ) : (
            <div className="space-y-2">
              {summary.reminders.slice(0, 5).map((order) => {
                const due = new Date(order.nextFollowUp || '');
                const overdue = due.getTime() < Date.now();
                return (
                  <div key={order.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="min-w-0">
                      <span className="font-bold text-xs text-slate-900 block truncate">
                        {order.customer.nama} • {order.mobilNama}
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        {due.toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        {order.followUpNote ? ` • ${order.followUpNote}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${overdue ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                        {overdue ? 'Terlambat' : 'Terjadwal'}
                      </span>
                      <a
                        href={`https://wa.me/${order.customer.noHp.replace(/^0/, '62')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        title="Follow-up WhatsApp"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="xl:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" />
                Aktivitas Terbaru
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{stats.activitiesToday} aktivitas tercatat hari ini</p>
            </div>
            <Link href="/sales/aktivitas" className="text-xs font-bold text-emerald-600 hover:text-emerald-700">
              Catat Aktivitas
            </Link>
          </div>

          {summary.activities.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">Belum ada aktivitas tercatat.</p>
          ) : (
            <div className="space-y-2">
              {summary.activities.slice(0, 5).map((activity) => (
                <div key={activity.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                      {activity.tipe}
                    </span>
                    <span className="text-[9px] text-slate-400">
                      {new Date(activity.tanggal).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700 mt-1 line-clamp-2">{activity.catatan}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-slate-900 rounded-2xl p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-base">Aksi Cepat Sales</h3>
          <p className="text-xs text-slate-400 mt-1">Bantu pelanggan memilih unit dan selesaikan administrasi lebih cepat.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/sales/pipeline"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            Pipeline Lead
          </Link>
          <Link
            href="/sales/aktivitas"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
          >
            <Activity className="w-3.5 h-3.5" />
            Aktivitas Harian
          </Link>
          <Link
            href="/katalog"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
          >
            <CarFront className="w-3.5 h-3.5" />
            Katalog Publik
            <ExternalLink className="w-3 h-3" />
          </Link>
          <Link
            href="/sales/pelanggan"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
          >
            <Users className="w-3.5 h-3.5" />
            Data Pelanggan
          </Link>
        </div>
      </div>
    </div>
  );
}