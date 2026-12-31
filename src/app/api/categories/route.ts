import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/server/auth';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import { createCategory, listCategories } from '@/server/repositories/categories';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return jsonOk({ success: true, data: await listCategories() });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    requireAdmin(req);
    const data = await createCategory(await readJson(req));
    revalidatePath('/san-pham', 'layout');
    return jsonOk({ success: true, message: 'Tạo danh mục thành công.', data }, 201);
  } catch (err) {
    return errorResponse(err);
  }
}
