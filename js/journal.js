
function note(text){
 if(!G.journal.some(e=>e.module===G.module&&e.text===text))G.journal.push({module:G.module,text,time:G.time})
}
function rumor(){
 let m=moduleNow(),n=G.rumors[G.module]||0,s=m.rumors[n%m.rumors.length]||m.hint;G.rumors[G.module]=n+1;note(s);log(s,'gold');message('A local rumor',s)
}
function revealSite(a){
 if(!list(a))return;let [k,l]=a,m=MAPS[k];if(!m?.sites?.[l])return;let {x,y}=siteXY(m,l);
 (G.seen[k]??=Array(m.grid.length*m.grid[0].length).fill(0))[y*m.grid[0].length+x]=1;log(m.sites[l].name+' marked on '+m.name+'.','gold')
}
function journal(){
 let p=panel('Journal',{panel:'journal',wide:true});p.leave();
 function draw(tab){
 p.body.replaceChildren(row(...['Commissions','Notes'].map((v,i)=>btn(v,()=>draw(i),'',false,i===tab?'selected':''))));
 if(tab){
 let prev=0;for(let e of [...G.journal].reverse()){
 let day=Math.floor(e.time/1440)+1;if(day!==prev)p.body.append(head('Day '+day));prev=day;
 p.body.append(row(tag((MODULES[e.module]?.code||'')+' · '+clockTime(e.time)),grow(e.text)))
 }
 }else{
 let any=false;
 for(let id of [G.module,...keys(MODULES).filter(k=>k!==G.module)]){
 let m=MODULES[id],ids=[...m.quests,...m.side].filter(k=>G.quests[k]),rank=k=>G.quests[k]==='done'?2:reportable(k)?0:1;
 if(!ids.length)continue;any=true;
 let n=stack();for(let k of ids.sort((a,b)=>rank(a)-rank(b))){
 let q=QUESTS[k];n.append(box(row(tag(q.side?'Side':'Main'),head(q.name),label(['Ready to report','Active','Done'][rank(k)],rank(k)===1?'gold':'good')),para(q.goal),small('“'+q.offer+'”  — '+m.names.giver),para(q.lead||''),q.needItem&&deed(k)&&rank(k)===1?para('Required item is missing.','bad'):null,
 small(m.names.hall+' · '+q.gold+' gp · '+goalXP(q)+' XP each')))
 }
 p.body.append(id===G.module?n:el('details','',el('summary','',m.name),n))
 }
 if(!any)p.body.append(para('Visit '+moduleNow().names.hall+' for commissions.'))
 }
 }draw(0)
}

