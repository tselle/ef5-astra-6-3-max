
const find=(n,act)=>n?.dataset?.act===act?n:n?.children?.map(c=>find(c,act)).find(Boolean);
function clickNode(root,id){let n=find(root,id);assert.ok(n,id);assert.ok(!n.disabled,id);n.click()}
const ok=()=>clickNode(topPanel().node,'ok');
assert.deepEqual([MODULES,MAPS,QUESTS,MONSTERS,ITEMS,SPELLS].map(x=>keys(x).length),[54,222,168,331,315,74]);
for(let v of vals(CAMPAIGNS)){let p=exportCampaign(v.id),r=checkFile(JSON.stringify(p));assert.ok(r.ok,r.errors.join('\n'));assert.equal(r.summary.print,v.print)}
assert.equal(new Set(vals(MAPS).map(m=>m.grid.join(''))).size,222);
for(let [i,counts] of [[0,[3,6,5,7,2]],[1,[5,16,15,10,4]],[2,[4,12,8,8,3]],[3,[5,18,10,8,4]]])assert.deepEqual(records(saga.order[i]),counts);
for(let a of vals(MODULES)){
 for(let id of a.maps){let m=MAPS[id];for(let v of vals(m.ev||{}))for(let [k,n] of v.mons||[])assert.ok(MONSTERS[k],k);
 if(!m.overland)continue;
 let q=[siteXY(m,'H')],seen=new Set();while(q.length){let {x,y}=q.pop();if(!canStand(m,m.grid[y]?.[x])||seen.has(sq(x,y)))continue;seen.add(sq(x,y));dirs.forEach(([i,j])=>q.push({x:x+i,y:y+j}))}
 for(let l in m.sites){let {x,y}=siteXY(m,l);assert.ok(seen.has(sq(x,y)),m.name+' '+l)}
 }}
