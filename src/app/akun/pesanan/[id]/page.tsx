'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Order, OrderDocuments } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';
import {
  ArrowLeft,
  CarFront,
  CheckCircle2,
  Clock,
  FileText,
  Printer,
  Upload,
  XCircle,
  User,
  CreditCard,
  Phone,
  ShieldCheck,
} from 'lucide-react';

const DOCUMENTS: Array<{ key: keyof OrderDocuments; label: string; hint: string }> = [
  { key: 'ktp', label: 'KTP Pemohon', hint: 'Foto KTP asli yang masih berlaku' },
  { key: 'fotoRumah', label: 'Foto Rumah & Alamat', hint: 'Foto rumah tampak depan / bukti domisili' },
  { key: 'tagihanListrik', label: 'Tagihan Listrik', hint: 'Rekening listrik 3 bulan terakhir' },
  { key: 'slipGaji', label: 'Slip Gaji / Rekening', hint: 'Slip gaji atau mutasi rekening 3 bulan' },
];

const statusBadge = (status: Order['status']) => {
  if (status === 'Selesai') return 'bg-emerald-100 text-emerald-800';
  if (status === 'Diproses') return 'bg-blue-100 text-blue-800';
  if (status === 'Dibatalkan') return 'bg-rose-100 text-rose-800';
  return 'bg-amber-100 text-amber-800';
};

