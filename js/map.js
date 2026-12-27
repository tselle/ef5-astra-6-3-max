
function diamond(c,x,y,r,col){poly(c,col,x-r,y,x,y-r,x+r,y,x,y+r)}
const cell=(x,y)=>X.g[y]?.[x]||'#',knownAt=(x,y)=>x>=0&&y>=0&&x<X.w&&y<X.h&&!!G.seen[G.map][y*X.w+x],
 mark=(x,y)=>{if(x>=0&&y>=0&&x<X.w&&y<X.h)G.seen[G.map][y*X.w+x]=1},eventKey=k=>G.map+':'+k,trapKey=(x,y)=>'trap:'+G.map+':'+sq(x,y);
function reveal(){
 if(X.m.overland)return Over.reveal();
 let [dx,dy]=dirs[G.dir];for(let j=-1;j<=7;j++){
 for(let i=-1;i<=1;i++)mark(G.x+dx*j-dy*i,G.y+dy*j+dx*i);
 if(j>0&&opaque(G.x+dx*j,G.y+dy*j))break
 }}
function describeCell(x,y){
 let k=cell(x,y),m=X.m,e=m.ev?.[k],s=m.locs?.[k],bag=G.ground[G.map]?.[sq(x,y)];
 if(bag?.length)return bag.map(i=>item(i)?.name).join(', ');
 if(m.overland)return m.sites[k]?.name||ground(k)[0];
 if(G.flags[trapKey(x,y)]==='found')return m.traps[sq(x,y)]+' trap';
 if(e&&!G.flags[eventKey(k)]){
 if(e.t==='chest')return 'Unopened chest';if(e.t==='enc'&&G.flags['seen:'+eventKey(k)])return e.mons.map(([i])=>MONSTERS[i].name).join(', ')
 }
 if(s)return moduleNow().names[s]||s;
 if(m.stairs?.[k])return 'Stairs · '+MAPS[m.stairs[k][0]].name;
 return ({'#':'Wall',H:'House',B:'House',T:'Tree',F:'Fountain',G:'Gate · '+(MAPS[m.exit?.[0]]?.name||''),D:'Door',L:'Locked door',S:'Wall',',':'Grass'})[k]||(m.outdoor?'Street':'Passage')
}
function drawMap(canvas,full=false){
 let c=ctx(canvas),w=canvas.width,h=canvas.height,m=X.m,t=Math.min((w-20)/X.w,(h-20)/X.h),x0=(w-X.w*t)/2,y0=(h-X.h*t)/2,labels=[];
 if(m.overland)Over.draw(c,t,x0,y0,true);
 else{
 c.fillStyle='#10141b';c.fillRect(0,0,w,h);
 for(let y=0;y<X.h;y++)for(let x=0;x<X.w;x++){
 if(!knownAt(x,y))continue;
 let k=cell(x,y),a=x0+x*t,b=y0+y*t,u=a+t/2,v=b+t/2,e=m.ev?.[k];
 c.fillStyle=({'#':'#444552',S:'#444552',B:'#673f39',H:'#6c4d39',D:'#a57740',L:'#bd5c30',F:'#659fae',G:'#deb156',T:'#2e4934',',':'#536346','<':'#f8d589','>':'#f8d589'})[k]||(m.locs?.[k]?'#eabb69':'#877b69');c.fillRect(a,b,t-.9,t-.9);
 if(!G.flags[eventKey(k)]&&e){if(e.t==='chest'){c.fillStyle='#ffd66a';c.fillRect(u-t*.3,v-t*.23,t*.6,t*.46)}
 if(e.t==='enc'&&G.flags['seen:'+eventKey(k)])diamond(c,u,v,t*.45,'#f65c51')}
 if(G.flags[trapKey(x,y)]==='found'){line(c,'#eb703e',3,a,b,a+t,b+t);line(c,'#eb703e',3,a+t,b,a,b+t)}
 if(G.ground[G.map]?.[sq(x,y)])diamond(c,u,v,t*.3,'#fc74c7');
 if(/[1-9G<>]/.test(k)){c.textAlign='center';c.fillStyle='#281e19';c.font='bold '+t*.73+'px Georgia';c.fillText(k,u,v+t*.27);if(full)labels.push([u,v,describeCell(x,y)])}
 }
 let used=[];for(let [x,y,s] of labels){c.font='bold 24px Georgia';let wid=c.measureText(s).width+28,u=clamp(x,wid/2,w-wid/2),v=y>90?y-44:y+50;
 while(used.some(([a,b,d])=>Math.abs(a-u)<(d+wid)/2&&Math.abs(b-v)<34))v+=35;
 used.push([u,v,wid]);c.fillStyle='#100f18ed';c.fillRect(u-wid/2,v-22,wid,32);c.fillStyle='#ffdda0';c.fillText(s,u,v)}
 c.save();c.translate(x0+(G.x+.5)*t,y0+(G.y+.5)*t);c.rotate(G.dir*Math.PI/2);oval(c,'#191821',0,0,t*.53);poly(c,'#b8efff',0,-t*.47,t*.38,t*.36,0,t*.21,-t*.38,t*.36);c.restore()
 }
 canvas.onpointermove=e=>{let r=canvas.getBoundingClientRect(),s=Math.min(r.width/w,r.height/h),x=Math.floor(((e.clientX-r.left-(r.width-w*s)/2)/s-x0)/t),y=Math.floor(((e.clientY-r.top-(r.height-h*s)/2)/s-y0)/t),text=knownAt(x,y)?describeCell(x,y):'Unexplored';if(full)$('maphover').textContent=text;else hint(text)}
}
function survey(){
 let p=panel(X.m.name,{panel:'map',wide:true}),v=cv(1840,1100),b=para('Position · '+G.x+', '+G.y+' · '+facing(),'gold');b.id='maphover';v.id='survey';drawMap(v,true);
 p.body.append(v,b,para(X.m.overland?'◆ Place     ● Company     North is up':'▲ Party     ◆ Red · Seen foes     ■ Gold · Chest or service     ◆ Pink · Gear     × Trap     G · Gate     < > Stairs     Brown · Door     Orange · Lock','legend'));p.leave()
}

