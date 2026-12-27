
function installCampaign(file,builtIn=false){
 let p=copy(file),id=p.id,pre=builtIn?'':id+'/',key=k=>k?pre+k:k,mon=p.defs?.monsters||{},items=p.defs?.items||{};
 function it(s){if(!s||s.startsWith('scroll:')||CORE.includes(s.split('#')[0]))return s;return key(s)}
 function event(e){
 if(!e)return;if(e.quest)e.quest=key(e.quest);if(e.items)e.items=e.items.map(it);for(let a of e.mons||[])a[0]=key(a[0])
 }
 if(p.modules[p.order.at(-1)].next&&!p.order.includes(p.modules[p.order.at(-1)].next))p.modules[p.order.at(-1)].next=null;
 const print=printOf(p),source=copy(p);
 for(let [k,v] of entries(mon))MONSTERS[key(k)]=v;
 for(let [k,v] of entries(items))if(!CORE.includes(k))ITEMS[key(k)]=v;
 for(let [k,m] of entries(p.maps)){
 MAPS[key(k)]=m;
 for(let a of [...vals(m.stairs||{}),m.exit])if(a)a[0]=key(a[0]);
 if(m.keyItem)m.keyItem=it(m.keyItem);
 vals(m.ev||{}).forEach(event);m.wander?.table.forEach(event);
 for(let s of vals(m.sites||{})){
 event(s.fight);event(s.cache);if(s.enter)s.enter[0]=key(s.enter[0]);if(s.needQuest)s.needQuest=key(s.needQuest);if(list(s.reveal))s.reveal[0]=key(s.reveal[0]);if(list(s.shop))s.shop=s.shop.map(it)
 }vals(m.enc||{}).forEach(t=>t.forEach(event))
 }
 for(let [k,q] of entries(p.quests)){QUESTS[key(k)]=q;if(q.needItem)q.needItem=it(q.needItem);if(q.reveal)q.reveal[0]=key(q.reveal[0])}
 for(let [k,a] of entries(p.modules)){
 a.hub=key(a.hub);a.maps=a.maps.map(key);a.next=key(a.next);a.final=key(a.final);a.quests=a.quests.map(key);a.side=a.side.map(key);
 for(let s of keys(a.shops||{}))a.shops[s]=a.shops[s].map(it);
 MODULES[key(k)]={...a,pack:id}
 }
 CAMPAIGNS[id]={id,title:p.title,author:p.author,order:p.order.map(key),source,print,builtIn};
}
function installAll(){
 for(let p of built)installCampaign(p,true);
 for(let t=1;t<5;t++)MODULES['adv'+t+'_10'].next='adv'+(t+1)+'_1';
 try{for(let key of keys(localStorage))if(key.startsWith(packKey(''))){
 let id=key.slice(packKey('').length),v=checkFile(readKey(key));
 if(v.ok&&v.kind==='campaign'&&v.file.id===id&&!CAMPAIGNS[id])installCampaign(v.file);
 else failedPacks[id]=v.errors.join('\n')||'Invalid stored campaign'
 }}catch{}
}
function heroFiles(heroes){
 let defs={items:{}},names=new Map();
 function rename(id){
 let [k,n]=id.split('#');if(CORE.includes(k)||k.startsWith('scroll:'))return id;
 if(!names.has(k)){
 let raw=k.split('/').at(-1),s=raw,j=2;
 while(own(defs.items,s))s=raw.slice(0,36)+'_'+j++;
 names.set(k,s);defs.items[s]=ITEMS[k]
 }
 return names.get(k)+(n?'#'+n:'')
 }
 return copy({...envelope('heroes'),heroes:heroes.map(h=>{
 let a={};for(let k of words('uid name race cls align color str strx dex con int wis cha spec foe lvl xp maxhp book prep look'))if(h[k]!==undefined)a[k]=h[k];
 if(h.dead)a.dead=true;a.eq={};for(let [slot,id] of entries(h.eq))if(id)a.eq[slot]=rename(id);
 a.inv=h.inv.filter(id=>item(id)?.t!=='q').map(rename);return a
 }),defs})
}
function bringHeroes(p,g,choice='skip'){
 let ids=[];for(let a of copy(p.heroes)){
 let old=g.roster.findIndex(h=>h.uid===a.uid),how=typeof choice==='object'?choice[a.uid]:choice;
 if(old>=0){if(how==='skip'||!how)continue;if(how==='copy'){a.uid=idgen();old=-1}}
 function resolve(s){
 let [k,n]=s.split('#'),v=p.defs?.items?.[k];if(!v||CORE.includes(k))return s;
 if(own(ITEMS,k)&&canonical(v)===canonical(ITEMS[k]))return s;
 let name='x'+fingerprint(v)+'/'+k;g.defs.items[name]=ITEMS[name]=v;
 return name+(n?'#'+n:'')
 }
 for(let k of keys(a.eq))a.eq[k]=resolve(a.eq[k]);a.inv=a.inv.map(resolve);
 Object.assign(a,{id:old>=0?g.roster[old].id:idgen(),hp:a.dead?-10:a.maxhp,mem:{...a.prep},dead:!!a.dead,fx:{},poison:null,layUsed:false});
 while(a.lvl<(MODULES[g.module]?.lvl||1)&&!a.dead){level(a);fill(a)}
 ids.push(a.id);if(old>=0){a.inv.push(...g.roster[old].inv.filter(i=>item(i)?.t==='q'));g.roster[old]=a}else g.roster.push(a)
 }return ids
}
function exportHeroes(ids){let g=G||pendingHeroes;if(!g)return null;return heroFiles((ids||g.party).map(id=>g.roster.find(h=>h.id===id)).filter(Boolean))}
function exportCampaign(id){return CAMPAIGNS[id]?copy(CAMPAIGNS[id].source):null}
function exportSave(slot){
 let g=slot?getSlot(slot):G;if(!g||!slot&&Combat.active)return null;
 let needs=entries(g.packs).map(([id,print])=>({id,print,title:CAMPAIGNS[id]?.title||id}));
 return copy({...envelope('save'),game:g,defs:g.defs,needs,campaigns:needs.filter(n=>!CAMPAIGNS[n.id]?.builtIn).map(n=>exportCampaign(n.id)).filter(Boolean)})
}
async function importText(text,options={}){
 let {ok,file:p,kind,errors,notes}=checkFile(text),ids=[],how=options.conflict||'skip';
 const result=()=>({ok:errors.length===0,kind,errors,notes,ids}),reject=s=>{errors.push(s);return result()};
 if(!ok)return result();
 if(Combat.active)return reject('Finish the battle first.');
 if(kind==='campaign'){
 let old=CAMPAIGNS[p.id];
 if(old&&how!=='copy'){
 if(old.print===printOf(p)){notes.push('Already installed.');return result()}
 if(how!=='replace'||old.builtIn||G?.packs[p.id])return reject('Campaign ID in use. Keep both with a copy.')
 }
 if(old&&how==='copy'){let k=2,b=p.id.slice(0,36);while(CAMPAIGNS[b+'-'+k])k++;p.id=b+'-'+k}
 if(!safeSet(packKey(p.id),JSON.stringify(p)))return reject('Library storage unavailable or full.');
 installCampaign(p);delete failedPacks[p.id];ids=[p.id];
 }else if(kind==='heroes'){
 if(G&&screenId==='game'&&(!X.m.safe||!panels.some(o=>o.panel==='inn')))return reject('Visit a safe town inn to bring in heroes.');
 let g=G||(pendingHeroes??={roster:[],party:[],defs:{items:{}}});
 ids=bringHeroes(p,g,how);if(!G)g.party=g.roster.slice(0,6).map(h=>h.id)
 }else{
 if(options.slot&&!['1','2','3'].includes(String(options.slot)))return reject('Choose manual slot 1, 2 or 3.');
 let changes=p.campaigns.filter(c=>!CAMPAIGNS[c.id]).map(c=>[packKey(c.id),JSON.stringify(c)]);
 if(options.slot)changes.push([saveKey(options.slot),JSON.stringify(p.game)]);
 let undo=[];for(let [k,v] of changes){
 let before=readKey(k);if(!safeSet(k,v)){for(let [key,data] of undo)if(data==null)localStorage.removeItem(key);else safeSet(key,data);return reject('Storage unavailable or full.')}undo.push([k,before])
 }
 for(let c of p.campaigns)if(!CAMPAIGNS[c.id])installCampaign(c);
 if(!options.slot)resume(p.game);ids=[String(options.slot||'current')]
 }
 if(kind!=='save'||options.slot)refreshScreen();return result()
}
const Exchange={formatVersion:1,state:()=>G?copy(G):null,inspect:text=>{let {ok,kind,errors,notes,summary}=checkFile(text);return {ok,kind,errors,notes,summary}},
 importText,exportHeroes,exportCampaign,exportSave,campaigns:()=>vals(CAMPAIGNS).filter(v=>!v.removed).map(({id,title,builtIn,print})=>({id,title,builtIn,print}))};


