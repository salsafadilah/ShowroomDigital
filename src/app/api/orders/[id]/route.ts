import { requireStaff } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { getAdminByName, getOrderById, updateOrderCrm, updateOrderStatus } from '@/lib/db';
import { notifyOrderStatusChanged } from '@/lib/notifications';

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const order = getOrderById(params.id);
  if (!order) {
    return NextResponse.json({ success: false, message: 'Pesanan tidak ditemukan' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: order });
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const denied = requireStaff();
  if (denied) return denied;
  try {
    const body = await request.json();
    const previous = getOrderById(params.id);

    let resolvedIdSales: string | undefined = body.idSales;
    if (resolvedIdSales === undefined && body.salesHandler !== undefined) {
      const handler = String(body.salesHandler || '').trim();
      resolvedIdSales =
        !handler || handler === 'Tim Sales Showroom' ? '' : getAdminByName(handler)?.id || '';
    }

    const updated = updateOrderStatus(
      params.id,
      body.status,
      body.catatanAdmin,
      body.salesHandler,
      resolvedIdSales
    );
    if (!updated) {
      return NextResponse.json({ success: false, message: 'Pesanan tidak ditemukan' }, { status: 404 });
    }

    if (previous && previous.status !== updated.status) {
      try {
        await notifyOrderStatusChanged(updated, previous.status);
      } catch (notificationError) {
        console.error('Gagal mengirim notifikasi perubahan status:', notificationError);
      }
    }

    const validStages = ['Baru', 'Follow-up', 'Negosiasi', 'Closing', 'Lost'];
    const nextStage =
      body.pipelineStage !== undefined && validStages.includes(String(body.pipelineStage))
        ? body.pipelineStage
        : undefined;

    let result = updated;
    if (
      nextStage !== undefined ||
      body.nextFollowUp !== undefined ||
      body.followUpNote !== undefined
    ) {
      result =
        updateOrderCrm(updated.id, {
          pipelineStage: nextStage,
          nextFollowUp:
            body.nextFollowUp === undefined
              ? undefined
              : body.nextFollowUp
              ? String(body.nextFollowUp)
              : null,
          followUpNote:
            body.followUpNote !== undefined ? String(body.followUpNote) : undefined,
        }) || updated;
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

