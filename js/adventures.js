
for(let t=0;t<=5;t++){
 let arms=CORE.filter(id=>'wras'.includes(item(id).t)&&(!t?item(id).price<=200:true)),salves=CORE.filter(id=>item(id).t==='p');
 if(t)for(let [id,a] of entries(ITEMS)){
 if(a.weight>=4&&a.tier<t&&id!=='rod_life'&&a.t!=='k'){
 if('pxd'.includes(a.t))salves.push(id);else if(a.tier>=t-2)arms.push(id)
 }}
 if(t)for(let [i,s] of entries(SPELLS))if(s.lvl<=2*t-1&&s.lvl>2*t-5&&!has('raisedead resurrection',i))salves.push('scroll:'+i);
 SHOPS[t]={armory:arms,apothecary:salves,store:[...arms,...salves].filter(i=>item(i).price<=100)}
}
saga.modules.coldharrow.shops=saga.modules.ravenmoor.shops=SHOPS[2];
function kit(h,l,custom){
 let t=thresholds.filter(n=>l>=n).length;if(!t)return 0;
 let n=Math.max(1,t-1),ids={F:'longsword chain shield',P:'broadsword chain shield',C:'mace chain shield sling',R:'longsword studded longbow',T:'shortsword leather sling',M:'staff dart'}[h.cls];
 for(let id of words(ids)){
 if(id==='longsword'&&h.cls==='F')id=h.spec;
 if(t===1&&ITEMS['silver_'+id])id='silver_'+id;
 else if((t>1||!has('shield chain studded leather',id))&&ITEMS[id+'_'+n])id+='_'+n;
 if(fits(h,item(id))){h.inv.push(id);equip(h,h.inv.length-1)}
 }
 h.inv.push(t>1?'p_extraheal':'p_heal','p_antivenom');
 if(t>=2)for(let i of ['ring_protect_'+n,...(h.cls==='M'?['bracers_'+t]:[])]){h.inv.push(i);equip(h,h.inv.length-1)}
 if(t>=3)h.inv.push(h.cls==='M'?'wand_fire':'p_haste','p_extraheal');
 if(t>=4)h.inv.push('staff_heal','p_stoneskin');
 return custom?kitGold[t-1]:0
}
function floorPlan(r,rs){
 const g=grids(25,19),rooms=arr(12,i=>{let w=3+Math.floor(r()*3),h=3+Math.floor(r()*3),x=i%4*6+1+Math.floor(r()*(6-w)),y=Math.floor(i/4)*6+1+Math.floor(r()*(6-h));
 for(let j=y;j<y+h;j++)for(let k=x;k<x+w;k++)g[j][k]='.';
 return {x,y,w,h,height:19+Math.floor(r()*12),cx:i%4*6+3,cy:Math.floor(i/4)*6+3}});
 let tree=new Set(),visited=new Set(),key=(a,b)=>sq(Math.min(a,b),Math.max(a,b));
 function dig(a,b){
 let p=rooms[a],q=rooms[b],x=p.cx,y=p.cy,dx=Math.sign(q.cx-x),dy=Math.sign(q.cy-y);
 for(let n=1;n<6;n++){x+=dx;y+=dy;if(g[y][x]==='#')g[y][x]=n===3?'D':'.'}
 }
 function carve(i){visited.add(i);let ns=[i-4,i+4,i+1,i-1].filter(j=>rooms[j]&&Math.abs(rooms[i].cx-rooms[j].cx)<=6);
 while(ns.length){let j=ns.splice(Math.floor(r()*ns.length),1)[0];if(!visited.has(j)){dig(i,j);tree.add(key(i,j));carve(j)}}}
 carve(0);let extras=[];
 for(let i=0;i<12;i++)for(let j of [i+4,i+1])if(rooms[j]&&Math.abs(rooms[i].cx-rooms[j].cx)<=6&&!tree.has(key(i,j)))extras.push([i,j]);
 extras.forEach(([i,j],k)=>{if(k===0||r()<.31){dig(i,j);if(k===0||rs()<.32)g[(rooms[i].cy+rooms[j].cy)/2][(rooms[i].cx+rooms[j].cx)/2]='S'}});
 let q=[[3,3,0]],ds={};while(q.length){let [x,y,d]=q.shift();if(own(ds,sq(x,y))||g[y][x]==='#')continue;ds[sq(x,y)]=d;for(let [a,b] of cardinal)q.push([x+a,y+b,d+1])}
 rooms.forEach(p=>p.dist=ds[sq(p.cx,p.cy)]);rooms.sort((a,b)=>a.dist-b.dist);
 return {rooms,g}
}
const themes=[
 'vermin fungus beasts bandits goblinoid swamp lycanthrope undead goblinoid undead',
 'vermin beasts menagerie wizard lycanthrope swamp frozen giants demons dragon',
 'beasts swamp elemental menagerie underdark devils giants undead dragon demons',
 'beasts elemental menagerie frozen wizard underdark demons giants devils dragon',
 'giants underdark dragon wizard demons devils undead giants dragon undead'];
