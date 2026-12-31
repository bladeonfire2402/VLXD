export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export class DatabaseNotConfiguredError extends AppError {
  constructor() {
    super(
      'Database chưa được cấu hình. Hãy đặt biến môi trường DATABASE_URL (Supabase).',
      503
    );
    this.name = 'DatabaseNotConfiguredError';
  }
}
