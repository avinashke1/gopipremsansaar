// Against a real server and database, on their own port and schema. Run with `npm test`.
import assert from 'node:assert/strict';
import { execSync, spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';

const BASE = 'http://127.0.0.1:4099';
// A second server with Razorpay switched on, talking to a stand-in gateway.
const RZP = 'http://127.0.0.1:4098';
const gateway = { orders: {}, payments: {}, refunds: [] };
const env = {
  ...process.env, PORT: '4099', HOST: '127.0.0.1', TEST_PRODUCT: '1', RAZORPAY_KEY_ID: '', RAZORPAY_KEY_SECRET: '', RAZORPAY_WEBHOOK_SECRET: 'hook-secret',
  ADMIN_PASSWORD: 'admin-test-password', DATABASE_URL: `${process.env.DATABASE_URL}?schema=test_${Date.now()}`,
};
let server, live, fake, admin;

async function call(path, { token, body, method, headers, raw, base = BASE } = {}) {
  const res = await fetch(base + path, { method: method ?? (body === undefined && raw === undefined ? 'GET' : 'POST'), headers: { ...(token && { Authorization: `Bearer ${token}` }), ...((body !== undefined || raw) && { 'Content-Type': 'application/json' }), ...headers }, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)) });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, body: json };
}
let n = 0;
const address = { id: 'a1', label: 'Home', name: 'Test', phone: '9876543210', line1: '1 Lane', locality: 'Raman Reti', city: 'Vrindavan', state: 'Uttar Pradesh', pin: '281121' };
async function customer(base = BASE) {
  const phone = `9${String(Date.now()).slice(-8)}${n++}`.slice(0, 10);
  const r = await call('/auth/register', { base, body: { phone, password: 'secret123', name: 'Test User' } });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  return r.body.token;
}
const order = (token, lines, extra = {}) => call('/orders', { token, body: { lines, address, requestKey: `key-${Date.now()}-${n++}`, ...extra } });
const pay = (o) => call(`${o.payPath}/simulate`, { method: 'POST' });

