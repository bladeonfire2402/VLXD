import crypto from 'crypto';
import { serverEnv } from './env';
import { AppError } from './errors';

interface AdminTokenPayload {
  role: 'admin';
  iat: number;
  exp: number;
}

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 ngày

function assertAdminConfigured() {
  if (!serverEnv.ADMIN_PASSWORD || !serverEnv.ADMIN_TOKEN_SECRET) {
    throw new AppError(
      'Trang quản trị chưa được cấu hình (thiếu ADMIN_PASSWORD hoặc ADMIN_TOKEN_SECRET).',
      503
    );
  }
}

function sign(encoded: string): string {
  return crypto
    .createHmac('sha256', serverEnv.ADMIN_TOKEN_SECRET)
    .update(encoded)
    .digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export function checkAdminPassword(password: string): boolean {
  assertAdminConfigured();
  return safeEqual(password, serverEnv.ADMIN_PASSWORD);
}

export function createAdminToken(): string {
  assertAdminConfigured();
  const now = Date.now();
  const payload: AdminTokenPayload = { role: 'admin', iat: now, exp: now + TOKEN_TTL_MS };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!safeEqual(sig, sign(encoded))) return false;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as AdminTokenPayload;
    return payload.role === 'admin' && typeof payload.exp === 'number' && Date.now() < payload.exp;
  } catch {
    return false;
  }
}

export function requireAdmin(req: Request): void {
  assertAdminConfigured();
  const header = req.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || !verifyAdminToken(token)) {
    throw new AppError(
      'Phiên đăng nhập quản trị không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.',
      401
    );
  }
}
