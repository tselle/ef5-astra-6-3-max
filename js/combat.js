
const Combat=(()=>{
 let B=null,c,v,speed=0,pan,cam,drag,ground,anim;
 const alive=u=>u&&!u.gone&&u.hp>0&&!u.h.dead,
 units=()=>B.units.filter(alive),friends=u=>units().filter(z=>u.pc===z.pc),foes=u=>units().filter(z=>u.pc!==z.pc),
 at=p=>B.units.find(z=>!z.gone&&z.hp>-10&&!z.h.dead&&z.x===p.x&&z.y===p.y),
 inside=p=>p.x>=0&&p.y>=0&&p.x<14&&p.y<10,edge=p=>[0,13].includes(p.x)||[0,9].includes(p.y),
 key=p=>sq(p.x,p.y),solid=p=>B.rocks.has(key(p)),step=(p,[a,b])=>({x:p.x+a,y:p.y+b}),
 hidden=u=>u.fx.hidden||u.fx.invisible,helpless=u=>u.fx.sleep||u.fx.hold||u.fx.stun||u.hp<=0,
 gear=u=>u.pc?wear(u.h):u.h.traits||{},mv=u=>u.pc?stats(u.h).mv:u.h.mv,
 maxhp=u=>u.pc?u.h.maxhp:u.max,
 cells=arr(140,i=>({x:i%14,y:Math.floor(i/14)})),
 iso=p=>({x:(p.x-p.y)*36,y:(p.x+p.y)*18}),
 point=p=>{let a=iso(p);return {x:cam.x+a.x*cam.s,y:cam.y+a.y*cam.s}},
 mouse=e=>{let r=v.getBoundingClientRect(),x=((e.clientX-r.left)*v.width/r.width-cam.x)/cam.s/36,y=((e.clientY-r.top)*v.height/r.height-cam.y)/cam.s/18;return {x:Math.round((x+y)/2),y:Math.round((y-x)/2)}};
 function clear(a,b){
 let n=Math.ceil(dist(a,b)*4);for(let i=1;i<n;i++)if(solid({x:Math.round(a.x+(b.x-a.x)*i/n),y:Math.round(a.y+(b.y-a.y)*i/n)}))return false;return true
 }
 function reach(u,limit){
 let q=[{x:u.x,y:u.y,cost:0,path:[]}],seen=new Map([[key(u),q[0]]]);
 while(q.length){let a=q.shift();
 for(let [x,y] of dirs){let b=step(a,[x,y]),cost=a.cost+(x*y?3:2);
 if(cost>limit||!inside(b)||solid(b)||at(b)||seen.get(key(b))?.cost<=cost||x*y&&(solid(step(a,[x,0]))||solid(step(a,[0,y]))))continue;
 let t={...b,cost,path:[...a.path,b]};q.push(t);seen.set(key(b),t)
 }}return seen
 }
 function tile(c,p,fill,stroke='#ffffff18',overlay=false){
 let {x,y}=iso(p);if(!overlay){
  poly(c,'#29232a',x-36,y,x,y+18,x,y+30,x-36,y+12);
  poly(c,'#18171d',x,y+18,x+36,y,x+36,y+12,x,y+30);
  line(c,'#91867b55',1,x-36,y+2,x,y+20,x+36,y+2)
 }
 poly(c,fill,x-36,y,x,y+18,x+36,y,x,y-18);
 line(c,stroke,1,x-36,y,x,y+18,x+36,y,x,y-18,x-36,y)
 }
 function fit(reset=false){
 if(reset)pan={x:0,y:0,z:1};
 let w=v.clientWidth,h=v.clientHeight;if(!w||!h)return;
 let ratio=Math.min(2,devicePixelRatio||1);v.width=w*ratio;v.height=h*ratio;
 let s=Math.min(v.width/912,v.height/524)*pan.z;
 cam={s,x:v.width/2-72*s+pan.x*ratio,y:v.height/2-171*s+pan.y*ratio};ground=null;draw()
 }
 function zoom(f){pan.z=clamp(pan.z*f,.65,3);fit()}
 function base(){
 ground=cv(v.width,v.height);let a=ctx(ground),r=seeded(997),out=has('forest road hills plains swamp street',B.arena),
 rock=({brick:'#805946',mine:'#615349',cave:'#615855',barrow:'#617784',pit:'#77413a',keep:'#735c4f',crypt:'#595565',road:'#857654',forest:'#425339',swamp:'#495741',plains:'#697345',street:'#7b6550'})[B.arena]||'#5d5755';
 a.fillStyle=grad(a,0,0,v.width,v.height,'#080b11',out?'#1d271f':'#2e2525','#080b11');a.fillRect(0,0,v.width,v.height);
 a.translate(cam.x,cam.y);a.scale(cam.s,cam.s);
 glow(a,0,108,460,out?'#9eaf5954':B.arena==='brick'?'#a4532b70':'#80728550');
 for(let j=0;j<15;j++)oval(a,'#05060c13',72,232,418+j*4,196+j*4);
 for(let p of cells){
 let {x,y}=iso(p);tile(a,p,rock,'#241f2266');
 if(!out){
  let warm=B.arena==='brick'||B.arena==='pit';
  for(let row=0;row<3;row++)for(let column=0;column<2;column++){
   let i=column*17.5-17.5,j=row*11.67-17.5,sx=x+i-j,sy=y+(i+j)*.5;
   poly(a,r()>.5?'#ffedcb0d':'#120f1815',sx,sy,sx+17,sy+8.5,sx+6,sy+14,sx-11,sy+5.5);
   line(a,'#19161d54',.53,sx-11,sy+5.5,sx,sy,sx+17,sy+8.5);
   line(a,warm?'#ffc68a55':'#fff3c83d',.6,sx-10,sy+6,sx,sy+.9)
  }
 }
 for(let j=0;j<47;j++){let u=r()*32-16,v=r()*32-16;oval(a,r()>.5?'#fff7c819':'#00000026',x+u-v,y+(u+v)/2,1+r()*2,r()*.9)}
 if(out&&r()<.42)for(let k=0;k<7;k++)line(a,'#9f9f5a99',1,x-14+k*3,y+6,x-17+k*3,y-r()*6);
 }
 if(!out){
  let cold=has('barrow mine crypt',B.arena);
  for(let p of [{x:1,y:1},{x:12,y:8}]){
   let q=iso(p);glow(a,q.x,q.y,177,cold?'#a4d9ff58':'#ffa95550')
  }
 }
 if(B.night){a.fillStyle='#17203a60';a.fillRect(-500,-150,1100,700)}
 }
 function draw(){
 if(!B||!cam)return;if(!ground)base();
 c.drawImage(ground,0,0);c.save();c.translate(cam.x,cam.y);c.scale(cam.s,cam.s);
 let u=B.u,aim=B.aim,area=aim&&footprint(u,aim,aim.cursor);
 if(B.input)for(let p of cells){
 let col=aim?area.some(q=>key(q)===key(p))?'#ba642f':legal(u,aim,p)?'#476342':null:B.paths?.has(key(p))?'#325774':strikeable(u,at(p))?'#853e33':null;
 if(col)tile(c,p,col+'aa',aim?'#ecbd66':'#94c2dbce',true)
 }
 for(let f of B.fields)for(let t of f.area){let p=iso(t);oval(c,f.id==='incendiary'?'#ff762f99':f.id==='silence'?'#b8ccee44':'#9bb65080',p.x,p.y,23,12)}
 if(aim)tile(c,aim.cursor,legal(u,aim,aim.cursor)?'#987632':'#903b34','#fff3aa');
 else if(B.hover&&inside(B.hover))tile(c,B.hover,'#87734d','#ffe3ad');
 let all=[...B.units.filter(z=>!z.gone),...cells.filter(solid)];
 for(let z of all.sort((a,b)=>a.x+a.y-b.x-b.y)){
 let p=iso(z),x=p.x,y=p.y;
 if(!z.fig){
 oval(c,'#1513207a',x+6,y+2,30,10,-.08);
 if(B.arena==='brick'){
  // Casks and crates occupy the exact same blocked tiles as stone debris.
  if((z.x+z.y)%2){
   poly(c,'#734128',x-22,y-25,x,y-14,x,y+9,x-22,y-2);
   poly(c,'#41291f',x+22,y-25,x,y-14,x,y+9,x+22,y-2);
   poly(c,'#aa7446',x-22,y-25,x,y-36,x+22,y-25,x,y-14);
   for(let i of [-1,1]){
    line(c,'#ba804c',2.7,x+i*20,y-22,x+i*3,y+5);
    line(c,'#9e6a43',2.2,x+i*20,y-3,x+i*3,y-12);
    line(c,'#392521',1.3,x+i*22,y-25,x,y-14,x,y+9)
   }
  }else{
   for(let k=0;k<3;k++){
    let dx=x+(k-1)*13,dy=y-(k===1?0:6);
    oval(c,'#331d19',dx,dy,10,5);
    c.fillStyle=grad(c,dx-10,0,dx+10,0,'#63301e','#af6b3d','#352025');
    c.fillRect(dx-10,dy-23,20,23);
    for(let j of [5,19])line(c,'#473b37',2,dx-10,dy-j,dx,dy-j+2,dx+10,dy-j);
    oval(c,'#cd9662',dx,dy-23,10,5);oval(c,'#865338',dx,dy-23,8.5,4)
   }
  }
  continue
 }
 poly(c,'#362f2e',x-24,y,x-10,y-28,x+12,y-34,x+26,y-3,x,y+12);
 poly(c,'#928376',x-24,y,x-10,y-28,x+12,y-34,x+7,y-13);poly(c,'#655444',x-24,y,x+7,y-13,x,y+12);
 if(B.arena==='forest')pine(c,x,y,76,'#233522',seeded(41+z.y));continue
 }
 let active=z===u&&alive(u),h=z.fig.tall*5.9,alt=(z.fig.hover||0)*5;
 let pr=anim?.p||0,striking=anim?.u===z,hit=anim?.targets?.includes(z)&&pr>.65;
 c.save();if(hidden(z))c.globalAlpha=.47;
 oval(c,'#07071061',x+h*.17,y+3,h*.36,h*.096,-.22);
 oval(c,'#08081299',x,y+1,21,10);
 if(!alive(z)){c.translate(x,y);c.rotate(-1.32);drawFig(c,z.fig,0,0,h,z.pc?1:-1);c.restore();continue}
 c.strokeStyle=active?'#ffe279':z.pc?'#5fa4df':'#dc775a';c.lineWidth=active?2.8:1.6;c.beginPath();c.ellipse(x,y,22,10,0,0,tau);c.stroke();
 let phase=striking?Math.sin(Math.PI*clamp((pr-.25)/.68,0,1)):0;
 if(z.fx.mirror)for(let k=-1;k<=1;k+=2){c.globalAlpha=.3;drawFig(c,z.fig,x+k*9,y-alt,h,z.pc?1:-1);c.globalAlpha=1}
 let melee=striking&&!anim.id&&!/bow|sling|dart|boulder|throw/i.test(anim.wp),heavy=melee&&/axe|mace|hammer|club/i.test(anim.wp),
 recoil=hit&&anim.notes.some(([v,k])=>v===z&&/^-?\d/.test(k))?Math.sin(Math.PI*(pr-.65)/.35)*6:0;
 let dir=z.pc?1:-1;
 if(melee&&anim.target)dir=iso(anim.target).x<x?-1:1;
 let wind=striking?Math.sin(Math.PI*clamp(pr/(heavy?.56:.43),0,1)):0;
 let drive=melee?Math.sin(Math.PI*clamp((pr-.32)/.64,0,1)):0;
 let stride=melee?(drive*(heavy?15:12)-wind*5)*dir:0;
 drawFig(c,z.fig,x+stride-dir*recoil,y-alt+wind*(heavy?3:1.5),h,dir,{swing:phase,wind,weapon:striking?anim.wp:null});
 let top=y-h-alt-8;c.fillStyle='#211721';c.fillRect(x-15,top,30,4);c.fillStyle=z.pc?'#84daa0':'#ef795f';c.fillRect(x-15,top,30*z.hp/maxhp(z),4);
 let status=keys(z.fx).find(k=>z.fx[k]&&has('hold sleep fear web hidden stun blind slow nausea silence',k))||z.broken&&'flee';
 if(status){c.fillStyle='white';c.font='11px Georgia';c.fillText(status,x-14,top-3)}
 c.restore()
 }
 if(anim)effects(anim);c.restore()
 }
 function effects(a){
 let from=iso(a.u),to=iso(a.target||a.u),t=clamp((a.p-.18)*2,0,1),x=from.x+(to.x-from.x)*t,y=from.y-25+(to.y-from.y)*t,id=a.id||'';
 if(!reduceMotion()&&a.p<.85){
 if(has('lightning chain',id)){
 let last=from;for(let v of a.targets){let end=iso(v);let pts=[];for(let j=0;j<=8;j++)pts.push(last.x+(end.x-last.x)*j/8,last.y+(end.y-last.y)*j/8-26+Math.sin(j*11)*7);line(c,'#72aaff',6,...pts);line(c,'#f3ffff',2,...pts);last=end}
 }else if(/bow|sling|dart|boulder|throw/i.test(a.wp)||has('magicmissile magicstone fireball delayed acidarrow',id)){
 let b=/boulder/i.test(a.wp);
 for(let i=0;i<(a.n||1);i++){let dy=Math.sin(t*Math.PI)*(b?85:26+i*12);if(/bow/i.test(a.wp))line(c,'#ecd79a',2,x,y-dy,x-(to.x-from.x)*.07,y-dy-(to.y-from.y)*.07);
 else{oval(c,b?'#736455':'#ffd688',x,y-dy,b?11:4);if(b)oval(c,'#17142166',x,y+24,10,4);else glow(c,x,y-dy,19,'#ff8129')}}
 }else if(/^(cure|heal|hands|aid|bless|neutralize|slowpoison|prayer|freeaction|strength|removepara|resist|protevil|shield|armor|stoneskin|vestment|mirror|invisibility)/.test(id)){
 let rings=['curelight','cureserious','curecritical','heal'].indexOf(id)+2;
 for(let z of a.targets){
 let p=iso(z),h=z.fig.tall*5.9;
 for(let j=0;j<rings;j++){
 let top=p.y-h*(t+j*.12),rad=(18-j*2)*(1-.5*t);
 c.strokeStyle=/armor|shield|stoneskin|vestment/.test(id)?'#c8ebff':'#ffe9aa';c.lineWidth=1.8;
 c.beginPath();c.ellipse(p.x,top,rad,rad*.48,j*.31,0,tau);c.stroke();
 for(let k=0;k<7;k++){let r=t*tau+k*.9+j;oval(c,'#ffda75',p.x+Math.cos(r)*rad,top+Math.sin(r)*rad*.48,1.6)}
 }
 if(id==='hands'){glow(c,p.x,p.y-h*.55,30,'#ffbc53bf');for(let j=-2;j<=2;j++)line(c,'#ffd996',2,p.x,p.y-14,p.x+j*3,p.y-26+Math.abs(j)*2)}
 }
 }else if(has('fear scare spook sleep command holdmonster holdperson holdpersonc causeblind blindness pwblind pwkill pwstun holyword turn',id)){
 for(let z of a.targets){
 let p=iso(z),top=p.y-z.fig.tall*5.8;
 if(id==='sleep'){for(let j=0;j<14;j++)oval(c,'#ddceff',p.x+Math.sin(j*3.6+t)*17,top+(t-.5)*34-j,1.5)}
 else if(id.includes('hold')){for(let j=0;j<4;j++)line(c,'#e4b662',2,p.x-11,top+8*j,p.x+10,top+8*j)}
 else if(id.includes('blind'))line(c,'#140f25',6,p.x-10,top+5,p.x+10,top+5);
 else{let r=10+23*t;for(let j=0;j<6;j++)line(c,'#ffe3a7',2,p.x+Math.sin(j*tau/6)*r,top+Math.cos(j*tau/6)*r,p.x+Math.sin((j+2)*tau/6)*r,top+Math.cos((j+2)*tau/6)*r)}
 }
 }else if(has('vampiric harm causecritical causeserious causelight slayliving finger destruction disintegrate dispelevil gaze',id)){
 for(let j=0;j<8;j++){
 let w=clamp((t-j*.075)*1.55,0,1);
 let x=to.x+(from.x-to.x)*w,y=to.y+(from.y-to.y)*w-24;
 if(id==='gaze')line(c,'#b2e2cc',1,from.x,from.y-31,x,y);
 else oval(c,'#eb5663',x,y-Math.sin(w*Math.PI)*16,3,2)
 }
 }else if(id){
 let color=/cure|heal|hands|bless/.test(id)?'#9fffb2':/fire|burn|flame|meteor|breath/.test(id)?'#ff7c28':'#c8baff';
 for(let j=0;j<a.area.length;j++){let v=iso(a.area[j]);if(t>=dist(a.u,a.area[j])/16){
 if(/web|blade|ice/.test(id))line(c,color,2,v.x-15,v.y-35,v.x+15*t,v.y,v.x-9,v.y-22);
 else {glow(c,v.x,v.y-10,16+22*t,color+'af');for(let k=0;k<6;k++)oval(c,color,v.x+Math.cos(k+t*6)*16,v.y-34*t+Math.sin(k+t*6)*11,1.7)}
 }}
 }else{c.strokeStyle='#ffdc9899';c.lineWidth=3;c.beginPath();c.arc(from.x,from.y-26,32,-1.6+t,1+t);c.stroke()}
 }
 if(a.p>.56){
 if(!reduceMotion()&&a.p>=.64){
  let p=(a.p-.64)/.36;
  c.save();c.globalAlpha=1-p;
  if(/boulder/i.test(a.wp)){
   for(let j=0;j<17;j++){
    let x=to.x+Math.cos(8*j)*p*(17+j*2),y=to.y-17+Math.sin(8*j)*p*14-(23+j)*Math.sin(p*Math.PI)+p*18;
    poly(c,j%2?'#b6a48a':'#665445',x-3,y+4,x-2,y-4,x+4,y-1,x+3,y+2);
   }
  }else if(/fire|meteor|delayed/i.test(id)){
   for(let cell of a.area){
    let q=iso(cell),d=dist(a.target||a.u,cell),age=clamp(p*1.8-d*.21,0,1);
    if(age<=0)continue;
    glow(c,q.x,q.y-14*age,35,'#ff5019d0');
    for(let j=0;j<7;j++)oval(c,j%3?'#fc9129b5':'#fff09cc9',q.x+Math.cos(11*j)*age*26,q.y-6-(40+18*Math.sin(13*j))*age,5,7+6*age)
   }
  }
  c.restore()
 }
 for(let [z,s] of a.notes){let p=iso(z);c.font='bold 15px Georgia';c.textAlign='center';c.strokeStyle='#200c0b';c.lineWidth=3;c.strokeText(s,p.x,p.y-62-20*a.p);c.fillStyle='#fff0b5';c.fillText(s,p.x,p.y-62-20*a.p)}
 }
 }
 async function perform(u,target,id,wp,area,targets,apply,n=1){
 if(!B)return;
 let a=anim={u,target,id,wp,area,targets,notes:[],n,p:0},done=false,
 ms=(id?680:/boulder/i.test(wp)?850:/mace|club|hammer/i.test(wp)?610:420)*(B.auto?.48:1)*[1,.42,0][speed];
 const start=performance.now();await new Promise(resolve=>{
 function frame(now){a.p=ms?Math.min(1,(now-start)/ms):1;if(!done&&a.p>=.64){done=true;apply();drawer()}
 draw();if(a.p<1)requestAnimationFrame(frame);else{anim=null;resolve()}}
 frame(start)
 })
 }
 function note(z,s){anim?.notes.push([z,s])}
 function save(z,i=4,bonus=0,mental=false){
 let m=gear(z);if(m.magicResist&&d(100)<=m.magicResist){log(z.name+' resists magic.','magic');return true}
 let r=d(20),goal=saves(z.h,mental)[i]-(z.fx.bless?1:0)-(z.fx.prayer||0)-bonus;
 log(z.name+' saves on '+goal+' · '+r+(r>=goal?' saved':' failed'),'dim');return r>=goal
 }
 const immune=(z,k)=>gear(z).immune?.includes(k)||gear(z)['no'+k[0].toUpperCase()+k.slice(1)]||k==='hold'&&(gear(z).freeAction||z.fx.freeaction||gear(z).noParalysis);
 function healing(z,n){if(z.pc){heal(z.h,n);z.hp=z.h.hp}else z.hp=Math.min(z.max,z.hp+n);note(z,'+'+n)}
 function injury(z,n,type='',fatal=false){
 if(z.hp<=-10)return;
 let tr=gear(z);
 if(type&&immune(z,type)){note(z,'Immune');log(z.name+' is immune to '+type+'.');return}
 if(tr.vulnerable?.includes(type))n*=2;
 if((tr.fireproof||z.fx.fireproof)&&type==='fire'||tr.coldproof&&type==='cold'||tr.stormproof&&type==='lightning'||z.fx.resist&&has('fire cold',type))n=Math.floor(n/2);
 if(z.temp){let a=Math.min(z.temp,n);n-=a;z.temp-=a}
 if(n||fatal){delete z.fx.sleep;z.hit=true}
 if(fatal)n=z.hp+10;
 if(z.pc){hurt(z.h,n);z.hp=z.h.hp}else z.hp-=n;
 note(z,fatal?'Slain':'−'+n);log(z.name+' · '+(fatal?'slain':n+' '+type+' damage')+(z.hp<=0?' · fallen':''),z.pc?'bad':'good')
 }
 function ranged(u){return u.pc?stats(u.h).b:u.h.ranged}
 function strikeable(u,z){
 if(!u||!alive(z)||z.pc===u.pc||hidden(z))return false;
 if(adj(u,z))return true;
 let b=ranged(u);return !!b&&dist(u,z)<=b.range[2]*3&&clear(u,z)&&!foes(u).some(v=>adj(u,v))
 }
 function contact(u,z){
 let t=gear(u),g=gear(z);
 if(t.poison&&!immune(z,'poison')&&!save(z,0,t.poison.mod||0)){
 if(t.poison.k==='para')z.fx.hold=3;else if(z.pc){z.h.poison={...t.poison,due:G.time+15+d(15)};log(z.name+' is poisoned!','bad')}
 }
 if((t.paralyze||t.grab||t.swallow)&&!immune(z,'hold')&&!(z.pc&&z.h.race==='elf'&&u.id==='ghoul')&&!save(z,0))z.fx.hold=roll(t.paralyze||t.grab||'1d3')+1;
 if(t.drain&&z.pc&&!g.noDrain&&!save(z,0)){for(let i=0;i<t.drain;i++)drain(z.h);z.hp=z.h.hp;log(z.name+' loses a level!','bad')}
 if(t.petrify&&!save(z,2))injury(z,0,'',true);
 if(t.rust&&z.pc){let id=z.h.eq.armor||z.h.eq.shield;if(id&&!item(id).bonus){delete z.h.eq[slotFor(item(id))];log(item(id).name+' rusts away.','bad')}}
 if(t.web&&!immune(z,'hold')&&!save(z))z.fx.web=3;
 if(t.weaken)z.weak=(z.weak||0)+t.weaken;if(t.slowTouch)z.fx.slow=4;
 if(t.hug)injury(z,roll(t.hug))
 }
 async function attack(u,z,index=0,free=false){
 let a=u.pc?stats(u.h):{},b=z.pc?stats(z.h):{},far=!adj(u,z),w=far?ranged(u):u.pc?a.w:{name:u.fig.gear?.[0]||'claw'},tr=gear(z),tags=z.h.tags||[],r=d(20),off=!far&&a.off&&index===0&&!free,
 back=u.pc&&u.h.cls==='T'&&!far&&(hidden(u)||friends(u).some(v=>v.x===2*z.x-u.x&&v.y===2*z.y-u.y)),
 enemy=u.h.foe&&tags.includes(u.h.foe),bon=Math.max(w.bonus||0,...tags.map(t=>w.vs?.[t]||0)),range=far?dist(u,z)/3:0,
 hit=(u.pc?(far?a.ranged:a.hit):0)+bon-(w.bonus||0)+(free?2:0)+(back?4:0)+(enemy?4:0)-(far?range>w.range[1]?5:range>w.range[0]?2:0:0)+(u.fx.bless?1:0)+(u.fx.prayer||0)+(u.fx.heroism?2:0)-(u.fx.blind?4:0)-(u.weak||0);
 if(u.pc&&has('dwarf gnome',u.h.race)&&tags.some(k=>has('orc goblin kobold',k)))hit++;
 if(!u.pc&&foes(u).some(t=>t.h.cls==='P'&&adj(t,u)))hit--;
 if(gear(u).charge&&u.distance>=4&&!index&&!far)hit+=2;
 let ac=z.pc?b.ac-(far?tr.missileAc||0:0)-(shortRace(z.h)&&'LHG'.includes(u.h.size)?4:0):z.h.ac;
 ac=Math.min(ac,z.fx.shield?4:10,z.fx.armor?6:10)-(z.fx.protevil?2:0)-(z.fx.vestment?3:0)+(z.fx.blind?4:0);
 let need=(u.pc?a.thac0:u.h.thac0)-ac;
 await perform(u,z,'',w.base||w.name,[z],[z],()=>{
 delete u.fx.hidden;delete u.fx.invisible;
 let success=helpless(z)||r===20||r!==1&&r+hit>=need;
 log(u.name+' → '+z.name+' · '+r+(hit?mod(hit):'')+' = '+(r+hit)+' vs '+need+(success?r===20?' · natural 20':' · hit':' · miss'),success?'':'dim');
 if(!success)return note(z,'Miss');
 if(z.fx.mirror&&d(z.fx.mirror+1)>1){z.fx.mirror--;log('A mirror image shatters.');return note(z,'Image')}
 if(z.fx.stoneskin){z.fx.stoneskin--;log('Stoneskin absorbs the blow.','magic');return note(z,'Stone')}
 if(tr.need&&(tr.need==='silver'?!w.silver&&!bon:bon<tr.need)||u.h.tags?.some(k=>z.fx['ward'+k])){log('Weapon has no effect.','bad');return note(z,'Immune')}
 let n=roll(off?'1d6':far?w.dmg:u.pc?'LHG'.includes(z.h.size)?w.dmgL:w.dmg:u.h.atk[index%u.h.atk.length]);
 if(back)n*=Math.min(5,2+Math.floor((u.h.lvl-1)/4));
 n+=u.pc?(far?(w.thrown?a.sd:0)+(a.g.dmg||0)+bon:a.damage+bon-(w.bonus||0)+(enemy?u.h.lvl:0)):0;
 if(tr.half==='all'||tr.half==='blunt'&&!w.blunt)n=Math.ceil(n/2);
 n*=Math.max(1,...tags.map(k=>w.slay?.[k]||1));n=Math.max(1,n-(u.weak||0));
 injury(z,n,'',w.special==='vorpal'&&r===20||w.special==='disrupt'&&tr.undead&&!save(z,0));if(w.special==='leech')healing(u,Math.ceil(n/2));
 if(w.extra&&alive(z))injury(z,roll(w.extra[0]),w.extra[1]);if(!far&&alive(z))contact(u,z)
 })
 }
 function activeSides(){return units().some(z=>z.pc)&&units().some(z=>!z.pc)}
 async function walk(u,path){
 for(let t of path){
 if(!alive(u)||helpless(u)||u.fx.web||!activeSides())break;
 for(let z of foes(u))if(!helpless(z)&&adj(u,z)&&!adj(t,z)&&!u.provoked.has(z)&&!hidden(u)){u.provoked.add(z);await attack(z,u,0,true)}
 if(!alive(u)||helpless(u))break;
 u.moves-=dist(u,t)>1?3:2;u.distance++;u.x=t.x;u.y=t.y;draw();
 if(speed<2)await new Promise(r=>setTimeout(r,B.auto||speed?24:72))
 }}


 function footprint(u,a,p){
 let s=SPELLS[a.id]||a,type=s.type,dx=p.x-u.x,dy=p.y-u.y,d=dist(p,u)||1;
 if(type==='party')return a.id==='prayer'?units():has('holyword slow',a.id)?foes(u):friends(u);
 if(type==='line'||type==='cone')return cells.filter(q=>{
 let x=q.x-u.x,y=q.y-u.y,t=(x*dx+y*dy)/d;
 return t>0&&t<=s.range&&Math.abs(y*dx-x*dy)/d<=(type==='line'?.5:.54*t+.33)&&!solid(q)&&clear(u,q)
 }).sort((x,y)=>dist(u,x)-dist(u,y));
 if(type==='area')return cells.filter(v=>!solid(v)&&dist(v,p)<=s.radius&&clear(p,v));
 if(a.id==='chain')return [p,...foes(u).filter(v=>!adj(v,p)&&dist(v,p)<6&&clear(p,v)).slice(0,4)];
 return [p]
 }
 function legal(u,a,p){
 if(!inside(p)||solid(p))return false;let z=at(p),s=SPELLS[a.id]||a;
 if(a.id==='attack')return strikeable(u,z);
 if(a.id==='bandage')return z?.pc&&!alive(z)&&!z.h.stable&&adj(u,z);
 if(a.id==='hands')return z?.pc&&!u.h.layUsed&&z.hp<z.h.maxhp&&adj(z,u);
 if(s.type==='self'||s.type==='party')return z===u;
 if(dist(u,p)>(s.range===1?1.45:s.range)||!clear(u,p))return false;
 if(has('line cone',s.type))return dist(u,p)>0;
 if(s.type==='area')return true;
 if(s.type==='ally')return z&&z.pc===u.pc&&(a.use?.k==='heal'?z.hp<maxhp(z):a.use?.k==='antidote'?!!z.h.poison:z.pc&&FIELD.includes(a.id)?treatment(z.h,a.id):alive(z)||CURES.includes(a.id));
 return alive(z)&&u.pc!==z.pc
 }
 function affect(u,z,id,l,j,ability){
 let f=z.fx,tr=gear(z),n=k=>roll(Math.min(k,l)+'d6'),mental=()=>save(z,4,0,true),
 state=(k,t,kind=k)=>{if(immune(z,kind)||has('web hold slow',k)&&(tr.freeAction||f.freeaction)){note(z,'Immune');return}f[k]=t;note(z,k)},
 blast=(n,t='',i=4)=>injury(z,save(z,i)?Math.floor(n/2):n,t),
 dieOr=(damage=0,i=4)=>{if(immune(z,'death'))note(z,'Immune');else if(!save(z,i))injury(z,0,'',true);else if(damage)injury(z,damage)};
 if(FIELD.includes(id)){
 if(z.pc){if(treatment(z.h,id)){let old=z.hp;log(treat(z.h,id,l),'magic');z.hp=z.h.hp;note(z,z.hp>old?'+'+(z.hp-old):SPELLS[id].name)}}
 else if(CURES.includes(id))healing(z,roll('2d8+3'));else state(id,8);return
 }
 switch(id){
 case 'magicmissile':if(f.shield)note(z,'Shield');else injury(z,sum(arr(Math.min(5,Math.ceil(l/2)),()=>d(4)+1)));break;
 case 'magicstone':injury(z,roll('3d4+3')*(tr.undead?2:1));break;
 case 'sleep':if(!(z.pc&&d(100)<=({elf:90,halfelf:30}[z.h.race]||0)))state('sleep',5);break;
 case 'burninghands':blast(d(3)+2*l,'fire');break;
 case 'colorspray':if(!mental())state(hd(z)>l?'blind':'stun',3);break;
 case 'spook':case 'scare':case 'fear':if((id!=='scare'||hd(z)<=5)&&!mental())state('fear',4);break;
 case 'mirror':state(id,d(4)+Math.floor(l/3));break;
 case 'web':if(!save(z))state('web',4,'hold');break;
 case 'acidarrow':injury(z,roll('2d4'),'acid');state('acid',1+Math.floor(l/3));break;
 case 'causeblind':case 'blindness':if(!save(z)){state('blind',8);if(z.pc)z.h.fx.blind=true}break;
 case 'fireball':case 'delayed':blast(n(id==='fireball'?10:15),'fire');break;
 case 'lightning':case 'chain':blast(Math.max(1,n(12)-j*(id==='chain'?5:0)),'lightning');break;
 case 'haste':delete f.slow;state(id,5);break;
 case 'slow':if(!save(z)){delete f.haste;state('slow',5)}break;
 case 'holdperson':case 'holdpersonc':case 'holdmonster':if((id==='holdmonster'||z.fig.shape==='humanoid')&&!mental())state('hold',4);break;
 case 'dispel':case 'dispelc':z.fx={};z.temp=0;if(z.pc){delete z.h.fx.armor;delete z.h.fx.strength}break;
 case 'vampiric':{let v=roll(Math.ceil(l/2)+'d6');injury(z,v);healing(u,v);break}
 case 'icestorm':blast(roll('3d10'),'cold');break;
 case 'stoneskin':state(id,d(4)+Math.floor(l/2));break;
 case 'conecold':blast(roll(l+'d4')+l,'cold');break;
 case 'finger':case 'slayliving':dieOr(roll('2d8+1'),0);break;
 case 'disintegrate':case 'fleshstone':dieOr(0,2);break;
 case 'deathspell':if(hd(z)<=8)dieOr();break;
 case 'pwstun':if(z.hp<=90)state('stun',z.hp<=30?5:2);break;
 case 'pwblind':if(z.hp<=100)state('blind',5);break;
 case 'pwkill':if(z.hp<=60&&!immune(z,'death'))injury(z,0,'',true);break;
 case 'meteor':blast(roll('16d6'),'fire');break;
 case 'command':if(!mental())state('hold',2);break;
 case 'causelight':case 'causeserious':case 'causecritical':injury(z,roll(({causelight:'1d8',causeserious:'2d8+1',causecritical:'3d8+3'})[id]));break;
 case 'aid':z.temp=d(8);state('bless',5);break;
 case 'prayer':f.prayer=z.pc===u.pc?1:-1;break;
 case 'removepara':case 'freeaction':for(let k of words('hold stun web slow'))delete f[k];if(id==='freeaction')state(id,10);break;
 case 'protevil10':state('protevil',7);break;
 case 'flamestrike':blast(roll('6d8'),'fire');break;
 case 'harm':injury(z,Math.max(0,z.hp-d(4)));break;
 case 'dispelevil':if(z.h.tags?.some(i=>has('demon devil demons devils evil',i)))dieOr();else injury(z,d(8));break;
 case 'holyword':if(hd(z)<l-7)dieOr();else if(hd(z)<l)state('stun',3);break;
 case 'destruction':dieOr(roll('8d6'));break;
 case 'silence':case 'bladebarrier':case 'stinking':case 'cloudkill':case 'incendiary':fieldEffect(z,id);break;
 case 'breath':blast(roll(ability.dmg),ability.type,ability.save);break;
 case 'gaze':if(!tr.noGaze&&!save(z,ability.save,ability.mod)){if(has('death petrify',ability.k))injury(z,0,'',true);else state(ability.k==='fear'?'fear':'hold',3,ability.k)}break;
 default:state(id,8)
 }}
 const hd=z=>z.h.hd||z.h.lvl;
 function fieldEffect(z,id){
 if(id==='silence')z.fx.silence=2;
 if(id==='stinking'&&!immune(z,'poison')&&!save(z,0))z.fx.nausea=2;
 if(id==='bladebarrier')injury(z,roll('6d6'));
 if(id==='incendiary')injury(z,roll('5d6'),'fire');
 if(id==='cloudkill'&&!immune(z,'poison')){if(hd(z)<5&&!save(z,0))injury(z,0,'',true);else injury(z,roll('2d6'),'poison')}
 }
 async function cast(u,a,p){
 let id=a.id,s=SPELLS[id],area=footprint(u,a,p),targets=area.map(at).filter(Boolean),l=a.lvl||caster(u.h)||u.h.cast?.lvl||hd(u);
 if(id==='sleep'||id==='deathspell'){
 let pool=roll(id==='sleep'?'2d4':'4d20');targets=targets.sort((a,b)=>hd(a)-hd(b)).filter(z=>!immune(z,id==='sleep'?'sleep':'death')&&(pool-=hd(z))>=0)
 }
 let failure=false;
 if(a.index!=null)spend(u.h,a.index);
 else if(s){if(u.pc){u.h.mem[id]--;failure=prayerFail(u.h)}else if(u.spells[id])u.spells[id]--}
 delete u.fx.invisible;delete u.fx.hidden;
 await perform(u,p,id,null,area,targets,()=>{
 if(failure){log(u.name+' · prayer failed','bad');note(u,'Failed');return}
 log(u.name+' · '+(s?.name||a.name||id),'magic');
 if(has('silence stinking cloudkill incendiary bladebarrier',id))B.fields.push({area,id,left:4});
 if(has('dispel dispelc',id))B.fields=B.fields.filter(f=>!f.area.some(x=>area.some(y=>key(x)===key(y))));
 targets.forEach((z,j)=>{
 if(id==='hands'){u.h.layUsed=true;healing(z,u.h.lvl*2)}
 else if(id==='bandage'){z.hp=z.h.hp=0;z.h.stable=true;note(z,'Stable')}
 else if(a.use?.k==='heal')healing(z,roll(a.use.dice));
 else if(a.use?.k==='antidote')z.h.poison=null;
 else if(a.use?.k==='buff'){if(a.use.fx==='strength')z.h.fx.strength=G.time+60;else z.fx[a.use.fx]=6}
 else if(a.ward)z.fx['ward'+a.ward]=8;
 else affect(u,z,id,l,j,a)
 })
 },id==='magicmissile'?Math.min(5,Math.ceil(l/2)):id==='magicstone'?3:1)
 }
 function aim(a){
 let allowed=cells.filter(p=>legal(B.u,a,p));if(!allowed.length){hint('No valid target in range.');return}
 let first=allowed.find(p=>{let z=at(p);return z&&(a.id==='hands'?z===B.u:z.pc!==B.u.pc)})||allowed[0];
 B.aim={...a,allowed,cursor:first};controls()
 }
 function cycle(delta=1){let a=B.aim;a.cursor=a.allowed[(a.allowed.findIndex(p=>key(p)===key(a.cursor))+delta+a.allowed.length)%a.allowed.length];controls()}
 function cancel(){B.aim=null;controls()}
 function confirm(){
 let a=B.aim,p=a.cursor,u=B.u;
 if(!legal(u,a,p)){hint('Invalid target. Choose a highlighted square.');return}
 B.aim=null;if(a.id==='attack')return strike(at(p));choose(()=>cast(u,a,p))
 }
 function picker(items=false){
 let u=B.u,options=[];
 function opt(title,a,desc,off=false){
 let ok=!off&&cells.some(t=>legal(u,a,t));options.push([stack(label(title,'gold'),small(desc+(ok?'':' · No legal target'))),()=>aim(a),!ok])
 }
 if(items)u.h.inv.forEach((id,i)=>{
 let t=item(id),q=t.use;if(!fits(u.h,t))return;
 let a={id:'item',index:i,use:q,name:t.name,type:'ally',range:1,ward:t.ward};
 if(t.ward)opt(t.name,{...a,type:'party'},describe(t));
 if(q?.k==='cast'||t.spell){
 let spells=(t.spell?[t.spell]:q.spells).filter(k=>!FIELDONLY.includes(k));
 if(q?.random&&spells.length)spells=[pick(spells)];
 for(let k of spells)opt(t.name+' · '+SPELLS[k].name,{...a,id:k,lvl:q?.lvl||caster(u.h)},SPELLS[k].desc)
 }else if(q)opt(t.name,a,describe(t))
 });
 else for(let id of keys(u.h.mem).filter(k=>u.h.mem[k]>0).sort((a,b)=>SPELLS[a].lvl-SPELLS[b].lvl||SPELLS[a].name.localeCompare(SPELLS[b].name))){
 let s=SPELLS[id];opt(s.lvl+' · '+s.name+' × '+u.h.mem[id],{id},s.context+' · '+s.type+' · range '+s.range+' · '+s.desc,FIELDONLY.includes(id))
 }
 ask(items?'Use Item':'Cast',options.length?'Choose a power. Confirm its target on the board.':'Nothing available.',options,{body:true,picker:true})
 }
 function turn(u){
 let enemies=foes(u).filter(z=>gear(z).undead).sort((a,b)=>gear(a).undead-gear(b).undead);
 return perform(u,u,'turn',null,enemies,enemies,()=>{
 u.turned=true;let n=roll('2d6'),r=d(20);log('Turn undead · '+r,'magic');
 for(let z of enemies.slice(0,n)){let diff=turnLevel(u.h)-gear(z).undead;if(diff>=5)injury(z,0,'',true);else if(diff>=3||r>=10-diff*3)z.broken=true}
 })
 }
 function changeSpeed(){speed=(speed+1)%3;cameraControls()}
 function cameraControls(){
 $('battlehud').replaceChildren(btn('−',()=>zoom(.82)),btn('+',()=>zoom(1.22)),btn('Fit',()=>fit(true)),btn(['Normal','Fast','Instant'][speed],changeSpeed))
 }
 function auto(){if(B.auto){B.auto=false;controls();return}if(!B.input||B.aim)return;B.auto=true;choose(()=>ai(B.u))}
 function controls(){
 if(!B)return;let u=B.u,a=B.aim,cmd=command;
 if(!u)return;
 let title='Round '+B.round+' · '+u.name+' · '+(u.moves||0)/2+' move · '+(u.attacks??1)+((u.attacks??1)===1?' attack':' attacks');
 $('bearing').textContent=title;
 if(a){
 let targets=footprint(u,a,a.cursor).map(at).filter(Boolean).map(z=>z.name);
 bar([cmd('enter','Confirm','sword',confirm),cmd('tab','Next target','search',cycle),cmd('escape','Cancel','menu',cancel)]);
 hint((SPELLS[a.id]?.name||a.name||a.id)+' · '+(legal(u,a,a.cursor)?targets.join(', ')||'Empty area':'Out of range or invalid')+' · Enter confirms')
 }else if(!B.input){bar(B.auto?[cmd('q','Stop Auto','pause',auto)]:[]);hint(title+' · Resolving')}
 else{
 B.paths=reach(u,u.moves);let h=u.h,t=foes(u),acts=[cmd('a-attack','Attack','sword',()=>aim({id:'attack'}),!t.some(z=>strikeable(u,z))?'No foe in reach or clear missile range.':'')];
 if(!u.used){
 if(slots(h).length)acts.push(cmd('c','Cast','magic',()=>picker(),u.hit?'Concentration broken this round.':u.fx.silence?'Silenced.':!vals(h.mem).some(n=>n>0)?'No ready spells.':''));
 if(turnLevel(h))acts.push(cmd('t','Turn Undead','magic',()=>choose(()=>turn(u)),u.turned?'Already turned this battle.':!t.some(z=>gear(z).undead)?'No undead.':''));
 if(h.cls==='P')acts.push(cmd('l','Lay on Hands','heart',()=>aim({id:'hands'}),h.layUsed?'Spent until rest.':!cells.some(p=>legal(u,{id:'hands'},p))?'No adjacent wounded ally.':''));
 if(h.cls==='T')acts.push(cmd('h','Hide','beast',()=>choose(()=>{if(d(100)<=skills(h).hs){u.fx.hidden=3;log('Hidden.','good')}else log('Hide failed.')}),t.some(z=>adj(u,z))?'An enemy is adjacent.':''));
 acts.push(cmd('u','Use Item','bag',()=>picker(true)),cmd('b','Bandage','heart',()=>aim({id:'bandage'}),!cells.some(p=>legal(u,{id:'bandage'},p))?'No adjacent unstable companion.':''),cmd('f','Flee','play',()=>choose(()=>{u.gone=true;B.escaped.push(u.name)}),!edge(u)?'Reach an edge to flee.':''))
 }
 acts.push(cmd('q','Auto','play',auto),cmd('enter','End Turn','play',()=>choose(()=>{})),cmd('p','Party','party',toggleParty));bar(acts);
 hint(title+' · '+(u.used?'Attack again or end turn.':'Tap a blue tile or a foe.'))
 }draw()
 }
 function strike(z){
 let u=B.u;if(!strikeable(u,z))return hint('No legal attack there.');
 if(!u.used){u.attacks=count(u,!adj(u,z));u.used=true}u.moves=0;
 choose(async()=>{await attack(u,z,u.total-u.attacks);u.attacks--},true)
 }
 function count(u,far){
 let s=u.pc?stats(u.h):{},n=far?ranged(u).rof:u.pc?Math.floor(s.attacks)+(s.attacks%1&&B.round%2===0?1:0)+Number(s.off):u.h.atk.length;
 return u.total=Math.max(1,Math.floor(n*(u.fx.haste||gear(u).haste?2:1)/(u.fx.slow?2:1)))
 }
 function choose(fn,again=false){
 if(!B.input)return;
 let b=B;b.input=false;clearHeld();controls();
 Promise.resolve(fn()).then(()=>{if(B!==b)return;if(again&&B.u.attacks>0&&activeSides()&&alive(B.u)&&foes(B.u).some(z=>strikeable(B.u,z))){B.input=true;controls()}else B.done()})
 }
 async function ai(u){
 let tr=gear(u),ts=foes(u).filter(z=>!hidden(z)).sort((a,b)=>dist(u,a)-dist(u,b));if(!ts.length)return;
 if(!u.pc){
 let powers=[];if(u.breath>0)powers.push({id:'breath',...tr.breath,type:tr.breath.shape==='burst'?'area':tr.breath.shape,radius:2.3,range:tr.breath.len});
 if(tr.gaze&&B.round%2)powers.push({id:'gaze',...tr.gaze,type:'enemy',range:7});
 if(!u.fx.silence&&!u.hit)for(let k in u.spells)if(u.spells[k]>0&&!FIELDONLY.includes(k))powers.push({id:k,lvl:u.h.cast?.lvl||hd(u)});
 for(let a of powers){
 let best=null,score=0,s=SPELLS[a.id]||a;
 for(let p of [...ts,...friends(u)])if(legal(u,a,p)){
 let n=has('self ally party',s.type)?1:sum(footprint(u,a,p).map(at).filter(Boolean).map(z=>u.pc===z.pc?-1:1));
 if(n>score){score=n;best=p}
 }
 if(best){if(a.id==='breath')u.breath--;await cast(u,a,best);return}
 }}
 let z=ts.find(v=>strikeable(u,v));
 if(!z){let path=[...reach(u,u.moves).values()].sort((a,b)=>Math.min(...ts.map(z=>dist(a,z)))-Math.min(...ts.map(z=>dist(b,z)))||a.cost-b.cost)[0];
 if(path)await walk(u,path.path);z=ts.find(v=>strikeable(u,v))}
 if(!alive(u)||!z||helpless(u))return;
 let n=u.used?u.attacks:count(u,!adj(u,z));
 for(let i=0;i<n&&alive(u);i++){let target=ts.find(v=>strikeable(u,v));if(!target)break;await attack(u,target,i)}
 }
 function morale(){
 let left=units().filter(u=>!u.pc);
 if(left.length<=B.startCount/2&&!B.half||!B.leader&&B.units.some(z=>!z.pc&&z.h.leader&&!alive(z))){
 if(left.length<=B.startCount/2)B.half=true;
 B.leader=B.units.some(z=>!z.pc&&z.h.leader&&!alive(z));
 for(let z of left)if(roll('2d10')>z.h.ml){z.broken=true;log(z.name+' breaks!')}
 }}
 async function loop(){
 while(activeSides()&&B.round<150){
 B.round++;log('Round '+B.round,'round');
 let q=units();for(let u of q){u.hit=false;u.init=d(10)+(u.pc?stats(u.h).w.speed:gear(u).slow?20:'SMLHG'.indexOf(u.h.size)*2)-(u.fx.haste?4:0)}
 for(let u of q.sort((a,b)=>a.init-b.init)){
 if(!activeSides())break;
 if(!alive(u)||B.round===1&&(B.surprise==='party'&&u.pc||B.surprise==='enemy'&&!u.pc))continue;
 B.u=u;u.moves=u.fx.web?0:2*Math.ceil(mv(u)/2)*(u.fx.haste||gear(u).haste?2:1)/(u.fx.slow?2:1);u.attacks=u.pc?count(u,false):1;u.provoked=new Set();u.used=false;u.distance=0;
 if(helpless(u))continue;
 if(foes(u).some(v=>gear(v).stench&&adj(v,u))&&!immune(u,'poison')&&!save(u,0))u.fx.nausea=2;
 if(gear(u).blink&&d(4)===1){let spot=pick(dirs.map(v=>step(u,v)).filter(v=>inside(v)&&!at(v)&&!solid(v)));if(spot){u.x=spot.x;u.y=spot.y}}
 controls();
 if(u.broken||u.fx.fear||u.fx.nausea){
 let near=p=>Math.min(p.x,p.y,13-p.x,9-p.y);
 let dest=[...reach(u,u.moves).values()].sort((a,b)=>near(a)-near(b)||a.cost-b.cost)[0];await walk(u,dest.path);
 if(edge(u)&&u.broken){u.gone=true;log(u.name+' fled.')}
 }else if(!u.pc||B.auto)await ai(u);
 else{await new Promise(done=>{B.done=done;B.input=true;controls()})}
 morale();if(speed===2)await new Promise(r=>setTimeout(r,0))
 }
 if(!activeSides())break;
 for(let u of units()){
 if(u.fx.acid)injury(u,roll('2d4'),'acid');
 for(let k in u.fx)if(!has('prayer mirror stoneskin',k)&&--u.fx[k]<=0)delete u.fx[k];
 let t=gear(u);if(t.regen&&alive(u))healing(u,t.regen);
 if(t.aura)for(let z of foes(u))if(adj(z,u))injury(z,roll(t.aura));
 }
 for(let f of B.fields)for(let t of f.area){let z=at(t);if(alive(z))fieldEffect(z,f.id)}
 B.fields=B.fields.filter(f=>--f.left>0);
 if(activeSides())for(let z of B.units)if(z.pc&&!z.h.dead&&!z.gone&&z.hp<=0&&!z.h.stable)injury(z,1)
 }
 return !units().some(u=>u.pc)?B.escaped.length?'fled':'lose':units().some(u=>!u.pc)?'fled':'win'
 }
 async function start(spec){
 clearHeld();v=$('combatCanvas');c=ctx(v);
 B={units:[],escaped:[],startCount:spec.group.length,fields:[],round:0,arena:spec.arena||'dungeon',night:night(),rocks:new Set(),surprise:spec.surprise};
 party().filter(able).forEach((h,i)=>{
 let g=wear(h);
 B.units.push({pc:true,h,hp:h.hp,fig:figForChar(h),name:h.name,x:i<3?3:1,y:[4,3,5][i%3],fx:{mirror:g.mirror||0,hidden:g.invisible||spec.stealth===h.id?3:0,blind:h.fx.blind?6:0}})
 });
 let ordered=[...spec.group].sort((a,b)=>Number(!!(a.h.ranged||a.h.cast))-Number(!!(b.h.ranged||b.h.cast)));
 ordered.forEach(({id,h,fig,name},i)=>{
 let hp=Math.max(1,roll(h.hp)),t=h.traits||{},ranged=h.cast||h.ranged;
 B.units.push({id,h,fig,name,hp,max:hp,pc:false,x:9+Math.floor(i/10)+(ranged&&ordered.length<=10?2:0),y:[4,2,6,3,5,1,7,8,0,9][i%10],fx:{invisible:t.invisible?3:0},spells:{...h.cast?.list},breath:t.breath?.uses||0})
 });
 for(let i=0;i<8;i++){let x=4+d(4),y=d(10)-1;if(y!==4)B.rocks.add(sq(x,y))}
 for(let u of B.units)if(!u.pc&&gear(u).fear)for(let z of foes(u))if(!immune(z,'fear')&&!save(z,4,0,true))z.fx.fear=2;
 view('combatCanvas');$('battlehud').hidden=false;cameraControls();drawer();fit(true);bind();
 let result=await loop(),xp=0,gold=0,left=[],stable=[];
 for(let z of B.units)if(!z.pc&&z.hp<=0){xp+=z.h.xp;gold+=roll(z.h.gold||0);G.bestiary[z.id].slain++}
 for(let h of party())if(!h.dead&&h.hp<=0){
 if(result==='win'){h.hp=0;h.stable=true;stable.push(h.name)}
 else if(result==='fled'){left.push(h.name);h.dead=true;h.hp=-10}
 }
 B=null;cam=ground=anim=null;api.drawer=false;$('battlehud').hidden=true;view(X.m.overland?'overCanvas':'view3d');bar([]);return {result,xp,gold,left,stable}
 }
 function bind(){
 v.oncontextmenu=e=>{e.preventDefault();if(B?.aim)cancel()};
 v.onpointerdown=e=>{if(e.button)return;v.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,px:pan.x,py:pan.y,can:B.input}};
 v.onpointermove=e=>{
 if(!B)return;let p=mouse(e);
 if(drag){let x=e.clientX-drag.x,y=e.clientY-drag.y;if(drag.moved||Math.hypot(x,y)>6){drag.moved=true;pan.x=drag.px+x;pan.y=drag.py+y;fit()}return}
 if(!B.input||e.pointerType==='touch'||!inside(p))return;
 if(B.aim){B.aim.cursor=p;controls()}else{B.hover=p;let z=at(p);if(z)hint(z.name+' · '+z.hp+' / '+maxhp(z)+' HP');draw()}
 };
 v.onpointercancel=()=>drag=null;
 v.onpointerup=e=>{let a=drag;drag=null;if(!B?.input||!a?.can||a.moved)return;let p=mouse(e);if(!inside(p))return;
 if(B.aim){B.aim.cursor=p;if(e.pointerType==='touch'&&B.aim.touched!==key(p)){B.aim.touched=key(p);controls()}else confirm()}
 else move(p)
 }
 }
 function move(p){
 let z=at(p);if(z&&!z.pc)return strike(z);
 let path=B.paths?.get(key(p));if(!path?.path.length)return;
 let u=B.u;B.input=false;walk(u,path.path).then(()=>{if(!alive(u)||helpless(u)||!activeSides())B.done();else{B.input=true;controls()}})
 }
 function keysIn(k,e){
 if(!B||k==='tab'&&!B.aim)return false;
 if(['=','+','-','0'].includes(k)){if(k==='0')fit(true);else zoom(k==='-'?.82:1.22);return true}
 if(k==='q'&&B.auto){auto();return true}
 if(!B.input)return true;
 let i=['w','d','s','a','arrowup','arrowright','arrowdown','arrowleft'].indexOf(k);
 if(i>=0){let p=step(B.aim?.cursor||B.u,dirs[i%4]);if(B.aim){if(inside(p))B.aim.cursor=p;controls()}else move(p);return true}
 if(B.aim){if(k==='escape')cancel();else if(k==='tab')cycle(e.shiftKey?-1:1);else if(k==='enter'||k===' ')confirm();return true}
 if(/^[1-6]$/.test(k)&&party()[+k-1])sheet(party()[+k-1]);else runKey(k===' '?'enter':k);return true
 }
 let api={start,get active(){return !!B},keys:keysIn,resize:()=>fit(),drawer:false};return api
})();
