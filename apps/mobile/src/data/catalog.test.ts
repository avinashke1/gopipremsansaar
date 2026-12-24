// Run: node src/data/catalog.test.ts
import assert from 'node:assert/strict';

import { CATEGORIES, onePerModel, PRODUCTS } from './catalog.ts';

assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, PRODUCTS.length, 'ids are unique');
for (const p of PRODUCTS) {
  assert.equal(CATEGORIES.find((c) => c.id === p.categoryId)?.world, p.world, `${p.id} is in a category of its own world`);
  assert.equal(!!p.specs, p.world === 'jhula', `${p.id} has swing specs only if it is a jhula`);
}
assert.equal(PRODUCTS.find((p) => p.id === 'immunity-1')?.sku, 'GPC-0101', 'care SKUs keep their numbering');

const swings = PRODUCTS.filter((p) => p.world === 'jhula');
assert.equal(onePerModel(swings).length, 6, 'one card per swing model');
assert.equal(onePerModel(swings).find((p) => p.specs?.model === 'vrindavan')?.specs?.size, 3, 'the middle size represents it');
assert.equal(onePerModel(swings.filter((p) => p.specs?.size === 4)).every((p) => p.specs?.size === 4), true, 'a size filter is respected');
const sized = PRODUCTS.filter((p) => p.world === 'collection' && p.variant);
const cards = onePerModel(sized);
assert.equal(cards.length, new Set(sized.map((p) => p.variant!.group)).size, 'one card per sized product');
assert.deepEqual(onePerModel([...sized].reverse()).map((p) => p.id).sort(), cards.map((p) => p.id).sort(), 'sorting does not change which size is shown');
console.log('catalog ok');