function generate(p,t,i){
 let id='adv'+t+'_'+i,code='T'+t+'-'+String(i).padStart(2,'0'),f=words(themes[t-1])[i-1],seed=7919*t+104729*i+31*f.length,r=seeded(seed),rs=seeded(seed+32452843),
 l=t*4-3,size=i<=4?0:i<=7?1:i<=9?2:3,n=[1,2,3,5][size],hub=id+'_home',wild=id+'_wild',base=id+'_d',
 place=words('Crow Eld Black Hearth Pine Ash Rook Willow North Grey')[i-1]+words('stead ford haven wick cross')[t-1],
 villain=i===1&&t===1?'Othys':t===5&&i===10?'Zuloon':words('Or Vaeg Mir Shar Vel Arg Il Maer Thyr Zan')[i-1]+words('ros dar ion ax eth')[t-1],
 title=t===1&&i===1?'Othys the Many-Legged':i===10&&t===5?'The Crypt of Zuloon':pick(['The Hollow of ','The Siege of ','The Covenant of ','The Tomb of ','The Fall of ','The Labyrinth of '],r)+villain,
 small=t===1&&!size,town=home(place,small?19:23,small?15:17,base+1,wild,small?'inn store temple hall training':undefined,seed),
 maps={[hub]:town},qs={},side={},famil=families[f],threat=k=>{let m=MONSTERS[k];return m.hd*(1+.12*(m.atk.length-1)+(m.cast?.lvl||0)*.036+(m.traits.need?.2:0)+(m.traits.drain?.35:0))},
 pool=famil.filter(k=>!MONSTERS[k].traits.still&&threat(k)<=l*1.5+2);if(!pool.length)pool=[famil[0]];
 let budget=l<=8?2.4*l:19.2+1.7*(l-8),group=mult=>{
 let k=pick(pool.slice(-6),r),a=[[k,clamp(Math.floor(budget*mult/threat(k)),1,5)]];
 if(mult>=1&&r()<.5){let u=pick(pool,r);if(k!==u)a.push([u,1])}return a};
 town.stairs['>']=[base+1,3,3,1];let cellar=pick(words('Cisterns Catacombs Vaults Galleries Warrens'),r)+' of '+place,prev,wall=({undead:'crypt',frozen:'barrow',dragon:'cave',giants:'keep',vermin:'brick',devils:'pit'})[f]||pick(words('mine cave stone sanctum'),r);
 for(let j=1;j<=n;j++){
 let {rooms,g}=floorPlan(r,rs),boss=rooms.at(-1),ev={},traps={},stairs={'<':prev||[hub,town.start.x,2,2]},floor=cellar+' · '+j,
 put=(room,e,offset=0)=>{let letter=String.fromCharCode(97+keys(ev).length),x=room.cx,y=room.cy;if(offset){x=room.x===x?x+1:x-1;y=room.y===y?y+1:y-1}g[y][x]=letter;ev[letter]=e};
 g[3][3]='<';if(j<n){stairs['>']=[base+(j+1),3,3,1];let x=boss.x===boss.cx?boss.cx+1:boss.cx-1;g[boss.cy][x]='>';prev=[base+j,x,boss.cy,3]}
 let qid=id+'_q'+j,leader=id+'_lord'+j,k=famil.filter(a=>threat(a)<=budget*.75+j).at(-1)||famil[0],m=copy(MONSTERS[k]),name=j===n?villain:pick(words('Kos Val Zin Mor Erek'),r)+words('a en ak us')[j-1]+' of '+place;
 if(n!==5||j>1){
 Object.assign(m,{hp:roll(m.hp,()=>.9999),name,ml:Math.max(m.ml,16),xp:m.xp*2,leader:true,lore:'Once a '+m.name.toLowerCase()+' of the wilds, '+name+' holds the '+['ivory','iron','sable','ashen','obsidian'][j-1]+' seal of '+place+'.'});MONSTERS[leader]=m;
 qs[qid]=commission('The '+words('First Second Third Fourth Last')[j-1]+' Seal','Defeat '+name+' in '+floor+'.','Each dusk we lose another sentry. '+name+' keeps them below, on floor '+j+'.','Your news will reach every hearth in '+place+'.',l*180*j,l*l*440*j);
 let z=Treasure.roll(r,l+j-1,'hoard');put(boss,fight(name+' stands before a fractured seal.',[[leader,1],...group(.31)],qid,z.gold,z.items))
 }
 for(let a=2;a<=10;a+=2){
 let mons=group(.8+r()*.4);put(rooms[a],fight(['','A torn banner stirs.','Tracks end at the dais.','A bell rings in the dark.','A broken lantern smolders.','An iron chain slips free.'][a/2]+' '+MONSTERS[mons[0][0]].name+' approaches.',mons))
 }
 for(let a=1;a<10;a+=2){
 let z=Treasure.roll(r,l+j-1,a===9?'cache':'chest'),sid;
 if(a===7&&(j===1||j===4)){
 sid=id+'_side'+j;let it=id+'_token'+j,label=pick(words('Brooch Chalice Diadem Seal Reliquary Horn'),r)+' of '+(j===1?place:villain);
 questItem(it,label);z.items.push(it);side[sid]=commission('The Missing '+label,'Return the '+label+' from '+floor+'.','Our founders left that heirloom in a cedar chest.','A piece of our past has come home.',l*90,l*l*200,it)
 }
 put(rooms[a],chest(pick(['A cedar chest bound in green copper.','A cache under the paving.','A leather trunk, scored with claws.'],r),z.gold,z.items,rs()<.32?pick(TRAPS,rs):undefined,sid))
 }
 let cand=[];g.forEach((row,y)=>row.forEach((v,x)=>{if(v==='.'&&dist({x,y},{x:3,y:3})>3)cand.push({x,y})}));
 for(let k=0;k<2+(j%2)&&cand.length;k++){let p=pick(cand,rs);traps[sq(p.x,p.y)]=pick(TRAPS,rs);cand=cand.filter(a=>dist(a,p)>4)}
 maps[base+j]={name:floor,grid:joinGrid(g),rooms,stairs,wall,floor:'flag',arena:wall,ev,traps,lvl:l+j-1,wander:{p:.014,table:[{w:3,mons:group(.38)},{w:2,mons:group(.54)}]}};
 }
 let sites=[[place,'village',{home:true}],['Stone of '+villain,'menhir',{holy:true,xp:l*40}],['The Green Hermitage','hut',{heal:true}]];
 if(size)sites.push([place+' Ferry','village',{hamlet:true,bed:true,shop:true}]);
 for(let k=0;k<Math.min(size+2,4);k++){let z=Treasure.roll(r,l,'cache'),a=group(.8);sites.push([words('West Old Broken Night')[k]+' '+MONSTERS[a[0][0]].name+' Den','cave',{fight:fight('Something watches from the entrance.',a,null,z.gold,z.items)}])}
 sites.push(['King’s Road','road',{road:true}]);
 let reg=regionMap(place+' March',28+4*size,20+2*size,seed+15485863,sites,pick(pool,r)+'*2',pick(pool,r));
 maps[wild]=reg;linkRegion(town,reg);
 let giver=pick(words('Mayor Marshal Reeve Elder Warden'),r)+' '+pick(words('Gwen Clovis Mirra Iain Tam Ossian'),r);
 addModule(p,id,code,title,l,l+size+1,size+1,words('Small Medium Large Huge')[size],['One hour','Two hours','Three to four hours','Six hours or more'][size],Math.round(4*l**1.5)*10,maps,qs,side,namesOf(place,giver,'The '+pick(words('Copper Gilded White Silver'),r)+' Hart',place+' Forge','Captain '+pick(words('Ivor Moira Esme'),r),'Guild Hall'),
 ['Hunters saw a '+MONSTERS[pool.at(-1)].name+' near the stair.',pool.some(k=>MONSTERS[k].traits.need)?'Bring enchanted steel.':'A cache lies behind the old walls.','Find the Stone of '+villain+' to the '+(siteXY(reg,'A').x>town.start.x?'southeast.':'southwest.')],
 [MONSTERS[pool.at(-1)].name+' tracks lead from '+place+' to the lost halls of '+villain+'.','The lamps of '+place+' burn through the morning. '+giver+' has called for volunteers to enter the '+cellar+'.','Ask at the Guild Hall. The north stair leads to '+cellar+'.',villain+' has fallen. The night watch lights the beacon above '+place+' for the last time.','Silence returns to '+place+'.'],i<10?'adv'+t+'_'+(i+1):t<5?'adv'+(t+1)+'_1':null);
 p.modules[id].shops=SHOPS[t]
}
for(let t=1;t<=5;t++){let p=pack('band-'+t,'Levels '+(4*t-3)+'–'+4*t);built.push(p);for(let i=1;i<=10;i++)generate(p,t,i)}
// The shared catalogue travels with each built-in book, including shop and device definitions.
for(let p of built){
 let ids=new Set();function scan(x){if(x&&typeof x==='object')vals(x).forEach(scan);else if(typeof x==='string')ids.add(x.split('#')[0])}
 scan([p.modules,p.maps,p.quests]);for(let i of ids){
 if(!CORE.includes(i)&&own(ITEMS,i))p.defs.items[i]=ITEMS[i];
 if(own(MONSTERS,i))p.defs.monsters[i]=MONSTERS[i]
 }}

