'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Promo } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';
import {
  Tag,
  Copy,
  Check,
  Share2,
  RefreshCw,
  CalendarDays,
  Gift,
  Percent,
  ExternalLink,
} from 'lucide-react';

export default function SalesPromoPage() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [filter, setFilter] = useState<'Semua' | 'Aktif'>('Aktif');

  const fetchPromos = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch('/api/promos', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) setPromos(json.data);
    } catch (err) {
      console.error('Failed to fetch promos', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPromos();
  }, []);

  const handleCopy = async (promo: Promo) => {
    try {
      await navigator.clipboard.writeText(promo.kode);
      setCopiedCode(promo.kode);
      setTimeout(() => setCopiedCode(''), 1800);
    } catch {
      alert(`Kode promo: ${promo.kode}`);
    }
  };

  const handleShare = (promo: Promo) => {
    const diskon = promo.diskonPersen
      ? `Diskon ${promo.diskonPersen}%`
      : promo.potonganHarga
      ? `Potongan ${formatRupiah(promo.potonganHarga)}`
      : 'Penawaran spesial';
    const text = encodeURIComponent(
      `Halo, ada promo AutoShowroom yang bisa Anda manfaatkan:\n\n${promo.judul}\nKode: ${promo.kode}\n${diskon}\nPeriode: ${promo.periodeBerlaku}\n\n${promo.deskripsi}\n\nCek katalog: ${window.location.origin}/katalog`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const filteredPromos = promos.filter((p) => (filter === 'Aktif' ? p.aktif : true));
  const activeCount = promos.filter((p) => p.aktif).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Promo & Penawaran Aktif
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Gunakan dan bagikan promo aktif ke calon pembeli. Perubahan promo dikelola oleh Super Admin.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchPromos(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
            Perbarui Promo
          </button>
          <Link
            href="/#promo"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Lihat di Website
          </Link>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Gift className="w-4 h-4" />
          </div>
          <span>{activeCount} promo aktif siap ditawarkan</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {(['Aktif', 'Semua'] as const).map((item) => (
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
      </div>

      {loading ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200">
          <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Memuat promo...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredPromos.map((promo) => (
            <div
              key={promo.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col"
            >
              <div className="h-40 overflow-hidden relative bg-slate-100">
                <img src={promo.bannerImg} alt={promo.judul} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 bg-rose-600 text-white text-[11px] font-black px-2.5 py-0.5 rounded shadow-sm">
                  {promo.kode}
                </span>
                <span
                  className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm ${
                    promo.aktif ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-100'
                  }`}
                >
                  {promo.aktif ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>

              <div className="p-5 space-y-3 flex-1 flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <CalendarDays className="w-3 h-3" />
                  {promo.periodeBerlaku}
                </span>
                <h3 className="font-bold text-slate-900 text-base leading-snug">{promo.judul}</h3>
                <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">{promo.deskripsi}</p>

                <div className="mt-auto pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <Percent className="w-3.5 h-3.5" />
                      {promo.diskonPersen
                        ? `Diskon ${promo.diskonPersen}%`
                        : promo.potonganHarga
                        ? `Potongan ${formatRupiah(promo.potonganHarga)}`
                        : 'Cashback Spesial'}
                    </span>
                    <button
                      onClick={() => handleCopy(promo)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition ${
                        copiedCode === promo.kode
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {copiedCode === promo.kode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedCode === promo.kode ? 'Tersalin' : 'Salin Kode'}
                    </button>
                  </div>

                  <button
                    onClick={() => handleShare(promo)}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Bagikan ke Calon Pembeli
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-start gap-3 text-xs">
        <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <Tag className="w-4 h-4" />
        </div>
        <div>
          <span className="font-bold text-slate-900 block">Catatan untuk Sales</span>
          <p className="text-slate-500 mt-1">
            Promo di halaman ini otomatis sinkron dengan website customer dan dashboard admin. Jika ada promo baru atau
            perubahan periode, hubungi Super Admin untuk pembaruan data.
          </p>
        </div>
      </div>
    </div>
  );
}