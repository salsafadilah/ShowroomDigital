import { NextResponse } from 'next/server';
import { requireRoles } from '@/lib/auth';
import { getNotifications } from '@/lib/db';
import { getNotificationConfig, sendNotification } from '@/lib/notifications';
import { NotificationChannel } from '@/lib/types';

export async function GET() {
  const denied = requireRoles(['Super Admin', 'Kasir']);
  if (denied) return denied;
  return NextResponse.json({
    success: true,
    data: getNotifications(),
    config: getNotificationConfig(),
  });
}

export async function POST(request: Request) {
  const denied = requireRoles(['Super Admin', 'Kasir']);
  if (denied) return denied;

  try {
    const body = await request.json();

    if (body.id) {
      const existing = getNotifications().find((item) => item.id === body.id);
      if (!existing) {
        return NextResponse.json({ success: false, error: 'Notifikasi tidak ditemukan.' }, { status: 404 });
      }
      const sent = await sendNotification({
        channel: existing.channel,
        tujuan: existing.tujuan,
        subjek: existing.subjek,
        pesan: existing.pesan,
        referensi: existing.referensi,
      });
      return NextResponse.json({ success: true, data: sent });
    }

    const channel = String(body.channel || '') as NotificationChannel;
    const tujuan = String(body.tujuan || '').trim();
    const pesan = String(body.pesan || '').trim();
    if (!['WhatsApp', 'Email'].includes(channel) || !tujuan || !pesan) {
      return NextResponse.json(
        { success: false, error: 'Channel, tujuan, dan pesan wajib diisi.' },
        { status: 400 }
      );
    }

    const sent = await sendNotification({
      channel,
      tujuan,
      subjek: body.subjek ? String(body.subjek) : undefined,
      pesan,
      referensi: body.referensi ? String(body.referensi) : undefined,
    });
    return NextResponse.json({ success: true, data: sent }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}