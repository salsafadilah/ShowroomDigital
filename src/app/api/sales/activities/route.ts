import { NextResponse } from 'next/server';
import { getCurrentAdmin } from '@/lib/auth';
import { createActivity, getActivities, getActivitiesBySales, getOrderById } from '@/lib/db';
import { SalesActivityType } from '@/lib/types';

const ACTIVITY_TYPES: SalesActivityType[] = [
  'Telepon',
  'WhatsApp',
  'Kunjungan',
  'Test Drive',
  'Negosiasi',
  'Lainnya',
];

export async function GET() {
  const admin = getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses khusus staf showroom.' }, { status: 401 });
  }
  const data =
    admin.role === 'Sales' ? getActivitiesBySales(admin.id) : getActivities();
  return NextResponse.json({ success: true, data });
}

export async function POST(request: Request) {
  const admin = getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses khusus staf showroom.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const tipe = String(body.tipe || 'Lainnya') as SalesActivityType;
    const catatan = String(body.catatan || '').trim();
    const orderId = body.orderId ? String(body.orderId) : undefined;

    if (!ACTIVITY_TYPES.includes(tipe)) {
      return NextResponse.json({ success: false, error: 'Jenis aktivitas tidak valid.' }, { status: 400 });
    }
    if (!catatan) {
      return NextResponse.json({ success: false, error: 'Catatan aktivitas wajib diisi.' }, { status: 400 });
    }
    if (orderId && !getOrderById(orderId)) {
      return NextResponse.json({ success: false, error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }

    const activity = createActivity({
      orderId,
      idSales: admin.id,
      salesHandler: admin.nama,
      tipe,
      catatan,
    });
    return NextResponse.json({ success: true, data: activity }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}