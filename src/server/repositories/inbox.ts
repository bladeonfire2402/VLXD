import { z } from 'zod';
import { query } from '../db';

const optionalEmail = z
  .string()
  .trim()
  .email('Email không đúng định dạng.')
  .optional()
  .or(z.literal(''));

// ===== Lời nhắn liên hệ =====
export const messageInputSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập họ tên.').max(150),
  phone: z.string().trim().min(8, 'Số điện thoại không hợp lệ.').max(30),
  email: optionalEmail,
  address: z.string().trim().max(300).optional().or(z.literal('')),
  message: z.string().trim().min(1, 'Vui lòng nhập lời nhắn.').max(2000),
});

const MESSAGE_COLS = 'id, name, phone, email, address, message, status, created_at';

export async function createMessage(input: unknown) {
  const p = messageInputSchema.parse(input);
  const res = await query(
    `INSERT INTO contact_messages (name, phone, email, address, message)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${MESSAGE_COLS}`,
    [p.name, p.phone, p.email || null, p.address || null, p.message]
  );
  return res.rows[0];
}

export async function listMessages() {
  const res = await query(
    `SELECT ${MESSAGE_COLS} FROM contact_messages ORDER BY created_at DESC LIMIT 200`
  );
  return res.rows;
}

export const messageStatusSchema = z.object({ status: z.enum(['new', 'read', 'replied']) });

export async function updateMessageStatus(id: string, input: unknown) {
  const { status } = messageStatusSchema.parse(input);
  const res = await query(
    `UPDATE contact_messages SET status = $1 WHERE id = $2 RETURNING ${MESSAGE_COLS}`,
    [status, id]
  );
  return res.rows[0] || null;
}

export async function deleteMessage(id: string): Promise<boolean> {
  const res = await query('DELETE FROM contact_messages WHERE id = $1 RETURNING id', [id]);
  return (res.rowCount ?? 0) > 0;
}

// ===== Đơn đặt hàng =====
export const orderInputSchema = z.object({
  productId: z.string().trim().optional().or(z.literal('')),
  productSlug: z.string().trim().optional().or(z.literal('')),
  productName: z.string().trim().min(1, 'Thiếu tên sản phẩm.').max(200),
  customerName: z.string().trim().min(1, 'Vui lòng nhập họ tên.').max(150),
  customerPhone: z.string().trim().min(8, 'Số điện thoại không hợp lệ.').max(30),
  customerEmail: optionalEmail,
  message: z.string().trim().min(1, 'Vui lòng nhập nội dung đặt hàng.').max(2000),
});

const ORDER_COLS = `id, product_id, product_slug, product_name, customer_name,
  customer_phone, customer_email, message, status, created_at`;

export async function createOrder(input: unknown) {
  const p = orderInputSchema.parse(input);

  // Chỉ lưu product_id nếu sản phẩm thực sự tồn tại (tránh lỗi khóa ngoại)
  let productId: string | null = p.productId || null;
  if (productId) {
    const exists = await query('SELECT 1 FROM products WHERE id = $1', [productId]);
    if (exists.rowCount === 0) productId = null;
  }

  const res = await query(
    `INSERT INTO product_orders (
       product_id, product_slug, product_name,
       customer_name, customer_phone, customer_email, message
     ) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING ${ORDER_COLS}`,
    [
      productId, p.productSlug || null, p.productName,
      p.customerName, p.customerPhone, p.customerEmail || null, p.message,
    ]
  );
  return res.rows[0];
}

export async function listOrders() {
  const res = await query(
    `SELECT ${ORDER_COLS} FROM product_orders ORDER BY created_at DESC LIMIT 200`
  );
  return res.rows;
}

export const orderStatusSchema = z.object({
  status: z.enum(['pending', 'contacted', 'completed', 'cancelled']),
});

export async function updateOrderStatus(id: string, input: unknown) {
  const { status } = orderStatusSchema.parse(input);
  const res = await query(
    `UPDATE product_orders SET status = $1 WHERE id = $2 RETURNING ${ORDER_COLS}`,
    [status, id]
  );
  return res.rows[0] || null;
}

export async function deleteOrder(id: string): Promise<boolean> {
  const res = await query('DELETE FROM product_orders WHERE id = $1 RETURNING id', [id]);
  return (res.rowCount ?? 0) > 0;
}

// ===== Thống kê cho trang Admin =====
export async function getAdminStats() {
  const [products, categories, news, orders, messages] = await Promise.all([
    query<{ total: string }>('SELECT COUNT(*)::text AS total FROM products'),
    query<{ total: string }>('SELECT COUNT(*)::text AS total FROM product_categories'),
    query<{ total: string }>('SELECT COUNT(*)::text AS total FROM news_articles'),
    query<{ total: string; pending: string }>(
      `SELECT COUNT(*)::text AS total,
              COUNT(*) FILTER (WHERE status = 'pending')::text AS pending
       FROM product_orders`
    ),
    query<{ total: string; unread: string }>(
      `SELECT COUNT(*)::text AS total,
              COUNT(*) FILTER (WHERE status = 'new')::text AS unread
       FROM contact_messages`
    ),
  ]);

  return {
    products: Number(products.rows[0]?.total || 0),
    categories: Number(categories.rows[0]?.total || 0),
    news: Number(news.rows[0]?.total || 0),
    ordersTotal: Number(orders.rows[0]?.total || 0),
    ordersPending: Number(orders.rows[0]?.pending || 0),
    messagesTotal: Number(messages.rows[0]?.total || 0),
    messagesNew: Number(messages.rows[0]?.unread || 0),
  };
}
