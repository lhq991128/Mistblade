'use strict';
const assert = require('node:assert/strict');
global.window = global;
require('./battle.js');
require('./events.js');

const fresh = (changes = {}) => ({
  hp: 40, maxHp: 70, deck: [...B.starter, 'slash+'], gold: 65,
  stage: 2, relics: [], seen: [], ...changes
});
const ids = Object.keys(E.events);
assert.equal(ids.length, 12);
const run = fresh();
const drawn = Array.from({ length: ids.length }, () => E.draw(run));
assert.deepEqual(new Set(drawn), new Set(ids));
assert.deepEqual(drawn, run.seen);
assert.equal(E.draw(run), '');

const copy = obj => JSON.parse(JSON.stringify(obj));
const assertValid = r => {
  assert(r.hp > 0 && r.hp <= r.maxHp);
  assert(r.gold >= 0);
  assert(r.deck.length && r.deck.every(id => B.cards[id]));
  assert.equal(new Set(r.relics).size, r.relics.length);
  assert(r.relics.every(id => E.relics[id]));
};
const edge = fresh({hp: 1, maxHp: 1, gold: 0, deck: ['guard+'], relics: Object.keys(E.relics)});
const orig = Math.random;
let cases = 0;
for (const id of ids) {
  const { story, choices } = E.events[id];
  assert(story.length <= 60);
  assert(2 <= choices.length && choices.length <= 3);
  assert(choices.some((_, i) => !E.disabled(edge, id, i)));
  for (const [i, c] of choices.entries()) {
    for (const [j, effect] of c.outcomes.entries()) {
      Math.random = () => (j + 0.5) / c.outcomes.length;
      for (const input of [fresh(), edge, fresh({gold: 0}), fresh({hp: 70}),
        fresh({deck: ['slash']}), fresh({relics: Object.keys(E.relics)})]) {
        const r = copy(input);
        const disabled = E.disabled(r, id, i);
        assert.deepEqual(input, r);
        const message = E.choose(r, id, i);
        if (disabled) {
          assert.equal(message, '');
          assert.deepEqual(input, r);
          continue;
        }
        cases++;
        assert(message.length > 0);
        const expectedGold = input.gold + (effect.gold || 0)
          + (effect.relic && input.relics.length === 4 ? 30 : 0);
        assert.equal(r.gold, expectedGold);
        assert.equal(r.maxHp, input.maxHp + (effect.max || 0));
        assert.equal(r.hp, Math.min(r.maxHp, input.hp + (effect.hp || 0) + (effect.heal || 0)));
        assert.equal(r.deck.length, input.deck.length + Number(!!effect.copy) - Number(!!effect.remove));
        assert.equal(r.relics.length, Math.min(4, input.relics.length + Number(!!effect.relic)));
        if (effect.improve) {
          const changed = r.deck.filter((card, slot) => card !== input.deck[slot]);
          assert.equal(changed.length, effect.improve);
          assert(changed.every(key => B.cards[key].upgraded && (!effect.type || B.cards[key].type === effect.type)));
        }
        assertValid(r);
        const loaded = copy(r);
        assert.equal(E.choose(loaded, id, 0), '');
        assert.deepEqual(r, loaded);
      }
    }
  }
}
Math.random = orig;
assert.equal(E.choose(run, 'toString', 0), '');
assert.equal(E.choose(run, 'forge', -1), '');
for (let i = 0; i < 1000; i++) {
  const r = fresh({ deck: B.starter.slice(), gold: 30 });
  for (let j = 0; j < 6; j++) {
    r.gold += 18;
    const id = E.draw(r);
    const options = E.events[id].choices.map((_, k) => k).filter(k => !E.disabled(r, id, k));
    assert(E.choose(r, id, options[Math.floor(orig() * options.length)]));
    assertValid(r);
  }
  assert.equal(new Set(r.settled).size, 6);
}
console.log(cases + ' event outcomes checked, 1,000 runs x 6 decisions passed');