for(let [k,a] of entries(ITEMS))if(a.use?.spells)for(let id of a.use.spells)assert.ok(SPELLS[id],k);
console.log('Catalogues, saga counts, reachability and fingerprints passed');
let f=read('aldric'),c=read('toll-house'),input=JSON.stringify(c);
assert.equal(Exchange.inspect(input).summary.print,'507a5f27');
for(let bad of ['', '{}','{"__proto__":{}}',input.slice(0,-8)])assert.ok(!Exchange.inspect(bad).ok);
for(let change of [p=>p.formatVersion++,p=>delete p.defs.monsters.harl,p=>p.maps.toll_cellar.grid[0]='#',p=>p.maps.penny_cross.stairs['>'][1]=0,p=>delete p.maps.toll_cellar.ev.f.quest]){let p=copy(c);change(p);assert.ok(!Exchange.inspect(JSON.stringify(p)).ok)}
assert.ok((await importText(input)).ok);assert.equal(printOf(exportCampaign(c.id)),'507a5f27');
assert.ok((await importText(JSON.stringify(f))).ok);assert.equal(canonical(f.heroes),canonical(exportHeroes().heroes));
assert.equal((await importText(JSON.stringify(f))).ids.length,0);pendingHeroes=null;
clickNode($('mainmenu'),'new-game');clickNode($('campaign'),'assemble');
for(let i=0;i<6;i++)clickNode($('assembly'),'add');
clickNode($('assembly'),'begin');ok();
assert.deepEqual([G.x,G.y,G.gold,G.time],[9,13,40,480]);
let h=party()[0],s=stats(h);assert.deepEqual([h.hp,s.ac,s.hit,s.attacks,s.thac0],[12,4,2,1.5,20]);
let realRender=View3D.render;View3D.render=()=>{};for(let i=0;i<7;i++)exploreKey('w');for(let i=0;i<5;i++)exploreKey('e');exploreKey('w');
assert.equal(topPanel().h.children[0],'Elder’s Longhouse');ok();assert.equal(G.quests.thorn_kobolds,'active');
sheet(h);topPanel().key('2');assert.equal(topPanel().node.dataset.hero,party()[1].id);topPanel().cancel();
for(let k of ['m','j','b','escape']){exploreKey(k);assert.ok(topPanel());topPanel().cancel()}
for(let i=0;i<5;i++)exploreKey('q');for(let i=0;i<5;i++)exploreKey('w');
assert.equal(G.map,'thorn_cellar');console.log('Real handlers for title, assembly, movement, hall, sheet, menus and cellar passed');
let file=exportSave();assert.ok(checkFile(JSON.stringify(file)).ok);storeSlot('1');resume(getSlot('1'));assert.equal(G.map,'thorn_cellar');
let realBuild=Over.build,realDraw=Over.draw,realRenderRegion=Over.render;Over.build=()=>{};Over.draw=()=>{};Over.render=()=>{};
for(let i of keys(MODULES)){
 newCompany(i);G.party=G.roster.slice(0,6).map(h=>h.id);beginPlay();ok();
 let result=checkFile(JSON.stringify(exportHeroes()));assert.ok(result.ok,i+' '+result.errors.join());
 // Pin variable encounter sizes to their maximum, including all guards.
 const savedRandom=Math.random;Math.random=()=>.999999;
 for(let id of moduleNow().maps){
  let m=MAPS[id],s=m.start||(m.overland?siteXY(m,'H'):siteXY(m,'<'));
  enter(id,s.x,s.y,0,false);
  const placed=[];
  for(const b of X.bands||[])for(const z of b.group){
   assert.ok(!z.reserve&&fitsFloor(z),id+' '+z.name+' needs enough clear floor and headroom');
   assert.ok(placed.every(o=>dist(z,o)>=o.radius+z.radius),id+' '+z.name+' overlaps');
   placed.push(z)
  }
 }
 Math.random=savedRandom;
}
console.log('All map entries, full fixed formations and starter companies passed');
newCompany('thornwick');G.party=G.roster.map(h=>h.id);beginPlay();ok();let [fighter,pal,priest]=party();
fighter.hp=0;priest.mem={curelight:1,bless:2};priest.prep={...priest.mem};let dice=Math.random;Math.random=()=>.4;
restDialog(true);clickNode(topPanel().node,'rest-until');ok();assert.equal(fighter.hp,12);assert.equal(G.gold,28);Math.random=dice;
enter('thorn_wild',15,2);let before=G.time;wildMove(0,1);assert.equal(G.time-before,15);
console.log('Recovery and wilderness timing passed');


const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function autobattle(e,flag){
 let group=rosterFor(e);encounterCards(group);
 let fight=battleEvent(e,group,flag,null,'enemy');
 if(e.quest==='rav_witch'){
 for(let i=0;i<6;i++){
 await until(inputReady);
 if(commands.some(a=>a.key==='t')&&commands.some(a=>a.key==='c'&&!a.off)){
 Combat.keys('c',{});let button=topPanel().body.children.find(n=>n.tag==='button'&&!n.disabled&&n.children[0].children[0].children[0].includes('Silence'));
 if(button){button.click();Combat.keys('enter',{});break}
 topPanel().cancel()
 }
 Combat.keys('enter',{})
 }
 }
 for(let i=0;i<500&&!commands.find(a=>a.key==='q');i++)await wait(1);
 if(Combat.active){let b=$('battlehud');while(b.children[3].children[0]!=='Instant')b.children[3].click();Combat.keys('q',{})}
 await fight;assert.ok(G.flags[flag],'battle lost '+flag);ok()
}
for(let [id,k] of [['thornwick','thorn_cellar'],['toll-house/tollhouse','toll-house/toll_cellar']]){
 newCompany(id);G.party=G.roster.map(h=>h.id);beginPlay();ok();hall();ok();
 let m=MAPS[k],boss=keys(m.ev).find(k=>m.ev[k].quest===moduleNow().final);
 Math.random=seeded(131);enter(k,...(id==='thornwick'?[2,2]:[7,2]));
 await autobattle(m.ev[boss],eventKey(boss));
 assert.ok(deed(moduleNow().final));goHub();hall();ok();assert.ok(G.won);
 console.log(id+' epilogue after battle passed');discard();Math.random=dice
}