async function start(port, extra) {
  const p = spawn('node', ['dist/services/api/src/main.js'], { env: { ...env, PORT: String(port), ...extra }, stdio: ['ignore', 'ignore', 'inherit'] });
  for (let i = 0; i < 200; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/health`)).ok) return p; } catch { await new Promise((r) => setTimeout(r, 250)); }
  }
  throw new Error('server did not start');
}
before(async () => {
  execSync('node node_modules/prisma/build/index.js db push --skip-generate', { env, stdio: 'ignore' });
  fake = createServer((req, res) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      const [, , kind, id, action] = req.url.split('/');
      let out;
      if (kind === 'orders' && req.method === 'POST') { out = { id: `order_${Object.keys(gateway.orders).length + 1}` }; gateway.orders[out.id] = JSON.parse(data).amount; }
      else if (kind === 'orders') out = { items: Object.values(gateway.payments).filter((p) => p.order_id === id) };
      else if (action === 'refund') { gateway.refunds.push([id, JSON.parse(data).amount]); out = { id: 'rfnd_1' }; }
      else out = gateway.payments[id];
      res.writeHead(out ? 200 : 404, { 'Content-Type': 'application/json' }).end(JSON.stringify(out ?? {}));
    });
  });
  await new Promise((r) => fake.listen(4097, '127.0.0.1', r));
  server = await start(4099);
  live = await start(4098, { RAZORPAY_KEY_ID: 'rzp_test_x', RAZORPAY_KEY_SECRET: 'key-secret', RAZORPAY_API: 'http://127.0.0.1:4097/v1' });
  admin = (await call('/admin/login', { body: { password: env.ADMIN_PASSWORD } })).body.token;
});
after(async () => {
  server?.kill();
  live?.kill();
  fake?.close();
  // Drops only the throwaway schema this run made.
  const { PrismaClient } = await import('@prisma/client');
  const db = new PrismaClient({ datasourceUrl: env.DATABASE_URL });
  await db.$executeRawUnsafe(`DROP SCHEMA "${new URL(env.DATABASE_URL).searchParams.get('schema')}" CASCADE`);
  await db.$disconnect();
});

const paid = (id, orderId, amount) => (gateway.payments[id] = { id, order_id: orderId, amount, currency: 'INR', status: 'captured' });
const gatewayOrder = () => `order_${Object.keys(gateway.orders).length}`;
const verify = (o, id, orderId) => call(`${o.payPath}/verify`, { base: RZP, body: { razorpay_payment_id: id, razorpay_signature: createHmac('sha256', 'key-secret').update(`${orderId}|${id}`).digest('hex') } });
const buy = (token) => call('/orders', { base: RZP, token, body: { lines: [{ productId: 'test-1', qty: 1 }], address, requestKey: `rzp-${Date.now()}-${n++}` } });

test('Razorpay: right payment confirms, wrong amount does not, late payment is found, cancel refunds', async () => {
  const token = await customer(RZP);
  const one = (await buy(token)).body, first = gatewayOrder();
  paid('pay_short', first, 1);
  assert.equal((await verify(one, 'pay_short', first)).body.paid, false);
  paid('pay_ok', first, 100);
  assert.equal((await verify(one, 'pay_ok', first)).body.paid, true);
  assert.equal((await call(`/orders/${one.id}`, { base: RZP, token })).body.status, 'CONFIRMED');

  // Unpaid, then expired by a fresh attempt, then approved late.
  const late = (await buy(token)).body, lateGateway = gatewayOrder();
  await buy(token);
  assert.equal((await call(`/orders/${late.id}`, { base: RZP, token })).body.status, 'EXPIRED');
  paid('pay_late', lateGateway, 100);
  assert.equal((await call(`/orders/${late.id}`, { base: RZP, token })).body.status, 'CONFIRMED');

  const owner = (await call('/admin/login', { base: RZP, body: { password: env.ADMIN_PASSWORD } })).body.token;
  assert.equal((await call(`/admin/orders/${one.id}/cancel`, { base: RZP, token: owner, body: {} })).status, 200);
  assert.deepEqual(gateway.refunds, [['pay_ok', 100]]);
});

test('the phone cannot set the price', async () => {
  const r = await order(await customer(), [{ productId: 'test-1', qty: 2, price: 1 }], { total: 1 });
  assert.equal(r.body.total, 200);
});

test('only Mathura and Delhi NCR', async () => {
  const r = await call('/orders', { token: await customer(), body: { lines: [{ productId: 'test-1', qty: 1 }], address: { ...address, pin: '400001' }, requestKey: 'key-mumbai-1' } });
  assert.equal(r.status, 400);
});

test('a repeated request makes one order', async () => {
  const token = await customer(), body = { lines: [{ productId: 'test-1', qty: 1 }], address, requestKey: 'same-key-123' };
  assert.equal((await call('/orders', { token, body })).body.id, (await call('/orders', { token, body })).body.id);
});

test('payment confirms once, and only the owner sees the order', async () => {
  const token = await customer(), stranger = await customer();
  const o = (await order(token, [{ productId: 'test-1', qty: 1 }])).body;
  assert.equal((await pay(o)).status, 200);
  assert.equal((await pay(o)).status, 400);
  assert.equal((await call(`/orders/${o.id}`, { token })).body.status, 'CONFIRMED');
  assert.equal((await call(`/orders/${o.id}`, { token: stranger })).status, 404);
  assert.equal((await call(`/orders/${o.id}/invoice`, { token: stranger })).status, 404);
  assert.equal((await call(`/orders/${o.id}`)).status, 401);
  assert.match((await call(`/orders/${o.id}/invoice`, { token })).body, /no money has been taken/i);
});

test('two buyers cannot both take the last one', async () => {
  await call('/admin/stock/immunity-1', { token: admin, body: { stock: 1 } });
  const results = await Promise.all([await customer(), await customer()].map((t) => order(t, [{ productId: 'immunity-1', qty: 1 }])));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
});

test('a forged payment or webhook changes nothing', async () => {
  const token = await customer(), o = (await order(token, [{ productId: 'test-1', qty: 1 }])).body;
  assert.equal((await call(`${o.payPath}/verify`, { body: { razorpay_payment_id: 'pay_x', razorpay_signature: 'f'.repeat(64) } })).status, 400);
  const raw = JSON.stringify({ payload: { payment: { entity: { id: 'pay_x', order_id: 'order_x', amount: 100, currency: 'INR', status: 'captured' } } } });
  assert.equal((await call('/webhooks/razorpay', { raw, headers: { 'x-razorpay-signature': 'bad' } })).status, 400);
  assert.equal((await call('/webhooks/razorpay', { raw, headers: { 'x-razorpay-signature': createHmac('sha256', 'hook-secret').update(raw).digest('hex') } })).status, 200);
  assert.equal((await call(`/orders/${o.id}`, { token })).body.status, 'PENDING_PAYMENT');
});

test('deliver, ask for a refund, approve it once', async () => {
  const token = await customer(), o = (await order(token, [{ productId: 'test-1', qty: 1 }])).body;
  await pay(o);
  const ask = () => call(`/orders/${o.id}/return`, { token, body: { type: 'refund', reason: 'Arrived broken' } });
  assert.equal((await ask()).status, 400);
  assert.equal((await call(`/admin/orders/${o.id}/stage`, { token: admin, body: { stage: 7 } })).status, 200);
  const r = (await ask()).body.returns[0];
  assert.equal((await call(`/admin/returns/${r.id}`, { token: admin, body: { approve: true } })).status, 200);
  assert.equal((await call(`/admin/returns/${r.id}`, { token: admin, body: { approve: true } })).status, 409);
});

test('the admin needs a password', async () => {
  assert.equal((await call('/admin/data')).status, 401);
  assert.equal((await call('/admin/catalog', { token: 'f'.repeat(64) })).status, 401);
});

test('what the admin adds or removes reaches the app', async () => {
  const cat = (await call('/admin/categories', { token: admin, body: { name: 'Honey', world: 'care', description: 'Honey range', dye: 'gold', form: 'jar' } })).body;
  const fields = { name: 'Vrinda Honey', categoryId: cat.id, brand: 'Gopi Prem Ayurveda', shortDescription: 'Raw honey', price: '250', mrp: '300', gstRate: '5', hsn: '0409', pack: '250 g', form: 'jar', sku: 'HON-1' };
  const p = (await call('/admin/products', { token: admin, body: fields })).body;
  const find = async () => (await call('/catalog')).body.products.find((x) => x.id === p.id);
  assert.equal((await find()).price, 25000);
  assert.equal((await call(`/admin/products/${p.id}`, { token: admin, body: { ...fields, price: '400' } })).status, 400);
  await call(`/admin/categories/${cat.id}/active`, { token: admin, body: { active: false } });
  assert.equal(await find(), undefined);
});

test('photos are checked, and a deleted account cannot sign in', async () => {
  const token = await customer();
  assert.equal((await call('/me/photo', { token, body: { data: Buffer.from('not a picture').toString('base64') } })).status, 400);
  const ok = await call('/me/photo', { token, body: { data: readFileSync('../../apps/mobile/assets/products/gopal-1.jpg').toString('base64') } });
  assert.match(ok.body.photo, /^data:image\/jpeg;base64,/);
  const me = (await call('/me', { token })).body;
  assert.equal((await call('/me', { token, method: 'DELETE' })).status, 204);
  assert.equal((await call('/auth/login', { body: { phone: me.phone, password: 'secret123' } })).status, 401);
});
