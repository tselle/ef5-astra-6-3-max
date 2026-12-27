
function exportDialog(file,name){
 if(!file)return message('Cannot export','This record is unavailable.');
 let p=panel('Export '+file.kind),text=JSON.stringify(file),area=el('textarea'),filename=(name.toLowerCase().replace(/[^a-z0-9]+/g,'-')||'emberfall')+'.'+file.kind+'.json';
 area.value=text;area.readOnly=true;area.setAttribute('aria-label','Exchange file');
 p.body.append(para(filename,'gold'),area,row(btn('Download',()=>{
 let a=document.createElement('a');a.download=filename;a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 },'download',false,'primary'),btn('Copy text',async e=>{try{await navigator.clipboard.writeText(text);e.target.textContent='Copied'}catch{area.focus();area.select()}})));p.leave()
}
function exportMenu(){let a=moduleNow();ask('Export','Choose what travels with you.',[
 ['Company',()=>exportDialog(exportHeroes(),'company')],['Campaign',()=>exportDialog(exportCampaign(a.pack),a.pack)],['This journey',()=>exportDialog(exportSave(),'journey')]],{body:true})}
function removePack(id){
 let used=['auto','1','2','3'].filter(k=>getSlot(k)?.packs?.[id]),pack=CAMPAIGNS[id];
 if(pack?.builtIn)return;
 ask('Remove '+(pack?.title||id)+'?',(used.length?'Required by slots '+used.join(', ')+'. ':'')+'Saved journeys will require this campaign to be reinstalled. The game in progress keeps it.',[['Remove',()=>{
 try{localStorage.removeItem(packKey(id))}catch{return message('Storage unavailable','Campaign could not be removed.')}
 if(G?.packs[id])pack.removed=true;else delete CAMPAIGNS[id];delete failedPacks[id];refreshScreen()
 }]],{back:'Keep'})
}
function library(){
 let p=panel('Library',{panel:'library'});p.leave();
 p.draw=()=>{
 p.body.replaceChildren(para('Import heroes, campaigns or saved journeys. Drop a file here or paste its text.'),btn('Import file',()=>importDialog(),'import',false,'primary'),head('Imported campaigns'));
 let a=vals(CAMPAIGNS).filter(q=>!q.builtIn&&!q.removed);
 if(!a.length)p.body.append(para('No imported campaigns yet.','dim'));
 for(let q of a)p.body.append(box(head(q.title),small((q.author||'Anonymous')+' · '+q.order.length+' adventures · '+Math.ceil(JSON.stringify(q.source).length/1024)+' KB'),row(btn('Export',()=>exportDialog(exportCampaign(q.id),q.id)),btn('Remove',()=>removePack(q.id)))));
 for(let [k,e] of entries(failedPacks))p.body.append(box(head(k),para(e,'bad'),btn('Remove',()=>removePack(k))));
 if(pendingHeroes)p.body.append(head('Waiting for a new game'),para(pendingHeroes.roster.map(h=>h.name).join(', ')))
 };p.draw()
}
async function readFile(file,kind){
 if(!file)return;if(file.size>5242880)return message('File too large','The limit is 5 MB.');
 try{reviewImport(await file.text(),kind)}catch(e){message('Cannot open file',e.message)}
}
function importDialog(kind){
 let p=panel('Import '+(kind||'file'),{panel:'import'}),a=el('textarea'),f=el('input');f.type='file';f.accept='.json,application/json';
 a.placeholder='Or paste Emberfall JSON here';a.setAttribute('aria-label','Paste file text');f.onchange=()=>readFile(f.files[0],kind);
 p.body.append(para('Choose or drop a file, up to 5 MB.'),f,a,btn('Check text',()=>reviewImport(a.value,kind),'inspect'));p.leave('Cancel')
}
function reviewImport(text,expected){
 let v=checkFile(text),p=v.file;
 if(!v.ok){
 if(v.missing.length)return ask('Campaign unavailable',v.errors.join('\n'),[['Bring heroes only',()=>unavailable(p.game)]]);
 return message('Cannot import',v.errors.join('\n'))
 }
 if(expected&&expected!==p.kind)return message('Different file kind','This is a '+p.kind+' file. Choose '+expected+'.');
 let summary=stack(),actions=[];
 async function commit(options={}){
 let r=await importText(text,options);if(!r.ok)return message('Cannot import',r.errors.join('\n'));
 if(topPanel()?.panel==='import')topPanel().close();
 if(p.kind==='campaign'&&r.ids[0]&&screenId==='campaign'){tabId=r.ids[0];chosen=CAMPAIGNS[tabId].order[0];chooser()}
 if(p.kind==='heroes'&&!G)source='new';
 refreshScreen();message('Import complete',p.kind==='heroes'?r.ids.length+' heroes added or replaced.':p.kind==='save'?options.slot?'Saved to slot '+options.slot+'.':'Journey resumed.':r.ids.length?'Installed '+p.title+'.':'Already installed.')
 }
 if(p.kind==='heroes'){
 for(let h of p.heroes)summary.append(row(portrait(figForChar({...h,eq:{}}),true),grow(head(h.name),para(classLine(h)),small(vals(h.eq).map(k=>p.defs?.items?.[k]?.name||item(k)?.name||k).join(', ')))));
 let duplicates=p.heroes.filter(h=>(G||pendingHeroes)?.roster.some(v=>v.uid===h.uid)),choices={};
 function next(){
 let h=duplicates.shift();if(!h)return commit({conflict:choices});
 ask(h.name+' is already here','Replacing a hero discards the previous version.',[['Replace',()=>{choices[h.uid]='replace';next()}],['Add as copy',()=>{choices[h.uid]='copy';next()}],['Skip',()=>{choices[h.uid]='skip';next()}]],{back:'Keep'})
 }
 actions.push(['Import heroes',next])
 }else if(p.kind==='campaign'){
 summary.append(head(p.title),small((p.author||'Anonymous')+' · '+v.summary.maps+' maps · '+v.summary.quests+' commissions'),...p.order.map(k=>para(p.modules[k].name+' · levels '+p.modules[k].levels.join('–'))));
 let old=CAMPAIGNS[p.id];if(!old)actions.push(['Install campaign',()=>commit()]);
 else{
 summary.append(para(old.print===v.summary.print?'Already installed.':'That ID belongs to '+old.title+'.'));
 if(!old.builtIn&&old.print!==v.summary.print)actions.push(['Replace',()=>commit({conflict:'replace'})]);actions.push(['Keep both',()=>commit({conflict:'copy'})])
 }
 }else{
 summary.append(head(v.summary.where||p.game.map),para(v.summary.party+' heroes · '+p.game.gold+' gp'));
 actions.push(['Play now',()=>commit()]);for(let slot of ['1','2','3'])actions.push(['Slot '+slot,()=>getSlot(slot)?ask('Overwrite slot '+slot+'?',slotLabel(getSlot(slot)),[['Overwrite',()=>commit({slot})]],{back:'Keep'}):commit({slot})])
 }
 if(v.notes.length)summary.append(para(v.notes.join('\n'),'gold'));ask('Review '+p.kind,summary,actions)
}
function setupLibrary(){
 window.addEventListener('dragover',e=>e.preventDefault());
 window.addEventListener('drop',e=>{e.preventDefault();if(!Combat.active&&(!topPanel()||['library','import','inn'].includes(topPanel().panel)))readFile(e.dataTransfer.files[0])})
}
window.Emberfall=Exchange;

