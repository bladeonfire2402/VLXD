import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/server/auth';
import { AppError } from '@/server/errors';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import { deleteNews, getNewsBySlug, updateNews } from '@/server/repositories/news';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ key: string }> };

// GET /api/news/:slug (tự tăng lượt xem)
export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { key } = await params;
    const data = await getNewsBySlug(key, { incrementView: true });
    if (!data) throw new AppError('Không tìm thấy bài viết.', 404);
    return jsonOk({ success: true, data });
  } catch (err) {
    return errorResponse(err);
  }
}

// PUT /api/news/:id (Admin)
export async function PUT(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { key } = await params;
    const data = await updateNews(key, await readJson(req));
    if (!data) throw new AppError('Không tìm thấy bài viết để cập nhật.', 404);
    revalidatePath('/tin-tuc', 'layout');
    return jsonOk({ success: true, message: 'Cập nhật bài viết thành công.', data });
  } catch (err) {
    return errorResponse(err);
  }
}

// DELETE /api/news/:id (Admin)
export async function DELETE(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { key } = await params;
    if (!(await deleteNews(key))) throw new AppError('Không tìm thấy bài viết để xóa.', 404);
    revalidatePath('/tin-tuc', 'layout');
    return jsonOk({ success: true, message: 'Xóa bài viết thành công.' });
  } catch (err) {
    return errorResponse(err);
  }
}
