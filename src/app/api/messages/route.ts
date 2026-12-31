import { requireAdmin } from '@/server/auth';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import { createMessage, listMessages } from '@/server/repositories/inbox';

export const dynamic = 'force-dynamic';

// POST /api/messages (khách gửi form Liên hệ)
export async function POST(req: Request) {
  try {
    const data = await createMessage(await readJson(req));
    return jsonOk(
      {
        success: true,
        message: 'Gửi tin nhắn thành công! Chúng tôi sẽ liên hệ lại sớm nhất.',
        data,
      },
      201
    );
  } catch (err) {
    return errorResponse(err);
  }
}

// GET /api/messages (Admin)
export async function GET(req: Request) {
  try {
    requireAdmin(req);
    const data = await listMessages();
    return jsonOk({ success: true, data, total: data.length });
  } catch (err) {
    return errorResponse(err);
  }
}
