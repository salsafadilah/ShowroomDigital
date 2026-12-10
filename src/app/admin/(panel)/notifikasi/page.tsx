'use client';

import React, { useEffect, useState } from 'react';
import { AppNotification } from '@/lib/types';
import {
  Bell,
  MessageCircle,
  Mail,
  RefreshCw,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  FlaskConical,
} from 'lucide-react';

interface NotificationConfig {
  whatsapp: boolean;
  email: boolean;
  emailProvider: string;
}

export default function AdminNotifikasiPage() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [config, setConfig] = useState<NotificationConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sendingId, setSendingId] = useState('');
  const [filter, setFilter] = useState<'Semua' | 'WhatsApp' | 'Email'>('Semua');

  const [channel, setChannel] = useState<'WhatsApp' | 'Email'>('WhatsApp');
  const [tujuan, setTujuan] = useState('');
  const [subjek, setSubjek] = useState('');
  const [pesan, setPesan] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState('');

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch('/api/notifications', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) {
        setNotifications(json.data);
        setConfig(json.config);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleResend = async (item: AppNotification) => {
    try {
      setSendingId(item.id);
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id }),
      });
      const json = await res.json();
      if (json.success) fetchData(true);
      else alert(json.error || 'Gagal mengirim ulang.');
    } catch (err: any) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setSendingId('');
    }
  };

  const handleTestSend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSendingTest(true);
      setTestResult('');
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, tujuan, subjek: subjek || undefined, pesan }),
      });
      const json = await res.json();
      if (json.success) {
        setTestResult(`Pesan diproses dengan status: ${json.data.status}`);
        setPesan('');
        fetchData(true);
      } else {
        setTestResult(json.error || 'Gagal mengirim pesan.');
      }
    } catch (err: any) {
      setTestResult('Terjadi kesalahan: ' + err.message);
    } finally {
      setSendingTest(false);
    }
  };

  const filtered = notifications.filter((item) => (filter === 'Semua' ? true : item.channel === filter));

  const statusBadge = (status: AppNotification['status']) => {
    if (status === 'Terkirim') return 'bg-emerald-100 text-emerald-800';
    if (status === 'Gagal') return 'bg-rose-100 text-rose-800';
    if (status === 'Menunggu') return 'bg-amber-100 text-amber-800';
    return 'bg-sky-100 text-sky-800';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Notifikasi WhatsApp & Email
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Outbox notifikasi pesanan dan promo. Mendukung WhatsApp Business API dan Resend Email/webhook.
          </p>
        </div>
        <button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-brand-600' : ''}`} />
          Perbarui Outbox
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-2xl border shadow-sm ${config?.whatsapp ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">WhatsApp API</span>
            <MessageCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-lg font-black text-slate-900 mt-1 block">
            {config?.whatsapp ? 'Terkonfigurasi' : 'Mode Simulasi'}
          </span>
          <span className="text-[10px] text-slate-500">
            Env: WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID
          </span>
        </div>
        <div className={`p-4 rounded-2xl border shadow-sm ${config?.email ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Email API</span>
            <Mail className="w-4 h-4 text-brand-600" />
          </div>
          <span className="text-lg font-black text-slate-900 mt-1 block">
            {config?.email ? config.emailProvider : 'Mode Simulasi'}
          </span>
          <span className="text-[10px] text-slate-500">
            Env: RESEND_API_KEY atau EMAIL_WEBHOOK_URL
          </span>
        </div>
        <div className="p-4 rounded-2xl border border-slate-200 shadow-sm bg-white">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Total Outbox</span>
            <Bell className="w-4 h-4 text-slate-400" />
          </div>
          <span className="text-lg font-black text-slate-900 mt-1 block">{notifications.length} pesan</span>
          <span className="text-[10px] text-slate-500">
            Terkirim: {notifications.filter((n) => n.status === 'Terkirim').length} • Simulasi:{' '}
            {notifications.filter((n) => n.status === 'Simulasi').length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Outbox Notifikasi</h3>
              <p className="text-xs text-slate-500 mt-0.5">Riwayat pesan otomatis dan percobaan pengiriman.</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-[10px] font-bold">
              {(['Semua', 'WhatsApp', 'Email'] as const).map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`px-2.5 py-1.5 rounded-lg transition ${
                    filter === item ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="w-9 h-9 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500">Memuat outbox...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4">Channel</th>
                    <th className="py-3 px-4">Tujuan</th>
                    <th className="py-3 px-4">Pesan</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                        Belum ada notifikasi.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition align-top">
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                          {new Date(item.dibuat).toLocaleString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.channel === 'WhatsApp' ? 'bg-emerald-50 text-emerald-700' : 'bg-brand-50 text-brand-700'
                          }`}>
                            {item.channel === 'WhatsApp' ? <MessageCircle className="w-3 h-3" /> : <Mail className="w-3 h-3" />}
                            {item.channel}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-800">{item.tujuan}</td>
                        <td className="py-3 px-4 max-w-xs">
                          {item.subjek && <span className="font-bold text-slate-900 block">{item.subjek}</span>}
                          <span className="text-slate-500 line-clamp-2">{item.pesan}</span>
                          {item.referensi && <span className="text-[10px] text-slate-400 block mt-0.5">Ref: {item.referensi}</span>}
                          {item.error && <span className="text-[10px] text-rose-500 block mt-0.5">{item.error}</span>}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${statusBadge(item.status)}`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleResend(item)}
                            disabled={sendingId === item.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold disabled:opacity-50"
                          >
                            <Send className="w-3 h-3" />
                            {sendingId === item.id ? '...' : 'Kirim Ulang'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Tes Kirim Notifikasi</h3>
            <p className="text-xs text-slate-500 mt-0.5">Verifikasi konfigurasi API sebelum produksi.</p>
          </div>

          <form onSubmit={handleTestSend} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Channel</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as 'WhatsApp' | 'Email')}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold bg-white"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Tujuan</label>
              <input
                type="text"
                required
                value={tujuan}
                onChange={(e) => setTujuan(e.target.value)}
                placeholder={channel === 'WhatsApp' ? '081234567890' : 'nama@email.com'}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
              />
            </div>
            {channel === 'Email' && (
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Subjek</label>
                <input
                  type="text"
                  value={subjek}
                  onChange={(e) => setSubjek(e.target.value)}
                  placeholder="Subjek email"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>
            )}
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Pesan</label>
              <textarea
                rows={4}
                required
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                placeholder="Isi pesan uji..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
              />
            </div>
            {testResult && (
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-600">
                {testResult}
              </div>
            )}
            <button
              type="submit"
              disabled={sendingTest}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold disabled:opacity-50"
            >
              {sendingTest ? <FlaskConical className="w-4 h-4 animate-pulse" /> : <Send className="w-4 h-4" />}
              {sendingTest ? 'Memproses...' : 'Kirim Tes'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-500 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              Tanpa kredensial, pesan dicatat sebagai simulasi.
            </div>
            <div className="flex items-center gap-1.5">
              <AlertCircle className="w-3 h-3 text-amber-500" />
              Pengiriman nyata memerlukan konfigurasi environment variable.
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-slate-400" />
              Notifikasi otomatis dipicu saat pesanan dibuat dan status berubah.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}