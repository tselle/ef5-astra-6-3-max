
let G=null,X={},screenId='title',held=new Set(),inputEpoch=0;
function clearHeld(){Nav.clear();inputEpoch++;held.clear();X.queue=null}
function locked(skipMotion=false){return screenId!=='game'||!!panels.length||Combat.active||X.wait||!skipMotion&&X.busy}
function showScreen(id){
 if(screenId!==id)clearHeld();screenId=id;
 for(let n of $('app').children)n.hidden=n.id!==id
}
function view(id){
 for(let k of ['combatCanvas','view3d','overCanvas'])$(k).hidden=id!==k;
 $('pads').hidden=id==='combatCanvas';
}
function clockTime(t){return String(Math.floor(t%1440/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function timeLabel(t=G.time){return 'Day '+(1+Math.floor(t/1440))+' · '+clockTime(t)}
function slotLabel(g){let m=g.meta||{};return (m.mod||g.module)+' · '+(m.leader||'Company')+' · '+(m.where||g.map)+' · '+(m.when||timeLabel(g.time))+' · '+(m.saved||'')}
function getSlot(id){
 try{
 let g=JSON.parse(readKey(saveKey(id)));if(!g||!list(g.party)||!list(g.roster)||!g.party.length||!str(g.map)||!num(g.x)||!num(g.y)||!g.party.every(id=>g.roster.some(h=>h.id===id&&own(CLASSES,h.cls))))return null;
 g.module??='hollow';g.done??=g.won?[g.module]:[];g.packs??={};g.defs??={items:{}};
 for(let k of words('flags mods seen quests ground rumors bestiary'))g[k]??={};g.journal??=[];g.march??=0;
 return g
 }catch{return null}
}
function storeSlot(id){
 if(!G||Combat.active||!G.party.length||!party().some(able))return false;
 G.meta={leader:party()[0].name,where:X.m.name,when:timeLabel(),saved:new Date().toLocaleString(),ts:Date.now(),mod:moduleNow().code+' '+moduleNow().name,lvl:avg()};
 let ok=safeSet(saveKey(id),JSON.stringify(G));if(!ok){log('Cannot save · storage is full or unavailable. Export this journey to keep it.','bad');if(id!=='auto')message('Cannot save','Storage is unavailable or full. Export the journey as a file to keep it.')}return ok
}
function autosave(){storeSlot('auto')}
function missingPacks(g){return keys(g.packs||{}).filter(id=>!CAMPAIGNS[id]||CAMPAIGNS[id].removed||CAMPAIGNS[id].print!==g.packs[id])}
function unavailable(g){
 ask('Campaign unavailable','Missing or changed · '+(missingPacks(g).join(', ')||g.module)+'. You can still take these heroes to another adventure.',[['Bring heroes',()=>{
 let roster=g.roster.filter(h=>g.party.includes(h.id));for(let h of roster){h.inv=h.inv.filter(k=>item(k)||g.defs?.items?.[k.split('#')[0]]);for(let k in h.eq)if(!item(h.eq[k])&&!g.defs?.items?.[h.eq[k]])delete h.eq[k]}
 pendingHeroes={roster,party:g.party,defs:g.defs};Object.assign(ITEMS,g.defs?.items);discard();G=null;chooser(true)
 }]])
}
function resume(g){
 if(!g)return message('Unavailable','That slot cannot be read.');
 if(missingPacks(g).length||!MODULES[g.module]||!MAPS[g.map])return unavailable(g);
 discard();G=copy(g);Object.assign(ITEMS,G.defs?.items||{});
 G.packs??={};G.packs[moduleNow().pack]=CAMPAIGNS[moduleNow().pack].print;
 for(let h of G.roster){h.uid??=idgen();h.fx??={};h.mem??={};h.prep??={};h.book??=[];h.layUsed??=false}
 showScreen('game');$('log').replaceChildren();enter(G.map,G.x,G.y,G.dir,false);log('Journey resumed. '+timeLabel(),'gold')
}
function titleScreen(){
 discard();G=null;X={};showScreen('title');
 let saves=['auto','1','2','3'].map(getSlot).filter(Boolean).sort((a,b)=>(b.meta?.ts||0)-(a.meta?.ts||0)),latest=saves.find(g=>!missingPacks(g).length&&MODULES[g.module]&&MAPS[g.map]);
 const buttons=[['New Game','new-game','sword',()=>chooser(true)],['Continue','continue','play',()=>resume(latest)],['Load Game','load','load',()=>slotsDialog(false)],['Library','library','book',library],['How to Play','help','help',help]];
 $('mainmenu').replaceChildren(...buttons.map(([t,id,i,f],j)=>{
 let b=btn(j===1&&latest?el('div','',t,small((latest.meta?.where||latest.map)+' · '+timeLabel(latest.time))):t,f,id,j===1&&!latest||j===2&&!saves.length,!j?'primary':'');b.prepend(icon(i));return b
 }))
}
function refreshScreen(){
 if(screenId==='assembly')assembly();if(screenId==='campaign')chooser();if(screenId==='game'&&!Combat.active)redraw();
 for(let p of panels)p.draw?.()
}
function refreshParty(){refreshScreen()}
function tick(n){
 G.time+=n;
 for(let h of G.roster){
 if(h.fx.strength<=G.time)delete h.fx.strength;
 if(h.poison&&h.poison.due<=G.time&&!h.dead){
 let p=h.poison;h.poison=null;if(!wear(h).noPoison){hurt(h,p.k==='die'?h.hp+10:roll(p.dmg||'1d6'));log(h.name+' suffers venom.','bad')}
 }}
}
const pile=(make=false)=>{
 let a=G.ground[G.map],k=sq(G.x,G.y);if(make){a=G.ground[G.map]??={};a[k]??=[]}return a?.[k]||[]
};
function tidyPile(){if(!pile().length&&G.ground[G.map])delete G.ground[G.map][sq(G.x,G.y)]}
function offerPile(){
 let ids=pile(),h=party().find(able);if(!ids.length||!h)return;
 ask('On the ground',ids.map(id=>item(id).name).join(', '),[['Take everything',()=>{log(h.name+' takes '+ids.map(i=>item(i).name).join(', '),'good');h.inv.push(...ids.splice(0));tidyPile();redraw();autosave()}]],{back:'Leave'})
}
function loot(e,xp=0){
 let gold=e.gold||0,items=e.items||[],heroes=party().filter(h=>!h.dead),h=heroes.find(able),per=Math.floor((xp+gold)/heroes.length);
 G.gold+=gold;heroes.forEach(v=>award(v,per));if(h)h.inv.push(...items);
 if(e.quest&&!deed(e.quest)){G.flags['q:'+e.quest]=true;note('Accomplished · '+QUESTS[e.quest].name);log(QUESTS[e.quest].name+' · deed complete','gold')}
 return gold+' gp · '+per+' XP each'+(items.length?'\n'+h.name+' takes '+items.map(i=>item(i).name).join(', ')+'.':'')
}
function collect(e,flag){
 if(G.flags[flag])return;
 if(e.trap)triggerTrap(e.trap,true);
 if(!party().some(able))return defeat();
 let s=loot(e);G.flags[flag]=true;log(s,'good');redraw();autosave();message('Treasure recovered',s)
}
function bestThief(skill){
 return party().filter(h=>able(h)&&h.cls==='T').sort((a,b)=>skills(b)[skill]-skills(a)[skill])[0]
}
function triggerTrap(k,chest=false){
 let h=bestThief('ft'),f=trapKey(G.x,G.y);if(!chest&&G.flags[f])return;
 if(!chest)G.flags[f]='off';
 if(h&&d(100)<=skills(h).ft&&d(100)<=skills(h).ft){log(h.name+' disarms the '+k+' trap.','good');return}
 let all=has('stones rune gas',k),a=party().filter(able),targets=all?a:[has('pit spear',k)?a[0]:pick(a)];
 for(let t of targets)if(t){let n=roll(Math.max(1,Math.round((X.m.lvl||1)/(all?3:2)))+'d6');if(all&&d(20)>=saves(t)[k==='gas'?0:3])n=Math.floor(n/2);
 hurt(t,n);log(k+' trap! '+t.name+' loses '+n+' HP.','bad')}
}
function replaceCell(x,y){
 (G.mods[G.map]??={})[sq(x,y)]='D';X.g[y][x]='D';X.prep=View3D.prepare(X.m,X.g)
}
function search(passive=false){
 if(!passive){tick(10);if(!party().some(able))return defeat()}let found=false;
 for(let [i,j] of cardinal){
 let x=G.x+i,y=G.y+j,a=party().filter(able),elf=h=>has('elf halfelf',h.race);
 if(cell(x,y)==='S'&&a.some(h=>passive?elf(h)&&d(6)===1:d(6)<=(elf(h)?2:1))){replaceCell(x,y);found=true;log('A hidden door opens.','good')}
 if(passive)continue;let f=trapKey(x,y),k=X.m.traps?.[sq(x,y)],h=bestThief('ft');
 if(k&&!G.flags[f]&&(h&&d(100)<=skills(h).ft||a.some(t=>d(6)<=(t.race==='dwarf'?2:1)))){
 found=true;let off=h&&d(100)<=skills(h).ft;G.flags[f]=off?'off':'found';log(k+(off?' trap disarmed.':' trap spotted. You can step around it.'),'good')
 }}
 if(!passive){if(!found)log('Nothing found. Ten minutes pass.','dim');redraw();if(!party().some(able))defeat()}
}
function lock(x,y){
 let a=party().filter(able),h=bestThief('ol'),m=X.m,s=a.sort((a,b)=>stats(b).force-stats(a).force)[0],opts=[];
 function done(ok,cost=0,force=false){
 if(cost)tick(cost);if(ok)replaceCell(x,y);
 log(ok?'The lock opens. Step forward.':'The lock holds.',ok?'good':'bad');redraw();
 if(!party().some(able))return defeat();
 if(!ok&&force&&m.wander&&d(4)===1)wander()
 }
 if(m.keyItem&&poolItem(m.keyItem))opts.push(['Use '+item(m.keyItem).name,()=>done(true)]);
 if(h){let k='pick:'+G.map+':'+sq(x,y)+':'+h.id+':'+h.lvl;opts.push([h.name+' · Pick '+skills(h).ol+'% · 10 min',()=>{G.flags[k]=true;done(d(100)<=skills(h).ol,10)},G.flags[k]])}
 opts.push([s.name+' · Force '+stats(s).force+'/20 · 10 min',()=>done(d(20)<=stats(s).force,10,true)]);
 for(let h of a)if(h.mem.knock>0)opts.push([h.name+' · Knock',()=>{h.mem.knock--;done(true)}]);
 ask('Locked door',m.lockText||'A heavy lock bars the way.',opts,{back:'Leave'})
}
function arrival(prev){
 search(true);reveal();let m=X.m,k=cell(G.x,G.y),e=m.ev?.[k],flag=eventKey(k);
 if(!party().some(able))return defeat();
 if(m.stairs?.[k])return enter(...m.stairs[k]);
 if(m.traps?.[sq(G.x,G.y)])triggerTrap(m.traps[sq(G.x,G.y)]);
 if(!party().some(able))return defeat();
 if(pile().length){redraw();return offerPile()}
 if(watch(prev))return;
 redraw();
 if(e&&!G.flags[flag]){
 if(e.t==='chest'){
 let guard=livingBands().find(b=>b.k===e.guard||b.group.some(z=>dist(z,G)<3&&los({x:G.x+.5,y:G.y+.5},z)));
 if(guard)return watch(prev,guard);
 return ask('Treasure',e.text,[['Open',()=>collect(e,flag)]],{back:'Leave'})
 }
 if(e.t==='text'){G.flags[flag]=true;let s=e.text;if(e.items||e.gold||e.quest)s+='\n'+loot(e);note(e.text);log(s);autosave();return message(m.name,s)}
 }
 listen();if(m.wander&&Math.random()<m.wander.p)wander(prev)
}
function wander(prev){
 let e=weighted(X.m.wander.table);challenge(e,rosterFor(e),null,prev)
}
function camera(x=G.x,y=G.y,dir=G.dir){return {x:x+.5,y:y+.5,a:(dir-1)*Math.PI/2,night:night(),names:moduleNow().names}}
function animateStep(ms,draw,finish){
 let owner=X,done=false,t0=performance.now(),timer;
 owner.busy=true;
 function end(){
 if(done||owner!==X)return;done=true;clearTimeout(timer);owner.busy=false;finish();let f=owner.queue;owner.queue=null;if(f&&owner===X&&!locked())f()
 }
 function frame(t){
 if(done||owner!==X)return;let k=clamp((t-t0)/ms,0,1);if(k===1)return end();
 draw(k*k*(3-2*k));requestAnimationFrame(frame)
 }
 if(reduceMotion())return end();timer=setTimeout(end,ms+80);requestAnimationFrame(frame)
}
function localMove(offset,turn=false){
 if(X.busy){X.queue=()=>localMove(offset,turn);return}
 let old=G.dir,objs=sprites();
 if(turn){
 G.dir=(old+offset+4)%4;
 return animateStep(140,k=>View3D.render(X.prep,camera(G.x,G.y,old+offset*k),objs,true),()=>{reveal();if(!watch(null))redraw()})
 }
 let [i,j]=dirs[(G.dir+offset+4)%4],x=G.x+i,y=G.y+j,k=cell(x,y),m=X.m,prev={x:G.x,y:G.y};
 if(!offset&&m.locs?.[k])return service(m.locs[k]);
 if(!offset&&k==='G')return ask('Leave '+m.name+'?', 'Pass through the gate to '+MAPS[m.exit[0]].name+'?',[['Set out',()=>enter(...m.exit)]],{back:'Stay',panel:'gate'});
 if(k==='L')return lock(x,y);
 if(!canStand(m,k))return hint('The way is blocked.');
 let b=occupying(x,y);if(b)return watch(null,b);
 G.x=x;G.y=y;tick(1);
 animateStep(170,k=>View3D.render(X.prep,camera(prev.x+i*k,prev.y+j*k),objs,true),()=>arrival(prev))
}
function enter(id,x,y,dir=0,checkpoint=true){
 clearHeld();let m=MAPS[id],g=m.grid.map(s=>[...s]);Object.assign(G,{map:id,x,y,dir});
 X={m,g,w:g[0].length,h:g.length,busy:false};G.seen[id]??=Array(X.w*X.h).fill(0);
 for(let [p,k] of entries(G.mods[id]||{})){let [a,b]=p.split(',');g[b][a]=k}
 if(m.overland)Over.build();else{X.prep=View3D.prepare(m,g);initWatch()}
 if(!m.safe)note('Entered '+m.name+'.');reveal();redraw();if(checkpoint)autosave()
}
function facing(){return ['North','East','South','West'][G.dir]}
function hud(){
 let [x,y]=dirs[G.dir],a=X.m.overland;
 $('loc').textContent=X.m.name;$('money').replaceChildren(label(G.gold+' gp','gold'),para(timeLabel(),'dim'));
 $('bearing').textContent=(a?(siteHere()?.name||ground(cell(G.x,G.y))[0])+' · '+(G.march>=600?'Weary':'March')+' '+Math.floor(G.march/60)+'h '+G.march%60+'m':facing()+' · '+describeCell(G.x+x,G.y+y))+(pile().length?' · Gear here':'')
}
function redraw(){
 if(screenId!=='game'||Combat.active||!G)return;
 let wild=X.m.overland;X.revealGroup=null;view(wild?'overCanvas':'view3d');
 hud();drawer();Nav.render();drawMap($('minimap'));
 let a=[];if(!wild)a.push(command('f','Search','search',()=>search()));
 if(wild&&siteHere())a.push(command('enter','Visit','play',visitSite));
 if(pile().length)a.push(command('g','Pick up','bag',offerPile));
 let event=X.m.ev?.[cell(G.x,G.y)];if(event?.t==='chest'&&!G.flags[eventKey(cell(G.x,G.y))])a.push(command('o','Open','bag',()=>arrival(null)));
 bar([...a,command('r','Camp','camp',()=>restDialog(false)),command('p','Party','party',toggleParty),command('m','Map','map',survey),command('j','Journal','journal',journal),command('b','Bestiary','beast',bestiary),command('escape','Menu','menu',menu)]);
 hint(wild?'Tap to travel · WASD or arrows · Q E Z C diagonals · '+$('bearing').textContent:'W S move · A D turn · Q E sidestep · 1–6 heroes · '+$('bearing').textContent);
 // Wrapping commands change the height of the stage on narrow screens.
 if(wild)Over.render();else View3D.render(X.prep,camera(),sprites())
}
function defeat(){
 discard();ask('Your company has fallen',moduleNow().lose,[['Load Game',()=>{slotsDialog(false);topPanel().cancel=()=>{topPanel().close();defeat()}}],['Title',titleScreen]],{required:true})
}
function restDialog(inn){
 if(!inn&&X.m.safe)return message('Safe streets','Find '+moduleNow().names.inn+' for beds and hot food.');
 let wild=X.m.overland,danger=!inn&&(wild?!refuge():!!X.m.wander),cost=inn?party().length:0,wounded=()=>party().filter(h=>!h.dead&&h.hp<h.maxhp),
 p=panel(inn?'A night at the inn':'Make camp',{panel:'rest'});
 p.body.append(para((inn?'Until 07:00 tomorrow · '+cost+' gp · +3 HP':'Eight hours · +1 HP')+' per living marcher.'),para(danger?'Wanderers may interrupt your rest.':'This is a safe refuge.',danger?'bad':'good'),para('Rest once to refresh spells and daily powers. Rest until healed uses ready cures before each attempt. No items are consumed.'));
 let disabled=G.gold<cost||!party().some(able);
 function run(repeat){
 if(!p.close())return;
 let count=0,hp=0,spent=0,casts=0,reason='Rest complete',start=G.time,e,limit=inn?60:14;
 while(count<limit){
 if(G.gold<cost){reason='Not enough gold';break}
 if(!party().some(able)){reason='No conscious marcher';break}
 if(repeat){
 for(let h of party())for(let id of CURES)while(able(h)&&h.mem[id]>0&&wounded().length){
 let t=wounded().sort((a,b)=>(b.maxhp-b.hp)-(a.maxhp-a.hp))[0],old=t.hp,msg=castField(h,id,t);if(!msg)break;hp+=t.hp-old;casts++;log(msg,'magic')
 }}
 if(danger)e=wild?randomWild(480,cell(G.x,G.y),true):Math.random()<.35?weighted(X.m.wander.table):null;
 if(e){reason='Interrupted';break}
 G.gold-=cost;spent+=cost;tick(inn?1440-G.time%1440+420:480);G.march=0;
 for(let h of party())if(!h.dead){hp+=heal(h,inn?3:1+(wear(h).regen?10:0));h.fx={};h.layUsed=false;fill(h)}
 count++;if(!repeat||!wounded().length){if(repeat)reason='All living marchers healed';break}
 if(count===limit)reason='Rest limit reached'
 }
 let text=count+(count===1?' rest':' rests')+' · '+(G.time-start)+' min · '+spent+' gp · '+casts+(casts===1?' cure':' cures')+' · '+hp+' HP gained';
 log(reason+' · '+text,e?'bad':'good');redraw();if(count)autosave();topPanel()?.draw?.();
 if(!party().some(able))return defeat();if(e)return challenge(e,rosterFor(e),null,null,'party');message(reason,text)
 }
 p.foot.append(btn('Rest once',()=>run(false),'rest-once',disabled),btn('Rest until healed',()=>run(true),'rest-until',disabled||!wounded().length));p.leave('Cancel')
}
function exploreKey(k){
 if(locked(true))return false;
 let i=words('w d s a arrowup arrowright arrowdown arrowleft').indexOf(k);
 if(X.m.overland){
 let j=words('q e z c').indexOf(k);
 if(i>=0||j>=0){wildMove(...dirs[i>=0?i%4:[6,7,5,4][j]]);return true}
 }else{
 if(i>=0){let n=i%4;localMove(n===3?-1:n,n%2===1);return true}
 if(k==='q'||k==='e'){localMove(k==='q'?-1:1);return true}
 }
 if(X.busy)return false;
 if(/^[1-6]$/.test(k)){if(party()[+k-1])sheet(party()[+k-1]);return true}
 return runKey(k===' '?'enter':k)
}
function setupKeys(){
 window.addEventListener('keydown',e=>{
 let k=e.key.toLowerCase(),edit=e.target.matches?.('input,textarea,select,[contenteditable=true]');
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||edit&&k!=='escape'&&k!=='tab')return;
 let move=/^(w|a|s|d|q|e|z|c|arrowup|arrowdown|arrowright|arrowleft)$/.test(k);
 if(e.repeat&&k!=='tab'&&(panels.length||!move||Combat.active||!held.has(e.code+inputEpoch))){if(!edit)e.preventDefault();return}
 held.add(e.code+inputEpoch);
 if((k==='enter'||k===' ')&&e.target.closest?.('button,summary,a'))return;
 if(panels.length?handleModal(e,k):screenId==='game'&&(Combat.active?Combat.keys(k,e):exploreKey(k)))e.preventDefault()
 });
 window.addEventListener('keyup',e=>{for(let k of held)if(k.startsWith(e.code))held.delete(k)});
 window.addEventListener('blur',clearHeld);document.addEventListener('visibilitychange',clearHeld)
}
function paintTitle(){
 let c=$('scape'),s=Math.min(2,devicePixelRatio||1);c.width=innerWidth*s;c.height=innerHeight*s;landscape(c)
}
window.addEventListener('DOMContentLoaded',()=>{
 installAll();View3D.init($('view3d'));Over.init($('overCanvas'));setupLibrary();setupKeys();paintTitle();
 $('mapbtn').onclick=()=>{if(!locked())survey()};
 $('partybtn').setAttribute('aria-label','Party');
 $('cmdbar').addEventListener?.('pointerdown',e=>{let button=e.target.closest('button');if(button?.disabled&&button.title){hint(button.title);log(button.title,'dim')}});
 $('partybtn').onclick=()=>{if(!panels.length)toggleParty()};$('padbtn').append(icon('pad'));$('padbtn').onclick=()=>{if(!locked())Nav.cycle()};
 let r=seeded(12345);for(let i=0;i<90;i++){let n=el('i');n.style.cssText='left:'+r()*100+'%;bottom:'+r()*34+'%;animation-duration:'+(6+r()*16)+'s;animation-delay:-'+r()*17+'s';document.querySelector('.sparks').append(n)}
 function resizeScene(){
 if(screenId!=='game'||!G||X.busy)return;
 if(Combat.active)return Combat.resize();
 if(X.revealGroup&&topPanel()?.panel==='encounter')return staged(X.revealGroup);
 redraw()
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(resizeScene).observe($('stage'));
 let timeout;window.addEventListener('resize',()=>{clearHeld();clearTimeout(timeout);timeout=setTimeout(()=>{paintTitle();resizeScene()},100)});
 titleScreen()
});
