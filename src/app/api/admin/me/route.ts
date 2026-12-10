import { NextResponse } from 'next/server';
import { getCurrentAdmin, toPublicAdmin } from '@/lib/auth';

export async function GET() {
  const admin = getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ success: true, data: toPublicAdmin(admin) });
}

