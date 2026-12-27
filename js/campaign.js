
const moduleNow=()=>MODULES[G.module],party=()=>G.party.map(id=>G.roster.find(h=>h.id===id)).filter(Boolean),
 avg=()=>{let a=party().filter(h=>!h.dead);return Math.round(sum(a.map(h=>h.lvl))/(a.length||1))},
 poolItem=i=>party().find(h=>h.inv.includes(i)),deed=id=>!!G.flags['q:'+id],goalXP=q=>Math.max(5,5*Math.round(q.xp/20)),
 reportable=id=>QUESTS[id].needItem?!!poolItem(QUESTS[id].needItem):deed(id),
 records=(id)=>{let a=MODULES[id],maps=a.maps.map(k=>MAPS[k]),ev=maps.flatMap(m=>vals(m.ev||{}));return [maps.length,ev.filter(e=>e.t==='enc').length,ev.filter(e=>e.t==='chest').length,sum(maps.map(m=>keys(m.sites||{}).length)),a.quests.length+a.side.length]};
let chosen='thornwick',tabId='emberwild-saga',source='new';
function newCompany(id,slot){
 let a=MODULES[id],m=MAPS[a.hub],old=slot&&getSlot(slot);
 if(old&&missingPacks(old).length)return unavailable(old);
 G={version:3,module:id,done:[],won:false,roster:[],party:[],gold:a.gold,map:a.hub,...m.start,dir:0,time:480,march:0,flags:{},mods:{},seen:{},quests:{},ground:{},journal:[],bestiary:{},rumors:{},defs:{items:{}},packs:{}};
 if(old){
 for(let k of words('roster party gold time done flags quests mods seen defs packs'))G[k]=old[k]??G[k];
 Object.assign(ITEMS,G.defs.items);readyRoster(a.lvl)
 }else{
 G.roster=pregens();for(let h of G.roster){while(h.lvl<a.lvl)level(h);kit(h,a.lvl,false);fill(h)}
 if(pendingHeroes){Object.assign(G.defs.items,pendingHeroes.defs.items);let ids=bringHeroes(heroFiles(pendingHeroes.roster),G);G.party=ids.slice(0,6)}
 }
 G.packs[a.pack]=CAMPAIGNS[a.pack].print;G.won=G.done.includes(id);assembly()
}
function readyRoster(l){
 for(let h of G.roster)if(!h.dead){while(h.lvl<l)level(h);h.hp=h.maxhp;h.poison=null;h.fx={};h.layUsed=false;fill(h)}
}
function intro(){
 let a=moduleNow();note('Arrived in '+a.names.place+'.');note(a.hint);log(a.hint,'gold');autosave();message(a.name,stack(para(a.intro),para(a.hint,'gold')),null,'Continue')
}
function beginPlay(){showScreen('game');pendingHeroes=null;$('log').replaceChildren();enter(G.map,G.x,G.y,G.dir,false);intro()}
function goHub(){let h=moduleNow().hub,s=MAPS[h].start;enter(h,s.x,s.y,s.dir)}
function travel(id){
 if(!X.m.safe||Combat.active)return;discard();G.module=id;let a=moduleNow();G.packs[a.pack]=CAMPAIGNS[a.pack].print;G.won=G.done.includes(id);G.march=0;G.time=(Math.floor(G.time/1440)+14)*1440+480;readyRoster(a.lvl);goHub();intro()
}
function travelMenu(){
 let p=panel('Campaign',{panel:'travel'});p.leave();
 p.body.append(para('Average level '+avg()+' · Fourteen days to the next town.'));
 for(let pack of vals(CAMPAIGNS).filter(p=>!p.removed)){
 let n=el('details','box',el('summary','',pack.title));n.open=pack.id===moduleNow().pack;
 let b=stack();for(let id of pack.order){let a=MODULES[id];b.append(btn(a.code+' · '+a.name+' · '+(id===G.module?'Current':G.done.includes(id)?'Finished':'Unfinished')+(a.lvl>avg()?' · Harder':''),()=>ask('Set out for '+a.names.place+'?',(G.won?'':'Leave unfinished work behind? You can return later. ')+'Living heroes train up to level '+a.lvl+'.',[['Set out',()=>travel(id)]],{back:'Stay'}),'',id===G.module))}
 n.append(b);p.body.append(n)
 }}
