// Private to tests/preview.html. Never read or overwrite the player's saves.
const localStorage=Object.create({
 getItem(k){return this[k]??null},
 setItem(k,v){this[k]=String(v)},
 removeItem(k){delete this[k]}
});
window.addEventListener('error',event=>{
 const line=document.createElement('p');
 line.textContent='Test failure · '+event.message+' · line '+event.lineno;
 line.style.cssText='position:fixed;inset:0 0 auto;z-index:99;background:#511;padding:1em';
 document.body.append(line)
});
window.addEventListener('unhandledrejection',event=>{
 const line=document.createElement('p');
 line.textContent='Test failure · '+event.reason;
 line.style.cssText='position:fixed;inset:0 0 auto;z-index:99;background:#511;padding:1em';
 document.body.append(line)
});
window.addEventListener('load',()=>{
 const scene=location.hash.slice(1);
 if(!scene)return;
 Math.random=seeded(3271);
 if(scene==='cards'){chooser(true);return}
 newCompany(scene==='high'?'adv5_10':scene==='grull'?'ravenmoor':'thornwick');
 G.party=G.roster.slice(0,6).map(h=>h.id);beginPlay();discard();
 if(scene==='town'||scene==='high'){Nav.cycle();return}
 if(scene==='road'){enter('thorn_wild',15,2,0);return}
 hall();discard();
 if(scene==='grull'){
  const b=MAPS.rav_keep,k=keys(b.ev).find(k=>b.ev[k].mons?.some(([m])=>m==='grull'));
  const p=siteXY(b,k);enter('rav_keep',p.x-2,p.y,1);watch(null,X.bands.find(a=>a.k===k));return
 }
 if(scene==='cellar'){enter('thorn_cellar',6,2,1);watch(null);return}
 // The party has the eastern key but has not yet tried the lock.
 party()[0].inv.push('cellarKey');enter('thorn_cellar',12,11,1);
 if(scene==='save'){
  storeSlot('1');titleScreen();return
 }
 if(scene==='lock')return;
 replaceCell(13,11);enter('thorn_cellar',13,11,1);
 const boss=X.bands.find(b=>b.k==='f');watch(null,boss);
 if(scene==='board')topPanel().foot.querySelector('button').click()
});
