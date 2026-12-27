
const tau=Math.PI*2,cv=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c},
 ctx=c=>c.getContext('2d');
function poly(c,col,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)c.lineTo(p[k],p[k+1]);c.closePath();c.fillStyle=col;c.fill()}
function line(c,color,w,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function oval(c,color,x,y,a,b=a,angle=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),angle,0,tau);c.fill()}
function grad(c,a,b,x,y,...cl){let g=c.createLinearGradient(a,b,x,y);cl.forEach((v,i)=>g.addColorStop(i/(cl.length-1),v));return g}
function glow(c,x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');oval(c,g,x,y,r)}
function grain(c,r,mag){
 let o=c.getImageData(0,0,c.canvas.width,c.canvas.height),a=o.data;
 for(let i=0;i<a.length;i+=4){let n=(r()-.5)*mag;for(let j=0;j<3;j++)a[i+j]+=n}c.putImageData(o,0,0)
}
function pine(c,x,y,h,color,r){
 line(c,color,h*.019,x,y,x,y-h);for(let i=0;i<24;i++){
 let a=i/27,w=h*(.018+a*.16)*(.55+r()*.5),v=y-h+h*a;
 for(let s of [-1,1])poly(c,color,x,v-h*.05,x+s*w*.7,v+h*.049,x+s*w,v+h*.05,x+s*w*.54,v+h*.09,x+s*w*.68,v+h*.097,x,v+h*.085)
 }}
function castle(c,x,y,s,r,lit=true){
 c.save();c.translate(x,y);c.scale(s,s);
 const dark='#151828',blue='#222235',sun='#844940';
 function tower(x,y,w,h,cap=true){
 let l=x-w/2,b=y-h;
 c.fillStyle=grad(c,l,0,l+w,0,sun,'#423044',blue,dark);c.fillRect(l,b,w,h);
 for(let i=0;i<h;i+=6)line(c,'#0f112527',1,l,b+i,l+w,b+i);
 for(let i=0;i<w*h/90;i++){c.fillStyle='#10132433';c.fillRect(l+r()*(w-5),b+r()*h,5,3)}
 for(let i=0;i<h-18;i+=21)for(let k=6;k<w;k+=10){
 let u=l+k,v=b+10+i;let on=lit&&r()>.55;line(c,on?'#ffb66a':dark,2,u,v,u,v+5);
 if(on)glow(c,u,v+2,10,'#ff752759')
 }
 for(let v of [b,b+5,y-12]){line(c,dark,3,l-2,v,l+w+2,v);line(c,'#986052',1,l-2,v-2,x,v-2)}
 if(cap){
 let t=b-w*(1.2+r()*.9);
 poly(c,dark,l-6,b,x-4,t+w*.65,x,t,x+5,t+w*.7,l+w+6,b);
 poly(c,'#5b3741',l-6,b,x-4,t+w*.65,x,t,x-2,b-4);
 line(c,'#c26a4c',1,l-6,b,x-4,t+w*.65,x,t);line(c,dark,1.6,x,t,x,t-16);
 if(r()<.5)poly(c,'#9a3527',x,t-16,x-14,t-14,x-35,t-19,x-19,t-10,x-10,t-6,x,t-8)
 }else for(let k=0;k<w;k+=7){c.fillStyle=blue;c.fillRect(l+k,b-6,4,6)}
 }
 tower(-45,-55,27,111);tower(33,-76,24,125);tower(1,-38,48,192);tower(0,-96,63,32,false);
 tower(-18,-50,21,125);tower(60,-24,26,93);tower(-79,-24,22,77);tower(30,-16,50,77,false);
 tower(-37,6,69,66,false);tower(6,10,31,97);tower(85,18,38,67);tower(-100,13,32,66);
 tower(1,40,230,45,false);tower(-63,44,25,68);tower(55,44,27,71);
 c.restore()
}
// Small landmarks share the skyline renderer, with their own decoration stream.
function vignetteLandmark(c,kind,r){
 const stone='#242036',wall=grad(c,-140,0,120,0,'#955041','#53313c','#292233','#16182a'),
 tile=grad(c,-130,-180,60,-120,'#a75336','#682934','#351f31');
 function masonry(x,y,w,h){
  c.fillStyle=wall;c.fillRect(x,y,w,h);
  for(let j=y;j<y+h;j+=9){
   line(c,'#090c1c42',1.5,x,j,x+w,j);
   for(let k=x+r()*19;k<x+w;k+=19)line(c,'#11101f46',1,k,j,k,j+9)
  }
  line(c,'#ffbc7559',2,x+1,y,x+1,y+h)
 }
 function arch(x,y,w,h,lit){
  c.fillStyle=lit?'#ffbf69':'#111426';c.beginPath();c.moveTo(x-w,y);
  c.lineTo(x-w,y-h+w);c.arc(x,y-h+w,w,Math.PI,2*Math.PI);c.lineTo(x+w,y);c.fill();
  c.strokeStyle='#cb8c5a83';c.lineWidth=2;c.stroke();
  if(lit){glow(c,x,y-h*.45,w*3.7,'#ff7d3387');line(c,stone,2,x,y-h,x,y);line(c,stone,2,x-w,y-h*.5,x+w,y-h*.5)}
 }
 if(kind===0){
  // The brewhouse, with a tall cold chimney and light behind the shutters.
  masonry(41,-267,27,181);masonry(37,-273,35,11);
  masonry(-91,-126,182,160);
  poly(c,wall,-89,-126,-24,-207,10,-124);
  poly(c,tile,-33,-211,58,-211,114,-116,17,-116);
  for(let i=0;i<9;i++)line(c,'#2b1c2866',2,-29+i*5.2,-209+i*10,58+i*6,-209+i*10);
  line(c,stone,11,-104,-113,-29,-211,19,-117,111,-117);
  for(let i of [-85,-53,-18,13,51,88])line(c,stone,6,i,-119,i,14);
  for(let y of [-116,-63,-7])line(c,stone,6,-91,y,91,y);
  for(let i of [-70,-35,-2,32,69])arch(i,-72,8,32,true);
  arch(-31,9,16,57,false);arch(-31,-136,8,23,true);
  for(let i of [-68,31,69])arch(i,-19,9,29,true);
  for(let x of [-125,91])pine(c,x,29,70+r()*82,'#101323',r)
 }else if(kind===1){
  // Ruined abbey and the tracery of a sun window.
  masonry(-94,-152,188,182);poly(c,wall,-82,-150,-3,-237,89,-150);
  for(let [x,y] of [[-102,-220],[66,-273]]){
   masonry(x,y,45,-y+20);arch(x+23,y+52,11,38,true);
   for(let i=0;i<4;i++)masonry(x+i*11,y-8-r()*16,9,24)
  }
  line(c,'#1a1524',7,-65,-161,-4,-239,61,-174);
  arch(0,11,23,92,false);oval(c,'#ffcc7e',0,-143,37);
  for(let i=0;i<14;i++)line(c,stone,4,0,-143,Math.sin(i*tau/14)*38,-143+Math.cos(i*tau/14)*38);
  oval(c,stone,0,-143,13);glow(c,0,-143,69,'#ff86265e');
  for(let x of [-45,45])arch(x,-15,9,71,true)
 }else if(kind===2){
  // Ribbed stone gate set into the face of the barrow.
  for(let i=0;i<54;i++){
   let x=r()*348-174,y=-75-r()*138+Math.abs(x)*.55;
   poly(c,grad(c,x-37,0,x+31,0,'#777989','#424456','#202136'),x-41,y+52,x-8,y,x+14,y-5,x+45,y+64,x+48,38,x-54,46)
  }
  masonry(-84,-137,168,173);masonry(-93,-150,186,17);
  for(let x of [-74,49]){masonry(x,-213,27,239);poly(c,stone,x-3,-213,x+6,-255,x+19,-238,x+32,-213)}
  for(let i=0;i<5;i++)arch(0,20,62-i*7,142-i*9,false);
  for(let x of [-63,63]){oval(c,'#ddffff',x,-76,4,10);glow(c,x,-76,44,'#6fcaffbc')}
  line(c,'#a9ecfc',3,-9,-146,0,-128,10,-146,0,-158,0,-128)
 }else if(kind===3)castle(c,0,0,1,r);
 else{
  for(let i=0;i<16;i++)pine(c,r()*350-175,18,90+r()*140,'#1a1a29',r);
  for(let i=-2;i<3;i++){let x=i*42,h=195-Math.abs(i)*23+r()*34;
   masonry(x-9,-h,18,h+26);poly(c,wall,x-9,-h,x-3,-h-21,x+9,-h);
   line(c,'#fac870',2,x-5,-h+22,x,-h+10,x+5,-h+22,x,-h+38,x,-h+10);glow(c,x,-h+20,26,'#ff802883')
  }
 }
}
// The same seeded mountain landscape is painted at the actual display aspect.
function landscape(canvas,seed=411,card=false){
 let c=ctx(canvas),r=seeded(seed),h=1000,w=canvas.width/canvas.height*h,pink=card?['#b05736','#73576b','#577c99','#824350'][seed%4]:'#bd5240';
 c.save();c.scale(canvas.height/h,canvas.height/h);
 c.fillStyle=grad(c,0,0,0,770,'#050b1c','#162338','#36425b','#81505a',pink,'#ffad62','#f9c281');c.fillRect(0,0,w,h);
 let sun=w*.212,sy=637;
 glow(c,sun,sy,480,'#ff903183');glow(c,w*.78,550,310,'#f7784355');
 for(let i=0;i<w*.64;i++){
 let x=r()*w,y=r()*448,a=r();oval(c,'rgba(246,224,181,'+a*.78+')',x,y,.25+r()*.94);
 if(i%46===0){glow(c,x,y,10,'#addbfc6b');line(c,'#fff1e0ad',.75,x,y-4,x,y+4)}
 }
 // Scattered light along long banks of cloud.
 for(let i=0;i<93;i++){
 let x=r()*w,y=195+r()*430,len=35+r()*240;
 for(let k=0;k<46;k++){
 let u=r()*2-1,v=y-(1-u*u)*r()*len*.12;
 oval(c,k<33?'#16192d14':'#ff916e0c',x+u*len,v+(k<33?-3:5),len*r()*.45+4,2+r()*len*.036)
 }}
 glow(c,sun,sy,170,'#ffdb75dd');oval(c,'#fff1b1',sun,sy,52);
 function ridge(y,amp,tint,lit,trees){
 let a=[],v=0,step=2;for(let x=-1;x<w+step;x+=step){
 v=.93*v+(r()-.5)*10;
 let height=y-amp*(.36*Math.cos(x*.012+seed*y)+.4*Math.sin(x*.006+seed)+.2*Math.cos(x*.023+y)+.08*Math.sin(x*.056))+v;
 a.push([x,height])
 }
 let path=a.flat();poly(c,grad(c,0,y-amp,0,y+amp,tint,lit),...path,w,h,0,h);
 for(let i=1;i<a.length;i++){
 let [x,v]=a[i],b=a[i-1][1],len=r()*amp;
 if(trees&&r()<.59)pine(c,x,v+8,trees*(.2+r()*.8),tint,r);
 if(b<v)poly(c,'#ffbe8919',x-2,b,x,v,x+len*.62,v+len)
 }
 }
 ridge(605,106,'#7a4950','#ca6d52');ridge(665,106,'#513747','#c76d5b');ridge(678,83,'#343044','#935363',15);
 for(let i=0;i<20;i++)oval(c,'#e8906022',r()*w,705+r()*54,r()*w/4,4+r()*7);
 ridge(764,76,'#202235','#422e40',31);
 let tx=w*(card?.5:.813),ty=card?686:611,scale=card?1.55:Math.min(w/1220,1.12);
 if(card){
  let kind=/^E[0-3]$/.test(card.code)?card.index:(card.index+seed%4)%5;
  c.save();c.translate(tx,ty);c.scale(scale,scale);vignetteLandmark(c,kind,seeded(seed+15));c.restore()
 }else castle(c,tx,ty,scale,r);
 let jag=[];
 for(let x=-1;x<w+8;x+=5){
 let t=(x-tx)/scale,y=ty+scale*(12+Math.pow(Math.abs(t)*.002,1.7)*450)+r()*16;
 jag.push(x,Math.min(y,818))
 }
 poly(c,'#171a29',...jag,w,1000,0,1000);
 for(let i=0;i<jag.length;i+=2){
 let x=jag[i],y=jag[i+1];poly(c,x<tx?'#56334269':'#1014249c',x-9,y+5,x+8,y,x-10,y+30+r()*160);
 if(Math.abs(x-tx)>130*scale&&r()<.5)pine(c,x,y+17,r()*75+18,'#191a28',r)
 }
 for(let i=0;i<w/32;i++){let x=r()*w,y=788+r()*27;glow(c,x,y,11,'#fd742e78');oval(c,'#ffb762',x,y,1.7)}
 c.fillStyle=grad(c,0,812,0,1000,'#624153','#162337','#0b1020');c.fillRect(0,812,w,190);
 for(let y=812;y<1000;y+=1.5)for(let i=0;i<w/28;i++){
 let x=r()*w;c.fillStyle=Math.abs(x-sun)<r()*128?'#faba8066':r()<.5?'#1116224a':'#98707a30';c.fillRect(x,y,r()*45,1.4)
 }
 for(let side of [0,1]){
 c.save();if(side){c.translate(w,0);c.scale(-1,1)}
 let a=[];
 for(let x=0;x<w*.54;x+=7){
 let y=705+350*Math.pow(x/(w*.55),.64)+r()*24;
 a.push(x,y);if(r()<.55)pine(c,x,y+6,22+r()*126*(1-x/(w*.53)),'#0c111c',r);
 }
 poly(c,'#0a0d16',...a,0,1040);
 for(let j=0;j<9;j++)pine(c,r()*w*.11,980,110+r()*605,'#070a12',r);
 c.restore()
 }
 for(let i=0;i<9;i++){let x=w*.14+r()*w*.18,y=410+r()*100,b=r()*9+4;line(c,'#261f2b',1.9,x-b,y-b*.36,x-b*.4,y-b*.4,x,y,x+b*.4,y-b*.6,x+b,y-b*.75)}
 if(card){
  let tints=['#de6c111a','#8941aa28','#3f8ec66b','#a9442633','#379e950e'];
  c.fillStyle=tints[card.index%5];c.fillRect(0,0,w,h)
 }
 c.restore();grain(c,r,10)
}
function figForChar(h){return {pc:true,shape:'humanoid',like:h.race,tall:shortRace(h)?4.3:5.95,cls:h.cls,colors:{main:h.color,second:'#54423a'},gear:[item(h.eq.melee)?.base||'fist',h.eq.shield?'shield':'',h.eq.armor?'mail':'',h.cls==='M'?'hat':''],hair:({F:'#59372a',P:'#d7a553',T:'#a35c35',C:'#865035',M:'#d7cfbd',R:'#48261e'})[h.cls]}}
function drawFig(c,f,x,y,h,face=1,pose={}){
 let a=f.colors?.main||'#917863',b=f.colors?.second||'#644239',gear=f.gear||[],s=f.shape,k=f.like||'',skin=f.pc?'#d59c75':a,u=pose.swing||0,
 metal=gradLocal(),dark='#211c22',gold='#dba84a';
 function gradLocal(){return '#bdc3c2'}
 c.save();c.translate(x,y);c.scale(h/100*face,h/100);c.lineCap='round';c.lineJoin='round';
 function ball(col,x,y,w,h,angle=0){
 let g=c.createRadialGradient(x-w*.33,y-h*.45,.08,x,y,Math.max(w,h)*1.14);
 g.addColorStop(0,col);g.addColorStop(.42,col);g.addColorStop(1,'#18151d');
 oval(c,g,x,y,w,h,angle);oval(c,'#ffdc9a2e',x-w*.22,y-h*.48,w*.57,h*.19,angle)
 }
 function limb(col,w,...p){line(c,'#171622',w+1.7,...p);line(c,col,w,...p);line(c,'#ffdfae46',w*.2,...p.map((v,i)=>v-(i%2?w*.2:0)))}
 if(s==='humanoid'){
 let bulky=/grull|ogre|giant|dwarf|troll/i.test(k),m=bulky?1.33:1,robe=f.cls==='M'||/witch|malvek|vharra/i.test(k),z=gear.includes('hat')?12:gear.includes('crown')?6:0;
 c.scale(m,1-z/100);
 poly(c,a,-14,-76,12,-73,16,-14,-28,-10);poly(c,'#120f1c99',-14,-76,12,-73,16,-14,-28,-10);
 for(let d of [-1,1]){let j=10*d+3;limb(b,9,d*6,-43,j,-24,d*12,-7);limb('#392926',9,j,-21,d*12,-5,d*12+5,-4);line(c,gold,1,j-4,-20,j+4,-21)}
 if(robe){poly(c,a,-10,-50,10,-50,21,-4,-20,-5);for(let j=-12;j<16;j+=6)poly(c,'#1a192557',0,-50,j,-5,j+3,-5)}
 let shift=4*u;c.translate(shift,0);
 limb(skin,8,-12,-70,-20,-55,-16,-42);
 ball(gear.includes('mail')?'#777f8b':b,0,-59,14,21);
 if(gear.includes('mail'))for(let j=0;j<7;j++)for(let i=-3;i<=3;i++)oval(c,'#e1d6bd6b',i*3+(j%2),-70+j*3,1,.6);
 poly(c,a,-15,-74,2,-78,15,-72,5,-49,-3,-51);
 poly(c,'#251b233f',-3,-51,2,-78,6,-62,4,-49);
 limb('#463026',5,-11,-46,11,-47);ball(gold,4,-46,3,3);
 for(let d of [-1,1])ball(gear.includes('mail')?metal:a,d*13,-72,7,5,-d*.23);
 let mark=['#efb36c','#83c1bd','#d8897a','#ae9aee'][f.variation%4||0];
 if(!f.pc){
  poly(c,mark,-13,-73,5,-50,10,-52,-8,-75);
  for(let j=0;j<1+(f.variation||0)%3;j++)line(c,'#ffe2b4',1.3,-10+3*j,-65,-7+3*j,-68)
 }
 if(k==='guard'){
  let y=-53-u*14,g=grad(c,-34,y-10,-2,y+8,'#564940','#ddd6ba','#786b59','#b5a995','#413c38');
  oval(c,'#282325',-18,y,16,16);oval(c,g,-18,y,15,15);
  oval(c,'#51433d',-18,y,12.5,12.5);oval(c,g,-18,y,11.6,11.6);
  ball('#483328',-18,y,5,4);line(c,mark,2,-25,y+6,-22,y+10,-15,y+10)
 }else if(gear.includes('shield')){
 let col=grad(c,-30,-56,-4,-44,metal,'#41373b','#998a71');poly(c,col,-33,-64,-19,-68,-5,-64,-8,-43,-18,-34,-29,-42);
 poly(c,a,-30,-62,-19,-65,-8,-62,-11,-44,-18,-38,-26,-44);line(c,gold,2,-19,-62,-18,-42);line(c,gold,2,-26,-55,-11,-55)
 }
 let hair=f.hair||b;ball(hair,0,-88,10,12);
 if(robe||f.cls==='P'||f.cls==='R')limb(hair,6,-7,-92,-10,-77,-5,-70);
 ball(skin,3,-88,8,10);ball(skin,5,-83,5,5);
 if(k==='elf'||k==='halfelf'||k.includes('gob')||k==='skarrik')poly(c,skin,-3,-89,-16,-96,-8,-84,0,-84);
 if(has('kobold skarrik guard',k)){
  poly(c,skin,-4,-90,-16,-97,-12,-85,-7,-84);
  poly(c,'#5d3431',-6,-89,-14,-95,-9,-86);
  ball(skin,10,-84,7,4);oval(c,dark,15,-85,2,1.5);line(c,dark,.8,5,-81,13,-82);
  poly(c,'#e2cf9e',9,-81,11,-78,12,-82)
 }
 if(k==='dwarf'||f.cls==='F'||bulky)poly(c,hair,-5,-87,3,-81,10,-83,7,k==='dwarf'?-66:-77,-4,-79);
 for(let i of [2,9]){line(c,dark,1.4,i-2,-91,i+1,-90);oval(c,f.pc?'#1f2534':'#ffcd69',i,-88.7,1.1,.8)}
 poly(c,'#6c342e80',5,-90,9,-85,5,-85);
 if(gear.includes('mail')&&f.cls!=='P'){ball(metal,0,-96,10,5);limb('#686879',2,-9,-94,9,-94)}
 else if(f.pc)poly(c,hair,-8,-86,-7,-97,1,-100,9,-97,12,-92,2,-94,-2,-91,-2,-95);
 if(gear.includes('hat')){poly(c,a,-12,-94,0,-114,6,-110,13,-94);ball(a,0,-94,20,3);line(c,gold,1,-12,-96,11,-96)}
 if(gear.includes('crown')){
  c.save();c.translate(0,-96);c.rotate(.13+u*.17);
  let kettle=grad(c,-14,0,14,0,'#55372e','#eca76b','#bd6841','#743023','#d48548');
  oval(c,kettle,0,-1,13,8);limb('#733721',2.5,-15,2,15,2);
  line(c,'#fff7ca',1.4,-11,-2,-7,-7,-4,-7);
  for(let x=-10;x<12;x+=5)oval(c,'#ffdd94',x,1.7,.85);
  line(c,'#643825',1.1,6,-7,7,-5,5,-4,8,-2);
  c.restore()
 }
 let wx=23+u*15,wy=-49-u*9;
 limb(b,8,13,-69,18+u*7,-55,wx,wy);ball(skin,wx,wy,4,5);
 c.translate(wx,wy);c.rotate(.17+u*1.6-(pose.wind||0)*.98);
 let wp=pose.weapon||gear.find(w=>!has('mail shield crown hat',w))||'fist';
 if(/bow/.test(wp)){c.beginPath();c.arc(-15,0,28,-1.1,1.1);c.strokeStyle='#ad6b39';c.lineWidth=3;c.stroke();line(c,'#eadcbb',1,-3,-25,-4-(pose.wind||0)*17,0,-3,25)}
 else if(/staff|spear|mace|hammer|club|axe|flail/.test(wp)){
 let l=/staff|spear/.test(wp)?52:31;limb('#754728',3,0,l>40?38:7,0,-l);
 if(wp==='staff'){ball(gold,0,-l,5,6);ball('#79dae5',0,-l,3,4)}
 else if(wp==='spear')poly(c,metal,-4,-l,0,-l-13,4,-l,0,-l+3);
 else if(/axe/.test(wp))poly(c,metal,-5,-34,12,-39,14,-22,-4,-28);
 else ball(wp==='club'?'#896040':metal,0,-l,6,10)
 }else if(wp!=='fist'){
 let l=/dagger/.test(wp)?21:43;
 poly(c,grad(c,-3,0,3,0,'#738493','#fffedd','#8999a2'),-3,-5,-2,-l+5,0,-l,3,-l+6,3,-5);limb(gold,2,-7,-6,7,-6);ball(gold,0,5,2,2)
 }
 }else if(s==='bird'){
  for(let j of [-1,1]){
   limb('#c1904a',5,j*12,-40,j*17,-9,j*17+10,-4);
   for(let i=0;i<8;i++){
    let x=j*(49+i*8),y=-42-i*6+11*u;
    poly(c,i%2?a:b,j*6,-63,x,y,x-j*8,y+18,j*9,-31);
    line(c,'#dbb7816b',1.5,j*8,-56,x,y)
   }
  }
  ball(a,0,-49,27,30);ball('#ebd2aa',9,-80,18,17);
  poly(c,'#c78c32',20,-86,44,-77,38,-69,34,-75,19,-76);
  oval(c,dark,14,-84,4);oval(c,'#fff2c9',15,-85,1.5)
 }else if(['spider','insect','centipede'].includes(s)){
 let n=s==='spider'?4:s==='insect'?3:10;
 for(let i=0;i<n;i++){let q=(i/n-.5)*130;for(let j of [-1,1])limb(b,5,q,-46,q+j*43,-69-u*18,q+j*67,-4)}
 for(let i=0;i<n;i++)ball(a,(i/n-.5)*130,-58,s==='centipede'?22:42,s==='centipede'?24:35);
 ball(b,55,-44,28,22);for(let j=0;j<4;j++)ball('#ffac44',51+j*7,-50,3,4);poly(c,'#e5ccaf',53,-33,66,-13,64,-34)
 }else if(['orb','blob','cube','elemental'].includes(s)){
 if(s==='cube'){c.fillStyle=a;c.fillRect(-49,-98,98,98)}else ball(a,0,-48,55,48);
 for(let i=0;i<9;i++)ball(b,Math.cos(i*5)*36,-47+Math.sin(i*5)*40,10,10);
 ball('#ffda81',9,-53,22,17);ball(dark,15,-54,6,16)
 }else if(['plant','worm','serpent','hydra'].includes(s)){
 ball(b,-5,-14,55,14);for(let i=0;i<(s==='hydra'?4:1);i++){let x=i*22-10;limb(a,17,x,-11,x-12,-42,x,-76,x+u*25+12,-82);ball(b,x+u*25+12,-83,21,15);ball('#ffbe4a',x+22+u*25,-87,3,3)}
 }else{
 let dragon=s==='dragon',rat=/rat/i.test(k),n=dragon?52:44,folded=dragon&&f.stance==='folded';
 c.scale(dragon?.73:1,1);
 if(folded)limb(b,10,-39,-45,-57,-24,-43,-12,-14,-7,15,-14);
 else limb(rat?'#aa7361':b,rat?4:10,-39,-45,-73,-33,-98,-43,-106,-58);
 for(let i of [-1,1])for(let j of [-1,1])limb(j===1?a:b,11,i*34,-45,i*26+j*10,-24,i*35+j*12,-6,i*35+j*12+8,-5);
 ball(a,-2,-50,55,26);ball(a,-36,-43,23,26);
 let fleck=['#f5e4be57','#241e33a1','#e99b695e','#99c7b585'][f.variation%4||0];
 if(dragon){
  let tip=folded?-52:-82;
  poly(c,b,-25,-45,tip,-97,-43,-86,-22,-91,8,-52,38,-100,58,-88,32,-48);
  for(let i=0;i<4;i++)line(c,a,2,tip+12*i,-97+i*4,-38+i*8,-72,0,-44);
  for(let j=0;j<4;j++)for(let i=0;i<10;i++)oval(c,fleck,-38+i*7+j%2*3,-52+j*6,3,1.9)
 }else{
  for(let i=0;i<54;i++){
   let x=-41+(i*37)%74,y=-67+((i*19)%36);
   line(c,fleck,1.2,x,y,x-4,y+4)
  }
 }
 limb(a,26,33,-48,47,-n-19-u*3);
 ball(a,53+u*12,-n-23,23,18);poly(c,a,35,-n-30,32,-99,53,-n-34);if(rat){ball('#b87e70',35,-87,11,11);oval(c,'#712f36',35,-87,6,7)}
 if(/wolf|worg|hound/i.test(k)){poly(c,b,26,-81,26,-100,50,-82);poly(c,'#d3b99f',33,-45,46,-33,52,-50,60,-39,67,-56,52,-68)}
 if(rat)for(let i=-2;i<=2;i++)line(c,'#ffedd698',.85,67+u*12,-57,98+u*12,-57+6*i);
 ball(b,72+u*12,-n-16,18,10);ball('#241922',86+u*12,-n-18,6,4);ball('#ffba50',62+u*12,-n-27,3,3);poly(c,'#e7dfbd',68+u*12,-n-9,73+u*12,-n,76+u*12,-n-9)
 }
 c.restore()
}
function portrait(f,hero=false){
 let c=cv(180,204),a=ctx(c);c.className='portrait';a.fillStyle=grad(a,0,0,180,204,'#514034','#24252e','#080b12');a.fillRect(0,0,180,204);
 glow(a,95,80,112,(f.colors?.main||'#996644')+'77');
 let high=hero||f.shape==='humanoid';drawFig(a,f,high?80:90,high?370:151,high?345:76);
 grain(a,seeded(42),9);return c
}
