// Rules shared with the app (catalogue, pricing, invoice) plus the database handle.
import { PrismaClient } from '@prisma/client';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { STORE } from '../../../apps/mobile/src/config/store.ts';
import { CATEGORIES, type Category, PRODUCTS, type Product } from '../../../apps/mobile/src/data/catalog.ts';
import { invoiceHtml } from '../../../apps/mobile/src/lib/invoice.ts';
import { quote } from '../../../apps/mobile/src/lib/pricing.ts';
import { TRACKING_STAGES } from '../../../apps/mobile/src/lib/stages.ts';

export { TRACKING_STAGES, type Product };
export const db = new PrismaClient();
export const env = (k: string) => process.env[k] ?? '';

export const UPLOADS = join(process.cwd(), 'uploads');

/** ₹1 item with free delivery, so a payment can be tested end to end without distorting totals. */
export const TEST_ITEM: Product = {
  id: 'test-1', sku: 'TEST-1', categoryId: 'personal', name: 'Rs 1 Test Item', brand: 'Gopi Prem Ayurveda', form: 'box', pack: '1 piece',
  mrp: 100, price: 100, stock: 1000, gstRate: 5, hsn: 'test', ingredients: [], shortDescription: 'For testing payments only. Nothing is shipped.',
  rating: 0, ratingCount: 0, popularity: 1000, isNew: true, prescriptionRequired: false, medicalSupervision: false, weightGrams: 0, world: 'care', freeShipping: true,
};

export async function categories(): Promise<(Category & { photo: string | null })[]> {
  const rows = await db.category.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } });
  return rows.map((r) => ({ ...(r.data as unknown as Category), id: r.id, photo: r.photo }));
}

/** What is on sale now, as the app receives it. The database is the only source. */
export async function catalogue(): Promise<(Product & { photos: string[] })[]> {
  const rows = await db.product.findMany({ where: { active: true, ...(env('TEST_PRODUCT') !== '1' && { id: { not: TEST_ITEM.id } }) }, orderBy: { createdAt: 'asc' } });
  // A removed category takes its products off sale; the shop a product is in follows its category.
  const world = new Map((await categories()).map((c) => [c.id, c.world]));
  return rows.map((r) => ({ ...(r.data as unknown as Product), id: r.id, stock: r.stock, photos: r.photos })).flatMap((p) => (world.has(p.categoryId) ? [{ ...p, world: world.get(p.categoryId)! }] : []));
}

/** Fills an empty database from the app's seed, once. Removed products stay removed. */
export async function seed() {
  if (!(await db.category.count())) {
    const at = Date.now();
    await db.category.createMany({ data: CATEGORIES.map(({ id, ...data }, i) => ({ id, data, createdAt: new Date(at + i) })) });
  }
  await keepPhotos(join(process.cwd(), '../../apps/mobile/assets/products'));
  // Photos uploaded before they moved into the database.
  await keepPhotos(UPLOADS);
  if (await db.product.count()) return;
  // The bundled photos are listed in the app's photos.ts, so the admin can manage them too.
  const source = readFileSync(join(process.cwd(), '../../apps/mobile/src/data/photos.ts'), 'utf8');
  const photos: Record<string, string[]> = {};
  for (const [, key, list] of source.matchAll(/'(gc-[\w-]+)': \[(.*)\]/g)) {
    photos[key] = [...list.matchAll(/assets\/products\/([\w-]+\.jpg)/g)].map(([, file]) => `/photos/${file}`);
  }
  const start = Date.now();
  await db.product.createMany({
    data: [TEST_ITEM, ...PRODUCTS].map(({ id, stock, ...data }, i) => ({ id, stock, data, createdAt: new Date(start + i), photos: photos[id] ?? photos[`gc-${data.variant?.group}`] ?? [] })),
  });
}

async function keepPhotos(dir: string) {
  if (!existsSync(dir)) return;
  const kept = new Set((await db.photo.findMany({ select: { name: true } })).map((p) => p.name));
  for (const name of readdirSync(dir)) {
    if (name.endsWith('.jpg') && !kept.has(name)) await db.photo.create({ data: { name, bytes: new Uint8Array(readFileSync(join(dir, name))) } });
  }
}

export type Line = { productId: string; name: string; qty: number; price: number; mrp: number; gstRate: number; hsn: string };
export type Addr = { id: string; label: string; name: string; phone: string; line1: string; locality: string; city: string; state: string; pin: string; instructions?: string };

export function price(lines: Line[], pin: string, free: boolean) {
  const rates = free ? { local: 0, sameState: 0, otherState: 0, freeAbove: 0 } : STORE.shipping;
  return quote(lines, { origin: STORE.originPin, dest: pin, inclusive: STORE.pricesIncludeGst, rates });
}

type InvoiceOrder = { number: number; status: string; stage: number; lines: unknown; address: unknown; total: number; paymentMode: string; paymentId: string | null; paidAt: Date | null; refundId: string | null; createdAt: Date };

export const orderNumber = (n: number) => `GPS-${String(n).padStart(6, '0')}`;

export function paymentLabel(o: InvoiceOrder) {
  if (o.paymentMode === 'replacement') return 'Free replacement';
  if (o.refundId) return `Refunded (${o.refundId})`;
  if (!o.paidAt) return 'Not paid';
  return o.paymentMode === 'simulated' ? 'Simulated test payment, no money taken' : `Razorpay ${o.paymentId}`;
}

export function invoiceFor(o: InvoiceOrder) {
  const a = o.address as Addr;
  const when = (d: Date) => d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  return invoiceHtml({
    store: { name: STORE.name, address: env('STORE_ADDRESS') || null, gstin: env('STORE_GSTIN') || null },
    number: orderNumber(o.number), placedAt: when(o.createdAt), asOf: when(new Date()), stages: TRACKING_STAGES, stage: o.stage,
    payment: paymentLabel(o),
    notice: o.paymentMode === 'simulated' ? 'TEST ORDER. Not a tax invoice. No money has been taken.' : 'Order receipt. Not a tax invoice.',
    address: { name: a.name, phone: a.phone, lines: `${a.line1}, ${a.locality}, ${a.city}, ${a.state} ${a.pin}` },
    items: o.lines as Line[],
    total: o.total,
  });
}
