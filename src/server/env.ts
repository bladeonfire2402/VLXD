// Biến môi trường phía server (KHÔNG import file này vào Client Component)
const rawDatabaseUrl = (process.env.DATABASE_URL || '').trim();
const isDev = process.env.NODE_ENV !== 'production';

export const serverEnv = {
  DATABASE_URL: rawDatabaseUrl,
  DB_SSL: process.env.DB_SSL !== 'false',
  // Production bắt buộc phải đặt ADMIN_PASSWORD, nếu không trang /admin sẽ bị khóa
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || (isDev ? 'admin123' : ''),
  ADMIN_TOKEN_SECRET:
    process.env.ADMIN_TOKEN_SECRET || (isDev ? 'vlxd-dev-secret' : ''),
  isDbConfigured: Boolean(rawDatabaseUrl) && !rawDatabaseUrl.includes('['),
};
