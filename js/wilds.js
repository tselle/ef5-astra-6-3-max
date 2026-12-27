
function siteXY(m,l){let y=m.grid.findIndex(row=>row.includes(l));return {x:m.grid[y].indexOf(l),y}}
function linkRegion(t,w,m,l){
 let p=siteXY(w,'H');t.exit[1]=p.x;t.exit[2]=p.y;
 if(m){let {x,y}=siteXY(w,l);m.stairs['<'][1]=x;m.stairs['<'][2]=y}
}
function regionMap(name,w,h,seed,sites,foes,raider){
 let r=seeded(seed),g=grids(w,h,'.'),s={},x0=w>>1,river=[];
 for(let k=0;k<w*h/19;k++){
 let a=r()*w,b=r()*h,m=pick(['T','n','%','T','n','^'],r);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(Math.hypot(x-a,y-b)<1.3+r()*2)g[y][x]=m
 }
 for(let y=0;y<h;y++)g[y][0]=g[y][w-1]='^';
 for(let x=0;x<w;x++){g[h-1][x]=g[0][x]='^';river[x]=clamp((river[x-1]||Math.floor(h*.54))+Math.floor(r()*3)-1,Math.floor(h*.4),Math.floor(h*.7));g[river[x]][x]='~';if(river[x-1]!==river[x]&&x)g[river[x-1]][x]='~'}
 let pts=[],used=new Set(),road=(x,y)=>g[y][x]='~+'.includes(g[y][x])?'+':'=';
 sites.forEach(([n,icon,params],i)=>{
 let letter='HABCDEFGIJKLMNOPQRSUVWXYZ'[i],x=x0,y=2;
 if(i===sites.length-1)y=h-1;
 else if(i){do{x=2+Math.floor(r()*(w-4));y=4+Math.floor(r()*(h-6))}while(pts.some(p=>Math.hypot(p.x-x,p.y-y)<3))}
 pts.push({x,y,letter});s[letter]={name:n,icon,text:['A thin curl of smoke marks ','The track winds down to ','A weathered post points to ','Wind flattens the long grass around '][i%4]+n+'.',...params};
 if(i===1||i===sites.length-1||params.hamlet||params.enter){
 for(let j=2;j<=y;j++)road(x0,j);
 for(let j=Math.min(x,x0);j<=Math.max(x,x0);j++)road(j,y)
 }
 });
 function reach(){
 used.clear();let q=[[x0,2]];while(q.length){let [x,y]=q.pop();if(!g[y]?.[x]||'^~'.includes(g[y][x])||used.has(sq(x,y)))continue;used.add(sq(x,y));for(let [a,b] of dirs)q.push([x+a,y+b])}
 }
 for(let {x,y} of pts){reach();if(!used.has(sq(x,y)))for(let j=Math.min(x,x0);j<=Math.max(x,x0);j++)road(j,y)}
 for(let {x,y,letter} of pts)g[y][x]=letter;
 let enc={};for(let c of '.=Tn%+')enc[c]=[{w:3,mons:fight('',foes).mons},{w:2,mons:fight('',raider).mons,toll:true},{w:1,day:true,pass:'merchant'},{w:1,pass:'pilgrim'},{w:1,mons:fight('',foes).mons,night:true}];
 return {name,grid:joinGrid(g),overland:true,sites:s,enc,encRate:.85,colors:'vale'}
}
function thornWild(){return regionMap('Thornwick Vale',30,20,337,[
 ['Thornwick','village',{home:true}],['Kobold Lookout','tower',{fight:fight('Kobolds have strung bells across the path.','kobold*3',null,20,['p_heal'])}],['Wolf Den','cave',{fight:fight('Yellow eyes in the shade.','wolf*2',null,35)}],['Ott’s Farm','hut',{cache:{gold:15,items:['p_antivenom']}}],['Wayfarer’s Stone','menhir',{holy:true,xp:35}],['Mother Brina’s Croft','hut',{heal:true}],['River Road','road',{road:true}]],'rat*1d3+1','bandit*2')}
function coldWild(){return regionMap('Harrow Hills',36,24,765,[
 ['Coldharrow','village',{home:true}],['Vellen','village',{hamlet:true,bed:true,shop:true}],['Bugbear Stockade','tower',{fight:fight('Pikes rise over the wall.','bugbear*4',null,170)}],['Ogre Cave','cave',{fight:fight('Bones crack.','ogre*2',null,250,['ruby'])}],['Old Cairns','ruin',{cache:{gold:200,items:['silver_dart']}}],['Shrine of St. Brannoc','menhir',{holy:true,xp:150}],['Morra’s Hut','hut',{heal:true}],['South Road','road',{road:true}]],'worg*2','orc*4')}
function ravWild(){return regionMap('Northern Moors',36,24,739,[
 ['Fort Ravel','castle',{home:true}],['Burned Village','ruin',{enter:['rav_moor',2,2,1]}],['Raven Keep','castle',{enter:['rav_keep',2,2,1],needQuest:'rav_moor',needText:'Gnashrot holds the causeway. Find him at the burned village.'}],['Worg Den','cave',{fight:fight('A low growl.','worg*5',null,240)}],['Gallows Hill','ruin',{fight:fight('The accused rise.','wight*3',null,300)}],['North Watch-post','tower',{hamlet:true,shop:true,bed:true}],['Cairn of the Old Kings','menhir',{holy:true,xp:220}],['Old Tam’s Croft','hut',{heal:true}]],'hellhound*2','troll*2')}
hollow();thornwick();coldharrow();ravenmoor();
saga.order=words('thornwick hollow coldharrow ravenmoor');

