'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Order, PipelineStage } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';
import {
  ClipboardList,
  Search,
  RefreshCw,
  X,
  CalendarClock,
  Phone,
  ChevronRight,
  Info,
  Hand,
} from 'lucide-react';

interface CurrentStaff {
  id: string;
  nama: string;
  role: string;
}

const STAGES: Array<{ stage: PipelineStage; label: string; color: string; dot: string }> = [
  { stage: 'Baru', label: 'Baru', color: 'border-slate-200 bg-slate-50', dot: 'bg-slate-400' },
  { stage: 'Follow-up', label: 'Follow-up', color: 'border-amber-200 bg-amber-50', dot: 'bg-amber-500' },
  { stage: 'Negosiasi', label: 'Negosiasi', color: 'border-blue-200 bg-blue-50', dot: 'bg-blue-500' },
  { stage: 'Closing', label: 'Closing', color: 'border-emerald-200 bg-emerald-50', dot: 'bg-emerald-500' },
  { stage: 'Lost', label: 'Lost', color: 'border-rose-200 bg-rose-50', dot: 'bg-rose-500' },
];

function normalizeName(value: string | undefined): string {
  return (value || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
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

export default function SalesPipelinePage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentStaff, setCurrentStaff] = useState<CurrentStaff | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [scope, setScope] = useState<'Semua' | 'Pesanan Saya' | 'Belum Ditangani'>('Pesanan Saya');
  const [search, setSearch] = useState('');
  const [draggingId, setDraggingId] = useState('');
  const [draggingOver, setDraggingOver] = useState<PipelineStage | ''>('');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editStage, setEditStage] = useState<PipelineStage>('Baru');
  const [nextFollowUp, setNextFollowUp] = useState('');
  const [followUpNote, setFollowUpNote] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = async (silent = false) => {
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
      console.error('Failed to load pipeline', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const isMine = (order: Order) => {
    if (!currentStaff) return false;
    if (order.idSales) return order.idSales === currentStaff.id;
    return normalizeName(order.salesHandler) === normalizeName(currentStaff.nama);
  };

  const isUnassigned = (order: Order) => {
    if (order.idSales) return false;
    const handler = normalizeName(order.salesHandler);
    return !handler || handler === 'tim sales showroom' || handler === 'sales showroom';
  };

  const canEdit = (order: Order) => isMine(order) || isUnassigned(order);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (scope === 'Pesanan Saya' && !isMine(order)) return false;
      if (scope === 'Belum Ditangani' && !isUnassigned(order)) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          order.nomorPesanan.toLowerCase().includes(q) ||
          order.customer.nama.toLowerCase().includes(q) ||
          order.customer.noHp.includes(q) ||
          order.mobilNama.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, scope, search, currentStaff]);

  const openCrm = (order: Order) => {
    setSelectedOrder(order);
    setEditStage(deriveStage(order));
    setNextFollowUp(toLocalInput(order.nextFollowUp));
    setFollowUpNote(order.followUpNote || '');
  };

  const updateCrm = async (
    orderId: string,
    stage: PipelineStage,
    followUpValue?: string,
    noteValue?: string
  ) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/crm`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pipelineStage: stage,
          nextFollowUp: followUpValue ? new Date(followUpValue).toISOString() : null,
          followUpNote: noteValue,
        }),
      });
      const json = await res.json();
      if (json.success) {
        fetchData(true);
        return true;
      }
      alert(json.error || 'Gagal memperbarui pipeline.');
      return false;
    } catch (err: any) {
      alert('Terjadi kesalahan: ' + err.message);
      return false;
    }
  };

  const handleDrop = async (stage: PipelineStage) => {
    setDraggingOver('');
    if (!draggingId) return;
    const order = orders.find((item) => item.id === draggingId);
    setDraggingId('');
    if (!order || !canEdit(order) || deriveStage(order) === stage) return;
    await updateCrm(order.id, stage, toLocalInput(order.nextFollowUp), order.followUpNote);
  };

  const handleSaveCrm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    const ok = await updateCrm(selectedOrder.id, editStage, nextFollowUp, followUpNote);
    setSaving(false);
    if (ok) setSelectedOrder(null);
  };

  const reminders = filteredOrders.filter(
    (order) =>
      order.nextFollowUp && order.status !== 'Selesai' && order.status !== 'Dibatalkan'
  );
  const overdue = reminders.filter(
    (order) => new Date(order.nextFollowUp || '').getTime() < Date.now()
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Pipeline Lead Sales
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Pindahkan kartu antar tahap, atur jadwal follow-up, dan pantau progres lead Anda.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
            Perbarui
          </button>
          <Link
            href="/sales/aktivitas"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20"
          >
            <ClipboardList className="w-4 h-4" />
            Catat Aktivitas
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Lead Ditampilkan</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{filteredOrders.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Pesanan Saya</span>
          <span className="text-2xl font-black text-emerald-600 mt-1 block">{orders.filter(isMine).length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm bg-amber-50/20">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Reminder Terjadwal</span>
          <span className="text-2xl font-black text-amber-800 mt-1 block">{reminders.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-sm bg-rose-50/20">
          <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">Terlambat</span>
          <span className="text-2xl font-black text-rose-800 mt-1 block">{overdue}</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari lead, nomor pesanan, customer..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(['Pesanan Saya', 'Belum Ditangani', 'Semua'] as const).map((item) => (
            <button
              key={item}
              onClick={() => setScope(item)}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                scope === item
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
          <p className="text-sm text-slate-500">Memuat pipeline...</p>
        </div>
      ) : (
        <div className="overflow-x-auto pb-4">
          <div className="grid grid-cols-5 gap-4 min-w-[1100px]">
            {STAGES.map((column) => {
              const columnOrders = filteredOrders.filter((order) => deriveStage(order) === column.stage);
              return (
                <div
                  key={column.stage}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDraggingOver(column.stage);
                  }}
                  onDragLeave={() => setDraggingOver('')}
                  onDrop={() => handleDrop(column.stage)}
                  className={`rounded-2xl border p-3 min-h-[420px] transition ${
                    draggingOver === column.stage ? 'border-emerald-400 ring-2 ring-emerald-200' : column.color
                  }`}
                >
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${column.dot}`} />
                      <span className="font-black text-xs text-slate-800">{column.label}</span>
                    </div>
                    <span className="text-[10px] font-black text-slate-500 bg-white/70 px-2 py-0.5 rounded-full">
                      {columnOrders.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {columnOrders.map((order) => {
                      const editable = canEdit(order);
                      return (
                        <div
                          key={order.id}
                          draggable={editable}
                          onDragStart={() => editable && setDraggingId(order.id)}
                          onDragEnd={() => {
                            setDraggingId('');
                            setDraggingOver('');
                          }}
                          onClick={() => openCrm(order)}
                          className={`bg-white rounded-xl border border-slate-200 p-3 shadow-sm space-y-2 ${
                            editable ? 'cursor-grab active:cursor-grabbing' : 'opacity-80'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-[9px] font-bold text-slate-400">
                              {order.nomorPesanan}
                            </span>
                            {isMine(order) ? (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[8px] font-black uppercase">
                                Saya
                              </span>
                            ) : isUnassigned(order) ? (
                              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[8px] font-black uppercase">
                                Baru
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[8px] font-black uppercase">
                                Sales lain
                              </span>
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-xs text-slate-900 block truncate">
                              {order.customer.nama}
                            </span>
                            <span className="text-[10px] text-slate-500 block truncate">{order.mobilNama}</span>
                          </div>
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-bold text-brand-700">{formatRupiah(order.mobilHarga)}</span>
                            <span className="text-slate-400">{order.customer.kota}</span>
                          </div>
                          {order.nextFollowUp && (
                            <div className="flex items-center gap-1 text-[9px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-1 rounded">
                              <CalendarClock className="w-3 h-3" />
                              {new Date(order.nextFollowUp).toLocaleString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {columnOrders.length === 0 && (
                      <div className="text-center py-8 text-[10px] font-medium text-slate-400">
                        Belum ada lead
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex items-start gap-3 text-xs">
        <Info className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
        <p className="text-slate-500">
          Tarik kartu ke kolom lain untuk mengubah stage. Klik kartu untuk mengatur jadwal follow-up dan catatan.
          Lead yang belum ditangani dapat diambil lebih dulu melalui menu Pesanan.
        </p>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider">CRM Lead</span>
                <h3 className="font-mono font-black text-slate-900 text-lg mt-0.5">
                  {selectedOrder.nomorPesanan}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedOrder.customer.nama} • {selectedOrder.mobilNama}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Nilai Unit</span>
                <span className="font-black text-brand-700">{formatRupiah(selectedOrder.mobilHarga)}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Status Pesanan</span>
                <span className="font-bold text-slate-800">{selectedOrder.status}</span>
              </div>
            </div>

            {!canEdit(selectedOrder) && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 font-semibold flex items-center gap-2">
                <Hand className="w-4 h-4" />
                Lead ini ditangani sales lain. Ambil pesanan terlebih dahulu untuk mengubah CRM.
              </div>
            )}

            <form onSubmit={handleSaveCrm} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Pipeline Stage</label>
                <select
                  value={editStage}
                  onChange={(e) => setEditStage(e.target.value as PipelineStage)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold bg-white"
                >
                  {STAGES.map((item) => (
                    <option key={item.stage} value={item.stage}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Jadwal Follow-up Berikutnya</label>
                <input
                  type="datetime-local"
                  value={nextFollowUp}
                  onChange={(e) => setNextFollowUp(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Catatan Follow-up</label>
                <textarea
                  rows={3}
                  value={followUpNote}
                  onChange={(e) => setFollowUpNote(e.target.value)}
                  placeholder="Contoh: Kirim simulasi kredit, jadwalkan test drive Sabtu..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <a
                  href={`https://wa.me/${selectedOrder.customer.noHp.replace(/^0/, '62')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 font-bold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={saving || !canEdit(selectedOrder)}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold disabled:opacity-50"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan CRM'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex items-center justify-end">
        <Link href="/sales" className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
          Kembali ke Dashboard Sales
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}