const until=async fn=>{for(let i=0;i<1200;i++){if(fn())return;await wait(3)}throw Error('Timeout waiting for decision')};
const inputReady=()=>commands.some(c=>c.key==='enter');
for(let index of [1,5]){
 newCompany('thornwick');let actor=G.roster[index];G.party=[actor.id];actor.hp=index===1?7:actor.maxhp;beginPlay();ok();
 let e={mons:[['rat',2]]};let group=rosterFor(e);encounterCards(group);
 let fight=battleEvent(e,group,'check',null,'enemy');
 await until(inputReady);
 let cmd=index===1?'l':'c';Combat.keys(cmd,{});if(index===5)topPanel().initial.click();
 Combat.keys('tab',{});Combat.keys('tab',{shiftKey:true});Combat.keys('escape',{});
 if(index===1)assert.ok(!actor.layUsed);else assert.equal(actor.mem.magicmissile,1);
 Combat.keys(cmd,{});if(index===5)topPanel().initial.click();
 Combat.keys('enter',{});await until(()=>!Combat.active||inputReady());
 if(index===1)assert.equal(actor.layUsed,true);else assert.equal(actor.mem.magicmissile,0);
 if(Combat.active)Combat.keys('q',{});
 await fight;discard();
}
console.log('Hands and Magic Missile cancel, cycle, commit passed');
newCompany('thornwick');G.party=G.roster.map(h=>h.id);beginPlay();ok();
let current=G.module;
for(let id of saga.order){
 if(id!==current)travel(id);if(topPanel())ok();let a=moduleNow();hall();ok();
 if(id==='coldharrow'){
 for(let h of party()){
 let k=h.eq.melee==='broadsword'?'silver_longsword':'silver_'+h.eq.melee;
 if(!ITEMS[k])continue;assert.ok(a.shops.armory.includes(k));G.gold-=item(k).price;h.inv.push(k);equip(h,h.inv.length-1)
 }}
 if(id==='ravenmoor')for(let h of party()){
 let k=item(h.eq.melee).base+'_1';if(!ITEMS[k]||item(k).price>G.gold)continue;
 G.gold-=item(k).price;h.inv.push(k);equip(h,h.inv.length-1)
 }
 for(let q of a.quests){
 for(let h of party())if(h.dead&&!h.lost&&G.gold>=400){G.gold-=400;treat(h,'raisedead',10)}
 readyRoster(a.lvl);
 let map=a.maps.find(k=>vals(MAPS[k].ev||{}).some(e=>e.quest===q)),m=MAPS[map],l=keys(m.ev).find(l=>m.ev[l].quest===q),e=m.ev[l],spot=siteXY(m,'<');
 enter(map,spot.x,spot.y);
 if(e.t==='enc'){
 if(q==='rav_witch'){let borin=party().find(h=>h.cls==='C');borin.prep={silence:1};fill(borin)}
 let prior=copy(G);let success=false;
 for(let seed=1;seed<=12;seed++){
 Math.random=seeded(seed);
 try{await autobattle(e,eventKey(l));success=true;break}catch(err){if(!topPanel())throw err;discard();resume(prior)}
 }assert.ok(success,q)
 }else{collect(e,eventKey(l));ok()}
 goHub();hall();ok();discard();assert.equal(G.quests[q],'done');readyRoster(a.lvl);
 }
 assert.ok(G.won,id);console.log(a.code+' main deeds, hall and completion passed')
}
Math.random=dice;
let saved=exportSave();assert.ok(checkFile(JSON.stringify(saved)).ok);let result=await importText(JSON.stringify(saved),{slot:'2'});assert.ok(result.ok);let state=copy(G);resume(getSlot('2'));assert.equal(canonical(state),canonical(G));
let orig=copy(G);let badHero=copy(f);badHero.heroes[0].inv.push('unknown');assert.ok(!(await importText(JSON.stringify(badHero))).ok);assert.equal(canonical(orig),canonical(G));
console.log('Exchange save and refused import isolation passed');

