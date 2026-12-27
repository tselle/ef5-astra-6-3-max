
const View3D=(()=>{
 const textures={},sprites=new Map();
 let canvas,scale=2;
 // Each texel is RGBA, with alpha occupying the high byte in the packed array.
 // A signed shift on an opaque texel would include alpha in the blue channel.
 function shade(col,l,b,fog,shadow=0){
 const g=l*(1-b),r=col&255,v=col>>>8&255,t=col>>>16&255;
 return 0xff000000 | Math.min(255,r*g*(1-shadow*.22)+fog[0]*b)
   | Math.min(255,v*g*(1-shadow*.09)+fog[1]*b)<<8
   | Math.min(255,t*g*(1+shadow*.18)+fog[2]*b)<<16
 }
 function tex(name){
 if(textures[name])return textures[name];let im=cv(256,256),c=ctx(im),r=seeded(parseInt(fingerprint(name),16)),
 base=({brick:'#935843',crypt:'#646172',cave:'#746154',barrow:'#607285',sanctum:'#703c37',pit:'#703530',keep:'#655c51',mine:'#66534a',flag:'#756c62',dirt:'#967858',grass:'#657240',palisade:'#845337',H:'#d9af7a',B:'#a3664b',roof:'#58302a',ceiling:'#494446'})[name]||'#7f7670';
 c.fillStyle=base;c.fillRect(0,0,256,256);
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 let wood=(x,y,w,h)=>{box(x,y,w,h,'#422821');for(let i=0;i<22;i++)box(x+r()*w,y+r()*h,w<h?1:r()*20,w<h?r()*35:1,'#b88a582b')};
 if(name==='dirt'){
 // Weathered paving with displaced joints and moss where water catches.
 box(0,0,256,256,'#51493d');
 for(let j=-1;j<=10;j++){
 let y=j*25.6,shift=(j%2)*22;
 for(let i=-1;i<7;i++){
 let x=i*256/6+shift,w=256/6-1,h=24;
 let stone=pick(['#998971','#958269','#877866','#b39e80','#958673','#ae9572','#8f7e6b'],r);
 let pts=[x+4,y,x+w-6,y+r()*2,x+w,y+5,x+w-1,y+h-3,x+w-6,y+h,x+3,y+h-1,x,y+h-5,x,y+6];
 poly(c,'#564935',...pts);
 poly(c,grad(c,x,y,x+w*.07,y+h,stone,'#756758'),...pts.map((u,i)=>u+(i%2?-1.3:.2)));
 line(c,'#ffe2aa82',1.5,x+1,y+6,x+5,y+1,x+w-9,y+.7,x+w-3,y+3);
 for(let k=0;k<14;k++)oval(c,k%3?'#352b211e':'#ffedcc29',x+3+r()*w*.85,y+r()*h,1+r()*4,.4+r()*2);
 if(r()<.24)for(let k=0;k<16;k++)oval(c,'#666235a4',x+r()*14,y+h-r()*5,r()*3,r()*1.7);
 }
 }
 for(let i=0;i<110;i++)oval(c,'#dfbe8e24',r()*256,r()*256,r()*17,r()*9)
 }else if(name==='grass'){
 for(let i=0;i<5000;i++){let x=r()*256,y=r()*256;line(c,r()>.5?'#ffe09a41':'#24170d4a',1+r()*2,x,y,x+r()*4,y+(name==='grass'?r()*6:1))}
 }else if(name==='H'||name==='B'){
 if(name==='B')for(let i=0;i<16;i++)for(let j=-1;j<8;j++){let x=j*32+(i%2)*16;box(x,i*16,31,15,'#4d1e2240');box(x,i*16,31,1,'#ffdfa153')}
 // Mortised frames, shutters, leaded window lights and an overhanging sill.
 for(let i=0;i<500;i++)oval(c,r()<.5?'#54301c13':'#fff2cc17',r()*256,r()*256,r()*11,r()*10);
 for(let sign of [-1,1]){
 let e=128+sign*119;
 line(c,'#281a1766',17,e,207,e-sign*63,124);
 line(c,'#462c20',13,e,202,e-sign*64,115);
 line(c,'#60432d',4,e,198,e-sign*64,113);
 }
 for(let x of [0,248,52,191])wood(x,0,12,256);
 for(let y of [0,21,205,240])wood(0,y,256,16);
 box(59,46,136,146,'#2c201bcf');box(67,49,120,133,'#805038');box(73,56,108,120,'#241e21');
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){
 let x=77+i*25,y=60+j*22;
 box(x,y,22,20,grad(c,x,y,x+17,y+20,j<2?'#94b1b5':'#ac7139',j<2?'#39505a':'#ffd379'));
 line(c,'#282428b3',1.2,x+11,y,x,y+10,x+11,y+20,x+22,y+10,x+11,y)
 }
 wood(122,50,9,131);wood(63,98,130,9);
 for(let x of [18,196]){box(x,48,42,128,'#372721');
 for(let k=0;k<5;k++)box(x+1+k*8,49,7,124,name==='H'?'#506351':'#663729');
 for(let y of [59,148]){wood(x,y,41,10);oval(c,'#c09259',x+6,y+4,1.8);oval(c,'#b59265',x+34,y+4,1.8)}
 }
 wood(43,174,167,13);box(43,173,167,3,'#c29361');
 box(0,0,256,82,grad(c,0,0,0,82,'#160f18e3','#2916196b','#39201800'));
 box(0,223,256,33,'#25181d6e');
 }else if(name.startsWith('door')||name==='L'||name==='D'||name==='G'){
 c.drawImage(tex(name.startsWith('door')?'H':'stone').im,0,0);
 c.fillStyle='#35261f';c.fillRect(30,125,196,131);oval(c,'#35261f',128,125,98,98);
 for(let i=0;i<16;i++){
 let a=Math.PI+i*Math.PI/16,b=a+.184;
 poly(c,i%2?'#827163':'#9b8772',128+Math.cos(a)*101,125+Math.sin(a)*101,128+Math.cos(b)*101,125+Math.sin(b)*101,128+Math.cos(b)*81,125+Math.sin(b)*81,128+Math.cos(a)*81,125+Math.sin(a)*81)
 }
 for(let x of [28,209])for(let j=0;j<6;j++)box(x,125+j*23,19,21,j%2?'#877562':'#746052');
 for(let i=0;i<12;i++){let x=50+i*13,y=120-Math.sqrt(78**2-(x-122)**2);
 box(x,y,12,256-y,name==='L'?'#493a2e':'#835234');box(x,y,2,256-y,'#d8985666')}
 for(let i=0;i<460;i++){let x=56+r()*144,y=122+r()*121;box(x,y,.7,r()*26,'#37282059')}
 for(let y of [119,218]){box(45,y,166,12,'#292730');for(let x=50;x<210;x+=19)oval(c,'#ad9780',x,y+4,2)}
 oval(c,'#bd954e',174,164,11);oval(c,'#29232a',174,163,7);
 if(name==='L'){box(106,136,44,48,'#ac8338');oval(c,'#362a22',128,156,9);box(125,156,6,19,'#352323')}
 }else if(name==='palisade'){for(let x=0;x<256;x+=32){box(x,0,30,256,grad(c,x,0,x+30,0,'#9d764a','#704632','#352623'));for(let j=0;j<40;j++)box(x+r()*28,r()*256,1,36,'#30241066')}wood(0,30,256,18);wood(0,194,256,17)}
 else{
 let rh=name==='brick'||name==='roof'?16:name==='flag'?64:32,rw=rh===64?64:rh*2;
 for(let y=0;y<256;y+=rh)for(let x=-(y/rh%2)*rw/2;x<256;x+=rw){
 box(x,y,rw,rh,'#140f1399');box(x+1,y+1,rw-2,rh-3,base);box(x+1,y+1,rw-2,rh-3,'rgba(25,14,17,'+r()*.32+')');box(x+1,y+1,rw-2,2,'#e9c89f68');
 for(let j=0;j<16;j++)oval(c,'#211c1b21',x+r()*rw,y+r()*rh,r()*5,r()*3)
 }
 if(name==='roof'){
 for(let i=0;i<16;i++)for(let j=-1;j<12;j++){
 let x=j*24+(i%2)*12,y=i*16;
 box(x,y,23,15,grad(c,x,y,x,y+15,'#261d1f',pick(['#773721','#964931','#6f392a','#a35942'],r)));
 box(x,y+14,21,1,'#d28458')
 }}
 if(name==='mine')for(let x of [0,226])wood(x,0,30,256)
 }
 grain(c,r,28);
 let mip=[];for(let k=0;k<4;k++){let n=256>>k,m=cv(n,n);ctx(m).drawImage(im,0,0,n,n);mip.push(new Uint32Array(ctx(m).getImageData(0,0,n,n).data.buffer))}
 return textures[name]={im,mip}
 }
 function prepare(m,g){
 const w=g[0].length,h=g.length,r=seeded(parseInt(fingerprint(m.name),16)),a=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let k=g[y][x],house=/[HB1-9]/.test(k),blocking=house||'#SLDG'.includes(k),room=list(m.rooms)&&m.rooms.find(p=>x>=p.x&&y>=p.y&&x<p.x+p.w&&y<p.y+p.h),
 material=/\d/.test(k)?'door'+k:house||'DLG'.includes(k)?k:m.wall||'stone',
 ceil=m.outdoor?1000:room?.height||('DLS'.includes(k)?8:12);
 a.push({k,x,y,solid:blocking,house,material,tex:tex(material),ceil,top:house?21:12,floor:tex(k===','?'grass':m.floor||'flag'),shade:cardinal.some(([i,j])=>/[H#B]/.test(g[y+j]?.[x+i]||'')),tone:r()*.15});
 }
 // Group adjoining wall cells for shared roof ridges and cast directional shade
 // from the same footprints that stop the camera. Eight samples per square.
 let shadows;
 if(m.outdoor){
 for(let o of a)if(o.house){
 const axis=(dx,dy)=>{
 let lo=0,hi=0;
 while(/[HB1-9]/.test(g[o.y-dy*(lo+1)]?.[o.x-dx*(lo+1)]||''))lo++;
 while(/[HB1-9]/.test(g[o.y+dy*(hi+1)]?.[o.x+dx*(hi+1)]||''))hi++;
 return [lo,hi+lo+1]
 };
 o.horiz=axis(1,0);o.vert=axis(0,1);
 o.ridge=7+((o.x-o.horiz[0])*13+(o.y-o.vert[0])*3)%4;
 if(/\d/.test(o.k))o.style=g[o.y]?.[o.x-1]==='B'||g[o.y]?.[o.x+1]==='B'?'B':'H';
 }
 shadows=new Uint8Array(w*8*h*8);
 for(let y=0;y<h*8;y++)for(let x=0;x<w*8;x++){
 let occlusion=0;
 for(let k=1;k<=30;k++){
 let cx=(x+k)>>3,cy=(y+(k>>1))>>3,p=a[cy*w+cx];
 if(cx>=w||cy>=h)break;
 if(p.house||p.k==='T'&&k<16||p.solid&&k<10||p.k==='F'&&k<6){occlusion=Math.max(0,1-k*.012);break}
 }
 shadows[y*w*8+x]=Math.round(255*occlusion)
 }
 }
 return {w,h,m,a,shadows}
 }
 function figTex(f,face=1){
 let key=JSON.stringify(f)+face;if(sprites.has(key))return sprites.get(key);
 let im=cv(768,352);drawFig(ctx(im),f,384,338,307,face);
 if(sprites.size>55)sprites.delete(sprites.keys().next().value);sprites.set(key,im);return im
 }
 function prop(k){
 if(sprites.has(k))return sprites.get(k);let im=cv(320,320),c=ctx(im),r=seeded(723);
 if(k==='standard'||k==='sign'){
 line(c,'#38241e',9,46,315,46,25,274,25);line(c,'#c59d61',3,42,315,42,20,277,20);
 if(k==='standard'){
 poly(c,'#771f24',75,29,257,29,257,290,164,212,75,290);
 for(let i=0;i<3;i++)poly(c,'#2d1b2e',165,177,86+i*6,74+i*18,141,103+i*14,168,127,190,100+i*10,248-i*6,74+i*18);
 diamond(c,163,138,29,'#c0a278')
 }else{
 for(let x of [103,218])line(c,'#24212a',6,x,25,x,92);
 c.fillStyle='#572e1d';c.fillRect(67,82,205,158);c.strokeStyle='#bf8948';c.lineWidth=6;c.strokeRect(75,90,189,142);
 c.strokeStyle='#dca64e';c.lineWidth=12;c.strokeRect(187,142,31,41);
 poly(c,'#d69439',130,132,198,132,190,204,137,204);
 for(let i=0;i<5;i++)oval(c,'#ffe1aa',137+i*14,130,12,9+r()*10);line(c,'#f6c47c',5,145,143,148,196)
 }
 }else if(k==='throne'||k==='table'){
 let throne=k==='throne';
 for(let i of [56,246])line(c,'#452b1e',20,i,318,i,throne?39:156);
 if(throne){
 c.fillStyle='#673823';c.fillRect(60,51,178,179);c.fillStyle='#873a28';c.fillRect(71,58,154,164);
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)diamond(c,86+i*31,77+j*31,14,(i+j)%2?'#963f25':'#692632');
 for(let x of [54,248]){oval(c,'#b37b37',x,37,14);line(c,'#d4954b',7,x,222,x,43)}
 }
 let y=throne?221:157;
 poly(c,'#805234',9,y,59,y-25,247,y-25,306,y,306,y+32,9,y+32);
 for(let j=0;j<29;j++)line(c,'#21141447',2,9+r()*110,y+r()*26,200+r()*100,y+17);
 line(c,'#dda563',4,12,y,307,y);
 if(!throne){oval(c,'#c78a49',147,y-9,41,7);oval(c,'#835f48',147,y-9,32,5)}
 }else if(k==='sun' || k==='rune'){
 let hot=k==='sun';glow(c,160,160,158,hot?'#ff9a38b2':'#88d3ffb2');
 for(let j=0;j<16;j++){let t=tau*j/16,r=j%2?73:100;
 line(c,hot?'#ffd28a':'#bce9f8',6,160+Math.cos(t)*36,160+Math.sin(t)*36,160+Math.cos(t)*r,160+Math.sin(t)*r)}
 oval(c,hot?'#ffab4a':'#6ac6ff',160,160,33);oval(c,'#fffae0',160,160,27)
 }else if(k==='T'){
 line(c,'#52311f',15,160,315,152,90);for(let i=0;i<700;i++){let a=r()*tau,d=r()*116;oval(c,pick(['#314226','#465b2c','#67783a','#7a873a','#94a343'],r),160+Math.cos(a)*d,140+Math.sin(a)*d,10+r()*16)}
 }else if(k==='shrub'){
 for(let i=0;i<620;i++){
 let u=r()*2-1,y=(1-Math.sqrt(Math.max(0,1-u*u))*r()*.61)*240+43;
 oval(c,pick(['#536832','#47542a','#203b25','#33492f','#70843d'],r),160+u*150,y,8+r()*12,6+r()*6,r()*tau)
 }
 for(let i=0;i<62;i++){
 let x=22+r()*266,y=105+r()*144;
 line(c,'#78854c',2,x,298,x+10,y);
 for(let j=0;j<3;j++)oval(c,i%3?'#cdb887':'#bb7353',x+10+r()*7,y+r()*8,3,6,r()*tau)
 }
 }else if(k==='lamp'){
 line(c,'#36241d',13,155,316,155,43);line(c,'#936b46',3,151,311,151,43);
 line(c,'#2e201e',9,138,48,245,48);line(c,'#2e201e',6,156,90,204,48);
 line(c,'#332c26',3,231,48,231,83);
 poly(c,'#242426',198,97,229,75,264,97,251,158,212,158);
 poly(c,'#ffd47f',207,100,256,100,246,152,217,152);
 line(c,'#52331d',4,232,100,232,153);glow(c,231,125,74,'#ffbb5d96');
 }else if(k==='F'){
 for(let [x,y,h,w] of [[160,278,30,144],[160,201,105,22],[160,154,20,86],[160,102,64,16],[160,65,15,52]]){
 let stone=grad(c,x-w,0,x+w,0,'#645c54','#ddcba9','#89837b','#444047');c.fillStyle=stone;c.fillRect(x-w,y-h/2,w*2,h);oval(c,stone,x,y+h/2,w,w*.15);oval(c,'#b8b6a7',x,y-h/2,w,w*.15);
 if(w>35)oval(c,'#608e98',x,y-h/2,w*.92,w*.12)
 }
 for(let i=0;i<46;i++){let t=r()*tau;line(c,'#cce7f399',r()*3,160+50*Math.sin(t),53+6*Math.cos(t),160+60*Math.sin(t),143+11*Math.cos(t));line(c,'#9bdfef9e',2,160+82*Math.cos(t),155+12*Math.sin(t),160+105*Math.cos(t),269+15*Math.sin(t))}
 }else if(k==='>'||k==='<'){
 for(let i=0;i<7;i++){let y=k==='>'?155+i*22:48+i*39;poly(c,'#514537',40-i*5,y,280+i*5,y,287+i*5,y+32,32-i*5,y+32);line(c,'#c7ae83',6,39-i*5,y,281+i*5,y)}
 line(c,'#ffe1a0',12,110,87,160,k==='>'?128:39,210,87)
 }else if(k==='barrel'){
 let g=grad(c,88,0,232,0,'#3c2016','#b06f41','#4e2e21');oval(c,g,160,176,85,140);c.fillStyle=g;c.fillRect(90,60,140,243);oval(c,'#c18e5b',160,59,72,18);for(let y of [95,243])line(c,'#393435',21,82,y,160,y+9,238,y)
 }else{
 let g=grad(c,0,110,0,310,'#dc9845','#613823','#b16c31','#432016');
 if(k==='bag'){oval(c,g,168,219,103,92);poly(c,g,100,91,216,97,171,203);line(c,'#efc451',10,126,146,194,153)}
 else{c.fillStyle=g;c.fillRect(18,110,284,189);for(let i of [30,262])line(c,'#383133',25,i,108,i,298);line(c,'#443034',12,18,188,301,188);line(c,'#f3c959',31,160,172,160,221)}
 }
 sprites.set(k,im);return im
 }
 function render(world,cam,objects=[],moving=false){
 let start=performance.now(),m=world.m,sky=m.outdoor,w=world.w,h=world.h,aspect=clamp(canvas.clientWidth/canvas.clientHeight||1.7,.52,2.8),
 H=Math.ceil((aspect<1?1050:800)/(moving?scale:1)),W=Math.round(H*aspect);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 let c=ctx(canvas),f=Math.min(W*.76,H*1.26),cy=H*.49,eye=5.5,dx=Math.cos(cam.a),dy=Math.sin(cam.a),night=cam.night,
 a=world.a,ceil=tex('ceiling'),roof=tex('roof'),fog=sky&&!night?[147,156,163]:[20,22,32];
 c.fillStyle=sky?grad(c,0,0,0,cy,...(night?['#080f27','#364965']:['#5689ac','#a3c8dd','#ffe9bf'])):'#15111a';c.fillRect(0,0,W,H);
 if(sky){
 let r=seeded(77);
 if(night){
 for(let i=0;i<600;i++){
 let ang=r()*tau-cam.a,h=r()*cy;
 if(Math.cos(ang)>.35)oval(c,'#fff5db',W/2+Math.tan(ang)*f,h,H/990)
 }
 }else{
 let sunAngle=-.96-cam.a;
 if(Math.cos(sunAngle)>.16){
 let sx=W/2+Math.tan(sunAngle)*f;
 glow(c,sx,cy-H*.21,H*.7,'#fff4ccce');glow(c,sx,cy-H*.21,H*.22,'#fff6cf99')
 }
 // Wind-stretched cirrus patches. The same swaths are visible after a turn.
 for(let i=0;i<56;i++){
 let ang=r()*tau-cam.a,alt=.06+.45*r(),size=r()*.16+.04;
 if(Math.cos(ang)<.28)continue;
 let u=W/2+Math.tan(ang)*f,y=cy-H*alt,len=size*H;
 let rng=seeded(i+457);
 for(let j=0;j<65;j++){
 let t=2*rng()-1,xx=u+len*t,yy=y+t*len*.08-rng()*.19*len*(1-t*t);
 oval(c,j<26?'#7583a208':'#fff8e711',xx,yy-(j>=26?.034*len:0),len*(.08+rng()*.47),(.01+rng()*.06)*len,-.035)
 }
 }
 }
 for(let k=0;k<3;k++)for(let i=0;i<W;i+=2){
 let u=Math.atan((i-W/2)/f)+cam.a+k*.8;
 let elevation=.021+(.14-k*.04)*(.65+.32*Math.sin(u*11)+.25*Math.sin(u*23)+.12*Math.cos(u*49)+.028*Math.sin(u*222));
 c.fillStyle=night?'#191e30':['#9ba6aa','#7e9190','#586f69'][k];
 c.fillRect(i,cy-H*elevation,2,cy)
 }
 if(m.safe){
 let x=(world.w/2+1.3-cam.x)*10,y=(.6-cam.y)*10,d=x*dx+y*dy;
 if(d>0){
 let s=f/d,u=W/2+(y*dx-x*dy)*s,top=cy-31*s;c.fillStyle='#5c433d';c.fillRect(u,top,2.6*s,22*s);c.fillStyle='#342e2c';c.fillRect(u-.33*s,top,3.26*s,s);
 if(m.name==='Fort Ravel')castle(c,u,cy-18*s,s*.16,seeded(19))
 }}
 
 }
 let frame=c.getImageData(0,0,W,H),buf=new Uint32Array(frame.data.buffer),z=new Float32Array(W),clip=new Float32Array(W*H);
 let base=a[Math.floor(cam.y)*w+Math.floor(cam.x)],level=base?.ceil||12;
 for(let i=0;i<W;i++){
 let vx=dx-dy*(i-W/2)/f,vy=dy+dx*(i-W/2)/f,x=Math.floor(cam.x),y=Math.floor(cam.y),
 sx=Math.sign(vx),sy=Math.sign(vy),ix=Math.abs(1/vx),iy=Math.abs(1/vy),tx=(vx<0?cam.x-x:x+1-cam.x)*ix,ty=(vy<0?cam.y-y:y+1-cam.y)*iy;
 let t=0,side,u,wall,prev=level,bot=H,top=0;
 for(let k=0;k<68;k++){
 side=tx>ty;if(side){y+=sy;t=ty;ty+=iy}else{x+=sx;t=tx;tx+=ix}
 wall=a[y*w+x];if(!wall||x<0||x>=w)break;
 let dep=Math.max(.01,10*t),mag=f/dep,Y=v=>Math.round(cy+(eye-v)*mag),v=side?cam.x+vx*t:cam.y+vy*t;u=v-Math.floor(v);
 if((side&&sy>0)||(!side&&sx<0))u=1-u;
 let light=(side?.98:.79)*(sky?(night?.47:1.13):1.2)/(1+dep*(sky?.003:.019)),b=1-Math.exp(-dep*(sky?.006:.01));
 function span(start,end,tex,mult=1,off=0){
 let d=clamp(Math.floor(Math.log2(256/(10*mag))),0,3),n=256>>d,src=tex.mip[d],cx=(u*n|0)&(n-1);
 for(let j=Math.max(0,start);j<Math.min(H,end);j++){let o=j*W+i;if(clip[o])continue;
 let ht=(eye-(j-cy)/mag-off)/10;
 let sample=src[((Math.floor(-ht*n))&(n-1))*n+cx];
 let lit=light*mult*clamp(.67+ht*1.8,.56,1);
 if(night&&wall.house&&(sample&255)>180&&(sample>>>16&255)<150)lit*=2;
 buf[o]=shade(sample,lit,b,fog,sky&&!side?.75:0);clip[o]=dep}
 }
 if(wall.solid){
 let high=sky?wall.top:Math.max(prev,wall.ceil),y0=Y(0);
 if(wall.house){
 let [lo,len]=side?wall.horiz:wall.vert;
 let across=lo+v-Math.floor(v),rim=wall.ridge*Math.min(1,across/1.7,(len-across)/1.7);
 if(len<3)rim=wall.ridge*(1-Math.abs(across*2/len-1));
 let cap=20.8+Math.max(.7,rim);
 span(Y(10),y0,wall.tex,.92);
 span(Y(20),Y(10),tex(wall.style||wall.k==='B'&&'B'||'H'));
 span(Y(20.8),Y(20),tex('palisade'),.48);
 span(Y(cap),Y(20.8),roof,(side?1:.71)*(.84+rim*.025));
 span(Y(cap+.35),Y(cap),tex('palisade'),.76)
 }
 else{span(Y(Math.min(10,high)),y0,wall.tex);if(high>10)span(Y(high),Y(10),tex('DLG'.includes(wall.k)?m.wall||'stone':wall.material),.89)}
 bot=y0;z[i]=dep;break
 }
 if(!sky){
 let next=wall.ceil,near=Y(prev),far=Y(next);
 if(next<prev)span(near,far,tex(m.wall||'stone'),.8);
 if(next>prev)span(far,near,tex(m.wall||'stone'),.65);
 prev=next
 }
 }
 for(let j=0;j<H;j++){
 let o=j*W+i;if(clip[o])continue;
 let floor=j>cy;if(!floor&&sky)continue;
 let dep=floor?eye*f/(j-cy):(level-eye)*f/(cy-j),u=cam.x+vx*dep*.1,v=cam.y+vy*dep*.1,p=a[(v|0)*w+(u|0)];if(!p)continue;
 let shift=dep>58?3:dep>32?2:dep>15?1:0,n=256>>shift,src=(floor?p.floor:ceil).mip[shift],px=(u*n|0)&(n-1),py=(v*n|0)&(n-1),
 light=(sky?night?.41:1.13:floor?1.22:.68)*(p.shade&&Math.min(px,py,n-1-px,n-1-py)<n*.11?.89:1)/(1+dep*(sky?.002:.019));
 let shadeAmt=0;
 if(sky&&floor&&!night&&world.shadows){
 let sx=(u*8)|0,sy=(v*8)|0;
 shadeAmt=world.shadows[sy*w*8+sx]/255||0;
 light*=1-shadeAmt*.42
 }
 buf[o]=shade(src[py*n+px],light,Math.min(.87,dep*(sky?.006:.009)),fog,shadeAmt)
 }
 }
 c.putImageData(frame,0,0);
 let project=o=>{let x=10*(o.x-cam.x),y=10*(o.y-cam.y),d=x*dx+y*dy;return {...o,d,x:W/2+(y*dx-x*dy)*f/d}};
 for(let o of objects.map(project).filter(o=>o.d>1).sort((a,b)=>b.d-a.d)){
 let sc=f/o.d,hei=sc*(o.fig?.tall||o.h||4),x=o.x,y=cy+eye*sc,im=o.fig?figTex(o.fig,o.face):prop(o.k);
 if(x+hei*1.5<0||x-hei*1.5>W)continue;
 y-=(o.lift||0)*sc;
 let width=hei*(o.fig?768/307:1),height=hei*(o.fig?352/307:1),py=y-(o.fig?338/307:1)*hei-(o.fig?.hover||0)*sc;
 c.save();c.beginPath();let visible=false;
 for(let i=Math.max(0,Math.floor(x-width/2));i<Math.min(W,x+width/2);i++){
 if(z[i]&&z[i]<o.d-.15)continue;
 let k=clamp(py|0,0,H-1);while(k<H&&clip[k*W+i]&&clip[k*W+i]<o.d-.1)k++;
 c.rect(i,k,1,H-k);visible=true
 }
 c.clip();if(visible){
 if(!o.lift)oval(c,'#100e15a8',x,y+(o.lift||0)*sc,hei*.36,hei*.067);
 if(o.k==='lamp'&&night)glow(c,x+hei*.22,y-hei*.6,hei*.77,'#ff953db3');
 if(o.fig&&o.fig.gear?.includes('crown'))glow(c,x,y-hei*.85,hei*.55,'#ffa24f48');
 c.globalAlpha=clamp(1-o.d*.0028,.73,1);c.drawImage(im,x-width/2,py,width,height);
 }c.restore()
 }
 // An emblem is mounted just forward of the service wall.
 for(let o of a)if((/\d|G/.test(o.k))&&o.solid){
 let p=project({x:o.x+.5,y:o.y+.5});if(p.d<2||p.d>70||Math.abs(p.x-W/2)>W/2||Math.abs(z[p.x|0]-p.d)>8)continue;
 let sv=m.locs?.[o.k],name=cam.names?.[sv]||sv||'Gate',s=f/Math.max(4,p.d-4.9),y=cy-3.4*s;
 if(y<14)y=18;
 c.font='bold '+clamp(s*.64,11,26)+'px Georgia';c.textAlign='center';let ww=c.measureText(name).width+14;c.fillStyle='#2f1a13';c.fillRect(p.x-ww/2,y-19,ww,27);c.strokeStyle='#c4985a';c.strokeRect(p.x-ww/2,y-19,ww,27);c.fillStyle='#ffdda1';c.fillText(name,p.x,y)
 }
 let vignette=c.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,Math.hypot(W,H)*.54);vignette.addColorStop(0,'transparent');vignette.addColorStop(1,sky?'#19151870':'#070610d9');c.fillStyle=vignette;c.fillRect(0,0,W,H);
 if(moving)scale=clamp(scale+(performance.now()-start>30?1:performance.now()-start<10?-1:0),2,4)
 }
 return {init:c=>canvas=c,render,prepare,figTex,minimap:(...a)=>drawMap(...a)}
})();
