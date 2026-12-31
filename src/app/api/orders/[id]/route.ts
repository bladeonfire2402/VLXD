import { requireAdmin } from '@/server/auth';
import { AppError } from '@/server/errors';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import { deleteOrder, updateOrderStatus } from '@/server/repositories/inbox';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/orders/:id (Admin)
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { id } = await params;
    const data = await updateOrderStatus(id, await readJson(req));
    if (!data) throw new AppError('Không tìm thấy đơn hàng.', 404);
    return jsonOk({ success: true, message: 'Cập nhật trạng thái đơn hàng thành công.', data });
  } catch (err) {
    return errorResponse(err);
  }
}

// DELETE /api/orders/:id (Admin)
export async function DELETE(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { id } = await params;
    if (!(await deleteOrder(id))) throw new AppError('Không tìm thấy đơn hàng để xóa.', 404);
    return jsonOk({ success: true, message: 'Xóa đơn hàng thành công.' });
  } catch (err) {
    return errorResponse(err);
  }
}
