
const families={},bloodless={immune:words('sleep charm hold poison cold death')};
function beast(id,name,hd,shape,tag,tall,traits={},opt={}){
 let n=Math.max(1,Math.floor(hd)),m=Object.keys(MONSTERS).length,r=seeded(m*841+39),colors=['#9d6b43','#7c8063','#71555b','#506957','#827576','#b8814d','#615752','#8d4637','#657485'];
 let t=tag.split(' '),size=tall<4?'S':tall<7?'M':tall<13?'L':tall<21?'H':'G';
 MONSTERS[id]={name,hd,hp:hd<1?'1d4':n+'d8'+(hd%1?'+'+Math.round(hd%1*10):''),ac:Math.max(-10,9-Math.round(hd*.8+r()*3)),mv:traits.still?0:traits.slow?6:shape==='quadruped'?15:9+3*Math.floor(r()*2),thac0:hd<1?20:Math.max(1,20-n),
 atk:[n<3?'1d'+(3+n):Math.ceil(n/4)+'d'+(5+m%4)],size,ml:traits.undead?20:clamp(7+n+Math.floor(r()*4),4,19),
 xp:hd<1?7:Math.round((15*n*n+keys(traits).length*n*15)/5)*5,gold:shape==='humanoid'?n+'d6':0,tags:t,traits,
 lore:name+' tracks are recognized by '+pick(['the smell of iron','the frost left on grass','three marks in the clay','a scattering of pale scales','the silence of nearby birds','the scent of wet leather'],r)+'. '+(traits.need?'Ordinary weapons fail against it.':traits.undead?'It has no memory of the sun.':'It haunts the '+t[0]+' trails.'),
 fig:{like:id,shape,tall,colors:{main:traits.undead?'#b2aa95':pick(colors,r),second:pick(colors,r)},gear:shape==='humanoid'?[pick(words('axe spear sword mace club bow'),r)]:[],hover:traits.fly?1.8:0},...opt}
}
const venom={poison:{k:'hurt',dmg:'1d6',mod:0}},casterList=(lvl,list,type='M')=>({cast:{lvl,type,list}}),
 breath=(type,dmg,shape='cone')=>({breath:{type,dmg,shape,len:7,save:3,uses:2,name:type+' breath'}}),
 shot=(name,dmg)=>({ranged:{name,dmg,range:[3,6,9],rof:1}}),lead=(hp,lore)=>({leader:true,ml:18,hp,lore});
