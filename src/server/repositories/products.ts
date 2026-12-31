import crypto from 'crypto';
import { z } from 'zod';
import { query } from '../db';

interface ProductRow {
  id: string;
  slug: string;
  category_slug: string;
  category_name: string;
  name: string;
  thumbnail: string;
  images: string[];
  details: string;
  tags: string[];
  price: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface ProductDTO {
  id: string;
  slug: string;
  categorySlug: string;
  category: string;
  name: string;
  thumbnail: string;
  images: string[];
  details: string;
  tags: string[];
  price?: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export const productInputSchema = z.object({
  id: z.string().trim().min(1).max(100).optional(),
  name: z.string().trim().min(1, 'Vui lòng nhập tên sản phẩm.').max(200),
  slug: z.string().trim().min(1, 'Vui lòng nhập slug sản phẩm.').max(200),
  categorySlug: z.string().trim().min(1, 'Vui lòng chọn danh mục.').max(120),
  thumbnail: z.string().trim().min(1, 'Vui lòng nhập đường dẫn ảnh đại diện.').max(1000),
  images: z.array(z.string().trim().min(1)).optional(),
  details: z.string().trim().max(5000).optional().default(''),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  price: z.string().trim().max(100).optional().nullable(),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional().default(0),
});

const SELECT = `
  SELECT
    p.id, p.slug, p.category_slug, c.name AS category_name,
    p.name, p.thumbnail, p.images, p.details, p.tags, p.price,
    p.is_featured, p.is_active, p.sort_order
  FROM products p
  JOIN product_categories c ON c.slug = p.category_slug
`;

function map(row: ProductRow): ProductDTO {
  return {
    id: row.id,
    slug: row.slug,
    categorySlug: row.category_slug,
    category: row.category_name,
    name: row.name,
    thumbnail: row.thumbnail,
    images: Array.isArray(row.images) && row.images.length > 0 ? row.images : [row.thumbnail],
    details: row.details,
    tags: Array.isArray(row.tags) ? row.tags : [],
    ...(row.price ? { price: row.price } : {}),
    isFeatured: row.is_featured,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}

export interface ListProductsOptions {
  category?: string;
  featured?: boolean;
  q?: string;
  limit?: number;
  includeInactive?: boolean;
}

export async function listProducts(opts: ListProductsOptions = {}): Promise<ProductDTO[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (!opts.includeInactive) conditions.push('p.is_active = TRUE');
  if (opts.category) {
    params.push(opts.category);
    conditions.push(`p.category_slug = $${params.length}`);
  }
  if (opts.featured) conditions.push('p.is_featured = TRUE');
  if (opts.q) {
    params.push(`%${opts.q}%`);
    const i = params.length;
    conditions.push(
      `(p.name ILIKE $${i} OR p.details ILIKE $${i} OR c.name ILIKE $${i} OR p.tags::text ILIKE $${i})`
    );
  }

  let sql = `${SELECT} ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}
    ORDER BY p.sort_order ASC, p.created_at DESC`;

  if (opts.limit && opts.limit > 0) {
    params.push(Math.min(opts.limit, 200));
    sql += ` LIMIT $${params.length}`;
  }

  const res = await query<ProductRow>(sql, params);
  return res.rows.map(map);
}

async function getById(id: string): Promise<ProductDTO | null> {
  const res = await query<ProductRow>(`${SELECT} WHERE p.id = $1`, [id]);
  return res.rows[0] ? map(res.rows[0]) : null;
}

export async function getProductBySlug(
  slug: string
): Promise<{ product: ProductDTO; relatedProducts: ProductDTO[] } | null> {
  const res = await query<ProductRow>(
    `${SELECT} WHERE p.slug = $1 AND p.is_active = TRUE LIMIT 1`,
    [slug]
  );
  if (!res.rows[0]) return null;
  const product = map(res.rows[0]);

  const related = await query<ProductRow>(
    `${SELECT} WHERE p.category_slug = $1 AND p.id <> $2 AND p.is_active = TRUE
     ORDER BY p.sort_order ASC LIMIT 6`,
    [product.categorySlug, product.id]
  );

  return { product, relatedProducts: related.rows.map(map) };
}

export async function createProduct(input: unknown): Promise<ProductDTO> {
  const p = productInputSchema.parse(input);
  const id = p.id || `prod-${crypto.randomBytes(4).toString('hex')}`;
  const images = p.images && p.images.length > 0 ? p.images : [p.thumbnail];

  await query(
    `INSERT INTO products (
       id, slug, category_slug, name, thumbnail, images,
       details, tags, price, is_featured, is_active, sort_order
     ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8::jsonb, $9, $10, $11, $12)`,
    [
      id, p.slug, p.categorySlug, p.name, p.thumbnail, JSON.stringify(images),
      p.details, JSON.stringify(p.tags), p.price || null, p.isFeatured, p.isActive, p.sortOrder,
    ]
  );

  return (await getById(id)) as ProductDTO;
}

export async function updateProduct(id: string, input: unknown): Promise<ProductDTO | null> {
  const p = productInputSchema.partial().parse(input);
  const cur = await getById(id);
  if (!cur) return null;

  const thumbnail = p.thumbnail ?? cur.thumbnail;
  const images =
    p.images !== undefined ? (p.images.length > 0 ? p.images : [thumbnail]) : cur.images;

  await query(
    `UPDATE products SET
       slug = $1, category_slug = $2, name = $3, thumbnail = $4, images = $5::jsonb,
       details = $6, tags = $7::jsonb, price = $8, is_featured = $9, is_active = $10,
       sort_order = $11, updated_at = NOW()
     WHERE id = $12`,
    [
      p.slug ?? cur.slug,
      p.categorySlug ?? cur.categorySlug,
      p.name ?? cur.name,
      thumbnail,
      JSON.stringify(images),
      p.details ?? cur.details,
      JSON.stringify(p.tags ?? cur.tags),
      p.price !== undefined ? p.price || null : cur.price ?? null,
      p.isFeatured ?? cur.isFeatured,
      p.isActive ?? cur.isActive,
      p.sortOrder ?? cur.sortOrder,
      id,
    ]
  );

  return getById(id);
}

export async function deleteProduct(id: string): Promise<boolean> {
  const res = await query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
  return (res.rowCount ?? 0) > 0;
}