export default function CustomerOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState('');
  const [message, setMessage] = useState('');

  const fetchOrder = async () => {
    try {
      const res = await fetch('/api/akun/orders', { cache: 'no-store' });
      const json = await res.json();
      if (!json.success) {
        router.replace(`/login?next=/akun/pesanan/${orderId}`);
        return;
      }
      const found = (json.data as Order[]).find(
        (item) => item.id === orderId || item.nomorPesanan === orderId
      );
      setOrder(found || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) fetchOrder();
  }, [orderId]);

  const handleUpload = async (documentType: keyof OrderDocuments, file: File | null) => {
    if (!file || !order) return;
    try {
      setUploading(documentType);
      setMessage('');
      const formData = new FormData();
      formData.append('documentType', documentType);
      formData.append('file', file);
      const res = await fetch(`/api/akun/orders/${order.id}/documents`, {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (json.success) {
        setOrder(json.data);
        setMessage(`Dokumen ${documentType} berhasil diunggah.`);
      } else {
        setMessage(json.error || 'Gagal mengunggah dokumen.');
      }
    } catch (err: any) {
      setMessage('Terjadi kesalahan: ' + err.message);
    } finally {
      setUploading('');
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="flex-1 py-24 text-center">
          <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Memuat detail pesanan...</p>
        </main>
        <Footer />
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <main className="flex-1 py-24 text-center px-4">
          <XCircle className="w-12 h-12 text-rose-400 mx-auto mb-3" />
          <h1 className="text-xl font-black text-slate-900">Pesanan tidak ditemukan</h1>
          <p className="text-sm text-slate-500 mt-1">Pastikan pesanan milik akun Anda.</p>
          <Link href="/akun" className="mt-5 inline-flex px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold">
            Kembali ke Dashboard
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const steps = ['Menunggu Konfirmasi', 'Diproses', 'Selesai'];
  const currentStep = order.status === 'Dibatalkan' ? -1 : steps.indexOf(order.status);
  const uploadedCount = DOCUMENTS.filter((doc) => order.dokumen?.[doc.key]).length;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-slate-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link href="/akun" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700">
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Dashboard
          </Link>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] font-bold text-slate-400">{order.nomorPesanan}</span>
                <h1 className="text-xl font-black text-slate-900 mt-0.5">Detail Pesanan & Dokumen</h1>
                <span className={`inline-block mt-2 px-2.5 py-1 rounded-lg text-[10px] font-bold ${statusBadge(order.status)}`}>
                  {order.status}
                </span>
              </div>
              <Link
                href={`/pesanan/${order.nomorPesanan}`}
                target="_blank"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                <Printer className="w-4 h-4" />
                Cetak SPK
              </Link>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="relative w-32 h-24 rounded-2xl overflow-hidden bg-slate-200 shrink-0">
                    <Image src={order.mobilFoto} alt={order.mobilNama} fill sizes="128px" className="object-cover" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{order.mobilMerek} • {order.mobilTahun}</span>
                    <h2 className="font-bold text-slate-900">{order.mobilNama}</h2>
                    <span className="text-lg font-black text-brand-700">{formatRupiah(order.mobilHarga)}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <CarFront className="w-4 h-4 text-brand-600" />
                    Progres Pesanan
                  </div>
                  {order.status === 'Dibatalkan' ? (
                    <p className="text-rose-600 font-semibold flex items-center gap-1.5">
                      <XCircle className="w-4 h-4" />
                      Pesanan dibatalkan.
                    </p>
                  ) : (
                    <div className="flex items-center pt-2">
                      {steps.map((step, index) => (
                        <React.Fragment key={step}>
                          <div className="flex flex-col items-center gap-1.5 shrink-0">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black ${
                              index <= currentStep ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'
                            }`}>
                              {index < currentStep ? <CheckCircle2 className="w-4 h-4" /> : index + 1}
                            </div>
                            <span className={`text-[9px] font-bold text-center ${index <= currentStep ? 'text-emerald-700' : 'text-slate-400'}`}>
                              {step}
                            </span>
                          </div>
                          {index < steps.length - 1 && (
                            <div className={`h-1 flex-1 mx-1 rounded ${index < currentStep ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Metode Pembayaran</span>
                    <span className="font-bold text-slate-800">{order.metodePembayaran}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Tanggal Pesanan</span>
                    <span className="font-bold text-slate-800">
                      {new Date(order.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  {order.pilihanLeasing && (
                    <>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Leasing</span>
                        <span className="font-bold text-slate-800">{order.pilihanLeasing}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">DP / Tenor</span>
                        <span className="font-bold text-slate-800">
                          {formatRupiah(order.uangMuka || 0)} • {order.tenorBulan} bulan
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {order.catatanAdmin && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs">
                    <span className="font-bold text-amber-800 block mb-1">Update dari Tim Sales</span>
                    <p className="text-amber-900">{order.catatanAdmin}</p>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <User className="w-4 h-4 text-brand-600" />
                      Data Pemesan
                    </h3>
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Nama</span>
                      <span className="font-bold text-slate-900 text-right">{order.customer.nama}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">WhatsApp</span>
                      <a
                        href={`https://wa.me/${order.customer.noHp.replace(/^0/, '62')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-emerald-700 inline-flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3" />
                        {order.customer.noHp}
                      </a>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Email</span>
                      <span className="font-semibold text-slate-800 text-right break-all">{order.customer.email}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Kota</span>
                      <span className="font-semibold text-slate-800">{order.customer.kota}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Sales Pendamping</span>
                      <span className="font-bold text-emerald-700 text-right">
                        {order.salesHandler?.replace(/\(.*?\)/g, '').trim() || 'Tim Sales Showroom'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <FileText className="w-4 h-4 text-brand-600" />
                      Dokumen Persyaratan
                    </h3>
                    <span className="text-[10px] font-bold text-slate-500">{uploadedCount}/4 lengkap</span>
                  </div>
                  <div className="space-y-3">
                    {DOCUMENTS.map((doc) => {
                      const value = order.dokumen?.[doc.key];
                      const isUrl = value && (value.startsWith('/uploads/') || value.startsWith('http'));
                      return (
                        <div key={doc.key} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-bold text-slate-800 block">{doc.label}</span>
                              <span className="text-[9px] text-slate-400 block">{doc.hint}</span>
                            </div>
                            {value ? (
                              isUrl ? (
                                <a
                                  href={value}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2 py-1 rounded bg-emerald-100 text-emerald-700 text-[9px] font-bold"
                                >
                                  Lihat
                                </a>
                              ) : (
                                <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-700 text-[9px] font-bold">
                                  Terunggah
                                </span>
                              )
                            ) : (
                              <span className="px-2 py-1 rounded bg-amber-100 text-amber-700 text-[9px] font-bold">
                                Belum ada
                              </span>
                            )}
                          </div>
                          <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-slate-300 text-[10px] font-bold text-slate-500 cursor-pointer hover:bg-white hover:border-brand-400">
                            <Upload className="w-3 h-3" />
                            {uploading === doc.key ? 'Mengunggah...' : 'Pilih file (maks 5 MB)'}
                            <input
                              type="file"
                              accept="image/*,application/pdf"
                              className="hidden"
                              onChange={(e) => handleUpload(doc.key, e.target.files?.[0] || null)}
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>
                  {message && (
                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[10px] font-semibold text-slate-600">
                      {message}
                    </div>
                  )}
                  <p className="text-[9px] text-slate-400 mt-2 flex items-center gap-1">
                    <CreditCard className="w-3 h-3" />
                    Dokumen disimpan lokal dan digunakan untuk verifikasi leasing.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}