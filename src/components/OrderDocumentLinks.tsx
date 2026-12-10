import React from 'react';
import { Download, ExternalLink, FileCheck2, XCircle } from 'lucide-react';
import { OrderDocuments } from '@/lib/types';

interface OrderDocumentLinksProps {
  orderId: string;
  dokumen?: OrderDocuments;
}

const DOCUMENTS: Array<{ key: keyof OrderDocuments; label: string }> = [
  { key: 'ktp', label: '1. KTP Pemohon' },
  { key: 'fotoRumah', label: '2. Foto Rumah & Alamat' },
  { key: 'tagihanListrik', label: '3. Tagihan Listrik' },
  { key: 'slipGaji', label: '4. Slip Gaji / Rekening' },
];

function isViewable(value?: string): boolean {
  if (!value) return false;
  return (
    value.startsWith('/uploads/') ||
    value.startsWith('uploads/') ||
    value.startsWith('orders/') ||
    value.startsWith('http://') ||
    value.startsWith('https://')
  );
}

export default function OrderDocumentLinks({ orderId, dokumen }: OrderDocumentLinksProps) {
  return (
    <div className="space-y-1.5 text-[11px]">
      {DOCUMENTS.map((doc) => {
        const value = dokumen?.[doc.key];
        const viewable = isViewable(value);
        return (
          <div
            key={doc.key}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 bg-slate-50 rounded-lg border border-slate-100"
          >
            <span className="font-medium text-slate-700">{doc.label}</span>

            {!value ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">
                <XCircle className="w-3 h-3" />
                Belum diunggah
              </span>
            ) : viewable ? (
              <div className="flex items-center gap-1.5">
                <a
                  href={`/api/orders/${orderId}/documents/${doc.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold transition"
                >
                  <ExternalLink className="w-3 h-3" />
                  Lihat
                </a>
                <a
                  href={`/api/orders/${orderId}/documents/${doc.key}?download=1`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
                >
                  <Download className="w-3 h-3" />
                  Unduh
                </a>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
                <FileCheck2 className="w-3 h-3 text-slate-400" />
                Terdaftar (tanpa file)
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}