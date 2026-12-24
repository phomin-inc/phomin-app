import { API } from './config';

export type OrderStatus = 'received' | 'assigned' | 'picked_up' | 'delivered';
export type PlacedOrder = {
  id: string;
  number: number;
  status: OrderStatus;
  paidAt: string;
  items: { id: string; name: string; restaurant: string; qty: number; priceCents: number }[];
  foodCents: number;
  feeCents: number;
  totalCents: number;
  ride: string;
  testPayment: boolean;
  dropoff: { name: string };
  runner: { name: string; vehicle: string } | null;
};
export type Checkout = {
  id: string;
  status: 'open' | 'paid' | 'failed' | 'cancelled';
  totalCents: number;
  payment: { provider: 'test' | 'stripe'; paymentId: string; clientSecret?: string; publishableKey?: string } | null;
  order: PlacedOrder | null;
};
export type Dropoff = { id: string; name: string };
export type Session = { token: string; expiresAt: number; refresh: string | null };

export class ApiError extends Error {
  constructor(message: string, public status: number, public data: { restart?: boolean; order?: PlacedOrder; step?: string } = {}) {
    super(message);
  }
}

type Options = { method?: string; body?: unknown; token?: string };

export async function call<T>(path: string, { method, body, token }: Options = {}): Promise<T> {
  // Give up after 15 seconds, so a dead connection can't leave the Pay button spinning forever
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 15_000);
  try {
    const res = await fetch(API + path, {
      method: method ?? (body === undefined ? 'GET' : 'POST'),
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: stop.signal,
    }).catch(() => null);
    if (!res) throw new ApiError("Couldn't reach Phomin. Check your connection and try again.", 0);
    const data = res.status === 204 ? null : await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data?.error ?? 'Something went wrong. Please try again.', res.status, data ?? {});
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}