function hall(){
 let a=moduleNow(),lines=[],finish=false,order=[...a.quests.slice(0,-1),...a.side,a.final];
 for(let id of order)if(G.quests[id]==='active'&&reportable(id)){
 let q=QUESTS[id];if(q.needItem){let h=poolItem(q.needItem);h.inv.splice(h.inv.indexOf(q.needItem),1)}
 G.quests[id]='done';G.flags['q:'+id]=true;G.gold+=q.gold;party().forEach(h=>award(h,goalXP(q)));
 let s=q.name+' · '+q.gold+' gp · '+goalXP(q)+' XP each';note('Reported '+s);log(s,'good');lines.push(box(head(s),para(q.done)));
 if(id===a.final&&!G.won){finish=true;G.won=true;if(!G.done.includes(G.module))G.done.push(G.module);note('Completed '+a.name)}
 }
 for(let id of [a.quests.find(i=>G.quests[i]!=='done'),...a.side])if(id&&G.quests[id]!=='done'){
 let q=QUESTS[id];if(!G.quests[id]){G.quests[id]='active';note(q.name+' · '+q.goal);if(q.reveal)revealSite(q.reveal)}
 lines.push(box(head(q.name),para(q.offer),para(q.goal,'gold'),small(q.lead||''),label(reportable(id)?'Ready to report. Visit again for payment.':q.gold+' gp · '+goalXP(q)+' XP each','good')))
 }
 hud();drawer();autosave();message(a.names.hall||'Hall',stack(para(a.names.giver,'gold'),...(lines.length?lines:[para('All commissions are settled.')])),()=>{
 if(finish)if(a.next&&!G.done.includes(a.next))ask('Adventure complete',a.victory+'\n\nContinue to '+MODULES[a.next].name+'?',[['Set out',()=>travel(a.next)]],{back:'Stay'});else message('Adventure complete',a.victory)
 })
}
function createHero(){
 let p=panel('Create an Adventurer'),input=el('input'),race='human',cls='F',align='NG',color='#477ab0',h;
 input.placeholder='Name your hero';input.maxLength=20;input.setAttribute('aria-label','Name');p.initial=input;
 let b=btn('Recruit',()=>{if(!input.value.trim())return;Object.assign(h,{name:input.value.trim(),color,align});let l=moduleNow().lvl;while(h.lvl<l)level(h);
 let n=roll(CLASSES[cls][4])*10+kit(h,l,true);G.gold+=n;fill(h);G.roster.push(h);p.close();refreshScreen();message('Recruited',h.name+' contributes '+n+' gp.')},'',true,'primary');
 p.foot.append(btn('Cancel',p.cancel),b);input.oninput=()=>b.disabled=!input.value.trim();
 function draw(reroll){
 if(!RACES[race][1].includes(cls))cls='F';if(!aligns(cls).includes(align))align=aligns(cls)[0];if(reroll)h=pc('',race,cls,align,color);
 h.color=color;
 let special=cls==='R'?select(FOES,h.foe,v=>h.foe=v):cls==='F'?select(CORE.filter(k=>item(k).t==='w'&&fits(h,item(k))).map(k=>[k,item(k).name]),h.spec,v=>h.spec=v):null;
 p.body.replaceChildren(row(input,btn('Suggest name',()=>{input.value=pick(RACES[race][6]);input.oninput()})),
 row(select(keys(RACES).map(k=>[k,RACES[k][0]]),race,v=>{race=v;draw(true)}),select([...RACES[race][1]].map(k=>[k,CLASSES[k][0]]),cls,v=>{cls=v;draw(true)}),select(aligns(cls),align,v=>align=v)),
 row(...words('#477ab0 #974a39 #248678 #9657b8 #d09538 #93436a').map(c=>{let a=btn(c===color?'◆':'◇',()=>{color=c;draw(false)});a.style.background=c;a.setAttribute('aria-label','Color '+c);return a})),
 row(portrait(figForChar(h),true),grow(para(scores(h)),para(shortStats(h)+' · THAC0 '+stats(h).thac0),btn('Reroll',()=>draw(true)))),row(special),small('Gold · '+CLASSES[cls][4]+' × 10 gp. Recruits start with their own purse and buy supplies.'))
 }draw(true)
}
function reorder(index,d){let a=G.party;[a[index],a[index+d]]=[a[index+d],a[index]];refreshScreen()}
function rosterView(){
 let a=party();
 function hero(h,index){
 let n=el('div','hero',portrait(figForChar(h),true),grow(label(h.name,'gold'),para(classLine(h)),small(shortStats(h)),para(scores(h),'dim'))),tools=row();
 if(index>=0)tools.append(btn('↑',()=>reorder(index,-1),'earlier',!index),btn('Remove',()=>{G.party.splice(index,1);refreshScreen()}));
 else tools.append(btn('Add',()=>{if(G.party.length<6&&!G.party.includes(h.id))G.party.push(h.id);refreshScreen()},'add',a.length>=6,'primary'),btn('Delete',()=>ask('Delete '+h.name+'?','The hero and all carried gear will be lost.',[['Delete',()=>{G.roster.splice(G.roster.indexOf(h),1);refreshScreen()}]],{back:'Keep'}),'',h.inv.some(id=>item(id)?.t==='q')));
 tools.append(btn('Sheet',()=>sheet(h)),btn('Export',()=>exportDialog(exportHeroes([h.id]),h.name)));n.append(tools);return n
 }
 let waiting=G.roster.filter(h=>!a.includes(h));
 return el('div','split',el('div','col',head('Waiting roster · '+waiting.length),...waiting.map(h=>hero(h,-1))),el('div','col',head('Marching order · '+a.length+' / 6'),...a.map(hero),!a.length?box(para('Add heroes from the roster. The first three able adventurers take the front rank.')):null))
}
function assembly(){
 showScreen('assembly');let a=$('assembly'),scroll=[...a.querySelectorAll('.col,.split')].map(n=>n.scrollTop);
 a.replaceChildren(lineup(stack(label(moduleNow().code+'   /   '+moduleNow().name,'eyebrow'),el('h2','','Assemble Your Company')),tag(G.gold+' gp')),
 row(btn('Create hero',createHero),btn('Import heroes',()=>importDialog('heroes')),btn('Export company',()=>exportDialog(exportHeroes(),'company'),'',!G.party.length)),
 rosterView(),el('footer','line',btn('Back',()=>{G=null;chooser()}),btn('Begin Adventure',beginPlay,'begin',!party().some(able),'primary')));
 [...a.querySelectorAll('.col,.split')].forEach((n,i)=>n.scrollTop=scroll[i]||0)
}
function amount(n,unit){return n+' '+unit+(n===1?'':'s')}
function chooser(reset=false){
 if(reset){chosen='thornwick';tabId='emberwild-saga';source='new'}
 if(!CAMPAIGNS[tabId]||CAMPAIGNS[tabId].removed){tabId='emberwild-saga';chosen='thornwick'}
 showScreen('campaign');let a=$('campaign'),pack=CAMPAIGNS[tabId],tabs=el('div','tabs'),cards=el('div','tiles'),scroll=el('div','scroll',cards),old=a.querySelector('.scroll')?.scrollTop||0;
 for(let p of vals(CAMPAIGNS).filter(p=>!p.removed)){
 let b=btn(p.title+(p.builtIn?'':' · Imported'),()=>{chosen=p.order[0];tabId=p.id;chooser();$('campaign').querySelector('.scroll').scrollTop=0},'',false,p===pack?'selected':'');b.dataset.campaign=p.id;tabs.append(b)
 }
 let slots=['auto','1','2','3'].filter(i=>getSlot(i)),oldGame=source==='new'?null:getSlot(source);
 let launch=btn('Assemble the Company',()=>newCompany(chosen,source!=='new'?source:null),'assemble',false,'primary');
 for(let [i,id] of pack.order.entries()){
 let m=MODULES[id],art=cv(275,460);landscape(art,94+7*i+m.lvl,{index:i,code:m.code});
 let [areas,fights,chests,sites,qs]=records(id);
 let b=btn(el('div','stack grow',lineup(label(m.code+'   ·   LEVELS '+m.levels.join('–'),'eyebrow'),small((oldGame?.done.includes(id)?'✓ ':'')+m.length)),head(m.name),
 para(m.blurb),row(label('◆'.repeat(m.diff)+'◇'.repeat(4-m.diff),'gold'),small(['Easy','Standard','Hard','Deadly'][m.diff-1]+' · '+m.size)),
 small([amount(areas,'area'),amount(fights,'battle'),amount(sites,'site'),amount(chests,'chest'),amount(qs,'commission')].join(' · '))),()=>{
 chosen=id;for(let n of cards.children){n.classList.toggle('selected',n===b);n.setAttribute('aria-pressed',String(n===b))}
 },'',false,'card'+(id===chosen?' selected':''));b.dataset.module=id;b.prepend(art);b.setAttribute('aria-pressed',String(id===chosen));cards.append(b)
 }
 a.replaceChildren(lineup(el('h2','','Choose an Adventure'),btn('Import campaign',()=>importDialog('campaign'))),tabs,row(small(pack.builtIn?'Campaign   /   '+pack.title:'Imported · '+pack.author),btn('Export',()=>exportDialog(exportCampaign(pack.id),pack.title)),!pack.builtIn?btn('Remove',()=>removePack(pack.id)):null),scroll,
 el('footer','line',btn('Back',titleScreen),select([['new',pendingHeroes?'Imported company':'New company'],...slots.map(i=>[i,'Bring from '+i+' · '+getSlot(i).meta?.leader])],source,v=>{source=v;chooser()}),btn('Bring heroes from file',()=>importDialog('heroes')),launch));
 if(!reset)scroll.scrollTop=old;
 const active=tabs.querySelector('.selected');
 if(active)tabs.scrollLeft=Math.max(0,active.offsetLeft-tabs.offsetLeft-8);
 const picker=a.querySelector('select');
 if(picker)picker.setAttribute('aria-label','Company source');
}
