import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CarCard from '@/components/CarCard';
import { getCars } from '@/lib/db';
import { formatRupiah } from '@/lib/utils';
import { CarFront, CheckCircle2, ShieldCheck, ArrowRight, Tag } from 'lucide-react';

export const revalidate = 0;

function getBrandCars(merekParam: string) {
  const brand = decodeURIComponent(merekParam);
  const cars = getCars().filter((car) => car.merek.toLowerCase() === brand.toLowerCase());
  return { brand, cars };
}

export function generateMetadata({ params }: { params: { merek: string } }): Metadata {
  const { brand, cars } = getBrandCars(params.merek);
  const title = `Mobil ${brand} Bergaransi - Katalog & Harga Terbaru`;
  const description = `${cars.length} unit mobil ${brand} pilihan AutoShowroom dengan harga transparan, inspeksi 175 titik, dan simulasi kredit.`;
  return {
    title,
    description,
    alternates: { canonical: `/merek/${encodeURIComponent(brand.toLowerCase())}` },
    openGraph: { title, description, url: `/merek/${encodeURIComponent(brand.toLowerCase())}` },
  };
}

export default function BrandLandingPage({ params }: { params: { merek: string } }) {
  const { brand, cars } = getBrandCars(params.merek);
  if (cars.length === 0) notFound();

  const allCars = getCars();
  const otherBrands = Array.from(new Set(allCars.map((car) => car.merek))).filter(
    (item) => item.toLowerCase() !== brand.toLowerCase()
  );
  const lowestPrice = Math.min(...cars.map((car) => car.harga));
  const highestPrice = Math.max(...cars.map((car) => car.harga));
  const bodyTypes = Array.from(new Set(cars.map((car) => car.tipe)));
  const available = cars.filter((car) => car.status === 'Tersedia').length;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-slate-50">
        <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-brand-950 text-white py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-xs text-slate-400 mb-5">
              <Link href="/" className="hover:text-white">Beranda</Link>
              <span>/</span>
              <Link href="/katalog" className="hover:text-white">Katalog</Link>
              <span>/</span>
              <span className="text-white font-semibold">{brand}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 animate-fade-up">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/15 border border-brand-400/30 text-brand-300 text-[11px] font-bold">
                  <CarFront className="w-3.5 h-3.5" />
                  Katalog Resmi Merek {brand}
                </span>
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight mt-4">
                  Mobil {brand} Pilihan, Harga Transparan
                </h1>
                <p className="text-slate-300 text-sm sm:text-base mt-3 max-w-2xl">
                  Temukan {cars.length} unit {brand} terbaik di AutoShowroom. Semua unit melewati inspeksi
                  175 titik, dilengkapi garansi mesin, dan bisa disimulasikan kreditnya.
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-6">
                  <Link
                    href={`/katalog?merek=${encodeURIComponent(brand)}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm"
                  >
                    Lihat Katalog {brand}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/kontak"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm"
                  >
                    Konsultasi Sales
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-4 grid grid-cols-2 gap-3 animate-fade-up anim-delay-150">
                <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Unit Tersedia</span>
                  <span className="text-2xl font-black block mt-1">{cars.length}</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Siap Jual</span>
                  <span className="text-2xl font-black text-emerald-400 block mt-1">{available}</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 border border-white/10 col-span-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Rentang Harga</span>
                  <span className="text-sm font-black block mt-1">
                    {formatRupiah(lowestPrice)} - {formatRupiah(highestPrice)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 animate-fade-up">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Koleksi {brand}</h2>
              <p className="text-xs text-slate-500 mt-1">
                Tipe tersedia: {bodyTypes.join(', ')} • Harga transparan dan bisa dinegosiasikan bersama sales.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Garansi mesin 1 tahun
              <Tag className="w-4 h-4 text-rose-500 ml-2" />
              Promo aktif
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {cars.map((car, index) => (
              <CarCard key={car.id} car={car} index={index} />
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center card-lift animate-fade-up">
            <div className="lg:col-span-8">
              <h3 className="text-xl font-black text-slate-900">Kenapa membeli {brand} di AutoShowroom?</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 text-xs">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-slate-600">Inspeksi 175 titik dan jaminan bebas banjir/tabrakan struktural.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-slate-600">Simulasi kredit dan kerja sama leasing terpercaya.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-slate-600">Tim sales yang membantu proses hingga serah terima unit.</span>
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                href="/kontak"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm"
              >
                Hubungi Sales {brand}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">Jelajahi Merek Lain</h3>
          <div className="flex flex-wrap gap-2">
            {otherBrands.map((item) => (
              <Link
                key={item}
                href={`/merek/${encodeURIComponent(item.toLowerCase())}`}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-brand-300 hover:text-brand-700 text-xs font-bold text-slate-700 transition"
              >
                Mobil {item}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}