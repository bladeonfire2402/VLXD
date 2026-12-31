import { Pool, QueryResult, QueryResultRow } from 'pg';
import { serverEnv } from './env';
import { DatabaseNotConfiguredError } from './errors';

// Giữ 1 pool duy nhất (tránh tạo nhiều kết nối khi hot-reload hoặc serverless)
const globalForDb = globalThis as unknown as { __vlxdPool?: Pool };

export function getPool(): Pool {
  if (!serverEnv.isDbConfigured) {
    throw new DatabaseNotConfiguredError();
  }

  if (!globalForDb.__vlxdPool) {
    const url = serverEnv.DATABASE_URL;
    const isLocal = url.includes('localhost') || url.includes('127.0.0.1');

    const pool = new Pool({
      connectionString: url,
      ssl: serverEnv.DB_SSL && !isLocal ? { rejectUnauthorized: false } : false,
      max: process.env.VERCEL ? 2 : 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      allowExitOnIdle: true,
    });

    pool.on('error', (err) => {
      console.error('[DB Pool Error]', err.message);
    });

    globalForDb.__vlxdPool = pool;
  }

  return globalForDb.__vlxdPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}

export async function closePool(): Promise<void> {
  if (globalForDb.__vlxdPool) {
    await globalForDb.__vlxdPool.end();
    globalForDb.__vlxdPool = undefined;
  }
}
