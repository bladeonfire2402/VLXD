import { requireAdmin } from '@/server/auth';
import { errorResponse, jsonOk } from '@/server/http';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    requireAdmin(req);
    return jsonOk({ success: true, data: { role: 'admin', authenticated: true } });
  } catch (err) {
    return errorResponse(err);
  }
}
