import { requireAdmin } from '@/server/auth';
import { AppError } from '@/server/errors';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import { deleteMessage, updateMessageStatus } from '@/server/repositories/inbox';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/messages/:id (Admin)
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { id } = await params;
    const data = await updateMessageStatus(id, await readJson(req));
    if (!data) throw new AppError('Không tìm thấy lời nhắn.', 404);
    return jsonOk({ success: true, message: 'Cập nhật trạng thái lời nhắn thành công.', data });
  } catch (err) {
    return errorResponse(err);
  }
}

// DELETE /api/messages/:id (Admin)
export async function DELETE(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { id } = await params;
    if (!(await deleteMessage(id))) throw new AppError('Không tìm thấy lời nhắn để xóa.', 404);
    return jsonOk({ success: true, message: 'Xóa lời nhắn thành công.' });
  } catch (err) {
    return errorResponse(err);
  }
}
