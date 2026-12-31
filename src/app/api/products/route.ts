import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/server/auth';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import { createProduct, listProducts } from '@/server/repositories/products';

export const dynamic = 'force-dynamic';

// GET /api/products?category=&featured=true&q=&limit=&includeInactive=true
export async function GET(req: Request) {
  try {
    const sp = new URL(req.url).searchParams;
    const includeInactive = sp.get('includeInactive') === 'true';
    if (includeInactive) requireAdmin(req);

    const data = await listProducts({
      category: sp.get('category')?.trim() || undefined,
      featured: sp.get('featured') === 'true',
      q: sp.get('q')?.trim() || undefined,
      limit: Number(sp.get('limit')) || undefined,
      includeInactive,
    });
    return jsonOk({ success: true, data, total: data.length });
  } catch (err) {
    return errorResponse(err);
  }
}

// POST /api/products (Admin)
export async function POST(req: Request) {
  try {
    requireAdmin(req);
    const data = await createProduct(await readJson(req));
    revalidatePath('/san-pham', 'layout');
    return jsonOk({ success: true, message: 'Thêm sản phẩm thành công.', data }, 201);
  } catch (err) {
    return errorResponse(err);
  }
}
