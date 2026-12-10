'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Order, OrderStatus, PipelineStage } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';
import {
  Search,
  Eye,
  Phone,
  Printer,
  X,
  User,
  CarFront,
  MessageSquare,
  RefreshCw,
  Hand,
} from 'lucide-react';

interface CurrentStaff {
  id: string;
  nama: string;
  role: string;
}

type ScopeFilter = 'Semua' | 'Pesanan Saya' | 'Belum Ditangani' | 'Sales Lain';

function normalizeName(value: string | undefined): string {
  return (value || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isUnassigned(order: Order): boolean {
  if (order.idSales) return false;
  const normalized = normalizeName(order.salesHandler);
  return !normalized || normalized === 'tim sales showroom' || normalized === 'sales showroom';
}

function deriveStage(order: Order): PipelineStage {
  if (order.pipelineStage) return order.pipelineStage;
  if (order.status === 'Selesai') return 'Closing';
  if (order.status === 'Dibatalkan') return 'Lost';
  if (order.status === 'Diproses') return 'Negosiasi';
  return 'Baru';
}

function toLocalInput(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}

export default function SalesPesananPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentStaff, setCurrentStaff] = useState<CurrentStaff | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('Semua');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>('Menunggu Konfirmasi');
  const [catatanAdmin, setCatatanAdmin] = useState('');
  const [salesHandler, setSalesHandler] = useState('');
  const [editPipeline, setEditPipeline] = useState<PipelineStage>('Baru');
  const [nextFollowUp, setNextFollowUp] = useState('');
  const [followUpNote, setFollowUpNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const isMine = (order: Order) => {
    if (!currentStaff) return false;
    if (order.idSales) return order.idSales === currentStaff.id;
    return normalizeName(order.salesHandler) === normalizeName(currentStaff.nama);
  };

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [resOrders, resMe] = await Promise.all([
        fetch('/api/orders', { cache: 'no-store' }),
        fetch('/api/admin/me', { cache: 'no-store' }),
      ]);
      const [jsonOrders, jsonMe] = await Promise.all([resOrders.json(), resMe.json()]);
      if (jsonOrders.success) setOrders(jsonOrders.data);
      if (jsonMe.success) setCurrentStaff(jsonMe.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const openOrderDetail = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditPipeline(deriveStage(order));
    setNextFollowUp(toLocalInput(order.nextFollowUp));
    setFollowUpNote(order.followUpNote || '');
    setCatatanAdmin(order.catatanAdmin || '');
    setSalesHandler(
      order.salesHandler && !isUnassigned(order)
        ? order.salesHandler
        : currentStaff
        ? `${currentStaff.nama} (Sales Executive)`
        : ''
    );
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      setUpdating(true);
      const payload: Record<string, unknown> = {
        status: editStatus,
        catatanAdmin,
        salesHandler,
        pipelineStage: editPipeline,
        nextFollowUp: nextFollowUp ? new Date(nextFollowUp).toISOString() : null,
        followUpNote,
      };
      if (currentStaff && normalizeName(salesHandler) === normalizeName(currentStaff.nama)) {
        payload.idSales = currentStaff.id;
      } else if (!salesHandler.trim() || normalizeName(salesHandler) === 'tim sales showroom') {
        payload.idSales = '';
      }
      const res = await fetch(`/api/orders/${selectedOrder.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setSelectedOrder(json.data);
        fetchOrders(true);
      } else {
        alert(json.error || json.message || 'Gagal update pesanan');
      }
    } catch (err: any) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleClaim = async (order: Order) => {
    if (!currentStaff) return;
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: order.status,
          salesHandler: `${currentStaff.nama} (Sales Executive)`,
          idSales: currentStaff.id,
          catatanAdmin: order.catatanAdmin || `Pesanan diklaim oleh ${currentStaff.nama}.`,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setSelectedOrder(json.data);
        fetchOrders(true);
      } else {
        alert(json.error || json.message || 'Gagal mengambil pesanan');
      }
    } catch (err: any) {
      alert('Terjadi kesalahan: ' + err.message);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== 'Semua' && o.status !== statusFilter) return false;
    if (scopeFilter === 'Pesanan Saya' && !isMine(o)) return false;
    if (scopeFilter === 'Belum Ditangani' && !isUnassigned(o)) return false;
    if (scopeFilter === 'Sales Lain' && (isMine(o) || isUnassigned(o))) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        o.nomorPesanan.toLowerCase().includes(q) ||
        o.customer.nama.toLowerCase().includes(q) ||
        o.customer.noHp.includes(q) ||
        o.mobilNama.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const countMine = orders.filter(isMine).length;
  const countUnassigned = orders.filter(isUnassigned).length;
  const countPending = orders.filter((o) => o.status === 'Menunggu Konfirmasi').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Pesanan & Follow-up Sales
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Ambil lead baru, follow-up pelanggan, perbarui status, dan cetak SPK langsung dari workspace sales.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
            Perbarui
          </button>
          <Link
            href="/sales"
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs shadow-sm hover:bg-slate-800"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Pesanan Saya</span>
          <span className="text-2xl font-black text-emerald-600 mt-1 block">{countMine}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm bg-amber-50/20">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Belum Ditangani</span>
          <span className="text-2xl font-black text-amber-800 mt-1 block">{countUnassigned}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Menunggu Konfirmasi</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{countPending}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Pesanan</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{orders.length}</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor pesanan, nama customer, no HP..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(['Semua', 'Pesanan Saya', 'Belum Ditangani', 'Sales Lain'] as ScopeFilter[]).map((scope) => (
              <button
                key={scope}
                onClick={() => setScopeFilter(scope)}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  scopeFilter === scope
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {scope}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs pt-2 border-t border-slate-100">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">Status:</span>
          {['Semua', 'Menunggu Konfirmasi', 'Diproses', 'Selesai', 'Dibatalkan'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500">Memuat pesanan...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">No. Pesanan</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Unit Mobil</th>
                  <th className="py-3 px-4">Sales Handler</th>
                  <th className="py-3 px-4">Tanggal Masuk</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                      Tidak ada pesanan yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {order.nomorPesanan}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 block">{order.customer.nama}</span>
                        <span className="text-[11px] text-slate-500 block">{order.customer.noHp}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-800 block truncate max-w-[200px]">
                          {order.mobilNama}
                        </span>
                        <span className="text-brand-700 font-bold text-[11px]">{formatRupiah(order.mobilHarga)}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        {isMine(order) ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                            Pesanan Saya
                          </span>
                        ) : isUnassigned(order) ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold">
                            Belum Ditangani
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                            {order.salesHandler}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {new Date(order.tanggal).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold ${
                            order.status === 'Selesai'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.status === 'Diproses'
                              ? 'bg-blue-100 text-blue-800'
                              : order.status === 'Dibatalkan'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {!isMine(order) && isUnassigned(order) && (
                            <button
                              onClick={() => handleClaim(order)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition"
                              title="Ambil pesanan ini"
                            >
                              <Hand className="w-3 h-3" />
                              Ambil
                            </button>
                          )}
                          <button
                            onClick={() => openOrderDetail(order)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider">
                  Detail Pesanan Sales
                </span>
                <h3 className="font-mono font-black text-slate-900 text-xl mt-0.5">
                  {selectedOrder.nomorPesanan}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <CarFront className="w-4 h-4 text-emerald-600" />
                  Informasi Unit & Skema
                </h4>

                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-200">
                  <img
                    src={selectedOrder.mobilFoto}
                    alt={selectedOrder.mobilNama}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-2">
                  <span className="font-bold text-slate-900 text-sm block">{selectedOrder.mobilNama}</span>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Harga OTR:</span>
                    <span className="font-bold text-brand-700">{formatRupiah(selectedOrder.mobilHarga)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Metode Bayar:</span>
                    <span className="font-bold text-slate-900">{selectedOrder.metodePembayaran}</span>
                  </div>
                  {selectedOrder.pilihanLeasing && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Leasing:</span>
                        <span className="font-bold text-slate-900">{selectedOrder.pilihanLeasing}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">DP ({selectedOrder.persentaseDp || 20}%):</span>
                        <span className="font-bold text-slate-900">{formatRupiah(selectedOrder.uangMuka || 0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Angsuran / Bln:</span>
                        <span className="font-bold text-emerald-700">{formatRupiah(selectedOrder.angsuranPerBulan || 0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Tenor:</span>
                        <span className="font-bold text-slate-900">{selectedOrder.tenorBulan} Bulan</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-2">
                  <span className="font-bold text-slate-900 block text-[11px] uppercase tracking-wider">
                    Kelengkapan Dokumen:
                  </span>
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded">
                      <span className="font-medium text-slate-700">KTP Pemohon:</span>
                      <span className="font-bold text-emerald-700">{selectedOrder.dokumen?.ktp || 'Terverifikasi'}</span>
                    </div>
                    <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded">
                      <span className="font-medium text-slate-700">Foto Rumah:</span>
                      <span className="font-bold text-emerald-700">{selectedOrder.dokumen?.fotoRumah || 'Terverifikasi'}</span>
                    </div>
                    <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded">
                      <span className="font-medium text-slate-700">Tagihan Listrik:</span>
                      <span className="font-bold text-emerald-700">{selectedOrder.dokumen?.tagihanListrik || 'Terverifikasi'}</span>
                    </div>
                    <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded">
                      <span className="font-medium text-slate-700">Slip Gaji / Rekening:</span>
                      <span className="font-bold text-emerald-700">{selectedOrder.dokumen?.slipGaji || 'Terverifikasi'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-4 rounded-2xl bg-white border border-slate-200">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <User className="w-4 h-4 text-emerald-600" />
                  Data Lengkap Pembeli
                </h4>

                <div className="space-y-2.5">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Nama Pemesan</span>
                    <span className="font-bold text-slate-900 text-sm">{selectedOrder.customer.nama}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Kontak WhatsApp / Telp</span>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{selectedOrder.customer.noHp}</span>
                      <a
                        href={`https://wa.me/${selectedOrder.customer.noHp.replace(/^0/, '62')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold hover:bg-emerald-100"
                      >
                        <Phone className="w-3 h-3" />
                        Chat WA
                      </a>
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Email</span>
                    <span className="font-semibold text-slate-800">{selectedOrder.customer.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">NIK KTP</span>
                    <span className="font-mono text-slate-800">{selectedOrder.customer.nik}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Alamat & Kota</span>
                    <span className="text-slate-700">
                      {selectedOrder.customer.alamat}, {selectedOrder.customer.kota}
                    </span>
                  </div>
                  {selectedOrder.catatan && (
                    <div className="p-2.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                      <span className="font-bold block text-[10px] uppercase">Catatan dari Pembeli:</span>
                      <p className="mt-0.5">{selectedOrder.catatan}</p>
                    </div>
                  )}
                  {selectedOrder.catatanAdmin && (
                    <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700 border border-slate-200">
                      <span className="font-bold block text-[10px] uppercase">Catatan Internal Terakhir:</span>
                      <p className="mt-0.5">{selectedOrder.catatanAdmin}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <form onSubmit={handleUpdateOrder} className="pt-4 border-t border-slate-100 space-y-4 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  Update Status & Catatan Penanganan
                </h4>
                {!isMine(selectedOrder) && isUnassigned(selectedOrder) && currentStaff && (
                  <button
                    type="button"
                    onClick={() => handleClaim(selectedOrder)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                  >
                    <Hand className="w-3.5 h-3.5" />
                    Ambil Pesanan Ini
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Status Pemesanan *</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900 bg-white"
                  >
                    <option value="Menunggu Konfirmasi">Menunggu Konfirmasi</option>
                    <option value="Diproses">Diproses (Verifikasi Berkas / Leasing)</option>
                    <option value="Selesai">Selesai (Unit Diserahterimakan)</option>
                    <option value="Dibatalkan">Dibatalkan</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Sales Penanggung Jawab</label>
                  <input
                    type="text"
                    value={salesHandler}
                    readOnly
                    title="Penugasan sales hanya dapat diubah oleh admin"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-medium bg-slate-50 text-slate-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Pipeline Stage</label>
                  <select
                    value={editPipeline}
                    onChange={(e) => setEditPipeline(e.target.value as PipelineStage)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold bg-white"
                  >
                    <option value="Baru">Baru</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Negosiasi">Negosiasi</option>
                    <option value="Closing">Closing</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Reminder Follow-up</label>
                  <input
                    type="datetime-local"
                    value={nextFollowUp}
                    onChange={(e) => setNextFollowUp(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">
                    Catatan Progress / Hasil Follow-up
                  </label>
                  <textarea
                    rows={2}
                    value={catatanAdmin}
                    onChange={(e) => setCatatanAdmin(e.target.value)}
                    placeholder="Contoh: Sudah dihubungi via WA, berkas KTP & slip gaji diterima, jadwal survei leasing Kamis..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 gap-3">
                <Link
                  href={`/pesanan/${selectedOrder.nomorPesanan}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
                >
                  <Printer className="w-4 h-4" />
                  Cetak SPK
                </Link>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-white shadow-md shadow-emerald-600/20 disabled:opacity-50"
                  >
                    {updating ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}