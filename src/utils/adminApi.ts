import { AdminAuthStatus, AdminLoginResponse, ProductFormInput } from '../types/admin';
import { OrderRecord, Product } from '../types/store';

async function parseJson<T>(res: Response): Promise<T> {
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body;
}

export async function fetchAdminAuthStatus(): Promise<AdminAuthStatus> {
  const res = await fetch('/api/admin/auth/status');
  return parseJson<AdminAuthStatus>(res);
}

export async function setupFirstAdmin(
  email: string,
  password: string
): Promise<AdminLoginResponse> {
  const res = await fetch('/api/admin/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJson<AdminLoginResponse>(res);
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<AdminLoginResponse> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJson<AdminLoginResponse>(res);
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => undefined);
}

export async function createAdminProduct(
  token: string,
  payload: ProductFormInput
): Promise<{ product: Product; persistedTo: string }> {
  const res = await fetch('/api/admin/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ product: Product; persistedTo: string }>(res);
}

export async function updateAdminProduct(
  token: string,
  productId: string,
  payload: ProductFormInput
): Promise<{ product: Product; persistedTo: string }> {
  const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ product: Product; persistedTo: string }>(res);
}

export async function deleteAdminProduct(
  token: string,
  productId: string
): Promise<{ deletedId: string; persistedTo: string }> {
  const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseJson<{ deletedId: string; persistedTo: string }>(res);
}

export async function fetchAdminOrders(token: string): Promise<{ orders: OrderRecord[] }> {
  const res = await fetch('/api/admin/orders', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson<{ orders: OrderRecord[] }>(res);
}

export async function updateAdminOrderStage(
  token: string,
  orderId: string,
  stageIndex: number
): Promise<{ order?: OrderRecord; stageIndex: number; stage: string }> {
  const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ stageIndex }),
  });
  return parseJson<{ order?: OrderRecord; stageIndex: number; stage: string }>(res);
}
