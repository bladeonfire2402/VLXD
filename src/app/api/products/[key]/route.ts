import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/server/auth';
import { AppError } from '@/server/errors';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import {
  deleteProduct,
  getProductBySlug,
  updateProduct,
} from '@/server/repositories/products';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ key: string }> };

// GET /api/products/:slug
export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { key } = await params;
    const data = await getProductBySlug(key);
    if (!data) throw new AppError('Không tìm thấy sản phẩm.', 404);
    return jsonOk({ success: true, data });
  } catch (err) {
    return errorResponse(err);
  }
}

// PUT /api/products/:id (Admin)
export async function PUT(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { key } = await params;
    const data = await updateProduct(key, await readJson(req));
    if (!data) throw new AppError('Không tìm thấy sản phẩm để cập nhật.', 404);
    revalidatePath('/san-pham', 'layout');
    return jsonOk({ success: true, message: 'Cập nhật sản phẩm thành công.', data });
  } catch (err) {
    return errorResponse(err);
  }
}

// DELETE /api/products/:id (Admin)
export async function DELETE(req: Request, { params }: Ctx) {
  try {
    requireAdmin(req);
    const { key } = await params;
    if (!(await deleteProduct(key))) throw new AppError('Không tìm thấy sản phẩm để xóa.', 404);
    revalidatePath('/san-pham', 'layout');
    return jsonOk({ success: true, message: 'Xóa sản phẩm thành công.' });
  } catch (err) {
    return errorResponse(err);
  }
}
