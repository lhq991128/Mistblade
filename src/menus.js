const btn=(action,t,cls='btn')=>`<button class="${cls}" data-a="${action}">${t}</button>`;
const footer=(...args)=>'<div class="rowbuttons">'+args.join('')+'</div>';
const ghost=(action,t)=>btn(action,t,'ghost');
const summary=()=>`<div class="summary"><span>${icon('heart')}${run.hp} / ${run.maxHp}</span><div>${icon('gold')}${run.gold}</div><div>${icon('deck')}${run.deck.length} 张</div></div>`;
const choice=(a,name,desc,ico,i=0,why='')=>`<button class="choice" data-a="${a}" data-i="${i}" ${why?'disabled':''}>${icon(ico)}<div><strong>${name}</strong><small>${desc}${why?' · '+why:''}</small></div></button>`;
function go(next){
 if(next==='battle'){run.stage++;begin()}else phase=next;
 save();paint();show()
}
function show(which=''){
 page=which;
 if(!which&&phase==='battle'){dialog.close();if(!document.activeElement.matches(':focus-visible'))document.activeElement.blur();return}
 let title,content,wide=false;
 const enemy=B.enemies[run.stage-1],here=which||phase,event=E.events[run.story];
 const canClose=!!which;
 const list=(cards,a='')=>cards.length?'<div class="choices">'+cards.map((k,i)=>card(k,a,i)).join('')+'</div>':'<p>这里暂时没有牌。</p>';
 const relics=()=>run.relics.map(k=>`<div class="relic-line">${icon(k)}<b>${E.relics[k].name}</b>${E.relics[k].desc}</div>`).join('')||'<p>尚无遗物。精英战胜利或某些奇遇可获得遗物。</p>';
 const storyBlock=t=>`<div class="story"><img src="${ART['story'+Object.keys(E.events).indexOf(run.story)]}" alt="${event.name}"><div>${t}</div></div>`;
 switch(here){
 case 'reward':
 title='斩退'+enemy.name;wide=true;
 content=`<p><b>${run.loot}</b></p><p>选择一张牌加入牌组</p>${list(run.offers,'reward')}${footer(ghost('deck','查看牌组'),ghost('skip','跳过 · 获得 10 金币'))}`;
 break;
 case 'path':
 title='山路分岔';
 content=summary()+`<p>下一关 · ${place[run.stage]}　守敌 · ${B.enemies[run.stage].name}</p>`+
 `<p class="muted">${B.enemies[run.stage].trait}</p>`+choice('event','探访奇遇','循着林间的灯火，赴一场未知之约','event')+
 choice('shop','夜行商铺','购买遗物、升级或移除卡牌','shop')+
 choice('rest','篝火小憩','恢复 18 生命，随后进入下一关','flame',0,run.hp>=run.maxHp?'生命已满':'')+footer(ghost('deck','查看牌组'),ghost('wealth','查看遗物'));
 break;
 case 'event':
 title=event.name;wide=true;
 content=summary()+storyBlock(`<p class="dialogue">${event.story}</p>`+event.choices.map((c,i)=>choice('choose',c.title,c.desc,'',i,E.disabled(run,run.story,i))).join(''));
 break;
 case 'result':
 title=event.name;wide=true;
 content=summary()+storyBlock(`<p class="dialogue">${run.result}</p>${footer(btn('next','前往'+place[run.stage]))}`);
 break;
 case 'shop':{
 title='夜行商铺';
 const k=run.stock,r=E.relics[k];
 content=summary()+(r?choice('buy',r.name+' · 66 金币',r.desc,k,0,run.gold<66?'金币不足':''):'')+
 choice('upgrade','磨刀 · 28 金币','选择一张牌升级，效果持续到本局结束','attack',0,run.gold<28?'金币不足':!run.deck.some(k=>!B.cards[k].upgraded)?'已全部升级':'')+
 choice('remove','忘却 · 25 金币','从牌组中移除一张牌','bin',0,run.deck.length<=5?'至少保留 5 张牌':run.gold<25?'金币不足':'')+
 (run.purchase?`<p><b>${run.purchase}</b></p>`:'')+footer(btn('next','前往'+place[run.stage]));
 break;}
 case 'upgrade':case 'remove':
 title=here==='upgrade'?'选择要升级的牌':'选择要移除的牌';
 content=summary()+'<div class="choices">'+run.deck.map((k,i)=>here==='upgrade'&&B.cards[k].upgraded?'':card(here==='upgrade'?B.upgrade(k):k,here==='upgrade'?'improve':'forget',i)).join('')+'</div>'+footer(ghost('back','返回商铺'));
 wide=true;break;
 case 'win':case 'loss':{
 const won=here==='win';title=won?'雾散月明':'刀折雾中';
 content=`<img class="result-art" src="${ART['unit'+(won?0:units[run.stage-1])]}" alt=""><p class="dialogue">${won?'鹿神垂首，林中万盏狐灯同时熄灭。<br>天将破晓，你终于看见了来时的路。':'你倒在了'+place[run.stage-1]+'，'+enemy.name+'守住了山路。'}</p><div class="readout"><b>攻克 ${won?7:run.stage-1} / 7 关</b><b>出牌 ${run.played} 次</b><b>奇遇 ${run.seen.length} 次</b><b>遗物 ${run.relics.length} 件</b></div>${footer(ghost('log','战斗记录'),btn('restart','再来一局'),ghost('deck','查看牌组'))}`;
 break;}
 case 'log':
 title='战斗记录';content=run.log.map(t=>'<div class="hist">'+t+'</div>').join('');break;
 case 'inspect':{
 title='当前战况';const t=B.stats(s);
 const rows=(role,armor,arr)=>`<h3>${role} · 护甲 ${armor}</h3><div class="rows">${arr.map(k=>`<div class="row"><b>${k.name} ${k.value}</b>${k.desc}</div>`).join('')||'<center>暂无附加状态</center>'}</div>`;
 content='<p><b>'+(B.intent(s).name||'敌人意图')+' · '+B.intent(s).text+'</b></p><p>'+(enemy.trait||'')+'</p>'+rows(enemy.name,s.enemyBlock,t.enemy)+rows('狐面刀客',s.block,t.player)+footer(ghost('help','查看规则'));break;}
 case 'map':
 title='月下七关';content=place.map((p,i)=>`<div class="mapitem ${run.stage===i+1?'current':''}"><img src="${ART['unit'+units[i]]}" alt=""><b>${p}</b> ${B.enemies[i].name}<span>${i+1<run.stage?'已通过':i+1===run.stage?'当前':i===6?'首领':i%3===2?'精英':'战斗'}</span></div>`).join('');break;
 case 'wealth':
 title='行囊';content=summary()+'<p>金币可在商铺与奇遇中使用，遗物对本局持续生效。</p><div class="rows">'+relics()+'</div>';break;
 case 'deck':case 'draw':case 'discard':{
 const cards=here==='deck'?run.deck:here==='draw'?[...s.draw].sort():s.discard;
 title=({deck:'当前牌组',draw:'抽牌堆',discard:'弃牌堆'})[here]+' · '+cards.length;
 wide=true;content=(here==='draw'?'<p>同名牌归类展示，不代表抽取顺序。</p>':here==='discard'?'<p>抽牌堆用尽时，洗入弃牌堆。</p>':'')+list(cards)+(here==='discard'&&s.exhaust.length?'<h3>本场已消耗 · '+s.exhaust.length+'</h3>'+list(s.exhaust):'');break;}
 case 'help':
 title='雾隐刀谭';content=`<p class="dialogue">穿越七重雾林，斩断鹿神的诅咒。</p>
 <div class="rows">
 <div class="row"><b>出牌</b><span>点击手牌立即使用。左上角是费用，每回合恢复 3 能量，抽 5 张牌，手牌上限 7 张。</span></div>
 <div class="row"><b>意图</b><span>妖怪头顶显示下一步行动。${icon('attack')} 攻击、${icon('defend')} 护甲、${icon('buff')} 狂怒。点它可查看详细数值。</span></div>
 <div class="row"><b>回合</b><span>结束回合时弃掉余牌，敌人行动。护甲先抵消伤害，下回合清空。抽牌堆见底时洗回弃牌，消耗牌与能力牌本场不再抽到。</span></div>
 <div class="row"><b>连招</b><span>易伤使受到的攻击伤害增加 50%，虚弱使攻击降低 25%。先用重击，再接双斩。牌面已计入加成。</span></div>
 <div class="row"><b>旅途</b><span>每过一关可选牌、探访奇遇、购物或休息。第 3、6 关掉落遗物。生命归零，本局结束。</span></div>
 </div><p class="muted">数字键 1–7 出牌　空格结束回合　D 牌组　Esc 返回</p>`+footer(btn('back','知道了'));break;
 case 'options':
 title='设置';content=`<p class="muted">最高通过 ${record.best} 关　累计通关 ${record.wins} 次</p>`+
 choice('sound','音乐与音效',audio?'已开启 · 点击静音':'已关闭 · 点击开启',audio?'sound':'mute')+
 choice('motion','战斗动效',still?'已精简 · 点击开启':'已开启 · 点击精简','flame')+
 choice('log','战斗记录','最近 100 条行动','log')+
 `<p class="muted">${canSave?'当前进度自动保存在本浏览器中':'当前浏览器禁用了本地存档，本局仅在页面打开时保留'}</p>`+footer(ghost('confirm','重新开始'),btn('back','继续战斗'));break;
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
 if(e.detail&&lastClick&&performance.now()-lastClick.t<280&&Math.hypot(e.clientX-lastClick.x,e.clientY-lastClick.y)<18&&lastClick.view!==phase+'/'+page)return;
 lastClick={t:performance.now(),x:e.clientX,y:e.clientY,view:phase+'/'+page};
 if(a==='play'||a==='end'){act(a==='play'?i:-1);return}
 Snd.play('tap');
 switch(a){
 case 'back':show();return;
 case 'restart':fresh();save();paint();show();return;
 case 'reward':case 'skip':
 if(a==='reward'){run.deck.push(run.offers[i]);addLog('获得卡牌 · '+B.cards[run.offers[i]].name)}
 else{run.gold+=10;addLog('跳过选牌 · 金币 +10')}
 Snd.play('reward');go('path');return;
 case 'event':run.story=E.draw(run);Snd.play('event');go('event');return;
 case 'choose':{
 const t=E.choose(run,run.story,i);if(!t)return;
 run.result=t;addLog(E.events[run.story].name+' · '+t);Snd.play('reward');go('result');return;}
 case 'shop':
 run.stock=pick(Object.keys(E.relics).filter(k=>!run.relics.includes(k)))||null;run.purchase='';go('shop');return;
 case 'buy':case 'improve':case 'forget':{
 if(a==='buy'){
 if(!run.stock||run.gold<66)return;
 run.gold-=66;run.relics.push(run.stock);run.purchase='获得 '+E.relics[run.stock].name;run.stock=null;
 }else if(a==='improve'){
 if(run.gold<28||B.cards[run.deck[i]].upgraded)return;
 run.gold-=28;run.deck[i]=B.upgrade(run.deck[i]);run.purchase='升级为 '+B.cards[run.deck[i]].name;
 }else{
 if(run.gold<25||run.deck.length<=5)return;
 run.gold-=25;run.purchase='移除 '+B.cards[run.deck.splice(i,1)[0]].name;
 }
 addLog('夜行商铺 · '+run.purchase);Snd.play('reward');go('shop');return;}
 case 'rest':run.hp=Math.min(run.hp+18,run.maxHp);addLog('篝火小憩 · 生命 '+run.hp);go('battle');return;
 case 'next':go('battle');return;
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
 if(locked||e.repeat||e.altKey||e.ctrlKey||e.metaKey||dialog.open)return;
 if(/^[1-7]$/.test(e.key)){document.activeElement?.blur();act(+e.key-1)}
 else if(e.code==='Space'&&!e.target.matches('button:focus-visible')){e.preventDefault();act(-1)}
 else if(e.key.toLowerCase()==='d')show('deck');
 else if(e.key==='Escape')show('options')
});
for(let j=0;j<12;j++)$('#game').style.setProperty('--c'+j,img('card'+j));
$('#game').style.setProperty('--woods',img('forest'));$('#forest').style.backgroundImage='var(--woods)';$('.actor.hero img').src=ART.unit0;
for(let k of ['log','help','options'])$('[data-a='+k+']').innerHTML=icon(k);
$('#dust').innerHTML=Array.from({length:42},(_,i)=>`<i class="${i%4?'':'leaf'}" style="left:${Math.random()*113}%;animation-duration:${7+Math.random()*12}s;animation-delay:-${Math.random()*18}s"></i>`).join('');
window.gameState=()=>JSON.parse(JSON.stringify({run,s,phase}));
restore();save();setAudio();paint();show();
})();
