import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { AppError } from './errors';

interface PgLikeError {
  code?: string;
}

export function jsonOk<T>(body: T, status = 200) {
  return NextResponse.json(body, { status });
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new AppError('Dữ liệu gửi lên không phải JSON hợp lệ.', 400);
  }
}

export function errorResponse(err: unknown) {
  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        message: 'Dữ liệu gửi lên không hợp lệ.',
        errors: err.errors.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  if (err instanceof AppError) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: err.statusCode }
    );
  }

  const pgErr = err as PgLikeError;
  if (pgErr?.code === '23505') {
    return NextResponse.json(
      { success: false, message: 'Dữ liệu bị trùng lặp (slug hoặc mã đã tồn tại).' },
      { status: 409 }
    );
  }
  if (pgErr?.code === '23503') {
    return NextResponse.json(
      {
        success: false,
        message: 'Không thể thực hiện vì dữ liệu đang được liên kết bởi bản ghi khác.',
      },
      { status: 409 }
    );
  }

  console.error('[API Error]', err);
  return NextResponse.json(
    { success: false, message: 'Đã có lỗi xảy ra phía server.' },
    { status: 500 }
  );
}
