const XP = {"F": [0, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 750000, 1000000, 1250000, 1500000, 1750000, 2000000, 2250000, 2500000, 2750000, 3000000], "P": [0, 2250, 4500, 9000, 18000, 36000, 75000, 150000, 300000, 600000, 900000, 1200000, 1500000, 1800000, 2100000, 2400000, 2700000, 3000000, 3300000, 3600000], "M": [0, 2500, 5000, 10000, 20000, 40000, 60000, 90000, 135000, 250000, 375000, 750000, 1125000, 1500000, 1875000, 2250000, 2625000, 3000000, 3375000, 3750000], "C": [0, 1500, 3000, 6000, 13000, 27500, 55000, 110000, 225000, 450000, 675000, 900000, 1125000, 1350000, 1575000, 1800000, 2025000, 2250000, 2475000, 2700000], "T": [0, 1250, 2500, 5000, 10000, 20000, 40000, 70000, 110000, 160000, 220000, 440000, 660000, 880000, 1100000, 1320000, 1540000, 1760000, 1980000, 2200000]};
XP.R=XP.P;
const CAP = {"M": ["1", "2", "21", "32", "421", "422", "4321", "4332", "43321", "44322", "44433", "444441", "555442", "5554421", "5555521", "55555321", "55555332", "555553321", "555553331", "555554332"], "C": ["1", "2", "21", "32", "331", "332", "3321", "3332", "44321", "44332", "544321", "655322", "666422", "6665321", "6666421", "7776431", "7777532", "8888642", "9988642", "9998752"], "P": ["1", "2", "21", "22", "221", "321", "3211", "3321", "3331", "3331", "3332", "3333"]};
const SAVE = {"F": [[16, 18, 17, 20, 19], [14, 16, 15, 17, 17], [13, 15, 14, 16, 16], [11, 13, 12, 13, 14], [10, 12, 11, 12, 13], [8, 10, 9, 9, 11], [7, 9, 8, 8, 10], [5, 7, 6, 5, 8], [4, 6, 5, 4, 7], [3, 5, 4, 4, 6]], "C": [[10, 14, 13, 16, 15], [9, 13, 12, 15, 14], [7, 11, 10, 13, 12], [6, 10, 9, 12, 11], [5, 9, 8, 11, 10], [4, 8, 7, 10, 9], [2, 6, 5, 8, 7]], "T": [[13, 14, 12, 16, 15], [12, 12, 11, 15, 13], [11, 10, 10, 14, 11], [10, 8, 9, 13, 9], [9, 6, 8, 12, 7]], "M": [[14, 11, 13, 15, 12], [13, 9, 11, 13, 10], [11, 7, 9, 11, 8], [10, 5, 7, 9, 6]]};

"use strict";
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),
 keys=Object.keys,vals=Object.values,entries=Object.entries,own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k),
 copy=x=>JSON.parse(JSON.stringify(x)), words=x=>x.split(' '), has=(w,k)=>words(w).includes(k),
 sum=x=>x.reduce((a,b)=>a+b,0),mod=x=>x>0?'+'+x:String(x),sq=(x,y)=>x+','+y,
 idgen=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12),
 dirs=[[0,-1],[1,0],[0,1],[-1,0],[1,1],[-1,1],[-1,-1],[1,-1]],cardinal=dirs.slice(0,4),
 dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),adj=(a,b)=>dist(a,b)<1.5;
function seeded(n){return ()=>{let t=n+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function roll(s,r=Math.random){
 if(!isNaN(+s))return +s;
 const m=/^(\d+)d(\d+)([+-]\d+)?$/.exec(s);
 if(!m)return 0;
 let n=+(m[3]||0);for(let i=0;i<+m[1];i++)n+=1+Math.floor(r()*+m[2]);return n;
}
const d=n=>1+Math.floor(Math.random()*n),pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)],
 weighted=(a,r=Math.random)=>{let n=r()*sum(a.map(v=>v.w));return a.find(v=>(n-=v.w)<0)||a[0]},
 TRAPS=words('pit spear dart blade stones rune gas'),ABIL=words('str dex con int wis cha'),ALIGNS=words('LG NG CG LN TN CN LE NE CE'),
 FOES=words('goblin orc kobold undead giant troll'),PAL=words('curelight bless protevil magicstone slowpoison resist aid prayer removepara vestment cureblind cureserious neutralize freeaction protevil10'),
 SLOTS=words('melee missile armor shield ring1 ring2 cloak boots gloves belt neck charm'),
 RACES={
 human:['Human','FPRMCT',12,{},[3,3,3,3,3,3],[18,18,18,18,18,18],['Corrin','Mira']],
 dwarf:['Dwarf','FCT',10,{con:1,cha:-1},[8,3,11,3,3,3],[18,17,18,18,18,17],['Thora','Burgan']],
 elf:['Elf','FRMCT',12,{dex:1,con:-1},[3,6,7,8,3,8],[18,18,18,18,18,18],['Feyrin','Alara']],
 gnome:['Gnome','FCT',10,{int:1,wis:-1},[6,3,8,6,3,3],[18,18,18,18,18,18],['Nib','Merrin']],
 halfelf:['Half-elf','FRMCT',12,{},[3,6,6,4,3,3],[18,18,18,18,18,18],['Lian','Rilla']],
 halfling:['Halfling','FCT',10,{dex:1,str:-1},[7,7,10,6,3,3],[18,18,18,18,17,18],['Nell','Dandel']],
 },CLASSES={
 F:['Fighter',10,{str:9},['str'],'5d4'],P:['Paladin',10,{str:12,con:9,wis:13,cha:17},['str','cha'],'5d4'],
 R:['Ranger',10,{str:13,dex:13,con:14,wis:14},['str','dex','wis'],'5d4'],M:['Mage',4,{int:9},['int'],'1d4+1'],
 C:['Cleric',8,{wis:9},['wis'],'3d6'],T:['Thief',6,{dex:9},['dex'],'2d6']};
