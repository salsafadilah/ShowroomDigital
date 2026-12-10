import { requireRoles } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { getPromos, createPromo } from '@/lib/db';
import { notifyPromoBroadcast } from '@/lib/notifications';

export async function GET() {
  try {
    const promos = getPromos();
    return NextResponse.json({ success: true, data: promos });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const denied = requireRoles(['Super Admin']);
  if (denied) return denied;
  try {
    const body = await request.json();
    const { kirimNotifikasi, ...promoData } = body;
    const promo = createPromo(promoData);
    if (kirimNotifikasi) {
      try {
        await notifyPromoBroadcast(promo);
      } catch (notificationError) {
        console.error('Gagal mengirim broadcast promo:', notificationError);
      }
    }
    return NextResponse.json({ success: true, data: promo }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

