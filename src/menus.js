const btn=(action,t,cls='btn')=>`<button class="${cls}" data-a="${action}">${t}</button>`;
const footer=(...args)=>'<div class="rowbuttons">'+args.join('')+'</div>';
const ghost=(action,t)=>btn(action,t,'ghost');
const summary=()=>`<div class="summary"><span>${icon('heart')}${run.hp} / ${run.maxHp}</span><div>${icon('gold')}${run.gold}</div><div>${icon('deck')}${run.deck.length} 张</div><div>${icon('roll')}${run.rerolls||0} 刷新</div></div>`;
const choice=(a,name,desc,ico,i=0,why='')=>`<button class="choice" data-a="${a}" data-i="${i}" ${why?'disabled':''}>${icon(ico)}<div><strong>${name}</strong><small>${desc}${why?' · '+why:''}</small></div></button>`;
const price=n=>Math.max(1,Math.round(n*(run.discount||1)));

function go(next){
 if(next==='battle')begin();else phase=next;
 save();paint();show();
}
function afterReward(){
 if(run.pendingHex){
  run.pendingHex=false;
  openHex(run.stage,'map');
  save();paint();show();
 }else go('map');
}
function renderMap(interactive){
 const map=run.map||(run.map=W.generateMap());
 const reach=new Set(interactive?W.reachableNodes(map):[]);
 const visited=new Set(map.visited||[]);
 // Map coordinates inside 600 x 560 SVG viewBox (row 7 at top, row 0 at bottom).
 const W_BOX=600,H_BOX=540,padX=95,padY=48;
 const pos=n=>({
  x:padX+(n.col/2)*(W_BOX-padX*2),
  y:H_BOX-padY-(n.row/7)*(H_BOX-padY*2)
 });
 const lines=[];
 for(const n of map.nodes){
  const a=pos(n);
  for(const tid of n.next){
   const t=map.nodes.find(x=>x.id===tid);
   if(!t)continue;
   const b=pos(t);
   const isDone=visited.has(n.id)&&visited.has(t.id);
   const isNext=n.id===map.current&&reach.has(t.id);
   const cls=isDone?'edge done':isNext?'edge next':'edge';
   const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
   lines.push(`<path class="${cls}" d="M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}"/>`);
  }
 }
 const nodesHtml=map.nodes.map(n=>{
  const p=pos(n),meta=W.nodeMeta[n.type]||W.nodeMeta.battle;
  const isVis=visited.has(n.id),isCur=n.id===map.current,isReach=reach.has(n.id);
  const cls=['mnode',n.type,isVis?'visited':'',isCur?'current':'',isReach?'reachable':'',(!isVis&&!isReach&&interactive)?'locked':''].filter(Boolean).join(' ');
  const sub=n.stage?B.enemies[n.stage-1].name:meta.name;
  const tag=n.type==='boss'?'BOSS':n.type==='elite'?'首领':'';
  const tip=`第${n.row+1}层 · ${meta.name}${n.stage?'（'+B.enemies[n.stage-1].name+'）':''} — ${meta.desc}`;
  const left=(p.x/W_BOX*100).toFixed(2)+'%',top=(p.y/H_BOX*100).toFixed(2)+'%';
  const elTag=isReach?'button':'div';
  const ico=isVis&&!isCur?icon('check'):icon(meta.icon);
  return `<${elTag} class="${cls}" style="left:${left};top:${top}" ${isReach?`data-a="picknode" data-id="${n.id}"`:''} title="${tip}" aria-label="${tip}">
   ${tag?`<em class="ntag">${tag}</em>`:''}
   <span class="ndisc">${ico}</span>
   <span class="nlabel">${sub}</span>
  </${elTag}>`;
 }).join('');
 const legend=['battle','elite','boss','event','shop','rest','hex'].map(k=>`<span>${icon(W.nodeMeta[k].icon)}${W.nodeMeta[k].name}</span>`).join('');
 return `<div class="map-wrap">
  <svg class="map-svg" viewBox="0 0 ${W_BOX} ${H_BOX}" preserveAspectRatio="none">${lines.join('')}</svg>
  ${nodesHtml}
 </div>
 <div class="map-legend">${legend}</div>`;
}

