/* Deja listo lo que se va a publicar y abre Explorar (sobrevive al inicio de sesión) */
(function(){
'use strict';
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('grc-publicar',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function op(modo,f){const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction('p',modo),q=f(t.objectStore('p'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}}
window.GRPub={
  async ir(cosa){await op('readwrite',s=>s.put(cosa,'x'));if(window.GRAsc)GRAsc.ir('explorar');else location.href=(location.pathname.includes('/modulos/')?'':'modulos/')+'explorar.html'},
  leer:()=>op('readonly',s=>s.get('x')).catch(()=>null),
  /* cada herramienta deja aquí su forma de publicar: GRPub.accion (y GRPub.otra para las animaciones 3D) */
  hacer(cual){const f=cual==='anim'?this.otra:this.accion;if(f)return f()},
  busca(id,cual){try{sessionStorage.setItem('grc-pub',cual||'1')}catch(_){}if(window.GRAsc)GRAsc.ir(id)},
  borrar:()=>op('readwrite',s=>s.delete('x')).catch(()=>{})
};
/* si vienes de Explorar → Publicar, un botón grande espera a que elijas qué publicar */
let pend=null;try{pend=sessionStorage.getItem('grc-pub');if(pend)sessionStorage.removeItem('grc-pub')}catch(_){}
if(pend&&!/explorar/.test(location.pathname))addEventListener('load',()=>{const en=(document.documentElement.lang||'es').startsWith('en'),d=document.createElement('div'),b=document.createElement('button'),x=document.createElement('button');
  d.style.cssText='position:fixed;left:50%;bottom:'+(pend==='anim'?'170px':'44px')+';transform:translateX(-50%);z-index:455;display:flex;gap:6px;padding:8px;background:#24212b;border:1px solid #8fdcc2;border-radius:14px;box-shadow:0 12px 34px #000a';
  for(const q of[b,x])q.style.cssText='font:800 14px Inter,system-ui,sans-serif;border:1px solid #0b0a0e;border-radius:10px;padding:10px 16px;cursor:pointer;margin:0;width:auto;height:auto;background:#2f2b38;color:#ece9f4';
  b.style.background='#8fdcc2';b.style.color='#111';b.textContent='🌍 '+(pend==='anim'?(en?'Publish this animation':'Publicar esta animación'):(en?'Publish this':'Publicar esto'));x.textContent='✕';
  b.onclick=()=>GRPub.hacer(pend);x.onclick=()=>d.remove();d.append(b,x);document.body.append(d)});
})();
