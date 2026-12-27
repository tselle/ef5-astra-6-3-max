
const $=id=>document.getElementById(id),panels=[],topPanel=()=>panels.at(-1),reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(tag,cls='',...children){let n=document.createElement(tag);n.className=cls;n.append(...children.filter(x=>x!==undefined&&x!==null));return n}
const row=(...x)=>el('div','row',...x),stack=(...x)=>el('div','stack',...x),box=(...x)=>el('div','stack box',...x),
 grow=(...x)=>el('div','grow',...x),label=(s,c='')=>el('span',c,s),small=s=>el('small','',s),head=s=>el('h3','',s),
 para=(s,c='')=>el('p',c,s),tag=s=>label(s,'tag'),lineup=(...x)=>el('div','line',...x);
const paths={
 sword:'M5 19 19 5l2-2-1 6-11 10M3 14l7 7M14 4l6 6M3 21l3-3',
 play:'M7 4 20 12 7 20Z',load:'M3 6h7l2 2h9v11H3ZM3 18 6 11h16l-3 8',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 help:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.5',
 map:'M2 6 9 3l6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15M15 6v15',search:'M16 10a6 6 0 1 0-12 0 6 6 0 1 0 12 0M15 15l6 6',
 camp:'M9 3 21 20H3L15 3M8 20l4-6 4 6',menu:'M3 6h18M3 12h18M3 18h18',party:'M15 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M3 21a8 8 0 0 1 16 0M18 4q6 5 0 8M18 14q5 2 5 6',
 pad:'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z',beast:'M4 11 2 4l7 4h6l7-4-2 7-3 8-5 3-5-3ZM7 12l3 2M17 12l-3 2M10 17h4l-2 2Z',
 magic:'M12 1 9 9 1 12l8 3 3 8 3-8 8-3-8-3Z',bag:'M9 7 6 2l6 2 6-2-3 5Q30 22 12 22T9 7ZM8 7h8',
 journal:'M5 3h15v18H5ZM8 3v18M11 8h6M11 12h5',heart:'M12 21 3 12C-2 4 8 1 12 7 16 1 26 4 21 12Z'};
