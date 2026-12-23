// Run: node src/lib/invoice.test.ts
import assert from 'node:assert/strict';

import { invoiceHtml, type InvoiceData } from './invoice.ts';

const d: InvoiceData = {
  store: { name: 'Gopi Prem Sansaar', address: null, gstin: null },
  number: 'GPS-DEMO-1', placedAt: '23 Dec', asOf: '23 Dec, 11 pm', stages: ['Order confirmed', 'Packed', 'Delivered'], stage: 1, payment: 'PhonePe',
  address: { name: '<img src=x>', phone: '9', lines: 'A & B' },
  items: [{ name: 'Swing', hsn: '1', qty: 2, price: 10500, gstRate: 5 }],
  total: 25000,
};
const html = invoiceHtml(d);
assert.ok(html.includes('<b>Packed</b>'), 'shows the current status');
assert.ok(invoiceHtml({ ...d, stage: 2 }).includes('<b>Delivered</b>'), 'follows the status');
assert.ok(!html.includes('<img'), 'shopper text is escaped');
assert.ok(html.includes('₹210') && html.includes('₹40') && html.includes('₹10') && html.includes('₹250'), 'items, delivery, GST, total');
assert.ok(html.includes('Not a tax invoice'));
assert.ok(html.includes('aria-label="Gopi Prem Sansaar logo"'), 'carries the logo');
console.log('invoice ok');
