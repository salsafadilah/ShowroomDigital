import { createNotification, getAccounts, updateNotification } from './db';
import { AppNotification, NotificationChannel, Order, Promo } from './types';

interface NotificationInput {
  channel: NotificationChannel;
  tujuan: string;
  subjek?: string;
  pesan: string;
  referensi?: string;
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

function normalizePhone(value: string): string {
  const digits = (value || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return digits;
}

export function getNotificationConfig() {
  return {
    whatsapp: Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
    email: Boolean(process.env.RESEND_API_KEY || process.env.EMAIL_WEBHOOK_URL),
    whatsappEndpoint: Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
    emailProvider: process.env.RESEND_API_KEY ? 'Resend' : process.env.EMAIL_WEBHOOK_URL ? 'Webhook' : 'Simulasi',
  };
}

async function deliverWhatsApp(tujuan: string, pesan: string): Promise<void> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) {
    throw new Error('KONFIGURASI_BELUM_ADA');
  }
  const to = normalizePhone(tujuan);
  if (!to) throw new Error('Nomor WhatsApp tidak valid.');

  const res = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { preview_url: true, body: pesan },
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`WhatsApp API gagal (${res.status}): ${detail.slice(0, 300)}`);
  }
}

async function deliverEmail(input: NotificationInput): Promise<void> {
  if (process.env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || 'AutoShowroom <onboarding@resend.dev>',
        to: [input.tujuan],
        subject: input.subjek || 'Informasi AutoShowroom',
        text: input.pesan,
      }),
    });
    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`Email API gagal (${res.status}): ${detail.slice(0, 300)}`);
    }
    return;
  }

  if (process.env.EMAIL_WEBHOOK_URL) {
    const res = await fetch(process.env.EMAIL_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.EMAIL_WEBHOOK_TOKEN
          ? { Authorization: `Bearer ${process.env.EMAIL_WEBHOOK_TOKEN}` }
          : {}),
      },
      body: JSON.stringify({
        to: input.tujuan,
        subject: input.subjek,
        text: input.pesan,
      }),
    });
    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`Email webhook gagal (${res.status}): ${detail.slice(0, 300)}`);
    }
    return;
  }

  throw new Error('KONFIGURASI_BELUM_ADA');
}

export async function sendNotification(input: NotificationInput): Promise<AppNotification> {
  const notification = createNotification({
    channel: input.channel,
    tujuan: input.tujuan,
    subjek: input.subjek,
    pesan: input.pesan,
    referensi: input.referensi,
    status: 'Menunggu',
  });

  try {
    if (input.channel === 'WhatsApp') {
      if (!getNotificationConfig().whatsapp) {
        return (
          updateNotification(notification.id, {
            status: 'Simulasi',
            error: 'Kredensial WhatsApp Business API belum dikonfigurasi.',
          }) || notification
        );
      }
      await deliverWhatsApp(input.tujuan, input.pesan);
    } else {
      if (!getNotificationConfig().email) {
        return (
          updateNotification(notification.id, {
            status: 'Simulasi',
            error: 'Kredensial email belum dikonfigurasi.',
          }) || notification
        );
      }
      await deliverEmail(input);
    }

    return (
      updateNotification(notification.id, {
        status: 'Terkirim',
        dikirim: new Date().toISOString(),
      }) || notification
    );
  } catch (error: any) {
    if (error?.message === 'KONFIGURASI_BELUM_ADA') {
      return (
        updateNotification(notification.id, {
          status: 'Simulasi',
          error: 'Kredensial layanan notifikasi belum dikonfigurasi.',
        }) || notification
      );
    }
    return (
      updateNotification(notification.id, {
        status: 'Gagal',
        error: error?.message || 'Gagal mengirim notifikasi.',
      }) || notification
    );
  }
}

export async function notifyOrderCreated(order: Order): Promise<AppNotification[]> {
  const trackingUrl = `${SITE_URL}/akun/pesanan/${order.id}`;
  const message = `Halo ${order.customer.nama}, pesanan Anda dengan nomor ${order.nomorPesanan} untuk unit ${order.mobilNama} telah kami terima.\n\nStatus saat ini: ${order.status}.\nPantau pesanan dan kelola dokumen di: ${trackingUrl}\n\nTerima kasih telah memilih AutoShowroom.`;

  const results: AppNotification[] = [];
  results.push(
    await sendNotification({
      channel: 'WhatsApp',
      tujuan: order.customer.noHp,
      pesan: message,
      referensi: order.nomorPesanan,
    })
  );
  results.push(
    await sendNotification({
      channel: 'Email',
      tujuan: order.customer.email,
      subjek: `Pesanan ${order.nomorPesanan} diterima - AutoShowroom`,
      pesan: message,
      referensi: order.nomorPesanan,
    })
  );
  return results;
}

export async function notifyOrderStatusChanged(
  order: Order,
  previousStatus: string
): Promise<AppNotification[]> {
  if (previousStatus === order.status) return [];

  const trackingUrl = `${SITE_URL}/akun/pesanan/${order.id}`;
  const message = `Halo ${order.customer.nama}, status pesanan ${order.nomorPesanan} (${order.mobilNama}) telah diperbarui.\n\nStatus: ${order.status}\nCatatan: ${
    order.catatanAdmin || '-'
  }\n\nLihat detail: ${trackingUrl}`;

  const results: AppNotification[] = [];
  results.push(
    await sendNotification({
      channel: 'WhatsApp',
      tujuan: order.customer.noHp,
      pesan: message,
      referensi: order.nomorPesanan,
    })
  );
  results.push(
    await sendNotification({
      channel: 'Email',
      tujuan: order.customer.email,
      subjek: `Update status pesanan ${order.nomorPesanan} - ${order.status}`,
      pesan: message,
      referensi: order.nomorPesanan,
    })
  );
  return results;
}

export async function notifyPromoBroadcast(promo: Promo): Promise<AppNotification[]> {
  const accounts = getAccounts();
  if (accounts.length === 0) return [];

  const message = `Promo Spesial AutoShowroom!\n\n${promo.judul}\nKode: ${promo.kode}\nPeriode: ${promo.periodeBerlaku}\n\n${promo.deskripsi}\n\nLihat katalog: ${SITE_URL}/katalog`;

  const results: AppNotification[] = [];
  for (const account of accounts) {
    results.push(
      await sendNotification({
        channel: 'WhatsApp',
        tujuan: account.noWhatsapp,
        pesan: message,
        referensi: promo.kode,
      })
    );
    results.push(
      await sendNotification({
        channel: 'Email',
        tujuan: account.email,
        subjek: `Promo baru: ${promo.judul}`,
        pesan: message,
        referensi: promo.kode,
      })
    );
  }
  return results;
}