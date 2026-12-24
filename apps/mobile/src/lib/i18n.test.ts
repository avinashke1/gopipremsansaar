import assert from 'node:assert/strict';

import { HI } from '../content/hi.ts';
import { translate } from './i18n.ts';

const dict = { Save: 'सहेजें', '{n} items': '{n} सामान', 'Remove {p}': '{p} हटाएँ', Tea: 'चाय' };
assert.equal(translate('Save', dict), 'सहेजें');
assert.equal(translate('  Save ', dict), '  सहेजें ');
assert.equal(translate('3 items', dict), '3 सामान');
assert.equal(translate('Remove Tea', dict), 'Tea'.replace('Tea', 'चाय हटाएँ'));
assert.equal(translate('Tea · 3 items · GPS-1', dict), 'चाय · 3 सामान · GPS-1');
assert.equal(translate('Unknown text', dict), 'Unknown text');
// every placeholder in a translation must exist in its English key
for (const [en, hi] of Object.entries(HI))
  for (const name of hi.match(/\{\w+\}/g) ?? []) assert.ok(en.includes(name), `${en} lost ${name}`);
console.log('i18n ok');
