'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Car, Order, TestDrive, WishlistItem } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';
import {
  UserCircle2,
  ShoppingBag,
  Heart,
  CalendarCheck,
  CarFront,
  FileText,
  Printer,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
  Trash2,
  RefreshCw,
  Send,
  ClipboardList,
  LogOut,
} from 'lucide-react';

type Tab = 'ringkasan' | 'pesanan' | 'wishlist' | 'test-drive';

interface Account {
  id: string;
  nama: string;
  email: string;
  noWhatsapp: string;
  lokasi: string;
}

interface WishlistEntry extends WishlistItem {
  car: Car;
}

const TABS: Array<{ key: Tab; label: string }> = [
  { key: 'ringkasan', label: 'Ringkasan' },
  { key: 'pesanan', label: 'Pesanan Saya' },
  { key: 'wishlist', label: 'Wishlist' },
  { key: 'test-drive', label: 'Test Drive' },
];

const statusBadge = (status: Order['status']) => {
  if (status === 'Selesai') return 'bg-emerald-100 text-emerald-800';
  if (status === 'Diproses') return 'bg-blue-100 text-blue-800';
  if (status === 'Dibatalkan') return 'bg-rose-100 text-rose-800';
  return 'bg-amber-100 text-amber-800';
};

export default function CustomerAccountPage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<WishlistEntry[]>([]);
  const [testDrives, setTestDrives] = useState<TestDrive[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const [tab, setTab] = useState<Tab>('ringkasan');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [tdCar, setTdCar] = useState('');
  const [tdTanggal, setTdTanggal] = useState('');
  const [tdJam, setTdJam] = useState('10:00');
  const [tdCatatan, setTdCatatan] = useState('');
  const [tdSubmitting, setTdSubmitting] = useState(false);
  const [tdMessage, setTdMessage] = useState('');

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      const meJson = await meRes.json();
      if (!meJson.success) {
        router.replace('/login?next=/akun');
        return;
      }
      setAccount(meJson.data);

      const [resOrders, resWishlist, resTestDrive, resCars] = await Promise.all([
        fetch('/api/akun/orders', { cache: 'no-store' }),
        fetch('/api/wishlist', { cache: 'no-store' }),
        fetch('/api/test-drive', { cache: 'no-store' }),
        fetch('/api/cars', { cache: 'no-store' }),
      ]);
      const [jsonOrders, jsonWishlist, jsonTestDrive, jsonCars] = await Promise.all([
        resOrders.json(),
        resWishlist.json(),
        resTestDrive.json(),
        resCars.json(),
      ]);
      if (jsonOrders.success) setOrders(jsonOrders.data);
      if (jsonWishlist.success) setWishlist(jsonWishlist.data);
      if (jsonTestDrive.success) setTestDrives(jsonTestDrive.data);
      if (jsonCars.success) setCars(jsonCars.data);
    } catch (err) {
      console.error('Gagal memuat akun:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const mobilParam = params.get('mobilId');
    if (tabParam === 'test-drive' || tabParam === 'wishlist' || tabParam === 'pesanan') {
      setTab(tabParam as Tab);
    }
    if (mobilParam) {
      setTdCar(mobilParam);
      setTab('test-drive');
    }
  }, []);

  const summary = useMemo(() => {
    const aktif = orders.filter((o) => o.status === 'Menunggu Konfirmasi' || o.status === 'Diproses').length;
    const selesai = orders.filter((o) => o.status === 'Selesai').length;
    return {
      total: orders.length,
      aktif,
      selesai,
      wishlist: wishlist.length,
      testDrives: testDrives.length,
    };
  }, [orders, wishlist, testDrives]);

  const handleRemoveWishlist = async (idMobil: string) => {
    try {
      const res = await fetch('/api/wishlist', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idMobil }),
      });
      const json = await res.json();
      if (json.success) setWishlist(json.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTestDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setTdSubmitting(true);
      setTdMessage('');
      const res = await fetch('/api/test-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idMobil: tdCar,
          tanggal: tdTanggal,
          jam: tdJam,
          catatan: tdCatatan || undefined,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTdMessage('Permintaan test drive berhasil dikirim. Tim sales akan menghubungi Anda.');
        setTdCatatan('');
        setTdTanggal('');
        loadData(true);
      } else {
        setTdMessage(json.error || 'Gagal mengirim permintaan test drive.');
      }
    } catch (err: any) {
      setTdMessage('Terjadi kesalahan: ' + err.message);
    } finally {
      setTdSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/');
    router.refresh();
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="flex-1 py-24 text-center">
          <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Memuat dashboard akun...</p>
        </main>
        <Footer />
      </>
    );
  }

  if (!account) return null;

  const tabCount: Record<Tab, number> = {
    ringkasan: 0,
    pesanan: summary.total,
    wishlist: summary.wishlist,
    'test-drive': summary.testDrives,
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-slate-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 animate-fade-in">
          <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-brand-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5 animate-fade-up">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
                <UserCircle2 className="w-8 h-8 text-brand-300" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-brand-300">
                  Customer Dashboard
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{account.nama}</h1>
                <p className="text-xs text-slate-300 mt-1">
                  {account.email} • {account.noWhatsapp} • {account.lokasi}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs transition"
              >
                <CarFront className="w-3.5 h-3.5" />
                Katalog
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 font-bold text-xs transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Pesanan</span>
                <ShoppingBag className="w-4 h-4 text-brand-500" />
              </div>
              <span className="text-2xl font-black text-slate-900 mt-1 block">{summary.total}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm bg-amber-50/20">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Pesanan Aktif</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <span className="text-2xl font-black text-amber-800 mt-1 block">{summary.aktif}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm bg-emerald-50/20">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Selesai</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <span className="text-2xl font-black text-emerald-700 mt-1 block">{summary.selesai}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-sm bg-rose-50/20">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Wishlist</span>
                <Heart className="w-4 h-4 text-rose-500" />
              </div>
              <span className="text-2xl font-black text-rose-800 mt-1 block">{summary.wishlist}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Test Drive</span>
                <CalendarCheck className="w-4 h-4 text-slate-400" />
              </div>
              <span className="text-2xl font-black text-slate-900 mt-1 block">{summary.testDrives}</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {TABS.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    tab === item.key ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                  {tabCount[item.key] > 0 && (
                    <span className={`ml-1.5 px-1.5 py-0.5 rounded text-[9px] ${tab === item.key ? 'bg-white/20' : 'bg-slate-100'}`}>
                      {tabCount[item.key]}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <button
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Perbarui
            </button>
          </div>

          {tab === 'ringkasan' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                  <div>
                    <h2 className="font-bold text-slate-900 text-base">Pesanan Terbaru</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Lacak progres pesanan dan kelola dokumen Anda.</p>
                  </div>
                  <button onClick={() => setTab('pesanan')} className="text-xs font-bold text-brand-600 hover:text-brand-700">
                    Lihat Semua
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm font-bold text-slate-600">Belum ada pesanan</p>
                    <p className="text-xs text-slate-500 mt-1">Pilih unit favorit Anda dan mulai pemesanan.</p>
                    <Link href="/katalog" className="mt-4 inline-flex px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold">
                      Lihat Katalog
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 3).map((order) => (
                      <div key={order.id} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <div className="relative w-20 h-14 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                          <Image src={order.mobilFoto} alt={order.mobilNama} fill sizes="80px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-bold text-slate-400">{order.nomorPesanan}</span>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${statusBadge(order.status)}`}>
                              {order.status}
                            </span>
                          </div>
                          <span className="font-bold text-xs text-slate-900 block truncate">{order.mobilNama}</span>
                          <span className="text-[10px] text-slate-500">
                            {new Date(order.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-black text-brand-700 text-xs block">{formatRupiah(order.mobilHarga)}</span>
                          <Link href={`/akun/pesanan/${order.id}`} className="text-[10px] font-bold text-brand-600 hover:underline">
                            Detail
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Heart className="w-4 h-4 text-rose-500" />
                      Wishlist
                    </h3>
                    <button onClick={() => setTab('wishlist')} className="text-[10px] font-bold text-brand-600">
                      Lihat
                    </button>
                  </div>
                  {wishlist.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3">Belum ada unit wishlist.</p>
                  ) : (
                    <div className="space-y-2">
                      {wishlist.slice(0, 3).map((item) => (
                        <Link key={item.id} href={`/mobil/${item.car.id}`} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 hover:bg-slate-100">
                          <div className="relative w-12 h-9 rounded-lg overflow-hidden bg-slate-200">
                            <Image src={item.car.fotoUtama} alt={item.car.nama} fill sizes="48px" className="object-cover" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-[11px] text-slate-900 block truncate">{item.car.nama}</span>
                            <span className="text-[10px] text-brand-700 font-bold">{formatRupiah(item.car.harga)}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <CalendarCheck className="w-4 h-4 text-emerald-500" />
                      Test Drive
                    </h3>
                    <button onClick={() => setTab('test-drive')} className="text-[10px] font-bold text-brand-600">
                      Jadwalkan
                    </button>
                  </div>
                  {testDrives.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3">Belum ada jadwal test drive.</p>
                  ) : (
                    <div className="space-y-2">
                      {testDrives.slice(0, 2).map((item) => (
                        <div key={item.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="font-bold text-[11px] text-slate-900 block truncate">{item.mobilNama}</span>
                          <span className="text-[10px] text-slate-500">
                            {item.tanggal} • {item.jam} • {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'pesanan' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm py-16 text-center">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-600">Belum ada pesanan</p>
                  <Link href="/katalog" className="mt-4 inline-flex px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold">
                    Lihat Katalog
                  </Link>
                </div>
              ) : (
                orders.map((order) => {
                  const steps = ['Menunggu Konfirmasi', 'Diproses', 'Selesai'];
                  const currentStep = order.status === 'Dibatalkan' ? -1 : steps.indexOf(order.status);
                  return (
                    <div key={order.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                      <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="relative w-20 h-14 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                            <Image src={order.mobilFoto} alt={order.mobilNama} fill sizes="80px" className="object-cover" />
                          </div>
                          <div>
                            <span className="font-mono text-[10px] font-bold text-slate-400">{order.nomorPesanan}</span>
                            <h3 className="font-bold text-sm text-slate-900">{order.mobilNama}</h3>
                            <span className="text-[11px] text-slate-500">
                              {new Date(order.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                              {order.salesHandler ? ` • Sales: ${order.salesHandler.replace(/\(.*?\)/g, '').trim()}` : ''}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${statusBadge(order.status)}`}>
                            {order.status}
                          </span>
                          <Link
                            href={`/akun/pesanan/${order.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-600 text-white text-[11px] font-bold"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Detail & Dokumen
                          </Link>
                          <Link
                            href={`/pesanan/${order.nomorPesanan}`}
                            target="_blank"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-bold"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            SPK
                          </Link>
                        </div>
                      </div>
                      <div className="p-5">
                        {order.status === 'Dibatalkan' ? (
                          <div className="flex items-center gap-2 text-xs font-semibold text-rose-600">
                            <XCircle className="w-4 h-4" />
                            Pesanan dibatalkan.
                          </div>
                        ) : (
                          <div className="flex items-center">
                            {steps.map((step, index) => (
                              <React.Fragment key={step}>
                                <div className="flex flex-col items-center gap-1.5 shrink-0">
                                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black ${
                                    index <= currentStep ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400'
                                  }`}>
                                    {index < currentStep ? <CheckCircle2 className="w-4 h-4" /> : index + 1}
                                  </div>
                                  <span className={`text-[9px] font-bold text-center ${index <= currentStep ? 'text-emerald-700' : 'text-slate-400'}`}>
                                    {step}
                                  </span>
                                </div>
                                {index < steps.length - 1 && (
                                  <div className={`h-1 flex-1 mx-1 rounded ${index < currentStep ? 'bg-emerald-500' : 'bg-slate-100'}`} />
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        )}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-slate-500">
                            Total: <strong className="text-slate-900">{formatRupiah(order.mobilHarga)}</strong> • {order.metodePembayaran}
                          </span>
                          {order.catatanAdmin && (
                            <span className="text-[10px] text-slate-500 bg-slate-50 px-2 py-1 rounded-lg">
                              Update sales: {order.catatanAdmin}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Wishlist Mobil Impian</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Simpan unit favorit, lalu pesan saat sudah siap.</p>
                </div>
                <Link href="/katalog" className="text-xs font-bold text-brand-600 hover:text-brand-700">
                  Tambah Unit
                </Link>
              </div>

              {wishlist.length === 0 ? (
                <div className="text-center py-12">
                  <Heart className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-600">Wishlist masih kosong</p>
                  <p className="text-xs text-slate-500 mt-1">Klik ikon hati di halaman detail mobil untuk menyimpan unit.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {wishlist.map((item) => (
                    <div key={item.id} className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                      <div className="relative h-36 bg-slate-100">
                        <Image src={item.car.fotoUtama} alt={item.car.nama} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[9px] font-bold">
                          {item.car.status}
                        </span>
                      </div>
                      <div className="p-3 space-y-2">
                        <h3 className="font-bold text-xs text-slate-900 line-clamp-2">{item.car.nama}</h3>
                        <span className="font-black text-brand-700 text-sm block">{formatRupiah(item.car.harga)}</span>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/mobil/${item.car.id}`}
                            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-[10px] font-bold"
                          >
                            Detail
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                          <button
                            onClick={() => handleRemoveWishlist(item.car.id)}
                            className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100"
                            title="Hapus dari wishlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'test-drive' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div>
                  <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-emerald-600" />
                    Jadwalkan Test Drive
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Pilih unit, tanggal, dan jam kunjungan Anda.</p>
                </div>

                <form onSubmit={handleTestDrive} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 uppercase mb-1">Unit Mobil</label>
                    <select
                      required
                      value={tdCar}
                      onChange={(e) => setTdCar(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="">Pilih unit</option>
                      {cars.map((car) => (
                        <option key={car.id} value={car.id}>
                          {car.nama} — {formatRupiah(car.harga)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase mb-1">Tanggal</label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().slice(0, 10)}
                        value={tdTanggal}
                        onChange={(e) => setTdTanggal(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 uppercase mb-1">Jam</label>
                      <input
                        type="time"
                        required
                        value={tdJam}
                        onChange={(e) => setTdJam(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 uppercase mb-1">Catatan</label>
                    <textarea
                      rows={3}
                      value={tdCatatan}
                      onChange={(e) => setTdCatatan(e.target.value)}
                      placeholder="Contoh: ingin mencoba rute dalam kota, membawa 2 penumpang..."
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  {tdMessage && (
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-600">
                      {tdMessage}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={tdSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {tdSubmitting ? 'Mengirim...' : 'Ajukan Test Drive'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                  <div>
                    <h2 className="font-bold text-slate-900 text-base">Jadwal Test Drive Saya</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Status akan diperbarui oleh tim sales.</p>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">{testDrives.length} pengajuan</span>
                </div>

                {testDrives.length === 0 ? (
                  <div className="text-center py-12">
                    <CalendarCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm font-bold text-slate-600">Belum ada jadwal test drive</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {testDrives.map((item) => (
                      <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs text-slate-900">{item.mobilNama}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            item.status === 'Dibatalkan'
                              ? 'bg-rose-100 text-rose-700'
                              : item.status === 'Selesai'
                              ? 'bg-emerald-100 text-emerald-700'
                              : item.status === 'Dijadwalkan'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 block mt-1">
                          {item.tanggal} • {item.jam} WIB
                        </span>
                        {item.catatan && <p className="text-[11px] text-slate-600 mt-1">{item.catatan}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-500">
              <ClipboardList className="w-4 h-4 text-brand-500" />
              Butuh bantuan? Hubungi tim sales AutoShowroom kapan saja.
            </div>
            <a
              href="https://wa.me/62895333244036?text=Halo%20Sales%20AutoShowroom%2C%20saya%20ingin%20bertanya%20tentang%20pesanan%20saya"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold text-[11px]"
            >
              Chat Sales
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}