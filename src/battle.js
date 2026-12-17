/* 雾隐刀谭 · Battle state contains plain data so a turn can be saved and restored. */
(() => {
  'use strict';

  // Card id, title, energy, type, artwork, rarity, base and upgraded numbers.
  const design = [
    ['slash',   '斩击',   1, 'attack', 0, false, 7, 10],
    ['guard',   '防御',   1, 'skill',  1, false, 6, 9],
    ['twin',    '双斩',   1, 'attack', 2, false, 4, 6],
    ['wisp',    '狐火',   1, 'power',  3, false, 2, 3],
    ['cleave',  '重击',   2, 'attack', 4, false, 14, 19],
    ['leaf',    '竹影',   1, 'skill',  5, false, 5, 8],
    ['spark',   '惊雷',   0, 'attack', 6, false, 4, 7],
    ['moon',    '血月',   1, 'attack', 7, true,  10, 14],
    ['mist',    '鸩雾',   1, 'skill',  8, false, 6, 9],
    ['bell',    '金铃护体',1, 'power',  9, true,  4, 6],
    ['gale',    '流风',   0, 'skill', 10, true,  2, 3],
    ['inferno', '燎原',   2, 'attack',11, true,  3, 4],
    ['thorn',   '毒棘',   1, 'attack', 5, false, 7, 10],
    ['disarm',  '封刃',   1, 'attack', 0, false, 8, 12],
    ['bash',    '冰盾反击',1, 'attack', 1, false, 5, 9],
    ['venom',   '淬毒',   1, 'power',  8, true,  1, 2],
    ['frost',   '寒冰壁', 2, 'skill',  1, false, 15, 20],
    ['chain',   '追风斩', 1, 'attack',10, false, 6, 9],
  ];
  const cards = Object.create(null);
  const base = id => id.replace(/\+$/, '');
  const upgrade = id => cards[id] ? base(id) + '+' : id;
  for (const [key, name, cost, type, art, rare, n, bonus] of design) {
    for (const upgraded of [false, true]) {
      const suffix = upgraded ? '+' : '';
      cards[key + suffix] = {
        name: name + suffix, cost, type, art, rare, upgraded, n: upgraded ? bonus : n
      };
    }
  }
  const starter = ['slash','guard','twin','wisp','cleave','guard','slash','guard','leaf','slash'];
  const enemies = [
    {name:'青焰妖狼', hp:36,  atk:8,  trait:'开场扑咬。连续攻击两次后，必定防守或蓄力。'},
    {name:'赤面天狗', hp:49,  atk:11, trait:'突袭、羽盾、俯冲依次循环。羽盾时可全力进攻。'},
    {name:'白骨鹿灵', hp:72,  atk:14, trait:'角击后鸣叫蓄力。鹿鸣时用攻击打掉 14 生命可打断蓄力。'},
    {name:'青甲武士', hp:73,  atk:12, trait:'先架盾再盾击，剩余护甲全部加到盾击伤害上。'},
    {name:'紫焰妖狐', hp:83,  atk:13, trait:'追焰当回合，每打出一张攻击牌，追焰伤害就增加 3。'},
    {name:'天狗大将', hp:108, atk:16, trait:'连斩两刀后磨刀。完全格挡第一刀，第二刀基础伤害减 8。'},
    {name:'白骨鹿灵王',hp:148, atk:19, trait:'半血及以下，从下回合起改为狂怒、重踏、冲撞循环。'},
  ];

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; --i) {
      const j = Math.floor((i + 1) * Math.random());
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function drawCards(s, count) {
    while (count-- > 0 && s.hand.length < 7) {
      if (!s.draw.length) {
        if (!s.discard.length) break;
        s.draw = shuffle(s.discard.splice(0));
      }
      s.hand.push(s.draw.pop());
    }
  }

  const attack = (name, value) => ({name, type:'attack', value});
  const defend = (name, value) => ({name, type:'defend', value});
  const buff = (name, value) => ({name, type:'buff', value});

  function plan(s) {
    const atk = enemies[s.stage - 1].atk;
    const beat = (s.turn - 1) % 3;
    switch (s.stage) {
      case 2:
        return [attack('突袭', atk), defend('羽盾', 7), attack('俯冲', atk + 4)][beat];
      case 3:
        return [attack('角击', atk), {...buff('鹿鸣', 4), startHp:s.enemyHp},
          attack('踏骨', atk + 2)][beat];
      case 4:
        return [defend('列阵', 11), attack('盾击', atk + 2), attack('横斩', atk)][beat];
      case 5:
        return [attack('追焰', atk - 4), attack('扫尾', atk), buff('引火', 3)][beat];
      case 6:
        return [attack('拔刀', atk - 4), s.parried ? attack('失衡斩', atk - 4) :
          attack('断空斩', atk + 4), buff('磨刀', 3)][beat];
      case 7:
        // Lock in the new pattern only between turns. A hit that crosses the
        // threshold never replaces the move the player has already planned for.
        if (s.enemyHp * 2 <= s.enemyMax) {
          s.rageTurn ??= s.turn;
          return [buff('狂怒', 3), attack('重踏', atk + 5),
            attack('冲撞', atk - 2)][(s.turn - s.rageTurn) % 3];
        }
        return [attack('骨刺', atk - 1), attack('穿林', atk + 1), defend('骨墙', 12)][beat];
    }
    if (s.turn === 1) return attack('扑咬', atk);
    const roll = Math.random();
    if (s.streak >= 2 || (s.streak === 1 && roll < .42)) {
      return Math.random() < .48 ? defend('护身', atk - 1) : buff('长嗥', 3);
    }
    return attack('扑咬', atk + Math.floor(Math.random() * 5) - 2);
  }

  function intent(s) {
    const { type, value } = s.plan;
    const name = s.plan.name || {attack:'攻击', defend:'防守', buff:'蓄力'}[type];
    if (type === 'attack') {
      const bonus = name === '盾击' ? s.enemyBlock : name === '追焰' ? s.attacks * 3 : 0;
      const damage = Math.floor((value + bonus + s.fury) * (s.weak > 0 ? .75 : 1));
      return { name, type, value:damage, text:'将造成 ' + damage + ' 点伤害' };
    }
    if (name === '鹿鸣') {
      const left = 14 - (s.plan.startHp - s.enemyHp);
      if (left <= 0) return { name:'断鸣', type, value:0, text:'蓄力已被打断，本回合无法行动' };
      return { name, type, value, text:'将增加 ' + value + ' 点攻击，再攻击造成 ' + left + ' 点伤害可打断' };
    }
    return { name, type, value, text: type === 'defend'
      ? '将获得 ' + value + ' 点护甲'
      : '本场攻击伤害将增加 ' + value + ' 点' };
  }

  function beginTurn(s) {
    ++s.turn;
    s.maxEnergy = 3 + Number(s.turn === 1 && s.relics.includes('flame'));
    s.energy = s.maxEnergy;
    s.block = s.relics.includes('shell') ? 3 : 0;
    s.attacks = 0;
    s.skills = 0;
    drawCards(s, s.relics.includes('bead') ? 6 : 5);
    s.plan = plan(s);
  }

  function start(run) {
    const stage = Math.max(1, Math.min(7, run.stage || 1));
    const enemyMax = enemies[stage - 1].hp;
    const deck = shuffle((run.deck || starter).filter(id => cards[id]));
    if (stage === 1) {
      const opening = [];
      for (const key of starter.slice(0, 5)) {
        const i = deck.findIndex(id => base(id) === key);
        if (i !== -1) opening.push(deck.splice(i, 1)[0]);
      }
      deck.push(...opening.reverse());
    }
    const s = {
      stage, relics:[...(run.relics || [])], hp:run.hp, maxHp:run.maxHp,
      enemyHp:enemyMax, enemyMax, block:0, enemyBlock:0,
      turn:0, energy:0, maxEnergy:0, hand:[], draw:deck, discard:[], exhaust:[],
      power:0, bell:0, venom:0, fury:0, poison:0, weak:0, exposed:0,
      attacks:0, skills:0, streak:0, status:'active'
    };
    beginTurn(s);
    return s;
  }

  function strength(s) {
    return s.power + (s.relics.includes('fang') ? 2 : 0);
  }

  // The tooltip and actual hit use the same calculation, before enemy armor.
  function damage(id, s) {
    let n = cards[id].n;
    if (!s) return n;
    if (base(id) === 'bash') n += s.block;
    if (base(id) === 'chain') n += 4 * s.attacks;
    return Math.floor((n + strength(s)) * (s.exposed > 0 ? 1.5 : 1));
  }

  function describe(id, s) {
    const card = cards[id];
    if (!card) return '';
    const n = card.n;
    const hit = damage(id, s);
    const direct = '造成 ' + hit + ' 点伤害';
    const armor = '获得 ' + n + ' 点护甲';
    switch (base(id)) {
      case 'slash':   return direct;
      case 'guard':   return armor;
      case 'twin':    return '造成 ' + hit + ' × 2 点伤害';
      case 'wisp':    return '本场战斗中\n每次命中伤害 +' + n;
      case 'cleave':  return direct + '\n施加 2 回合易伤';
      case 'leaf':    return armor + '\n抽 1 张牌';
      case 'spark':   return direct + '\n抽 1 张牌，消耗';
      case 'moon':    return direct + '\n击伤时回血 3 点';
      case 'mist':    return '施加 ' + n + ' 层中毒\n毒发后减 1 层';
      case 'bell':    return '每回合首张技能牌\n额外获得 ' + n + ' 点护甲';
      case 'gale':    return '获得 1 点能量\n抽 ' + n + ' 张牌，消耗';
      case 'inferno': return '造成 ' + hit + ' × 5 点伤害';
      case 'thorn':   return direct + '\n施加 3 层中毒';
      case 'disarm':  return direct + '\n施加 2 回合虚弱';
      case 'bash':    return s ? direct + '\n已计入自身护甲' : '造成 ' + n + ' 点伤害\n另加自身护甲值';
      case 'venom':   return '本场每次命中\n施加 ' + n + ' 层中毒';
      case 'frost':   return armor + '\n抽 1 张牌';
      case 'chain':   return (s ? direct : '基础伤害 ' + n) + '\n本回合每次攻击 +4';
    }
  }

  function stats(s) {
    const player = [], enemy = [];
    function row(target, name, value, desc) {
      if (value > 0) target.push({name, value, desc});
    }
    row(player, '刀意', strength(s), '每次攻击命中额外造成等量伤害');
    row(player, '金铃', s.bell, '每回合打出首张技能牌时获得等量护甲');
    row(player, '淬毒', s.venom, '每次攻击命中施加等量中毒');
    row(enemy, '易伤', s.exposed, '受到的攻击伤害提高 50%，每回合减 1');
    row(enemy, '虚弱', s.weak, '造成的攻击伤害降低 25%，每回合减 1');
    row(enemy, '中毒', s.poison, '行动前无视护甲扣除等量生命，随后减 1 层');
    row(enemy, '狂怒', s.fury, '本场战斗攻击伤害增加等量数值');
    return {player, enemy};
  }

  function play(s, index) {
    if (s.status !== 'active' || !Number.isInteger(index)) return '';
    const id = s.hand[index];
    const card = cards[id];
    if (!card || card.cost > s.energy) return '';
    const key = base(id);
    const hpBefore = s.enemyHp, blockBefore = s.block, armorBefore = s.enemyBlock;
    const pieces = [];
    s.hand.splice(index, 1);
    s.energy -= card.cost;
    if (card.type === 'attack') {
      const hits = key === 'twin' ? 2 : key === 'inferno' ? 5 : 1;
      const amount = damage(id, s);
      ++s.attacks;
      for (let i = 0; i < hits && s.enemyHp > 0; ++i) {
        const resisted = Math.min(amount, s.enemyBlock);
        s.enemyBlock -= resisted;
        s.enemyHp = Math.max(0, s.enemyHp - amount + resisted);
        s.poison += s.venom;
      }
      if (hpBefore > s.enemyHp) pieces.push('伤害 ' + (hpBefore - s.enemyHp));
      else if (armorBefore > s.enemyBlock) pieces.push('破甲 ' + (armorBefore - s.enemyBlock));
    }
    if (card.type === 'skill' && s.skills++ === 0) s.block += s.bell;
    switch (key) {
      case 'guard': s.block += card.n; break;
      case 'leaf':
      case 'frost': s.block += card.n; drawCards(s, 1); break;
      case 'spark': drawCards(s, 1); break;
      case 'gale':
        ++s.energy;
        drawCards(s, card.n);
        pieces.push('能量 +1');
        break;
      case 'wisp': s.power += card.n; pieces.push('刀意 +' + card.n); break;
      case 'bell': s.bell += card.n; pieces.push('金铃 +' + card.n); break;
      case 'venom': s.venom += card.n; pieces.push('淬毒 +' + card.n); break;
      case 'cleave': s.exposed += 2; pieces.push('易伤 +2'); break;
      case 'disarm': s.weak += 2; pieces.push('虚弱 +2'); break;
      case 'mist':
      case 'thorn': {
        const stacks = key === 'mist' ? card.n : 3;
        s.poison += stacks;
        pieces.push('中毒 +' + stacks);
        break;
      }
      case 'moon':
        if (hpBefore > s.enemyHp && s.hp < s.maxHp) {
          const heal = Math.min(3, s.maxHp - s.hp);
          s.hp += heal;
          pieces.push('生命 +' + heal);
        }
        break;
    }
    if (s.block > blockBefore) pieces.push('护甲 +' + (s.block - blockBefore));
    if (card.type === 'power' || key === 'gale' || key === 'spark') s.exhaust.push(id);
    else s.discard.push(id);
    if (s.enemyHp === 0) s.status = 'won';
    return [card.name, ...pieces].join(' · ');
  }

  function end(s) {
    if (s.status !== 'active') return '';
    // Resolve the exact preview before enemy armor expires or poison ticks.
    const {type, value, name} = intent(s);
    s.discard.push(...s.hand.splice(0));
    s.enemyBlock = 0;
    const pieces = [];
    if (s.poison > 0) {
      const lost = Math.min(s.enemyHp, s.poison);
      pieces.push('毒伤 ' + lost);
      s.enemyHp -= lost;
      --s.poison;
      if (!s.enemyHp) {
        s.status = 'won';
        return pieces[0] + ' · 敌人倒下';
      }
    }
    if (type === 'attack') {
      ++s.streak;
      const absorbed = Math.min(s.block, value);
      s.block -= absorbed;
      const hurt = Math.min(s.hp, value - absorbed);
      s.hp -= hurt;
      if (absorbed) pieces.push('格挡 ' + absorbed);
      if (hurt) pieces.push('受伤 ' + hurt);
      if (name === '拔刀') {
        s.parried = hurt === 0;
        if (s.parried) pieces.push('敌方失衡');
      }
    } else {
      s.streak = 0;
      if (type === 'defend') {
        s.enemyBlock = value;
        pieces.push('敌方护甲 +' + value);
      } else if (value) {
        s.fury += value;
        pieces.push('敌方狂怒 +' + value);
      } else pieces.push('打断鹿鸣');
    }
    s.exposed = Math.max(0, s.exposed - 1);
    s.weak = Math.max(0, s.weak - 1);
    if (!s.hp) s.status = 'lost';
    else beginTurn(s);
    return pieces.join(' · ');
  }

  window.B = {cards, enemies, start, play, end, describe, intent, stats, starter, upgrade, base};
})();