const aligns=c=>c==='P'?['LG']:c==='R'?ALIGNS.slice(0,3):c==='T'?ALIGNS.slice(1):ALIGNS,
 warrior=h=>'FPR'.includes(h.cls), shortRace=h=>has('dwarf gnome halfling',h.race),
 able=h=>h&&!h.dead&&h.hp>0,conBonus=h=>clamp(h.con<7?h.con-7:h.con-14<0?0:h.con-14,-3,warrior(h)?5:2),
 turnLevel=h=>h.cls==='C'?h.lvl:h.cls==='P'?Math.max(0,h.lvl-2):0,
 caster=h=>h.cls==='P'?clamp(h.lvl-8,1,9):h.lvl,
 ready=h=>h.lvl<20&&h.xp>=XP[h.cls][h.lvl], capXP=h=>(XP[h.cls][h.lvl+1]||Number.MAX_SAFE_INTEGER)-1;
function award(h,n){if(!h.dead)h.xp=Math.min(capXP(h),h.xp+n+(CLASSES[h.cls][3].every(k=>h[k]>=16)?Math.floor(n/10):0))}
function saves(h,mental=false){
 const c=h.cls&&'MTC'.includes(h.cls)?h.cls:'F',l=h.lvl??h.hd,
 i=c==='F'?Math.ceil(Math.floor(l)/2):Math.floor((l-1)/({M:5,C:3,T:4}[c])),
 gear=h.cls?wear(h):{},bonus=(gear.save||0)+(h.cls==='P'?2:0);
 return SAVE[c][clamp(i,0,SAVE[c].length-1)].map((n,j)=>n-bonus-(shortRace(h)&&([1,4].includes(j)||!j&&h.race!=='gnome')?Math.floor(h.con/3.5):0)-(mental?mentalAdj(h.wis||10):0))
}
function mentalAdj(n){return n>14?n-14:n<8?n-8:0}
function strMods(n,x){
 if(n<8)return [n<6?-2:-1,n<6?-2:-1,Math.max(1,n-3)];
 if(n<16)return [0,0,n<10?4:n<13?5:6];
 if(n<18)return [n-16,1,n-9];
 if(n===18)return x===100?[3,6,16]:x>90?[2,5,13]:x>75?[2,4,12]:x>50?[2,3,11]:x?[1,3,10]:[1,2,9];
 return [Math.min(7,Math.floor((n-19)/2)+3),n-12,Math.min(19,n-3)]
}
function skills(h){
 const r={elf:[-5,0,5,10,5],dwarf:[10,15,0,0,0],gnome:[5,10,5,5,10],halfling:[5,5,10,15,5],halfelf:[0,0,0,5,0]}[h.race],b=wear(h).skill;
 return Object.fromEntries(['ol','ft','ms','hs','hn'].map((k,i)=>[k,clamp([35,30,35,30,20][i]+(h.lvl-1)*5+(r?.[i]||0)+clamp(h.dex-14,-4,5)*4+(b?.[k]||0),5,95)]))
}
function slotFor(t){return ({w:'melee',r:'missile',s:'shield',a:'armor',g:'ring1'})[t.t]||t.slot}
function fits(h,t){
 if(!t||t.only&&!t.only.includes(h.cls)||t.large&&shortRace(h))return false;
 if(t.spell)return permits(h,t.spell);
 if(t.t==='a'||t.t==='s')return h.cls!=='M'&&(h.cls!=='T'||!!t.light);
 if('wr'.includes(t.t))return h.cls==='M'?has('staff dagger dart sling',t.base):h.cls==='C'?!!(t.blunt||ITEMS[t.base]?.blunt):h.cls!=='T'||has('sling dagger shortsword longsword dart shortbow club handxbow throwdagger',t.base);
 return true;
}
function equip(h,i,slot){
 let id=h.inv[i],t=item(id);if(!fits(h,t)||!slotFor(t))return false;
 let s=slot||(t.t==='g'&&h.eq.ring1?'ring2':slotFor(t));
 if((s==='shield'&&['melee','missile'].some(k=>item(h.eq[k])?.two)))return false;
 h.inv.splice(i,1);if(h.eq[s])h.inv.push(h.eq[s]);h.eq[s]=id;
 if(t.two&&h.eq.shield){h.inv.push(h.eq.shield);delete h.eq.shield}return true;
}
const fist={name:'Fist',dmg:'1d2',dmgL:'1d2',speed:2,blunt:true};
function stats(h){
 const g=wear(h),w=item(h.eq.melee)||fist,b=item(h.eq.missile),a=item(h.eq.armor),s=item(h.eq.shield),
 str=Math.max(h.str,g.str?.[0]||0,h.fx?.strength?18:0),strx=g.str?.[0]===str?g.str[1]||0:h.fx?.strength?76:h.strx,
 [sh,sd,force]=strMods(str,strx),dex=Math.max(h.dex,g.dex||0),def=dex>=15?Math.min(4,dex-14):Math.min(0,dex-7),
 aim=dex>=16?Math.min(4,dex-15):Math.min(0,dex-7),n=h.lvl-1,
 ac=Math.min(a?a.ac-(a.bonus||0):10,g.baseAc??10,h.fx?.armor?6:10)-(g.ac||0)-(s?1+(s.bonus||0):0)-def,
 spec=h.cls==='F'&&!!h.spec&&h.spec===w.base,off=h.cls==='R'&&(!a||a.light)&&!s&&!w.two&&w!==fist;
 return {g,w,b,a,s,str,strx,dex,def,aim,sh,sd,force,ac,spec,off,mv:Math.max(2,RACES[h.race][2]-(a?.mv||0)),
 thac0:20-(warrior(h)?n:h.cls==='C'?2*Math.floor(n/3):Math.floor(n/(h.cls==='M'?3:2))),
 hit:sh+(w.bonus||0)+Number(spec)+(g.hit||0)+(h.race==='elf'&&/sword/.test(w.base)?1:0),
 ranged:aim+(b?.bonus||0)+(g.hit||0)+(h.race==='elf'&&/^(long|short)bow/.test(b?.base)||h.race==='halfling'&&(b?.thrown||b?.base==='sling')?1:0),
 damage:sd+(w.bonus||0)+(spec?2:0)+(g.dmg||0),
 attacks:1+(warrior(h)?h.lvl>=13?1:h.lvl>=7?.5:0:0)+(spec?.5:0)}
}
function permits(h,id){return SPELLS[id]&&(h.cls===SPELLS[id].cls||h.cls==='P'&&PAL.includes(id))}
function slots(h){
 let a=[...(CAP[h.cls]?.[h.lvl-(h.cls==='P'?9:1)]||'')].map(Number);
 if(h.cls==='C')[0,0,1,1,2,3].forEach((v,i)=>{if(h.wis>=13+i&&a[v])a[v]++});
 if(h.cls==='M')for(let n of new Set(wear(h).doubleSlots||[]))if(a[n-1])a[n-1]*=2;
 return a;
}
function known(h,n){return (h.cls==='M'?h.book:keys(SPELLS)).filter(i=>permits(h,i)&&SPELLS[i].lvl===n)}
function fill(h,refresh=true,auto=true){
 let cap=slots(h),p={};
 cap.forEach((c,i)=>{
 let spells=known(h,i+1);for(let id of spells)if(h.prep[id]>0&&c){p[id]=Math.min(c,h.prep[id]);c-=p[id]}
 for(let k=0;auto&&c&&spells.length;k++,c--){let id=spells[k%Math.min(3,spells.length)];p[id]=(p[id]||0)+1}
 });h.prep=p;if(refresh)h.mem={...p}
}
function learnable(h){return keys(SPELLS).filter(i=>SPELLS[i].cls==='M'&&SPELLS[i].lvl<=slots(h).length&&!h.book.includes(i))}
function level(h,choose=false){
 if(h.lvl>=20)return;
 let c=h.cls;h.lvl++;h.xp=Math.max(h.xp,XP[c][h.lvl-1]);
 let gain=h.lvl<=('TM'.includes(c)?10:9)?Math.max(1,d(CLASSES[c][1])+conBonus(h)):warrior(h)?3:c==='M'?1:2;
 h.maxhp+=gain;if(able(h))h.hp+=gain;
 if(!choose&&c==='M'){let learn=learnable(h).sort((a,b)=>SPELLS[b].lvl-SPELLS[a].lvl);if(learn.length)h.book.push(learn[0])}
 fill(h,false)
}
function drain(h){
 if(h.lvl<=1){h.dead=true;h.hp=-10;return}
 h.lvl--;h.xp=XP[h.cls][h.lvl-1];h.maxhp=Math.max(1,h.maxhp-Math.max(1,d(CLASSES[h.cls][1])+conBonus(h)));h.hp=Math.min(h.hp,h.maxhp);
 fill(h,false,false);for(let i in h.mem)if(SPELLS[i].lvl>slots(h).length)delete h.mem[i];
}
function pc(name,race,cls,align,color,scores){
 const r=RACES[race],c=CLASSES[cls],h={name,race,cls,align,color,uid:idgen(),id:idgen(),xp:0,lvl:1,eq:{},inv:[],fx:{},layUsed:false,poison:null,dead:false,book:cls==='M'?words('magicmissile sleep armor burninghands shield'):[],prep:{},mem:{}};
 for(let n=0;n<1200;n++){
 let ok=true;ABIL.forEach((k,i)=>{let dice=arr(4,()=>d(6)),v=sum(dice)-Math.min(...dice);
 h[k]=scores?scores[i]:n===1199?Math.max(c[2][k]||12,13):v+(r[3][k]||0);
 if(v<r[4][i]||v>r[5][i]||h[k]<(c[2][k]||3))ok=false});
 if(scores||ok)break;
 }
 h.strx=h.str===18&&warrior(h)?d(100):0;h.maxhp=h.hp=Math.max(1,c[1]+conBonus(h));if(cls==='F')h.spec='longsword';if(cls==='R')h.foe='goblin';fill(h);return h
}
function heal(h,n){if(h.dead)return 0;let old=h.hp;h.hp=Math.min(h.maxhp,h.hp+n);if(h.hp>0)delete h.stable;return h.hp-old}
function hurt(h,n){h.hp=Math.max(-10,h.hp-n);if(n>0)delete h.stable;if(h.hp===-10)h.dead=true;if(h.fx.armor&&(h.fx.armor-=n)<=0)delete h.fx.armor}
const CURES=words('curelight cureserious curecritical heal'),FIELD=[...CURES,...words('neutralize slowpoison armor strength cureblind raisedead resurrection')],FIELDONLY=words('raisedead resurrection knock');
function treatment(h,id){
 if(!h)return false;
 if(id==='resurrection'||id==='raisedead')return !!h.dead&&(!h.lost||id==='resurrection');
 if(h.dead)return false;
 return CURES.includes(id)?h.hp<h.maxhp||id==='heal'&&!!(h.poison||h.fx.blind):id==='slowpoison'||id==='neutralize'?!!h.poison:id==='cureblind'?!!h.fx.blind:has('armor strength',id)
}
function treat(h,id,lvl){
 if(CURES.includes(id)){if(id==='heal'){h.poison=null;delete h.fx.blind}let n=heal(h,id==='heal'?Math.max(0,h.maxhp-h.hp-d(4)):roll(({curelight:'1d8',cureserious:'2d8+1',curecritical:'3d8+3'})[id]));return h.name+' recovers '+n+' HP.'}
 if(id==='neutralize')h.poison=null;
 if(id==='slowpoison'&&h.poison)h.poison.due+=lvl*60;
 if(id==='cureblind')delete h.fx.blind;
 if(id==='armor')h.fx.armor=8+lvl;
 if(id==='strength')h.fx.strength=G.time+lvl*60;
 if(id==='raisedead'||id==='resurrection'){
 if(id==='raisedead'){if(d(100)>Math.min(99,40+4*h.con)){h.lost=true;return h.name+' is lost. Only Resurrection can recall this spirit.'}h.con=Math.max(3,h.con-1)}
 h.dead=h.lost=false;h.hp=id==='raisedead'?1:h.maxhp;h.poison=null;
 }
 return SPELLS[id].name+' · '+h.name
}
function prayerFail(h){return h.cls==='C'&&h.wis<13&&d(100)<=5*(13-h.wis)}
function castField(h,id,t){
 if(!able(h)||!permits(h,id)||!(h.mem[id]>0)||!FIELD.includes(id)||!treatment(t,id))return '';
 h.mem[id]--;return prayerFail(h)?'Prayer failed · '+h.name:treat(t,id,caster(h))
}

