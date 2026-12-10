import { NextResponse } from 'next/server';
import { getCurrentAdmin } from '@/lib/auth';
import { buildSalesSummary } from '@/lib/sales';

export async function GET() {
  const admin = getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses khusus staf showroom. Silakan login.' }, { status: 401 });
  }
  if (admin.role !== 'Sales') {
    return NextResponse.json(
      { success: false, error: 'Ringkasan ini hanya tersedia untuk akun Sales.' },
      { status: 403 }
    );
  }

  try {
    return NextResponse.json({ success: true, data: buildSalesSummary(admin) });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}