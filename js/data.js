const ITEMS = {"longsword": {"name": "Long Sword", "price": 15, "t": "w", "base": "longsword", "dmg": "1d8", "dmgL": "1d12", "speed": 5},
"broadsword": {"name": "Broad Sword", "price": 10, "t": "w", "base": "broadsword", "dmg": "2d4", "dmgL": "1d6+1", "speed": 5},
"shortsword": {"name": "Short Sword", "price": 10, "t": "w", "base": "shortsword", "dmg": "1d6", "dmgL": "1d8", "speed": 3},
"bastardsword": {"name": "Bastard Sword", "price": 25, "t": "w", "base": "bastardsword", "dmg": "2d4", "dmgL": "2d8", "speed": 8, "two": true},
"twohander": {"name": "Two-Handed Sword", "price": 50, "t": "w", "base": "twohander", "dmg": "1d10", "dmgL": "3d6", "speed": 10, "two": true, "large": true},
"scimitar": {"name": "Scimitar", "price": 15, "t": "w", "base": "scimitar", "dmg": "1d8", "dmgL": "1d8", "speed": 5},
"dagger": {"name": "Dagger", "price": 2, "t": "w", "base": "dagger", "dmg": "1d4", "dmgL": "1d3", "speed": 2},
"handaxe": {"name": "Hand Axe", "price": 1, "t": "w", "base": "handaxe", "dmg": "1d6", "dmgL": "1d4", "speed": 4},
"battleaxe": {"name": "Battle Axe", "price": 5, "t": "w", "base": "battleaxe", "dmg": "1d8", "dmgL": "1d8", "speed": 7},
"mace": {"name": "Mace", "price": 8, "t": "w", "base": "mace", "dmg": "1d6+1", "dmgL": "1d6", "speed": 7, "blunt": true},
"morningstar": {"name": "Morning Star", "price": 10, "t": "w", "base": "morningstar", "dmg": "2d4", "dmgL": "1d6+1", "speed": 7, "blunt": true},
"warhammer": {"name": "War Hammer", "price": 2, "t": "w", "base": "warhammer", "dmg": "1d4+1", "dmgL": "1d4", "speed": 4, "blunt": true},
"flail": {"name": "Flail", "price": 15, "t": "w", "base": "flail", "dmg": "1d6+1", "dmgL": "2d4", "speed": 7, "blunt": true},
"spear": {"name": "Spear", "price": 1, "t": "w", "base": "spear", "dmg": "1d6", "dmgL": "1d8", "speed": 6},
"halberd": {"name": "Halberd", "price": 10, "t": "w", "base": "halberd", "dmg": "1d10", "dmgL": "2d6", "speed": 9, "two": true, "large": true},
"club": {"name": "Club", "price": 1, "t": "w", "base": "club", "dmg": "1d6", "dmgL": "1d3", "speed": 4, "blunt": true},
"staff": {"name": "Quarterstaff", "price": 1, "t": "w", "base": "staff", "dmg": "1d6", "dmgL": "1d6", "speed": 4, "two": true, "blunt": true},
"dart": {"name": "Darts", "price": 5, "t": "r", "base": "dart", "dmg": "1d3", "dmgL": "1d2", "speed": 2, "thrown": true, "rof": 3, "range": [1, 2, 4]},
"sling": {"name": "Sling", "price": 1, "t": "r", "base": "sling", "dmg": "1d4+1", "dmgL": "1d6+1", "speed": 6, "blunt": true, "rof": 1, "range": [4, 8, 16]},
"shortbow": {"name": "Short Bow", "price": 30, "t": "r", "base": "shortbow", "dmg": "1d6", "dmgL": "1d6", "speed": 7, "two": true, "rof": 2, "range": [5, 10, 15]},
"longbow": {"name": "Long Bow", "price": 75, "t": "r", "base": "longbow", "dmg": "1d8", "dmgL": "1d8", "speed": 8, "two": true, "large": true, "rof": 2, "range": [7, 14, 21]},
"lightxbow": {"name": "Light Crossbow", "price": 35, "t": "r", "base": "lightxbow", "dmg": "1d6+1", "dmgL": "1d8+1", "speed": 7, "two": true, "rof": 1, "range": [6, 12, 18]},
"heavyxbow": {"name": "Heavy Crossbow", "price": 50, "t": "r", "base": "heavyxbow", "dmg": "1d8+1", "dmgL": "1d10+1", "speed": 10, "two": true, "large": true, "rof": 1, "range": [8, 16, 24]},
"handxbow": {"name": "Hand Crossbow", "price": 300, "t": "r", "base": "handxbow", "dmg": "1d3", "dmgL": "1d2", "speed": 5, "rof": 2, "range": [2, 4, 6]},
"javelin": {"name": "Javelins", "price": 3, "t": "r", "base": "javelin", "dmg": "1d6", "dmgL": "1d6", "speed": 4, "thrown": true, "rof": 1, "range": [2, 4, 6]},
"throwaxe": {"name": "Throwing Axes", "price": 5, "t": "r", "base": "throwaxe", "dmg": "1d6", "dmgL": "1d4", "speed": 4, "thrown": true, "rof": 1, "range": [1, 2, 3]},
"throwdagger": {"name": "Throwing Knives", "price": 5, "t": "r", "base": "throwdagger", "dmg": "1d4", "dmgL": "1d3", "speed": 2, "thrown": true, "rof": 2, "range": [1, 2, 3]},
"silver_longsword": {"name": "Silvered Long Sword", "price": 90, "t": "w", "base": "longsword", "dmg": "1d8", "dmgL": "1d12", "speed": 5, "silver": true},
"silver_shortsword": {"name": "Silvered Short Sword", "price": 70, "t": "w", "base": "shortsword", "dmg": "1d6", "dmgL": "1d8", "speed": 3, "silver": true},
"silver_dagger": {"name": "Silver Dagger", "price": 25, "t": "w", "base": "dagger", "dmg": "1d4", "dmgL": "1d3", "speed": 2, "silver": true},
"silver_mace": {"name": "Silver-Headed Mace", "price": 85, "t": "w", "base": "mace", "dmg": "1d6+1", "dmgL": "1d6", "speed": 7, "blunt": true, "silver": true},
"silver_spear": {"name": "Silver-Tipped Spear", "price": 40, "t": "w", "base": "spear", "dmg": "1d6", "dmgL": "1d8", "speed": 6, "silver": true},
"silver_warhammer": {"name": "Silvered War Hammer", "price": 60, "t": "w", "base": "warhammer", "dmg": "1d4+1", "dmgL": "1d4", "speed": 4, "blunt": true, "silver": true},
"silver_dart": {"name": "Silver Darts", "price": 40, "t": "r", "base": "dart", "dmg": "1d3", "dmgL": "1d2", "speed": 2, "thrown": true, "rof": 3, "range": [1, 2, 4], "silver": true},
"silver_longbow": {"name": "Long Bow with Silver Shafts", "price": 180, "t": "r", "base": "longbow", "dmg": "1d8", "dmgL": "1d8", "speed": 8, "two": true, "large": true, "rof": 2, "range": [7, 14, 21], "silver": true},
"padded": {"t": "a", "base": "padded", "name": "Padded Armor", "price": 4, "ac": 8, "mv": 0, "light": true},
"leather": {"t": "a", "base": "leather", "name": "Leather Armor", "price": 5, "ac": 8, "mv": 0, "light": true},
"studded": {"t": "a", "base": "studded", "name": "Studded Leather", "price": 20, "ac": 7, "mv": 0, "light": true},
"ring": {"t": "a", "base": "ring", "name": "Ring Mail", "price": 100, "ac": 7, "mv": 0, "light": false},
"hide": {"t": "a", "base": "hide", "name": "Hide Armor", "price": 15, "ac": 6, "mv": 0, "light": false},
"scale": {"t": "a", "base": "scale", "name": "Scale Mail", "price": 120, "ac": 6, "mv": 0, "light": false},
"brigandine": {"t": "a", "base": "brigandine", "name": "Brigandine", "price": 110, "ac": 6, "mv": 0, "light": false},
"chain": {"t": "a", "base": "chain", "name": "Chain Mail", "price": 75, "ac": 5, "mv": 0, "light": false},
"splint": {"t": "a", "base": "splint", "name": "Splint Mail", "price": 80, "ac": 4, "mv": 2, "light": false},
"banded": {"t": "a", "base": "banded", "name": "Banded Mail", "price": 200, "ac": 4, "mv": 2, "light": false},
"bronzeplate": {"t": "a", "base": "bronzeplate", "name": "Bronze Plate Mail", "price": 400, "ac": 4, "mv": 2, "light": false},
"plate": {"t": "a", "base": "plate", "name": "Plate Mail", "price": 600, "ac": 3, "mv": 2, "light": false},
"field": {"t": "a", "base": "field", "name": "Field Plate", "price": 2000, "ac": 2, "mv": 3, "light": false},
"full": {"t": "a", "base": "full", "name": "Full Plate", "price": 5000, "ac": 1, "mv": 3, "light": false}};
const SPELLS = {"magicmissile": {"name": "Magic Missile", "lvl": 1, "cls": "M"},
"sleep": {"name": "Sleep", "lvl": 1, "cls": "M"},
"burninghands": {"name": "Burning Hands", "lvl": 1, "cls": "M"},
"armor": {"name": "Armor", "lvl": 1, "cls": "M"},
"shield": {"name": "Shield", "lvl": 1, "cls": "M"},
"colorspray": {"name": "Color Spray", "lvl": 1, "cls": "M"},
"spook": {"name": "Spook", "lvl": 1, "cls": "M"},
"stinking": {"name": "Stinking Cloud", "lvl": 2, "cls": "M"},
"mirror": {"name": "Mirror Image", "lvl": 2, "cls": "M"},
"strength": {"name": "Strength", "lvl": 2, "cls": "M"},
"knock": {"name": "Knock", "lvl": 2, "cls": "M"},
"web": {"name": "Web", "lvl": 2, "cls": "M"},
"acidarrow": {"name": "Acid Arrow", "lvl": 2, "cls": "M"},
"invisibility": {"name": "Invisibility", "lvl": 2, "cls": "M"},
"blindness": {"name": "Blindness", "lvl": 2, "cls": "M"},
"scare": {"name": "Scare", "lvl": 2, "cls": "M"},
"fireball": {"name": "Fireball", "lvl": 3, "cls": "M"},
"lightning": {"name": "Lightning Bolt", "lvl": 3, "cls": "M"},
"haste": {"name": "Haste", "lvl": 3, "cls": "M"},
"holdperson": {"name": "Hold Person", "lvl": 3, "cls": "M"},
"slow": {"name": "Slow", "lvl": 3, "cls": "M"},
"dispel": {"name": "Dispel Magic", "lvl": 3, "cls": "M"},
"vampiric": {"name": "Vampiric Touch", "lvl": 3, "cls": "M"},
"icestorm": {"name": "Ice Storm", "lvl": 4, "cls": "M"},
"stoneskin": {"name": "Stoneskin", "lvl": 4, "cls": "M"},
"fear": {"name": "Fear", "lvl": 4, "cls": "M"},
"conecold": {"name": "Cone of Cold", "lvl": 5, "cls": "M"},
"holdmonster": {"name": "Hold Monster", "lvl": 5, "cls": "M"},
"cloudkill": {"name": "Cloudkill", "lvl": 5, "cls": "M"},
"chain": {"name": "Chain Lightning", "lvl": 6, "cls": "M"},
"disintegrate": {"name": "Disintegrate", "lvl": 6, "cls": "M"},
"fleshstone": {"name": "Flesh to Stone", "lvl": 6, "cls": "M"},
"deathspell": {"name": "Death Spell", "lvl": 6, "cls": "M"},
"delayed": {"name": "Delayed Blast Fireball", "lvl": 7, "cls": "M"},
"finger": {"name": "Finger of Death", "lvl": 7, "cls": "M"},
"pwstun": {"name": "Power Word Stun", "lvl": 7, "cls": "M"},
"incendiary": {"name": "Incendiary Cloud", "lvl": 8, "cls": "M"},
"pwblind": {"name": "Power Word Blind", "lvl": 8, "cls": "M"},
"meteor": {"name": "Meteor Swarm", "lvl": 9, "cls": "M"},
"pwkill": {"name": "Power Word Kill", "lvl": 9, "cls": "M"},
"curelight": {"name": "Cure Light Wounds", "lvl": 1, "cls": "C"},
"bless": {"name": "Bless", "lvl": 1, "cls": "C"},
"protevil": {"name": "Protection From Evil", "lvl": 1, "cls": "C"},
"command": {"name": "Command", "lvl": 1, "cls": "C"},
"causelight": {"name": "Cause Light Wounds", "lvl": 1, "cls": "C"},
"magicstone": {"name": "Magical Stone", "lvl": 1, "cls": "C"},
"holdpersonc": {"name": "Hold Person", "lvl": 2, "cls": "C"},
"aid": {"name": "Aid", "lvl": 2, "cls": "C"},
"slowpoison": {"name": "Slow Poison", "lvl": 2, "cls": "C"},
"silence": {"name": "Silence 15′ Radius", "lvl": 2, "cls": "C"},
"resist": {"name": "Resist Fire/Cold", "lvl": 2, "cls": "C"},
"prayer": {"name": "Prayer", "lvl": 3, "cls": "C"},
"dispelc": {"name": "Dispel Magic", "lvl": 3, "cls": "C"},
"removepara": {"name": "Remove Paralysis", "lvl": 3, "cls": "C"},
"vestment": {"name": "Magical Vestment", "lvl": 3, "cls": "C"},
"causeblind": {"name": "Cause Blindness", "lvl": 3, "cls": "C"},
"cureblind": {"name": "Cure Blindness", "lvl": 3, "cls": "C"},
"cureserious": {"name": "Cure Serious Wounds", "lvl": 4, "cls": "C"},
"neutralize": {"name": "Neutralize Poison", "lvl": 4, "cls": "C"},
"causeserious": {"name": "Cause Serious Wounds", "lvl": 4, "cls": "C"},
"freeaction": {"name": "Free Action", "lvl": 4, "cls": "C"},
"protevil10": {"name": "Protection From Evil 10′ Radius", "lvl": 4, "cls": "C"},
"curecritical": {"name": "Cure Critical Wounds", "lvl": 5, "cls": "C"},
"flamestrike": {"name": "Flame Strike", "lvl": 5, "cls": "C"},
"causecritical": {"name": "Cause Critical Wounds", "lvl": 5, "cls": "C"},
"slayliving": {"name": "Slay Living", "lvl": 5, "cls": "C"},
"dispelevil": {"name": "Dispel Evil", "lvl": 5, "cls": "C"},
"raisedead": {"name": "Raise Dead", "lvl": 5, "cls": "C"},
"heal": {"name": "Heal", "lvl": 6, "cls": "C"},
"bladebarrier": {"name": "Blade Barrier", "lvl": 6, "cls": "C"},
"harm": {"name": "Harm", "lvl": 6, "cls": "C"},
"holyword": {"name": "Holy Word", "lvl": 7, "cls": "C"},
"destruction": {"name": "Destruction", "lvl": 7, "cls": "C"},
"resurrection": {"name": "Resurrection", "lvl": 7, "cls": "C"}};

