import { requireAdmin } from '@/server/auth';
import { errorResponse, jsonOk } from '@/server/http';
import { getAdminStats } from '@/server/repositories/inbox';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    requireAdmin(req);
    return jsonOk({ success: true, data: await getAdminStats() });
  } catch (err) {
    return errorResponse(err);
  }
}
