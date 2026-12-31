// Dữ liệu cho Server Component (trang sản phẩm, tin tức).
// Đọc thẳng từ Database; nếu DB chưa cấu hình hoặc lỗi thì dùng dữ liệu mẫu để web không bị sập.
import { cache } from 'react';
import { Product } from '@/interface/product/product';
import { NewsArticle } from '@/interface/news/news';
import {
  ALL_PRODUCTS,
  CATEGORY_DESCRIPTIONS,
  CATEGORY_MAP,
  CategoryType,
} from '@/constants/data';
import { findProductBySlug, getRelatedProducts } from '@/utils/productUtils';
import { mockNews } from '@/data/mockNews';
import { getCategoryBySlug } from './repositories/categories';
import { getProductBySlug, listProducts } from './repositories/products';
import { getNewsBySlug } from './repositories/news';

export interface PageCategory {
  slug: string;
  name: string;
  description: string;
}

function logFallback(scope: string, err: unknown) {
  console.warn(
    `[Fallback mock data] ${scope}:`,
    err instanceof Error ? err.message : err
  );
}

export const getCategoryForPage = cache(async (slug: string): Promise<PageCategory | null> => {
  try {
    const cat = await getCategoryBySlug(slug);
    return cat ? { slug: cat.slug, name: cat.name, description: cat.description } : null;
  } catch (err) {
    logFallback('category', err);
    const name = CATEGORY_MAP[slug as CategoryType];
    return name
      ? { slug, name, description: CATEGORY_DESCRIPTIONS[slug as CategoryType] || '' }
      : null;
  }
});

export const getProductsForPage = cache(async (category?: string): Promise<Product[]> => {
  try {
    return await listProducts({ category });
  } catch (err) {
    logFallback('products', err);
    return category ? ALL_PRODUCTS.filter((p) => p.categorySlug === category) : ALL_PRODUCTS;
  }
});

export const getProductDetailForPage = cache(
  async (slug: string): Promise<{ product: Product; relatedProducts: Product[] } | null> => {
    try {
      return await getProductBySlug(slug);
    } catch (err) {
      logFallback('product detail', err);
      const product = findProductBySlug(slug);
      return product ? { product, relatedProducts: getRelatedProducts(product) } : null;
    }
  }
);

export const getNewsDetailForPage = cache(
  async (
    slug: string
  ): Promise<{ article: NewsArticle; relatedArticles: NewsArticle[] } | null> => {
    try {
      return await getNewsBySlug(slug);
    } catch (err) {
      logFallback('news detail', err);
      const article = mockNews.find((n) => n.slug === slug);
      return article
        ? { article, relatedArticles: mockNews.filter((n) => n.id !== article.id).slice(0, 2) }
        : null;
    }
  }
);
