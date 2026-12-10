import { NextResponse } from 'next/server';
import { getCurrentAccount } from '@/lib/auth';
import { addWishlist, getCarById, getWishlistByAccount, removeWishlist } from '@/lib/db';

function withCar(idAkun: string) {
  return getWishlistByAccount(idAkun)
    .map((item) => ({ ...item, car: getCarById(item.idMobil) || null }))
    .filter((item) => item.car);
}

export async function GET() {
  const account = getCurrentAccount();
  if (!account) {
    return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }
  return NextResponse.json({ success: true, data: withCar(account.id) });
}

export async function POST(request: Request) {
  const account = getCurrentAccount();
  if (!account) {
    return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const idMobil = String(body.idMobil || '');
    if (!idMobil) {
      return NextResponse.json({ success: false, error: 'Unit mobil wajib dipilih.' }, { status: 400 });
    }
    const item = addWishlist(account.id, idMobil);
    if (!item) {
      return NextResponse.json({ success: false, error: 'Mobil tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: withCar(account.id) }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const account = getCurrentAccount();
  if (!account) {
    return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const idMobil = String(body.idMobil || '');
    const removed = removeWishlist(account.id, idMobil);
    if (!removed) {
      return NextResponse.json({ success: false, error: 'Unit tidak ada di wishlist.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: withCar(account.id) });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}