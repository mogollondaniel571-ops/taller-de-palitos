/* Deja listo lo que se va a publicar y abre Explorar (sobrevive al inicio de sesión) */
(function(){
'use strict';
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('grc-publicar',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function op(modo,f){const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction('p',modo),q=f(t.objectStore('p'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}}
window.GRPub={
  async ir(cosa){await op('readwrite',s=>s.put(cosa,'x'));if(window.GRAsc)GRAsc.ir('explorar');else location.href='explorar.html'},
  leer:()=>op('readonly',s=>s.get('x')).catch(()=>null),
  borrar:()=>op('readwrite',s=>s.delete('x')).catch(()=>{})
};
})();
