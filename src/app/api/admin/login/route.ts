import { z } from 'zod';
import { checkAdminPassword, createAdminToken } from '@/server/auth';
import { errorResponse, jsonOk, readJson } from '@/server/http';

export const dynamic = 'force-dynamic';

const loginSchema = z.object({
  password: z.string().min(1, 'Vui lòng nhập mật khẩu quản trị.'),
});

export async function POST(req: Request) {
  try {
    const { password } = loginSchema.parse(await readJson(req));
    if (!checkAdminPassword(password)) {
      return jsonOk({ success: false, message: 'Mật khẩu quản trị không chính xác.' }, 401);
    }
    return jsonOk({
      success: true,
      message: 'Đăng nhập quản trị thành công.',
      data: { token: createAdminToken() },
    });
  } catch (err) {
    return errorResponse(err);
  }
}
