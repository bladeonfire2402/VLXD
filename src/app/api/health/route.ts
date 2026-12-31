import { serverEnv } from '@/server/env';
import { query } from '@/server/db';
import { jsonOk } from '@/server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!serverEnv.isDbConfigured) {
    return jsonOk({
      success: true,
      status: 'ok',
      database: 'not_configured',
      message: 'Chưa cấu hình DATABASE_URL.',
    });
  }

  try {
    const res = await query<{ now: string }>('SELECT NOW()::text AS now');
    return jsonOk({ success: true, status: 'ok', database: 'connected', dbTime: res.rows[0]?.now });
  } catch (err) {
    return jsonOk(
      {
        success: false,
        status: 'degraded',
        database: 'error',
        message: err instanceof Error ? err.message : 'Không kết nối được Database.',
      },
      503
    );
  }
}
