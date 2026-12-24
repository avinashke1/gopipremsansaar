// Run: node src/lib/reviews.test.ts
import assert from 'node:assert/strict';

import { hasBought, reviewKey, summary, validStars } from './reviews.ts';

assert.equal(reviewKey('jh-vrindavan-3'), 'jh-vrindavan');
assert.equal(reviewKey('hair-1'), 'hair-1');

const orders = [{ phone: '9', lines: [{ productId: 'jh-vrindavan-4' }], done: true }, { phone: '9', lines: [{ productId: 'hair-1' }], done: false }];
const delivered = (o: { done: boolean }) => o.done;
assert.equal(hasBought(orders, '9', 'jh-vrindavan', delivered), true);
assert.equal(hasBought(orders, '8', 'jh-vrindavan', delivered), false, 'someone else bought it');
assert.equal(hasBought(orders, '9', 'hair-1', delivered), false, 'not delivered yet');
assert.equal(hasBought(orders, '9', 'hair-2', delivered), false, 'never bought');

assert.equal(validStars(0), false);
assert.equal(validStars(6), false);
assert.equal(validStars(4.5), false);
assert.equal(validStars(5), true);
assert.deepEqual(summary([{ stars: 5 }, { stars: 2 }]), { count: 2, average: 3.5 });
assert.deepEqual(summary([]), { count: 0, average: 0 });
assert.equal(reviewKey('gc-summer-net-v3'), 'gc-summer-net');
assert.equal(reviewKey('gc-raj'), 'gc-raj');
console.log('reviews ok');