function show(which=''){
 page=which;
 if(!which&&phase==='battle'){dialog.close();if(!document.activeElement.matches(':focus-visible'))document.activeElement.blur();return}
 let title,content,wide=false;
 const enemy=B.enemies[run.stage-1],here=which||phase,event=E.events[run.story],hero=B.heroes[run.hero]||B.heroes.blade;
 const canClose=!!which;
 const list=(cards,a='')=>cards.length?'<div class="choices">'+cards.map((k,i)=>card(k,a,i)).join('')+'</div>':'<p>这里暂时没有牌。</p>';
 const relics=()=>run.relics.map(k=>`<div class="relic-line">${icon(k)}<div><b>${E.relics[k].name}</b><small>${E.relics[k].desc}</small></div></div>`).join('')||'<p class="muted">尚无遗物。击败关卡首领或奇遇可获得。</p>';
 const augList=()=>(run.augments||[]).map(k=>{
  const a=W.augments[k];if(!a)return '';
  return `<div class="relic-line aug-line ${a.tier}"><i class="hex-pip ${a.tier}">${W.tierInfo[a.tier].short}</i><div><b>${a.name} · ${W.tierInfo[a.tier].label}</b><small>${a.desc}</small></div></div>`;
 }).join('')||'<p class="muted">尚无海克斯强化。</p>';
 const storyBlock=(imgSrc,alt,t)=>`<div class="story"><img src="${imgSrc}" alt="${alt}"><div>${t}</div></div>`;

 switch(here){
 case 'hero':
  title='选择行者';wide=true;
  content=`<p class="dialogue">月蚀笼罩雾林，两位行者踏上斩断诅咒的山道。</p>
  <div class="hero-grid">${Object.values(B.heroes).map(h=>`
   <button class="hero-card ${h.id}" data-a="pickhero" data-id="${h.id}">
    <div class="hero-art"><img src="${ART[h.art]}" alt="${h.name}"></div>
    <div class="hero-info">
     <span class="htag">${h.title}</span>
     <h2>${h.name}</h2>
     <div class="hstats"><span>${icon('heart')} ${h.hp}</span><span>${icon('gold')} ${h.gold}</span><span>${icon('deck')} ${h.starter.length}</span></div>
     <p>${h.passive}</p>
    </div>
   </button>`).join('')}</div>`+
  (record.best?`<p class="muted">最高通过 ${record.best} 关　累计通关 ${record.wins} 次</p>`:'');
  break;

 case 'blessing':{
  title='幽雾古神 · 开局赐福';wide=true;
  const offers=(run.blessingOffer||[]).map(id=>W.blessings.find(b=>b.id===id)).filter(Boolean);
  content=storyBlock(ART.deity,'幽雾古神',
   `<p class="dialogue">${run.deityLine||W.deityLines[0]}</p>
    <p class="muted">每次开局的三条神赐均不重复。当前角色：<b>${hero.name}</b></p>`+
   offers.map((b,i)=>`<button class="choice blessing-opt" data-a="bless" data-i="${i}">${icon(b.icon)}<div><strong>${b.name} <em class="btag">${b.tag}</em></strong><small>${b.desc}</small></div></button>`).join('')+
   footer(ghost('pickhero_back','更换角色'),btn('rollopen',`${icon('roll')} 重Roll开局`,'ghost roll-btn'))
  );
  break;}

 case 'hex':{
  const offer=run.hexOffer||W.rollHexOffer(run,run.stage);
  const tInfo=W.tierInfo[offer.tier]||W.tierInfo.silver;
  title=`海克斯强化 · ${tInfo.label}`;wide=true;
  const isOpening=!run.enteredBattle;
  content=`<p class="muted">从三道海克斯星纹中择一，持续生效至本局结束。剩余单独刷新：<b>${run.rerolls||0}</b> 次</p>
  <div class="hex-grid">${offer.options.map((id,i)=>{
   const a=W.augments[id];if(!a)return '';
   const ti=W.tierInfo[a.tier];
   return `<div class="hex-slot">
    <button class="hex-card ${a.tier}" data-a="pickhex" data-i="${i}">
     <span class="hex-badge">${ti.label}</span>
     <span class="hex-emblem">${icon('hex')}</span>
     <strong>${a.name}</strong>
     <small>${a.desc}</small>
    </button>
    <button class="hex-reroll" data-a="rerollhex" data-i="${i}" ${(run.rerolls||0)<=0?'disabled':''} title="单独刷新此槽位">${icon('roll')} 刷新</button>
   </div>`;
  }).join('')}</div>`+
  footer(ghost('deck','查看牌组'),...(isOpening?[btn('rollopen',`${icon('roll')} 重Roll开局`,'ghost roll-btn')]:[]));
  break;}

 case 'map':
  title=phase==='map'&&!which?'雾林山路 · 选择前路':'雾林山路';wide=true;
  content=summary()+(phase==='map'&&!which?'<p class="muted">点击高亮的相连节点继续前行。击败关卡首领可获遗物与海克斯强化。</p>':'<p class="muted">当前行程预览。</p>')+
   renderMap(phase==='map'&&!which)+
   footer(ghost('deck','查看牌组'),ghost('wealth','行囊与海克斯'));
  break;

 case 'reward':
  title='斩退'+enemy.name;wide=true;
  content=`<p><b>${run.loot}</b></p>`+(run.pendingHex?'<p class="hex-note">首领奖励：选牌后将开启一次 <b>海克斯强化三选一</b>！</p>':'')+
   `<p>选择一张牌加入牌组</p>${list(run.offers,'reward')}${footer(ghost('deck','查看牌组'),ghost('skip','跳过 · 获得 10 金币'))}`;
  break;

 case 'path':
  // Legacy fallback: redirect to branching map.
  title='山路分岔';wide=true;
  content=summary()+renderMap(true)+footer(ghost('deck','查看牌组'),ghost('wealth','行囊与海克斯'));
  break;

 case 'rest':
  title='篝火小憩';
  content=summary()+`<p class="dialogue">林间燃起一簇温暖的篝火，迷雾暂时退散。</p>`+
   choice('rest_heal','炙火疗伤','恢复 20 点生命','heart',0,run.hp>=run.maxHp?'生命已满':'')+
   choice('rest_forge','免费锻造','选择一张牌升级，无需花费金币','attack',0,!run.deck.some(k=>!B.cards[k].upgraded)?'已全部升级':'')+
   footer(ghost('deck','查看牌组'),btn('tomap','跳过，前往山路','ghost'));
  break;

 case 'event':
  title=event.name;wide=true;
  content=summary()+storyBlock(ART['story'+Object.keys(E.events).indexOf(run.story)],event.name,
   `<p class="dialogue">${event.story}</p>`+event.choices.map((c,i)=>choice('choose',c.title,c.desc,'',i,E.disabled(run,run.story,i))).join(''));
  break;

 case 'result':
  title=event.name;wide=true;
  content=summary()+storyBlock(ART['story'+Object.keys(E.events).indexOf(run.story)],event.name,
   `<p class="dialogue">${run.result}</p>${footer(btn('tomap','返回山路'))}`);
  break;

 case 'shop':{
  title='夜行商铺'+(run.discount<1?' · 7折':'');
  const k=run.stock,r=E.relics[k];
  const pBuy=price(66),pUp=price(28),pRm=price(25),pRoll=price(18);
  content=summary()+(r?choice('buy',`${r.name} · ${pBuy} 金币`,r.desc,k,0,run.gold<pBuy?'金币不足':''):'')+
  choice('upgrade',`磨刀 · ${pUp} 金币`,'选择一张牌升级，效果持续到本局结束','attack',0,run.gold<pUp?'金币不足':!run.deck.some(k=>!B.cards[k].upgraded)?'已全部升级':'')+
  choice('remove',`忘却 · ${pRm} 金币`,'从牌组中移除一张牌','bin',0,run.deck.length<=5?'至少保留 5 张牌':run.gold<pRm?'金币不足':'')+
  choice('buyroll',`海克斯骰 · ${pRoll} 金币`,'海克斯刷新次数 +2','roll',0,run.gold<pRoll?'金币不足':'')+
  (run.purchase?`<p><b>${run.purchase}</b></p>`:'')+footer(btn('tomap','离开商铺'));
  break;}

 case 'upgrade':case 'remove':case 'forge_pick':{
  const isFree=here==='forge_pick',isUp=here==='upgrade'||isFree;
  title=isUp?'选择要升级的牌':'选择要移除的牌';
  const actName=isFree?'forge_do':isUp?'improve':'forget';
  content=summary()+'<div class="choices">'+run.deck.map((k,i)=>isUp&&B.cards[k].upgraded?'':card(isUp?B.upgrade(k):k,actName,i)).join('')+'</div>'+footer(ghost('back',isFree?'返回篝火':'返回商铺'));
  wide=true;break;}

 case 'win':case 'loss':{
  const won=here==='win';title=won?'雾散月明':'刀折雾中';
  content=`<img class="result-art" src="${ART[won?hero.art:'unit'+units[run.stage-1]]}" alt=""><p class="dialogue">${won?'鹿神垂首，林中万盏狐灯同时熄灭。<br>天将破晓，你终于看见了来时的路。':'你倒在了'+place[run.stage-1]+'，'+enemy.name+'守住了山路。'}</p><div class="readout"><b>${hero.name}</b><b>攻克 ${won?7:run.stage-1} / 7 关</b><b>出牌 ${run.played} 次</b><b>遗物 ${run.relics.length} 件</b><b>海克斯 ${(run.augments||[]).length} 个</b></div>${footer(ghost('log','战斗记录'),btn('restart','再来一局'),ghost('deck','查看牌组'))}`;
  break;}

 case 'log':
  title='战斗记录';content=run.log.map(t=>'<div class="hist">'+t+'</div>').join('');break;

 case 'inspect':{
  title='当前战况';const t=B.stats(s);
  const rows=(role,armor,arr)=>`<h3>${role} · 护甲 ${armor}</h3><div class="rows">${arr.map(k=>`<div class="row"><b>${k.name} ${k.value}</b>${k.desc}</div>`).join('')||'<center class="muted">暂无附加状态</center>'}</div>`;
  const sumRows=(s.summons||[]).length?`<h3>场上式神 (${s.summons.length}/3)</h3><div class="rows">`+s.summons.map(u=>{
   const d=B.summons[u.id],v=B.summonPower(u,s,1);
   return `<div class="row"><b>${d.name}${u.tier?'+':''}</b>${d.desc}（当前 ${d.role==='defend'?'护甲 '+v:d.hits>1?v+'×'+d.hits+' 伤':v+' 伤'}）</div>`;
  }).join('')+'</div>':'';
  content='<p><b>'+(B.intent(s).name||'敌人意图')+' · '+B.intent(s).text+'</b></p><p>'+(enemy.trait||'')+'</p>'+rows(enemy.name,s.enemyBlock,t.enemy)+rows(hero.name,s.block,t.player)+sumRows+footer(ghost('wealth','查看海克斯'),ghost('help','查看规则'));break;}

 case 'wealth':
  title='行囊与强化';wide=false;
  content=summary()+'<h3>海克斯强化</h3><div class="rows">'+augList()+'</div><h3>遗物</h3><div class="rows">'+relics()+'</div>';break;

 case 'deck':case 'draw':case 'discard':{
  const cards=here==='deck'?run.deck:here==='draw'?[...s.draw].sort():s.discard;
  title=({deck:'当前牌组',draw:'抽牌堆',discard:'弃牌堆'})[here]+' · '+cards.length;
  wide=true;content=(here==='draw'?'<p>同名牌归类展示，不代表抽取顺序。</p>':here==='discard'?'<p>抽牌堆用尽时，洗入弃牌堆。</p>':'')+list(cards)+(here==='discard'&&s.exhaust.length?'<h3>本场已消耗 · '+s.exhaust.length+'</h3>'+list(s.exhaust):'');break;}

 case 'help':
  title='雾隐刀谭';content=`<p class="dialogue">穿越八层分岔雾林，击败关卡首领与月蚀鹿神。</p>
  <div class="rows">
  <div class="row"><b>出牌</b><span>可<b>点击</b>或<b>向上拖动</b>手牌使用（攻击牌拖动时会显示瞄准箭头）。悬浮卡牌可预览伤害与角色起手姿态。</span></div>
  <div class="row"><b>开局与海克斯</b><span>选角后可获得幽雾古神的三选一随机赐福（每次开局不重复），随后进入白银/黄金/棱彩海克斯三选一，支持单独刷新与一键重Roll开局。</span></div>
  <div class="row"><b>召唤师</b><span>纸灵术师最多同时唤出 3 只式神，回合结束时自动出击或叠甲；满槽再召唤将引爆最前方式神触发 1.5 倍齐鸣。</span></div>
  <div class="row"><b>山路路线</b><span>每通过一个节点后可在星图中选择相连路线，挑战精英首领可获得遗物与额外海克斯强化。</span></div>
  <div class="row"><b>意图</b><span>妖怪头顶显示下一步行动：${icon('attack')} 攻击、${icon('defend')} 护甲、${icon('buff')} 狂怒。</span></div>
  </div><p class="muted">数字键 1–7 出牌　空格结束回合　D 牌组　Esc 返回 / 取消拖动</p>`+footer(btn('back','知道了'));break;

 case 'options':
  title='设置';content=`<p class="muted">最高通过 ${record.best} 关　累计通关 ${record.wins} 次</p>`+
  choice('sound','音乐与音效',audio?'已开启 · 点击静音':'已关闭 · 点击开启',audio?'sound':'mute')+
  choice('motion','战斗动效',still?'已精简 · 点击开启':'已开启 · 点击精简','flame')+
  choice('log','战斗记录','最近 100 条行动','log')+
  `<p class="muted">${canSave?'当前进度自动保存在本浏览器中':'当前浏览器禁用了本地存档，本局仅在页面打开时保留'}</p>`+footer(ghost('confirm','重新开始'),btn('back','继续'));break;

 case 'confirm':
  title='重新开始？';content='<p>这一局的进度会被清除，通关记录保留。</p>'+footer(ghost('back','取消'),btn('restart','确认重开'));break;
 }
 dialog.className=wide?'wide':'';
 dialog.innerHTML=(canClose?`<button class="close" data-a="back" aria-label="返回">${icon('close')}</button>`:'')+`<h1 class="orn" id="heading">${title}</h1>${content}`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function setAudio(){
 sound.innerHTML=icon(audio?'sound':'mute');sound.title=audio?'静音':'开启音乐与音效';sound.setAttribute('aria-label',sound.title)
}
let lastClick=null;
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-a]');
 if(!el||el.disabled||locked)return;
 const a=el.dataset.a,i=Number(el.dataset.i);
 if(a==='play'&&performance.now()<suppressClickUntil)return;
 if(e.detail&&lastClick&&performance.now()-lastClick.t<240&&Math.hypot(e.clientX-lastClick.x,e.clientY-lastClick.y)<18&&lastClick.view!==phase+'/'+page)return;
 lastClick={t:performance.now(),x:e.clientX,y:e.clientY,view:phase+'/'+page};
 if(a==='play'||a==='end'){act(a==='play'?i:-1);return}
 Snd.play('tap');
 switch(a){
 case 'back':show();return;
 case 'restart':fresh();save();paint();show();return;
 case 'pickhero_back':phase='hero';save();show();return;
 case 'pickhero':startHero(el.dataset.id);save();paint();show();return;
 case 'rollopen':rerollOpening();save();paint();show();return;
 case 'bless':{
  const bid=run.blessingOffer?.[i];
  const b=W.blessings.find(x=>x.id===bid);
  if(!b)return;
  const msg=b.apply(run);
  addLog(msg);notice(msg);Snd.play('reward');
  openHex(1,'battle');
  save();paint();show();return;}
 case 'rerollhex':
  if(W.rerollHexSlot(run,i)){Snd.play('roll');save();show()}
  return;
 case 'pickhex':{
  const aid=run.hexOffer?.options?.[i];
  const aug=W.augments[aid];
  if(!aug)return;
  (run.augments||=[]).push(aug.id);
  if(aug.onPick)aug.onPick(run);
  addLog(`海克斯强化 · ${W.tierInfo[aug.tier].label}【${aug.name}】`);
  notice(`获得海克斯：${aug.name}`);
  Snd.play('reward');
  const next=run.hexAfter||'map';
  run.hexOffer=null;run.hexAfter=null;
  go(next);return;}
 case 'tomap':go('map');return;
 case 'picknode':{
  const nid=el.dataset.id;
  const node=run.map?.nodes?.find(n=>n.id===nid);
  if(!node||!W.reachableNodes(run.map).includes(nid))return;
  run.map.current=nid;
  if(!run.map.visited.includes(nid))run.map.visited.push(nid);
  if(node.stage)run.stage=node.stage;
  if(node.type==='battle'||node.type==='elite'||node.type==='boss')go('battle');
  else if(node.type==='event'){
   run.story=E.draw(run);
   if(!run.story){notice('林中一片寂静');go('map')}
   else{Snd.play('event');go('event')}
  }else if(node.type==='shop'){
   run.stock=pick(Object.keys(E.relics).filter(k=>!run.relics.includes(k)))||null;run.purchase='';go('shop');
  }else if(node.type==='rest'){go('rest')}
  else if(node.type==='hex'){openHex(Math.max(3,run.stage),'map');save();paint();show()}
  return;}
 case 'reward':case 'skip':
  if(a==='reward'){run.deck.push(run.offers[i]);addLog('获得卡牌 · '+B.cards[run.offers[i]].name)}
  else{run.gold+=10;addLog('跳过选牌 · 金币 +10')}
  Snd.play('reward');afterReward();return;
 case 'event':run.story=E.draw(run);Snd.play('event');go('event');return;
 case 'choose':{
  const t=E.choose(run,run.story,i);if(!t)return;
  run.result=t;addLog(E.events[run.story].name+' · '+t);Snd.play('reward');go('result');return;}
 case 'shop':
  run.stock=pick(Object.keys(E.relics).filter(k=>!run.relics.includes(k)))||null;run.purchase='';go('shop');return;
 case 'buy':case 'improve':case 'forget':case 'buyroll':{
  const pBuy=price(66),pUp=price(28),pRm=price(25),pRoll=price(18);
  if(a==='buy'){
   if(!run.stock||run.gold<pBuy)return;
   run.gold-=pBuy;run.relics.push(run.stock);run.purchase='获得 '+E.relics[run.stock].name;run.stock=null;
  }else if(a==='improve'){
   if(run.gold<pUp||B.cards[run.deck[i]].upgraded)return;
   run.gold-=pUp;run.deck[i]=B.upgrade(run.deck[i]);run.purchase='升级为 '+B.cards[run.deck[i]].name;
  }else if(a==='forget'){
   if(run.gold<pRm||run.deck.length<=5)return;
   run.gold-=pRm;run.purchase='移除 '+B.cards[run.deck.splice(i,1)[0]].name;
  }else{
   if(run.gold<pRoll)return;
   run.gold-=pRoll;run.rerolls=(run.rerolls||0)+2;run.purchase='海克斯刷新 +2';
  }
  addLog('夜行商铺 · '+run.purchase);Snd.play('reward');go('shop');return;}
 case 'rest_heal':
  run.hp=Math.min(run.hp+20,run.maxHp);addLog('篝火小憩 · 生命 '+run.hp);Snd.play('reward');go('map');return;
 case 'rest_forge':show('forge_pick');return;
 case 'forge_do':
  if(B.cards[run.deck[i]].upgraded)return;
  run.deck[i]=B.upgrade(run.deck[i]);
  addLog('篝火锻造 · 升级为 '+B.cards[run.deck[i]].name);notice('升级为 '+B.cards[run.deck[i]].name);
  Snd.play('reward');go('map');return;
 case 'rest':run.hp=Math.min(run.hp+18,run.maxHp);addLog('篝火小憩 · 生命 '+run.hp);go('map');return;
 case 'next':go('map');return;
 case 'sound':audio=Snd.enable(!audio);setAudio();if(audio)Snd.play('turn');if(page==='options')show('options');return;
 case 'motion':still=!still;document.body.classList.toggle('still',still);save();show('options');return;
 default:show(a)
 }
});
dialog.addEventListener('cancel',e=>{e.preventDefault();if(page)show()});
dialog.addEventListener('click',e=>{
 if(e.target!==dialog||!page)return;
 const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)show()
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&drag.dragging){e.preventDefault();endDrag(true);return}
 if(locked||e.repeat||e.altKey||e.ctrlKey||e.metaKey||dialog.open)return;
 if(/^[1-7]$/.test(e.key)){document.activeElement?.blur();act(+e.key-1)}
 else if(e.code==='Space'&&!e.target.matches('button:focus-visible')){e.preventDefault();act(-1)}
 else if(e.key.toLowerCase()==='d')show('deck');
 else if(e.key==='Escape')show('options')
});
for(const k of Object.keys(ART)){
 if(/^(card|scard)\d+$/.test(k))$('#game').style.setProperty('--a-'+k,img(k));
}
$('#game').style.setProperty('--woods',img('forest'));$('#forest').style.backgroundImage='var(--woods)';$('.actor.hero img').src=ART.unit0;
for(let k of ['log','help','options'])$('[data-a='+k+']').innerHTML=icon(k);
$('#dust').innerHTML=Array.from({length:42},(_,i)=>`<i class="${i%4?'':'leaf'}" style="left:${Math.random()*113}%;animation-duration:${7+Math.random()*12}s;animation-delay:-${Math.random()*18}s"></i>`).join('');
window.gameState=()=>JSON.parse(JSON.stringify({run,s,phase}));
restore();save();setAudio();paint();show();
})();
