import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CarCard from '@/components/CarCard';
import CreditCalculator from '@/components/CreditCalculator';
import { getCars, getPromos } from '@/lib/db';
import { formatRupiah } from '@/lib/utils';
import {
  Car,
  Search,
  ShieldCheck,
  Award,
  Sparkles,
  Phone,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Star,
  Users,
  Building2,
  TrendingUp,
} from 'lucide-react';

export const revalidate = 0;

export default function HomePage() {
  const allCars = getCars();
  const promos = getPromos();
  const featuredCars = allCars.filter((c) => c.unggulan).slice(0, 6);
  const bestSellerCars = allCars.filter((c) => c.terlaris).slice(0, 4);
  const heroCar = allCars.find((car) => car.id === 'car-01') || allCars[0];
  const brands = ['Toyota', 'Honda', 'Mitsubishi', 'Hyundai', 'Suzuki', 'Daihatsu'];

  return (
    <>
      <Navbar />

      <main className="flex-1">
        {/* ================= HERO SECTION ================= */}
        <section className="relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden pt-12 pb-24 lg:pt-16 lg:pb-32 animate-gradient">
          {/* Subtle Glows */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-600/25 rounded-full blur-3xl pointer-events-none animate-float-slow" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl pointer-events-none animate-float" />
          <div className="absolute top-1/3 right-10 w-40 h-40 bg-sky-400/10 rounded-full blur-2xl pointer-events-none animate-float-slow" />
          <div className="absolute inset-0 hero-grid opacity-60 pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Text Left */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/15 border border-brand-400/30 text-brand-300 text-xs font-semibold animate-fade-up">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  Showroom Mobil Resmi & Bergaransi #1 di Indonesia
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] animate-fade-up anim-delay-75">
                  Wujudkan Mobil Impian dengan{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-sky-300 to-brand-200 animate-gradient">
                    Kualitas Teruji
                  </span>{' '}
                  & Transparansi Penuh.
                </h1>

                <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl font-normal animate-fade-up anim-delay-150">
                  Puluhan pilihan unit siap pakai dari Toyota, Honda, Mitsubishi, Hyundai, Suzuki, dan Daihatsu dengan sertifikat inspeksi 175 titik, bebas bekas tabrak & banjir, garansi mesin 1 tahun, serta kemudahan proses kredit DP terjangkau.
                </p>

                {/* Quick Search Widget */}
                <div className="pt-2 animate-fade-up anim-delay-225">
                  <div className="bg-white/10 backdrop-blur-md p-3 sm:p-4 rounded-2xl border border-white/20 shadow-2xl max-w-xl">
                    <form action="/katalog" method="GET" className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          name="search"
                          placeholder="Cari Avanza, Innova, HR-V, Ioniq..."
                          className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder-slate-400 font-medium text-sm focus:outline-hidden focus:ring-2 focus:ring-brand-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="shine-effect flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 font-bold text-sm text-white shadow-lg shadow-brand-600/30 transition-all hover:scale-[1.02]"
                      >
                        Cari Mobil
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                    <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-white/10 text-xs text-slate-300">
                      <span className="text-slate-400">Paling Dicari:</span>
                      <Link href="/katalog?search=Innova" className="hover:text-white underline decoration-dotted">Innova Zenix</Link>
                      <span>•</span>
                      <Link href="/katalog?search=HR-V" className="hover:text-white underline decoration-dotted">Honda HR-V</Link>
                      <span>•</span>
                      <Link href="/katalog?search=Pajero" className="hover:text-white underline decoration-dotted">Pajero Sport</Link>
                      <span>•</span>
                      <Link href="/katalog?bahanBakar=Listrik" className="hover:text-white underline decoration-dotted">Mobil EV</Link>
                    </div>
                  </div>
                </div>

                {/* Trust Metrics */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/80 max-w-lg animate-fade-up anim-delay-300">
                  <div>
                    <span className="block text-2xl font-black text-white">1.500+</span>
                    <span className="text-xs text-slate-400">Unit Terjual</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-black text-white">100%</span>
                    <span className="text-xs text-slate-400">Lolos Uji Inspeksi</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-black text-white">4.9 ★</span>
                    <span className="text-xs text-slate-400">Kepuasan Pelanggan</span>
                  </div>
                </div>
              </div>

              {/* Visual Right */}
              <div className="lg:col-span-5 relative animate-fade-up anim-delay-300">
                <div className="absolute -inset-4 bg-gradient-to-tr from-brand-500/30 via-sky-400/10 to-transparent rounded-[2rem] blur-2xl pointer-events-none" />
                <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-slate-800 h-[360px] sm:h-[440px] group">
                  <Image
                    src={heroCar.fotoUtama}
                    alt={heroCar.nama}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                  {/* Floating card */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-white/95 backdrop-blur-md text-slate-900 border border-white/40 shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                        Unit Favorit Pekan Ini
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {heroCar.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm sm:text-base mt-1 text-slate-900">
                      {heroCar.nama}
                    </h3>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-[11px] text-slate-500 block">Harga OTR</span>
                        <span className="text-base font-black text-brand-700">{formatRupiah(heroCar.harga)}</span>
                      </div>
                      <Link
                        href={`/mobil/${heroCar.id}`}
                        className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-all duration-300 hover:-translate-y-0.5"
                      >
                        Lihat Unit
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= MEREK LOGOS SECTION ================= */}
        <section className="bg-white border-b border-slate-200 py-8 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 animate-fade-up">
              Pilihan Merek Otomotif Ternama di Showroom Kami
            </p>
            <div className="relative">
              <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
              <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
              <div className="animate-marquee gap-4">
                {[...brands, ...brands].map((brand, index) => (
                  <Link
                    key={`${brand}-${index}`}
                    href={`/merek/${brand.toLowerCase()}`}
                    className="group shrink-0 min-w-[150px] p-4 text-center rounded-2xl border border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50/60 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                  >
                    <span className="text-sm font-black text-slate-800 group-hover:text-brand-700 transition-colors">
                      {brand}
                    </span>
                    <span className="block text-[10px] text-slate-400 mt-0.5">
                      {allCars.filter((car) => car.merek === brand).length} unit tersedia
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= MOBIL UNGGULAN SECTION ================= */}
        <section className="py-16 sm:py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 animate-fade-up">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-wider text-brand-600 bg-brand-50 px-3 py-1 rounded-md">
                  Pilihan Rekomendasi
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                  Mobil Unggulan & Siap Jalan
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  Koleksi unit dengan kondisi fisik dan mesin terbaik yang telah lolos inspeksi total.
                </p>
              </div>

              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-800 bg-white border border-slate-200 px-4 py-2.5 rounded-xl shadow-sm hover:shadow-sm transition"
              >
                Lihat Seluruh Katalog ({allCars.length} Unit)
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Grid Mobil Unggulan */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {featuredCars.map((car, index) => (
                <CarCard key={car.id} car={car} index={index} />
              ))}
            </div>
          </div>
        </section>

        {/* ================= MOBIL TERLARIS SECTION ================= */}
        <section className="py-14 sm:py-16 bg-white border-y border-slate-200 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 animate-fade-up">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-wider text-amber-600 bg-amber-50 px-3 py-1 rounded-md">
                  Paling Diminati
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                  Mobil Terlaris Bulan Ini
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  Unit favorit pelanggan dengan perputaran cepat dan stok terbatas.
                </p>
              </div>
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 text-sm font-bold text-amber-700 hover:text-amber-800 bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-xl shadow-sm hover:shadow transition-all duration-300 hover:-translate-y-0.5"
              >
                Lihat Semua Terlaris
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestSellerCars.map((car, index) => (
                <CarCard key={car.id} car={car} index={index} />
              ))}
            </div>
          </div>
        </section>

        {/* ================= PROMO SECTION ================= */}
        <section id="promo" className="py-16 bg-white border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 animate-fade-up">
              <span className="text-xs uppercase font-extrabold tracking-wider text-rose-600 bg-rose-50 px-3 py-1 rounded-md">
                Penawaran Spesial
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                Program Promo & Diskon Pembelian
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Nikmati keuntungan ekstra berupa potongan harga, bunga ringan, hingga gratis proteksi asuransi.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {promos.map((promo, index) => (
                <div
                  key={promo.id}
                  className="card-lift shine-effect animate-fade-up rounded-2xl border border-slate-200 overflow-hidden flex flex-col bg-white group"
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <div className="h-44 overflow-hidden relative bg-slate-100">
                    <Image
                      src={promo.bannerImg}
                      alt={promo.judul}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded shadow-lg">
                      KODE: {promo.kode}
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                        Berlaku: {promo.periodeBerlaku}
                      </span>
                      <h3 className="font-bold text-slate-900 text-lg leading-snug">
                        {promo.judul}
                      </h3>
                      <p className="text-slate-600 text-xs mt-2 leading-relaxed">
                        {promo.deskripsi}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                        Tersedia untuk Semua Unit
                      </span>
                      <Link
                        href="/katalog"
                        className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1 group/link"
                      >
                        Gunakan Promo
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= SIMULASI KREDIT LIVE ================= */}
        <section className="py-16 sm:py-20 bg-slate-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs uppercase font-extrabold tracking-wider text-brand-400 bg-brand-900/50 border border-brand-500/30 px-3 py-1 rounded-md">
                Kalkulator Pembiayaan
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-2">
                Simulasi Cicilan & Uang Muka
              </h2>
              <p className="text-slate-400 text-sm mt-1">
                Hitung estimasi angsuran bulanan sesuai budget Anda secara transparan tanpa biaya tersembunyi.
              </p>
            </div>

            <CreditCalculator defaultPrice={388000000} carName="Honda HR-V 1.5 SE" />
          </div>
        </section>

        {/* ================= TESTIMONI PELANGGAN ================= */}
        <section className="py-16 sm:py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 animate-fade-up">
              <span className="text-xs uppercase font-extrabold tracking-wider text-amber-600 bg-amber-50 px-3 py-1 rounded-md">
                Cerita Nyata
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                Apa Kata Pelanggan Kami?
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Pengalaman nyata membeli mobil dengan aman, transparan, dan pelayanan istimewa.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  nama: 'dr. Amanda Putri Sari',
                  kota: 'Tangerang Selatan',
                  mobil: 'Honda HR-V 1.5 SE CVT',
                  foto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
                  review: 'Pelayanan sangat profesional! Mobil diantar tepat waktu, hasil polesan kinclong seperti baru keluar pabrik. Lembar laporan inspeksi 175 titiknya sangat detail dan menenangkan hati.',
                },
                {
                  nama: 'Ir. Hendra Gunawan',
                  kota: 'Jakarta Pusat',
                  mobil: 'Hyundai Ioniq 5 Long Range',
                  foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
                  review: 'Membeli mobil listrik pertama kali dibantu tuntas dari edukasi fitur sampai dibantu koordinasi pasang charger wallbox di rumah. Transaksi transparan tanpa biaya gaib.',
                },
                {
                  nama: 'Bambang Trihatmodjo',
                  kota: 'Jakarta Selatan',
                  mobil: 'Innova Zenix Modellista',
                  foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
                  review: 'Proses leasing BCA Finance dibantu super cepat cuma butuh waktu 2 hari langsung approval PO. Sales sangat responsif diajak diskusi kapan saja.',
                },
              ].map((testi, idx) => (
                <div
                  key={idx}
                  className="card-lift animate-fade-up bg-white p-6 rounded-2xl border border-slate-200/80 shadow flex flex-col justify-between"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div>
                    <div className="flex items-center gap-1 text-amber-400 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed italic">
                      "{testi.review}"
                    </p>
                  </div>

                  <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-100">
                    <img
                      src={testi.foto}
                      alt={testi.nama}
                      className="w-11 h-11 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{testi.nama}</h4>
                      <p className="text-xs text-slate-500">
                        Pembeli {testi.mobil} • {testi.kota}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= CTA CONSULTATION SECTION ================= */}
        <section className="relative bg-gradient-to-r from-brand-700 via-brand-800 to-brand-900 text-white py-16 overflow-hidden animate-gradient">
          <div className="absolute -top-20 right-10 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none animate-float-slow" />
          <div className="absolute -bottom-24 left-10 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none animate-float" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10 animate-fade-up">
            <h2 className="text-3xl sm:text-4xl font-black">
              Ingin Konsultasi Atau Tukar Tambah Mobil Lama?
            </h2>
            <p className="text-brand-100 text-base max-w-2xl mx-auto leading-relaxed">
              Tim konsultan otomotif kami siap melayani pertanyaan spesifikasi, simulasi DP terjangkau, maupun taksiran harga mobil lama Anda selama 24 jam.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <a
                href="https://wa.me/62895333244036?text=Halo%20Sales,%20saya%20ingin%20tanya%20unit%20mobil%20atau%20tukar%20tambah"
                target="_blank"
                rel="noopener noreferrer"
                className="shine-effect inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all duration-300 shadow-lg shadow-emerald-500/20 hover:-translate-y-1"
              >
                <Phone className="w-5 h-5" />
                Chat WhatsApp Sales Sekarang
              </a>
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all duration-300 hover:-translate-y-1"
              >
                Jelajahi Semua Mobil
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

