
function wear(h){
 let g={},rings={};for(let id of vals(h.eq||{})){let a=item(id);if(!a?.fx)continue;
 for(let [k,v] of entries(a.fx)){
 if(k==='skill')g.skill={...g.skill,...v};else if(k==='doubleSlots')g[k]=(g[k]||[]).concat(v);
 else if(k==='str'){if(!g.str||v[0]>=g.str[0])g.str=v}
 else if(k==='baseAc')g[k]=Math.min(g[k]??10,v);
 else if(a.t==='g'&&has('ac save',k))rings[k]=Math.max(rings[k]||0,v);
 else if(typeof v==='number')g[k]=(g[k]||0)+v;else g[k]=v
 }}for(let [k,v] of entries(rings))g[k]=(g[k]||0)+v;return g
}
const Treasure=(()=>{
 const pools=arr(8,()=>[]),weights=[20,15,5,5,15,15,11,14];
 function add(id,v,tier,cat,weight=6){ITEMS[id]={price:250*tier*tier,...v,tier,weight};pools[cat].push({id,tier,weight})}
 for(let n=1;n<=5;n++){
 for(let k of words('longsword shortsword dagger mace staff longbow sling broadsword warhammer battleaxe twohander spear dart handaxe flail shortbow leather studded chain plate shield')){
 let a=item(k);add(k+'_'+n,{...a,price:400*n*n+a.price,bonus:n,name:a.name+' +'+n},n,'as'.includes(a.t)?5:k.includes('sword')?6:7)
 }
 add('ring_protect_'+n,{t:'g',name:'Ring of Protection +'+n,fx:{ac:n,save:n}},n,2);
 add('bracers_'+n,{t:'m',name:'Bracers of Defense AC '+(9-n),slot:'gloves',fx:{baseAc:9-n}},n,4);
 add('cloak_'+n,{t:'m',name:'Cloak of Guarding +'+n,slot:'cloak',fx:{ac:n,save:n}},n,4);
 add('giant_'+n,{t:'m',name:'Girdle of '+words('Hill Stone Fire Cloud Storm')[n-1]+' Giants',slot:'belt',fx:{str:[18+n]}},n,4,3);
 add('wizardry_'+n,{t:'g',name:'Ring of Wizardry '+n,fx:{doubleSlots:[n]},only:'M'},n,2,2)
 }
 for(let [n,k] of words('strength haste heroism invisible fireproof stoneskin').entries())add('p_'+k,{t:'p',name:'Elixir of '+k,price:125+50*n,use:{k:'buff',fx:k}},1+Math.floor(n/2),0);
 for(let [i,k] of ABIL.entries())add('book_'+k,{t:'k',name:'Manual of '+k.toUpperCase(),stat:k},3+i%3,4,1);
 for(let [i,k] of words('undead goblin dragon demon giant troll devil animal vermin orc').entries()){
 add('ward_'+k,{t:'x',name:'Scroll of Warding · '+k,ward:k},1+i%3,1);
 add('hunter_'+k,{...item(['longsword','mace','spear'][i%3]),price:2500,name:'Bane of the '+k,vs:{[k]:4},slay:{[k]:2},bonus:1},2+i%3,7,3)
 }
 for(let [i,[id,name,slot,fx]] of [
 ['speed','Seven-league Boots','boots',{haste:true}],['freedom','Ring of Free Action','ring',{freeAction:true}],['regen','Ring of Regeneration','ring',{regen:1}],['unseen','Cloak of Invisibility','cloak',{invisible:true}],['glory','Gauntlets of Skill','gloves',{hit:2,dmg:2}],['purity','Pearl of Purity','charm',{noPoison:true}],['dawnstar','Dawnstar','neck',{noDrain:true}],['valor','Medal of Valor','charm',{noFear:true}],['veil','Veil of Glass','cloak',{noGaze:true}],['tide','Tide Boots','boots',{noParalysis:true}],['ember','Ring of Coals','ring',{fireproof:true}],['rime','White Fox Cloak','cloak',{coldproof:true}],['storm','Storm Pendant','neck',{stormproof:true}],['cat','Cat’s Paw','gloves',{dex:18}],['thief','Gloves of the Guild','gloves',{skill:{ol:20,ft:20,ms:10,hs:10,hn:10}}],['fate','Mirror of Fate','charm',{mirror:3}],['resistance','Ring of Defiance','ring',{magicResist:30}],['arrows','Arrow Guard','cloak',{missileAc:4}]
 ].entries())add(id,{t:slot==='ring'?'g':'m',slot:slot==='ring'?undefined:slot,name,fx},2+i%4,slot==='ring'?2:4);
 for(let [i,[id,name,spells,lvl,camp]] of [
 ['wand_fire','Wand of Fire','fireball burninghands',6],['wand_frost','Wand of Frost','conecold icestorm',9],['wand_wonder','Wand of Wonder','fireball magicmissile acidarrow',9],['staff_heal','Staff of Healing','curelight cureserious',6,true],['rod_life','Rod of Resurrection','resurrection',15,true],['wand_light','Wand of Lightning','lightning',8],['wand_missile','Wand of Missiles','magicmissile',3],['staff_holy','Hierophant’s Crook','heal neutralize',13,true],['rod_terror','Rod of Terror','fear',8],['wand_sleep','Wand of Sleep','sleep',3],['wand_web','Wand of Binding','web holdmonster',10],['wand_death','Wand of Death','finger',14],['wand_sun','Sun Scepter','flamestrike',10],['wand_thunder','Thunderstone','chain',14]
 ].entries())add(id,{t:'d',name,charges:8+i,use:{k:'cast',spells:words(spells),lvl,camp,random:i===2}},Math.ceil(lvl/3),3,i===4?1:5);
 [['kingsblade','Iron King’s Blade','longsword',{extra:['1d6','cold']}],['vorpal','Severance','twohander',{special:'vorpal'}],['fount','Blood Fountain','dagger',{special:'leech'}],['disrupt','Mace of Disruption','mace',{special:'disrupt'}],['brand','Emberbrand','broadsword',{extra:['2d4','fire']}]].forEach(([id,name,k,fx],i)=>add(id,{...item(k),name,price:4000,bonus:i?3:2,...fx},i?4:2,6,2));
 for(let [i,k] of words('ruby emerald diamond sapphire opal garnet topaz pearl amethyst tourmaline onyx jade agate').entries())if(keys(ITEMS).length<260)ITEMS[k]={name:k[0].toUpperCase()+k.slice(1),t:'v',price:100+50*i};
 for(let id of keys(SPELLS))pools[1].push({id:'scroll:'+id,tier:Math.ceil(SPELLS[id].lvl/2),weight:5});
 for(let id of ['p_heal','p_extraheal','p_antivenom'])pools[0].push({id,tier:1,weight:9});
 return {roll(r,l,kind){
 let boss=kind==='hoard'||kind==='boss',cache=boss||['hidden','guarded','cache'].includes(kind),tier=clamp(Math.ceil(l/4)+(boss?1:0),1,5),
 gold=Math.round(5*l**1.45*(.6+.8*r())*(boss?6:cache?2:1))*5,items=boss?['p_extraheal',pick(keys(ITEMS).filter(k=>item(k).t==='v'),r)]:[];
 for(let n=boss?2+Math.floor(r()*3):cache||r()<.4?1:0;n--;){
 let cat=weighted(weights.map((w,i)=>({w,i})),r).i,available=pools[cat].filter(a=>a.tier<=tier);if(!available.length)available=pools[0].filter(a=>a.tier===1);
 items.push(weighted(available.map(a=>({...a,w:a.weight*2**a.tier})),r).id)
 }return {gold,items}
 }}
})();

