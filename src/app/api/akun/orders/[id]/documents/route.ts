import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { getCurrentAccount } from '@/lib/auth';
import { getOrderById, updateOrderDocuments } from '@/lib/db';
import { OrderDocuments } from '@/lib/types';

const DOCUMENT_FIELDS: Array<keyof OrderDocuments> = ['ktp', 'fotoRumah', 'tagihanListrik', 'slipGaji'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const account = getCurrentAccount();
  if (!account) {
    return NextResponse.json({ success: false, error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }

  try {
    const order = getOrderById(params.id);
    if (!order || order.idAkun !== account.id) {
      return NextResponse.json({ success: false, error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }

    const formData = await request.formData();
    const documentType = String(formData.get('documentType') || '') as keyof OrderDocuments;
    const file = formData.get('file');

    if (!DOCUMENT_FIELDS.includes(documentType)) {
      return NextResponse.json({ success: false, error: 'Jenis dokumen tidak valid.' }, { status: 400 });
    }
    if (!file || typeof file === 'string') {
      return NextResponse.json({ success: false, error: 'File dokumen wajib dipilih.' }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ success: false, error: 'Ukuran file maksimal 5 MB.' }, { status: 400 });
    }
    if (!/^(image\/|application\/pdf)/.test(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Format file harus gambar atau PDF.' },
        { status: 400 }
      );
    }

    const safeName = (file.name || 'dokumen')
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '-')
      .replace(/-+/g, '-');
    const fileName = `${documentType}-${Date.now()}-${safeName}`;
    const uploadDir = path.join(process.cwd(), 'data', 'uploads', 'orders', order.id);
    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));

    const storedPath = `orders/${order.id}/${fileName}`;
    const updated = updateOrderDocuments(order.id, { [documentType]: storedPath });
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}