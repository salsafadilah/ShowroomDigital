import { NextResponse } from 'next/server';
import { getCurrentAdmin } from '@/lib/auth';
import { getTestDrives, updateTestDriveStatus } from '@/lib/db';
import { TestDriveStatus } from '@/lib/types';

const STATUSES: TestDriveStatus[] = [
  'Menunggu Konfirmasi',
  'Dijadwalkan',
  'Selesai',
  'Dibatalkan',
];

export async function GET() {
  const admin = getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses khusus staf showroom.' }, { status: 401 });
  }
  const data = getTestDrives().sort(
    (a, b) => new Date(b.dibuat).getTime() - new Date(a.dibuat).getTime()
  );
  return NextResponse.json({ success: true, data });
}

export async function PATCH(request: Request) {
  const admin = getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses khusus staf showroom.' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const id = String(body.id || '');
    const status = String(body.status || '') as TestDriveStatus;
    if (!id || !STATUSES.includes(status)) {
      return NextResponse.json({ success: false, error: 'Data test drive tidak valid.' }, { status: 400 });
    }
    const updated = updateTestDriveStatus(id, status);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Test drive tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}