// Travel on foot. Only RNG, animation timing and canvas output are controlled.
// Use the normal action handlers for every transition, lock, reward and battle.
const originalRandom=Math.random;
const pause=()=>new Promise(resolve=>setTimeout(resolve,2));
async function until(predicate){
 for(let i=0;i<2500;i++){if(predicate())return;await pause()}
 throw Error('No decision at '+G.map+' '+[G.x,G.y]+', commands '+commands.map(c=>c.key))
}
const button=(parent,label)=>parent.children.find(n=>n.tag==='button'&&!n.disabled&&n.children[0]===label);
const summary=()=>G.map+' '+[G.x,G.y,G.dir].join(',')+' '+(topPanel()?.h.children[0]||'');
let battles=0,unlocked=false,epilogue=false;
async function decide(){
 for(let i=0;i<10;i++){
  if(Combat.active){
   await until(()=>!Combat.active||commands.some(c=>c.key==='q'));
   if(Combat.active){
    const speed=$('battlehud');
    for(let j=0;j<2&&speed.children[3].children[0]!=='Instant';j++)speed.children[3].click();
    Combat.keys('q',{});await until(()=>!Combat.active)
   }
   continue
  }
  const p=topPanel();if(!p)return;
  const heading=p.h.children[0];
  if(heading==='Adventure complete'){epilogue=true;return}
  if(p.panel==='encounter'){battles++;p.foot.children[0].click();continue}
  if(heading==='Locked door'){
   assert.ok(/^Use /.test(p.foot.children[0].children[0]),summary()+' needs key');
   p.foot.children[0].click();unlocked=true;continue
  }
  if(heading==='Treasure'){button(p.foot,'Open').click();continue}
  const accept=button(p.foot,'OK')||button(p.foot,'Continue');
  if(!accept)console.log(party().map(h=>[h.name,h.hp]),$('log').children.slice(-6).map(n=>n.children[0]));
  assert.ok(accept,'Unexpected decision '+summary());accept.click()
 }
 throw Error('Too many prompts at '+summary())
}
async function walkKeys(keys,map,x,y,dir){
 for(let key of keys){
  assert.ok(exploreKey(key),'unhandled '+key+' at '+summary());
  await decide()
 }
 assert.deepEqual([G.map,G.x,G.y,G.dir],[map,x,y,dir],summary()+' after '+keys)
}
function start(id,seed){
 titleScreen();Math.random=seeded(seed);battles=0;unlocked=false;epilogue=false;
 newCompany(id);
 for(let i=0;i<6;i++)button($('assembly').children[2].children[0].children[1].children.at(-1),'Add').click();
 button($('assembly').children.at(-1),'Begin Adventure').click()
}
function checkEnd(){
 assert.ok(unlocked&&epilogue&&G.won,'Missing lock or ending at '+summary());
 assert.equal(G.quests[moduleNow().final],'done');
 assert.ok(G.done.includes(G.module));
 const gold=G.gold,slot=getSlot('auto');assert.ok(slot.won);
 titleScreen();$('mainmenu').children[1].click();assert.equal(G.gold,gold);assert.ok(G.won);
 console.log('On foot through '+moduleNow().name+' · '+battles+' battles, lock, stair, report, epilogue and Continue passed')
}
View3D.render=()=>{};
start('thornwick',131);await decide();
let town='thornwick',cellar='thorn_cellar';
await walkKeys('wwwwwwweeeeew',town,14,6,0);
assert.equal(G.quests.thorn_kobolds,'active');
await walkKeys('qqqqqwwwww',cellar,2,2,1);
await walkKeys('w'.repeat(13),cellar,15,2,1);
assert.ok(poolItem('cellarKey'));
await walkKeys('sssssss'+'e'.repeat(9),cellar,8,11,1);
await walkKeys('wwwwww',cellar,13,11,1);
assert.ok(deed('thorn_kobolds'));
await walkKeys('sssss'+'q'.repeat(9)+'ssssss',town,9,2,2);
await walkKeys('wwwwqqqqqaaw',town,14,6,0);
checkEnd();
titleScreen();assert.ok((await importText(JSON.stringify(read('toll-house')))).ok);
start('toll-house/tollhouse',131);await decide();
town='toll-house/penny_cross';cellar='toll-house/toll_cellar';
await walkKeys('wwwqwwqqw',town,3,4,0);
await walkKeys('eeewww',cellar,7,2,2);
await walkKeys('qqq',cellar,10,2,2);
await walkKeys('eweeeww',cellar,6,5,2);
await walkKeys('qqqqqqqwww',cellar,13,8,2);
await walkKeys('eeee',cellar,10,8,2);
assert.ok(deed(moduleNow().final));
await walkKeys('qqqssseeeeeeesssq',town,6,2,2);
await walkKeys('wweeeaaw',town,3,4,0);
checkEnd();
assert.equal(G.quests[moduleNow().side[0]],'done');
Math.random=originalRandom;

// Find an ordinary route without relying on any secret door or debug moves.
function route(goal){
 const work=[{x:G.x,y:G.y,path:''}],seen=new Set();
 for(const {x,y,path} of work){
  const id=sq(x,y),k=cell(x,y);
  if(seen.has(id)||!canStand(X.m,k)||k==='S')continue;
  seen.add(id);
  if(x===goal.x&&y===goal.y)return path;
  if(path&&X.m.stairs?.[k])continue;
  cardinal.forEach(([dx,dy],i)=>work.push({x:x+dx,y:y+dy,path:path+'wesq'[(i-G.dir+4)%4]}))
 }
 throw Error('No ordinary route from '+summary()+' to '+goal.x+','+goal.y)
}
async function goTo(goal){
 let before=G.map;
 for(let i=0;i<250;i++){
  const s=route(goal);if(!s)return;
  if(!X.m.safe&&party().some(h=>!h.dead&&h.hp<=h.maxhp*.7)){
   exploreKey('r');
   const heal=button(topPanel().foot,'Rest until healed');if(heal)heal.click();else topPanel().cancel();
   await decide()
  }
  assert.ok(exploreKey(s[0]));await decide();
  if(G.map!==before)return
 }
 throw Error('Stuck at '+summary())
}
async function report(){
 const target=siteXY(X.m,'4');
 const facing=cardinal.findIndex(([x,y])=>canStand(X.m,cell(target.x-x,target.y-y)));
 const [dx,dy]=cardinal[facing];await goTo({x:target.x-dx,y:target.y-dy});
 for(let n=0;n<4&&G.dir!==facing;n++){exploreKey('a');await decide()}
 exploreKey('w');await decide()
}
for(let band=1;band<=5;band++){
 const id='adv'+band+'_1';
 start(id,131);await decide();
 await report();assert.equal(G.quests[moduleNow().final],'active');
 await goTo(siteXY(X.m,'>'));assert.equal(G.map,id+'_d1');
 await goTo(siteXY(X.m,'a'));assert.ok(deed(moduleNow().final),summary());
 await goTo(siteXY(X.m,'<'));assert.equal(G.map,moduleNow().hub);
 await report();assert.ok(epilogue&&G.won);
 console.log('Band '+band+' · '+moduleNow().name+' · '+battles+' battles, quest and return journey passed')
}
Math.random=originalRandom;
