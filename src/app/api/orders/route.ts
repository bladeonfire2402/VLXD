import { requireAdmin } from '@/server/auth';
import { errorResponse, jsonOk, readJson } from '@/server/http';
import { createOrder, listOrders } from '@/server/repositories/inbox';

export const dynamic = 'force-dynamic';

// POST /api/orders (khách gửi form Đặt hàng)
export async function POST(req: Request) {
  try {
    const data = await createOrder(await readJson(req));
    return jsonOk(
      {
        success: true,
        message: 'Đặt hàng thành công! Chúng tôi sẽ liên hệ lại sớm nhất.',
        data,
      },
      201
    );
  } catch (err) {
    return errorResponse(err);
  }
}

// GET /api/orders (Admin)
export async function GET(req: Request) {
  try {
    requireAdmin(req);
    const data = await listOrders();
    return jsonOk({ success: true, data, total: data.length });
  } catch (err) {
    return errorResponse(err);
  }
}
