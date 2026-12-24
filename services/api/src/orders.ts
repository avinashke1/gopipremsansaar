// Order life: reserve stock, take payment, confirm once, expire what was never paid.
import { BadRequestException, ConflictException } from '@nestjs/common';
import type { Order, Prisma, User } from '@prisma/client';
import { randomBytes } from 'node:crypto';

import { AREA_MESSAGE, isServiceable } from '../../../apps/mobile/src/lib/serviceArea.ts';
import { capture, createGatewayOrder, getPayment, type Payment, paymentsOf, razorpayOn, simulationOn } from './pay';
import { type Addr, catalogue, db, type Line, orderNumber, paymentLabel, price, type Product } from './shop';

export const HOLD_MINUTES = 30;
const MAX_QTY = 10;

export function cleanAddress(a: unknown): Addr {
  const o = (a ?? {}) as Record<string, unknown>;
  const text = (k: string, required = true) => {
    const v = typeof o[k] === 'string' ? (o[k] as string).trim() : '';
    if ((required && !v) || v.length > 200) throw new BadRequestException(`Check the address: ${k}`);
    return v;
  };
  const addr = { id: text('id'), label: text('label'), name: text('name'), phone: text('phone'), line1: text('line1'), locality: text('locality'), city: text('city'), state: text('state'), pin: text('pin'), instructions: text('instructions', false) || undefined };
  if (!isServiceable(addr.pin)) throw new BadRequestException(AREA_MESSAGE);
  return addr;
}

/** Prices and names always come from the server's catalogue, never from the phone. */
export function cleanLines(input: unknown, all: Product[]): Line[] {
  if (!Array.isArray(input) || !input.length || input.length > 50) throw new BadRequestException('Your Matki is empty');
  const qty = new Map<string, number>();
  for (const l of input as { productId?: unknown; qty?: unknown }[]) {
    if (typeof l?.productId !== 'string' || !Number.isInteger(l.qty) || (l.qty as number) < 1) throw new BadRequestException('Check the items');
    qty.set(l.productId, (qty.get(l.productId) ?? 0) + (l.qty as number));
  }
  return [...qty].map(([id, n]) => {
    const p = all.find((x) => x.id === id);
    if (!p) throw new BadRequestException('An item is no longer sold');
    if (n > MAX_QTY) throw new BadRequestException(`At most ${MAX_QTY} of one item`);
    return { productId: id, name: p.variant ? `${p.name}, ${p.variant.label}` : p.name, qty: n, price: p.price, mrp: p.mrp, gstRate: p.gstRate, hsn: p.hsn };
  });
}

/** Takes the stock only if all of it is there, so two buyers can't both get the last one. */
export async function takeStock(tx: Prisma.TransactionClient, lines: Line[]) {
  for (const l of [...lines].sort((a, b) => a.productId.localeCompare(b.productId))) {
    const { count } = await tx.product.updateMany({ where: { id: l.productId, stock: { gte: l.qty } }, data: { stock: { decrement: l.qty } } });
    if (!count) throw new ConflictException(`${l.name} is out of stock`);
  }
}

export async function returnStock(tx: Prisma.TransactionClient, lines: Line[]) {
  for (const l of lines) await tx.product.updateMany({ where: { id: l.productId }, data: { stock: { increment: l.qty } } });
}

export async function expire(order: Order) {
  await db.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({ where: { id: order.id, status: 'PENDING_PAYMENT' }, data: { status: 'EXPIRED' } });
    if (count) await returnStock(tx, order.lines as Line[]);
  });
}

