/* 雾隐刀谭 · Opening deity blessings, Hextech augments, and branching route map. */
(() => {
  'use strict';

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => {
    const out = a.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  // --- Opening Deity Blessings ---
  const deityLines = [
    '「月蚀将至，迷雾重重。选一份神赐，去决定你今夜的死生。」',
    '「每一轮新月，我都只降下三道不曾重复的微光。」',
    '「白狐与纸鸢皆是过客。带走你的命数，踏入山门吧。」',
    '「若不满意今夜的卦象，大可重掷尘缘，再求一签。」'
  ];

  function giveRelic(run) {
    const pool = Object.keys(window.E.relics).filter(k => !run.relics.includes(k));
    if (!pool.length) { run.gold += 35; return '遗物已满，折 35 金币'; }
    const k = pick(pool);
    run.relics.push(k);
    return '获得遗物【' + window.E.relics[k].name + '】';
  }

  function heroRarePool(run) {
    const h = run.hero || 'blade';
    return Object.keys(window.B.cards).filter(k => {
      const c = window.B.cards[k];
      return !c.upgraded && c.rare && (c.hero === h || c.hero === 'all');
    });
  }

  const blessings = [
    {
      id: 'gold_bag', name: '奉纳金囊', tag: '财富', icon: 'gold',
      desc: '立即获得 65 金币，开局商铺任君挑选。',
      apply(run) { run.gold += 65; return '神赐：金币 +65'; }
    },
    {
      id: 'max_hp', name: '古树赐寿', tag: '体魄', icon: 'heart',
      desc: '生命上限与当前生命 +14。',
      apply(run) { run.maxHp += 14; run.hp += 14; return '神赐：生命上限与生命 +14'; }
    },
    {
      id: 'relic_blood', name: '血契遗物', tag: '高风险', icon: 'fang',
      desc: '失去 12 生命，立即获得 1 件随机遗物。',
      apply(run) { run.hp = Math.max(1, run.hp - 12); return '神赐：生命 -12，' + giveRelic(run); }
    },
    {
      id: 'upgrade_two', name: '月华淬炼', tag: '强化', icon: 'attack',
      desc: '随机升级牌组中 2 张未升级的牌。',
      apply(run) {
        const idx = shuffle(run.deck.map((k, i) => !window.B.cards[k].upgraded ? i : -1).filter(i => i >= 0)).slice(0, 2);
        const names = idx.map(i => (run.deck[i] = window.B.upgrade(run.deck[i]), window.B.cards[run.deck[i]].name));
        return '神赐：升级了 ' + names.join('、');
      }
    },
    {
      id: 'rare_card', name: '秘卷真传', tag: '绝学', icon: 'deck',
      desc: '获得 1 张随机本职业已升级稀有牌。',
      apply(run) {
        const k = window.B.upgrade(pick(heroRarePool(run)));
        run.deck.push(k);
        return '神赐：获得 ' + window.B.cards[k].name;
      }
    },
    {
      id: 'remove_one', name: '斩断尘缘', tag: '精简', icon: 'bin',
      desc: '随机移除 1 张重复初始牌，并获得 25 金币。',
      apply(run) {
        const dup = run.deck.findIndex((id, i) => run.deck.indexOf(id) < i);
        const removed = dup >= 0 ? window.B.cards[run.deck.splice(dup, 1)[0]].name : '';
        run.gold += 25;
        return '神赐：' + (removed ? '移除 ' + removed + '，' : '') + '金币 +25';
      }
    },
    {
      id: 'hex_reroll', name: '命运之骰', tag: '海克斯', icon: 'bead',
      desc: '本局海克斯刷新次数 +4，并获得 25 金币。',
      apply(run) { run.rerolls = (run.rerolls || 0) + 4; run.gold += 25; return '神赐：刷新 +4，金币 +25'; }
    },
    {
      id: 'relic_gold', name: '碎金换宝', tag: '交易', icon: 'shell',
      desc: '交出全部初始金币，立即获得 1 件随机遗物。',
      apply(run) { const lost = run.gold; run.gold = 0; return '神赐：支付 ' + lost + ' 金币，' + giveRelic(run); }
    },
    {
      id: 'copy_upgrade', name: '镜月双影', tag: '构筑', icon: 'event',
      desc: '随机升级 1 张牌，并复制 1 张加入牌组。',
      apply(run) {
        const idx = shuffle(run.deck.map((k, i) => !window.B.cards[k].upgraded ? i : -1).filter(i => i >= 0))[0] ?? 0;
        run.deck[idx] = window.B.upgrade(run.deck[idx]);
        run.deck.push(run.deck[idx]);
        return '神赐：升级并复制 ' + window.B.cards[run.deck[idx]].name;
      }
    },
    {
      id: 'shop_vip', name: '幽市通票', tag: '商道', icon: 'shop',
      desc: '获得 40 金币，本局夜行商铺全部 7 折。',
      apply(run) { run.gold += 40; run.discount = 0.7; return '神赐：金币 +40，商铺 7 折'; }
    },
    {
      id: 'berserk_start', name: '破釜沉舟', tag: '豪赌', icon: 'flame',
      desc: '生命上限 -10，获得 1 件随机遗物与 35 金币。',
      apply(run) {
        run.maxHp = Math.max(20, run.maxHp - 10);
        run.hp = Math.min(run.hp, run.maxHp);
        run.gold += 35;
        return '神赐：生命上限 -10，金币 +35，' + giveRelic(run);
      }
    },
    {
      id: 'hex_bonus', name: '双星眷顾', tag: '海克斯', icon: 'buff',
      desc: '生命上限 -6，立即额外获得 1 个随机白银海克斯。',
      apply(run) {
        run.maxHp = Math.max(20, run.maxHp - 6);
        run.hp = Math.min(run.hp, run.maxHp);
        const pool = Object.values(augments).filter(a => a.tier === 'silver' && !(run.augments || []).includes(a.id));
        if (pool.length) {
          const aug = pick(pool);
          (run.augments ||= []).push(aug.id);
          return '神赐：生命上限 -6，获得【' + aug.name + '】';
        }
        run.gold += 40;
        return '神赐：生命上限 -6，金币 +40';
      }
    }
  ];

  function rollBlessings(lastIds = []) {
    const exclude = new Set(Array.isArray(lastIds) ? lastIds : []);
    let freshPool = blessings.filter(b => !exclude.has(b.id));
    if (freshPool.length < 3) freshPool = blessings.slice();
    return shuffle(freshPool).slice(0, 3).map(b => b.id);
  }

  // --- Hextech Augments (Silver / Gold / Prismatic) ---
  const tierInfo = {
    silver:    { label: '白银阶', short: '银' },
    gold:      { label: '黄金阶', short: '金' },
    prismatic: { label: '棱彩阶', short: '彩' }
  };

  const augments = {
    // Silver
    hex_swift:        { id:'hex_swift',        tier:'silver',    name:'疾风步',   desc:'每场战斗首回合额外抽 2 张牌。' },
    hex_iron:         { id:'hex_iron',         tier:'silver',    name:'坚毅护盾', desc:'每场战斗开始获得 10 点护甲。' },
    hex_sharp:        { id:'hex_sharp',        tier:'silver',    name:'利刃磨砺', desc:'刀意与灵力永久 +1。' },
    hex_vamp:         { id:'hex_vamp',         tier:'silver',    name:'汲取之牙', desc:'每次战胜敌人额外回复 8 点生命。' },
    hex_greed:        { id:'hex_greed',        tier:'silver',    name:'赏金猎手', desc:'每次战胜敌人额外获得 14 金币。' },
    hex_spark_aura:   { id:'hex_spark_aura',   tier:'silver',    name:'余烬火花', desc:'每回合结束对敌人造成 4 点穿透火焰伤害。' },

    // Gold
    hex_vanguard:     { id:'hex_vanguard',     tier:'gold',      name:'巨像勇气', desc:'每当你获得护甲时，额外获得 2 点护甲。' },
    hex_combo:        { id:'hex_combo',        tier:'gold',      name:'双重施法', desc:'每回合打出的第 3 张牌返还 1 点能量并抽 1 张牌。' },
    hex_venom_mist:   { id:'hex_venom_mist',   tier:'gold',      name:'剧毒新星', desc:'战斗开始施加 5 层中毒；每次施毒额外 +1 层。' },
    hex_spirit_tide:  { id:'hex_spirit_tide',  tier:'gold',      name:'万灵潮汐', desc:'战斗开始自动召唤 1 只纸鹤，且灵力 +2。' },
    hex_execute:      { id:'hex_execute',      tier:'gold',      name:'收集者',   desc:'敌人生命低于 18% 时，任意伤害将其直接斩杀。' },
    hex_thorns:       { id:'hex_thorns',       tier:'gold',      name:'荆棘之甲', desc:'受到敌方攻击时，反弹 6 点穿透伤害。' },

    // Prismatic
    hex_omni:         { id:'hex_omni',         tier:'prismatic', name:'珠光护手', desc:'每回合首张攻击牌伤害提高 60% 并抽 1 张牌。' },
    hex_battery:      { id:'hex_battery',      tier:'prismatic', name:'海洋龙魂', desc:'每回合最大能量 +1（选取时生命上限 -10）。', onPick(run){ run.maxHp = Math.max(20, run.maxHp - 10); run.hp = Math.min(run.hp, run.maxHp); } },
    hex_echo:         { id:'hex_echo',         tier:'prismatic', name:'终极刷新', desc:'第 2 回合开始能量 +1、多抽 2 牌；每回合首张召唤牌升 1 阶。' },
    hex_glass:        { id:'hex_glass',        tier:'prismatic', name:'玻璃大炮', desc:'所有攻击与式神伤害提高 45%（选取时生命上限 -20%）。', onPick(run){ run.maxHp = Math.max(20, Math.round(run.maxHp * 0.8)); run.hp = Math.min(run.hp, run.maxHp); } },
    hex_ascend:       { id:'hex_ascend',       tier:'prismatic', name:'飞升之印', desc:'第 4 回合起，每回合开始刀意 +2、灵力 +2、护甲 +6。' },
    hex_inferno_soul: { id:'hex_inferno_soul', tier:'prismatic', name:'炼狱龙魂', desc:'每打出 2 张攻击或召唤牌，降下 7 点业火伤害。' }
  };

  function pickTier(stage) {
    const r = Math.random();
    if (stage >= 6) return r < 0.72 ? 'prismatic' : 'gold';
    if (stage >= 3) return r < 0.42 ? 'prismatic' : 'gold';
    return r < 0.18 ? 'prismatic' : r < 0.58 ? 'gold' : 'silver';
  }

  function rollHexOffer(run, stage, count = 3, forcedTier = '') {
    const tier = forcedTier || pickTier(stage);
    const owned = new Set(run.augments || []);
    let pool = Object.values(augments).filter(a => a.tier === tier && !owned.has(a.id));
    if (pool.length < count) {
      pool = Object.values(augments).filter(a => !owned.has(a.id));
    }
    return { tier, options: shuffle(pool).slice(0, count).map(a => a.id) };
  }

  function rerollHexSlot(run, slotIndex) {
    const offer = run.hexOffer;
    if (!offer || (run.rerolls || 0) <= 0) return false;
    const owned = new Set([...(run.augments || []), ...offer.options]);
    let pool = Object.values(augments).filter(a => a.tier === offer.tier && !owned.has(a.id));
    if (!pool.length) pool = Object.values(augments).filter(a => !owned.has(a.id));
    if (!pool.length) return false;
    run.rerolls--;
    offer.options[slotIndex] = pick(pool).id;
    return true;
  }

  // --- Branching Route Map (8 rows, bottom-to-top) ---
  const nodeMeta = {
    battle: { name: '遭遇战', icon: 'attack', desc: '击败林中妖物，获取金币与新牌' },
    elite:  { name: '关卡首领', icon: 'crest', desc: '强敌镇守！胜利掉落遗物与海克斯强化' },
    boss:   { name: '最终BOSS', icon: 'crest', desc: '月蚀神社 · 白骨鹿灵王' },
    event:  { name: '神秘奇遇', icon: 'event', desc: '循着林间灯火，赴一场未知之约' },
    shop:   { name: '夜行商铺', icon: 'shop', desc: '购买遗物、强化或精简牌组' },
    rest:   { name: '篝火小憩', icon: 'flame', desc: '恢复生命，或免费锻造 1 张牌' },
    hex:    { name: '星纹祭坛', icon: 'buff', desc: '祈求一道额外的海克斯强化' }
  };

  function generateMap() {
    const r1 = shuffle(['battle', 'event', 'shop']);
    const r3 = shuffle(['event', 'shop', 'rest']);
    const r4 = shuffle([
      { type: 'battle', stage: 4 },
      { type: 'battle', stage: 5 }
    ]);
    const r6 = shuffle(['rest', 'shop', 'event']);

    const rows = [
      [{ col: 1, type: 'battle', stage: 1 }],
      r1.map((type, col) => ({ col, type, stage: type === 'battle' ? 2 : 0 })),
      [
        { col: 0, type: 'battle', stage: 2 },
        { col: 2, type: 'elite',  stage: 3 }
      ],
      r3.map((type, col) => ({ col, type, stage: 0 })),
      [
        { col: 0, ...r4[0] },
        { col: 2, ...r4[1] }
      ],
      [
        { col: 0, type: 'hex',   stage: 5 },
        { col: 2, type: 'elite', stage: 6 }
      ],
      r6.map((type, col) => ({ col, type, stage: 0 })),
      [{ col: 1, type: 'boss', stage: 7 }]
    ];

    const nodes = [];
    const byRow = rows.map((list, row) => list.map(n => {
      const node = { id: row + '-' + n.col, row, col: n.col, type: n.type, stage: n.stage, next: [] };
      nodes.push(node);
      return node;
    }));

    // Connect each row to the next without crossings, ensuring full reachability.
    for (let r = 0; r < byRow.length - 1; r++) {
      const cur = byRow[r];
      const nxt = byRow[r + 1];
      const incoming = new Set();
      cur.forEach((a, i) => {
        if (cur.length === 1) {
          nxt.forEach(b => { a.next.push(b.id); incoming.add(b.id); });
        } else if (nxt.length === 1) {
          a.next.push(nxt[0].id); incoming.add(nxt[0].id);
        } else if (cur.length === 3 && nxt.length === 2) {
          if (i === 0) { a.next.push(nxt[0].id); incoming.add(nxt[0].id); }
          else if (i === 1) { a.next.push(nxt[0].id, nxt[1].id); incoming.add(nxt[0].id); incoming.add(nxt[1].id); }
          else { a.next.push(nxt[1].id); incoming.add(nxt[1].id); }
        } else if (cur.length === 2 && nxt.length === 3) {
          if (i === 0) { a.next.push(nxt[0].id, nxt[1].id); incoming.add(nxt[0].id); incoming.add(nxt[1].id); }
          else { a.next.push(nxt[1].id, nxt[2].id); incoming.add(nxt[1].id); incoming.add(nxt[2].id); }
        } else if (cur.length === 2 && nxt.length === 2) {
          a.next.push(nxt[i].id); incoming.add(nxt[i].id);
          if (i === 0 && Math.random() < 0.65) { a.next.push(nxt[1].id); incoming.add(nxt[1].id); }
          if (i === 1 && Math.random() < 0.65) { a.next.push(nxt[0].id); incoming.add(nxt[0].id); }
        }
      });
      nxt.forEach(b => {
        if (!incoming.has(b.id)) cur[0].next.push(b.id);
      });
    }

    return { nodes, current: null, visited: [] };
  }

  function reachableNodes(map) {
    if (!map || !map.nodes?.length) return [];
    if (!map.current) return ['0-1'];
    const cur = map.nodes.find(n => n.id === map.current);
    return cur ? cur.next.slice() : [];
  }

  window.W = {
    deityLines, blessings, rollBlessings,
    tierInfo, augments, rollHexOffer, rerollHexSlot,
    nodeMeta, generateMap, reachableNodes
  };
})();
