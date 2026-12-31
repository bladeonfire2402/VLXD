import { Product } from '@/interface/product/product';
import { ContentBlock, NewsArticle } from '@/interface/news/news';
import { API_BASE_URL, ProductCategoryItem } from './api';

const ADMIN_TOKEN_KEY = 'vlxd_admin_token';

export interface AdminStats {
  products: number;
  categories: number;
  news: number;
  ordersTotal: number;
  ordersPending: number;
  messagesTotal: number;
  messagesNew: number;
}

export interface HealthStatus {
  status: 'ok' | 'degraded';
  database: 'connected' | 'not_configured' | 'error';
  message?: string;
}

export interface AdminProduct extends Product {
  isFeatured?: boolean;
  isActive?: boolean;
  sortOrder?: number;
}

export interface AdminOrder {
  id: string;
  product_id: string | null;
  product_slug: string | null;
  product_name: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  message: string;
  status: 'pending' | 'contacted' | 'completed' | 'cancelled';
  created_at: string;
}

export interface AdminMessage {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  message: string;
  status: 'new' | 'read' | 'replied';
  created_at: string;
}

export interface ProductPayload {
  name: string;
  slug: string;
  categorySlug: string;
  thumbnail: string;
  images: string[];
  details: string;
  tags: string[];
  price?: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder?: number;
}

export interface NewsPayload {
  title: string;
  slug: string;
  thumbnailUrl: string;
  summary: string;
  content: ContentBlock[];
  author: { id: string; name: string };
  category: { id: string; name: string; slug: string };
  tags: string[];
  isFeatured: boolean;
  isActive: boolean;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}

export function getAdminToken(): string {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(ADMIN_TOKEN_KEY) || '';
}

export function setAdminToken(token: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function adminRequest<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
    cache: 'no-store',
  });

  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok || !json?.success) {
    if (res.status === 401) {
      clearAdminToken();
    }
    const detail =
      json?.errors?.[0]?.message ||
      json?.message ||
      `Lỗi kết nối API (${res.status})`;
    throw new Error(detail);
  }

  return json;
}

export async function checkBackendHealth(): Promise<HealthStatus> {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { cache: 'no-store' });
    const json = await res.json();
    return {
      status: json.status || (res.ok ? 'ok' : 'degraded'),
      database: json.database || 'error',
      message: json.message,
    };
  } catch {
    return {
      status: 'degraded',
      database: 'error',
      message: 'Không kết nối được API của website. Hãy kiểm tra server đang chạy (npm run dev).',
    };
  }
}

export async function adminLogin(password: string): Promise<string> {
  const res = await adminRequest<{ token: string }>('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  setAdminToken(res.data.token);
  return res.data.token;
}

export async function verifyAdminSession(): Promise<boolean> {
  if (!getAdminToken()) return false;
  try {
    await adminRequest<{ authenticated: boolean }>('/admin/me');
    return true;
  } catch {
    return false;
  }
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const res = await adminRequest<AdminStats>('/admin/stats');
  return res.data;
}

export async function fetchAdminCategories(): Promise<ProductCategoryItem[]> {
  const res = await adminRequest<ProductCategoryItem[]>('/categories');
  return res.data;
}

export async function fetchAdminProducts(): Promise<AdminProduct[]> {
  const res = await adminRequest<AdminProduct[]>('/products?includeInactive=true');
  return res.data;
}

export async function createAdminProduct(payload: ProductPayload) {
  return adminRequest<AdminProduct>('/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminProduct(id: string, payload: Partial<ProductPayload>) {
  return adminRequest<AdminProduct>(`/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminProduct(id: string) {
  return adminRequest<null>(`/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminNews(): Promise<NewsArticle[]> {
  const res = await adminRequest<NewsArticle[]>('/news?includeInactive=true');
  return res.data;
}

export async function createAdminNews(payload: NewsPayload) {
  return adminRequest<NewsArticle>('/news', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminNews(id: string, payload: Partial<NewsPayload>) {
  return adminRequest<NewsArticle>(`/news/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminNews(id: string) {
  return adminRequest<null>(`/news/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  const res = await adminRequest<AdminOrder[]>('/orders');
  return res.data;
}

export async function updateAdminOrderStatus(
  id: string,
  status: AdminOrder['status']
) {
  return adminRequest<AdminOrder>(`/orders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteAdminOrder(id: string) {
  return adminRequest<null>(`/orders/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminMessages(): Promise<AdminMessage[]> {
  const res = await adminRequest<AdminMessage[]>('/messages');
  return res.data;
}

export async function updateAdminMessageStatus(
  id: string,
  status: AdminMessage['status']
) {
  return adminRequest<AdminMessage>(`/messages/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteAdminMessage(id: string) {
  return adminRequest<null>(`/messages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function slugifyVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
