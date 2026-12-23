// Run: node src/lib/userName.test.ts
import assert from 'node:assert/strict';

import { firstName, initials, realName } from './userName.ts';

assert.equal(realName('Guest shopper'), '');
assert.equal(realName(undefined), '');
assert.equal(firstName('  Avinash Kumar '), 'Avinash');
assert.equal(firstName(''), '');
assert.equal(initials('avinash kumar'), 'AK');
assert.equal(initials('Guest shopper'), '');
console.log('userName ok');
