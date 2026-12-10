import { NextResponse } from 'next/server';
import { getCurrentAdmin } from '@/lib/auth';
import { getOrderById, updateOrderCrm } from '@/lib/db';
import { PipelineStage } from '@/lib/types';

const PIPELINE_STAGES: PipelineStage[] = ['Baru', 'Follow-up', 'Negosiasi', 'Closing', 'Lost'];

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Akses khusus staf showroom.' }, { status: 401 });
  }

  try {
    const order = getOrderById(params.id);
    if (!order) {
      return NextResponse.json({ success: false, error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }
    if (admin.role === 'Sales' && order.idSales && order.idSales !== admin.id) {
      return NextResponse.json(
        { success: false, error: 'Pesanan ini ditangani sales lain.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const pipelineStage =
      body.pipelineStage !== undefined ? (String(body.pipelineStage) as PipelineStage) : undefined;
    if (pipelineStage && !PIPELINE_STAGES.includes(pipelineStage)) {
      return NextResponse.json({ success: false, error: 'Stage pipeline tidak valid.' }, { status: 400 });
    }

    const nextFollowUp =
      body.nextFollowUp === undefined
        ? undefined
        : body.nextFollowUp
        ? String(body.nextFollowUp)
        : null;

    const updated = updateOrderCrm(order.id, {
      pipelineStage,
      nextFollowUp,
      followUpNote: body.followUpNote !== undefined ? String(body.followUpNote) : undefined,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}