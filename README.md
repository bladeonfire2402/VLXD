# VLXD Anh Tuấn

Website công ty VLXD Anh Tuấn: Next.js (Frontend + API) và Database PostgreSQL trên Supabase.

## Chạy trên máy

1. Cài thư viện: `npm install`
2. Tạo file `.env.local` theo mẫu `.env.example` (điền `DATABASE_URL` của Supabase).
3. Lần đầu tạo bảng và dữ liệu: `npm run db:init` rồi `npm run db:seed`
4. Chạy web: `npm run dev` rồi mở http://localhost:3000 (trang quản trị: `/admin`)

## Cấu trúc

- `src/app/api/*`: API (sản phẩm, danh mục, tin tức, liên hệ, đặt hàng, quản trị)
- `src/server/*`: kết nối Database, xác thực quản trị, truy vấn dữ liệu
- `src/screens/Admin`: giao diện trang quản trị
- `scripts/db/*`: tạo bảng (`schema.sql`) và dữ liệu mẫu (`seed.ts`)

## Biến môi trường trên Vercel

| Biến | Ghi chú |
|---|---|
| `DATABASE_URL` | Chuỗi Supabase, nên dùng Transaction pooler (port `6543`) |
| `DB_SSL` | `true` |
| `ADMIN_PASSWORD` | Mật khẩu đăng nhập `/admin` |
| `ADMIN_TOKEN_SECRET` | Chuỗi ngẫu nhiên dài, dùng để ký phiên đăng nhập |

Nếu chưa có `DATABASE_URL`, web vẫn hiển thị bằng dữ liệu mẫu nhưng form Liên hệ, Đặt hàng và trang quản trị sẽ không hoạt động.