const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(',')+']':v&&typeof v==='object'?'{'+keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}':JSON.stringify(v);
function fingerprint(v){let h=0x811c9dc5,s=canonical(v);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return(h>>>0).toString(16).padStart(8,'0')}
const printOf=({order,modules,maps,quests,defs})=>fingerprint({order,modules,maps,quests,defs}),
 list=Array.isArray,obj=o=>!!o&&typeof o==='object'&&!list(o),str=v=>typeof v==='string',num=Number.isInteger,
 die=v=>num(v)||str(v)&&/^[1-9]\d?d(?:100|[1-9]\d?)(?:[+-]\d+)?$/.test(v),
 safeSet=(k,s)=>{try{localStorage.setItem(k,s);return true}catch{return false}},readKey=k=>{try{return localStorage.getItem(k)}catch{return null}},
 packKey=id=>'emberfall.pack.'+id,saveKey=id=>'emberfall.save.'+id,
 canStand=(m,c)=>!!c&&(m.overland?!'^~'.includes(c):/^[.,<>Da-z]$/.test(c));
let failedPacks={},pendingHeroes=null;
function checkRoute(p,a,fail){
 let seen=new Set(),deeds=new Set(),loot=new Set(),hall=false,q=[],gates=[];
 function visit(k,x,y){if(!seen.has(k+':'+sq(x,y)))q.push([k,x,y])}
 function award(e){if(e?.quest)deeds.add(e.quest);for(let i of e?.items||[])loot.add(i)}
 let s=p.maps[a.hub].start;visit(a.hub,s.x,s.y);
 do{
 while(q.length){let [k,x,y]=q.pop(),m=p.maps[k],c=m.grid[y]?.[x],id=k+':'+sq(x,y);
 if(!c||seen.has(id))continue;seen.add(id);
 if(!m.overland&&m.locs?.[c]==='hall')hall=true;
 if(!m.overland&&c==='G')visit(...m.exit);
 if(!canStand(m,c)&&!(!m.overland&&'LS'.includes(c)))continue;
 if(m.overland){let b=m.sites[c];if(b){award(b.fight);award(b.cache);if(b.enter)gates.push(b)}}
 else{award(m.ev?.[c]);if(m.stairs?.[c])visit(...m.stairs[c])}
 for(let [i,j] of m.overland?dirs:cardinal)visit(k,x+i,y+j)
 }
 for(let [id,v] of entries(p.quests))if(v.needItem&&loot.has(v.needItem))deeds.add(id);
 for(let b of gates)if(!b.needQuest||deeds.has(b.needQuest))visit(...b.enter)
 }while(q.length);
 for(let id of a.quests)if(!hall||!deeds.has(id)||p.quests[id].needItem&&!loot.has(p.quests[id].needItem))fail('quests.'+id,'main commission cannot be completed from '+a.hub)
}
function checkFile(text){
 let errors=[],notes=[],file,kind,summary={},missing=[];
 const result=()=>({ok:!errors.length,kind,errors,notes,summary,file,missing}),fail=(k,v)=>{if(errors.length<40)errors.push(k+': '+v);return false},
 ref=(o,k,z,t)=>str(k)&&own(o,k)||fail(z,'unknown '+t+' "'+k+'"');
 function fields(o,z,s='',n='',a='',m=''){
 if(!obj(o))return fail(z,'expected a record');let ok=true;
 for(let [group,test,t] of [[s,str,'text'],[n,num,'an integer'],[a,list,'a list'],[m,obj,'an object']])if(group)for(let k of words(group))if(!test(o[k]))ok=fail(z+'.'+k,'expected '+t);
 return ok
 }
 try{
 if(!str(text)||new TextEncoder().encode(text).length>5242880){fail('file','expected JSON up to 5 MB');return result()}
 try{file=JSON.parse(text,(k,v)=>{if(['__proto__','constructor','prototype'].includes(k))throw Error('unsafe key '+k);return v})}catch(e){fail('file','Invalid JSON · '+e.message);return result()}
 let p=file;if(!obj(p)||p.format!=='emberfall-exchange'||!has('campaign heroes save',p.kind)){fail('file','Not an Emberfall exchange file');return result()}
 kind=p.kind;if(p.formatVersion!==1){fail('formatVersion',p.formatVersion>1?'Made by a newer game':'Missing or unsupported version');return result()}
 let it=p.defs?.items||{},mon=p.defs?.monsters||{};
 if(p.defs!==undefined&&(!obj(p.defs)||!obj(it)||!obj(mon)))fail('defs','expected item and monster records');
 function ids(dict,z){for(let k in dict)if(!/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(k))fail(z+'.'+k,'invalid ID')}
 if(kind!=='save'){ids(it,'defs.items');ids(mon,'defs.monsters')}
 else{
 if(!p.defs&&p.game?.defs?.items)it=p.game.defs.items;
 if(p.game?.defs?.items&&canonical(p.game.defs.items)!==canonical(it))fail('game.defs','item definitions disagree');
 for(let [k,v] of entries(it))if(!k.startsWith('x'+fingerprint(v)+'/'))fail('defs.items.'+k,'imported definition does not match its prefix');
 }
 function lookup(id,z){
 if(!str(id))return fail(z,'expected item ID');if(id.startsWith('scroll:'))return ref(SPELLS,id.slice(7),z,'spell')&&item(id);
 let [k,n,...rest]=id.split('#'),v=CORE.includes(k)?ITEMS[k]:own(it,k)?it[k]:kind==='save'?item(k):null;
 if(!v)return fail(z,'unknown item "'+id+'"');
 if(n!==undefined&&(rest.length||v.t!=='d'||!/^[1-9]\d*$/.test(n)||+n>v.charges))fail(z,'invalid charges');return v
 }
 function items(a,z){if(!list(a))fail(z,'expected an item list');else a.forEach((i,j)=>lookup(i,z+'['+j+']'))}
 for(let [k,v] of entries(it)){
 let z='defs.items.'+k;if(CORE.includes(k)||!fields(v,z,'name t','price'))continue;
 if(v.only!==undefined&&!str(v.only))fail(z+'.only','expected class letters');
 if(v.extra!==undefined&&(!list(v.extra)||!die(v.extra[0])||!str(v.extra[1])))fail(z+'.extra','expected dice and an element');
 if(v.fx!==undefined&&!obj(v.fx))fail(z+'.fx','expected an object');
 if(!has('w r a s g m p d x k v q',v.t)||v.price<0)fail(z,'unknown kind or negative price');
 if('wr'.includes(v.t)){
 if(!CORE.includes(v.base)||ITEMS[v.base].t!==v.t)fail(z+'.base','unknown weapon');
 if(!num(v.speed)||!die(v.dmg)||!die(v.dmgL)||v.t==='r'&&(!num(v.rof)||!list(v.range)||v.range.length!==3||!v.range.every(num)))fail(z,'invalid weapon speed, dice or range')
 }
 if(v.t==='a'&&!num(v.ac)||v.t==='k'&&!ABIL.includes(v.stat)||v.t==='x'&&!str(v.ward)||v.t==='m'&&!SLOTS.slice(6).includes(v.slot))fail(z,'invalid armor, book, scroll or slot');
 if('gm'.includes(v.t)&&!obj(v.fx)||v.fx?.doubleSlots&&!list(v.fx.doubleSlots)||v.fx?.str&&!list(v.fx.str))fail(z+'.fx','invalid effects');
 if('pd'.includes(v.t)){
 let u=v.use;if(!obj(u)||!has('heal cast buff antidote',u.k)||u.k==='heal'&&!die(u.dice)||u.k==='buff'&&!has('strength haste heroism invisible fireproof stoneskin',u.fx)||v.t==='d'&&!(num(v.charges)&&v.charges>0))fail(z+'.use','invalid power or charges');
 if(u?.k==='cast'){if(!list(u.spells)||!u.spells.length||!num(u.lvl))fail(z+'.use','expected spells and caster level');else u.spells.forEach(i=>ref(SPELLS,i,z+'.use.spells','spell'))}
 }}
 for(let [k,m] of entries(mon)){
 let z='defs.monsters.'+k;if(!fields(m,z,'name size','ac mv thac0 ml xp','atk','fig'))continue;
 if(!die(m.hp)||!m.atk.every(die)||!m.atk.length||m.gold!==undefined&&!die(m.gold)||typeof m.hd!=='number'||m.hd<=0||!has('S M L H G',m.size)||m.ml<2||m.ml>20)fail(z,'invalid dice, size, morale or hit dice');
 if(!has('humanoid quadruped centipede spider insect bird plant blob cube serpent worm orb hydra dragon elemental object',m.fig.shape)||!(m.fig.tall>0)||m.fig.gear&&!list(m.fig.gear)||m.tags&&!list(m.tags))fail(z+'.fig','invalid shape, gear, tags or height');
 if(m.fig.colors)for(let name of ['main','second'])if(m.fig.colors[name]&&!/^#[0-9a-f]{6}$/i.test(m.fig.colors[name]))fail(z+'.fig.colors.'+name,'expected #rrggbb');
 if(m.traits!==undefined&&!obj(m.traits))fail(z+'.traits','expected an object');
 for(let attr of ['immune','vulnerable'])if(m.traits?.[attr]&&!list(m.traits[attr]))fail(z+'.traits.'+attr,'expected a list');
 if(m.cast&&fields(m.cast,z+'.cast','type','lvl','','list'))for(let [id,n] of entries(m.cast.list))if(!ref(SPELLS,id,z+'.cast.list','spell')||!num(n))fail(z+'.cast.list.'+id,'invalid cast');
 if(m.ranged&&(!die(m.ranged.dmg)||!list(m.ranged.range)||!num(m.ranged.rof)))fail(z+'.ranged','invalid missile');
 for(let t of keys(m.traits||{}))if(!has('poison paralyze grab hug aura drain weaken regen ambush magicResist need half immune vulnerable breath gaze undead petrify rust fear stench fly web swallow charge blink invisible slow still slowTouch',t))notes.push(z+'.traits.'+t+' ignored')
 }
 if(kind==='heroes'){
 if(!list(p.heroes)||!p.heroes.length||p.heroes.length>6)fail('heroes','expected 1 to 6 heroes');
 else p.heroes.forEach((h,i)=>{
 let z='heroes['+i+']';if(!fields(h,z,'name race cls align color','lvl xp maxhp str strx dex con int wis cha','book inv','eq prep'))return;
 if(!h.uid){h.uid=idgen();notes.push(z+' assigned an identity')}
 if(!/^[a-z0-9-]{4,60}$/i.test(h.uid)||!str(h.uid)||!h.name.trim()||h.name.length>40||!/^#[a-f\d]{6}$/i.test(h.color)||h.dead!==undefined&&typeof h.dead!=='boolean')fail(z,'invalid identity, name or color');
 if(!own(RACES,h.race)||!own(CLASSES,h.cls)||!RACES[h.race][1].includes(h.cls)||!aligns(h.cls).includes(h.align)||h.lvl<1||h.lvl>20||h.maxhp<1||ABIL.some(a=>h[a]<3||h[a]>19)||h.strx<0||h.strx>100)return fail(z,'invalid race, class, alignment, level or abilities');
 if(h.cls==='F'&&(!CORE.includes(h.spec)||item(h.spec).t!=='w')||h.cls==='R'&&!FOES.includes(h.foe))fail(z,'invalid specialization or enemy');
 for(let [k,n] of [['xp',clamp(h.xp,XP[h.cls][h.lvl-1],capXP(h))],['maxhp',Math.min(h.maxhp,h.lvl*(CLASSES[h.cls][1]+5))]])if(h[k]!==n){h[k]=n;notes.push(z+'.'+k+' adjusted to '+n)}
 for(let id of h.book)if(ref(SPELLS,id,z+'.book','spell')&&(h.cls!=='M'||SPELLS[id].cls!=='M'))fail(z+'.book','not a wizard spell');
 for(let [id,n] of entries(h.prep))if(!ref(SPELLS,id,z+'.prep','spell')||!permits(h,id)||h.cls==='M'&&!h.book.includes(id)||!num(n)||n<0)fail(z+'.prep.'+id,'not a known spell or invalid count');
 h.inv=h.inv.filter((id,j)=>{if(lookup(id,z+'.inv['+j+']')?.t==='q'){notes.push(z+' left out quest item '+id);return false}return true});
 for(let [s,id] of entries(h.eq)){
 if(id==null){delete h.eq[s];continue}let a=lookup(id,z+'.eq.'+s);if(!a)continue;
 if(!fits(h,a)||slotFor(a)!==(s==='ring2'?'ring1':s)||s==='shield'&&['melee','missile'].some(k=>h.eq[k]&&lookup(h.eq[k],z)?.two)){delete h.eq[s];if(a.t!=='q')h.inv.push(id);notes.push(z+' removed '+id+' from '+s)}
 }
 for(let k of keys(h))if(!has('uid name race cls align color str strx dex con int wis cha spec foe lvl xp maxhp eq inv book prep dead look',k)){delete h[k];notes.push(z+'.'+k+' ignored')}
 });summary={heroes:p.heroes}
 }else if(kind==='campaign'){
 if(!fields(p,'campaign','id title','','order','modules quests maps'))return result();
 if(!/^[a-z0-9][a-z0-9-]{1,39}$/.test(p.id))fail('id','invalid campaign ID');
 for(let k of ['maps','modules','quests'])ids(p[k],k);
 if(p.order.length<1||p.order.length>20||new Set(p.order).size!==p.order.length||p.order.length!==keys(p.modules).length||p.order.some(k=>!own(p.modules,k)))fail('order','list each adventure once');
 const quest=(k,z)=>ref(p.quests,k,z,'commission'),map=(k,z)=>ref(p.maps,k,z,'map'),
 arrival=(a,z,exit=false)=>{
 if(!list(a)||a.length!==(exit?3:4)||!a.slice(1).every(num)||!exit&&(a[3]<0||a[3]>3))return fail(z,'invalid arrival coordinates');
 if(map(a[0],z)){let m=p.maps[a[0]];if(!canStand(m,m.grid?.[a[2]]?.[a[1]]))fail(z,'arrival is blocked at '+a.join(', '))}
 };
 function event(e,z,fight=false){
 if(!obj(e))return fail(z,'expected an event');
 if(e.quest!=null)quest(e.quest,z+'.quest');
 if(e.gold!==undefined&&(!num(e.gold)||e.gold<0))fail(z+'.gold','expected a number of coins');
 if(e.items)items(e.items,z+'.items');if(e.trap&&!TRAPS.includes(e.trap))fail(z+'.trap','unknown trap');
 if(e.mons||fight&&!e.pass){
 if(!list(e.mons)||!e.mons.length)fail(z+'.mons','missing enemies');
 else e.mons.forEach((a,i)=>{let loc=z+'.mons['+i+']';if(!list(a)||a.length!==2||!die(a[1])||num(a[1])&&(a[1]<1||a[1]>99))fail(loc,'invalid group');else ref(mon,a[0],loc,'monster')})
 }}
 for(let [id,q] of entries(p.quests)){
 let z='quests.'+id;if(!fields(q,z,'name goal offer done','gold xp'))continue;
 if(q.needItem&&lookup(q.needItem,z+'.needItem')?.t!=='q')fail(z+'.needItem','expected quest item');
 if(q.reveal&&!own(p.maps[q.reveal[0]]?.sites,q.reveal[1]))fail(z+'.reveal','unknown place')
 }
 for(let [id,m] of entries(p.maps)){
 let z='maps.'+id;if(!fields(m,z,'name','','grid'))continue;let g=m.grid,all=g.join(''),w=g[0]?.length;
 if(g.length<5||g.length>64||w<5||w>64||!g.every(t=>str(t)&&t.length===w))fail(z+'.grid','ragged grid or size outside 5–64');
 if(m.start)arrival([id,m.start.x,m.start.y,m.start.dir],z+'.start');
 function match(re,dict,k){let letters=all.match(re)||[];for(let c of new Set([...letters,...keys(dict||{})]))if(!letters.includes(c)||!own(dict,c)||letters.indexOf(c)!==letters.lastIndexOf(c))fail(z+'.'+k+'.'+c,'letter must match one square and one record')}
 function table(t,k){if(!list(t))return fail(k,'expected a table');t.forEach((e,i)=>{event(e,k+'['+i+']',true);if(!(e.w>0))fail(k+'['+i+'].w','invalid weight')})}
 if(m.overland){
 if(/[^~^.=+Tn%A-Z]/.test(all))fail(z+'.grid','unknown ground');
 match(/[A-SU-Z]/g,m.sites,'sites');
 for(let [l,s] of entries(m.sites||{})){let b=z+'.sites.'+l;if(!fields(s,b,'name icon'))continue;
 if(s.enter)arrival(s.enter,b+'.enter');if(s.needQuest)quest(s.needQuest,b+'.needQuest');
 if(s.fight)event(s.fight,b+'.fight',true);if(s.cache)event(s.cache,b+'.cache');if(list(s.shop))items(s.shop,b+'.shop')}
 for(let [c,t] of entries(m.enc||{}))table(t,z+'.enc.'+c)
 }else{
 if(/[^#HB1-9G.,TFDLS<>a-z]/.test(all))fail(z+'.grid','unknown square');
 match(/[a-z]/g,m.ev,'ev');match(/[1-9]/g,m.locs,'locs');match(/[<>]/g,m.stairs,'stairs');
 for(let [l,k] of entries(m.locs||{}))if(!has('inn temple armory store apothecary tavern hall training',k))fail(z+'.locs.'+l,'unknown service');
 if(m.exit||all.includes('G'))arrival(m.exit,z+'.exit',true);
 if(m.keyItem)lookup(m.keyItem,z+'.keyItem');
 for(let [l,a] of entries(m.stairs||{}))arrival(a,z+'.stairs.'+l);
 for(let [l,e] of entries(m.ev||{})){
 let b=z+'.ev.'+l;if(!fields(e,b,'t text'))continue;
 if(!has('enc chest text',e.t)||e.guard&&m.ev[e.guard]?.t!=='enc')fail(b,'invalid event or guard');event(e,b,e.t==='enc')}
 if(m.wander)table(m.wander.table,z+'.wander.table');
 for(let [loc,v] of entries(m.traps||{}))if(!TRAPS.includes(v))fail(z+'.traps.'+loc,'unknown trap')
 }}
 for(let [id,a] of entries(p.modules)){
 let z='modules.'+id;if(!fields(a,z,'code name size length hub final blurb intro hint victory lose','lvl diff gold','levels maps quests side rumors','names'))continue;
 fields(a.names,z+'.names','place giver trainer');
 for(let k of a.maps)for(let v of vals(p.maps[k]?.locs||{}))if(!str(a.names[v]))fail(z+'.names.'+v,'missing service name');
 if(!a.rumors.every(str))fail(z+'.rumors','expected a list of text');
 if(a.lvl<1||a.lvl>20||a.diff<1||a.diff>4||a.levels.length!==2||!a.levels.every(num)||!a.maps.includes(a.hub)||!p.maps[a.hub]?.safe||!p.maps[a.hub]?.start||a.final!==a.quests.at(-1))fail(z,'invalid level, difficulty, final commission or safe starting hub');
 if(a.next!==null)ref(p.modules,a.next,z+'.next','adventure');
 a.maps.forEach(k=>map(k,z+'.maps'));[...a.quests,...a.side].forEach(k=>quest(k,z+'.quests'));
 for(let [k,v] of entries(a.shops||{}))items(v,z+'.shops.'+k);
 if(!errors.length)checkRoute(p,a,fail)
 }
 summary={id:p.id,print:printOf(p),title:p.title,author:p.author,modules:p.order.length,maps:keys(p.maps).length,quests:keys(p.quests).length}
 }else{
 let g=p.game;if(!fields(p,'save','','','needs campaigns','game')||!fields(g,'game','map module','x y dir time march gold','roster party done','flags quests mods seen'))return result();
 let temp=Object.create(null);
 for(let c of p.campaigns){if(c?.kind!=='campaign'){fail('campaigns','expected a campaign');continue}let v=checkFile(JSON.stringify(c));if(!v.ok)fail('campaigns',v.errors.join(', '));else temp[c.id]=v}
 for(let c of p.campaigns)if(!p.needs.some(n=>n.id===c.id&&n.print===printOf(c)))fail('campaigns','unexpected embedded campaign '+c.id);
 if(new Set(p.campaigns.map(c=>c.id)).size!==p.campaigns.length)fail('campaigns','duplicate embedded campaign');
 let needs=Object.fromEntries(p.needs.map(n=>[n.id,n.print]));
 for(let [k,v] of entries(g.packs||{}))if(needs[k]!==v)fail('game.packs.'+k,'fingerprint missing from needs');
 for(let n of p.needs){if(!fields(n,'needs','id title print'))continue;let found=CAMPAIGNS[n.id]||temp[n.id]?.summary;
 if(!found||found.print!==n.print){missing.push(n.title);fail('needs',n.title+' is missing or has changed')}}
 if(!p.needs.length||!g.party.length||g.party.length>6||new Set(g.party).size!==g.party.length||new Set(g.roster.map(h=>h.id)).size!==g.roster.length||g.party.some(id=>!g.roster.some(h=>h.id===id)))fail('game.party','invalid marching order');
 for(let h of g.roster)if(!fields(h,'game.roster','name race cls id','hp maxhp lvl','inv book','mem eq prep fx')||!own(RACES,h.race)||!own(CLASSES,h.cls)||h.lvl<1||h.lvl>20)fail('game.roster','invalid hero');
 function savedItem(id,z){
 if(!str(id))return fail(z,'unknown item');
 let [base,n]=id.split('#'),[pack,short]=base.split('/'),v=temp[pack]?.file.defs?.items?.[short]||item(base)||it[base];
 if(!v||n!==undefined&&(v.t!=='d'||!/^\d+$/.test(n)||+n<1||+n>v.charges))fail(z,'unknown item or charge count "'+id+'"')
 }
 for(let [i,h] of g.roster.entries()){
 let z='game.roster['+i+']';
 if(!own(RACES,h.race)||!RACES[h.race][1].includes(h.cls)||!aligns(h.cls).includes(h.align)||!/^#[0-9a-f]{6}$/i.test(h.color)||!ABIL.every(k=>num(h[k])))fail(z,'invalid identity or scores');
 for(let k of [...(h.book||[]),...keys(h.mem||{}),...keys(h.prep||{})])ref(SPELLS,k,z,'spell');
 for(let k of [...(h.inv||[]),...vals(h.eq||{}).filter(Boolean)])savedItem(k,z)
 }
 for(let [id,piles] of entries(g.ground||{}))for(let [pos,bag] of entries(piles)){
 if(!list(bag))fail('game.ground.'+id+'.'+pos,'expected a pile');else bag.forEach(k=>savedItem(k,'game.ground.'+id+'.'+pos))
 }
 if(!g.party.some(id=>able(g.roster.find(h=>h.id===id))))fail('game.party','no conscious marcher');
 if(g.gold<0||g.dir<0||g.dir>3||g.time<0||g.march<0)fail('game','invalid funds, direction or time');
 let m=MAPS[g.map]||temp[g.map.split('/')[0]]?.file.maps[g.map.split('/')[1]];
 let origin=MODULES[g.module]?.pack||g.module.split('/')[0];
 if(!own(needs,origin))fail('needs','missing campaign for '+g.module);
 if(!canStand(m,g.mods?.[g.map]?.[sq(g.x,g.y)]||m?.grid?.[g.y]?.[g.x])||!(MODULES[g.module]||temp[g.module.split('/')[0]]?.file.modules[g.module.split('/')[1]]))fail('game.map','invalid saved position or adventure');
 if(!errors.length){
 g.packs=needs;g.defs={items:it};
 for(let k of ['bestiary','rumors','ground'])g[k]??={};g.journal??=[]
 }
 summary={leader:g.meta?.leader,where:g.meta?.where,party:g.party.length};
 }
 }catch(e){fail('file','Invalid record · '+e.message)}
 return result()
}
