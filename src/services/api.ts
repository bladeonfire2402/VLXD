import { Product } from '@/interface/product/product';
import { NewsArticle } from '@/interface/news/news';
import { MessageRequesDto } from '@/interface/message/interface';
import {
  ALL_PRODUCTS,
  CATEGORY_DESCRIPTIONS,
  CATEGORY_MAP,
  CategoryType,
  MOCK_FEATURED_PRODUCTS,
} from '@/constants/data';
import {
  findProductBySlug,
  getProductsByCategorySlug,
  getRelatedProducts,
  searchProducts as searchProductsLocal,
} from '@/utils/productUtils';
import { mockNews } from '@/data/mockNews';

// Backend nằm chung trong Next.js (src/app/api) nên mặc định gọi đường dẫn tương đối /api
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/+$/, '');

export interface ProductCategoryItem {
  id: string;
  slug: string;
  name: string;
  description: string;
}

export interface ProductOrderRequestDto {
  productId?: string;
  productSlug?: string;
  productName: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  message: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}

const SERVER_ERROR_MESSAGE =
  'Hệ thống đang bận, chưa gửi được. Quý khách vui lòng gọi hotline 0909 074 567 hoặc email vlxdanhtuan79@gmail.com.';

async function fetchJson<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), init?.method === 'POST' ? 15000 : 3000);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
      cache: 'no-store',
      signal: controller.signal,
    });

    const json = (await res.json().catch(() => null)) as ApiResponse<T> | null;

    if (!res.ok || !json?.success) {
      // Lỗi phía server (DB chưa cấu hình / mất kết nối): không hiện lỗi kỹ thuật cho khách
      if (res.status >= 500) {
        throw new Error(SERVER_ERROR_MESSAGE);
      }
      const detail =
        json?.errors?.[0]?.message ||
        json?.message ||
        `Lỗi kết nối API (${res.status})`;
      throw new Error(detail);
    }

    return json;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(SERVER_ERROR_MESSAGE);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

function getFallbackCategories(): ProductCategoryItem[] {
  return Object.entries(CATEGORY_MAP).map(([slug, name]) => ({
    id: slug,
    slug,
    name,
    description: CATEGORY_DESCRIPTIONS[slug as CategoryType] || '',
  }));
}

export async function fetchCategories(): Promise<ProductCategoryItem[]> {
  try {
    const res = await fetchJson<ProductCategoryItem[]>('/categories');
    return res.data;
  } catch {
    return getFallbackCategories();
  }
}

export async function fetchCategoryBySlug(
  slug: string
): Promise<ProductCategoryItem | null> {
  try {
    const res = await fetchJson<ProductCategoryItem>(
      `/categories/${encodeURIComponent(slug)}`
    );
    return res.data;
  } catch {
    const fallback = getFallbackCategories().find((c) => c.slug === slug);
    return fallback || null;
  }
}

export async function fetchProducts(params?: {
  category?: string;
  featured?: boolean;
  q?: string;
  limit?: number;
}): Promise<Product[]> {
  const search = new URLSearchParams();
  if (params?.category) search.set('category', params.category);
  if (params?.featured) search.set('featured', 'true');
  if (params?.q) search.set('q', params.q);
  if (params?.limit) search.set('limit', String(params.limit));
  const qs = search.toString();

  try {
    const res = await fetchJson<Product[]>(`/products${qs ? `?${qs}` : ''}`);
    return res.data;
  } catch {
    let items: Product[] = ALL_PRODUCTS;
    if (params?.q) {
      items = searchProductsLocal(params.q);
    } else if (params?.category) {
      items = getProductsByCategorySlug(params.category);
    } else if (params?.featured) {
      items = MOCK_FEATURED_PRODUCTS;
    }
    return params?.limit ? items.slice(0, params.limit) : items;
  }
}

export async function fetchProductBySlug(
  slug: string
): Promise<{ product: Product; relatedProducts: Product[] } | null> {
  try {
    const res = await fetchJson<{
      product: Product;
      relatedProducts: Product[];
    }>(`/products/${encodeURIComponent(slug)}`);
    return res.data;
  } catch {
    const product = findProductBySlug(slug);
    if (!product) return null;
    return {
      product,
      relatedProducts: getRelatedProducts(product),
    };
  }
}

export async function fetchNews(params?: {
  featured?: boolean;
  sort?: 'latest' | 'popular';
  limit?: number;
}): Promise<NewsArticle[]> {
  const search = new URLSearchParams();
  if (params?.featured) search.set('featured', 'true');
  if (params?.sort) search.set('sort', params.sort);
  if (params?.limit) search.set('limit', String(params.limit));
  const qs = search.toString();

  try {
    const res = await fetchJson<NewsArticle[]>(`/news${qs ? `?${qs}` : ''}`);
    return res.data;
  } catch {
    let items = [...mockNews];
    if (params?.featured) {
      items = items.filter((n) => n.isFeatured);
    }
    if (params?.sort === 'popular') {
      items.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    }
    return params?.limit ? items.slice(0, params.limit) : items;
  }
}

export async function fetchNewsBySlug(
  slug: string
): Promise<{ article: NewsArticle; relatedArticles: NewsArticle[] } | null> {
  try {
    const res = await fetchJson<{
      article: NewsArticle;
      relatedArticles: NewsArticle[];
    }>(`/news/${encodeURIComponent(slug)}`);
    return res.data;
  } catch {
    const article = mockNews.find((n) => n.slug === slug);
    if (!article) return null;
    return {
      article,
      relatedArticles: mockNews.filter((n) => n.id !== article.id).slice(0, 2),
    };
  }
}

export async function submitContactMessage(payload: MessageRequesDto) {
  return fetchJson<{ id: string }>('/messages', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitProductOrder(payload: ProductOrderRequestDto) {
  return fetchJson<{ id: string }>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
