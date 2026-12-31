/* Game Resources Creator: cada efecto 2D puede tener un ID; el Modelador lo lee y lo arma en 3D. */
(function(){
'use strict';
function open(){return new Promise((res,rej)=>{const r=indexedDB.open('gr-efectos',1);r.onupgradeneeded=()=>r.result.createObjectStore('fx',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function run(mode,fn){const db=await open();return new Promise((res,rej)=>{const t=db.transaction('fx',mode),q=fn(t.objectStore('fx'));t.oncomplete=()=>{db.close();res(q.result)};t.onerror=t.onabort=()=>{db.close();rej(t.error)}})}
const all=async()=>(await run('readonly',s=>s.getAll())).sort((a,b)=>b.t-a.t);
const get=id=>run('readonly',s=>s.get(String(id).trim()));
/* el mismo efecto siempre conserva su número; si lo cambias, sale uno nuevo */
async function save(name,def){const L=await all(),body=JSON.stringify(def),old=L.find(r=>r.body===body);let id=old&&old.id;
  if(!id){const used=new Set(L.map(r=>r.id)),a=new Uint32Array(1);do{crypto.getRandomValues(a);id=String(10000000+a[0]%90000000)}while(used.has(id))}
  await run('readwrite',s=>s.put({id,name,body,t:Date.now()}));return id}
window.GRFxID={all,get,save};
})();
