import { z } from 'zod';
import { query } from '../db';

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  sort_order: number;
}

export interface CategoryDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export const categoryInputSchema = z.object({
  id: z.string().trim().min(1).max(100).optional(),
  slug: z.string().trim().min(1, 'Vui lòng nhập slug danh mục.').max(120),
  name: z.string().trim().min(1, 'Vui lòng nhập tên danh mục.').max(150),
  description: z.string().trim().max(1000).optional().default(''),
  sortOrder: z.number().int().min(0).optional().default(0),
});

const map = (row: CategoryRow): CategoryDTO => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  description: row.description,
  sortOrder: row.sort_order,
});

const COLS = 'id, slug, name, description, sort_order';

export async function listCategories(): Promise<CategoryDTO[]> {
  const res = await query<CategoryRow>(
    `SELECT ${COLS} FROM product_categories ORDER BY sort_order ASC, name ASC`
  );
  return res.rows.map(map);
}

export async function getCategoryBySlug(slug: string): Promise<CategoryDTO | null> {
  const res = await query<CategoryRow>(
    `SELECT ${COLS} FROM product_categories WHERE slug = $1 LIMIT 1`,
    [slug]
  );
  return res.rows[0] ? map(res.rows[0]) : null;
}

export async function createCategory(input: unknown): Promise<CategoryDTO> {
  const p = categoryInputSchema.parse(input);
  const res = await query<CategoryRow>(
    `INSERT INTO product_categories (id, slug, name, description, sort_order)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${COLS}`,
    [p.id || p.slug, p.slug, p.name, p.description, p.sortOrder]
  );
  return map(res.rows[0]);
}

export async function updateCategory(id: string, input: unknown): Promise<CategoryDTO | null> {
  const p = categoryInputSchema.partial().parse(input);
  const cur = await query<CategoryRow>(
    `SELECT ${COLS} FROM product_categories WHERE id = $1`,
    [id]
  );
  if (!cur.rows[0]) return null;
  const c = cur.rows[0];
  const res = await query<CategoryRow>(
    `UPDATE product_categories
     SET slug = $1, name = $2, description = $3, sort_order = $4
     WHERE id = $5 RETURNING ${COLS}`,
    [p.slug ?? c.slug, p.name ?? c.name, p.description ?? c.description, p.sortOrder ?? c.sort_order, id]
  );
  return map(res.rows[0]);
}

export async function deleteCategory(id: string): Promise<boolean> {
  const res = await query('DELETE FROM product_categories WHERE id = $1 RETURNING id', [id]);
  return (res.rowCount ?? 0) > 0;
}
