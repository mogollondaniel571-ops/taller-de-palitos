/* Game Resources Creator: cada animación puede tener un ID. Se guarda en la Mochila con su muñeco y se usa en la sala de pruebas. */
(function(){
'use strict';
const hint=t=>{document.getElementById('hint').textContent=t};
const rand=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return String(10000000+a[0]%90000000)};
async function copy(id){try{await navigator.clipboard.writeText(id);return true}catch(_){return false}}
function card(id,name,copied){const d=document.createElement('div');d.id='idBox';
  d.style.cssText='position:fixed;inset:0;z-index:80;background:#000a;display:flex;align-items:center;justify-content:center;font:13px Inter,system-ui,sans-serif;color:#ece9f4';
  const css='font:700 13px Inter,system-ui,sans-serif;border:1px solid #0b0a0e;border-radius:8px;padding:9px;cursor:pointer;margin:0;width:auto;height:auto';
  d.innerHTML='<div style="width:min(330px,92vw);display:flex;flex-direction:column;gap:9px;padding:16px;background:#24212b;border:1px solid #3a3546;border-radius:14px;text-align:center;line-height:1.5"><b></b><div id="idNum" style="font:800 30px Inter,system-ui,sans-serif;color:#ffe14d;letter-spacing:3px;user-select:all">'+id+'</div><small></small><button id="idCopy" style="'+css+';background:#b9a6f2;color:#111">📋 Copiar ID</button><button id="idGo" style="'+css+';background:#8fdcc2;color:#111">🎮 Ir a la sala de pruebas</button><button id="idNo" style="'+css+';background:#2f2b38;color:#ece9f4">✕ Cerrar</button></div>';
  d.querySelector('b').textContent='ID de «'+name+'»';d.querySelector('small').textContent=(copied?'Ya está copiado. ':'')+'Guardado en tu Mochila. Funciona en este navegador.';
  document.body.appendChild(d);d.querySelector('#idCopy').onclick=async e=>{e.target.textContent=await copy(id)?'✓ Copiado':'Selecciona el número y cópialo'};
  d.querySelector('#idNo').onclick=()=>d.remove();d.querySelector('#idGo').onclick=()=>{d.remove();GRSala.open()}}
async function create(){const k=GRRig.curSkel(),r=k!==null&&GRRig.rootOf(k).rig,A=r&&r.anim;if(!A||!A.keys.length)return hint('Primero pon al menos un ◆ en tu animación');
  const name=A.name||'Animación 1';
  try{let id=A.aid;if(!id){const used=new Set((await GRMochila.all('library')).map(x=>x.aid));do id=rand();while(used.has(id));A.aid=id}
    const L=GRRig.skeleton(k),before=[marks,sel],was=solo;solo=null;marks=new Set(L.map(o=>o.id));const f=bagSave();marks=before[0];sel=before[1];solo=was;refresh();if(!f)throw 0;
    const bones=L.filter(o=>!o.rig.acc).map(o=>o.rig.n),rigName=bones.includes('UpperTorso')?'R15':bones.includes('Right Arm')?'R6':'Rig propio';
    await GRMochila.save(f.canvas,name+' · ID '+id,Object.assign({},f.extra,{rid:'anim-'+id,aid:id,anim:JSON.stringify(A),bones,rigName}));commit();card(id,name,await copy(id))}
  catch(e){console.error(e);hint('No pude crear el ID en este navegador')}}
window.GRAnimID={create};
})();
