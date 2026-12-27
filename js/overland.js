
const groundType={'.':['Grassland',1,.05,'plains'],'=':['Road',.5,.035,'road'],'+':['Bridge',.5,.035,'road'],T:['Forest',2,.08,'forest'],n:['Hills',2,.07,'hills'],'%':['Fen',3,.09,'swamp'],'^':['Mountain',0,0],'~':['River',0,0]};
const night=()=>G.time%1440<330||G.time%1440>=1200,ground=c=>groundType[c]||groundType['.'],companyMV=()=>Math.min(...party().filter(able).map(h=>stats(h).mv)),
 travelCost=(c,diagonal=false)=>Math.round(300/companyMV()*ground(c)[1]*(diagonal?1.4:1)*(G.march>=600?1.5:1)),
 siteHere=()=>X.m.sites?.[cell(G.x,G.y)],refuge=()=>siteHere()?.holy||siteHere()?.bed||siteHere()?.home;
const Over=(()=>{
 let canvas,paint,scale,range;
 function init(v){
 canvas=v;v.onclick=e=>{
 let b=v.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
 if(Math.hypot(x,y)<22)return;if(!locked()){let a=Math.atan2(y,x);wildMove(Math.round(Math.cos(a)),Math.round(Math.sin(a)))}
 };v.onpointermove=e=>{let b=v.getBoundingClientRect(),x=Math.round(G.x+(e.clientX-b.left-b.width/2)/scale),y=Math.round(G.y+(e.clientY-b.top-b.height/2)/scale);if(knownAt(x,y)){let t=cell(x,y);hint((X.m.sites[t]?.name||ground(t)[0])+' · '+(ground(t)[1]?travelCost(t)+' min / mile':'Impassable'))}}
 }
 function build(){
 let w=X.w,h=X.h,m=X.m,r=seeded(parseInt(fingerprint(m.name),16));paint=cv(w*44,h*44);
 let c=ctx(paint),at=(x,y)=>m.grid[y]?.[x];c.fillStyle='#958c58';c.fillRect(0,0,w*44,h*44);
 for(let i=0;i<w*h*22;i++){let col=pick(['#38432428','#ffda6e29','#43653743','#67734a38'],r);oval(c,col,r()*w*44,r()*h*44,r()*52,r()*24)}
 for(let pass of [0,1,2])for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=i*44+22,y=j*44+22,k=at(i,j);
 if(pass<2){
 let river=!pass,ok=k=>k&&(river?'~+'.includes(k):'=+'.includes(k)||!!m.sites[k]);if(!ok(k))continue;
 for(let [u,v] of (river?dirs:cardinal))if(ok(at(i+u,j+v))){
 let nx=x+u*44,ny=y+v*44;
 line(c,river?'#535f51':'#726045',river?39:8,x,y,nx,ny);line(c,river?'#386773':'#c4a571',river?33:5,x,y,nx,ny);
 if(river)line(c,'#bbded94f',2,x-5,y-6,nx-6,ny-7)
 }
 continue
 }
 if(k==='+')for(let a=-20;a<22;a+=5)line(c,'#855b37',4,x-7,y+a,x+7,y+a);
 if(k==='^'||k==='n'){
 let b=k==='^'?45:16;for(let u of [0,17,-14]){
 let a=x+u,t=y-b+r()*18;poly(c,'#4a5043',a-28,y+16,a,t,a+32,y+20);poly(c,'#99936b',a-28,y+16,a,t,a+4,t+14,a-7,y+15);
 if(k==='^')poly(c,'#dfdbba',a-9,t+17,a,t,a+10,t+18,a+2,t+12,a-3,t+18)
 }}
 if(k==='T')for(let l=0;l<19;l++)pine(c,x+r()*54-27,y-8+l*1.85,20+r()*21,pick(['#193d33','#355235','#284333'],r),r);
 if(k==='%')for(let l=0;l<12;l++){let a=x+r()*44-22,b=y+r()*44-22;oval(c,'#475c42',a,b,7,2);line(c,'#524d27',2,a,b,a-2,b-7)}
 if(m.sites[k]){
 let s=m.sites[k];oval(c,'#342b2188',x,y+8,20,7);
 if(has('castle tower village hut ruin',s.icon))castle(c,x,y+5,s.icon==='castle'?.19:.115,r);
 else if(s.icon==='menhir')poly(c,'#d6d0aa',x-6,y+8,x-5,y-20,x+4,y-24,x+6,y+8);
 else poly(c,'#743422',x-17,y+8,x,y-18,x+20,y+8)
 }
 }
 grain(c,r,25)
 }
 function reveal(){
 let k=cell(G.x,G.y);range=(night()?2.2:4.2)+(k==='n'?2:k==='T'||k==='%'?-1.2:0);
 for(let y=0;y<X.h;y++)for(let x=0;x<X.w;x++)if('=+'.includes(cell(x,y))||dist(G,{x,y})<=range)mark(x,y)
 }
 function draw(c,t,ox,oy,full=false){
 let w=c.canvas.width,h=c.canvas.height;c.fillStyle='#121923';c.fillRect(0,0,w,h);
 c.drawImage(paint,ox,oy,t*X.w,t*X.h);
 let time=G.time%1440;c.fillStyle=night()?'#0d164689':time>1050?'#d6501c36':'#ffeeb510';c.fillRect(0,0,w,h);
 for(let y=0;y<X.h;y++)for(let x=0;x<X.w;x++){
 let d=dist(G,{x,y});if(!knownAt(x,y)||!full&&d>range){
 c.fillStyle=!knownAt(x,y)?'#121923':'#0d10265c';c.fillRect(Math.floor(ox+x*t),Math.floor(oy+y*t),Math.ceil(t+1),Math.ceil(t+1))
 }}
 for(let [l,s] of entries(X.m.sites)){
 let p=siteXY(X.m,l);if(!knownAt(p.x,p.y))continue;
 let x=ox+(p.x+.5)*t,y=oy+(p.y+.5)*t;
 if(full)diamond(c,x,y,t*.31,'#ffc26e');
 if(!full||w>600){c.font='bold '+(full?19:24)+'px Georgia';c.textAlign='center';c.strokeStyle='#141414';c.lineWidth=5;c.strokeText(s.name,x,y+t*.58);c.fillStyle='#fff0c9';c.fillText(s.name,x,y+t*.58)}
 }
 let x=ox+(G.x+.5)*t,y=oy+(G.y+.5)*t;oval(c,'#201d25',x,y,t*.28);oval(c,'#f3d05c',x,y,t*.21);
 if(!full){drawFig(c,figForChar(party().find(able)||party()[0]),x,y,t*.67);line(c,'#e7bc79',3,x-19,y,x-19,y-90);poly(c,'#ab3421',x-19,y-88,x+27,y-76,x-19,y-65);c.fillStyle='#ffda92';c.textAlign='center';c.font='26px Georgia';c.fillText('N',w-50,45);diamond(c,w-50,70,15,'#f3ca73')}
 }
 function render(x=G.x,y=G.y){
 canvas.width=canvas.clientWidth*1.6;canvas.height=canvas.clientHeight*1.6;scale=66;let t=scale*1.6;
 draw(ctx(canvas),t,canvas.width/2-(x+.5)*t,canvas.height/2-(y+.5)*t)
 }
 return {init,build,reveal,render,draw}
})();
function randomWild(minutes,c,camp=false){
 let m=X.m,b=ground(c),rate=b[2]*(m.encRate??1)*(night()?1.5:1),table=(m.enc?.[c]||m.enc?.['.']||[]).filter(e=>(!e.night||night())&&(!e.day||!night())&&(!camp||!e.pass));
 if(table.length&&Math.random()<1-Math.pow(1-rate,minutes/60))return {...weighted(table),arena:b[3]}
}
function wildMove(dx,dy){
 if(X.busy){X.queue=()=>wildMove(dx,dy);return}
 let x=G.x+dx,y=G.y+dy,t=cell(x,y);if(!ground(t)[1]||x<0||y<0||x>=X.w||y>=X.h)return hint('Impassable ground.');
 let prev={x:G.x,y:G.y},minutes=travelCost(t,dx&&dy);G.x=x;G.y=y;
 if(G.march<600&&G.march+minutes>=600)log('Ten hours on foot. The company is weary.','bad');
 G.march+=minutes;tick(minutes);Over.reveal();
 animateStep(165,k=>Over.render(prev.x+k*dx,prev.y+k*dy),()=>{
 redraw();if(!party().some(able))return defeat();
 if(siteHere())visitSite();else{let e=randomWild(minutes,t);if(e)wildEncounter(e,prev);else if(pile().length)offerPile()}
 })
}
function wildEncounter(e,prev){
 if(e.pass){if(e.pass==='merchant')ask('A passing merchant','A mule train has stopped to water.',[['Trade',()=>shop(SHOPS[0].store,'Traveling goods')]],{back:'Pass by'});else rumor();return}
 let group=rosterFor(e),ranger=party().some(h=>able(h)&&h.cls==='R'),bad=d(10)<=3,good=d(10)<=(ranger&&ground(cell(G.x,G.y))[3]!=='road'?5:3),surprise=bad===good?'':bad?'party':'enemy',
 escape=surprise==='enemy'?100:clamp(50+6*(companyMV()-Math.min(...group.map(a=>a.h.mv)))+('Tn'.includes(cell(G.x,G.y))?10:0)+(ranger?10:0),5,95),
 battle=()=>battleEvent(e,group,null,prev,surprise),actions=[[surprise==='enemy'?'Ambush':'Fight',battle]];
 if(surprise!=='party')actions.push(['Evade · '+escape+'%',()=>{if(d(100)>escape)return battle();tick(30);G.march+=30;log('You slip away.');redraw()}]);
 if(!surprise&&(e.toll||group.some(a=>a.fig.shape==='humanoid')))actions.push(['Parley',()=>{
 let v=roll('2d10')+Math.max(...party().filter(able).map(reaction));
 if(e.toll&&v>=9){let n=roll('3d6');ask('A road toll','They demand '+n+' gp.',[['Pay',()=>{G.gold-=n;redraw()},G.gold<n],['Fight',battle]],{required:true})}
 else if(v>=13){redraw();message('Passage granted','The patrol stands aside.')}else battle()
 }]);
 staged(group);ask('On the road',stack(para(surprise==='party'?'Surprised! The enemy moves first.':surprise?'You spot them first.':'Figures gather fifty feet away.'),encounterCards(group)),actions,{required:true,panel:'encounter'})
}
function visitSite(){
 let s=siteHere();if(!s)return;
 let l=cell(G.x,G.y),flag='site:'+G.map+':'+l,done=G.flags[flag],actions=[];
 if(s.home)actions.push(['Enter '+s.name,()=>goHub()]);
 if(s.enter)actions.push(['Enter',()=>{if(s.needQuest&&!deed(s.needQuest))return message(s.name,s.needText||'The way is blocked.');enter(...s.enter)}]);
 if(s.fight&&!done){
 let group=rosterFor(s.fight);actions.push(['Approach',()=>challenge(s.fight,group,flag,{x:G.x,y:G.y})],['Scout',()=>message(s.name,stack(para(s.fight.scout||'The path is defended.'),encounterCards(group)),visitSite)])
 }
 if(s.cache&&!done)actions.push(['Search',()=>collect(s.cache,flag)]);
 if(s.holy&&!done){G.flags[flag]=true;party().forEach(h=>award(h,s.xp||25));log('Blessing received. Safe to rest.','good');autosave()}
 if(s.heal)actions.push(['Seek healing',()=>{G.flags[flag]=G.time;party().forEach(h=>{heal(h,h.maxhp);h.poison=null});redraw();message(s.name,'The living are healed.');autosave()},!!done&&G.time-done<10080]);
 if(s.shop)actions.push(['Trade',()=>shop(list(s.shop)?s.shop:SHOPS[0].store,s.name)]);
 if(s.bed||s.holy)actions.push(['Rest',()=>restDialog(!!s.bed)]);
 if(s.hamlet)actions.push(['Gossip',rumor],['Save',()=>slotsDialog(true)]);
 if(s.reveal){revealSite(s.reveal);redraw()}
 ask(s.name,(done&&s.after)||s.text||s.fight?.text||'The road goes on.',actions,{back:'Leave'})
}
