/* 雾隐刀谭 · Battle state contains plain data so a turn can be saved and restored. */
(() => {
  'use strict';

  const heroes = {
    blade: {
      id: 'blade',
      name: '狐面刀客',
      title: '残月剑豪',
      hp: 70,
      gold: 30,
      art: 'unit0',
      passive: '精通刀意叠加、多段连击与格挡反击，招式凌厉直接。',
      starter: ['slash','guard','twin','wisp','cleave','guard','slash','guard','leaf','slash'],
      opening: ['slash','guard','twin','wisp','cleave']
    },
    summoner: {
      id: 'summoner',
      name: '纸灵术师',
      title: '幽符召唤师',
      hp: 64,
      gold: 30,
      art: 'unit_sum',
      passive: '最多唤出 3 只式神于回合末自动行动；满槽再召将引爆最前方式神，触发 1.5 倍齐鸣。',
      starter: ['call_crane','call_doll','talisman','ward','spirit_up','call_crane','talisman','ward','call_doll','call_crane'],
      opening: ['call_crane','call_doll','talisman','ward','spirit_up']
    }
  };

  const summons = {
    crane: { id:'crane', name:'纸鹤', art:'sum_crane', role:'attack', base:5, hits:1, desc:'回合末发射羽刃造成伤害' },
    doll:  { id:'doll',  name:'纸傀', art:'sum_doll',  role:'defend', base:6, hits:1, desc:'回合末为你提供护甲' },
    hound: { id:'hound', name:'墨犬', art:'sum_hound', role:'attack', base:4, hits:2, desc:'回合末连续撕咬 2 次' },
    fox:   { id:'fox',   name:'狐灵', art:'sum_fox',   role:'poison', base:4, poison:3, hits:1, desc:'回合末造成伤害并施加中毒' }
  };

  // [id, title, energy, type, art, rare, n, bonus, hero, pose]
  const design = [
    ['slash',   '斩击',   1, 'attack', 'card0',  false, 7,  10, 'blade', 'slash'],
    ['guard',   '防御',   1, 'skill',  'card1',  false, 6,  9,  'blade', 'guard'],
    ['twin',    '双斩',   1, 'attack', 'card2',  false, 4,  6,  'blade', 'spin'],
    ['wisp',    '狐火',   1, 'power',  'card3',  false, 2,  3,  'blade', 'cast'],
    ['cleave',  '重击',   2, 'attack', 'card4',  false, 14, 19, 'blade', 'heavy'],
    ['leaf',    '竹影',   1, 'skill',  'card5',  false, 5,  8,  'blade', 'guard'],
    ['spark',   '惊雷',   0, 'attack', 'card6',  false, 4,  7,  'all',   'slash'],
    ['moon',    '血月',   1, 'attack', 'card7',  true,  10, 14, 'blade', 'heavy'],
    ['mist',    '鸩雾',   1, 'skill',  'card8',  false, 6,  9,  'all',   'cast'],
    ['bell',    '金铃护体',1,'power',  'card9',  true,  4,  6,  'all',   'guard'],
    ['gale',    '流风',   0, 'skill',  'card10', true,  2,  3,  'all',   'cast'],
    ['inferno', '燎原',   2, 'attack', 'card11', true,  3,  4,  'blade', 'spin'],
    ['thorn',   '毒棘',   1, 'attack', 'card5',  false, 7,  10, 'blade', 'slash'],
    ['disarm',  '封刃',   1, 'attack', 'card0',  false, 8,  12, 'blade', 'slash'],
    ['bash',    '冰盾反击',1,'attack', 'card1',  false, 5,  9,  'blade', 'heavy'],
    ['venom',   '淬毒',   1, 'power',  'card8',  true,  1,  2,  'blade', 'cast'],
    ['frost',   '寒冰壁', 2, 'skill',  'card1',  false, 15, 20, 'all',   'guard'],
    ['chain',   '追风斩', 1, 'attack', 'card10', false, 6,  9,  'blade', 'spin'],

    // Summoner exclusive cards
    ['call_crane',  '唤纸鹤',  1, 'summon', 'scard0',  false, 0,  1,  'summoner', 'summon'],
    ['call_doll',   '唤纸傀',  1, 'summon', 'scard1',  false, 0,  1,  'summoner', 'summon'],
    ['call_hound',  '唤墨犬',  2, 'summon', 'scard2',  false, 0,  1,  'summoner', 'summon'],
    ['call_fox',    '唤狐灵',  2, 'summon', 'scard3',  true,  0,  1,  'summoner', 'summon'],
    ['talisman',    '驱符击',  1, 'attack', 'scard4',  false, 5,  8,  'summoner', 'slash'],
    ['ward',        '纸障',    1, 'skill',  'scard5',  false, 5,  8,  'summoner', 'guard'],
    ['spirit_up',   '聚灵阵',  1, 'power',  'scard6',  false, 2,  3,  'summoner', 'cast'],
    ['detonate',    '符爆',    1, 'attack', 'scard7',  false, 15, 22, 'summoner', 'burst'],
    ['chorus',      '百鬼齐鸣',2, 'skill',  'scard8',  true,  1,  2,  'summoner', 'summon'],
    ['soul_bond',   '灵契',    1, 'skill',  'scard9',  false, 2,  3,  'summoner', 'cast'],
    ['paper_storm', '千纸刃',  1, 'attack', 'scard10', false, 4,  6,  'summoner', 'spin'],
    ['echo_seal',   '复刻符',  2, 'power',  'scard11', true,  1,  2,  'summoner', 'cast']
  ];

  const cards = Object.create(null);
  const base = id => id.replace(/\+$/, '');
  const upgrade = id => cards[id] ? base(id) + '+' : id;
  for (const [key, name, cost, type, art, rare, n, bonus, hero, pose] of design) {
    for (const upgraded of [false, true]) {
      const suffix = upgraded ? '+' : '';
      cards[key + suffix] = {
        name: name + suffix, cost, type, art, rare, upgraded,
        n: upgraded ? bonus : n, hero, pose
      };
    }
  }
  const starter = heroes.blade.starter;

  const enemies = [
    {name:'青焰妖狼',   hp:36,  atk:8,  role:'normal', trait:'开场扑咬。连续攻击两次后，必定防守或蓄力。'},
    {name:'赤面天狗',   hp:49,  atk:11, role:'normal', trait:'突袭、羽盾、俯冲依次循环。羽盾时可全力进攻。'},
    {name:'白骨鹿灵',   hp:72,  atk:14, role:'elite',  trait:'角击后鸣叫蓄力。鹿鸣时用攻击打掉 14 生命可打断蓄力。'},
    {name:'青甲武士',   hp:73,  atk:12, role:'normal', trait:'先架盾再盾击，剩余护甲全部加到盾击伤害上。'},
    {name:'紫焰妖狐',   hp:83,  atk:13, role:'normal', trait:'追焰当回合，每打出一张攻击牌，追焰伤害就增加 3。'},
    {name:'天狗大将',   hp:108, atk:16, role:'elite',  trait:'连斩两刀后磨刀。完全格挡第一刀，第二刀基础伤害减 8。'},
    {name:'白骨鹿灵王', hp:148, atk:19, role:'boss',   trait:'半血及以下，从下回合起改为狂怒、重踏、冲撞循环。'}
  ];

  // Ephemeral visual event queue (never serialized inside battle state `s`).
  let fxQueue = [];
  const pushFx = ev => fxQueue.push(ev);
  function drainFx() {
    const out = fxQueue;
    fxQueue = [];
    return out;
  }

  const hasAug = (s, id) => !!(s && s.augments && s.augments.includes(id));

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; --i) {
      const j = Math.floor((i + 1) * Math.random());
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function drawCards(s, count) {
    let drawn = 0;
    while (count-- > 0 && s.hand.length < 7) {
      if (!s.draw.length) {
        if (!s.discard.length) break;
        s.draw = shuffle(s.discard.splice(0));
      }
      s.hand.push(s.draw.pop());
      drawn++;
    }
    return drawn;
  }

  function gainBlock(s, amount) {
    if (amount <= 0) return 0;
    const total = amount + (hasAug(s, 'hex_vanguard') ? 2 : 0);
    s.block += total;
    return total;
  }

  function dealEnemyDamage(s, amount, isDirect = false) {
    if (amount <= 0 || s.enemyHp <= 0) return { hp: 0, block: 0, executed: false };
    let hpLost = 0, blockLost = 0;
    if (isDirect) {
      hpLost = Math.min(s.enemyHp, amount);
      s.enemyHp -= hpLost;
    } else {
      blockLost = Math.min(amount, s.enemyBlock);
      s.enemyBlock -= blockLost;
      hpLost = Math.min(s.enemyHp, amount - blockLost);
      s.enemyHp -= hpLost;
    }
    let executed = false;
    if (hpLost > 0 && s.enemyHp > 0 && hasAug(s, 'hex_execute') && s.enemyHp / s.enemyMax < 0.18) {
      hpLost += s.enemyHp;
      s.enemyHp = 0;
      executed = true;
      pushFx({ type: 'execute', label: '收集者斩杀！' });
    }
    return { hp: hpLost, block: blockLost, executed };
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

  function spirit(s) {
    return (s?.spirit || 0) + (hasAug(s, 'hex_sharp') ? 1 : 0) + (hasAug(s, 'hex_spirit_tide') ? 2 : 0);
  }

  function summonPower(unit, s, mult = 1) {
    const def = summons[unit.id];
    const tierBonus = (unit.tier || 0) * 2;
    const sp = spirit(s);
    const raw = (def.base + tierBonus + sp) * mult;
    if (def.role === 'defend') return Math.floor(raw);
    const exposed = s && s.exposed > 0 ? 1.5 : 1;
    const glass = hasAug(s, 'hex_glass') ? 1.45 : 1;
    return Math.floor(raw * exposed * glass);
  }

  function triggerSummon(s, unit, slotIndex, mult = 1, pieces = []) {
    const def = summons[unit.id];
    if (!def || s.enemyHp <= 0) return;
    if (def.role === 'defend') {
      const val = summonPower(unit, s, mult);
      const gained = gainBlock(s, val);
      pieces.push(def.name + (mult > 1 ? '齐鸣' : '') + '护甲 +' + gained);
      pushFx({ type: 'summon_act', slot: slotIndex, role: 'defend', value: gained, name: def.name });
    } else {
      const val = summonPower(unit, s, mult);
      let totalHp = 0;
      for (let h = 0; h < def.hits && s.enemyHp > 0; h++) {
        const res = dealEnemyDamage(s, val, false);
        totalHp += res.hp;
      }
      if (def.role === 'poison' && s.enemyHp > 0) {
        const p = Math.floor((def.poison + (unit.tier || 0) * 2) * mult) + (hasAug(s, 'hex_venom_mist') ? 1 : 0);
        s.poison += p;
        pieces.push(def.name + '中毒 +' + p);
      }
      if (totalHp > 0) pieces.push(def.name + (mult > 1 ? '齐鸣' : '') + ' ' + totalHp);
      pushFx({ type: 'summon_act', slot: slotIndex, role: def.role, value: totalHp, name: def.name });
    }
  }

  function addSummon(s, unitId, tier, pieces) {
    s.summons ||= [];
    if (s.summons.length >= 3) {
      const oldest = s.summons.shift();
      triggerSummon(s, oldest, 0, 1.5, pieces);
    }
    const unit = { id: unitId, tier: tier || 0 };
    s.summons.push(unit);
    const def = summons[unitId];
    pieces.push('召唤' + def.name + (unit.tier ? '+' : ''));
    pushFx({ type: 'summon_new', slot: s.summons.length - 1, id: unitId });
    return unit;
  }

  function beginTurn(s) {
    ++s.turn;
    const battery = hasAug(s, 'hex_battery') ? 1 : 0;
    const flame = s.turn === 1 && s.relics.includes('flame') ? 1 : 0;
    const echoEnergy = s.turn === 2 && hasAug(s, 'hex_echo') ? 1 : 0;
    s.maxEnergy = 3 + battery + flame + echoEnergy;
    s.energy = s.maxEnergy;
    s.block = 0;
    if (s.relics.includes('shell')) gainBlock(s, 3);
    if (s.turn === 1 && hasAug(s, 'hex_iron')) gainBlock(s, 10);
    if (s.turn >= 4 && hasAug(s, 'hex_ascend')) {
      s.power += 2;
      s.spirit += 2;
      gainBlock(s, 6);
      pushFx({ type: 'aug', label: '飞升 · 全属性强化' });
    }
    s.attacks = 0;
    s.skills = 0;
    s.summoned = 0;
    s.playedTurn = 0;
    let drawN = s.relics.includes('bead') ? 6 : 5;
    if (s.turn === 1 && hasAug(s, 'hex_swift')) drawN += 2;
    if (s.turn === 2 && hasAug(s, 'hex_echo')) drawN += 2;
    drawCards(s, drawN);
    s.plan = plan(s);
  }

  function start(run) {
    const heroId = heroes[run.hero] ? run.hero : 'blade';
    const heroDef = heroes[heroId];
    const stage = Math.max(1, Math.min(7, run.stage || 1));
    const enemyMax = enemies[stage - 1].hp;
    const deck = shuffle((run.deck || heroDef.starter).filter(id => cards[id]));
    if (stage === 1 && heroDef.opening) {
      const opening = [];
      for (const key of heroDef.opening) {
        const i = deck.findIndex(id => base(id) === key);
        if (i !== -1) opening.push(deck.splice(i, 1)[0]);
      }
      deck.push(...opening.reverse());
    }
    const s = {
      hero: heroId,
      stage,
      relics: [...(run.relics || [])],
      augments: [...(run.augments || [])],
      hp: run.hp,
      maxHp: run.maxHp,
      enemyHp: enemyMax,
      enemyMax,
      block: 0,
      enemyBlock: 0,
      turn: 0,
      energy: 0,
      maxEnergy: 0,
      hand: [],
      draw: deck,
      discard: [],
      exhaust: [],
      summons: [],
      power: 0,
      spirit: 0,
      echo: 0,
      bell: 0,
      venom: 0,
      fury: 0,
      poison: 0,
      weak: 0,
      exposed: 0,
      attacks: 0,
      skills: 0,
      summoned: 0,
      playedTurn: 0,
      infernoCount: 0,
      streak: 0,
      status: 'active'
    };
    if (hasAug(s, 'hex_venom_mist')) s.poison += 5;
    if (hasAug(s, 'hex_spirit_tide')) s.summons.push({ id: 'crane', tier: 0 });
    fxQueue = [];
    beginTurn(s);
    return s;
  }

  function strength(s) {
    return (s?.power || 0) + (s?.relics?.includes('fang') ? 2 : 0) + (hasAug(s, 'hex_sharp') ? 1 : 0);
  }

  function damage(id, s) {
    const key = base(id);
    let n = cards[id].n;
    if (!s) return n;
    if (key === 'bash') n += s.block;
    if (key === 'chain') n += 4 * s.attacks;
    if (key === 'detonate') {
      n = (s.summons && s.summons.length > 0) ? (n + spirit(s) * 3) : 6;
    }
    let val = (n + strength(s)) * (s.exposed > 0 ? 1.5 : 1);
    if (hasAug(s, 'hex_glass')) val *= 1.45;
    if (hasAug(s, 'hex_omni') && s.attacks === 0 && cards[id].type === 'attack') val *= 1.6;
    return Math.floor(val);
  }

  function describe(id, s) {
    const card = cards[id];
    if (!card) return '';
    const n = card.n;
    const hit = damage(id, s);
    const direct = '造成 ' + hit + ' 点伤害';
    const blkBonus = hasAug(s, 'hex_vanguard') ? 2 : 0;
    const armor = '获得 ' + (n + blkBonus) + ' 点护甲';
    const sp = spirit(s);
    const sCount = s?.summons?.length || 0;
    switch (base(id)) {
      case 'slash':   return direct;
      case 'guard':   return armor;
      case 'twin':    return '造成 ' + hit + ' × 2 点伤害';
      case 'wisp':    return '本场战斗中\n每次命中伤害 +' + n;
      case 'cleave':  return direct + '\n施加 2 回合易伤';
      case 'leaf':    return armor + '\n抽 1 张牌';
      case 'spark':   return direct + '\n抽 1 张牌，消耗';
      case 'moon':    return direct + '\n击伤时回血 3 点';
      case 'mist':    return '施加 ' + (n + (hasAug(s, 'hex_venom_mist') ? 1 : 0)) + ' 层中毒\n毒发后减 1 层';
      case 'bell':    return '每回合首张技能牌\n额外获得 ' + n + ' 点护甲';
      case 'gale':    return '获得 1 点能量\n抽 ' + n + ' 张牌，消耗';
      case 'inferno': return '造成 ' + hit + ' × 5 点伤害';
      case 'thorn':   return direct + '\n施加 ' + (3 + (hasAug(s, 'hex_venom_mist') ? 1 : 0)) + ' 层中毒';
      case 'disarm':  return direct + '\n施加 2 回合虚弱';
      case 'bash':    return s ? direct + '\n已计入自身护甲' : '造成 ' + n + ' 点伤害\n另加自身护甲值';
      case 'venom':   return '本场每次命中\n施加 ' + n + ' 层中毒';
      case 'frost':   return armor + '\n抽 1 张牌';
      case 'chain':   return (s ? direct : '基础伤害 ' + n) + '\n本回合每次攻击 +4';

      // Summoner cards
      case 'call_crane': return '召唤纸鹤' + (n ? '+' : '') + '\n回合末造成 ' + (5 + n * 2 + sp) + ' 伤害';
      case 'call_doll':  return '召唤纸傀' + (n ? '+' : '') + '\n回合末获得 ' + (6 + n * 2 + sp + blkBonus) + ' 护甲';
      case 'call_hound': return '召唤墨犬' + (n ? '+' : '') + '并立即行动\n连咬 ' + (4 + n * 2 + sp) + ' × 2';
      case 'call_fox':   return '召唤狐灵' + (n ? '+' : '') + '并立即行动\n造成 ' + (4 + n * 2 + sp) + ' 伤并施毒';
      case 'talisman':   return direct + '\n令随机 1 只式神行动';
      case 'ward': {
        const per = card.upgraded ? 3 : 2;
        return '获得 ' + (n + sCount * per + blkBonus) + ' 点护甲\n每有 1 只式神 +' + per;
      }
      case 'spirit_up':  return '本场灵力 +' + n + '\n抽 1 张牌';
      case 'detonate':   return s && !sCount ? direct + '\n（无式神可献祭）' : '献祭最前方式神\n' + direct + '，抽 1 牌';
      case 'chorus':     return card.upgraded ? '灵力 +2，随后\n所有式神立即行动' : '所有式神立即行动\n触发回合末效果';
      case 'soul_bond':  return '抽 ' + n + ' 张牌，若有式神\n能量 +1，消耗';
      case 'paper_storm':return s ? '造成 ' + hit + ' × ' + (1 + sCount) + ' 点伤害\n每有 1 只式神 +1 次' : '造成 ' + n + ' 点伤害\n每有 1 只式神 +1 次';
      case 'echo_seal':  return '每回合前 ' + n + ' 张召唤牌\n额外召唤 1 次';
    }
    return '';
  }

  function stats(s) {
    const player = [], enemy = [];
    function row(target, name, value, desc) {
      if (value > 0) target.push({name, value, desc});
    }
    row(player, '刀意', strength(s), '每次攻击命中额外造成等量伤害');
    row(player, '灵力', spirit(s), '所有式神的伤害与护甲额外提高等量数值');
    row(player, '复刻', s.echo || 0, '每回合前若干张召唤牌额外召唤 1 次');
    row(player, '金铃', s.bell, '每回合打出首张技能牌时获得等量护甲');
    row(player, '淬毒', s.venom, '每次攻击命中施加等量中毒');
    row(enemy, '易伤', s.exposed, '受到的攻击与式神伤害提高 50%，每回合减 1');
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
    s.playedTurn = (s.playedTurn || 0) + 1;
    s.summons ||= [];

    if (card.type === 'attack') {
      const hits = key === 'twin' ? 2 : key === 'inferno' ? 5 : key === 'paper_storm' ? (1 + s.summons.length) : 1;
      const amount = damage(id, s);
      const firstAttack = s.attacks === 0;
      if (key === 'detonate' && s.summons.length > 0) {
        const sacrificed = s.summons.shift();
        pieces.push('献祭' + summons[sacrificed.id].name);
        pushFx({ type: 'detonate', name: summons[sacrificed.id].name });
      }
      ++s.attacks;
      for (let i = 0; i < hits && s.enemyHp > 0; ++i) {
        dealEnemyDamage(s, amount, false);
        if (s.venom > 0) s.poison += s.venom + (hasAug(s, 'hex_venom_mist') ? 1 : 0);
      }
      if (hpBefore > s.enemyHp) pieces.push('伤害 ' + (hpBefore - s.enemyHp));
      else if (armorBefore > s.enemyBlock) pieces.push('破甲 ' + (armorBefore - s.enemyBlock));
      if (firstAttack && hasAug(s, 'hex_omni')) {
        drawCards(s, 1);
        pieces.push('珠光抽牌');
      }
      if (key === 'detonate' && pieces.some(p => p.startsWith('献祭'))) drawCards(s, 1);
      if (key === 'talisman' && s.summons.length > 0 && s.enemyHp > 0) {
        const idx = Math.floor(Math.random() * s.summons.length);
        triggerSummon(s, s.summons[idx], idx, 1, pieces);
      }
    }

    if (card.type === 'skill' && s.skills++ === 0 && s.bell > 0) gainBlock(s, s.bell);

    if (card.type === 'summon') {
      const tier = card.n + (s.summoned === 0 && hasAug(s, 'hex_echo') ? 1 : 0);
      const repeats = 1 + (s.summoned < (s.echo || 0) ? 1 : 0);
      s.summoned++;
      const mapUnit = { call_crane:'crane', call_doll:'doll', call_hound:'hound', call_fox:'fox' };
      const unitId = mapUnit[key];
      const actNow = key === 'call_hound' || key === 'call_fox';
      for (let r = 0; r < repeats && s.enemyHp > 0; r++) {
        const unit = addSummon(s, unitId, tier, pieces);
        if (actNow) triggerSummon(s, unit, s.summons.length - 1, 1, pieces);
      }
    }

    switch (key) {
      case 'guard': gainBlock(s, card.n); break;
      case 'leaf':
      case 'frost': gainBlock(s, card.n); drawCards(s, 1); break;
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
        const stacks = (key === 'mist' ? card.n : 3) + (hasAug(s, 'hex_venom_mist') ? 1 : 0);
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
      case 'ward': {
        const per = card.upgraded ? 3 : 2;
        gainBlock(s, card.n + s.summons.length * per);
        break;
      }
      case 'spirit_up':
        s.spirit = (s.spirit || 0) + card.n;
        drawCards(s, 1);
        pieces.push('灵力 +' + card.n);
        break;
      case 'chorus':
        if (card.upgraded) {
          s.spirit = (s.spirit || 0) + 2;
          pieces.push('灵力 +2');
        }
        for (let si = 0; si < s.summons.length && s.enemyHp > 0; si++) {
          triggerSummon(s, s.summons[si], si, 1, pieces);
        }
        if (!s.summons.length) pieces.push('无式神响应');
        break;
      case 'soul_bond':
        drawCards(s, card.n);
        if (s.summons.length > 0) {
          ++s.energy;
          pieces.push('能量 +1');
        }
        break;
      case 'echo_seal':
        s.echo = (s.echo || 0) + card.n;
        pieces.push('复刻 +' + card.n);
        break;
    }

    // Hextech triggers on card play
    if (hasAug(s, 'hex_combo') && s.playedTurn === 3) {
      ++s.energy;
      drawCards(s, 1);
      pieces.push('双重施法 +1能量');
      pushFx({ type: 'aug', label: '双重施法 +1⚡' });
    }
    if (hasAug(s, 'hex_inferno_soul') && (card.type === 'attack' || card.type === 'summon') && s.enemyHp > 0) {
      s.infernoCount = (s.infernoCount || 0) + 1;
      if (s.infernoCount % 2 === 0) {
        const res = dealEnemyDamage(s, 7, false);
        pieces.push('业火 ' + (res.hp || 7));
        pushFx({ type: 'inferno', value: res.hp || 7 });
      }
    }

    if (s.block > blockBefore) pieces.push('护甲 +' + (s.block - blockBefore));
    if (card.type === 'power' || key === 'gale' || key === 'spark' || key === 'soul_bond') s.exhaust.push(id);
    else s.discard.push(id);
    if (s.enemyHp === 0) s.status = 'won';
    return [card.name, ...pieces].join(' · ');
  }

  function end(s) {
    if (s.status !== 'active') return '';
    // Resolve the exact preview before enemy armor expires or poison ticks.
    const {type, value, name} = intent(s);
    s.discard.push(...s.hand.splice(0));
    s.summons ||= [];
    const pieces = [];

    // 1. Active shikigami trigger at end of player turn (before enemy attacks!)
    for (let i = 0; i < s.summons.length && s.enemyHp > 0; i++) {
      triggerSummon(s, s.summons[i], i, 1, pieces);
    }
    // 2. End-of-turn augment: 余烬火花
    if (hasAug(s, 'hex_spark_aura') && s.enemyHp > 0) {
      const res = dealEnemyDamage(s, 4, true);
      pieces.push('余烬 ' + res.hp);
      pushFx({ type: 'inferno', value: res.hp });
    }
    if (!s.enemyHp) {
      s.status = 'won';
      return pieces.join(' · ') + (pieces.length ? ' · ' : '') + '敌人倒下';
    }

    s.enemyBlock = 0;
    if (s.poison > 0) {
      const lost = Math.min(s.enemyHp, s.poison);
      pieces.push('毒伤 ' + lost);
      s.enemyHp -= lost;
      --s.poison;
      if (!s.enemyHp) {
        s.status = 'won';
        return pieces.join(' · ') + ' · 敌人倒下';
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
      if (hasAug(s, 'hex_thorns') && value > 0 && s.enemyHp > 0) {
        const ref = dealEnemyDamage(s, 6, true);
        pieces.push('荆棘 ' + ref.hp);
        pushFx({ type: 'inferno', value: ref.hp });
      }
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
    if (!s.enemyHp) s.status = 'won';
    else if (!s.hp) s.status = 'lost';
    else beginTurn(s);
    return pieces.join(' · ');
  }

  window.B = {
    heroes, summons, cards, enemies, start, play, end,
    describe, intent, stats, starter, upgrade, base,
    damage, summonPower, spirit, drainFx
  };
})();
