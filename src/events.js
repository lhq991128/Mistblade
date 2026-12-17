// One fresh encounter per fork. Only plain values are added to the saved run.
(() => {
  'use strict';

  const relics = {
    fang:  { name: '狼牙坠', desc: '每次攻击伤害 +2' },
    shell: { name: '玄龟甲', desc: '每回合开始获得 3 点护甲' },
    flame: { name: '狐火灯', desc: '每场战斗首回合能量 +1' },
    bead:  { name: '琉璃珠', desc: '每回合多抽 1 张牌' }
  };

  const pick = list => list[Math.floor(Math.random() * list.length)];
  const card = id => window.B.cards[id];
  const canImprove = id => window.B.upgrade(id) !== id;
  const upgraded = id => window.B.base(id) !== id;
  const spares = deck => deck.filter((id, i) => !upgraded(id) && deck.indexOf(id) < i);
  const health = n => ({ heal: n });
  const money = n => ({ gold: n });

  // Alternative outcomes have equal probability. Check even the worst case
  // before charging the player, so a choice cannot silently end the run.
  const option = (title, desc, line, ...outcomes) => ({ title, desc, line, outcomes });
  const events = {
    procession: {
      name: '狐火出嫁',
      story: '一排红伞从杉木间飘过。新娘挑起轿帘，见你戴着白狐面，便往旁边挪了挪。',
      choices: [
        option('随一份礼', '付 42 金币，获随机遗物（集齐折 30 金币）', '花轿走远，掌心还留着一件回礼。', { gold: -42, relic: true }),
        option('吹一曲芦笛', '获得 14 金币', '小狐狸们把赏钱塞满了你的袖口。', money(14)),
        option('赴宴', '恢复 10 生命', '白瓷盏中盛着一盏温甜的米酒。', health(10))
      ]
    },
    forge: {
      name: '不眠刀匠',
      story: '铁砧旁只有一双悬空的手。它们先向你讨钱，见你没动，又伸出指尖点了点刀刃。',
      choices: [
        option('请他重锻', '付 34 金币，随机升级 2 张牌', '一声锤响，两道寒光。', { gold: -34, improve: 2 }),
        option('以血淬刃', '失去 5 生命，随机升级 1 张牌', '刀身现出一线朱砂。', { hp: -5, improve: 1 }),
        option('借火取暖', '恢复 9 生命', '炉子里最后一点炭火，刚好烘干你的衣裳。', health(9))
      ]
    },
    well: {
      name: '井中月',
      story: '井里有两轮月亮。你俯身去看，水里的刀客比你先一步拔刀，演了一遍你的绝招。',
      choices: [
        option('照影学刀', '付 18 金币，复制 1 张随机已升级的牌', '井里那人将刀送还给你。', { gold: -18, copy: true }),
        option('掬月而饮', '恢复 13 生命', '月影碎在舌尖，透着一点凉意。', health(13)),
        option('打捞许愿钱', '获得 11 金币', '铜钱上的愿望早被井水磨平。', money(11))
      ]
    },
    shadow: {
      name: '借影人',
      story: '路旁裁缝卖着黑绸。她想剪走你脚边的一寸影子，说是给没能长大的孩子缝一件冬衣。',
      choices: [
        option('借她一寸', '生命上限 −5，获得 48 金币', '她把找零缝进你的刀袋，影子短了一截。', { max: -5, gold: 48 }),
        option('买件冬衣', '付 25 金币，生命上限和当前生命 +6', '衣领内绣着一盏小灯。', { gold: -25, max: 6, heal: 6 }),
        option('替她穿针', '恢复 9 生命', '你喝了一碗她煮的生姜汤。', health(9))
      ]
    },
    spring: {
      name: '雪猿温泉',
      story: '石潭里挤满了闭目泡汤的白猿。老猿头顶一方热巾，把写着价钱的木牌翻给你看。',
      choices: [
        option('独享药浴', '付 24 金币，恢复 26 生命', '草药的香气散去，旧伤已不再作痛。', { gold: -24, heal: 26 }),
        option('跳进冷泉', '生命上限和当前生命 +4', '猿群齐声喝彩。', { max: 4, heal: 4 }),
        option('池边濯足', '恢复 12 生命', '一只小猿悄悄递来半块柚子。', health(12))
      ]
    },
    crow: {
      name: '八咫鸦的赌局',
      story: '三足乌鸦用两只爪子扣住两枚茶盏，第三只爪子朝你摊开。盏下，一边是宝，一边是药。',
      choices: [
        option('押左盏', '付 20 金币，等概率获随机遗物或恢复 10 生命', '乌鸦掀开茶盏。', { gold: -20, relic: true }, { gold: -20, heal: 10 }),
        option('替它招客', '获得 15 金币', '树枝上很快挤满了看热闹的鸦。', money(15)),
        option('喝口热茶', '恢复 8 生命', '那只空爪子给你斟满了茶。', health(8))
      ]
    },
    bones: {
      name: '断角卜',
      story: '巫女拾起一截断鹿角，问你愿不愿用一滴血，看一眼山顶的月亮。',
      choices: [
        option('问前程', '失去 6 生命，等概率随机升级 2 张牌或获 28 金币', '骨纹裂开，映出一条新路。', { hp: -6, improve: 2 }, { hp: -6, gold: 28 }),
        option('问来路', '付 18 金币，随机升级 1 张牌', '你记起了师父藏在最后一式里的变招。', { gold: -18, improve: 1 }),
        option('不问吉凶', '恢复 10 生命', '巫女笑了，给你一枚煮熟的山栗。', health(10))
      ]
    },
    graves: {
      name: '无名刀冢',
      story: '乱石间斜插着生锈的刀。风过时，刀镡叮当作响，其中两柄恰好同声。',
      choices: [
        option('留下一式', '移除 1 张随机重复的未升级牌，获得 12 金币', '刀冢里少了一重回音。', { remove: true, gold: 12 }),
        option('磨去锈迹', '付 16 金币，随机升级 1 张攻击牌', '刀光从锈色里透出来。', { gold: -16, improve: 1, type: 'attack' }),
        option('倚石小憩', '恢复 11 生命', '风静了片刻。', health(11))
      ]
    },
    bells: {
      name: '鹿鸣回廊',
      story: '檐下挂满成对的铜铃。你往前走一步，身后便多一声蹄响。唯独尽头那只铃不响。',
      choices: [
        option('伸手探铃', '失去 8 生命，获随机遗物（集齐折 30 金币）', '铃舌划破手心，蹄声戛然而止。', { hp: -8, relic: true }),
        option('屏息听风', '恢复 12 生命', '你听出了风里的空隙，安然走出回廊。', health(12))
      ]
    },
    ferry: {
      name: '夜渡',
      story: '船夫手中没有桨，只拿着一根断弦。他说，只要有人唱歌，船就能自己找到对岸。',
      choices: [
        option('唱故乡的歌', '等概率获得 26 金币或恢复 16 生命', '对岸有人和你唱起了同一首歌。', money(26), health(16)),
        option('买下断弦', '付 18 金币，随机升级 1 张技能牌', '你把弦缠上刀柄，手里的刀轻了许多。', { gold: -18, improve: 1, type: 'skill' }),
        option('沿岸步行', '获得 10 金币', '你在浅滩捡到了几枚船钱。', money(10))
      ]
    },
    lantern: {
      name: '百目灯市',
      story: '摊主点亮一盏纸灯，灯上的眼睛眨了一下。满街灯火随之睁眼，齐齐望向你的白狐面。',
      choices: [
        option('买下灯王', '付 46 金币，获随机遗物（集齐折 30 金币）', '灯火熄灭时，灯芯里落下一件宝物。', { gold: -46, relic: true }),
        option('换张面具', '付 22 金币，恢复 10 生命并随机升级 1 张牌', '新面具内侧，刻了一行刀诀。', { gold: -22, heal: 10, improve: 1 }),
        option('跳支狐舞', '获得 16 金币', '最后一个转身，灯笼全都看直了眼。', money(16))
      ]
    },
    dream: {
      name: '食梦貘',
      story: '一只小貘蜷在你的刀鞘旁。它嗅到你梦里反复练习的那一刀，馋得直打喷嚏。',
      choices: [
        option('喂它旧梦', '移除 1 张随机重复的未升级牌，恢复 15 生命', '一夜无梦，连雾都淡了。', { remove: true, heal: 15 }),
        option('向它讨梦', '失去 4 生命，复制 1 张随机已升级的牌', '你在梦中又练了一遍那招。', { hp: -4, copy: true }),
        option('挠挠它的耳朵', '生命上限和当前生命 +3', '小貘把一个好梦塞进你的袖口。', { max: 3, heal: 3 })
      ]
    }
  };

  function draw(run) {
    const seen = run.seen ??= [];
    const available = Object.keys(events).filter(id => !seen.includes(id) && !run.settled?.includes(id));
    if (!available.length) return '';
    const id = pick(available);
    seen.push(id);
    return id;
  }

  function candidates(run, effect) {
    return run.deck.flatMap((id, i) =>
      canImprove(id) && (!effect.type || card(id).type === effect.type) ? [i] : []);
  }

  function disabled(run, id, index) {
    if (!Object.hasOwn(events, id) || !Number.isInteger(index) || !events[id].choices[index]) return '无此选项';
    if (run.settled?.includes(id)) return '事件已结束';
    if (id === 'spring' && index === 0 && run.hp === run.maxHp) return '生命已满';
    for (const effect of events[id].choices[index].outcomes) {
      if (run.gold + (effect.gold || 0) < 0) return '金币不足';
      if (run.hp + (effect.hp || 0) <= 0) return '生命不足';
      if (run.maxHp + (effect.max || 0) <= 0) return '生命上限不足';
      if (effect.improve && candidates(run, effect).length < effect.improve) return '可升级的牌不足';
      if (effect.copy && !run.deck.some(upgraded)) return '没有已升级的牌';
      if (effect.remove && !spares(run.deck).length) return '没有重复的未升级牌';
    }
    return '';
  }

  function choose(run, id, index) {
    if (disabled(run, id, index)) return '';
    const entry = events[id].choices[index];
    const effect = pick(entry.outcomes);
    const result = [];
    const sign = n => n > 0 ? '+' + n : String(n);
    let gold = effect.gold || 0;

    if (effect.relic) {
      const pool = Object.keys(relics).filter(key => !run.relics.includes(key));
      if (pool.length) {
        const key = pick(pool);
        run.relics.push(key);
        result.push('获得' + relics[key].name);
      } else {
        gold += 30;
        result.push('遗物已集齐，折 30 金币');
      }
    }
    if (gold) {
      run.gold += gold;
      result.push('金币' + sign(gold));
    }
    if (effect.max) {
      run.maxHp += effect.max;
      result.push('生命上限' + sign(effect.max));
    }
    const before = run.hp;
    run.hp = Math.min(run.maxHp, run.hp + (effect.hp || 0) + (effect.heal || 0));
    if (run.hp !== before) result.push('生命' + sign(run.hp - before));
    else if (effect.heal) result.push('生命已满');

    if (effect.improve) {
      const pool = candidates(run, effect);
      const names = [];
      for (let i = 0; i < effect.improve; i++) {
        const slot = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        run.deck[slot] = window.B.upgrade(run.deck[slot]);
        names.push(card(run.deck[slot]).name);
      }
      result.push('升级为' + names.join('、'));
    }
    if (effect.copy) {
      const chosen = pick(run.deck.filter(upgraded));
      run.deck.push(chosen);
      result.push('复制' + card(chosen).name);
    }
    if (effect.remove) {
      const chosen = pick(spares(run.deck));
      run.deck.splice(run.deck.indexOf(chosen), 1);
      result.push('移除' + card(chosen).name);
    }
    (run.settled ??= []).push(id);
    return entry.line + result.join('，') + '。';
  }

  window.E = { events, relics, draw, choose, disabled };
})();
