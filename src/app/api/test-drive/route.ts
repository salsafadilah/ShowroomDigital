import { NextResponse } from 'next/server';
import { getCurrentAccount } from '@/lib/auth';
import { createTestDrive, getCarById, getTestDrivesByAccount } from '@/lib/db';

export async function GET() {
  const account = getCurrentAccount();
  if (!account) {
    return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }
  return NextResponse.json({ success: true, data: getTestDrivesByAccount(account.id) });
}

export async function POST(request: Request) {
  const account = getCurrentAccount();
  if (!account) {
    return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const idMobil = String(body.idMobil || '');
    const tanggal = String(body.tanggal || '');
    const jam = String(body.jam || '');
    const catatan = body.catatan ? String(body.catatan) : undefined;

    if (!idMobil || !tanggal || !jam) {
      return NextResponse.json(
        { success: false, error: 'Unit, tanggal, dan jam test drive wajib diisi.' },
        { status: 400 }
      );
    }

    const car = getCarById(idMobil);
    if (!car) {
      return NextResponse.json({ success: false, error: 'Mobil tidak ditemukan.' }, { status: 404 });
    }

    const requested = new Date(`${tanggal}T${jam}:00`);
    if (isNaN(requested.getTime()) || requested.getTime() < Date.now()) {
      return NextResponse.json(
        { success: false, error: 'Jadwal test drive harus di masa depan.' },
        { status: 400 }
      );
    }

    const testDrive = createTestDrive({
      idAkun: account.id,
      nama: account.nama,
      noHp: account.noWhatsapp,
      email: account.email,
      idMobil: car.id,
      mobilNama: car.nama,
      tanggal,
      jam,
      catatan,
    });

    return NextResponse.json({ success: true, data: testDrive }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}