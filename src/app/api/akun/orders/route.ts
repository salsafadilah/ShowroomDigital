import { NextResponse } from 'next/server';
import { getCurrentAccount } from '@/lib/auth';
import { getOrdersByAccount } from '@/lib/db';

export async function GET() {
  const account = getCurrentAccount();
  if (!account) {
    return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }
  try {
    return NextResponse.json({ success: true, data: getOrdersByAccount(account.id) });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}