export async function place(user: User, body: { lines?: unknown; address?: unknown; requestKey?: unknown }) {
  const { requestKey } = body;
  if (typeof requestKey !== 'string' || requestKey.length < 8 || requestKey.length > 80) throw new BadRequestException('Missing request key');
  const again = await db.order.findUnique({ where: { userId_requestKey: { userId: user.id, requestKey } } });
  if (again) return again;
  const address = cleanAddress(body.address);
  const all = await catalogue();
  const lines = cleanLines(body.lines, all);
  if (!razorpayOn() && !simulationOn()) throw new ConflictException('Payments are not set up yet');
  // An earlier unpaid attempt must not keep holding stock. Check it was really unpaid first.
  for (const old of await db.order.findMany({ where: { userId: user.id, status: 'PENDING_PAYMENT' } })) if (!(await reconcile(old))) await expire(old);
  const free = lines.every((l) => all.find((p) => p.id === l.productId)?.freeShipping);
  const q = price(lines, address.pin, free);
  const order = await db.$transaction(async (tx) => {
    await takeStock(tx, lines);
    return tx.order.create({ data: { userId: user.id, requestKey, status: 'PENDING_PAYMENT', lines, address, total: q.total, shipping: q.shipping, payToken: randomBytes(24).toString('hex'), paymentMode: razorpayOn() ? 'razorpay' : 'simulated' } });
  });
  if (order.paymentMode !== 'razorpay') return order;
  try {
    const gateway = await createGatewayOrder(order.total, orderNumber(order.number));
    return await db.order.update({ where: { id: order.id }, data: { gatewayOrderId: gateway.id } });
  } catch (e) {
    await expire(order);
    throw new ConflictException(`Payment could not be started: ${(e as Error).message}`);
  }
}

/** Marks an order paid exactly once, however many times the gateway or the phone report it. */
export async function confirm(orderId: string, paymentId: string) {
  await db.$transaction(async (tx) => {
    const paid = { status: 'CONFIRMED', paymentId, paidAt: new Date() };
    if ((await tx.order.updateMany({ where: { id: orderId, status: 'PENDING_PAYMENT' }, data: paid })).count) return true;
    // Paid after the hold lapsed (or as it lapsed): the money is taken, so take the stock back, even below zero.
    if (!(await tx.order.updateMany({ where: { id: orderId, status: 'EXPIRED' }, data: paid })).count) return false;
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    for (const l of order.lines as Line[]) await tx.product.updateMany({ where: { id: l.productId }, data: { stock: { decrement: l.qty } } });
    return true;
  });
  return db.order.findUniqueOrThrow({ where: { id: orderId } });
}

/** Accepts a gateway payment only if it is for this order, this amount, in rupees, and captured. */
export async function settle(order: Order, payment: Payment) {
  if (payment.order_id !== order.gatewayOrderId || payment.amount !== order.total || payment.currency !== 'INR') return false;
  const final = payment.status === 'authorized' ? await capture(payment) : payment;
  if (final.status !== 'captured') return false;
  await confirm(order.id, payment.id);
  return true;
}

export const settleById = async (order: Order, paymentId: string) => settle(order, await getPayment(paymentId));

/** Asks Razorpay whether an unpaid order was in fact paid. The only route on localhost, where webhooks can't arrive. */
export async function reconcile(order: Order) {
  // Expired ones too: a UPI request can be approved after the hold lapsed, and webhooks don't reach localhost.
  if (!['PENDING_PAYMENT', 'EXPIRED'].includes(order.status) || !order.gatewayOrderId || !razorpayOn()) return false;
  for (const p of await paymentsOf(order.gatewayOrderId)) if (await settle(order, p)) return true;
  return false;
}

export async function sweep() {
  const lapsed = new Date(Date.now() - HOLD_MINUTES * 60000);
  const dayAgo = new Date(Date.now() - 864e5);
  // shortcut: asks Razorpay about each unpaid order of the last day every minute; fine at this volume, a public webhook replaces it.
  const due = await db.order.findMany({ where: { OR: [{ status: 'PENDING_PAYMENT', createdAt: { lt: lapsed } }, { status: 'EXPIRED', gatewayOrderId: { not: null }, createdAt: { gt: dayAgo } }] } });
  for (const order of due) {
    // If Razorpay can't be reached, leave the order for the next round.
    try { if (!(await reconcile(order)) && order.status === 'PENDING_PAYMENT') await expire(order); } catch (e) { console.error('sweep', (e as Error).message); }
  }
}

export function view(o: Order & { returns?: { id: string; type: string; reason: string; status: string }[] }) {
  return {
    id: o.id, number: orderNumber(o.number), createdAt: o.createdAt, status: o.status, stage: o.stage, lines: o.lines, total: o.total, shipping: o.shipping,
    address: o.address, payment: paymentLabel(o), paymentMode: o.paymentMode, courier: o.courier, awb: o.awb,
    returns: (o.returns ?? []).map(({ id, type, reason, status }) => ({ id, type, reason, status })),
    payPath: o.status === 'PENDING_PAYMENT' ? `/pay/${o.payToken}` : undefined,
  };
}
