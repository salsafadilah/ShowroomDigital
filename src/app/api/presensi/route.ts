import { NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { getPresensi } from '@/lib/db';

export async function GET() {
  const denied = requireStaff();
  if (denied) return denied;
  try {
    const data = getPresensi();
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