Object.assign(ITEMS,{
 shield:{name:'Shield',price:7,t:'s'},
 p_heal:{name:'Potion of Healing',t:'p',price:50,use:{k:'heal',dice:'2d4+2'}},
 p_extraheal:{name:'Potion of Extra Healing',t:'p',price:200,use:{k:'heal',dice:'3d8+3'}},
 p_antivenom:{name:'Antivenom',t:'p',price:60,use:{k:'antidote'}}
});
const CORE=keys(ITEMS),SHOPS={},MONSTERS=Object.create(null),MAPS=Object.create(null),QUESTS=Object.create(null),MODULES=Object.create(null),CAMPAIGNS=Object.create(null);
function item(id){
 if(!id)return;
 if(id.startsWith('scroll:')){let spell=id.slice(7),s=SPELLS[spell];if(s)return {name:'Scroll of '+s.name,price:45*s.lvl,t:'x',spell,desc:s.desc};return}
 let [k,n]=id.split('#');if(!own(ITEMS,k))return;
 let t=ITEMS[k];return t.t==='d'?{...t,charges:+n||t.charges,name:t.name+' ('+(n||t.charges)+')'}:t;
}
function spend(h,i){let t=item(h.inv[i]);if(t.t==='d'&&t.charges>1)h.inv[i]=h.inv[i].split('#')[0]+'#'+(t.charges-1);else h.inv.splice(i,1)}
const pregen=[
 ['Aldric Thorne','human','F','NG','#467fc0',[17,13,16,10,11,13],'longsword chain shield','dagger'],
 ['Seraphine Vale','human','P','LG','#c99343',[16,14,14,11,14,18],'broadsword chain shield','p_heal'],
 ['Borin Stonehand','dwarf','C','LG','#b64330',[15,10,17,10,17,12],'mace sling chain shield','p_heal'],
 ['Lyra Windwhisper','halfelf','R','CG','#339368',[16,17,15,11,15,14],'longsword studded longbow','p_antivenom'],
 ['Pip Quickfinger','halfling','T','CG','#b36638',[12,18,14,14,11,12],'shortsword leather sling','dagger'],
 ['Elowen Starfall','elf','M','NG','#8867c3',[9,16,13,18,12,15],'staff dart','scroll:sleep']
];
function pregens(){return pregen.map(([n,r,c,a,t,v,e,i])=>{let h=pc(n,r,c,a,t,v);for(let k of words(e))h.eq[slotFor(item(k))]=k;h.inv=words(i);return h})}
// Spell footprints are shared by the picker, the battlefield preview and resolution.
const spellText=[
 'One dart per two levels, up to five. Each hits for 1d4+1 unless shielded.','Put 2d4 HD of creatures to sleep, weakest first.','Fan of fire, 1d3 + 2 per level.','AC 6 until 8 + level damage.','AC 4, blocks magical missiles.','Prismatic cone stuns or blinds.','Drive a creature away.',
 'Lingering nausea forces movement.','Create 1d4 + level/3 decoys.','Exceptional strength for an hour per level.','Opens one locked door.','Trap creatures in sticky strands.','2d4 acid and a pulse every round.','Conceal until striking.','Impair sight and attacks.','Scatter creatures of up to 5 HD.',
 'Up to 10d6 fire, save for half. Hits allies.','Up to 10d6 lightning to the first obstruction.','Double movement and attacks.','Paralyze a person.','Halve movement and attacks, counters Haste.','Unravel magical effects and clouds.','Drain 1d6 per two levels on touch.',
 '3d10 hail and sleet.','Negate 1d4 + level/2 attacks.','Frighten in a cone.','1d4+1 cold per level.','Paralyze any susceptible creature.','Poison fog kills weak creatures.','Lightning arcs to nearby bodies.','Turn to dust on a failed save.','Petrify on a failed save.','Slay up to 4d20 HD, 8 HD or less.','Up to 15d6 concentrated fire.','Death or 2d8+1 injury.','Stun up to 90 HP without save.','Cloud ignites each round.','Blind up to 100 HP.','Four overlapping fire impacts.','Kill up to 60 HP without save.',
 'Restore 1d8 HP.','Allies gain +1 to hit and morale.','Ward against evil blows.','Compel a halt.','Three enchanted stones, double against undead.','', // corrected by ID below
];
const prayerTexts=('Restore 1d8 HP.|Allies gain +1 to hit and saves.|Ward against evil blows.|Compel a halt.|Inflict 1d8 injury.|Three stones, double against undead.|Paralyze a person.|Grant 1d8 temporary HP and +1 to hit.|Delay venom one hour per level.|Silence an area.|Halve fire and cold damage.|Aid friends, hinder foes.|Unravel spells and clouds.|Release a held ally.|Improve armor by level.|Blind a foe by touch.|Restore vision.|Restore 2d8+1 HP.|Purge poison.|Deal 2d8+1 damage.|Protect against restraints.|Ward the party against evil.|Restore 3d8+3 HP.|6d8 vertical fire.|Deal 3d8+3 damage.|Death or 2d8+1 damage.|Banish a fiend.|Recall the dead at 1 HP, risking loss.|Restore all but 1d4 HP, clear afflictions.|Persistent circle of slicing blades.|Leave 1d4 HP on touch.|Banish or stun lesser foes.|Collapse a life or inflict 8d6.|Recall even a lost spirit to full HP.').split('|');
keys(SPELLS).forEach((i,k)=>{
 let s=SPELLS[i],a=has('sleep stinking web scare fireball icestorm cloudkill deathspell delayed incendiary meteor silence bladebarrier dispel dispelc',i),
 type=a?'area':has('burninghands colorspray fear conecold',i)?'cone':i==='lightning'?'line':has('shield mirror',i)?'self':has('haste bless prayer protevil10 holyword slow',i)?'party':FIELD.includes(i)||has('aid removepara resist vestment protevil stoneskin freeaction invisibility',i)?'ally':i==='knock'?'door':'enemy';
 Object.assign(s,{type,range:type==='cone'?i==='burninghands'?3:6:type==='self'||type==='party'?0:type==='ally'||has('causelight causeserious causecritical harm vampiric slayliving causeblind destruction',i)?1:12,radius:a?i==='sleep'?1.6:2.3:0,desc:s.cls==='M'?spellText[k]:prayerTexts[k-40],context:FIELDONLY.includes(i)?i==='knock'?'Locked door':'Sheet only':FIELD.includes(i)?'Sheet or battle':'Battle only'})
});
function envelope(kind){return {format:'emberfall-exchange',formatVersion:1,kind}}
function pack(id,title){return {...envelope('campaign'),id,title,author:'Emberfall',version:'1.0.0',order:[],modules:{},maps:{},quests:{},defs:{items:{},monsters:{}}}}
const saga=pack('emberwild-saga','The Emberwild Saga'), built=[saga], grids=(w,h,c='#')=>arr(h,()=>Array(w).fill(c)), joinGrid=g=>g.map(r=>r.join(''));
function home(name,w,h,target,wild,services='inn armory temple hall training apothecary tavern',variant=0){
 const x=w>>1,y=h-2,g=grids(w,h),locs={},stairs={};
 for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++)g[j][i]=Math.abs(i-x)<2||Math.abs(j-Math.floor(h/2))<2||j===y?'.':',';
 const small=services.split(' ').length<6;
 let pts=[[x-5,5],[x-5,y-2],[x+5,y-2],[x+5,5],[2,h>>1],[w-3,h>>1],[x+1,1]];
 if(h<14)pts=[[3,3],[6,3],[10,3],[14,3],[17,3],[5,8],[16,8]];
 const townRandom=seeded(variant+2039);
 if(variant){
 for(let n=words(services).length-1;n>0;n--){
 let i=Math.floor(townRandom()*(n+1));[pts[i],pts[n]]=[pts[n],pts[i]]
 }}
 words(services).forEach((id,k)=>{
 let [a,b]=pts[k],side=h>=14&&[2,w-3].includes(a),top=b<=(h>>1),num=String(k+1);
 for(let i=-1-(side?0:1);i<=1+(side?0:1);i++)for(let j=0;j<(side?2:3);j++){
 let u=side?a+(a===2?-j:j):a+i,v=side?b+i:b+j*(top?-1:1);
 if(v>0&&v<h-1&&u>0&&u<w-1&&!/\d/.test(g[v][u]))g[v][u]=(k+variant)%2?'B':'H';
 }
 g[b][a]=num;locs[num]=id
 });
 if(target){g[1][x]='>';stairs['>']=[target,2,2,1];for(let i=-2;i<3;i++)if(i&&!/\d/.test(g[1][x+i]))g[1][x+i]='H'}
 g[h-1][x]='G';if(h>13)g[h>>1][x+(variant%2?2:-2)]='F';
 for(let i=1;i<w-1;i++)for(let j=1;j<h-1;j++)if(g[j][i]===','&&(variant?townRandom()<.081:(i*13+j*7)%23===1)&&Math.abs(i-x)>2&&j!==6&&j!==y-3&&j!==2&&j!==(h>>1))g[j][i]='T';
 return {name,safe:true,outdoor:true,wall:'palisade',floor:'dirt',arena:'street',grid:joinGrid(g),locs,start:{x,y,dir:0},exit:[wild,0,0],stairs,ev:{}}
}
function commission(name,goal,offer,done,gold,xp,needItem,lead){return {name,goal,offer,done,gold,xp,needItem,lead}}
function fight(text,mons,quest,gold=0,items=[]){return {t:'enc',text,mons:typeof mons==='string'?mons.split(' ').map(a=>{let [id,n]=a.split('*');return [id,+n||n||1]}):mons,quest,gold,items}}
function chest(text,gold,items=[],trap,quest){return {t:'chest',prop:'chest',text,gold,items,trap,quest}}
function questItem(id,name){ITEMS[id]={t:'q',price:0,name,desc:'Keep this with the company.'}}
function eventAt(m,k,x,y,e){let g=m.grid[y];m.grid[y]=g.slice(0,x)+k+g.slice(x+1);m.ev[k]=e}
function addModule(p,id,code,name,lvl,top,diff,size,length,gold,maps,qs,side,names,rumors,story,next){
 let [blurb,intro,hint,victory,lose]=story;p.order.push(id);
 p.modules[id]={code,name,lvl,levels:[lvl,top],diff,size,length,gold,hub:keys(maps)[0],maps:keys(maps),quests:keys(qs),side:keys(side),final:keys(qs).at(-1),names,rumors,blurb,intro,hint,victory,lose,next};
 vals(side).forEach(q=>q.side=true);Object.assign(p.maps,maps);Object.assign(p.quests,qs,side);
}
// Authored rooms open off offset galleries. The last chamber has a single entrance.
function hallMap(name,w,h,wall,lvl,back,down,foes,loot,keyItem,path,roam){
 let g=grids(w,h),ev={},stairs={'<':back},traps={},cols=w<=21?3:4,rows=3,rooms=[],points=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 let x=Math.floor(i*(w-1)/cols)+1,y=Math.floor(j*(h-1)/rows)+1,a=Math.floor((i+1)*(w-1)/cols)-1,b=Math.floor((j+1)*(h-1)/rows)-1;
 for(let r=y;r<=b;r++)for(let c=x;c<=a;c++)g[r][c]='.';
 rooms.push({x,y,w:a-x+1,h:b-y+1,height:16+((i+j+lvl)%3)*6});points.push([x+1,y+1,a,b]);
 }
 for(let pair of path.split(' ')){
 let [a,b]=[...pair].map(i=>parseInt(i,16)),p=points[a],q=points[b],v=b-a>1;
 g[v?p[3]+1:p[1]][v?p[0]:p[2]+1]=pair==='34'?'D':b===rooms.length-1&&keyItem?'L':b===cols*2?'S':'D'
 }
 let n=0;function put(x,y,e){let id=String.fromCharCode(97+n++);g[y][x]=id;ev[id]=e;return id}
 g[2][2]='<';let last=points.at(-1);
 if(down){stairs['>']=[down,2,2,1];g[last[3]][last[2]]='>'}
 for(let [i,e] of foes){let [x,y]=points[i];put(x+1,y,e)}
 for(let [i,e] of loot){let [x,y,a,b]=points[i];put(a-1,b,e)}
 traps['4,3']='dart';traps[sq(points[cols+1][0],points[cols+1][1])]=lvl>2?'rune':'pit';
 return {name,wall,floor:'flag',arena:wall,lvl,grid:joinGrid(g),stairs,ev,rooms,traps,keyItem,wander:{p:.012,table:[{w:1,mons:fight('',roam).mons}]}}
}
const paths4='01 12 23 04 15 26 37 45 56 67 48 59 9a ab',paths3='01 12 03 14 25 34 45 36 47 78';
questItem('ironKey','Ogre’s Iron Key');questItem('dawn','Dawn Reliquary');
function hollow(){
 let town=home('Emberfall',25,21,'crypt1','wild');eventAt(town,'a',2,16,{...fight('A shutter slams. Red scarves in the alley!','bandit*2',null,18),hidden:true});
 let c=hallMap('Abbey Undercroft',25,21,'crypt',1,['town',12,2,2],'crypt2',[
 [1,fight('Something scratches behind the choir stalls.','rat*4')],[4,fight('Goblins squint at a stolen prayer book.','goblin*3')],[3,fight('Two yellow eyes above a ring of keys.','ogre',null,42,['ironKey'])],[6,fight('Spears lower.','hobgoblin*3')],[7,fight('Redfang raises his axe beneath the broken sun.','redfang goblin*3','redfang',80)],[10,fight('The dead keep guard.','skeleton*4')]],
 [[1,chest('A cracked font.',26,['p_heal'])],[4,chest('A silver bowl.',45,['silver_mace'])],[8,chest('An untouched offering.',120,['shortsword_1'])],[2,chest('Burial goods.',50,[],'pit')],[7,chest('The chief’s spoils.',120,['p_extraheal'],'dart')],[11,chest('A pilgrim’s satchel.',21,['scroll:mirror'])]],'ironKey',paths4,'goblin*1d3');
 let v=hallMap('The Hollow Vaults',25,21,'sanctum',2,['crypt1',21,18,0],null,[
 [1,fight('A bone choir clatters.','skeleton*4')],[3,fight('A ghoul gnaws the bones of a saint.','ghoul zombie*2')],[4,fight('Pale hands at the grate.','zombie*3')],[6,fight('Crimson sashes twist.','cultist*3')],[9,fight('Figures in the chancel.','ghoul*2')],[11,fight('Malvek raises both hands. The abyss answers.','malvek cultist*2 skeleton*2','malvek',290,['wand_fire#4'])]],
 [1,2,3,5,7,8,9].map((i,j)=>[i,i===3?chest('The last light of dawn.',90,['dawn'],'rune','reliquary'):chest(['A shattered seal.','A linen bundle.','','A novice’s desk.','The sacristy chest.','A hidden choir.','Broken tiles.','The abbot’s tithe.'][j],45+i*9,[[ 'p_heal'],['scroll:shield'],[],['p_extraheal'],['ruby'],['longsword_1'],['p_antivenom'],['p_heal']][j],i===7?'dart':undefined)]),null,paths4,'skeleton*1d3');
 let tower=hallMap('Bloodmane Watchtower',19,15,'keep',2,['wild',0,0,0],null,[[1,fight('The watch has teeth.','gnoll*2')],[4,fight('A horn and a howl.','gnoll wolf*2')],[8,fight('Tamsin is bound below the battlements.','packlord gnoll*2','gnolls',160)]],[[2,chest('A torn knapsack.',45,['p_heal'])],[6,chest('A high shelf.',85,['longbow_1'])]],null,paths3,'gnoll');
 let region=regionMap('The Emberwild',48,32,142,[
 ['Emberfall','castle',{home:true}],['Millbrook','village',{hamlet:true,bed:true,shop:true}],['Bloodmane Watchtower','tower',{enter:['tower',2,2,1]}],['Brigand Camp','camp',{fight:fight('Red kerchiefs in the pines.','bandit*5',null,135)}],['Hermit’s Cottage','hut',{heal:true}],['Dawnstones','menhir',{holy:true,xp:70}],['Spider Hollow','cave',{fight:fight('The trees trail silk.','spider*3',null,64,['p_antivenom'])}],['Hask Farmstead','hut',{text:'They took Tamsin to the Bloodmane Watchtower!',reveal:['wild','B']}],['Drowned Chapel','ruin',{cache:{gold:80,items:['silver_longsword']}}],['Greywater Pass','road',{road:true}]],'gnoll wolf','bandit');
 linkRegion(town,region,tower,'B');
 addModule(saga,'hollow','E1','The Hollow Vaults',1,3,2,'Large','Several hours',60,{town,crypt1:c,crypt2:v,wild:region,tower},{
 redfang:commission('Redfang’s Raid','Defeat Redfang in the Abbey Undercroft.','The goblins carry our dead into the abbey. Follow them.','No more red handprints on our doors.',250,750),
 reliquary:commission('The Dawn Reliquary','Return the reliquary from the ghoul shrine.','The sun used to rise twice here. Bring back its vessel.','It is warm again.',320,1200,'dawn'),
 malvek:commission('The Ashen Circle','Defeat Malvek the Ashen below the abbey.','The last voice in the crypt belongs to Malvek. Silence him.','The bells sound clear again.',580,2000)},
 {gnolls:{...commission('Daughter of the Mill','Rescue Tamsin Hask at the Bloodmane Watchtower.','A gnoll packlord took her from the farm.','Tamsin has come home.',220,950),reveal:['wild','B']}},
 namesOf('Emberfall','Reeve Halda','Drowsy Lantern','Ironhand Outfitters','Captain Oren','Town Hall','Gilded Tankard','Gilded Mortar'),['The ogre has a key to the lower vaults.','Try a mace on the abbey bones.','The Hasks live out in the Emberwild.'],
 ['An abbey fallen silent. A town paying tribute in blood.','Dawn has passed Emberfall by. From the north, under a broken rose window, comes the sound of digging.','Visit the Town Hall. The Ruined Abbey of the Dawn lies at the north end of town.','Light pours through the broken sun. A baker opens his shutters, then another. Emberfall has a morning again.','Ash falls on an empty square.'],'coldharrow')
}
