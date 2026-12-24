// Run: node src/lib/pricing.test.ts
import assert from 'node:assert/strict';
import { quote, zoneFor, rupees, isValidPin } from './pricing.ts';

const rates = { local: 4000, sameState: 6000, otherState: 9000, freeAbove: 99900 };

// Brief example (exclusive pricing): MRP 1000, discount 100, taxable 900, GST 5% = 45, shipping 60 (same state), total 1005.
const q = quote([{ mrp: 100000, price: 90000, qty: 1, gstRate: 5 }], { origin: '110001', dest: '112345', inclusive: false, rates });
assert.deepEqual(
  [q.discount, q.taxable, q.gst, q.cgst, q.sgst, q.igst, q.zone, q.shipping, q.total],
  [10000, 90000, 4500, 2250, 2250, 0, 'sameState', 6000, 100500],
);

// Inclusive pricing, inter-state: GST extracted from the price, all IGST, free shipping above 999.
const qi = quote([{ mrp: 60000, price: 52500, qty: 2, gstRate: 5 }], { origin: '110001', dest: '560001', inclusive: true, rates });
assert.equal(qi.itemTotal, 105000);
assert.equal(qi.taxable + qi.gst, 105000);
assert.equal(qi.taxable, 100000);
assert.equal(qi.igst, 5000);
assert.equal(qi.shipping, 0);
assert.equal(qi.total, 105000);

// No PIN yet: no shipping, no zone.
assert.equal(quote([{ mrp: 100, price: 100, qty: 1, gstRate: 18 }], { origin: '110001', dest: null, inclusive: true, rates }).zone, null);

assert.equal(zoneFor('110001', '110092'), 'local');
// From Vrindavan: Mathura is local, Noida and Ghaziabad are still Uttar Pradesh, Delhi and Haryana are not.
assert.deepEqual(['281001', '201301', '201001', '110001', '122018', '121001'].map((pin) => zoneFor('281121', pin)), ['local', 'sameState', 'sameState', 'otherState', 'otherState', 'otherState']);
assert.equal(isValidPin('012345'), false);
assert.equal(isValidPin('11000'), false);
assert.equal(rupees(129900), '₹1,299');
assert.equal(rupees(4550), '₹45.50');
console.log('pricing ok');
