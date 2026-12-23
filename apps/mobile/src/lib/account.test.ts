// Run: node src/lib/account.test.ts
import assert from 'node:assert/strict';

import { emptyPersonal, mergePersonal, ownOrders, stampOrders } from './account.ts';

const orders = [{ phone: '1' }, { phone: '2' }, {}];
assert.deepEqual(ownOrders(orders, undefined), [], 'signed out sees nothing');
assert.deepEqual(ownOrders(orders, '2'), [{ phone: '2' }], 'never another number’s orders');
assert.deepEqual(ownOrders(stampOrders(orders, '1'), '2'), [{ phone: '2' }], 'old orders go to one account only');

const saved = { addresses: [{ id: 'a' }], defaultAddressId: 'a', wishlist: ['x'], recent: ['x'] };
assert.deepEqual(mergePersonal(emptyPersonal(), saved), saved, 'signing in again restores');
const merged = mergePersonal({ addresses: [{ id: 'b' }], defaultAddressId: 'b', wishlist: ['y', 'x'], recent: [] }, saved);
assert.deepEqual([merged.addresses.map((a) => a.id), merged.defaultAddressId, merged.wishlist], [['b', 'a'], 'a', ['y', 'x']], 'guest picks are kept');
console.log('account ok');
