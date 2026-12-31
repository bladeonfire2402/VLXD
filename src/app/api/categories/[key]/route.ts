import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/server/auth';
import { AppError } from '@/server/errors';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import {
  deleteCategory,
  getCategoryBySlug,
  updateCategory,
} from '@/server/repositories/categories';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ key: string }> };

// GET /api/categories/:slug
export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { key } = await params;
    const data = await getCategoryBySlug(key);
    if (!data) throw new AppError('Không tìm thấy danh mục sản phẩm.', 404);
    return jsonOk({ success: true, data });
  } catch (err) {
    return errorResponse(err);
  }
}

// PUT /api/categories/:id (Admin)
export async function PUT(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { key } = await params;
    const data = await updateCategory(key, await readJson(req));
    if (!data) throw new AppError('Không tìm thấy danh mục.', 404);
    revalidatePath('/san-pham', 'layout');
    return jsonOk({ success: true, message: 'Cập nhật danh mục thành công.', data });
  } catch (err) {
    return errorResponse(err);
  }
}

// DELETE /api/categories/:id (Admin)
export async function DELETE(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { key } = await params;
    if (!(await deleteCategory(key))) throw new AppError('Không tìm thấy danh mục để xóa.', 404);
    revalidatePath('/san-pham', 'layout');
    return jsonOk({ success: true, message: 'Xóa danh mục thành công.' });
  } catch (err) {
    return errorResponse(err);
  }
}
