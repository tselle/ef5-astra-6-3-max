
function figureForMonster(h,variation=0){
 const f=h.fig,t=f.tall;
 // Feet, measured across a natural standing pose with wings folded.
 const proportions={humanoid:[t>8?.8:.71,.53],dragon:[.95,1.33],quadruped:[.71,1.45],
  spider:[1.53,1.25],insect:[1.38,1.1],centipede:[1.45,2],serpent:[1.08,1.07],hydra:[1.08,1.06]};
 const [w,d]=proportions[f.shape]||[1,1];
 return {...f,width:t*w,depth:t*d,variation}
}
function rosterFor(e){
 let a=[];for(let [id,n] of e.mons||[]){
 let h=MONSTERS[id],count=Math.max(1,roll(n));
 for(let i=0;i<count;i++)a.push({id,h,name:h.name+(count>1?' '+(i+1):''),fig:figureForMonster(h,i)})
 }return a
}
function encounterCards(group){
 let cards=row();for(let id of new Set(group.map(z=>z.id))){
 let m=MONSTERS[id],fresh=!G.bestiary[id];if(fresh)G.bestiary[id]={seen:G.time,fought:0,slain:0};
 cards.append(stack(portrait(group.find(v=>v.id===id).fig),label(group.filter(z=>z.id===id).length+' × '+m.name+(fresh?' · New':''),'gold')))
 }return cards
}
// Field notes belong to the journal. The original campaign definition and
// its fingerprint must stay intact when the wording in the UI changes.
const fieldNotes={
 rat:'The millers know the sound of an iron hoop sliding down a barrel. It means the rats have eaten through the staves.',
 centipede:'Each pair of bright red feet leaves a neat pinprick in the malt dust. The two hooks behind its mouth are almost transparent.',
 kobold:'A string tied across a doorway at ankle height serves as a bell rope in a kobold warren.',
 guard:'The little king’s guards polish their pan lids before every watch. Their spears are made from the brewer’s measuring rods.',
 beetle:'When it folds its wings, two embers still shine beneath its black shell. Miners once carried them in wire cages.',
 goblin:'The first thing a goblin does with a stolen coin is bite it. The second is to hide it from the others.',
 hobgoblin:'Even the youngest foot soldier can signal a change of formation with a tap on a shield.',
 wolf:'A pack leaves what looks like a single trail in the snow. Each wolf steps into the tracks of the one ahead.',
 bandit:'A fresh heel print in the dust under a bridge is a better warning than a roadside gallows.',
 spider:'A thread as fine as a hair joins the web to the hunter’s retreat. A single tug brings it running.',
 ogre:'The marks on this brute’s club are tally cuts. Some of the cuts are very recent.',
 skeleton:'There are no footprints at the edge of a disturbed grave. The trail begins several steps away.',
 zombie:'Rotten boots drag through the moss, still walking the road their owners once took home.',
 ghoul:'Gravediggers leave a bell on the newest mound. The first faint ringing empties the yard.',
 cultist:'A smear of cold ash across the lips marks those who have spoken the oath.',
 gnoll:'Their laughing calls travel over a mile on still nights. Each hunting party has its own refrain.',
 orc:'Every warrior carries a strip of cloth dyed in the colors of the last banner taken in battle.',
 rust:'Its feelers turn toward the nearest iron buckle, no matter how quietly its wearer walks.',
 wight:'Frost creeps across the stone where a wight last rested its hands.',
 troll:'Bright green flecks on a broken branch often lead to the remains of a troll’s last meal.'
};
function journalLore(id,m){
 if(own(fieldNotes,id))return fieldNotes[id];
 if(m.lore?.includes(' tracks are recognized by ')){
  if(m.traits?.undead)return 'Animals will not cross its trail. A breath of cold air still clings to its discarded things.';
  let sign=m.lore.split('recognized by ')[1].split('.')[0];
  if(sign.includes('scales')&&!has('dragon serpent hydra',m.fig.shape))sign='two deep furrows in the dust';
  return 'Scouts look for '+sign+' when tracking this creature.'
 }
 return m.lore||m.tags?.join(', ')||''
}
function bestiary(){
 let a=entries(G.bestiary),p=panel('Bestiary · '+a.length+' / '+keys(MONSTERS).length,{panel:'bestiary',wide:true});p.leave();
 if(!a.length)p.body.append(para('Encounter creatures to record their likeness and lore.'));
 for(let [id,e] of a){let m=MONSTERS[id];if(!m)continue;
 p.body.append(box(row(portrait(m.fig),grow(head(m.name+' · '+m.size),small('First sight · Day '+(1+Math.floor(e.seen/1440))+' · '+e.fought+(e.fought===1?' battle · ':' battles · ')+e.slain+' slain'),para(journalLore(id,m)))),
 e.fought?para(m.hd+' HD · AC '+m.ac+' · THAC0 '+m.thac0+' · MV '+m.mv+' · Morale '+m.ml+' · '+m.xp+' XP\nAttacks '+m.atk.join(' / ')+' · '+entries(m.traits||{}).map(([k,v])=>k+(v===true?'':' '+(obj(v)?v.name||v.k||v.dmg:v))).join(' · '),'gold'):small('Fight this creature to learn its abilities.')))
 }
}
