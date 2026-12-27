// Run with node tests/check.cjs. No dependencies or real browser storage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const index=fs.readFileSync('index.html','utf8'),preview=fs.readFileSync('tests/preview.html','utf8');
const files=[...index.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(p=>!/^(?:#|data:)/.test(p));
assert.equal(files.length,22);
for(const f of files)assert.ok(fs.existsSync(f)&&/^(js|css)\//.test(f),f);
const source=files.filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(f,'utf8')).join('\n');
assert.doesNotMatch(index+source+fs.readFileSync('css/style.css','utf8'),/\b(?:fetch|XMLHttpRequest|WebSocket|import)\s*\(|\bhttps?:\/\/(?!www\.w3\.org\/2000\/svg)/);
assert.deepEqual([...preview.matchAll(/src="\.\.\/(js\/[^"]+)"/g)].map(m=>m[1]),files.slice(1));
console.log('Verified 22 relative resources, offline runtime and preview script order');
function boot(){
 const listeners={},storage={},nodes={},noop=()=>{},gradient={addColorStop:noop};
 const context=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:()=>({width:50})},{get:(o,k)=>o[k]||noop});
 class Node{
 constructor(tag='div'){Object.assign(this,{tag,dataset:{},style:{},classList:{toggle:noop},children:[],value:'',scrollTop:0,clientHeight:100,clientWidth:160})}
 setAttribute(k,v){this[k]=v}
 append(...a){this.children.push(...a)}
 get childElementCount(){return this.children.length}
 get firstChild(){let self=this;return {remove(){self.children.shift()}}}
 replaceChildren(...a){this.children=a}
 prepend(...a){this.children.unshift(...a)}
 getContext(){context.canvas=this;return context}
 querySelectorAll(){return []}
 querySelector(){return this.children.find(n=>n?.tag==='button'&&!n.disabled)}
 focus(){}
 remove(){}
 click(){if(!this.disabled)this.onclick?.({target:this})}
 }
 const document={getElementById:id=>nodes[id]??=new Node(),createElement:t=>new Node(t),createElementNS:()=>new Node(),querySelector:()=>new Node(),addEventListener:noop},
 sandbox={document,Blob,TextEncoder,Date,console,setTimeout,clearTimeout,performance,matchMedia:()=>({matches:true}),queueMicrotask:noop,innerWidth:400,innerHeight:300,devicePixelRatio:1,localStorage:{setItem(k,v){storage[k]=v},getItem(k){return storage[k]??null},removeItem(k){delete storage[k]}},requestAnimationFrame:fn=>setTimeout(()=>fn(performance.now()+1800),1),addEventListener:(k,f)=>listeners[k]=f,assert,read:k=>JSON.parse(fs.readFileSync('tests/'+k+'.json','utf8'))};
 sandbox.window=sandbox;vm.createContext(sandbox);
 vm.runInContext(source,sandbox);listeners.DOMContentLoaded();return sandbox
}
async function run(){
 const env=boot();
 const identity='JSON.stringify(Emberfall.campaigns().map(c=>c.print))';
 assert.equal(vm.runInContext(identity,env),vm.runInContext(identity,boot()));
 // A change here invalidates existing saves unless it has a planned migration.
 assert.deepEqual(JSON.parse(vm.runInContext(identity,env)),['7c22e9b9','b517b9f2','1c719bf9','241c8916','9f848039','aac6a2f7']);
 console.log('Two independent boots produced identical campaign fingerprints');
 const test=body=>vm.runInContext('(async()=>{'+body+'})()',env);
 if(!process.argv.includes('--journey'))await test(fs.readFileSync('tests/scenarios.js','utf8'));
 const fresh=boot();
 await vm.runInContext('(async()=>{'+fs.readFileSync('tests/playthrough.js','utf8')+'})()',fresh);
}
run().catch(e=>{console.error(e.stack);process.exitCode=1})