titleScreen();
let pack=exportCampaign('emberwild-saga');
let added=await importText(JSON.stringify(pack),{conflict:'copy'});assert.ok(added.ok);let id=added.ids[0];assert.ok(id);assert.equal(printOf(exportCampaign(id)),printOf(pack));
newCompany(id+'/thornwick');G.party=G.roster.map(h=>h.id);beginPlay();ok();hall();ok();
assert.ok(G.quests[id+'/thorn_kobolds']);assert.ok(!G.quests.thorn_kobolds);
let custom=exportSave();assert.equal(custom.campaigns.length,1);
titleScreen();delete CAMPAIGNS[id];assert.ok((await importText(JSON.stringify(custom))).ok);assert.equal(G.module,id+'/thornwick');
newCompany('adv3_1');G.party=G.roster.map(h=>h.id);beginPlay();ok();
party()[3].dead=true;party()[3].hp=-10;party()[1].inv.push('wand_fire#3');let heroText=JSON.stringify(exportHeroes());
titleScreen();let imported=await importText(heroText);assert.ok(imported.ok,imported.errors.join('\n'));
assert.equal(canonical(exportHeroes().heroes),canonical(JSON.parse(heroText).heroes));
assert.ok(exportHeroes().heroes[3].dead);assert.ok(exportHeroes().heroes[1].inv.includes('wand_fire#3'));
console.log('Copied saga, embedded save and level-nine heroes passed');


pendingHeroes=null;
let bad=read('aldric');bad.heroes[0].race='dwarf';bad.heroes[0].cls='M';assert.equal(Exchange.inspect(JSON.stringify(bad)).ok,false);
let repaired=read('aldric');Object.assign(repaired.heroes[0],{xp:9e6,maxhp:99});repaired.heroes[0].eq.melee='twohander';
let checked=checkFile(JSON.stringify(repaired));assert.equal(checked.notes.length,3);assert.ok(checked.file.heroes[0].inv.includes('shield'));
let beforePacks=canonical(Exchange.campaigns()),realSet=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};
assert.equal((await importText(input,{conflict:'copy'})).ok,false);assert.equal(canonical(Exchange.campaigns()),beforePacks);localStorage.setItem=realSet;
console.log('Invalid class, repair notes and quota failure isolation passed');
newCompany('thornwick');G.party=G.roster.map(h=>h.id);beginPlay();ok();
let a=party()[0],b=party()[1],r=party()[2];
assert.deepEqual(saves(a),[14,16,15,17,17]);assert.equal(stats(a).attacks,1.5);
a.hp=0;a.stable=true;b.layUsed=true;r.prep={curelight:1,bless:2};r.mem={...r.prep};
enter('thorn_cellar',2,2,1);Math.random=()=>.42;
restDialog(false);clickNode(topPanel().node,'rest-until');ok();assert.equal(G.time,480+1440);assert.equal(a.hp,12);assert.equal(b.layUsed,false);assert.equal(r.mem.curelight,1);
let extra=party()[5];extra.inv.push('wand_fire#5');spend(extra,extra.inv.length-1);pile(true).push(extra.inv.pop());storeSlot('3');resume(getSlot('3'));assert.equal(pile()[0],'wand_fire#4');
G.roster[0].inv.push('cellarKey');lock(13,11);topPanel().foot.children[0].click();assert.equal(cell(13,11),'D');enter('thorn_cellar',13,11,1);assert.ok(Exchange.inspect(JSON.stringify(exportSave())).ok);
console.log('Pinned field recovery, combat stats, partial charges and modified door save passed');

View3D.render=realRender;
for(let k of ['thorn_cellar','crypt2','cold_barrow','rav_keep','adv5_10_d5']){
 let p=siteXY(MAPS[k],'<');enter(k,p.x,p.y,1,false);
 View3D.render(X.prep,camera(),sprites(),true)
}
Over.build=realBuild;Over.draw=realDraw;Over.render=realRenderRegion;
enter('thorn_wild',15,2,0,false);
survey();topPanel().cancel();
console.log('Local, tactical and regional drawing code ran with simulated canvas');
