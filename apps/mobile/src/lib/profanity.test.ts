// Run: node src/lib/profanity.test.ts
import assert from 'node:assert/strict';

import { isClean } from './profanity.ts';

for (const bad of ['This is shit', 'FUCKING bad', 'fuuuuck', 'f*ck this', 'f u c k', '$hit', 'b1tch!', 'what a chutiya seller', 'bhenchod', 'गांडू', 'sexy jhula', 'bullshit.', 'shit5', 'fuck55'])
  assert.equal(isClean(bad), false, `should block: ${bad}`);
// Ordinary words that merely contain or resemble a blocked one.
for (const ok of ['', 'Great assam tea, a classic', 'As good as it gets!', 'Passed the class in Scunthorpe', 'Shitake mushrooms', 'Sal and salt', 'Radhe Radhe! The jhula is beautiful.', 'Took 4 days, cost 550, 10 out of 10!', 'बहुत सुंदर झूला', 'Dickens would approve', 'A55 good', 'A study-cum-bedroom', 'Size S5'])
  assert.equal(isClean(ok), true, `should allow: ${ok}`);
console.log('profanity ok');
