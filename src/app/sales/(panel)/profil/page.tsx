'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { SalesSummary } from '@/lib/sales';
import { formatRupiah } from '@/lib/utils';
import {
  UserCircle2,
  Mail,
  ShieldCheck,
  Target,
  CalendarCheck,
  Star,
  MessageSquare,
  Award,
  TrendingUp,
  RefreshCw,
  Briefcase,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default function SalesProfilPage() {
  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSummary = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch('/api/sales/summary', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) setSummary(json.data);
    } catch (err) {
      console.error('Failed to load profile', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (loading || !summary) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500">Memuat profil sales...</p>
      </div>
    );
  }

  const { profile, stats, presensi, reviews, leaderboard } = summary;
  const myRank = leaderboard.find((item) => item.isCurrent);
  const totalHadir = presensi.reduce((sum, p) => sum + p.hadir, 0);
  const totalIzin = presensi.reduce((sum, p) => sum + p.izin, 0);
  const totalAlpa = presensi.reduce((sum, p) => sum + p.alpa, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Profil & Performa Sales</h1>
          <p className="text-slate-500 text-xs mt-1">
            Identitas akun, target, presensi, review pelanggan, dan posisi Anda di leaderboard tim.
          </p>
        </div>
        <button
          onClick={() => fetchSummary(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
          Perbarui Profil
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500" />
          <div className="px-6 pb-6 -mt-10">
            <img
              src={profile.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
              alt={profile.nama}
              className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
            />
            <div className="mt-3">
              <h2 className="text-lg font-black text-slate-900">{profile.nama}</h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-1">
                <ShieldCheck className="w-3 h-3" />
                {profile.role}
              </span>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <UserCircle2 className="w-4 h-4 text-slate-400" />
                <span>Username: <code className="font-bold text-slate-900">@{profile.username}</code></span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{profile.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-slate-400" />
                <span>Portal: Workspace Sales & CRM</span>
              </div>
            </div>

            {myRank && (
              <div className="mt-4 p-3.5 rounded-xl bg-gradient-to-r from-amber-50 to-white border border-amber-200 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-800 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" />
                    Peringkat Tim
                  </span>
                  <span className="text-lg font-black text-amber-900">#{myRank.peringkat}</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  Skor reward {myRank.totalSkor.toFixed(2)}/100 dari penjualan, presensi, dan review.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Closing</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <span className="text-2xl font-black text-slate-900 mt-1 block">{stats.completed} unit</span>
              <span className="text-[10px] text-slate-500">{formatRupiah(summary.ownOrders.filter((o) => o.status === 'Selesai').reduce((sum, o) => sum + o.mobilHarga, 0))}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Konversi</span>
                <TrendingUp className="w-4 h-4 text-brand-500" />
              </div>
              <span className="text-2xl font-black text-slate-900 mt-1 block">{stats.conversionRate}%</span>
              <span className="text-[10px] text-slate-500">{stats.ownOrders} total pesanan</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Rating</span>
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              </div>
              <span className="text-2xl font-black text-slate-900 mt-1 block">{stats.averageRating.toFixed(1)}/5</span>
              <span className="text-[10px] text-slate-500">{stats.totalReviews} review pelanggan</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Presensi</span>
                <CalendarCheck className="w-4 h-4 text-emerald-500" />
              </div>
              <span className="text-2xl font-black text-slate-900 mt-1 block">{stats.attendancePercentage}%</span>
              <span className="text-[10px] text-slate-500">{stats.attendanceHadir}/{stats.attendanceHariKerja} hari hadir</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-600" />
                  Target & Pencapaian
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Target bulanan ditetapkan oleh manajemen showroom.</p>
              </div>
              <Link href="/sales/laporan" className="text-xs font-bold text-emerald-600 hover:text-emerald-700">
                Laporan Lengkap
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>Target Unit</span>
                  <span>{stats.completedThisMonth} / {stats.targetBulanan} unit</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(stats.targetUnitPercent, 100)}%` }} />
                </div>
                <span className="text-[10px] font-semibold text-emerald-600 mt-1 block">{stats.targetUnitPercent}% tercapai</span>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>Target Omzet</span>
                  <span className="truncate ml-2">{formatRupiah(stats.revenueThisMonth)}</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-brand-500 rounded-full" style={{ width: `${Math.min(stats.targetOmzetPercent, 100)}%` }} />
                </div>
                <span className="text-[10px] font-semibold text-brand-600 mt-1 block">{stats.targetOmzetPercent}% dari {formatRupiah(stats.targetOmzet)}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <span className="font-bold text-emerald-800">
                Komisi Bulan Ini ({stats.komisiPersen}%): {formatRupiah(stats.commissionThisMonth)}
              </span>
              <span className="text-[10px] text-emerald-600">
                Total: {formatRupiah(stats.commissionTotal)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-center">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block">Hadir</span>
                <span className="text-xl font-black text-emerald-800">{totalHadir}</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-center">
                <span className="text-[10px] font-bold text-amber-700 uppercase block">Izin</span>
                <span className="text-xl font-black text-amber-800">{totalIzin}</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-center">
                <span className="text-[10px] font-bold text-rose-700 uppercase block">Alpa</span>
                <span className="text-xl font-black text-rose-800">{totalAlpa}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-500" />
                  Review Pelanggan
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Umpan balik pelanggan yang ditangani oleh Anda.</p>
              </div>
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg">
                {stats.averageRating.toFixed(1)} / 5
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">Belum ada review pelanggan.</p>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{review.customerNama}</span>
                      <span className="flex items-center gap-1 font-bold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {review.rating}/5
                      </span>
                    </div>
                    <p className="text-slate-600 mt-1.5">{review.komentar}</p>
                    <span className="text-[10px] text-slate-400 mt-2 block">
                      {new Date(review.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-emerald-600" />
              Riwayat Presensi
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Rekap kehadiran bulanan yang tercatat di sistem.</p>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase">Periode terakhir: {stats.latestPeriod}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {presensi.length === 0 ? (
            <div className="md:col-span-3 text-center py-8 text-xs font-medium text-slate-400">
              Belum ada data presensi untuk akun ini.
            </div>
          ) : (
            presensi.map((item) => {
              const pct = item.totalHariKerja > 0 ? Math.round((item.hadir / item.totalHariKerja) * 100) : 0;
              return (
                <div key={item.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">{item.periode}</span>
                    <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {item.totalHariKerja} hari kerja</span>
                    <span>{item.hadir} H • {item.izin} I • {item.alpa} A</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}