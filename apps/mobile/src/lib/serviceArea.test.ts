import assert from 'node:assert/strict';

import { isServiceable } from './serviceArea.ts';

for (const pin of ['110001', '121001', '122018', '201301', '201001', '281001', '281121']) assert.ok(isServiceable(pin), pin);
for (const pin of ['400001', '302001', '282001', '204101', '11000', '2810011', 'abcdef']) assert.ok(!isServiceable(pin), pin);
