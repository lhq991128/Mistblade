(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s), dialog=$('#overlay'), sound=$('[data-a=sound]');
const icons={
 gold:'<g fill="#f5be52" stroke="#9c581a" stroke-width="1"><ellipse cx="10" cy="16" rx="8.5" ry="4"/><ellipse cx="10" cy="13" rx="8.5" ry="4"/><ellipse cx="10" cy="10" rx="8.5" ry="4"/><circle cx="15" cy="9" r="7.3"/></g><circle cx="15" cy="9" r="5.5" stroke="#ffeb99"/><path fill="#96531c" stroke="none" d="M13 7h4v4h-4z"/>',
 deck:'<path d="M2 6v15h12M5 3v15h12M8 2h13v14H8z"/><path fill="currentColor" stroke="none" d="m14.5 4 3.5 5-3.5 5L11 9z"/>',
 log:'<path d="M5 3h14a2 2 0 0 1 2 2v2h-4M7 17V5a2 2 0 0 0-4 0v2h4M17 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2h10v2a2 2 0 0 0 2 2M10 9h4M10 12h4"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.2 2.77C12 12.3 12 13 12 14"/><circle fill="currentColor" cx="12" cy="17" r=".5"/>',
 options:'<circle cx="12" cy="12" r="3"/><path d="M10 2h4l.6 2.6 2 .9L19 4.2 21.5 8l-2 1.9.1 3.2 2.1 1.8-2.3 4-2.8-.8-2 1.3L14 22h-4l-.7-2.6-2-1.2-2.7.9-2.3-4L4.5 13V10L2.3 8l2.3-4 2.7 1.2 2-1z"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6m3-9q5 6 0 12"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 attack:'<path fill="currentColor" stroke="#ffcf8f" stroke-width=".75" d="M2 2l5 1 10 11-3 3L3 7Zm10 14 4-4 2-1 1 1-2 3 5 5-2 2-5-5-3 2-1-1Z"/><path fill="currentColor" stroke="#ffcf8f" stroke-width=".75" d="m22 2-1 5-6 6-3-3 5-7ZM8 12l4 4 1 2-1 1-3-2-5 5-2-2 5-5-2-3 1-1Z"/>',
 defend:'<path d="M12 2 3 5v6q0 7 9 11 9-4 9-11V5Z"/><path d="M12 5v13"/>',
 buff:'<path d="m12 3 8 9h-5v9H9v-9H4Z" fill="currentColor"/>',
 crest:'<path d="M2 2q6 2 7 5h6q1-3 7-5l-1 12-9 8-9-8ZM5 10l4 3-3-1Zm14 0-4 3 3-1ZM12 7v5m-1 5h2"/>',
 bin:'<path d="M4 7h16M7 7l1 14h8l1-14M9 7V4h6v3m-5 3v7m4-7v7"/>',
 heart:'<path fill="currentColor" d="M12 21 3 12C-3 4 7 0 12 7c5-7 15-3 9 5Z"/>',
 fang:'<path d="M2 21c9-5 8-11 8-17l10 2c1 8-8 15-18 15ZM8 9l12 3M8 7l13 2"/>',
 shell:'<path d="m12 1 9 6v10l-9 6-9-6V7ZM3 7l9 5 9-5m-9 5v10M7 4l10 16M17 4 7 20"/>',
 flame:'<path d="M12 22Q0 19 6 7l3 5c3-3-1-6 4-11 1 6 11 6 6 17q-2 4-7 4Zm0 0q-6-3 1-10 5 7-1 10Z"/>',
 bead:'<circle cx="12" cy="12" r="9"/><path d="M6 12q1-5 5-6m-7 9q10 1 14-9M8 20q10-2 12-11"/>',
 event:'<path d="M2 3q10 3 20 0M3 8h18M7 4 5 22M17 4l2 18M12 5v3M4 18h3m10 0h3"/>',
 shop:'<path d="M2 10l3-7h14l3 7q-2 5-5 0-2 5-5 0-3 5-5 0-3 5-5 0ZM5 13v8h14v-8m-9 8v-6h4v6"/>',
 summon:'<path d="M12 2 15 9 22 7 16 14 19 21 12 16 5 21 8 14 2 7 9 9Z"/>',
 roll:'<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>',
 hex:'<polygon points="12,2 21,7 21,17 12,22 3,17 3,7"/>',
 check:'<path d="M4 12.5 9.5 18 20 6"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[k]||''}</svg>`;
const place=['雾隐参道','赤枫渡口','白骨幽谷','锈甲古道','狐火竹林','天狗山门','月蚀神社'],units=[1,2,3,4,5,2,3],nums='一二三四五六七';
const types={attack:'攻击',skill:'技能',power:'能力',summon:'召唤'};
const pick=a=>a[Math.floor(Math.random()*a.length)],img=k=>'url("'+ART[k]+'")',storage='mistblade-v1';
let run,s,phase,page='',locked=false,audio=false,flash,bannerTimer,canSave=true,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let record={wins:0,best:0,lastBlessings:[]};
let suppressClickUntil=0, lastPlayedHero='blade';

function save(){
 try{localStorage.setItem(storage,JSON.stringify({run,s,phase,record,still}));canSave=true}catch{canSave=false}
}
function addLog(line){run.log.unshift(line);run.log.length=Math.min(100,run.log.length)}
function makeRun(heroId='blade'){
 const h=B.heroes[heroId]||B.heroes.blade;
 return {
  hero:h.id,stage:1,hp:h.hp,maxHp:h.hp,deck:[...h.starter],gold:h.gold,
  relics:[],augments:[],rerolls:3,discount:1,seen:[],settled:[],log:[],
  played:0,turns:0,map:W.generateMap(),enteredBattle:false
 };
}
function fresh(){
 run=makeRun(lastPlayedHero);
 s=B.start(run);
 phase='hero';
}
function startHero(heroId){
 lastPlayedHero=heroId;
 run=makeRun(heroId);
 run.blessingOffer=W.rollBlessings(record.lastBlessings);
 record.lastBlessings=[...run.blessingOffer];
 run.deityLine=pick(W.deityLines);
 s=B.start(run);
 phase='blessing';
 addLog('选择角色 · '+B.heroes[heroId].name);
}
function rerollOpening(){
 const heroId=run?.hero||lastPlayedHero;
 run=makeRun(heroId);
 run.blessingOffer=W.rollBlessings(record.lastBlessings);
 record.lastBlessings=[...run.blessingOffer];
 run.deityLine=pick(W.deityLines);
 s=B.start(run);
 phase='blessing';
 Snd.play('roll');
 notice('已重掷神赐开局');
}
function openHex(stage,afterPhase,forcedTier=''){
 run.hexOffer=W.rollHexOffer(run,stage,3,forcedTier);
 run.hexAfter=afterPhase;
 phase='hex';
 Snd.play('hex');
}
function showBossBanner(en,stage){
 const el=$('#boss-banner');
 if(!el||still)return;
 if(en.role!=='elite'&&en.role!=='boss'){el.classList.remove('show');return}
 const label=en.role==='boss'?'最终首领 · BOSS':'关卡首领 · 精英';
 el.className='show '+en.role;
 el.innerHTML=`<small>${label}</small><strong>${en.name}</strong><span>${place[stage-1]}</span>`;
 Snd.play('boss');
 clearTimeout(bannerTimer);
 bannerTimer=setTimeout(()=>el.classList.remove('show'),2050);
}
function begin(){
 run.enteredBattle=true;
 if(run.map&&!run.map.current){run.map.current='0-1';if(!run.map.visited.includes('0-1'))run.map.visited.push('0-1')}
 s=B.start(run);phase='battle';
 const en=B.enemies[run.stage-1];
 addLog('第'+nums[run.stage-1]+'关 · '+place[run.stage-1]+'　遭遇'+en.name);
 showBossBanner(en,run.stage);
}
const validPhases=['hero','blessing','hex','map','battle','reward','path','event','result','shop','rest','win','loss'];
function restore(){
 try{
 const d=JSON.parse(localStorage.getItem(storage));
 if(!d?.run?.deck?.every(k=>B.cards[k])||!B.enemies[d.run.stage-1]||!d.s?.hand?.every(k=>B.cards[k])||!validPhases.includes(d.phase))throw 0;
 if(!d.record||!Array.isArray(d.run.log)||!d.run.relics?.every(k=>E.relics[k])||d.phase==='reward'&&(!d.run.offers?.length||!d.run.offers.every(k=>B.cards[k]))||['event','result'].includes(d.phase)&&!Object.hasOwn(E.events,d.run.story)) throw 0;
 // Migrate older mistblade-v1 saves seamlessly.
 d.run.hero=B.heroes[d.run.hero]?d.run.hero:'blade';
 d.run.augments=Array.isArray(d.run.augments)?d.run.augments.filter(k=>W.augments[k]):[];
 d.run.rerolls=typeof d.run.rerolls==='number'?d.run.rerolls:3;
 d.run.discount=typeof d.run.discount==='number'?d.run.discount:1;
 d.run.map=d.run.map?.nodes?.length?d.run.map:W.generateMap();
 d.s.hero=d.run.hero;
 d.s.summons=Array.isArray(d.s.summons)?d.s.summons.filter(u=>B.summons[u?.id]):[];
 d.s.augments=Array.isArray(d.s.augments)?d.s.augments:[...d.run.augments];
 d.s.spirit=d.s.spirit||0;d.s.echo=d.s.echo||0;d.s.summoned=d.s.summoned||0;d.s.playedTurn=d.s.playedTurn||0;d.s.infernoCount=d.s.infernoCount||0;
 d.record.lastBlessings=Array.isArray(d.record.lastBlessings)?d.record.lastBlessings:[];
 if(d.phase==='blessing'&&(!d.run.blessingOffer?.length))throw 0;
 if(d.phase==='hex'&&(!d.run.hexOffer?.options?.length))throw 0;
 ({run,s,phase,record,still}=d);
 lastPlayedHero=run.hero;
 }catch{fresh()}
 document.body.classList.toggle('still',still);
}
function card(id,action='',index=0,count=0,disabled=false){
 const c=B.cards[id],active=action==='play',tag=action?'button':'div',d=index-(count-1)/2;
 const liveDmg=active&&c.type==='attack'?B.damage(id,s):null;
 const baseDmg=B.base(id)==='detonate'&&active&&!(s.summons?.length)?6:c.n;
 const numCls=liveDmg!=null?(liveDmg>baseDmg?'buffed':liveDmg<baseDmg?'debuffed':''):'';
 const rawDesc=B.describe(id,active?s:undefined);
 let firstNum=true;
 const desc=rawDesc.replace(/\n/g,'<br>').replace(/\d+/g,m=>{
  const cls=firstNum&&numCls?` class="${numCls}"`:'';
  firstNum=false;
  return `<em${cls}>${m}</em>`;
 });
 const style=active?`--rot:${d*(count>5?1.85:2.75)}deg;--bend:${d*d*(count>5?.6:.96)}%`:'';
 const artVar=ART[c.art]?`var(--a-${c.art})`:`var(--a-card0)`;
 const heroMark=c.hero==='summoner'?'<span class="crest-dot sum" title="纸灵术师专属"></span>':c.hero==='blade'?'<span class="crest-dot bld" title="狐面刀客专属"></span>':'';
 return `<${tag} class="card ${c.type} ${c.upgraded?'up':''} ${c.rare?'rare':''} ${active&&s.energy<c.cost?'spent':''}" style="${style}" ${action?'data-a="'+action+'" data-i="'+index+'"':''} data-pose="${c.pose||''}" data-type="${c.type}" ${disabled?'disabled':''} aria-label="${c.name}，${c.cost}能量，${rawDesc}">
 <span class="face"><span class="art" style="background-image:${artVar}"></span><span class="sheen"></span>${heroMark}<span class="kind"><b>${types[c.type]}</b></span><strong>${c.name}</strong><small><span>${desc}</span></small></span><span class="cost">${c.cost}</span></${tag}>`
}
function paintSummons(){
 const wrap=$('#summons');
 if(!wrap)return;
 const list=s.summons||[];
 const show=s.hero==='summoner'||list.length>0;
 wrap.classList.toggle('active',show);
 if(!show){wrap.innerHTML='';return}
 const slots=[];
 for(let i=0;i<3;i++){
  const u=list[i];
  if(u&&B.summons[u.id]){
   const def=B.summons[u.id],val=B.summonPower(u,s,1);
   const badge=def.role==='defend'?`🛡 ${val}`:def.hits>1?`⚔ ${val}×${def.hits}`:def.role==='poison'?`⚔ ${val} ☠`:`⚔ ${val}`;
   slots.push(`<div class="shikigami ${def.role} ${u.tier?'upgraded':''}" data-slot="${i}" title="${def.name}${u.tier?'+':''}：${def.desc}"><img src="${ART[def.art]}" alt="${def.name}" draggable="false"><span class="s-badge">${badge}</span><span class="s-name">${def.name}${u.tier?'+':''}</span></div>`);
  }else if(s.hero==='summoner'){
   slots.push(`<div class="shikigami empty" data-slot="${i}" title="空式神位（最多 3 个）"><i>符</i></div>`);
  }
 }
 wrap.innerHTML=slots.join('');
}
function paint(opts={}){
 const stage=run.stage-1,en=B.enemies[stage],act=B.intent(s),mods=B.stats(s),hero=B.heroes[run.hero]||B.heroes.blade;
 $('#gold').innerHTML=icon('gold')+run.gold;$('#gold').title='金币、遗物与海克斯';
 $('#deck').innerHTML=icon('deck')+run.deck.length;$('#deck').title='查看牌组 (D)';
 const roleTag=en.role==='boss'?' · 首领':en.role==='elite'?' · 精英':'';
 $('#road').innerHTML=`<span class="orn">第${nums[stage]}关 · ${place[stage]}${roleTag}</span><span class="nodes">${place.map((_,i)=>`<i class="${i<=stage?'lit':''} ${i===stage?'current':''}"></i>`).join('')}</span>`;
 $('#road').title='查看山路路线';
 $('#relics').innerHTML=run.relics.map(icon).join('');$('#relics').title=run.relics.map(k=>E.relics[k].name).join('、');
 const augEl=$('#augments');
 if(augEl){
  augEl.innerHTML=(run.augments||[]).map(k=>{
   const a=W.augments[k];return a?`<i class="hex-pip ${a.tier}" title="${W.tierInfo[a.tier].label} · ${a.name}：${a.desc}">${W.tierInfo[a.tier].short}</i>`:'';
  }).join('');
  augEl.title=(run.augments||[]).map(k=>W.augments[k]?.name).join('、');
 }
 $('#forest').style.filter=['none','hue-rotate(-32deg)','saturate(.55) hue-rotate(33deg)','hue-rotate(22deg) brightness(.86)','hue-rotate(85deg)','hue-rotate(165deg) sepia(.2)','hue-rotate(167deg) saturate(1.3) brightness(.83)'][stage];
 const heroImg=$('.actor.hero img');
 if(heroImg.dataset.id!==hero.id){heroImg.src=ART[hero.art];heroImg.dataset.id=hero.id;heroImg.alt=hero.name;$('.actor.hero').dataset.hero=hero.id}
 const foe=$('.actor.foe img');
 $('.actor.foe').classList.toggle('is-boss',en.role==='boss');
 $('.actor.foe').classList.toggle('is-elite',en.role==='elite');
 if(foe.dataset.id!==String(stage)){foe.src=ART['unit'+units[stage]];foe.dataset.id=stage;foe.alt=en.name;foe.style.filter=stage===5?'saturate(1.6) drop-shadow(0 0 11px #ca3117)':stage===6?'drop-shadow(0 0 15px #ff5a1f)':'';
 $('#scene').dataset.unit=units[stage];}
 $('#intent').innerHTML=(stage>0?'<small>'+act.name+'</small>':'')+icon(act.type)+'<span>'+act.value+'</span>';$('#intent').title=(act.name||'敌人意图')+' · '+act.text;$('#intent').dataset.kind=act.type;$('#intent').setAttribute('aria-label',act.text+'，查看战况');
 function hp(who,name,h,m,armor,mods,isBoss=false,isExec=false){
  const el=$('.health.'+who);
  const badge=isBoss?'<em class="boss-tag">BOSS</em>':'';
  const mark=isBoss?'<span class="hp-mark" style="left:50%" title="半血狂暴线"></span>':'';
  const execMark=isExec?'<span class="hp-mark exec" style="left:18%" title="收集者斩杀线"></span>':'';
  el.innerHTML=`<div class="name">${badge}${name}</div><div class="life"><i></i><s class="preview"></s>${mark}${execMark}<b>${h} / ${m}</b>${armor?`<div class="armor">${icon('defend')}<b>${armor}</b></div>`:''}</div><div class="mods">${mods.map(t=>`<span>${t.name} ${t.value}</span>`).join('')}</div>`;
  el.querySelector('i').style.width=(h/m*100)+'%';el.title='护甲 '+armor+'　'+mods.map(t=>t.name+'：'+t.desc).join('；')+'　点击查看战况'
 }
 hp('hero',hero.name,s.hp,s.maxHp,s.block,mods.player);
 hp('foe',en.name,s.enemyHp,s.enemyMax,s.enemyBlock,mods.enemy,en.role==='boss',(s.augments||[]).includes('hex_execute'));
 paintSummons();
 $('.orb').innerHTML=`<b>${s.energy}</b>/${s.maxEnergy}`;
 $('#turn').textContent='第 '+s.turn+' 回合';
 $('#finish').classList.toggle('ready',!s.hand.some(k=>B.cards[k].cost<=s.energy));
 $('#draw').innerHTML=`<i>${icon('crest')}<b>${s.draw.length}</b></i>抽牌堆`;
 $('#discard').innerHTML=`<i>${icon('deck')}<b>${s.discard.length}</b></i>弃牌堆`;
 $('#hand').innerHTML=s.hand.map((k,i)=>card(k,'play',i,s.hand.length)).join('');
 clearHoverFx();
 if(opts.drawFrom>=0&&!still)animateDraw(opts.drawFrom);
}
function animateDraw(startIdx=0){
 const pile=$('#draw')?.getBoundingClientRect();
 if(!pile)return;
 const cards=$$('#hand .card');
 cards.forEach((el,j)=>{
  if(j<startIdx)return;
  const r=el.getBoundingClientRect();
  const dx=pile.left+pile.width/2-(r.left+r.width/2);
  const dy=pile.top+pile.height/2-(r.top+r.height/2);
  el.animate([
   {translate:`${dx}px ${dy}px`,scale:'.28',opacity:0,rotate:'-24deg'},
   {translate:`${dx*.18}px ${dy*.18 - 18}px`,scale:'1.03',opacity:1,offset:.72},
   {translate:'0 0',scale:'1',opacity:1,rotate:'0deg'}
  ],{duration:320,delay:(j-startIdx)*48,easing:'cubic-bezier(.22,.85,.32,1)',fill:'backwards'});
 });
}
function spawnSparks(x,y,color='#ff9c59',count=10){
 if(still)return;
 const fx=$('#fx');
 for(let i=0;i<count;i++){
  const p=document.createElement('i');p.className='spark';
  const ang=Math.random()*Math.PI*2,dist=28+Math.random()*74;
  p.style.cssText=`left:${x}px;top:${y}px;background:${color};box-shadow:0 0 8px 2px ${color}`;
  fx.append(p);
  p.animate([
   {transform:'translate(-50%,-50%) scale(1.2)',opacity:1},
   {transform:`translate(calc(-50% + ${Math.cos(ang)*dist}px),calc(-50% + ${Math.sin(ang)*dist}px)) scale(0)`,opacity:0}
  ],{duration:320+Math.random()*220,easing:'cubic-bezier(.16,.84,.3,1)'}).onfinish=()=>p.remove();
 }
}
function flyCardGhost(cardHtml,fromRect,targetSel,exhaust=false,color='#ffd07a'){
 if(still||!fromRect)return;
 const target=$(targetSel)?.getBoundingClientRect();
 if(!target)return;
 const g=document.createElement('div');
 g.className='card-ghost';
 g.innerHTML=cardHtml;
 g.style.cssText=`left:${fromRect.left}px;top:${fromRect.top}px;width:${fromRect.width}px;height:${fromRect.height}px`;
 $('#fx').append(g);
 const dx=target.left+target.width/2-(fromRect.left+fromRect.width/2);
 const dy=target.top+target.height/2-(fromRect.top+fromRect.height/2);
 const frames=exhaust?[
  {transform:'translate(0,0) scale(1.05) rotate(0deg)',opacity:1,filter:'brightness(1.4)'},
  {transform:`translate(${dx*.45}px,${dy*.45 - 30}px) scale(1.1) rotate(8deg)`,opacity:.95,filter:`brightness(2) drop-shadow(0 0 22px ${color})`,offset:.45},
  {transform:`translate(${dx*.5}px,${dy*.5 - 95}px) scale(.2) rotate(26deg)`,opacity:0,filter:'brightness(2.8) blur(4px)'}
 ]:[
  {transform:'translate(0,0) scale(1.06) rotate(0deg)',opacity:1},
  {transform:`translate(${dx*.55}px,${dy*.55 - 26}px) scale(.86) rotate(${dx>0?14:-14}deg)`,opacity:.96,filter:`brightness(1.6) drop-shadow(0 0 18px ${color})`,offset:.48},
  {transform:`translate(${dx}px,${dy}px) scale(.18) rotate(${dx>0?32:-32}deg)`,opacity:0}
 ];
 g.animate(frames,{duration:300,easing:'cubic-bezier(.28,.08,.22,1)'}).onfinish=()=>{
  g.remove();
  spawnSparks(target.left+target.width/2,target.top+target.height/2,color,exhaust?14:9);
 };
}
function sweepDiscardGhosts(){
 if(still)return;
 const disc=$('#discard')?.getBoundingClientRect();
 if(!disc)return;
 $$('#hand .card').forEach((el,i)=>{
  const r=el.getBoundingClientRect();
  const g=document.createElement('div');
  g.className='card-ghost';
  g.innerHTML=el.outerHTML;
  g.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  $('#fx').append(g);
  const dx=disc.left+disc.width/2-(r.left+r.width/2);
  const dy=disc.top+disc.height/2-(r.top+r.height/2);
  g.animate([
   {transform:'translate(0,0) scale(.95) rotate(0deg)',opacity:.92},
   {transform:`translate(${dx}px,${dy}px) scale(.22) rotate(28deg)`,opacity:0}
  ],{duration:260,delay:i*28,easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=()=>g.remove();
 });
}
function notice(t){
 const n=$('#notice');n.textContent=t;n.classList.add('show');clearTimeout(flash);flash=setTimeout(()=>n.classList.remove('show'),1350);
}
function float(who,t,color='#ffd1ac',delay=0){
 setTimeout(()=>{
  const n=document.createElement('div');n.className='float '+who;n.textContent=t;n.style.color=color;$('#fx').append(n);setTimeout(()=>n.remove(),still?400:920);
 },delay);
}
function animate(el,frames,duration,opts={}){
 if(!still&&el)el.animate(frames,{duration,easing:'ease-out',...opts});
}
function strike(target,multi=1){
 const right=target==='foe',dir=right?1:-1,actor=$(right?'.actor.hero':'.actor.foe');
 animate(actor,[{translate:'0'},{translate:(dir*8)+'vw -1vh',offset:.33},{translate:'0'}],310);
 animate($('.actor.'+target),[{filter:'brightness(2.7)',translate:dir*12+'px'},{filter:'brightness(.92)',translate:dir*-6+'px'},{filter:'none',translate:'0'}],290);
 if(still)return;
 for(let i=0;i<multi;i++){
  const fx=document.createElement('div');fx.className='float '+target;
  fx.style.cssText=`animation:none;top:calc(var(--foot) - ${10+Math.random()*8}dvh);rotate:${i%2?32:-32}deg;width:min(30vw,40dvh);height:4px;border-radius:100%;background:white;box-shadow:0 0 8px 3px ${right?'#ff6623':'#49edff'};opacity:0`;
  $('#fx').append(fx);fx.animate([{opacity:0,scale:'.1 1'},{opacity:1,scale:'1 1',offset:.32},{opacity:0,scale:'1.1 0'}],{duration:245,delay:i*68}).onfinish=()=>fx.remove()
 }
}
function playFxQueue(events){
 let delay=0;
 for(const ev of events){
  if(ev.type==='summon_act'){
   const slotEl=$(`.shikigami[data-slot="${ev.slot}"]`);
   const color=ev.role==='defend'?'#8eeaff':ev.role==='poison'?'#d89eff':'#80ffda';
   setTimeout(()=>{
    if(slotEl)animate(slotEl,[{translate:'0'},{translate:ev.role==='defend'?'0 -14px':'36px -8px',scale:'1.18',offset:.38},{translate:'0',scale:'1'}],280);
    if(ev.role==='defend')float('hero',`${ev.name} +${ev.value}甲`,color);
    else{
     if(ev.value>0)float('foe',`${ev.name} −${ev.value}`,color);
     animate($('.actor.foe'),[{filter:'brightness(2.1)'},{filter:'none'}],200);
    }
   },delay);
   delay+=120;
  }else if(ev.type==='summon_new'){
   setTimeout(()=>{
    const slotEl=$(`.shikigami[data-slot="${ev.slot}"]`);
    if(slotEl){
     animate(slotEl,[{scale:'0.2',opacity:0,translate:'0 22px'},{scale:'1.18',opacity:1,offset:.6},{scale:'1',opacity:1}],300);
     const r=slotEl.getBoundingClientRect();
     spawnSparks(r.left+r.width/2,r.top+r.height/2,'#7effd4',10);
    }
   },20);
  }else if(ev.type==='execute'){
   float('foe',ev.label,'#ff4d6d',80);
   const r=$('.actor.foe')?.getBoundingClientRect();
   if(r)spawnSparks(r.left+r.width/2,r.top+r.height/2,'#ff3b5c',18);
  }else if(ev.type==='inferno'){
   float('foe',`−${ev.value}`,'#ff9248',delay);
   delay+=90;
  }else if(ev.type==='aug'){
   float('hero',ev.label,'#ffe17d',delay);
   delay+=100;
  }else if(ev.type==='detonate'){
   const r=$('#summons')?.getBoundingClientRect();
   if(r)spawnSparks(r.left+r.width/2,r.top+r.height/2,'#ff5e3a',16);
  }
 }
}
function award(){
 if(s.status==='lost'){phase='loss';return}
 record.best=Math.max(record.best,run.stage);
 if(run.stage===7){phase='win';record.wins++;return}
 const before=run.hp;
 const vamp=(run.augments||[]).includes('hex_vamp')?8:0;
 const greed=(run.augments||[]).includes('hex_greed')?14:0;
 run.hp=Math.min(run.maxHp,run.hp+5+vamp);
 const goldGain=18+greed;
 run.gold+=goldGain;
 run.loot=`金币 +${goldGain}　生命 +${run.hp-before}`;
 const isElite=B.enemies[run.stage-1].role==='elite';
 if(isElite){
  const pool=Object.keys(E.relics).filter(k=>!run.relics.includes(k));
  if(pool.length){let k=pick(pool);run.relics.push(k);run.loot+='　'+E.relics[k].name+' · '+E.relics[k].desc}
  else{run.gold+=30;run.loot+='　遗物折价 +30 金币'}
  run.pendingHex=true;
 }else run.pendingHex=false;
 run.offers=[];
 const h=run.hero||'blade';
 const pool=Object.keys(B.cards).filter(k=>{
  const c=B.cards[k];
  return !c.upgraded&&!['slash','guard','call_crane','call_doll'].includes(k)&&(c.hero===h||c.hero==='all');
 });
 for(let i=0;i<3;i++){
  const rare=(!i&&isElite)||Math.random()<.26;
  const sub=pool.filter(k=>B.cards[k].rare===rare&&!run.offers.includes(k));
  const src=sub.length?sub:pool.filter(k=>!run.offers.includes(k));
  if(src.length)run.offers.push(pick(src));
 }
 phase='reward';addLog('战胜'+B.enemies[run.stage-1].name+' · '+run.loot)
}
function act(i,fromRect=null){
 if(locked||phase!=='battle'||dialog.open)return;
 const id=s.hand[i],c=B.cards[id],old={...s,hand:[...s.hand],summons:[...(s.summons||[])]},a=B.intent(s);
 let line,prevLen=s.hand.length;
 if(i>=0){
  if(!c)return;
  if(c.cost>s.energy){notice('能量不足');animate($('.orb'),[{translate:'-5px'},{translate:'5px'},{translate:'0'}],160);return}
  const el=$(`#hand .card[data-i="${i}"]`);
  const rect=fromRect||el?.getBoundingClientRect();
  const html=el?.outerHTML||card(id);
  const exhaust=c.type==='power'||['gale','spark','soul_bond'].includes(B.base(id));
  const targetSel=c.type==='attack'?'.actor.foe':c.type==='summon'?'#summons':'.actor.hero';
  const color=c.type==='attack'?'#ff7847':c.type==='summon'?'#7effd4':c.type==='power'?'#d89eff':'#80e5ff';
  line=B.play(s,i);if(!line)return;
  flyCardGhost(html,rect,targetSel,exhaust,color);
  run.played++;
  if(c.type==='attack'){
   const key=B.base(id);
   const n=key==='twin'?2:key==='inferno'?5:key==='paper_storm'?(1+old.summons.length):1;
   strike('foe',n);Snd.play(n>1?'double':c.cost>1?'heavy':'slash');
   float('foe',s.enemyHp===old.enemyHp?'格挡':'−'+(old.enemyHp-s.enemyHp));
  }else if(c.type==='summon'){
   Snd.play('summon');
   animate($('.actor.hero'),[{filter:'brightness(1.6) drop-shadow(0 0 22px #7effd4)',translate:'0 -6px'},{filter:'none',translate:'0'}],380);
  }else{
   Snd.play(c.type==='power'?'power':'shield');
   animate($('.actor.hero'),[{filter:'brightness(1.7) drop-shadow(0 0 20px #61e6ff)'},{filter:'none'}],470);
   if(s.block===old.block)float(B.base(id)==='mist'?'foe':'hero',c.name,'#dab5ff');
  }
  if(s.block>old.block)float('hero','护甲 +'+(s.block-old.block),'#96e5ff');
  if(s.hp>old.hp)float('hero','+'+(s.hp-old.hp),'#85ffe9');
 }else{
  sweepDiscardGhosts();
  line=B.end(s);run.turns++;
  if(a.type==='attack'&&old.enemyHp&&s.hp<old.hp){
   strike('hero');Snd.play('hit');float('hero','−'+(old.hp-s.hp),'#ff8879',140);
  }else if(a.type==='attack'&&s.enemyHp){
   strike('hero');Snd.play('shield');float('hero','格挡','#92eafa',140);
  }else if(s.enemyHp){
   Snd.play('shield');float('foe',a.value===0?'已打断':(a.type==='defend'?'护甲 +':'狂怒 +')+a.value,'#96dbff',120);
  }
  if(old.poison>0&&s.poison<old.poison)float('foe','−'+Math.min(old.enemyHp,old.poison),'#b5f674',80);
 }
 const fxEvents=B.drainFx();
 run.hp=s.hp;addLog('第 '+old.turn+' 回合　'+line);
 if(s.status!=='active')award();
 save();
 const drawFrom=i<0?0:(s.hand.length>prevLen-1?prevLen-1:-1);
 paint({drawFrom});
 playFxQueue(fxEvents);
 locked=true;
 setTimeout(()=>{
  locked=false;
  if(phase!=='battle'){Snd.play(phase==='loss'?'lose':'win');show()}
  else if(i<0)Snd.play('turn');
 },still?0:phase!=='battle'?460:i<0?400:180);
}

// --- Hover 3D Tilt, Neighbor Push, Hero Action Telegraph & Damage Preview ---
function clearHoverFx(){
 delete $('#scene').dataset.pose;
 const prev=$('.health.foe .preview');
 if(prev)prev.style.width='0%';
 $$('#hand .card').forEach(el=>{
  el.classList.remove('push-l','push-r','is-hovered');
  el.style.removeProperty('--rx');el.style.removeProperty('--ry');
  el.style.removeProperty('--mx');el.style.removeProperty('--my');
 });
}
function applyHoverFx(el){
 if(drag.active||phase!=='battle'||dialog.open)return;
 const idx=Number(el.dataset.i);
 const id=s.hand[idx],c=B.cards[id];
 if(!c)return;
 const list=[...$$('#hand .card')];
 list.forEach((other,j)=>{
  other.classList.toggle('is-hovered',j===idx);
  other.classList.toggle('push-l',j<idx);
  other.classList.toggle('push-r',j>idx);
  other.style.setProperty('--dist',Math.abs(j-idx));
 });
 if(c.cost<=s.energy){
  $('#scene').dataset.pose=c.pose||'';
  if(c.type==='attack'){
   const key=B.base(id);
   const hits=key==='twin'?2:key==='inferno'?5:key==='paper_storm'?(1+(s.summons?.length||0)):1;
   const dmg=Math.max(0,B.damage(id,s)*hits - s.enemyBlock);
   const pct=Math.min(s.enemyHp,dmg)/s.enemyMax*100;
   const prev=$('.health.foe .preview');
   if(prev){prev.style.left=Math.max(0,(s.enemyHp-Math.min(s.enemyHp,dmg))/s.enemyMax*100)+'%';prev.style.width=pct+'%'}
  }
 }
}
const handEl=$('#hand');
handEl.addEventListener('pointerover',e=>{
 const el=e.target.closest('.card[data-i]');
 if(!el||!handEl.contains(el)||e.pointerType==='touch')return;
 applyHoverFx(el);
});
handEl.addEventListener('pointermove',e=>{
 if(drag.active||e.pointerType==='touch')return;
 const el=e.target.closest('.card[data-i]');
 if(!el)return;
 const r=el.getBoundingClientRect();
 const nx=((e.clientX-r.left)/r.width - .5)*2;
 const ny=((e.clientY-r.top)/r.height - .5)*2;
 el.style.setProperty('--rx',(-ny*13).toFixed(2)+'deg');
 el.style.setProperty('--ry',(nx*15).toFixed(2)+'deg');
 el.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');
 el.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');
});
handEl.addEventListener('pointerleave',()=>{if(!drag.active)clearHoverFx()});

// --- Drag-to-Play with Curved SVG Targeting Arrow ---
const drag={active:false,dragging:false,index:-1,el:null,card:null,sx:0,sy:0,lx:0,ready:false,pid:null};
const aimBg=$('#aim-path-bg'),aimPath=$('#aim-path'),aimHead=$('#aim-head'),aimRet=$('#aim-reticle'),playHint=$('#play-hint'),dragSvg=$('#drag-layer');
function hideAim(){
 dragSvg.classList.remove('show','locked');
 playHint.classList.remove('show');
 $('.actor.foe').classList.remove('targeted');
 $('.actor.hero').classList.remove('targeted-ally');
 $('#summons').classList.remove('targeted-ally');
}
function endDrag(cancel=false){
 if(!drag.active)return;
 const {dragging,el,index,ready}=drag;
 let rect=null;
 if(el){
  rect=el.getBoundingClientRect();
  el.classList.remove('dragging','drag-ready','drag-anchor');
  el.style.removeProperty('--dx');el.style.removeProperty('--dy');el.style.removeProperty('--tilt');
 }
 document.body.classList.remove('is-dragging');
 hideAim();
 clearHoverFx();
 drag.active=false;drag.dragging=false;drag.el=null;drag.card=null;drag.ready=false;drag.pid=null;
 if(dragging){
  suppressClickUntil=performance.now()+280;
  if(!cancel&&ready)act(index,rect);
 }
}
handEl.addEventListener('pointerdown',e=>{
 if(e.button!==0||locked||phase!=='battle'||dialog.open)return;
 const el=e.target.closest('.card[data-i]');
 if(!el)return;
 const idx=Number(el.dataset.i),c=B.cards[s.hand[idx]];
 if(!c||c.cost>s.energy)return;
 drag.active=true;drag.dragging=false;drag.index=idx;drag.el=el;drag.card=c;
 drag.sx=e.clientX;drag.sy=e.clientY;drag.lx=e.clientX;drag.ready=false;drag.pid=e.pointerId;
});
window.addEventListener('pointermove',e=>{
 if(!drag.active||e.pointerId!==drag.pid)return;
 const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
 if(!drag.dragging&&Math.hypot(dx,dy)>10){
  drag.dragging=true;
  clearHoverFx();
  document.body.classList.add('is-dragging');
  drag.el.classList.add('dragging');
  applyHoverFx(drag.el);
 }
 if(!drag.dragging)return;
 const isAtk=drag.card.type==='attack';
 const vh=window.innerHeight,vw=window.innerWidth;
 const foeRect=$('.actor.foe').getBoundingClientRect();
 const nearFoe=e.clientX>=foeRect.left-48&&e.clientX<=foeRect.right+48&&e.clientY>=foeRect.top-48&&e.clientY<=foeRect.bottom+48;
 if(isAtk){
  drag.el.classList.add('drag-anchor');
  const cr=drag.el.getBoundingClientRect();
  const x0=cr.left+cr.width/2,y0=cr.top+16;
  const ready=nearFoe||e.clientY<vh*0.64;
  drag.ready=ready;
  const tx=ready?foeRect.left+foeRect.width/2:e.clientX;
  const ty=ready?foeRect.top+foeRect.height*0.44:e.clientY;
  const cx=(x0+tx)/2,cy=Math.min(y0,ty)-Math.max(80,Math.hypot(tx-x0,ty-y0)*0.24);
  const d=`M ${x0} ${y0} Q ${cx} ${cy} ${tx} ${ty}`;
  aimBg.setAttribute('d',d);aimPath.setAttribute('d',d);
  const ang=Math.atan2(ty-cy,tx-cx)*180/Math.PI;
  aimHead.setAttribute('transform',`translate(${tx},${ty}) rotate(${ang})`);
  aimRet.setAttribute('transform',`translate(${tx},${ty})`);
  dragSvg.classList.add('show');
  dragSvg.classList.toggle('locked',ready);
  $('.actor.foe').classList.toggle('targeted',ready);
  drag.el.classList.toggle('drag-ready',ready);
  playHint.textContent='松手攻击';
  playHint.classList.toggle('show',ready);
 }else{
  const vx=Math.max(-18,Math.min(18,(e.clientX-drag.lx)*0.9));
  drag.lx=e.clientX;
  drag.el.style.setProperty('--dx',dx+'px');
  drag.el.style.setProperty('--dy',dy+'px');
  drag.el.style.setProperty('--tilt',vx.toFixed(1)+'deg');
  const ready=e.clientY<vh*0.67;
  drag.ready=ready;
  drag.el.classList.toggle('drag-ready',ready);
  const allySel=drag.card.type==='summon'?'#summons':'.actor.hero';
  $(allySel).classList.toggle('targeted-ally',ready);
  playHint.textContent=drag.card.type==='summon'?'松手召唤':'松手释放';
  playHint.classList.toggle('show',ready);
 }
});
window.addEventListener('pointerup',e=>{if(drag.active&&e.pointerId===drag.pid)endDrag(false)});
window.addEventListener('pointercancel',e=>{if(drag.active&&e.pointerId===drag.pid)endDrag(true)});
window.addEventListener('contextmenu',e=>{if(drag.dragging){e.preventDefault();endDrag(true)}});
