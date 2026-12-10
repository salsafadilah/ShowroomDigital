'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Order, Presensi, Review } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';
import {
  getTopPenjualan3Bulan,
  getMerekTerlaris1Tahun,
  getTopMarketing1Tahun,
  getRewardMarketing,
  TopPenjualanMobil,
  MerekTerlaris,
  TopMarketing,
  MarketingReward,
} from '@/utils/laporanHelper';
import {
  Printer,
  TrendingUp,
  Award,
  Trophy,
  Star,
  Calendar,
  Sparkles,
  RefreshCw,
  Building,
  Info,
  Clock,
  Download,
  RotateCcw,
} from 'lucide-react';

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

function parsePeriodeDate(periode: string): Date | null {
  const [monthName, year] = (periode || '').toLowerCase().split(' ');
  const monthIndex = MONTHS_ID.indexOf(monthName);
  if (monthIndex === -1) return null;
  return new Date(Number(year) || 0, monthIndex, 1);
}

const JSON_SERVER_BASE = 'http://localhost:3001';

export default function LaporanAnalisisPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [presensi, setPresensi] = useState<Presensi[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<'json-server' | 'api-fallback'>('json-server');
  const [currentAdmin, setCurrentAdmin] = useState<{ nama: string; role: string } | null>(null);
  const [dariTanggal, setDariTanggal] = useState('');
  const [sampaiTanggal, setSampaiTanggal] = useState('');
  const [filterSales, setFilterSales] = useState('Semua');
  const [filterMerek, setFilterMerek] = useState('Semua');

  // Fungsi memuat data dari json-server (dengan fallback ke Next.js API)
  const fetchData = async () => {
    setLoading(true);
    let usedJsonServer = true;

    // 1. Fetch Orders
    let ordersData: Order[] = [];
    try {
      const res = await fetch(`${JSON_SERVER_BASE}/orders`, { cache: 'no-store' });
      if (res.ok) {
        ordersData = await res.json();
      } else {
        throw new Error('json-server orders not ok');
      }
    } catch {
      usedJsonServer = false;
      try {
        const fb = await fetch('/api/orders', { cache: 'no-store' });
        const json = await fb.json();
        if (json.success && Array.isArray(json.data)) {
          ordersData = json.data;
        }
      } catch (e) {
        console.error('Gagal memuat orders:', e);
      }
    }

    // 2. Fetch Presensi
    let presensiData: Presensi[] = [];
    try {
      const res = await fetch(`${JSON_SERVER_BASE}/presensi`, { cache: 'no-store' });
      if (res.ok) {
        presensiData = await res.json();
      } else {
        throw new Error('json-server presensi not ok');
      }
    } catch {
      usedJsonServer = false;
      try {
        const fb = await fetch('/api/presensi', { cache: 'no-store' });
        const json = await fb.json();
        if (json.success && Array.isArray(json.data)) {
          presensiData = json.data;
        }
      } catch (e) {
        console.error('Gagal memuat presensi:', e);
      }
    }

    // 3. Fetch Reviews
    let reviewsData: Review[] = [];
    try {
      const res = await fetch(`${JSON_SERVER_BASE}/reviews`, { cache: 'no-store' });
      if (res.ok) {
        reviewsData = await res.json();
      } else {
        throw new Error('json-server reviews not ok');
      }
    } catch {
      usedJsonServer = false;
      try {
        const fb = await fetch('/api/reviews', { cache: 'no-store' });
        const json = await fb.json();
        if (json.success && Array.isArray(json.data)) {
          reviewsData = json.data;
        }
      } catch (e) {
        console.error('Gagal memuat reviews:', e);
      }
    }

    setOrders(ordersData);
    setPresensi(presensiData);
    setReviews(reviewsData);
    setDataSource(usedJsonServer ? 'json-server' : 'api-fallback');
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    // Ambil info admin login untuk tanda tangan kop laporan
    async function loadAdmin() {
      try {
        const res = await fetch('/api/admin/me');
        const json = await res.json();
        if (json.success) {
          setCurrentAdmin(json.data);
        }
      } catch {
        // fallback
      }
    }
    loadAdmin();
  }, []);

  const salesOptions = useMemo(() => {
    return Array.from(
      new Set(
        [
          ...orders.map((order) => order.salesHandler),
          ...presensi.map((item) => item.salesHandler),
          ...reviews.map((item) => item.salesHandler),
        ]
          .filter(Boolean)
          .map((item) => String(item))
      )
    ).sort();
  }, [orders, presensi, reviews]);

  const merekOptions = useMemo(() => {
    return Array.from(new Set(orders.map((order) => order.mobilMerek).filter(Boolean))).sort();
  }, [orders]);

  const rangeStart = useMemo(
    () => (dariTanggal ? new Date(`${dariTanggal}T00:00:00`) : null),
    [dariTanggal]
  );
  const rangeEnd = useMemo(
    () => (sampaiTanggal ? new Date(`${sampaiTanggal}T23:59:59`) : null),
    [sampaiTanggal]
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const date = new Date(order.tanggal);
      if (rangeStart && (!isNaN(date.getTime()) ? date < rangeStart : false)) return false;
      if (rangeEnd && (!isNaN(date.getTime()) ? date > rangeEnd : false)) return false;
      if (filterSales !== 'Semua' && order.salesHandler !== filterSales) return false;
      if (filterMerek !== 'Semua' && order.mobilMerek !== filterMerek) return false;
      return true;
    });
  }, [orders, rangeStart, rangeEnd, filterSales, filterMerek]);

  const filteredPresensi = useMemo(() => {
    return presensi.filter((item) => {
      if (filterSales !== 'Semua' && item.salesHandler !== filterSales) return false;
      if (!rangeStart && !rangeEnd) return true;
      const periodDate = parsePeriodeDate(item.periode);
      if (!periodDate) return true;
      const periodEnd = new Date(periodDate.getFullYear(), periodDate.getMonth() + 1, 0, 23, 59, 59);
      if (rangeStart && periodEnd < rangeStart) return false;
      if (rangeEnd && periodDate > rangeEnd) return false;
      return true;
    });
  }, [presensi, filterSales, rangeStart, rangeEnd]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      if (filterSales !== 'Semua' && review.salesHandler !== filterSales) return false;
      const date = new Date(review.tanggal);
      if (rangeStart && (!isNaN(date.getTime()) ? date < rangeStart : false)) return false;
      if (rangeEnd && (!isNaN(date.getTime()) ? date > rangeEnd : false)) return false;
      return true;
    });
  }, [reviews, filterSales, rangeStart, rangeEnd]);

  const reportReferenceDate = useMemo(() => rangeEnd || new Date(), [rangeEnd]);

  // Perhitungan 4 fungsi helper secara reaktif
  const topPenjualan3Bulan: TopPenjualanMobil[] = useMemo(() => {
    return getTopPenjualan3Bulan(filteredOrders, reportReferenceDate);
  }, [filteredOrders, reportReferenceDate]);

  const merekTerlaris1Tahun: MerekTerlaris[] = useMemo(() => {
    return getMerekTerlaris1Tahun(filteredOrders, reportReferenceDate);
  }, [filteredOrders, reportReferenceDate]);

  const topMarketing1Tahun: TopMarketing[] = useMemo(() => {
    return getTopMarketing1Tahun(filteredOrders, reportReferenceDate);
  }, [filteredOrders, reportReferenceDate]);

  const rewardMarketing: MarketingReward[] = useMemo(() => {
    return getRewardMarketing(filteredOrders, filteredPresensi, filteredReviews);
  }, [filteredOrders, filteredPresensi, filteredReviews]);

  // Statistik Ringkas Penjualan Selesai
  const completedOrders = useMemo(() => {
    return filteredOrders.filter((o) => o.status === 'Selesai');
  }, [filteredOrders]);

  const totalOmzetSelesai = useMemo(() => {
    return completedOrders.reduce((sum, o) => sum + (o.mobilHarga || 0), 0);
  }, [completedOrders]);

  const handlePrint = () => {
    window.print();
  };

  const handleResetFilter = () => {
    setDariTanggal('');
    setSampaiTanggal('');
    setFilterSales('Semua');
    setFilterMerek('Semua');
  };

  const handleExportExcel = () => {
    const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const row = (values: unknown[]) => values.map(escape).join(',');
    const lines: string[] = [];

    lines.push(row(['LAPORAN PENJUALAN AUTOSHOWROOM']));
    lines.push(row(['Dicetak', new Date().toLocaleString('id-ID')]));
    lines.push(row(['Periode', dariTanggal || '-', sampaiTanggal || '-']));
    lines.push(row(['Filter Sales', filterSales, 'Filter Merek', filterMerek]));
    lines.push('');

    lines.push(row(['RINGKASAN']));
    lines.push(row(['Transaksi Selesai', completedOrders.length]));
    lines.push(row(['Total Omzet Selesai', totalOmzetSelesai]));
    lines.push('');

    lines.push(row(['PENJUALAN TERBANYAK 3 BULAN']));
    lines.push(row(['Peringkat', 'Unit', 'Merek', 'Unit Terjual', 'Harga Rata-rata', 'Total Omzet']));
    topPenjualan3Bulan.forEach((item, index) => {
      lines.push(
        row([
          index + 1,
          item.mobilNama,
          item.mobilMerek,
          item.totalTerjual,
          item.hargaRataRata,
          item.totalOmzet,
        ])
      );
    });
    lines.push('');

    lines.push(row(['MEREK TERLARIS 1 TAHUN']));
    lines.push(row(['Peringkat', 'Merek', 'Unit Terjual', 'Total Omzet', '% Unit', '% Omzet']));
    merekTerlaris1Tahun.forEach((item, index) => {
      lines.push(
        row([index + 1, item.merek, item.totalUnitTerjual, item.totalOmzet, item.persentaseUnit, item.persentaseOmzet])
      );
    });
    lines.push('');

    lines.push(row(['PRESTASI MARKETING 1 TAHUN']));
    lines.push(row(['Peringkat', 'Nama Sales', 'Unit Terjual', 'Total Nilai']));
    topMarketing1Tahun.forEach((item, index) => {
      lines.push(row([index + 1, item.salesHandler, item.totalUnitTerjual, item.totalNilaiPenjualan]));
    });
    lines.push('');

    lines.push(row(['REWARD MARKETING']));
    lines.push(row(['Rank', 'Nama Sales', 'Unit', 'Presensi %', 'Rating', 'Total Skor']));
    rewardMarketing.forEach((item) => {
      lines.push(
        row([
          item.peringkat,
          item.salesHandler,
          item.penjualan.unitTerjual,
          item.presensi.persentaseKehadiran,
          item.review.rataRataRating,
          item.totalSkor,
        ])
      );
    });
    lines.push('');

    lines.push(row(['DAFTAR PESANAN SESUAI FILTER']));
    lines.push(
      row(['No Pesanan', 'Tanggal', 'Customer', 'No HP', 'Unit', 'Merek', 'Sales', 'Metode', 'Nilai', 'Status'])
    );
    filteredOrders.forEach((order) => {
      lines.push(
        row([
          order.nomorPesanan,
          new Date(order.tanggal).toLocaleDateString('id-ID'),
          order.customer.nama,
          order.customer.noHp,
          order.mobilNama,
          order.mobilMerek,
          order.salesHandler || '',
          order.metodePembayaran,
          order.mobilHarga,
          order.status,
        ])
      );
    });

    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-penjualan-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 font-sans text-slate-900 print:text-black print:space-y-6">
      {/* ==================================================================== */}
      {/* KOP RESMI LAPORAN (HANYA TAMPIL SAAT PRINT) */}
      {/* ==================================================================== */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
              AUTOSHOWROOM INDONESIA
            </h1>
            <p className="text-xs font-bold text-slate-700 mt-0.5 uppercase tracking-wide">
              Divisi Analisis Bisnis, Penjualan & Evaluasi Reward Marketing
            </p>
            <p className="text-[10px] text-slate-500 mt-1">
              Jl. Otomotif Raya No. 88, Cilandak, Jakarta Selatan 12430 • Telp: (021) 7890-1234 • Email: management@autoshowroom.co.id
            </p>
          </div>
          <div className="text-right border-l-2 border-slate-300 pl-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
              DOKUMEN EKSEKUTIF
            </span>
            <span className="text-sm font-black text-slate-900 block mt-0.5">
              LAPORAN KINERJA & REWARD
            </span>
            <span className="text-[10px] text-slate-500 block mt-1">
              Tanggal Cetak: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
            <span className="text-[10px] text-slate-500 block">
              Dicetak Oleh: {currentAdmin ? `${currentAdmin.nama} (${currentAdmin.role})` : 'Super Admin'}
            </span>
            <span className="text-[10px] text-slate-500 block">
              Filter: {dariTanggal || 'awal'} s.d. {sampaiTanggal || 'akhir'} • Sales: {filterSales} • Merek: {filterMerek}
            </span>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* HEADER UTAMA & ACTION BAR (DISEMBUNYIKAN SAAT PRINT) */}
      {/* ==================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200/60">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              Sistem Analisis Terpadu
            </span>
            {dataSource === 'json-server' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                json-server :3001
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                <Info className="w-3 h-3 text-amber-600" />
                Local Database Fallback
              </span>
            )}
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Laporan Analisis Jual Beli & Reward Marketing
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Rekap transaksi selesai 3 bulan, tren merek tahunan, leaderboard marketing, dan sistem pembobotan reward.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-sm transition active:scale-95 cursor-pointer disabled:opacity-50"
            title="Perbarui Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand-600' : 'text-slate-500'}`} />
            <span>Perbarui Data</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition active:scale-95 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Excel (CSV)</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-brand-400" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Filter Laporan</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Filter berlaku untuk tabel analisis, reward, dan daftar pesanan yang diekspor.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilter}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Filter
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Dari Tanggal</label>
            <input
              type="date"
              value={dariTanggal}
              onChange={(e) => setDariTanggal(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Sampai Tanggal</label>
            <input
              type="date"
              value={sampaiTanggal}
              onChange={(e) => setSampaiTanggal(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Sales Handler</label>
            <select
              value={filterSales}
              onChange={(e) => setFilterSales(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold"
            >
              <option value="Semua">Semua Sales</option>
              {salesOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Merek Mobil</label>
            <select
              value={filterMerek}
              onChange={(e) => setFilterMerek(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold"
            >
              <option value="Semua">Semua Merek</option>
              {merekOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-500">
          <span className="px-2 py-1 rounded-lg bg-slate-100">Pesanan: {filteredOrders.length}</span>
          <span className="px-2 py-1 rounded-lg bg-slate-100">Selesai: {completedOrders.length}</span>
          <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700">Omzet: {formatRupiah(totalOmzetSelesai)}</span>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* RINGKASAN EKSEKUTIF CEPAT (STAT CARDS) */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:grid-cols-4 print:gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:border-slate-300 print:shadow-none">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Transaksi Selesai
          </span>
          <div className="text-xl font-black text-emerald-600 mt-1">
            {completedOrders.length} <span className="text-xs font-semibold text-slate-500">Unit</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Status Pesanan: &quot;Selesai&quot;</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:border-slate-300 print:shadow-none">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Omzet Selesai
          </span>
          <div className="text-lg font-black text-brand-600 mt-1 truncate">
            {formatRupiah(totalOmzetSelesai)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Akumulasi seluruh transaksi</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:border-slate-300 print:shadow-none">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Merek Terlaris (1 Thn)
          </span>
          <div className="text-xl font-black text-slate-900 mt-1 truncate">
            {merekTerlaris1Tahun[0]?.merek || '-'}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            {merekTerlaris1Tahun[0] ? `${merekTerlaris1Tahun[0].totalUnitTerjual} Unit Terjual` : 'Belum ada data'}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:border-slate-300 print:shadow-none">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Top Reward Marketing
          </span>
          <div className="text-base font-black text-amber-600 mt-1 truncate">
            {rewardMarketing[0]?.salesHandler.split('(')[0]?.trim() || '-'}
          </div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">
            Skor: {rewardMarketing[0]?.totalSkor ?? 0}/100
          </span>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* BAGIAN 1: PENJUALAN TERBANYAK (3 BULAN TERAKHIR) */}
      {/* ==================================================================== */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-200/50 flex items-center justify-center text-brand-600 shadow-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">
                1. Penjualan Terbanyak (3 Bulan Terakhir)
              </h2>
              <p className="text-xs text-slate-500">
                Daftar unit mobil dengan frekuensi penjualan tertinggi dalam rentang waktu 3 bulan terakhir.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            3 Bulan Terakhir
          </span>
        </div>

        {topPenjualan3Bulan.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs font-medium">
            Tidak ada transaksi berstatus &quot;Selesai&quot; dalam rentang 3 bulan terakhir.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider bg-slate-50/80">
                  <th className="py-3 px-4 font-bold rounded-l-xl">Peringkat</th>
                  <th className="py-3 px-4 font-bold">Unit Kendaraan</th>
                  <th className="py-3 px-4 font-bold">Merek</th>
                  <th className="py-3 px-4 font-bold text-center">Unit Terjual</th>
                  <th className="py-3 px-4 font-bold text-right">Harga Satuan Rata-rata</th>
                  <th className="py-3 px-4 font-bold text-right rounded-r-xl">Total Omzet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {topPenjualan3Bulan.map((item, idx) => (
                  <tr key={`${item.mobilMerek}-${item.mobilNama}`} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-black ${
                          idx === 0
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : idx === 1
                            ? 'bg-slate-200 text-slate-700'
                            : idx === 2
                            ? 'bg-amber-50 text-amber-900 border border-amber-200'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900 block">{item.mobilNama}</span>
                      <span className="text-[11px] text-slate-400">Kontribusi: {item.persentasePenjualan}% dari total 3 bln</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 font-semibold text-slate-700 text-[11px]">
                        {item.mobilMerek}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                        {item.totalTerjual} Unit
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600 font-semibold">
                      {formatRupiah(item.hargaRataRata)}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-slate-900">
                      {formatRupiah(item.totalOmzet)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* BAGIAN 2: MEREK MOBIL TERLARIS (1 TAHUN TERAKHIR) */}
      {/* ==================================================================== */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/50 flex items-center justify-center text-emerald-600 shadow-sm">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">
                2. Merek Mobil Terlaris (1 Tahun Terakhir)
              </h2>
              <p className="text-xs text-slate-500">
                Distribusi penjualan dan pangsa omzet berdasarkan prinsipal merek otomotif.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            1 Tahun Terakhir
          </span>
        </div>

        {merekTerlaris1Tahun.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs font-medium">
            Tidak ada transaksi berstatus &quot;Selesai&quot; dalam 1 tahun terakhir.
          </div>
        ) : (
          <div className="space-y-4">
            {merekTerlaris1Tahun.map((item, idx) => (
              <div
                key={item.merek}
                className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-[11px] font-black flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <span className="font-black text-slate-900 text-sm">{item.merek}</span>
                    <span className="text-[11px] text-slate-500 font-semibold">
                      ({item.totalUnitTerjual} Unit Terjual)
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-slate-900 text-sm block">
                      {formatRupiah(item.totalOmzet)}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Pangsa Omzet: {item.persentaseOmzet}%
                    </span>
                  </div>
                </div>

                {/* Progress Bar Persentase */}
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(item.persentaseUnit, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1">
                  <span>Kontribusi Unit: {item.persentaseUnit}%</span>
                  <span>Total Pasar 1 Tahun</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* BAGIAN 3: MARKETING PRESTASI TERBAIK (1 TAHUN TERAKHIR) */}
      {/* ==================================================================== */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/50 flex items-center justify-center text-amber-600 shadow-sm">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">
                3. Marketing Prestasi Terbaik (1 Tahun Terakhir)
              </h2>
              <p className="text-xs text-slate-500">
                Peringkat tenaga pemasaran dengan volume dan nilai penjualan transaksi sukses tertinggi.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
            <Award className="w-3.5 h-3.5 text-slate-500" />
            Prestasi Sales
          </span>
        </div>

        {topMarketing1Tahun.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs font-medium">
            Belum ada data prestasi marketing yang selesai dalam 1 tahun terakhir.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topMarketing1Tahun.map((item, idx) => {
              const isTop = idx === 0;
              return (
                <div
                  key={item.salesHandler}
                  className={`p-5 rounded-2xl border transition relative flex flex-col justify-between ${
                    isTop
                      ? 'border-amber-300 bg-gradient-to-b from-amber-50/50 to-white shadow'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  {isTop && (
                    <span className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow">
                      🏆 Sales Champion
                    </span>
                  )}

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black ${
                          idx === 0
                            ? 'bg-amber-400 text-amber-950'
                            : idx === 1
                            ? 'bg-slate-300 text-slate-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <h3 className="font-black text-slate-900 text-sm truncate" title={item.salesHandler}>
                        {item.salesHandler}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2 my-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Unit Berhasil</span>
                        <span className="text-base font-black text-emerald-600">{item.totalUnitTerjual} Unit</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Nilai</span>
                        <span className="text-xs font-black text-slate-900 block truncate" title={formatRupiah(item.totalNilaiPenjualan)}>
                          {formatRupiah(item.totalNilaiPenjualan)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block mb-1">Unit Mobil Terjual:</span>
                    <div className="flex flex-wrap gap-1">
                      {item.daftarMobilTerjual.map((mobil) => (
                        <span
                          key={mobil}
                          className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700 truncate max-w-full"
                          title={mobil}
                        >
                          {mobil}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* BAGIAN 4: LAPORAN REWARD MARKETING TERBAIK */}
      {/* ==================================================================== */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow print:border-slate-300 print:shadow-none print:break-inside-avoid">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-200/50 flex items-center justify-center text-purple-600 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">
                4. Laporan Reward Marketing Terbaik
              </h2>
              <p className="text-xs text-slate-500">
                Peringkat komposit gabungan Penjualan (50%), Presensi (25%), dan Review Kepuasan Pelanggan (25%).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <span>Bobot:</span>
            <span className="text-brand-600">Jual 50%</span>
            <span>•</span>
            <span className="text-emerald-600">Presensi 25%</span>
            <span>•</span>
            <span className="text-amber-600">Review 25%</span>
          </div>
        </div>

        {rewardMarketing.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs font-medium">
            Belum ada data evaluasi marketing.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider bg-slate-50/80">
                  <th className="py-3 px-3 font-bold rounded-l-xl text-center">Rank</th>
                  <th className="py-3 px-3 font-bold">Nama Marketing (Sales Handler)</th>
                  <th className="py-3 px-3 font-bold text-center">Penjualan (50%)</th>
                  <th className="py-3 px-3 font-bold text-center">Presensi (25%)</th>
                  <th className="py-3 px-3 font-bold text-center">Rating Customer (25%)</th>
                  <th className="py-3 px-3 font-bold text-center">Total Skor</th>
                  <th className="py-3 px-3 font-bold text-center rounded-r-xl">Status Reward</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {rewardMarketing.map((item) => {
                  const isTopOne = item.peringkat === 1;
                  return (
                    <tr
                      key={item.salesHandler}
                      className={`hover:bg-slate-50/70 transition ${
                        isTopOne ? 'bg-amber-50/30' : ''
                      }`}
                    >
                      {/* Peringkat */}
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-xl text-xs font-black ${
                            item.peringkat === 1
                              ? 'bg-amber-400 text-amber-950 shadow'
                              : item.peringkat === 2
                              ? 'bg-slate-200 text-slate-700'
                              : item.peringkat === 3
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          #{item.peringkat}
                        </span>
                      </td>

                      {/* Nama Marketing */}
                      <td className="py-3.5 px-3">
                        <span className="font-bold text-slate-900 text-xs block">
                          {item.salesHandler}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {formatRupiah(item.penjualan.totalNilaiPenjualan)}
                        </span>
                      </td>

                      {/* Penjualan (Bobot 50%) */}
                      <td className="py-3.5 px-3 text-center">
                        <span className="font-bold text-slate-900 block">
                          {item.penjualan.unitTerjual} Unit
                        </span>
                        <span className="text-[10px] text-brand-600 font-semibold block">
                          {item.penjualan.poinTertimbang} Poin ({item.penjualan.skor}%)
                        </span>
                      </td>

                      {/* Presensi (Bobot 25%) */}
                      <td className="py-3.5 px-3 text-center">
                        <span className="font-bold text-slate-900 block">
                          {item.presensi.persentaseKehadiran}%
                        </span>
                        <span className="text-[10px] text-emerald-600 font-semibold block">
                          {item.presensi.poinTertimbang} Poin ({item.presensi.totalHadir}/{item.presensi.totalHariKerja} Hari)
                        </span>
                      </td>

                      {/* Rating Customer (Bobot 25%) */}
                      <td className="py-3.5 px-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          <span className="font-bold text-slate-900">
                            {item.review.rataRataRating.toFixed(1)}
                          </span>
                        </div>
                        <span className="text-[10px] text-amber-700 font-semibold block">
                          {item.review.poinTertimbang} Poin ({item.review.totalReview} Review)
                        </span>
                      </td>

                      {/* Total Skor Akhir */}
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-block px-3 py-1 rounded-xl text-xs font-black ${
                            isTopOne
                              ? 'bg-emerald-600 text-white shadow'
                              : item.totalSkor >= 75
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.totalSkor.toFixed(2)}
                        </span>
                      </td>

                      {/* Status / Badge Reward */}
                      <td className="py-3.5 px-3 text-center">
                        {isTopOne ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-black bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow">
                            🏆 Kandidat Penerima Reward
                          </span>
                        ) : item.totalSkor >= 80 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Performa Unggul
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                            Peserta Evaluasi
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* TANDA TANGAN RESMI CETAK (HANYA MUNCUL DI PRINT) */}
      {/* ==================================================================== */}
      <div className="hidden print:block pt-8 mt-8 border-t border-slate-300">
        <div className="grid grid-cols-2 text-center text-xs">
          <div>
            <p className="font-semibold text-slate-600">Diverifikasi & Dibuat Oleh:</p>
            <div className="h-20"></div>
            <p className="font-black text-slate-900 uppercase">
              {currentAdmin ? currentAdmin.nama : 'Admin Operasional Showroom'}
            </p>
            <p className="text-[10px] text-slate-500">Staf Administrasi & Data Penjualan</p>
          </div>
          <div>
            <p className="font-semibold text-slate-600">Mengetahui & Menyetujui:</p>
            <div className="h-20"></div>
            <p className="font-black text-slate-900 uppercase">
              Fajar Pratama, S.E., M.M.
            </p>
            <p className="text-[10px] text-slate-500">Direktur Utama AutoShowroom</p>
          </div>
        </div>
      </div>
    </div>
  );
}
