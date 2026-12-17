(() => {
'use strict';
const $=s=>document.querySelector(s), dialog=$('#overlay'), sound=$('[data-a=sound]');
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
 shop:'<path d="M2 10l3-7h14l3 7q-2 5-5 0-2 5-5 0-3 5-5 0-3 5-5 0ZM5 13v8h14v-8m-9 8v-6h4v6"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[k]||''}</svg>`;
const place=['雾隐参道','赤枫渡口','白骨幽谷','锈甲古道','狐火竹林','天狗山门','月蚀神社'],units=[1,2,3,4,5,2,3],nums='一二三四五六七',types={attack:'攻击',skill:'技能',power:'能力'};
const pick=a=>a[Math.floor(Math.random()*a.length)],img=k=>'url("'+ART[k]+'")',storage='mistblade-v1';
let run,s,phase,page='',locked=false,audio=false,flash,canSave=true,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let record={wins:0,best:0};
function save(){
 try{localStorage.setItem(storage,JSON.stringify({run,s,phase,record,still}));canSave=true}catch{canSave=false}
}
function addLog(line){run.log.unshift(line);run.log.length=Math.min(100,run.log.length)}
function fresh(){
 run={stage:1,hp:70,maxHp:70,deck:[...B.starter],gold:30,relics:[],seen:[],log:[],played:0,turns:0};
 begin();
}
function begin(){
 s=B.start(run);phase='battle';addLog('第'+nums[run.stage-1]+'关 · '+place[run.stage-1]+'　遭遇'+B.enemies[run.stage-1].name);
}
function restore(){
 try{
 const d=JSON.parse(localStorage.getItem(storage));
 if(!d?.run?.deck?.every(k=>B.cards[k])||!B.enemies[d.run.stage-1]||!d.s.hand.every(k=>B.cards[k])||!['battle','reward','path','event','result','shop','win','loss'].includes(d.phase))throw 0;
 if(!d.record||!Array.isArray(d.run.log)||!d.run.relics?.every(k=>E.relics[k])||d.phase==='reward'&&(!d.run.offers?.length||!d.run.offers.every(k=>B.cards[k]))||['event','result'].includes(d.phase)&&!Object.hasOwn(E.events,d.run.story)) throw 0;
 ({run,s,phase,record,still}=d);
 }catch{fresh()}
 document.body.classList.toggle('still',still);
}
function card(id,action='',index=0,count=0,disabled=false){
 const c=B.cards[id],active=action==='play',tag=action?'button':'div',d=index-(count-1)/2;
 const desc=B.describe(id,active?s:undefined).replace(/\n/g,'<br>').replace(/\d+/g,'<em>$&</em>');
 const style=active?`--rot:${d*(count>5?1.85:2.75)}deg;--bend:${d*d*(count>5?.6:.96)}%`:'';
 return `<${tag} class="card ${c.type} ${c.upgraded?'up':''} ${c.rare?'rare':''} ${active&&s.energy<c.cost?'spent':''}" style="${style}" ${action?'data-a="'+action+'" data-i="'+index+'"':''} ${disabled?'disabled':''} aria-label="${c.name}，${c.cost}能量，${B.describe(id,active?s:undefined)}">
 <span class="face"><span class="art" style="background-image:var(--c${c.art})"></span><span class="kind"><b>${types[c.type]}</b></span><strong>${c.name}</strong><small><span>${desc}</span></small></span><span class="cost">${c.cost}</span></${tag}>`
}
function paint(){
 const stage=run.stage-1,en=B.enemies[stage],act=B.intent(s),mods=B.stats(s);
 $('#gold').innerHTML=icon('gold')+run.gold;$('#gold').title='金币和遗物';
 $('#deck').innerHTML=icon('deck')+run.deck.length;$('#deck').title='查看牌组 (D)';
 $('#road').innerHTML=`<span class="orn">第${nums[stage]}关 · ${place[stage]}</span><span class="nodes">${place.map((_,i)=>`<i class="${i<=stage?'lit':''} ${i===stage?'current':''}"></i>`).join('')}</span>`;
 $('#road').title='查看山路';
 $('#relics').innerHTML=run.relics.map(icon).join('');$('#relics').title=run.relics.map(k=>E.relics[k].name).join('、');
 $('#forest').style.filter=['none','hue-rotate(-32deg)','saturate(.55) hue-rotate(33deg)','hue-rotate(22deg) brightness(.86)','hue-rotate(85deg)','hue-rotate(165deg) sepia(.2)','hue-rotate(167deg) saturate(1.3) brightness(.83)'][stage];
 const foe=$('.actor.foe img');
 if(foe.dataset.id!==String(stage)){foe.src=ART['unit'+units[stage]];foe.dataset.id=stage;foe.alt=en.name;foe.style.filter=stage===5?'saturate(1.6) drop-shadow(0 0 11px #ca3117)':stage===6?'drop-shadow(0 0 13px #dd7320)':'';
 $('#scene').dataset.unit=units[stage];}
 $('#intent').innerHTML=(stage>0?'<small>'+act.name+'</small>':'')+icon(act.type)+'<span>'+act.value+'</span>';$('#intent').title=(act.name||'敌人意图')+' · '+act.text;$('#intent').dataset.kind=act.type;$('#intent').setAttribute('aria-label',act.text+'，查看战况');
 function hp(who,name,h,m,armor,mods){
 const el=$('.health.'+who);el.innerHTML=`<div class="name">${name}</div><div class="life"><i></i><b>${h} / ${m}</b>${armor?`<div class="armor">${icon('defend')}<b>${armor}</b></div>`:''}</div><div class="mods">${mods.map(t=>`<span>${t.name} ${t.value}</span>`).join('')}</div>`;
 el.querySelector('i').style.width=(h/m*100)+'%';el.title='护甲 '+armor+'　'+mods.map(t=>t.name+'：'+t.desc).join('；')+'　点击查看战况'
 }
 hp('hero','狐面刀客',s.hp,s.maxHp,s.block,mods.player);hp('foe',en.name,s.enemyHp,s.enemyMax,s.enemyBlock,mods.enemy);
 $('.orb').innerHTML=`<b>${s.energy}</b>/${s.maxEnergy}`;
 $('#turn').textContent='第 '+s.turn+' 回合';
 $('#finish').classList.toggle('ready',!s.hand.some(k=>B.cards[k].cost<=s.energy));
 $('#draw').innerHTML=`<i>${icon('crest')}<b>${s.draw.length}</b></i>抽牌堆`;
 $('#discard').innerHTML=`<i>${icon('deck')}<b>${s.discard.length}</b></i>弃牌堆`;
 $('#hand').innerHTML=s.hand.map((k,i)=>card(k,'play',i,s.hand.length)).join('');
}
function notice(t){
 const n=$('#notice');n.textContent=t;n.classList.add('show');clearTimeout(flash);flash=setTimeout(()=>n.classList.remove('show'),1200);
}
function float(who,t,color='#ffd1ac'){
 const n=document.createElement('div');n.className='float '+who;n.textContent=t;n.style.color=color;$('#fx').append(n);setTimeout(()=>n.remove(),still?400:900)
}
function animate(el,frames,duration){
 if(!still)el.animate(frames,{duration,easing:'ease-out'});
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
function award(){
 if(s.status==='lost'){phase='loss';return}
 record.best=Math.max(record.best,run.stage);
 if(run.stage===7){phase='win';record.wins++;return}
 const before=run.hp;run.hp=Math.min(run.maxHp,run.hp+5);run.gold+=18;
 run.loot='金币 +18　生命 +'+(run.hp-before);
 if([3,6].includes(run.stage)){
 const pool=Object.keys(E.relics).filter(k=>!run.relics.includes(k));
 if(pool.length){let k=pick(pool);run.relics.push(k);run.loot+='　'+E.relics[k].name+' · '+E.relics[k].desc}
 else{run.gold+=30;run.loot+='　遗物折价 +30 金币'}
 }
 run.offers=[];
 const pool=Object.keys(B.cards).filter(k=>!B.cards[k].upgraded&&!['slash','guard'].includes(k));
 for(let i=0;i<3;i++){
 const rare=(!i&&run.stage%3===0)||Math.random()<.23;
 const k=pick(pool.filter(k=>B.cards[k].rare===rare&&!run.offers.includes(k)));
 run.offers.push(k);
 }
 phase='reward';addLog('战胜'+B.enemies[run.stage-1].name+' · '+run.loot)
}
function act(i){
 if(locked||phase!=='battle'||dialog.open)return;
 const id=s.hand[i],c=B.cards[id],old={...s},a=B.intent(s);
 let line;
 if(i>=0){
 if(!c)return;
 if(c.cost>s.energy){notice('能量不足');animate($('.orb'),[{translate:'-5px'},{translate:'5px'},{translate:'0'}],160);return}
 line=B.play(s,i);if(!line)return;
 run.played++;
 if(c.type==='attack'){
 const n=B.base(id)==='twin'?2:B.base(id)==='inferno'?5:1;
 strike('foe',n);Snd.play(n>1?'double':c.cost>1?'heavy':'slash');
 float('foe',s.enemyHp===old.enemyHp?'格挡':'−'+(old.enemyHp-s.enemyHp));
 }else{
 Snd.play(c.type==='power'?'power':'shield');
 animate($('.actor.hero'),[{filter:'brightness(1.7) drop-shadow(0 0 20px #61e6ff)'},{filter:'none'}],470);
 if(s.block===old.block)float(B.base(id)==='mist'?'foe':'hero',c.name,'#dab5ff');
 }
 if(s.block>old.block)float('hero','护甲 +'+(s.block-old.block),'#96e5ff');
 if(s.hp>old.hp)float('hero','+'+(s.hp-old.hp),'#85ffe9');
 }else{
 line=B.end(s);run.turns++;
 if(s.enemyHp<old.enemyHp)float('foe','−'+(old.enemyHp-s.enemyHp),'#b5f674');
 if(a.type==='attack'&&s.enemyHp){
 strike('hero');Snd.play('hit');float('hero',old.hp>s.hp?'−'+(old.hp-s.hp):'格挡',old.hp>s.hp?'#ff8879':'#92eafa');
 }else if(s.enemyHp){Snd.play('shield');float('foe',a.value===0?'已打断':(a.type==='defend'?'护甲 +':'狂怒 +')+a.value,'#96dbff')}
 }
 run.hp=s.hp;addLog('第 '+old.turn+' 回合　'+line);
 if(s.status!=='active')award();
 save();paint();locked=true;
 if(i<0)document.querySelectorAll('#hand .card').forEach((el,j)=>animate(el,[{translate:'0 30%',opacity:0},{translate:'0 0',opacity:1}],230+j*32));
 setTimeout(()=>{locked=false;if(phase!=='battle'){Snd.play(phase==='loss'?'lose':'win');show()}else if(i<0)Snd.play('turn')},still?0:phase!=='battle'?440:i<0?365:165);
}
