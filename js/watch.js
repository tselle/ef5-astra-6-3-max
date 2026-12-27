
function opaque(x,y){return /[#HB1-9GTFDLS]/.test(cell(x,y))}
function los(a,b){
 let dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)*10),x=Math.floor(a.x),y=Math.floor(a.y);
 for(let k=1;k<=n;k++){
 let u=Math.floor(a.x+dx*k/n),v=Math.floor(a.y+dy*k/n);
 if(u===x&&v===y)continue;
 if(u!==x&&v!==y&&opaque(u,y)&&opaque(x,v))return false;
 if(u===Math.floor(b.x)&&v===Math.floor(b.y))return true;
 if(opaque(u,v))return false;x=u;y=v
 }return true
}
function fitsFloor(p){
 const r=p.radius;
 for(let y=Math.floor(p.y-r);y<=p.y+r;y++)for(let x=Math.floor(p.x-r);x<=p.x+r;x++){
  if(Math.hypot(clamp(p.x,x,x+1)-p.x,clamp(p.y,y,y+1)-p.y)>=r-.0001)continue;
  let tile=X.prep.a[y*X.w+x];
  if(!tile||tile.x!==x||tile.solid||tile.ceil<p.top||'TF'.includes(tile.k)||X.m.ev?.[tile.k]?.t==='chest')return false
 }
 return true
}
function initWatch(){
 X.bands=[];X.listened=new Set();
 let used=[{x:G.x+.5,y:G.y+.5,radius:.25}];
 for(let [k,e] of entries(X.m.ev||{}))if(e.t==='enc'&&!G.flags[eventKey(k)]){
  const pos=siteXY(X.m,k),origin={x:pos.x+.5,y:pos.y+.5};
  let q=[pos],visited=new Set(),locations=[],doors=[];
  while(q.length&&locations.length<64){
   const a=q.shift(),id=sq(a.x,a.y);if(visited.has(id))continue;
   visited.add(id);let c=cell(a.x,a.y);
   if(opaque(a.x,a.y)){if('DL'.includes(c))doors.push(a);continue}
   if((c===k||'.,'.includes(c))&&!(a.x===G.x&&a.y===G.y))locations.push(a);
   for(let [i,j] of cardinal)q.push({x:a.x+i,y:a.y+j})
  }
  const door=doors.find(p=>p.x<pos.x&&p.y===pos.y)||doors[0];
  const side=!door||Math.abs(door.x-pos.x)>=Math.abs(door.y-pos.y);
  const group=rosterFor(e);
  const candidates=locations.flatMap(a=>[[.5,.5],[.25,.25],[.75,.75],[.25,.75],[.75,.25],[.25,.5],[.75,.5],[.5,.25],[.5,.75]].map(([u,v])=>({x:a.x+u,y:a.y+v})));
  // Place large bodies first. Prefer a spread across the entrance, keep
  // the event marker fixed, and never use the geometry RNG for game rolls.
  const ranked=[...group].sort((a,b)=>b.fig.tall-a.fig.tall);
  function arrange(fold){
   const start=used.length,placed=[];
   let attempts=0;
   const sets=ranked.map(({fig:f})=>{
    const top=f.tall+(f.hover||0),width=Math.max(f.width,f.depth);
    const folded=fold&&f.shape==='dragon';
    // A dragon at rest wraps its tail round its feet and folds its wings.
    const radius=Math.max(.13,(folded?.87*f.tall:width)/20);
    return candidates.map(c=>({...c,top,radius,folded})).filter(p=>
     !used.some(o=>dist(o,p)<radius+o.radius+.01)&&fitsFloor(p))
   });
   function seat(i){
    if(i===ranked.length)return true;
    if(++attempts>750)return false;
    function score(p){
     let v=dist(p,origin)+Math.abs(side?p.x-origin.x:p.y-origin.y)*.51;
     for(let o of placed)v+=Math.max(0,.8-Math.abs(side?p.y-o.y:p.x-o.x))*1.6;
     return v
    }
    for(const p of sets[i].filter(p=>placed.every(o=>dist(o,p)>=p.radius+o.radius+.01)).sort((a,b)=>score(a)-score(b))){
     placed.push(p);
     if(seat(i+1))return true;
     placed.pop()
    }
    return false
   }
   if(!seat(0))return false;
   for(let i=0;i<placed.length;i++){
    const z=ranked[i],p=placed[i];
    Object.assign(z,p);if(p.folded)z.fig.stance='folded';used.push(p)
   }
   return used.length-start===group.length
  }
  if(!arrange(false)&&!arrange(true)){
   // Imported maps can contain tightly packed chambers or narrow corridors.
   // Reserve what fits inside the doorway, with the rest following behind.
   for(let z of ranked){
    const radius=Math.max(.13,z.fig.width/20),top=z.fig.tall+(z.fig.hover||0);
    let p=candidates.map(c=>({...c,radius,top})).find(p=>fitsFloor(p)&&used.every(o=>dist(o,p)>=radius+o.radius));
    if(!p){z.reserve=true;Object.assign(z,origin,{radius,top});continue}
    Object.assign(z,p);used.push(p)
   }
  }
  X.bands.push({k,e,group,flag:eventKey(k),...pos})
 }
}
function livingBands(){return X.bands.filter(b=>!G.flags[b.flag])}
function sprites(){
 let a=[],m=X.m;
 for(let {k,x,y} of X.prep.a){
 if(m.safe&&k===','&&/[HB]/.test(cell(x,y-1))&&cell(x,y+1)==='.')a.push({k:'shrub',x:x+.5,y:y+.24,h:3.6});
 if(m.safe&&k===','&&Math.abs(x-(X.w>>1))===2&&(y===X.h-5||y===5)){
 a.push({k:'lamp',x:x+.47,y:y+.45,h:9.6});
 a.push({k:'shrub',x:x+.34,y:y+.65,h:4.3})
 }
 if(m.safe&&k===','&&Math.abs(x-(X.w>>1))===2&&y===X.h-4)a.push({k:'barrel',x:x+.5,y:y+.35,h:3.5});
 if(m.locs?.[k]==='inn')a.push({k:'sign',x:x-.55,y:y+1.16,h:8.4});
 if(k==='G'&&m.name==='Fort Ravel')a.push({k:'standard',x:x+1.35,y:y-.2,h:10});
 if('TF<>'.includes(k))a.push({k,x:x+.5,y:y+.5,h:({T:16,F:7,'<':7,'>':6})[k]});
 if(m.ev?.[k]?.t==='chest'&&!G.flags[eventKey(k)])a.push({k:'chest',x:x+.5,y:y+.5,h:4});
 if(G.ground[G.map]?.[sq(x,y)])a.push({k:'bag',x:x+.5,y:y+.5,h:2.8})
 }
 for(let b of livingBands())if(!b.e.hidden||G.flags['seen:'+b.flag]){
 a.push(...b.group.filter(z=>!z.reserve));
 let leader=b.group.find(v=>v.h.leader);
 if(leader){
 let x=b.x+.5,y=b.y+.5,cold=m.wall==='barrow'||m.wall==='mine';
 if(leader.fig.like==='skarrik'||leader.fig.like==='grull'){
 a.push({x:x+.72,y,k:'throne',h:6});
 for(let i of [-1,1])a.push({x:x+.3,y:y+i*.9,k:leader.fig.like==='grull'&&i===-1?'table':'barrel',h:leader.fig.like==='grull'&&i===-1?6:3.5})
 }else a.push({x:x+.65,y,k:cold?'rune':'sun',lift:4.5,h:10})
 }
 }
 return a
}
function listen(){
 let h=bestThief('hn');if(!h)return;
 for(let [i,j] of cardinal){let x=G.x+i,y=G.y+j,k=sq(x,y);if(!'DL'.includes(cell(x,y))||X.listened.has(k))continue;
 X.listened.add(k);if(d(100)>skills(h).hn)continue;
 let b=livingBands().find(b=>!G.flags['seen:'+b.flag]&&b.group.some(z=>dist(z,{x,y})<5&&los({x:x+.5,y:y+.5},z)));
 if(b){G.flags['heard:'+b.flag]=true;log(h.name+' hears '+(b.group[0].h.traits?.undead?'rattling bones':b.group[0].fig.shape==='humanoid'?'low voices':'scratching claws')+' beyond the door.','gold')}
 }}