function icon(id){let svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(svg.namespaceURI,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');for(let [k,v] of entries({stroke:'currentColor','stroke-width':1.65,'stroke-linejoin':'round','stroke-linecap':'round',fill:'none',d:paths[id]||paths.magic}))p.setAttribute(k,v);svg.append(p);return svg}
function btn(text,fn,act='',off=false,cls=''){
 let b=el('button',cls,text);b.type='button';if(act)b.dataset.act=act;b.disabled=!!off;if(str(off))b.title=off;
 b.onclick=e=>{if(b.disabled)return;if(e.detail&&screenId==='game'&&!panels.length)b.blur();fn?.(e)};return b
}
function select(data,value,fn){
 let s=el('select');for(let a of data){let [v,n]=list(a)?a:[a,a];let o=el('option','',n);o.value=v;s.append(o)}s.value=value;s.onchange=()=>fn(s.value);return s
}
function log(s,cls=''){let a=$('log');a.append(el('div',cls,s));while(a.childElementCount>250)a.firstChild.remove();a.scrollTop=a.scrollHeight}
function hint(s){$('cmdhint').textContent=s}
let commands=[];
function command(key,title,art,fn,off='',act=''){return {key,title,art,fn,off,act}}
function bar(a){
 commands=a;$('cmdbar').replaceChildren(...a.map(({key,title,art,fn,off,act})=>{
 let b=btn(title,()=>{if(!X.busy||Combat.active)fn()},act||key,off);if(art)b.prepend(icon(art));if(key&&!key.includes('-'))b.append(el('kbd','',key==='escape'?'Esc':key));b.title=off||title;if(off){b.setAttribute('aria-label',title+' · '+off);b.append(small(off))}return b
 }))
}
function runKey(k){let a=commands.find(a=>a.key===k);if(!a)return false;if(a.off){hint(a.off);log(a.off,'dim')}else a.fn();return true}
function activeLayer(){
 $('app').inert=!!panels.length;
 for(let p of panels){p.layer.inert=p!==topPanel();if(p===topPanel())p.node.dataset.panel=p.panel;else delete p.node.dataset.panel}
}
function focusNode(n){if(n){n.focus({preventScroll:true});n.scrollIntoView?.({block:'nearest'})}}
function panel(title,opts={}){
 clearHeld();let opener=document.activeElement,p={panel:opts.panel||'dialog',opener};
 let body=el('div','body'),foot=el('div','actions'),h=el('h2','grow',title),header=row(h),
 node=el('section','modal'+(opts.wide?' wide':''),header,body,foot),layer=el('div','backdrop',node);
 node.tabIndex=-1;node.setAttribute('role','dialog');node.setAttribute('aria-modal','true');node.setAttribute('aria-label',title);
 Object.assign(p,{node,body,foot,layer,h,close:()=>{
 if(topPanel()!==p)return false;panels.pop();layer.remove();activeLayer();clearHeld();
 if(opener?.isConnected&&opener!==document.body)opener.focus({preventScroll:true});else (topPanel()?.node||$(screenId))?.focus?.({preventScroll:true});
 return true
 }});
 if(!opts.required){
 p.cancel=()=>{if(p.canClose&&!p.canClose())return;if(p.close())opts.cancel?.()};
 let x=btn('×',p.cancel,'',false,'close');x.setAttribute('aria-label','Close');header.append(x)
 }
 panels.push(p);$('dialogs').append(layer);activeLayer();
 p.leave=(t='Close',act='')=>{let b=btn(t,p.cancel,act);p.initial=b;foot.append(b);return b};
 queueMicrotask(()=>{if(topPanel()===p)focusNode(p.initial||node)});
 return p
}
function discard(){panels.splice(0).forEach(p=>p.layer.remove());activeLayer();clearHeld()}
function message(title,text,then,caption='OK'){
 let p=panel(title,{cancel:then}),b=btn(caption,()=>{if(p.close())then?.()},'ok',false,'primary');
 p.body.append(typeof text==='string'?para(text):text);p.foot.append(b);p.safe=p.initial=b;return p
}
function ask(title,text,actions,opts={}){
 let p=panel(title,opts);p.body.append(str(text)?para(text):text);
 let target=opts.body?p.body:p.foot;
 for(let [name,fn,off,act] of actions){
 let b=btn(name,()=>{if(p.close())fn?.()},act,off);target.append(b);
 if(!off&&!p.initial&&!opts.required)p.initial=b
 }
 if(!opts.required)p.leave(opts.back||'Cancel');
 if(opts.picker)p.initial=target.querySelector('button:enabled')||p.initial;
 return p
}
function handleModal(e,k){
 let p=topPanel(),t=e.target;
 if(k==='tab'){
 let a=[...p.node.querySelectorAll('button:enabled,input:enabled,select:enabled,textarea:enabled,a[href],summary,[tabindex="0"]')].filter(n=>n.getClientRects().length);
 if(a.length){let i=a.indexOf(t);focusNode(a[(i<0?e.shiftKey?a.length-1:0:(i+(e.shiftKey?-1:1)+a.length)%a.length)])}return true
 }
 if(k==='escape'){p.cancel?.();return true}
 if(t.matches('input,textarea,select,[contenteditable=true]'))return false;
 if(k==='enter'||k===' '){if(t.closest('button,a,summary'))return false;if(k==='enter')p.safe?.click();return true}
 if(({m:'map',j:'journal',b:'bestiary'})[k]===p.panel){p.cancel?.();return true}
 return p.key?.(k)||false
}
function help(){
 let p=panel('How to Play');p.leave();
 for(let [title,s] of [
 ['Gather a company','Choose a story and add up to six heroes. The first three able heroes fight in front. Walk into the hall door to take work and return there for payment. Buy gear and visit the training yard when your star appears. Training costs 100 gp × current level.'],
 ['Explore','W / ↑ forward, S / ↓ back, A D / ← → turn, Q E sidestep. Walk forward into doors, gates and services. F searches for traps and secrets for ten minutes. A thief listens automatically. Hearing foes can win a free round. A ranger protects against surprise.'],
 ['Travel','Beyond a gate, WASD or arrows move along the compass. Q E Z C move diagonally. Tap the map terrain to step. Enter or Space revisits a place. Roads halve the time. Marching over ten hours slows travel. R offers camp.'],
 ['Company and recovery','P toggles the party. 1–6 opens a hero. Left and right change sheets. Choose spells with + and −, then rest to ready them. Rests restore daily powers. Rest until healed spends ready cures first and repeats until full, interrupted or out of funds. Venom can take effect during sleep.'],
 ['Battle','Move with WASD or arrows along board axes, or tap blue tiles. Attack adjacent foes by walking into them. Use Attack to aim bows. C Cast · T Turn undead · L Lay on Hands · H Hide · U Item · B Bandage · F Flee at edge · Q Auto or stop · Enter or Space End Turn. Low armor class and low THAC0 help. A hit spoils that round’s spellcasting.'],
 ['Aim and camera','Move the cursor with arrows, Tab or Shift+Tab cycles targets. Enter, Space or a second tap confirms. Esc or right click cancels. Area attacks can hit friends. Drag to pan, + / − zoom, 0 fits. Cycle Normal, Fast and Instant on the board.'],
 ['Panels','M Map · J Journal · B Bestiary · Esc Menu. Press a panel key again to close. Tab moves focus. Escape cancels optional choices. Touch Controls cycles the pad between right, left, both and off.'],
 ['Travel between stories','Choose Campaign from the menu in a safe town. Your company spends fourteen days traveling. Use Library to import a file, drop it on the game, or paste text. Export a hero, company, whole journey or campaign, then open the file on another device. Heroes travel without coin or quest goods. Browser saves stay on this device.']
 ])p.body.append(head(title),para(s))
}
function shortStats(h){
 let s=stats(h);return h.dead?h.lost?'Lost':'Dead':(h.hp<=0?'Down · ':'')+h.hp+'/'+h.maxhp+' HP · AC '+s.ac+(h.poison?' · Venom':'')
}
const classLine=h=>RACES[h.race][0]+' '+CLASSES[h.cls][0]+' · Level '+h.lvl,
 scores=h=>ABIL.map(k=>k.toUpperCase()+' '+h[k]+(k==='str'&&h.strx?'/'+(h.strx===100?'00':h.strx):'')).join('  ');
let drawerSig='';
function drawer(force=false){
 let open=readKey('emberfall.party')==='1'&&!Combat.active||Combat.drawer;
 $('party').hidden=!open;let a=party();
 $('partybtn').replaceChildren(icon('party'),...a.map(h=>{let b=el('i');b.style.background=h.dead?'#666':h.hp/h.maxhp>.5?'#91bd76':h.hp>0?'#e99c41':'#ec5851';return b}));
 if(!open)return;let sig=JSON.stringify(a);if(!force&&drawerSig===sig)return;drawerSig=sig;
 let n=$('party');n.replaceChildren(lineup(head('Company'),btn('Close',toggleParty)));
 a.forEach((h,i)=>{
 let meter=el('meter');meter.max=h.maxhp;meter.value=h.hp;
 let spells=slots(h).map((v,i)=>{let n=sum(known(h,i+1).map(k=>h.mem[k]||0));return (i+1)+' '+'●'.repeat(clamp(n,0,22))+'○'.repeat(Math.max(0,v-n))});
 let b=btn(grow(label((i+1)+' · '+h.name+(ready(h)?' ★':''),'gold'),para(classLine(h)),meter,para(shortStats(h)),para(spells.join(' '),'magic'),small([h.cls==='P'?(h.layUsed?'Hands spent':'Hands ready'):'',h.fx.armor?'Armor '+h.fx.armor:'',h.fx.strength?'Strength':''].filter(Boolean).join(' · '))),()=>sheet(h),'',false,'hero');b.prepend(portrait(figForChar(h),true));n.append(b)
 });n.append(small('Rest readies chosen spells and Hands. ★ Ready for training.'))
}
function toggleParty(){if(Combat.active)Combat.drawer=!Combat.drawer;else safeSet('emberfall.party',readKey('emberfall.party')==='1'?'0':'1');drawer(true)}
function describe(t){
 let a=[t.desc,t.bonus?'Enchantment +'+t.bonus:'',t.dmg?t.dmg+' / '+t.dmgL+' · speed '+t.speed:'',t.rof?t.rof+' shots':'',t.two?'Two hands':'',t.ac?'AC '+t.ac:'',t.silver?'Silver':'',t.ward?'Ward against '+t.ward:'',t.use?.dice||t.use?.fx||t.use?.spells?.map(id=>SPELLS[id].name).join(' · '),t.special,t.stat?'+1 '+t.stat:'',...entries(t.fx||{}).map(([k,v])=>k+' '+(v===true?'':obj(v)?JSON.stringify(v):v))];
 return a.filter(Boolean).join(' · ')
}
function recipient(title,pool,test,fn){
 return ask(title,'Choose a recipient.',pool.map(t=>[t.name+' · '+shortStats(t),()=>fn(t),!test(t)]),{body:true,picker:true})
}
function sheet(h){
 let p=panel(h.name,{panel:'sheet',wide:true});p.leave();
 function change(n){let a=party();if(n>=0&&n<a.length){h=a[n];draw();p.body.scrollTop=0}}
 function step(d){let a=party();change((a.indexOf(h)+d+a.length)%a.length)}
 p.key=k=>{if(k==='arrowright'||k==='arrowleft')step(k==='arrowright'?1:-1);else if(/^[1-6]$/.test(k))change(+k-1);else return false;return true};
 function draw(){
 let y=p.body.scrollTop,s=stats(h),a=party(),index=a.indexOf(h),battle=Combat.active,ok=!battle&&index>=0&&able(h),c=h.cls;
 p.h.textContent=h.name;p.node.dataset.hero=h.id;
 let st=stack(row(portrait(figForChar(h),true),grow(head(classLine(h)),para(h.align+' · '+shortStats(h)),para(h.xp+' XP / '+(XP[c][h.lvl]||'Master')+(ready(h)?' ★':''),'gold'))),
 para(scores(h)),para('STR '+mod(s.sh)+' hit '+mod(s.sd)+' damage · Force '+s.force+'/20\nDEX '+mod(s.aim)+' aim '+mod(s.def)+' defense · CON '+mod(conBonus(h))+' HP · WIS '+mod(mentalAdj(h.wis))+' mental · CHA '+mod(reaction(h))+' reaction'),
 para('THAC0 '+s.thac0+' · MV '+s.mv+' · Melee '+mod(s.hit)+' to hit · '+s.w.dmg+mod(s.damage)+' damage · '+(s.attacks%1?s.attacks*2+'/2':s.attacks)+(s.attacks===1?' attack':' attacks')+(s.b?'\nMissile '+mod(s.ranged)+' · '+s.b.dmg+' × '+s.b.rof:'')),
 para('Saves · Death / wand / stone / breath / spell\n'+saves(h).join('   /   ')),
 para(({F:'Specialist · '+item(h.spec)?.name+(s.spec?' · +1 hit, +2 damage, ½ attack':' · inactive'),P:'Lay on Hands · Battle only · '+(h.layUsed?'Spent':'Ready')+' · '+2*h.lvl+' HP\nAura · +2 saves, −1 evil attacks',R:'Enemy · '+h.foe+' +4 hit, +'+h.lvl+' damage · Off-hand '+(s.off?'active':'requires light gear, no shield'),T:'Backstab ×'+Math.min(5,2+Math.floor((h.lvl-1)/4))+'\n'+entries(skills(h)).map(([k,v],i)=>['Locks','Traps','Silent','Hide','Listen'][i]+' '+v+'%').join(' · '),M:'Spellbook · '+h.book.length+' spells · Learn '+learnChance(h)+'%',C:'Failure chance '+Math.max(0,13-h.wis)*5+'%'})[c]+(turnLevel(h)?'\nTurn undead as level '+turnLevel(h):''),'gold'),
 small(({elf:'90% sleep resistance · Sword and bow +1 · secret sense',halfelf:'30% sleep resistance · secret sense',dwarf:'Magic and poison saves · giant defense · trap sense',halfling:'Magic and poison saves · missiles +1',gnome:'Magic saves · giant defense'})[h.race]||'Human'));
 if(!battle){
 let r=row(btn('Export hero',()=>exportDialog(exportHeroes([h.id]),h.name)));
 if(index>=0)for(let i of [-1,1])r.append(btn(i===1?'Move later':'Move earlier',()=>{reorder(index,i);draw()},'',!a[index+i]));st.append(r)
 }
 let pack=stack(head('Equipment'));
 function update(){draw();refreshParty()}
 for(let slot of SLOTS){
 let id=h.eq[slot],t=item(id),n=row(grow(small(slot+'  '),label(t?.name||'—',t?'gold':'dim')));
 if(t&&!battle)n.append(btn('Remove',()=>{h.inv.push(id);delete h.eq[slot];update()}));pack.append(n);if(t&&describe(t))pack.append(small(describe(t)))
 }
 pack.append(head('Pack · '+h.inv.length));
 h.inv.forEach((id,i)=>{
 let t=item(id);if(!t)return;
 let b=box(label(t.name,'gold'),small(describe(t))),actions=row();
 if(!battle){
 if(slotFor(t))actions.append(btn('Equip',()=>{equip(h,i);update()},'',!fits(h,t)||t.t==='s'&&['melee','missile'].some(s=>item(h.eq[s])?.two)));
 if(t.t==='k')actions.append(btn('Read',()=>{h[t.stat]++;spend(h,i);update()},'',!ok||h[t.stat]>=18));
 if(t.spell&&c==='M'&&fits(h,t))actions.append(btn('Learn',()=>{spend(h,i);let success=d(100)<=learnChance(h);if(success)h.book.push(t.spell);update();message(t.name,success?'Added to the spellbook.':'The writing fades before you can copy it.')},'',!ok||h.book.includes(t.spell)));
 if(t.use?.k==='heal'||t.use?.k==='antidote')actions.append(btn('Use',()=>recipient(t.name,a,v=>!v.dead&&(t.use.k==='heal'?v.hp<v.maxhp:v.poison),v=>{if(t.use.k==='heal')heal(v,roll(t.use.dice));else v.poison=null;spend(h,i);update();message(t.name,shortStats(v))}),'',!ok));
 if(t.use?.camp)for(let id of t.use.spells.filter(id=>FIELD.includes(id)))actions.append(btn(SPELLS[id].name,()=>recipient(t.name,a,v=>treatment(v,id),v=>{let msg=treat(v,id,t.use.lvl);spend(h,i);update();message(t.name,msg)}),'',!ok));
 actions.append(btn('Give',()=>recipient('Give '+t.name,index<0?G.roster:a,v=>v!==h,v=>{v.inv.push(h.inv.splice(i,1)[0]);update()}),'',a.length<2&&index>=0));
 if(t.t!=='q'&&index>=0&&screenId==='game')actions.append(btn('Drop',()=>{pile(true).push(h.inv.splice(i,1)[0]);update()}));
 b.append(actions)
 }pack.append(b)
 });
 if(screenId==='game'&&!battle&&index>=0&&pile().length){pack.append(head('On the ground'));pile().forEach((id,i)=>pack.append(btn('Take '+item(id).name,()=>{h.inv.push(pile().splice(i,1)[0]);tidyPile();update()},'',!ok)))}
 let spell=stack();
 slots(h).forEach((cap,i)=>{
 let ids=known(h,i+1),used=sum(ids.map(id=>h.prep[id]||0));spell.append(head('Level '+(i+1)+' spells · '+used+'/'+cap+' chosen'));
 for(let id of ids){let s=SPELLS[id],n=h.prep[id]||0,r=h.mem[id]||0;
 let buttons=row(label(r+' ready · '+n+' chosen','magic'));
 if(!battle){
 for(let d of [-1,1])buttons.append(btn(d===1?'+':'−',()=>{h.prep[id]=n+d;draw()},'',d<0?!n:used>=cap));
 if(FIELD.includes(id))buttons.append(btn('Cast',()=>recipient(s.name,a,t=>treatment(t,id),t=>{let msg=castField(h,id,t);update();if(msg){log(msg,'magic');message(s.name,msg)}}),'cast-'+id,!ok||!r||!a.some(t=>treatment(t,id))))
 }
 spell.append(box(head(s.name),small(s.context+' · '+s.desc),buttons))
 }});
 st.append(spell);p.body.replaceChildren(el('div','split',st,pack));p.body.scrollTop=y;
 p.foot.replaceChildren();if(index>=0)p.foot.append(btn('← Previous',()=>step(-1)),btn('Next →',()=>step(1)));p.leave()
 }draw()
}
function learnChance(h){return clamp((h.int-2)*5,25,98)}
function reaction(h){return Math.floor((h.cha-10)/2)}
function shop(stock,name,index=0){
 let p=panel(name,{wide:true}),buyer=index,selling=false;p.leave('Leave');
 function draw(){
 let h=party()[buyer],y=p.body.scrollTop;
 let choose=select(party().map((v,i)=>[i,v.name]),buyer,v=>{buyer=+v;draw()});choose.setAttribute('aria-label','Buyer');
 p.body.replaceChildren(row(choose,tag(G.gold+' gp'),btn(selling?'Buy goods':'Sell from pack',()=>{selling=!selling;draw()})));
 let goods=selling?h.inv:stock;
 goods.forEach((id,i)=>{let t=item(id);if(!t||t.t==='q')return;
 let cost=selling&&t.t!=='v'?Math.floor(t.price/2):t.price,usable=fits(h,t);
 let b=btn((selling?'Sell ':'Buy ')+cost+' gp',()=>{
 if(selling){h.inv.splice(i,1);G.gold+=cost}else if(G.gold>=cost){G.gold-=cost;h.inv.push(id);if(slotFor(t)&&!h.eq[slotFor(t)]&&usable)equip(h,h.inv.length-1)}
 log(h.name+(selling?' sold ':' bought ')+t.name+' · '+cost+' gp');draw();refreshParty()
 },'',!selling&&G.gold<cost);
 p.body.append(row(grow(label(t.name,'gold'),para((!usable?'Cannot equip · ':'')+describe(t),'dim')),b))
 });p.body.scrollTop=y
 }draw()
}
function service(k){
 let m=moduleNow(),name=m.names[k]||k;
 if(k==='hall')return hall();
 if(has('store armory apothecary',k))return shop(m.shops?.[k]||SHOPS[0][k],name);
 if(k==='inn')return inn(name);
 if(k==='tavern')return ask(name,'Buy a round for 2 gp?',[['Buy a round',()=>{G.gold-=2;rumor();hud()},G.gold<2]],{back:'Leave'});
 let p=panel(name);p.leave('Leave');
 function show(){
 p.body.replaceChildren(para(G.gold+' gp available','gold'));
 for(let h of party()){
 let b=box(head(h.name),para(shortStats(h)));p.body.append(b);
 if(k==='training'){
 let cost=h.lvl*100;b.append(para(h.xp+' / '+(XP[h.cls][h.lvl]||'Maximum')+' XP'),btn('Train · '+cost+' gp',()=>{
 if(!able(h)||!ready(h)||G.gold<cost)return;
 G.gold-=cost;level(h,true);let l=learnable(h);
 if(h.cls==='M'&&l.length)ask('Choose a spell','Your new spell will enter your book.',l.map(i=>[SPELLS[i].name,()=>{h.book.push(i);fill(h,false);show()}]),{required:true,body:true});
 show();refreshParty()
 },'',!able(h)||!ready(h)||G.gold<cost))
 }else for(let [id,cost] of [['curelight',20],['cureserious',60],['neutralize',80],['raisedead',400]])if(treatment(h,id))b.append(btn(SPELLS[id].name+' · '+cost+' gp',()=>{G.gold-=cost;let msg=treat(h,id,10);show();refreshParty();message(name,msg)},'',G.gold<cost))
 }
 }show()
}
function inn(name){
 let p=panel(name,{panel:'inn',wide:true});p.canClose=()=>{if(party().some(able))return true;message('Company required','Add at least one conscious hero.');return false};p.leave('Leave');
 p.draw=()=>{let a=party();p.body.replaceChildren(row(tag(G.gold+' gp'),btn('Rest',()=>restDialog(true),'',!a.some(able)),btn('Recruit',createHero),btn('Import heroes',()=>importDialog('heroes')),btn('Export company',()=>exportDialog(exportHeroes(),'company'),'',!a.length),btn('Save',()=>slotsDialog(true),'',!a.some(able))),rosterView())};p.draw()
}
function menu(){
 let p=panel('Menu',{panel:'menu'}),a=el('div','menuGrid');
 p.body.append(para(X.m.name+' · '+timeLabel(),'gold'),a);
 p.initial=btn('Resume',p.cancel,'resume',false,'primary');a.append(p.initial);
 let to=(t,f,off=false)=>a.append(btn(t,()=>{p.close();f()},'',off));
 to('Map',survey);to('Journal',journal);to('Bestiary',bestiary);
 let pad=btn('Touch Controls · '+Nav.name(),()=>{Nav.cycle();pad.textContent='Touch Controls · '+Nav.name()});a.append(pad);
 to('Save',()=>slotsDialog(true));to('Load',()=>slotsDialog(false));to('Campaign',travelMenu,!X.m.safe);
 to('Export',exportMenu);to('How to Play',help);
 to('Quit to Title',()=>ask('Quit to title?','Progress since the last save will be lost.',[['Quit',titleScreen]],{back:'Stay'}))
}
function slotsDialog(save){
 let p=panel(save?'Save Game':'Load Game');p.leave();
 for(let id of save?['1','2','3']:['auto','1','2','3']){
 let g=getSlot(id),m=g?.meta,load=()=>{if(save){if(storeSlot(id)){p.close();message('Saved','Your journey is in slot '+id+'.')}}else if(g)resume(g)};
 let b=box(head(id==='auto'?'Autosave':'Slot '+id),para(g?slotLabel(g):'Empty','dim'),row(btn(save?'Save':'Load',()=>save&&g?ask('Overwrite slot '+id+'?',slotLabel(g)+' will be replaced.',[['Overwrite',load]],{back:'Keep'}):load(),'',!save&&!g),g?btn('Export',()=>exportDialog(exportSave(id),'journey-'+id)):null));p.body.append(b)
 }
}
