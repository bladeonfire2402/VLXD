import crypto from 'crypto';
import { z } from 'zod';
import type { NewsArticle, ContentBlock } from '@/interface/news/news';
import { query } from '../db';

interface NewsRow {
  id: string;
  slug: string;
  title: string;
  thumbnail_url: string;
  summary: string;
  content: ContentBlock[];
  author: NewsArticle['author'];
  category: NewsArticle['category'];
  tags: string[];
  published_at: string;
  updated_at: string;
  views_count: number;
  is_featured: boolean;
  is_active: boolean;
}

export const newsInputSchema = z.object({
  id: z.string().trim().min(1).max(100).optional(),
  title: z.string().trim().min(1, 'Vui lòng nhập tiêu đề bài viết.').max(300),
  slug: z.string().trim().min(1, 'Vui lòng nhập slug bài viết.').max(300),
  thumbnailUrl: z.string().trim().min(1, 'Vui lòng nhập ảnh bìa.').max(1000),
  summary: z.string().trim().min(1, 'Vui lòng nhập tóm tắt.').max(1000),
  content: z.array(z.record(z.unknown())).min(1, 'Vui lòng nhập nội dung bài viết.'),
  author: z.object({
    id: z.string().trim().min(1).default('author-admin'),
    name: z.string().trim().min(1, 'Vui lòng nhập tên tác giả.'),
    avatarUrl: z.string().trim().optional(),
  }),
  category: z.object({
    id: z.string().trim().min(1).default('cat-1'),
    name: z.string().trim().min(1, 'Vui lòng nhập chuyên mục.'),
    slug: z.string().trim().min(1),
  }),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  publishedAt: z.string().optional(),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

const COLS = `id, slug, title, thumbnail_url, summary, content, author, category, tags,
  published_at, updated_at, views_count, is_featured, is_active`;

function map(row: NewsRow): NewsArticle {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    thumbnailUrl: row.thumbnail_url,
    summary: row.summary,
    content: Array.isArray(row.content) ? row.content : [],
    author: row.author,
    category: row.category,
    tags: Array.isArray(row.tags) ? row.tags : [],
    publishedAt: new Date(row.published_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    viewsCount: row.views_count,
    isFeatured: row.is_featured,
    isActive: row.is_active,
  };
}

export interface ListNewsOptions {
  featured?: boolean;
  sort?: 'latest' | 'popular';
  limit?: number;
  includeInactive?: boolean;
}

export async function listNews(opts: ListNewsOptions = {}): Promise<NewsArticle[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (!opts.includeInactive) conditions.push('is_active = TRUE');
  if (opts.featured) conditions.push('is_featured = TRUE');

  const orderBy =
    opts.sort === 'popular' ? 'views_count DESC, published_at DESC' : 'published_at DESC';

  let sql = `SELECT ${COLS} FROM news_articles
    ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}
    ORDER BY ${orderBy}`;

  if (opts.limit && opts.limit > 0) {
    params.push(Math.min(opts.limit, 100));
    sql += ` LIMIT $${params.length}`;
  }

  const res = await query<NewsRow>(sql, params);
  return res.rows.map(map);
}

export async function getNewsBySlug(
  slug: string,
  options: { incrementView?: boolean } = {}
): Promise<{ article: NewsArticle; relatedArticles: NewsArticle[] } | null> {
  const res = options.incrementView
    ? await query<NewsRow>(
        `UPDATE news_articles SET views_count = views_count + 1
         WHERE slug = $1 AND is_active = TRUE RETURNING ${COLS}`,
        [slug]
      )
    : await query<NewsRow>(
        `SELECT ${COLS} FROM news_articles WHERE slug = $1 AND is_active = TRUE LIMIT 1`,
        [slug]
      );

  if (!res.rows[0]) return null;
  const article = map(res.rows[0]);

  const related = await query<NewsRow>(
    `SELECT ${COLS} FROM news_articles
     WHERE id <> $1 AND is_active = TRUE
     ORDER BY published_at DESC LIMIT 3`,
    [article.id]
  );

  return { article, relatedArticles: related.rows.map(map) };
}

export async function createNews(input: unknown): Promise<NewsArticle> {
  const p = newsInputSchema.parse(input);
  const id = p.id || `news-${crypto.randomBytes(4).toString('hex')}`;
  const res = await query<NewsRow>(
    `INSERT INTO news_articles (
       id, slug, title, thumbnail_url, summary, content,
       author, category, tags, published_at, is_featured, is_active
     ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::jsonb, $9::jsonb, $10, $11, $12)
     RETURNING ${COLS}`,
    [
      id, p.slug, p.title, p.thumbnailUrl, p.summary, JSON.stringify(p.content),
      JSON.stringify(p.author), JSON.stringify(p.category), JSON.stringify(p.tags),
      p.publishedAt || new Date().toISOString(), p.isFeatured, p.isActive,
    ]
  );
  return map(res.rows[0]);
}

export async function updateNews(id: string, input: unknown): Promise<NewsArticle | null> {
  const p = newsInputSchema.partial().parse(input);
  const cur = await query<NewsRow>(`SELECT ${COLS} FROM news_articles WHERE id = $1`, [id]);
  if (!cur.rows[0]) return null;
  const c = cur.rows[0];

  const res = await query<NewsRow>(
    `UPDATE news_articles SET
       slug = $1, title = $2, thumbnail_url = $3, summary = $4, content = $5::jsonb,
       author = $6::jsonb, category = $7::jsonb, tags = $8::jsonb,
       is_featured = $9, is_active = $10, updated_at = NOW()
     WHERE id = $11 RETURNING ${COLS}`,
    [
      p.slug ?? c.slug,
      p.title ?? c.title,
      p.thumbnailUrl ?? c.thumbnail_url,
      p.summary ?? c.summary,
      JSON.stringify(p.content ?? c.content),
      JSON.stringify(p.author ?? c.author),
      JSON.stringify(p.category ?? c.category),
      JSON.stringify(p.tags ?? c.tags),
      p.isFeatured ?? c.is_featured,
      p.isActive ?? c.is_active,
      id,
    ]
  );
  return map(res.rows[0]);
}

export async function deleteNews(id: string): Promise<boolean> {
  const res = await query('DELETE FROM news_articles WHERE id = $1 RETURNING id', [id]);
  return (res.rowCount ?? 0) > 0;
}
