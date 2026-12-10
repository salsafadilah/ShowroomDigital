'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Order } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';
import {
  CheckCircle2,
  Clock,
  Printer,
  Phone,
  FileText,
  User,
  CarFront,
  X,
  Eye,
  Building,
  FileCheck,
} from 'lucide-react';

export default function OrderConfirmationPage() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  useEffect(() => {
    async function fetchOrder() {
      try {
        setLoading(true);
        const res = await fetch(`/api/orders/${orderId}`);
        const json = await res.json();
        if (json.success && json.data) {
          setOrder(json.data);
        }
      } catch (err) {
        console.error('Failed to fetch order', err);
      } finally {
        setLoading(false);
      }
    }
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-slate-500 font-medium">Memuat data konfirmasi pesanan...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-2xl font-bold text-slate-900">Pesanan Tidak Ditemukan</h2>
          <p className="text-slate-500 text-sm mt-2">
            Nomor pesanan &quot;{orderId}&quot; tidak terdaftar di sistem kami.
          </p>
          <Link
            href="/"
            className="mt-6 px-6 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm"
          >
            Kembali ke Beranda
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  const whatsappMessage = `Halo Sales AutoShowroom, saya ingin konfirmasi pesanan saya dengan Nomor Pesanan: ${order.nomorPesanan} atas nama ${order.customer.nama} untuk unit ${order.mobilNama}. Mohon info proses selanjutnya.`;
  const whatsappUrl = `https://wa.me/628953332
  44036?text=${encodeURIComponent(whatsappMessage)}`;

  // ================= KOMPONEN STRUKTURAL BUKTI PEMESANAN (PRINT & PREVIEW) =================
  const renderBuktiPemesanan = (isModal: boolean = false) => (
    <div className={`bg-white text-slate-900 ${isModal ? 'p-2 sm:p-6' : 'p-4 sm:p-8'} font-sans text-xs leading-normal`}>
      {/* Kop Surat Showroom Resmi */}
      <div className="border-b-2 border-slate-900 pb-4 mb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-xl font-black text-slate-900 tracking-tight uppercase">
                AUTOSHOWROOM INDONESIA
              </span>
            </div>
            <p className="text-[11px] text-slate-600 font-semibold mt-0.5">
              Dealer Resmi & Showroom Mobil Terpercaya Bergaransi
            </p>
            <p className="text-[10px] text-slate-500 mt-1">
              Jl. Otomotif Raya No. 88, Cilandak, Jakarta Selatan 12430 • Telp: (021) 7890-1234 • WhatsApp: 0895-3332-44036
            </p>
          </div>
          <div className="text-right shrink-0 border-l-2 border-slate-200 pl-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              DOKUMEN TRANSAKSI
            </span>
            <span className="text-xs sm:text-sm font-black text-slate-900 block mt-0.5">
              SPK ELEKTRONIK
            </span>
            <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block mt-1">
              Status: {order.status}
            </span>
          </div>
        </div>
      </div>

      {/* Judul Dokumen & Metadata */}
      <div className="text-center my-4 py-2 border-y border-slate-200 bg-slate-50">
        <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-wider uppercase">
          SURAT BUKTI PEMESANAN KENDARAAN (SPK)
        </h2>
        <p className="text-[11px] text-slate-600 mt-0.5">
          Nomor Pesanan: <strong className="font-mono text-slate-900">{order.nomorPesanan}</strong> &nbsp;|&nbsp; 
          Waktu: <strong>{new Date(order.tanggal).toLocaleDateString('id-ID', { dateStyle: 'full' })}</strong>
        </p>
      </div>

      {/* 1. DATA LENGKAP PEMESAN (CUSTOMER) */}
      <div className="mb-4">
        <div className="bg-slate-800 text-white font-bold uppercase text-[10px] tracking-wider px-3 py-1.5 rounded-t">
          1. INFORMASI DATA DIRI PEMESAN (CUSTOMER)
        </div>
        <table className="w-full text-left text-[11px] border-x border-b border-slate-300">
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="w-1/3 sm:w-1/4 py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Nama Lengkap</td>
              <td className="py-1.5 px-3 font-bold text-slate-900">{order.customer.nama}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Nomor Induk Kependudukan (NIK)</td>
              <td className="py-1.5 px-3 font-mono font-bold text-slate-900">{order.customer.nik || '-'}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Nomor WhatsApp / HP</td>
              <td className="py-1.5 px-3 font-bold text-slate-900">{order.customer.noHp}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Alamat Email</td>
              <td className="py-1.5 px-3 text-slate-800">{order.customer.email}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Kota / Domisili</td>
              <td className="py-1.5 px-3 font-medium text-slate-900">{order.customer.kota}</td>
            </tr>
            <tr>
              <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Alamat Lengkap Tempat Tinggal</td>
              <td className="py-1.5 px-3 text-slate-800">{order.customer.alamat || '-'}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 2. UNIT KENDARAAN */}
      <div className="mb-4">
        <div className="bg-slate-800 text-white font-bold uppercase text-[10px] tracking-wider px-3 py-1.5 rounded-t">
          2. DATA UNIT KENDARAAN YANG DIPESAN
        </div>
        <table className="w-full text-left text-[11px] border-x border-b border-slate-300">
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="w-1/3 sm:w-1/4 py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Nama Unit Kendaraan</td>
              <td className="py-1.5 px-3 font-black text-slate-900 text-xs sm:text-sm">{order.mobilNama}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Merek & Tahun Pembuatan</td>
              <td className="py-1.5 px-3 font-semibold text-slate-800">{order.mobilMerek} • Tahun {order.mobilTahun}</td>
            </tr>
            <tr>
              <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Total Harga OTR (On The Road)</td>
              <td className="py-1.5 px-3 font-black text-slate-900 text-xs sm:text-sm">{formatRupiah(order.mobilHarga)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 3. SKEMA PEMBAYARAN */}
      <div className="mb-4">
        <div className="bg-slate-800 text-white font-bold uppercase text-[10px] tracking-wider px-3 py-1.5 rounded-t">
          3. METODE & RINCIAN SKEMA PEMBAYARAN
        </div>
        <table className="w-full text-left text-[11px] border-x border-b border-slate-300">
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="w-1/3 sm:w-1/4 py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Metode Pembayaran</td>
              <td className="py-1.5 px-3 font-black text-slate-900">{order.metodePembayaran}</td>
            </tr>
            {order.metodePembayaran === 'Kredit / Leasing' ? (
              <>
                <tr className="border-b border-slate-200">
                  <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Mitra Lembaga Pembiayaan</td>
                  <td className="py-1.5 px-3 font-bold text-slate-900">{order.pilihanLeasing || 'Mitra Leasing Showroom'}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Uang Muka / DP ({order.persentaseDp || 20}%)</td>
                  <td className="py-1.5 px-3 font-bold text-slate-900">{formatRupiah(order.uangMuka || 0)}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Suku Bunga Persentase</td>
                  <td className="py-1.5 px-3 font-semibold text-slate-900">{order.persentaseBunga || 5.5}% / tahun</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Tenor Pembiayaan</td>
                  <td className="py-1.5 px-3 font-bold text-slate-900">{order.tenorBulan} Bulan ({((order.tenorBulan || 12) / 12)} Tahun)</td>
                </tr>
                {order.totalBunga && (
                  <tr className="border-b border-slate-200">
                    <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Total Bunga Pembiayaan</td>
                    <td className="py-1.5 px-3 text-slate-800">+{formatRupiah(order.totalBunga)}</td>
                  </tr>
                )}
                <tr>
                  <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Estimasi Angsuran / Bulan</td>
                  <td className="py-1.5 px-3 font-black text-slate-900 text-xs sm:text-sm">{formatRupiah(order.angsuranPerBulan || 0)} / bulan</td>
                </tr>
              </>
            ) : (
              <tr>
                <td className="py-1.5 px-3 font-semibold text-slate-600 bg-slate-50/70">Ketentuan Pelunasan</td>
                <td className="py-1.5 px-3 text-slate-800">
                  Pelunasan 100% senilai <strong>{formatRupiah(order.mobilHarga)}</strong> dilakukan melalui transfer ke rekening bank resmi dealer atau kasir showroom sebelum serah terima unit kendaraan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 4. DOKUMEN PERSYARATAN */}
      <div className="mb-4">
        <div className="bg-slate-800 text-white font-bold uppercase text-[10px] tracking-wider px-3 py-1.5 rounded-t">
          4. DOKUMEN PERSYARATAN YANG DIUNGGAH
        </div>
        <div className="grid grid-cols-2 border-x border-b border-slate-300 text-[11px]">
          <div className="p-2 border-r border-b border-slate-200 flex justify-between gap-2">
            <span className="text-slate-600">1. Foto KTP Pemohon:</span>
            <span className="font-bold text-slate-900 truncate">{order.dokumen?.ktp || 'Terlampir'}</span>
          </div>
          <div className="p-2 border-b border-slate-200 flex justify-between gap-2">
            <span className="text-slate-600">2. Foto Rumah / Alamat:</span>
            <span className="font-bold text-slate-900 truncate">{order.dokumen?.fotoRumah || 'Terlampir'}</span>
          </div>
          <div className="p-2 border-r border-slate-200 sm:border-b-0 flex justify-between gap-2">
            <span className="text-slate-600">3. Rekening Listrik / PBB:</span>
            <span className="font-bold text-slate-900 truncate">{order.dokumen?.tagihanListrik || 'Terlampir'}</span>
          </div>
          <div className="p-2 flex justify-between gap-2">
            <span className="text-slate-600">4. Slip Gaji / Rekening:</span>
            <span className="font-bold text-slate-900 truncate">
              {order.dokumen?.slipGaji || (order.metodePembayaran === 'Kredit / Leasing' ? 'Terlampir' : 'Tidak Diperlukan (Cash)')}
            </span>
          </div>
        </div>
      </div>

      {/* 5. CATATAN PEMESAN (Jika ada) */}
      {order.catatan && (
        <div className="mb-4">
          <div className="bg-slate-800 text-white font-bold uppercase text-[10px] tracking-wider px-3 py-1.5 rounded-t">
            5. CATATAN KHUSUS DARI PEMESAN
          </div>
          <div className="p-2.5 border-x border-b border-slate-300 text-[11px] italic text-slate-800 bg-slate-50/50">
            &quot;{order.catatan}&quot;
          </div>
        </div>
      )}

      {/* Catatan Legalitas Ringkas */}
      <div className="text-[10px] text-slate-500 mb-6 space-y-0.5">
        <p>• Surat Bukti Pemesanan Kendaraan (SPK) ini digenerate resmi secara sistem elektronik oleh AutoShowroom Indonesia.</p>
        <p>• Unit kendaraan telah berstatus dipesan/booking sementara untuk proses verifikasi data dan pengecekan berkas (maks. 3 hari kerja).</p>
      </div>

      {/* Tanda Tangan Pengesahan */}
      <div className="grid grid-cols-2 gap-8 pt-4 border-t border-slate-300 text-[11px]">
        <div className="text-center">
          <span className="block text-slate-500 mb-14">Pihak Pemesan (Customer),</span>
          <span className="font-bold underline text-slate-900 block">{order.customer.nama}</span>
          <span className="text-[10px] text-slate-500">NIK: {order.customer.nik || '-'}</span>
        </div>
        <div className="text-center">
          <span className="block text-slate-500 mb-14">
            Jakarta, {new Date(order.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br />
            Konsultan Sales AutoShowroom,
          </span>
          <span className="font-bold underline text-slate-900 block">{order.salesHandler || 'Tim Sales AutoShowroom'}</span>
          <span className="text-[10px] text-slate-500">Divisi Penjualan Showroom</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Navbar />

      {/* ================= TAMPILAN KHUSUS CETAK BUKTI (HANYA MUNCUL DI PRINT) ================= */}
      <div className="hidden print:block print:w-full print:p-0">
        {renderBuktiPemesanan(false)}
      </div>

      {/* ================= TAMPILAN WEB HALAMAN PESANAN (DISEMBUNYIKAN SAAT CETAK) ================= */}
      <main className="flex-1 bg-slate-50 py-12 print:hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Success Banner */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 sm:p-10 mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                    Pemesanan Berhasil Dikirim
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">
                    Surat Pemesanan Kendaraan (SPK)
                  </h1>
                </div>
              </div>

              {/* Status Badge */}
              <div className="sm:text-right">
                <span className="text-[11px] text-slate-400 block mb-1">Status Pesanan:</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
                    order.status === 'Selesai'
                      ? 'bg-emerald-100 text-emerald-700'
                      : order.status === 'Diproses'
                      ? 'bg-brand-100 text-brand-700'
                      : order.status === 'Dibatalkan'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  {order.status}
                </span>
              </div>
            </div>

            {/* Nomor Pesanan Highlight Card */}
            <div className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-950 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
              <div>
                <span className="text-xs text-brand-400 font-semibold uppercase tracking-widest block">
                  Nomor Pesanan Anda
                </span>
                <span className="text-3xl sm:text-4xl font-mono font-black tracking-wider text-white mt-1 block">
                  {order.nomorPesanan}
                </span>
                <span className="text-xs text-slate-400 mt-1 block">
                  Tanggal Pemesanan: {new Date(order.tanggal).toLocaleDateString('id-ID', { dateStyle: 'full' })}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  Pratinjau Bukti (SPK)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-md shadow-brand-600/30 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Cetak Bukti
                </button>
              </div>
            </div>

            {/* Grid Detail Pesanan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 pt-8 border-t border-slate-100 text-xs">
              {/* Kolom Kiri: Detail Mobil */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                  <CarFront className="w-4 h-4 text-brand-600" />
                  Unit Kendaraan Dipesan
                </h3>

                <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 p-4 space-y-3">
                  <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-200">
                    <img
                      src={order.mobilFoto}
                      alt={order.mobilNama}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{order.mobilNama}</h4>
                    <span className="text-slate-500 text-[11px]">
                      Tahun {order.mobilTahun} • {order.mobilMerek}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-sm">
                    <span className="text-slate-600">Total Harga OTR:</span>
                    <span className="text-brand-700">{formatRupiah(order.mobilHarga)}</span>
                  </div>
                </div>
              </div>

              {/* Kolom Kanan: Detail Pembeli & Pembayaran */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-600" />
                  Data Pembeli & Pembayaran
                </h3>

                <div className="rounded-2xl border border-slate-200 p-5 space-y-3 bg-white">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Nama Pemesan:</span>
                    <span className="font-bold text-slate-900">{order.customer.nama}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">NIK KTP:</span>
                    <span className="font-mono font-bold text-slate-900">{order.customer.nik || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">No. WhatsApp / HP:</span>
                    <span className="font-bold text-slate-900">{order.customer.noHp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Email:</span>
                    <span className="font-semibold text-slate-800">{order.customer.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Kota / Domisili:</span>
                    <span className="font-semibold text-slate-800">{order.customer.kota}</span>
                  </div>
                  {order.customer.alamat && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Alamat:</span>
                      <span className="font-semibold text-slate-800 text-right max-w-[220px]">
                        {order.customer.alamat}
                      </span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-100 flex justify-between">
                    <span className="text-slate-500">Metode Bayar:</span>
                    <span className="font-bold text-slate-900">{order.metodePembayaran}</span>
                  </div>

                  {order.metodePembayaran === 'Kredit / Leasing' && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Leasing Pilihan:</span>
                        <span className="font-bold text-slate-900">{order.pilihanLeasing}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Uang Muka (DP {order.persentaseDp || 20}%):</span>
                        <span className="font-bold text-slate-900">
                          {formatRupiah(order.uangMuka || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Suku Bunga:</span>
                        <span className="font-bold text-emerald-700">
                          {order.persentaseBunga || 5.5}% / tahun
                        </span>
                      </div>
                      {order.totalBunga && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Total Bunga ({order.tenorBulan} bln):</span>
                          <span className="font-semibold text-slate-700">
                            +{formatRupiah(order.totalBunga)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-500">Tenor Pembiayaan:</span>
                        <span className="font-bold text-slate-900">{order.tenorBulan} Bulan</span>
                      </div>
                      {order.angsuranPerBulan && (
                        <div className="flex justify-between text-brand-700 font-bold pt-2 border-t border-slate-100">
                          <span>Est. Cicilan Bulanan:</span>
                          <span className="text-sm font-black">{formatRupiah(order.angsuranPerBulan)} / bln</span>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* 4 Dokumen Syarat Checklist */}
                <div className="rounded-2xl border border-slate-200 p-4.5 bg-slate-50 space-y-2">
                  <span className="font-bold text-slate-900 block text-xs uppercase tracking-wider">
                    Kelengkapan Dokumen Syarat:
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 p-2 bg-white rounded-lg border border-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate">KTP: {order.dokumen?.ktp || 'Terlampir'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 p-2 bg-white rounded-lg border border-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate">Foto Rumah: {order.dokumen?.fotoRumah || 'Terlampir'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 p-2 bg-white rounded-lg border border-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate">Tagihan Listrik: {order.dokumen?.tagihanListrik || 'Terlampir'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 p-2 bg-white rounded-lg border border-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate">Slip Gaji: {order.dokumen?.slipGaji || 'Terlampir'}</span>
                    </div>
                  </div>
                </div>

                {/* Catatan Pembeli */}
                {order.catatan && (
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs">
                    <span className="font-bold text-amber-900 block text-[10px] uppercase">
                      Catatan Tambahan Anda:
                    </span>
                    <p className="text-amber-800 mt-0.5 italic">&quot;{order.catatan}&quot;</p>
                  </div>
                )}
              </div>
            </div>

            {/* Langkah Selanjutnya Guidance */}
            <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 text-sm">
                Langkah Selanjutnya Setelah Pemesanan:
              </h4>
              <ol className="list-decimal list-inside text-xs text-slate-600 space-y-2 leading-relaxed">
                <li>
                  Konsultan Sales kami akan menghubungi Anda via WhatsApp di nomor{' '}
                  <strong className="text-slate-900">{order.customer.noHp}</strong> untuk konfirmasi data dalam waktu maksimal 1x24 jam.
                </li>
                <li>
                  Untuk skema kredit, tim analis leasing akan melakukan janji temu survei ringan atau pengecekan berkas secara online.
                </li>
                <li>
                  Unit mobil akan diamankan (status booking) sehingga tidak dapat dibeli oleh customer lain selama masa verifikasi.
                </li>
              </ol>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link
                href="/katalog"
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                ← Kembali ke Katalog Mobil
              </Link>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold bg-slate-900 hover:bg-slate-800 text-white text-xs transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Cetak Bukti Pemesanan
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 text-xs transition"
                >
                  <Phone className="w-4 h-4" />
                  Hubungi Sales via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ================= MODAL PRATINJAU BUKTI PEMESANAN (ON SCREEN) ================= */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 print:hidden">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Pratinjau Surat Pemesanan Kendaraan (SPK)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100">
              <div className="bg-white shadow-md rounded-2xl overflow-hidden border border-slate-200">
                {renderBuktiPemesanan(true)}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 flex items-center justify-between bg-white text-xs">
              <span className="text-slate-500">
                Format bukti ini siap dicetak atau disimpan sebagai PDF.
              </span>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
