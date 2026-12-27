
const Nav=(()=>{
 let pref=readKey('emberfall.navpad'),mode=pref==null?matchMedia('(pointer:coarse)').matches?1:0:+pref||0,
 timer,pressed,layout='';
 const name=()=>['Off','Right','Left','Both'][mode];
 function clear(){clearTimeout(timer);pressed=null}
 function render(){
 let visit=X.m.overland&&!!siteHere(),k=mode+'-'+!!X.m.overland+'-'+Combat.active+'-'+!!visit;if(k===layout)return;layout=k;clear();
 $('pads').replaceChildren();if(Combat.active)return;
 for(let side of mode===3?['left','right']:mode?[name().toLowerCase()]:[]){
 let n=el('div','pad '+side),wild=X.m.overland;
 (wild?'qweasdzxc':'awdqse').split('').forEach((k,i)=>{
 let key=wild?(i===4?'enter':i===7?'s':k):k;
 let b=btn((wild?'↖↑↗←◆→↙↓↘':'↶↑↷←↓→')[i],e=>{if(!e.detail&&!locked())exploreKey(key)});
 b.setAttribute('aria-label',(wild?['Northwest','North','Northeast','West','Visit','East','Southwest','South','Southeast']:['Turn left','Forward','Turn right','Step left','Back','Step right'])[i]);
 if(wild&&i===4&&!visit){b.disabled=true;b.style.visibility='hidden'}
 b.onpointerdown=e=>{
 e.preventDefault();if(pressed||locked(true))return;b.setPointerCapture(e.pointerId);pressed=b;
 function fire(delay){if(pressed!==b||!b.isConnected||locked(true))return clear();if(!X.busy)exploreKey(key);if(key!=='enter'&&pressed)timer=setTimeout(()=>fire(65),delay)}
 fire(220)
 };
 b.onpointermove=e=>{if(pressed===b){let r=b.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)clear()}};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=b.onpointerleave=clear;n.append(b)
 });$('pads').append(n)
 }
 }
 function cycle(){mode=(mode+1)%4;safeSet('emberfall.navpad',String(mode));render();hint('Touch controls · '+name())}
 return {cycle,clear,render,name}
})();
