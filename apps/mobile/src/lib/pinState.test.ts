// Run: node src/lib/pinState.test.ts
import assert from 'node:assert/strict';
import { stateForPin } from './pinState.ts';

assert.equal(stateForPin('110001'), 'Delhi');
assert.equal(stateForPin('560001'), 'Karnataka');
assert.equal(stateForPin('400001'), 'Maharashtra');
assert.equal(stateForPin('403001'), 'Goa');
assert.equal(stateForPin('160017'), 'Chandigarh');
assert.equal(stateForPin('248001'), 'Uttarakhand');
assert.equal(stateForPin('500001'), 'Telangana');
assert.equal(stateForPin('737101'), 'Sikkim');
assert.equal(stateForPin('813210'), null); // Bihar/Jharkhand border range: let the shopper choose
assert.equal(stateForPin('11000'), null);
assert.equal(stateForPin('012345'), null);
console.log('pinState ok');