for(let [id,name,hd,tall,shape,tag,tr,opt] of [
 ['rat','Giant Rat',.5,1.3,'quadruped','vermin animal',{}, {atk:['1d3'],ml:5}],['centipede','Giant Centipede',.5,.8,'centipede','vermin',venom,{atk:['1d2']}],
 ['kobold','Kobold',.5,3.2],['guard','Pan Guard',1,3.5,null,'kobold'],['beetle','Fire Beetle',1.2,1.6,'insect','vermin',{immune:['fire']}],
 ['skarrik','Skarrik',2,3.9,null,'kobold',{},lead(14,'He marched an army through a drain and forged a crown from a brewer’s kettle.')],
 ['goblin','Goblin',1,3.9],['hobgoblin','Hobgoblin',1.1,6,null,'goblin'],['redfang','Redfang',3,5,null,'goblin',{},lead(20,'The red on his teeth is lacquer.')],
 ['wolf','Grey Wolf',2,3.3,'quadruped','animal'],['bandit','Brigand',1,5.8,null,'human',{},shot('Short Bow','1d6')],
 ['spider','Giant Spider',2,3,'spider','vermin',{...venom,web:true}],['ogre','Ogre',4.1,9.8,null,'giant',{slow:true},{atk:['1d10+2']}],
 ['skeleton','Skeleton',1,5.8,null,'undead',{...bloodless,undead:1,half:'blunt'}],['zombie','Zombie',2,6,null,'undead',{...bloodless,undead:2,slow:true}],
 ['ghoul','Ghoul',2,5.5,null,'undead',{...bloodless,undead:3,paralyze:'1d3'}],['cultist','Ash Cultist',1,5.9,null,'human evil'],
 ['malvek','Malvek the Ashen',4,6.3,null,'human evil',{}, {...lead(25,'His ashes have been buried three times.'),...casterList(5,{magicmissile:2,mirror:1,spook:1})}],
 ['gnoll','Gnoll',2,7.1],['packlord','Bloodmane Packlord',4,8,null,'gnoll',{},lead(30,'The red mane marks a hundred raids.')],
 ['orc','Orc',1,6],['bugbear','Bugbear',3.1,7.4,null,'goblin',{ambush:1}],['bat','Cave Bat',1,1.3,'bird','animal',{fly:true}],
 ['rust','Rust Monster',5,4,'insect','animal',{rust:true}],['gorrak','Gorrak Skullsplitter',5,7,null,'orc',{},lead(40,'A miner’s pick has become his scepter.')],
 ['wight','Wight',4,6,null,'undead',{...bloodless,undead:5,need:'silver',drain:1}],['shadow','Shadow',3,6,null,'undead',{...bloodless,undead:4,need:'silver',weaken:1}],
 ['ironking','The Iron King',7,7.8,null,'undead',{...bloodless,need:'silver',drain:1,undead:8},{...lead(55,'He takes his tithe in living years.'),ac:3}],
 ['worg','Worg',4,4.3,'quadruped','animal evil'],['troll','Troll',6,9,null,'giant troll',{regen:3,vulnerable:['fire']},{atk:['1d4','1d4','1d8']}],
 ['gnashrot','Gnashrot',8,10,null,'troll giant',{regen:4,vulnerable:['fire']},lead(64,'A troll who learned to love the cold.')],
 ['hellhound','Hell Hound',5,4,'quadruped','demon',{...breath('fire','3d6'),immune:['fire']}],
 ['gargoyle','Gargoyle',4,6.4,null,'evil',{fly:true,need:1},{atk:['1d4','1d4','1d6']}],
 ['witch','Raven Witch',5,6.1,null,'human evil',{},casterList(5,{magicmissile:2,blindness:1,stinking:1})],
 ['grull','Grull',10,14,null,'giant',{slow:true},{...lead(80,'He was a mason before the queen took the north.'),...shot('Boulder','2d8'),ac:4,atk:['2d8+3']}],
 ['vharra','Vharra the Witch-Queen',10,6.6,null,'human evil',{magicResist:20},{...lead(80,'She reads the future in strands of hair.'),...casterList(10,{mirror:1,fireball:1,lightning:1,magicmissile:4,fear:1})}],
 ['adder','Marsh Adder',2,2,'serpent','animal',venom],['bear','Black Bear',4,5,'quadruped','animal',{hug:'1d6'}],['boar','Wild Boar',3,3,'quadruped','animal',{charge:true}],['brigand','Road Captain',3,6,null,'human',{},shot('Crossbow','1d8')]
])beast(id,name,hd,shape||'humanoid',tag||id,tall,tr,opt);
MONSTERS.guard.fig.gear=['spear','shield'];MONSTERS.skarrik.fig.gear=['crown','sword'];MONSTERS.grull.fig.gear=['club'];MONSTERS.witch.fig.gear=['hat','staff'];
const catalog={
 vermin:'Rat King|Sewer Scorpion|Giant Wasp|Carrion Beetle|Widow Spider|Blade Mantis|Spitting Tick|Amber Brood|Royal Centipede|Iron Locust|Grave Worm',
 fungus:'Puffcap|Violet Mold|Shrieker|Sporeling|Purple Fungus|Ochre Jelly|Mold Walker|Lichen Colossus|Red Myconid|Veiled Amanita',
 beasts:'Jackal|Lynx|Mountain Lion|Brown Bear|Marsh Crocodile|Winter Elk|Saber Cat|Great Ape|Cave Bear|Thunder Lizard|Behemoth|Storm Roc',
 bandits:'Cutpurse|Raider|Footpad|Smuggler|Archer|Deserter|Free Lance|Red Reaver|Assassin|Black Knight',
 goblinoid:'Goblin Scout|Orc Bowyer|Kobold Slinger|Hill Orc|Hobgoblin Chief|Orc Shaman|Bugbear Stalker|Ogre Mage|Goblin Warlock|Black Orc',
 swamp:'Bog Leech|Lizard Man|Bullywug|Bog Hag|Water Weird|Giant Frog|Shambling Mound|Fen Hydra|Catoblepas|Green Hag|Mire Drake',
 lycanthrope:'Werefox|Wererat|Werewolf|Wereboar|Werebadger|Weretiger|Werebear|Moon Stag|Silver Jackal|Night Howler',
 undead:'Crawling Hand|Bone Archer|Grave Ghast|Wraith|Mummy|Spectre|Vampire|Banshee|Death Knight|Lich|Revenant|Bone Dragon|Demi-Lich',
 menagerie:'Mimic|Blink Dog|Displacer Beast|Hook Horror|Griffin|Cockatrice|Basilisk|Chimera|Manticore|Medusa|Gorgon|Orb of Eyes',
 wizard:'Apprentice|Illusionist|Enchanter|Invoker|Sorcerer|Transmuter|Necromancer|Diviner|Spellblade|Archmage|Void Sage',
 frozen:'Snow Fox|Frost Imp|Ice Toad|Winter Wolf|Ice Troll|Rime Hag|Yeti|Frost Salamander|Glacier Serpent|Ice Titan',
 giants:'Hill Brute|Ogrillon|Ettin|Stone Giant|Hill Giant|Fire Giant|Frost Giant|Cloud Giant|Storm Giant|Fomorian|Cyclops|Titan',
 demons:'Quasit|Dretch|Rutterkin|Shadow Demon|Vrock|Hezrou|Glabrezu|Nalfeshnee|Marilith|Balor|Abyssal Prince|Death Slaad',
 dragon:'Pseudodragon|Fire Drake|Wyvern|Brass Dragon|Black Dragon|Copper Dragon|Green Dragon|Blue Dragon|White Dragon|Red Dragon|Gold Dragon|Shadow Dragon|Ancient Wyrm',
 elemental:'Cinder Mephit|Gargantuan Ooze|Water Elemental|Air Elemental|Xorn|Fire Elemental|Earth Elemental|Djinn|Efreet|Dao|Marid',
 underdark:'Dark Creeper|Drow Scout|Cave Fisher|Dark Stalker|Umber Hulk|Drider|Mind Flayer|Roper|Aboleth|Purple Worm|Eye Tyrant',
 devils:'Imp|Lemure|Nupperibo|Spinagon|Barbazu|Erinyes|Abishai|Bone Devil|Horned Devil|Ice Devil|Pit Fiend|Archdevil'
};
for(let [family,list] of entries(catalog)){
 families[family]=[];
 list.split('|').forEach((name,i)=>{
 let id='b_'+name.replace(/\W/g,''),f=family,l=i+1,hd=Math.max(.5,Math.round((has('demons devils giants dragon underdark elemental',f)?3:0)+i*(has('bandits fungus goblinoid',f)?.65:1.3))||.5);
 let shape=({vermin:['quadruped','insect','spider','insect','insect','spider','insect','insect','worm','centipede','insect','worm'][i],fungus:i===5?'blob':'plant',beasts:i===12?'bird':'quadruped',dragon:'dragon',elemental:'elemental',menagerie:words('cube quadruped quadruped insect bird bird serpent hydra quadruped humanoid quadruped orb')[i],swamp:words('worm serpent humanoid humanoid humanoid elemental quadruped plant hydra quadruped humanoid dragon')[i]})[f]||'humanoid';
 if(/Worm|Serpent/.test(name))shape='worm';if(/Tyrant/.test(name))shape='orb';if(/Dragon/.test(name))shape='dragon';
 let elem=['fire','cold','lightning','acid'][i%4],tr={},opt={},tag=f;
 if(f==='giants'){tag+=' giant';Object.assign(opt,shot('Boulder',Math.ceil(hd/4)+'d6'));tr.slow=true}
 if(f==='undead'){tr={...bloodless,undead:clamp(l,1,13)};if(i>3)tr.need=i>8?1:'silver';if(i===4||i===7)tr.drain=1;if(i===0)tr.grab='1d2'}
 if(f==='lycanthrope'){tr.need='silver';tr.regen=1}
 if(f==='goblinoid')tag+=i%2?' orc':' goblin';
 if(f==='vermin'||f==='swamp'){if(i%2)Object.assign(tr,venom);if(i===5)tr.web=true}
 if(f==='fungus'){tr.stench=true;if(i%3===1)tr.still=true;else tr.paralyze='1d2'}
 if(f==='beasts'){tr.charge=true;if(i%2)tr.hug='1d4'}
 if(f==='wizard'||/Lich|Shaman|Mage|Flayer|Warlock/.test(name))Object.assign(opt,casterList(l*1.4|0,{magicmissile:2,[['sleep','spook','mirror','acidarrow','lightning','fireball','slow','fear','icestorm','chain','finger'][Math.min(i,10)]]:2}));
 if(f==='bandits'||f==='goblinoid'||/Archer|Scout/.test(name))if(i%2)Object.assign(opt,shot('Bow',l>6?'1d8+1':'1d6'));else tr.ambush=1;
 if(has('elemental frozen demons devils',f)){tr.immune=[f==='frozen'?'cold':elem];tr.magicResist=5+2*i;if(i>5)tr.need=1;if(f==='frozen')tr.vulnerable=['fire'];if(i%4===2)tr.aura='1d4'}
 if(shape==='dragon'){Object.assign(tr,breath(elem,Math.ceil(hd*.65)+'d6',i%2?'line':'cone'),{immune:[elem],fly:true,fear:i>6})}
 if(/Basilisk|Medusa|Tyrant|Orb/.test(name))tr.gaze={k:i%2?'petrify':'fear',save:2,mod:0};
 if(/Blink/.test(name))tr.blink=true;if(/Cockatrice/.test(name))tr.petrify=true;
 if(shape==='hydra'||/Troll|Worm/.test(name))tr.regen=3;
 if(shape==='quadruped'||shape==='dragon')opt.atk=['1d4','1d4',Math.ceil(hd/5)+'d6'];
 let tall=(shape==='humanoid'?f==='giants'?8+i*.92:5.2+i*.15:shape==='dragon'?5+i*.95:Math.min(13,1+l*.62));
 beast(id,name,hd,shape,tag,tall,tr,opt);families[f].push(id)
 })
}
