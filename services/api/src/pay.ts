// Razorpay over its REST API. With no keys in .env, payment is a clearly labelled simulation.
import { createHmac, timingSafeEqual } from 'node:crypto';

import { env } from './shop';

export const razorpayOn = () => !!(env('RAZORPAY_KEY_ID') && env('RAZORPAY_KEY_SECRET'));
export const simulationOn = () => !razorpayOn() && env('NODE_ENV') !== 'production';

export const hmac = (secret: string, data: string | Buffer) => createHmac('sha256', secret).update(data).digest('hex');
export function sameSignature(expected: string, given: unknown) {
  return typeof given === 'string' && given.length === expected.length && timingSafeEqual(Buffer.from(expected), Buffer.from(given));
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  // RAZORPAY_API is only for the tests' stand-in gateway.
  const res = await fetch(`${env('RAZORPAY_API') || 'https://api.razorpay.com/v1'}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Basic ${Buffer.from(`${env('RAZORPAY_KEY_ID')}:${env('RAZORPAY_KEY_SECRET')}`).toString('base64')}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const json = (await res.json()) as T & { error?: { description?: string } };
  if (!res.ok) throw new Error(json.error?.description ?? `Razorpay answered ${res.status}`);
  return json;
}

export type Payment = { id: string; order_id: string; amount: number; currency: string; status: string };

export const createGatewayOrder = (amount: number, receipt: string) => call<{ id: string }>('/orders', { amount, currency: 'INR', receipt, payment_capture: 1 });
export const paymentsOf = (gatewayOrderId: string) => call<{ items: Payment[] }>(`/orders/${encodeURIComponent(gatewayOrderId)}/payments`).then((r) => r.items);
export const getPayment = (id: string) => call<Payment>(`/payments/${encodeURIComponent(id)}`);
export const capture = (p: Payment) => call<Payment>(`/payments/${encodeURIComponent(p.id)}/capture`, { amount: p.amount, currency: p.currency });
export const refund = (paymentId: string, amount: number) => call<{ id: string }>(`/payments/${encodeURIComponent(paymentId)}/refund`, { amount });
