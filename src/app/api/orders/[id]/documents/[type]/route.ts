import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { getCurrentAccount, getCurrentAdmin } from '@/lib/auth';
import { getOrderById } from '@/lib/db';
import { OrderDocuments } from '@/lib/types';

const DOCUMENT_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf',
};

const DOCUMENT_KEYS: Array<keyof OrderDocuments> = ['ktp', 'fotoRumah', 'tagihanListrik', 'slipGaji'];

function normalizeName(value: string | undefined): string {
  return (value || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function canAccessDocument(
  order: NonNullable<ReturnType<typeof getOrderById>>,
  staff: ReturnType<typeof getCurrentAdmin>,
  account: ReturnType<typeof getCurrentAccount>
): boolean {
  if (staff) {
    if (staff.role === 'Super Admin' || staff.role === 'Kasir') return true;
    if (staff.role === 'Sales') {
      if (order.idSales) return order.idSales === staff.id;
      return normalizeName(order.salesHandler) === normalizeName(staff.nama);
    }
    return false;
  }
  if (account) {
    return Boolean(order.idAkun) && order.idAkun === account.id;
  }
  return false;
}

export async function GET(
  request: Request,
  { params }: { params: { id: string; type: string } }
) {
  const staff = getCurrentAdmin();
  const account = getCurrentAccount();

  if (!staff && !account) {
    return NextResponse.json(
      { success: false, error: 'Silakan login untuk melihat dokumen.' },
      { status: 401 }
    );
  }

  const documentType = params.type as keyof OrderDocuments;
  if (!DOCUMENT_KEYS.includes(documentType)) {
    return NextResponse.json({ success: false, error: 'Jenis dokumen tidak valid.' }, { status: 400 });
  }

  const order = getOrderById(params.id);
  if (!order) {
    return NextResponse.json({ success: false, error: 'Pesanan tidak ditemukan.' }, { status: 404 });
  }
  if (!canAccessDocument(order, staff, account)) {
    return NextResponse.json(
      { success: false, error: 'Anda tidak memiliki akses ke dokumen pesanan ini.' },
      { status: 403 }
    );
  }

  const stored = order.dokumen?.[documentType];
  if (!stored) {
    return NextResponse.json({ success: false, error: 'Dokumen belum diunggah.' }, { status: 404 });
  }

  if (stored.startsWith('http://') || stored.startsWith('https://')) {
    return NextResponse.redirect(stored);
  }

  const root = process.cwd();
  let baseDir = '';
  let relativePath = '';

  if (stored.startsWith('/uploads/')) {
    baseDir = path.join(root, 'public', 'uploads');
    relativePath = stored.replace(/^\/uploads\//, '');
  } else if (stored.startsWith('uploads/')) {
    baseDir = path.join(root, 'public', 'uploads');
    relativePath = stored.replace(/^uploads\//, '');
  } else if (stored.startsWith('orders/')) {
    baseDir = path.join(root, 'data', 'uploads');
    relativePath = stored;
  } else {
    // Data lama berupa nama file contoh tanpa file fisik.
    return NextResponse.json(
      { success: false, error: 'File dokumen tidak tersedia di server.' },
      { status: 404 }
    );
  }

  const resolvedBase = path.resolve(baseDir);
  const filePath = path.resolve(baseDir, relativePath);
  if (!filePath.startsWith(`${resolvedBase}${path.sep}`)) {
    return NextResponse.json({ success: false, error: 'Path dokumen tidak valid.' }, { status: 400 });
  }
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return NextResponse.json({ success: false, error: 'File dokumen tidak ditemukan.' }, { status: 404 });
  }

  const extension = path.extname(filePath).replace('.', '').toLowerCase();
  const mime = DOCUMENT_MIME[extension] || 'application/octet-stream';
  const fileName = path.basename(filePath).replace(/"/g, '');
  const download = new URL(request.url).searchParams.get('download') === '1';

  return new NextResponse(new Uint8Array(fs.readFileSync(filePath)), {
    headers: {
      'Content-Type': mime,
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${fileName}"`,
      'Cache-Control': 'private, no-store, max-age=0',
    },
  });
}