function occupying(x,y){return livingBands().find(b=>b.x===x&&b.y===y||b.group.some(z=>Math.floor(z.x)===x&&Math.floor(z.y)===y))}
function watch(prev,forced){
 let pos={x:G.x+.5,y:G.y+.5},a=[];
 for(let b of livingBands()){
 let d=Math.min(...b.group.filter(z=>los(pos,z)).map(z=>dist(pos,z)));
 if(d>9.5||b.e.hidden&&d>1.6){b.calm=false;continue}
 if(!b.e.hidden){G.flags['seen:'+b.flag]=true;mark(b.x,b.y)}
 if(d>(b.e.hidden?1.6:b.e.sight??6.5)){b.calm=false;continue}
 if(!b.calm)a.push({b,d})
 }
 let b=forced||a.sort((a,b)=>a.d-b.d)[0]?.b;if(!b)return false;
 G.flags['seen:'+b.flag]=true;mark(b.x,b.y);redraw();let heroes=party().filter(able),
 bad=d(6)<=2+(b.e.hidden?2:0)+(b.group[0].h.traits?.ambush||0)-(heroes.some(h=>h.cls==='R')?1:0),
 good=!b.e.hidden&&d(6)<=2+(G.flags['heard:'+b.flag]?1:0)+(b.e.surprise||0)+(heroes.some(h=>has('elf halfling',h.race)&&(!stats(h).a||stats(h).a.light))?1:0);
 challenge(b.e,b.group,b.flag,prev,bad===good?'':bad?'party':'enemy',b);return true
}
function staged(group){
 X.revealGroup=group;view('view3d');let w=19,g=grids(w,14,'.');for(let i=0;i<w;i++)g[0][i]='#';
 let m={name:X.m.name,outdoor:X.m.overland||X.m.outdoor,wall:X.m.wall||'stone',floor:X.m.floor||'grass'};
 let spacing=Math.max(1.15,...group.map(z=>Math.max(z.fig.width,z.fig.depth)/10+.13));
 let cols=Math.max(1,Math.min(5,Math.floor(8/spacing)));
 m.rooms=[{x:0,y:0,w:19,h:14,height:Math.max(16,...group.map(z=>z.fig.tall+(z.fig.hover||0)+2))}];
 let os=group.map((z,i)=>{
  let row=Math.floor(i/cols),n=Math.min(group.length-row*cols,cols);
  return {...z,x:9.5+(i%cols-(n-1)/2)*spacing,y:6.5-row*spacing}
 });
 View3D.render(View3D.prepare(m,g),{x:9.5,y:11.5,a:-Math.PI/2,night:night()},os)
}
function challenge(e,group,flag,prev,surprise='',band){
 clearHeld();if(!band)staged(group);let content=stack(para(e.text||'A hostile band approaches.'),encounterCards(group)),start=()=>battleEvent(e,group,flag,prev,surprise);
 let actions=[[surprise==='enemy'?'Attack · free round':'Fight',start]];
 if(band&&surprise==='enemy'){
 let thief=bestThief('ms');if(prev)actions.push(['Back away',()=>{Object.assign(G,prev);redraw()}]);
 actions.push(['Hold still',redraw]);if(thief)actions.push(['Creep up',()=>{
 let sneak=d(100)<=skills(thief).ms;log(thief.name+(sneak?' creeps past the sentries.':' is heard.'),sneak?'good':'bad');battleEvent(e,group,flag,prev,sneak?'enemy':'',sneak&&d(100)<=skills(thief).hs?thief.id:null)
 }])
 }
 ask(surprise==='party'?'Ambushed!':surprise?'Unaware foes':'Encounter',content,actions,{required:true,panel:'encounter'})
}
async function battleEvent(e,group,flag,prev,surprise,stealth){
 discard();for(let id of new Set(group.map(z=>z.id)))G.bestiary[id].fought++;
 let outcome=await Combat.start({group,arena:e.arena||X.m.arena||'plains',surprise,stealth});
 if(outcome.result==='lose')return defeat();
 let text=[];
 if(outcome.result==='fled'){
 if(prev)Object.assign(G,prev);for(let b of X.bands||[])b.calm=true;
 text.push('The company retreats.'+(outcome.left.length?' Left behind · '+outcome.left.join(', '):''))
 }else{
 if(outcome.stable.length)text.push('Bandaged at 0 HP · '+outcome.stable.join(', '));
 text.push(loot({...e,gold:(e.gold||0)+outcome.gold},outcome.xp));if(flag)G.flags[flag]=true;
 let train=party().filter(ready);if(train.length)text.push('Ready to train · '+train.map(h=>h.name).join(', '));
 autosave()
 }
 redraw();text.forEach(s=>log(s,'good'));message(outcome.result==='win'?'Victory':'Retreat',text.join('\n'))
}
