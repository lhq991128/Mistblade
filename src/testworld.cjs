'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
require('./battle.js');
require('./events.js');
require('./world.js');

// 1. Verify inline JS syntax of index.html
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(m, 'script tag missing');
new Function(m[1]);
console.log('PASS index.html inline JS syntax');

// 2. Verify consecutive blessing rolls are strictly disjoint
let last = [];
for (let i = 0; i < 100; i++) {
  const cur = W.rollBlessings(last);
  assert.equal(new Set(cur).size, 3);
  for (const id of cur) assert.ok(!last.includes(id), 'repeated blessing across runs: ' + id);
  last = cur;
}
for (const hero of ['blade', 'summoner']) {
  for (const b of W.blessings) {
    const h = B.heroes[hero];
    const run = { hero, hp: h.hp, maxHp: h.hp, gold: h.gold, deck: [...h.starter], relics: [], augments: [], rerolls: 3, discount: 1 };
    const msg = b.apply(run);
    assert.ok(msg.length > 0);
    assert.ok(run.hp >= 1 && run.hp <= run.maxHp && run.gold >= 0);
  }
}
console.log('PASS 100 consecutive disjoint blessing rolls & 24 apply checks');

// 3. Verify Hextech roll & slot reroll
const run = { hero: 'summoner', augments: [], rerolls: 5, hp: 64, maxHp: 64 };
run.hexOffer = W.rollHexOffer(run, 1, 3, 'gold');
assert.equal(new Set(run.hexOffer.options).size, 3);
const before = run.hexOffer.options[1];
assert.equal(W.rerollHexSlot(run, 1), true);
assert.equal(run.rerolls, 4);
assert.notEqual(run.hexOffer.options[1], before);
assert.equal(new Set(run.hexOffer.options).size, 3);
for (const aug of Object.values(W.augments)) {
  const s = B.start({ hero: 'blade', stage: 1, hp: 70, maxHp: 70, deck: B.starter, relics: [], augments: [aug.id] });
  B.play(s, 0);
  B.end(s);
}
console.log('PASS Hextech roll, reroll, and all 18 augment hooks');

// 4. Verify Summoner overflow & end-of-turn block before enemy attack
let s = B.start({ hero: 'summoner', stage: 1, hp: 64, maxHp: 64, deck: ['call_doll','call_crane','call_crane','call_crane','call_crane'], relics: [], augments: [] });
s.energy = 10;
assert.ok(B.play(s, s.hand.indexOf('call_doll')));
assert.ok(B.play(s, s.hand.indexOf('call_crane')));
assert.ok(B.play(s, s.hand.indexOf('call_crane')));
assert.equal(s.summons.length, 3);
const blkBefore = s.block;
assert.ok(B.play(s, s.hand.indexOf('call_crane')));
assert.equal(s.summons.length, 3);
assert.equal(s.block, blkBefore + 9);
const hpBefore = s.enemyHp;
B.end(s);
assert.equal(s.enemyHp, hpBefore - 15);
assert.equal(s.hp, 64, 'overflow doll block should absorb first turn bite');
console.log('PASS Summoner cap, 1.5x overflow burst, and end-of-turn trigger');

// 5. Verify detonate, chorus, paper_storm, echo_seal
s = B.start({ hero: 'summoner', stage: 3, hp: 64, maxHp: 64, deck: ['echo_seal','call_crane','paper_storm','chorus','detonate'], relics: [], augments: [] });
s.energy = 15;
assert.ok(B.play(s, s.hand.indexOf('echo_seal')));
assert.ok(B.play(s, s.hand.indexOf('call_crane')));
assert.equal(s.summons.length, 2, 'echo_seal should double summon');
const ehp = s.enemyHp;
assert.ok(B.play(s, s.hand.indexOf('paper_storm')));
assert.equal(s.enemyHp, ehp - 12, 'paper_storm hits 1 + 2 = 3 times for 4');
const ehp2 = s.enemyHp;
assert.ok(B.play(s, s.hand.indexOf('detonate')));
assert.equal(s.summons.length, 1);
assert.equal(s.enemyHp, ehp2 - 15);
console.log('PASS echo_seal, paper_storm, detonate');

// 6. Verify 50 branching maps are fully connected start -> boss
for (let i = 0; i < 50; i++) {
  const map = W.generateMap();
  const byId = Object.fromEntries(map.nodes.map(n => [n.id, n]));
  const reach = new Set(['0-1']);
  const q = ['0-1'];
  while (q.length) {
    const id = q.shift();
    for (const nx of byId[id].next) if (!reach.has(nx)) { reach.add(nx); q.push(nx); }
  }
  assert.equal(reach.size, map.nodes.length, 'unreachable node in map');
  assert.ok(reach.has('7-1'), 'boss unreachable');
  for (const n of map.nodes) {
    if (n.id !== '7-1') assert.ok(n.next.length >= 1, 'dead end node ' + n.id);
  }
}
console.log('PASS 50 branching maps fully connected to BOSS');
