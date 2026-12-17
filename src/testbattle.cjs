const assert = require('node:assert/strict');
global.window = {};
require('./battle.js');
const {cards, enemies, starter, base, upgrade, start, play, end, intent, stats, describe} = window.B;
let seed = 918273645;
Math.random = () => {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
};
const pick = arr => arr[Math.floor(arr.length * Math.random())];
const fresh = (opts = {}) => start({hp:70,maxHp:70,stage:1,relics:[],deck:starter,...opts});
const clone = s => JSON.parse(JSON.stringify(s));
function test() {
  let s = fresh();
  assert.deepEqual(s.hand,['slash','guard','twin','wisp','cleave']);
  assert.equal(intent(s).type,'attack');
  const frozen = clone(s);
  for (const i of [-1,1.2,5,undefined,'3']) assert.equal(play(s,i),'');
  assert.deepEqual(s, frozen);
  play(s,4);
  play(s,2);
  assert.equal(s.enemyHp, enemies[0].hp - 26);
  assert.equal(s.energy,0);
  assert.equal(play(s,0),'');
  const damage = intent(s).value;
  end(s);
  assert.equal(s.hp,70 - damage);
  assert.equal(s.exposed,1);
  assert.equal(s.hand.length,5);
  s = fresh({relics:['fang','shell','flame','bead']});
  assert.deepEqual([s.hand.length,s.energy,s.maxEnergy,s.block],[6,4,4,3]);
  play(s,3);
  play(s,2);
  assert.equal(s.enemyHp,enemies[0].hp - 16);
  play(s,1);
  end(s);
  assert.deepEqual([s.hp,s.energy,s.block,s.hand.length],[70,3,3,6]);
  assert.equal(s.exhaust[0],'wisp');
  assert.equal(stats(s).player[0].value,4);
  s = fresh({hp:1});
  s.enemyHp = 5;
  s.poison = 6;
  s.enemyBlock = 20;
  end(s);
  assert.equal(s.hp,1);
  assert.equal(s.status,'won');
  assert.equal(end(s),'');
  assert.equal(play(s,0),'');
  s = fresh({hp:1});
  end(s);
  assert.equal(s.hp,0);
  assert.equal(s.status,'lost');
  assert.equal(end(s),'');
  s = fresh({relics:['bead'],deck:Array(8).fill('gale+')});
  play(s,1);
  assert.equal(s.hand.length,7);
  s = fresh({deck:['disarm']});
  play(s,0);
  assert.equal(intent(s).value,6);
  end(s);
  assert.equal(s.hp,64);
  for (const key of Object.keys(cards)) {
    assert.ok(describe(key));
    assert.equal(upgrade(upgrade(key)),upgrade(key));
    assert.equal(base(upgrade(key)),base(key));
    const s = fresh({deck:[key]});
    assert.ok(describe(key,s));
    assert.ok(play(s,0));
    assert.ok(end(s));
    assert.deepEqual(s,clone(s));
  }
}
test();
function testIntents() {
  const expected = [
    null, ['突袭','羽盾','俯冲'], ['角击','鹿鸣','踏骨'],
    ['列阵','盾击','横斩'], ['追焰','扫尾','引火'], ['拔刀','断空斩','磨刀'],
    ['骨刺','穿林','骨墙']
  ];
  for (const [index, enemy] of enemies.entries()) {
    assert.ok(enemy.trait.length > 0 && enemy.trait.length <= 35);
    let s = fresh({stage:index+1, hp:400, maxHp:400});
    for (let i = 0; i < 9; i++) {
      const a = intent(s);
      assert.match(a.name, /^[\u4e00-\u9fff]{2,4}$/);
      if (index) assert.equal(a.name, expected[index][i % 3]);
      const before = clone(s);
      assert.deepEqual(intent(before), a);
      end(s);
      assert.equal(before.hp - s.hp, a.type === 'attack' ? a.value : 0);
      assert.equal(s.enemyBlock, a.type === 'defend' ? a.value : 0);
      assert.equal(s.fury - before.fury, a.type === 'buff' ? a.value : 0);
      s = clone(s);
    }
  }
  let s = fresh({stage:3, deck:['slash','slash']});
  end(s);
  play(s,0);
  assert.equal(intent(s).value,4);
  const partial = clone(s);
  end(partial);
  assert.equal(partial.fury,4);
  play(s,0);
  assert.equal(intent(s).value,0);
  assert.equal(intent(s).name,'断鸣');
  end(s);
  assert.equal(s.fury,0);
  assert.equal(intent(partial).value - intent(s).value,4);
  s = fresh({stage:4, deck:['disarm']});
  end(s);
  assert.equal(s.enemyBlock,11);
  assert.equal(intent(s).value,25);
  play(s,0);
  assert.equal(s.enemyBlock,3);
  assert.equal(intent(s).value,Math.floor((14 + 3) * .75));
  const shieldHit = intent(s).value;
  end(s);
  assert.equal(s.hp,70 - shieldHit);
  s = fresh({stage:5, deck:['twin','guard']});
  const initial = intent(s).value;
  play(s,s.hand.indexOf('twin'));
  assert.equal(intent(s).value,initial + 3);
  play(s,0);
  assert.equal(intent(s).value,initial + 3);
  end(s);
  assert.equal(s.hp,70 - initial - 3 + cards.guard.n);
  s = fresh({stage:6, deck:['guard','guard']});
  play(s,0);
  play(s,0);
  const almost = clone(s);
  almost.block--;
  end(almost);
  end(s);
  assert.equal(intent(almost).value - intent(s).value,8);
  assert.equal(intent(s).name,'失衡斩');
  s = fresh({stage:7, deck:['slash']});
  s.enemyHp = s.enemyMax/2 + cards.slash.n;
  const advertised = intent(s);
  play(s,0);
  assert.equal(s.enemyHp,s.enemyMax/2);
  assert.deepEqual(intent(s),advertised);
  end(s);
  assert.equal(s.hp,70 - advertised.value);
  for (const move of ['狂怒','重踏','冲撞','狂怒']) {
    assert.equal(intent(s).name,move);
    const before = s.hp, a = intent(s);
    end(s);
    assert.equal(s.hp,before - (a.type === 'attack' ? a.value : 0));
    s = clone(s);
  }
}
const priorSeed = seed;
testIntents();
seed = priorSeed;
console.log('All rule checks passed.');
function simulate(N, defense, restCount, level=0) {
  const pool = Object.keys(cards).filter(k => !cards[k].upgraded && !starter.includes(k));
  let cleared=0;
  const sample = enemies.map(()=>({n:0,dmg:0,turns:0,died:0}));
  for (let i=0;i<N;i++) {
    let hp=70, deck=starter.slice(), relics=[], rests=0;
    for(let stage=1; stage<=7; stage++) {
      const s=fresh({stage,deck,relics,hp});
      const m=sample[stage-1];
      while(s.status==='active') {
        assert.ok(s.turn<75 && s.hand.length<=7 && s.energy>=0);
        assert.equal(s.hand.length+s.draw.length+s.discard.length+s.exhaust.length,deck.length);
        const next=intent(s);
        const demand=next.type==='attack'?Math.max(next.value-s.block,0):0;
        let best=0, index=-1;
        s.hand.forEach((id,j)=>{
          const card=cards[id], key=base(id);
          if(card.cost>s.energy)return;
          let score=0;
          if(!card.cost) score=30;
          else if(card.type==='attack'){
            const damage=Number.parseInt(describe(id,s).match(/\d+/)[0])*(key==='twin'?2:key==='inferno'?5:1);
            score=damage>=s.enemyHp+s.enemyBlock?100:damage/card.cost;
            if(key==='cleave')score+=4;
            if(key==='disarm'&&demand>0)score+=5;
            if(key==='thorn'||key==='moon')score+=4;
          } else if(card.type==='power')score=s.enemyHp>25?13:1;
          else if(key==='mist')score=s.enemyHp>18?10:card.n;
          else score=demand>0?Math.min(demand,card.n)/card.cost*defense:0;
          if(score>best) {best=score;index=j;}
        });
        if(index<0) {
          const hpAfter = s.poison >= s.enemyHp ? s.hp : Math.max(0, s.hp - demand);
          assert.ok(end(s));
          assert.equal(s.hp,hpAfter,'Intent must predict HP loss in every simulated turn');
        }
        else assert.ok(play(s,index));
      }
      m.n++;m.turns+=s.turn;m.dmg+=hp-s.hp;
      if(s.status==='lost'){m.died++;break;}
      if(stage===7){cleared++;break;}
      hp=Math.min(70,s.hp+5);
      deck.push(pick(pool));
      if(stage===3||stage===6) relics.push(pick(['fang','flame','bead','shell'].filter(k=>!relics.includes(k))));
      if(hp<48&&rests<restCount){rests++;hp=Math.min(70,hp+18);}
      if(level&&stage%2===0){
        const index=deck.findIndex(id=>!cards[id].upgraded);
        if(index>=0)deck[index]=upgrade(deck[index]);
      }
    }
  }
  console.log({N,defense,restCount,level,winrate:cleared/N});
  console.table(sample.map((m,idx)=>({stage:idx+1,avgDamage:+(m.dmg/m.n).toFixed(2),avgTurns:+(m.turns/m.n).toFixed(2),died:m.died})));
}
simulate(750,1,0);
simulate(750,1.6,1);
simulate(750,2,1,1);
simulate(750,2.5,2,1);
