/* Game Resources Creator: revisión antes de exportar, con arreglos de un clic. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),f5=n=>+n.toFixed(5),N=v=>v.toLocaleString('es');
const live=()=>objs.filter(o=>!o.hidden&&!o.fx);
function shift(dx,dy,dz){for(const o of objs){o.pos=[f5(o.pos[0]+dx),f5(o.pos[1]+dy),f5(o.pos[2]+dz)];rebuild(o)}}
function scale(k){for(const o of objs){o.pos=o.pos.map(v=>f5(v*k));o.verts=o.verts.map(v=>v.map(x=>f5(x*k)));if(o.pv)o.pv=o.pv.map(v=>v*k);if(o.rig){if(o.rig.j)o.rig.j=o.rig.j.map(v=>v*k);if(o.rig.t)o.rig.t=o.rig.t.map(v=>v*k)}rebuild(o)}}
/* lista de avisos: {t, fix, b} (sin fix = solo para que lo sepas) */
function check(){const L=live(),out=[];if(!L.length)return[{t:'No hay nada visible para exportar'}];
  const tris=L.map(o=>[o,GRReduce.count(o)*(o.mirror?2:1)]),total=tris.reduce((a,q)=>a+q[1],0),heavy=tris.filter(q=>q[1]>20000).map(q=>q[0]);
  if(heavy.length)out.push({t:heavy.length+' pieza(s) pasan de 20 000 triángulos (límite de Roblox)',b:'Reducir',fix:()=>{for(const o of heavy)GRReduce.run(Math.min(.95,19000/GRReduce.count(o)),[o])}});
  else if(total>60000)out.push({t:N(total)+' triángulos: puede ir lento',b:'Reducir',fix:()=>GRReduce.run(.5,L.filter(o=>!o.txt))});
  const B=boxOf(L),top=Math.max(...B.s);
  if(Math.abs(B.mn[1])>.05)out.push({t:B.mn[1]>0?'El modelo está flotando':'El modelo está bajo el suelo',b:'Poner en el suelo',fix:()=>shift(0,-B.mn[1],0)});
  if(Math.hypot(B.c[0],B.c[2])>Math.max(2,top))out.push({t:'El modelo está lejos del centro',b:'Centrar',fix:()=>shift(-B.c[0],0,-B.c[2])});
  if(top>200)out.push({t:'Es gigante ('+N(Math.round(top))+' de largo)',b:'Achicar',fix:()=>scale(10/top)});
  else if(top<.2)out.push({t:'Es diminuto',b:'Agrandar',fix:()=>scale(2/top)});
  const hid=objs.filter(o=>o.hidden);if(hid.length)out.push({t:hid.length+' objeto(s) ocultos no se exportan',b:'Mostrar',fix:()=>hid.forEach(o=>{o.hidden=false;rebuild(o)})});
  if(objs.some(o=>o.fx&&!o.hidden))out.push({t:'Las partículas no van en el archivo'});
  if(L.some(o=>o.veh))out.push({t:'El vehículo no se maneja solo fuera de la app'});
  return out}
let box,go=null;
function show(after){go=after||null;const L=check();
  $g('rvList').innerHTML='';for(const q of L){const row=document.createElement('div');row.className='rv';const s=document.createElement('span');s.textContent=(q.fix?'⚠ ':'ℹ ')+q.t;row.appendChild(s);
    if(q.fix){const b=document.createElement('button');b.textContent=q.b;b.onclick=()=>{q.fix();refresh();commit();show(go)};row.appendChild(b)}$g('rvList').appendChild(row)}
  if(!L.length){$g('rvList').textContent='✔ Todo bien'}
  $g('rvGo').hidden=!go;box.hidden=false}
/* al exportar solo se detiene si hay algo que arreglar */
function guard(fn){return function(e){if(!live().length||!check().some(q=>q.fix))return fn.call(this,e);show(()=>fn.call(this,e))}}
function init(){const st=document.createElement('style');st.textContent='#rvBox{position:fixed;inset:0;z-index:95;background:#000a;display:flex;align-items:center;justify-content:center;font:13px Inter,system-ui,sans-serif;color:#ece9f4}#rvBox[hidden],#rvBox [hidden]{display:none}#rvBox>div{width:min(420px,92vw);background:#24212b;border:1px solid #3a3546;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:9px}#rvBox .rv{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:7px}#rvBox button{font:700 12px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:8px;padding:8px 10px;cursor:pointer;margin:0;width:auto;height:auto;white-space:nowrap}#rvBox #rvGo{background:#8fdcc2;color:#111}';document.head.appendChild(st);
  box=document.createElement('div');box.id='rvBox';box.hidden=true;box.innerHTML='<div><b>✅ Revisión</b><div id="rvList"></div><button id="rvGo">⬇ Exportar</button><button id="rvX">✕ Cerrar</button></div>';document.body.appendChild(box);
  $g('rvX').onclick=()=>box.hidden=true;$g('rvGo').onclick=()=>{box.hidden=true;const f=go;go=null;if(f)f()};
  for(const id of['bGlb','bObj']){const b=$g(id);b.onclick=guard(b.onclick)}
  const b=document.createElement('button');b.id='tRev';b.textContent='✅ Revisar';b.onclick=()=>show();$g('tbar').appendChild(b)}
window.GRCheck={init,check,show};
})();
