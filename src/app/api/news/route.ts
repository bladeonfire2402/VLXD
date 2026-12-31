import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/server/auth';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import { createNews, listNews } from '@/server/repositories/news';

export const dynamic = 'force-dynamic';

// GET /api/news?featured=true&sort=latest|popular&limit=&includeInactive=true
export async function GET(req: Request) {
  try {
    const sp = new URL(req.url).searchParams;
    const includeInactive = sp.get('includeInactive') === 'true';
    if (includeInactive) requireAdmin(req);

    const data = await listNews({
      featured: sp.get('featured') === 'true',
      sort: sp.get('sort') === 'popular' ? 'popular' : 'latest',
      limit: Number(sp.get('limit')) || undefined,
      includeInactive,
    });
    return jsonOk({ success: true, data, total: data.length });
  } catch (err) {
    return errorResponse(err);
  }
}

// POST /api/news (Admin)
export async function POST(req: Request) {
  try {
    requireAdmin(req);
    const data = await createNews(await readJson(req));
    revalidatePath('/tin-tuc', 'layout');
    return jsonOk({ success: true, message: 'Đăng bài viết thành công.', data }, 201);
  } catch (err) {
    return errorResponse(err);
  }
}
