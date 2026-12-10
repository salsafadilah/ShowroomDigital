'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Car, CarStatus } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';
import {
  CarFront,
  Search,
  RefreshCw,
  Package,
  CheckCircle2,
  Clock,
  ExternalLink,
  Share2,
  Gauge,
  Fuel,
  Settings2,
  CalendarDays,
  AlertCircle,
} from 'lucide-react';

export default function SalesKatalogPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterMerek, setFilterMerek] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');

  const fetchCars = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch('/api/cars', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) setCars(json.data);
    } catch (err) {
      console.error('Failed to fetch cars', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const merekList = Array.from(new Set(cars.map((c) => c.merek))).sort();

  const filteredCars = cars.filter((c) => {
    if (filterMerek !== 'Semua' && c.merek.toLowerCase() !== filterMerek.toLowerCase()) return false;
    if (filterStatus !== 'Semua' && c.status !== filterStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        c.nama.toLowerCase().includes(q) ||
        c.merek.toLowerCase().includes(q) ||
        c.platNomor.toLowerCase().includes(q) ||
        c.warna.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalStok = cars.reduce((sum, c) => sum + c.stok, 0);
  const available = cars.filter((c) => c.status === 'Tersedia').length;
  const booking = cars.filter((c) => c.status === 'Booking').length;
  const sold = cars.filter((c) => c.status === 'Terjual').length;

  const handleShare = (car: Car) => {
    const text = encodeURIComponent(
      `Halo, ada unit menarik di AutoShowroom:\n\n${car.nama}\n${car.tahun} • ${car.transmisi} • ${car.bahanBakar}\nHarga OTR: ${formatRupiah(
        car.harga
      )}\nStok tersedia: ${car.stok} unit\n\nInfo lengkap: ${window.location.origin}/mobil/${car.id}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const statusStyle = (status: CarStatus) => {
    if (status === 'Tersedia') return 'bg-emerald-600 text-white';
    if (status === 'Booking') return 'bg-amber-500 text-white';
    return 'bg-slate-700 text-slate-100';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Katalog & Ketersediaan Stok
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Cek unit siap jual, bagikan katalog ke calon pembeli, dan arahkan ke alur pemesanan customer.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchCars(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
            Perbarui Stok
          </button>
          <Link
            href="/katalog"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Katalog Publik
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Stok Unit</span>
            <Package className="w-4 h-4 text-slate-400" />
          </div>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{totalStok}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm bg-emerald-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Tersedia</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{available}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm bg-amber-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Booking</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-2xl font-black text-amber-700 mt-1 block">{booking}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Terjual</span>
            <CarFront className="w-4 h-4 text-slate-500" />
          </div>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{sold}</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama unit, merek, plat, warna..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end text-xs">
          <select
            value={filterMerek}
            onChange={(e) => setFilterMerek(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-white"
          >
            <option value="Semua">Semua Merek</option>
            {merekList.map((merek) => (
              <option key={merek} value={merek}>
                {merek}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-white"
          >
            <option value="Semua">Semua Status</option>
            <option value="Tersedia">Tersedia</option>
            <option value="Booking">Booking</option>
            <option value="Terjual">Terjual</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200">
          <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Memuat katalog unit...</p>
        </div>
      ) : filteredCars.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200">
          <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500 font-medium">Tidak ada unit yang sesuai filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCars.map((car) => (
            <div
              key={car.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
            >
              <div className="relative h-44 bg-slate-100">
                <img src={car.fotoUtama} alt={car.nama} className="w-full h-full object-cover" />
                <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide ${statusStyle(car.status)}`}>
                  {car.status}
                </span>
                {car.promoBadge && (
                  <span className="absolute top-3 right-3 px-2 py-1 rounded-lg text-[10px] font-bold bg-rose-600 text-white">
                    {car.promoBadge}
                  </span>
                )}
                <span className="absolute bottom-3 left-3 px-2 py-1 rounded-lg text-[10px] font-bold bg-black/60 text-white">
                  Stok: {car.stok} unit
                </span>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    {car.merek} • {car.tipe}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">{car.nama}</h3>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" />
                    {car.tahun}
                  </span>
                  <span className="flex items-center gap-1">
                    <Gauge className="w-3 h-3" />
                    {car.kilometer.toLocaleString('id-ID')} KM
                  </span>
                  <span className="flex items-center gap-1">
                    <Settings2 className="w-3 h-3" />
                    {car.transmisi}
                  </span>
                  <span className="flex items-center gap-1">
                    <Fuel className="w-3 h-3" />
                    {car.bahanBakar}
                  </span>
                </div>

                <div className="mt-auto pt-3 border-t border-slate-100">
                  <span className="text-base font-black text-brand-700 block">{formatRupiah(car.harga)}</span>
                  {car.hargaCoret && (
                    <span className="text-[10px] text-slate-400 line-through block">{formatRupiah(car.hargaCoret)}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/mobil/${car.id}`}
                    target="_blank"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Detail Unit
                  </Link>
                  <button
                    onClick={() => handleShare(car)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Bagikan
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}