/* Game Resources Creator: a la izquierda solo lo básico; a la derecha Herramientas, Propiedades, Efectos y Escena. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e};
const TABS=[['her','🛠','Herramientas'],['pro','🎛','Propiedades'],['fx','✨','Efectos'],['esc','🌍','Escena']];
const P={},B={};let tab='her',had=false;
function show(t){tab=t;for(const[k]of TABS){P[k].hidden=k!==t;B[k].classList.toggle('on',k===t)}if(t==='esc'&&window.drawList)drawList();try{localStorage.setItem('gr-pestana',t)}catch(_){}if(window.GRFx)GRFx.draw()}
/* un bloque con título; se esconde solo si no le queda nada visible */
function sec(pane,title,cls){const s=el('div','sec');if(title)s.appendChild(el('h4','',title));const g=el('div',cls||'gb');s.appendChild(g);pane.appendChild(s);s.g=g;return s}
const icon=(t,i,n)=>{const b=$g(t)||document.querySelector(t);if(!b)return null;if(i){b.textContent='';b.append(el('i','',i),el('small','',n))}b.className='tb';b.style.cssText='';return b};
/* ---------- propiedades: nombre, posición y medidas escritas a mano ---------- */
const chosen=()=>{const L=objs.filter(o=>marks.has(o.id));return L.length?L:objs[sel]?[objs[sel]]:[]};
const num=v=>+v.toFixed(2);
function writeProps(){const L=chosen(),rig=L.some(o=>o.rig),lock=L.some(o=>o.lock);if(!L.length)return;const x=boxOf(L),nm=$g('prNom');
  if(document.activeElement!==nm){nm.value=L.length===1?GRName.name(L[0]):(L[0].g&&L.every(o=>o.g===L[0].g)?groups[L[0].g]:L.length+' objetos');nm.disabled=L.length>1&&!(L[0].g&&L.every(o=>o.g===L[0].g))}
  for(const[id,v]of[['pX',x.c[0]],['pY',x.mn[1]],['pZ',x.c[2]],['sX',x.s[0]],['sY',x.s[1]],['sZ',x.s[2]]]){const i=$g(id);if(document.activeElement!==i)i.value=num(v);i.disabled=rig||lock}}
function move(axis,v){const L=chosen(),x=boxOf(L),d=v-(axis===1?x.mn[1]:x.c[axis]);if(!d)return;for(const o of L){o.pos[axis]=+(o.pos[axis]+d).toFixed(5);rebuild(o)}refresh();commit()}
function size(axis,v){const L=chosen(),x=boxOf(L);if(!(v>0)||!x.s[axis])return writeProps();const k=v/x.s[axis],base=axis===1?x.mn[1]:x.c[axis];if(Math.abs(k-1)<1e-4)return;
  for(const o of L){o.pos[axis]=+(base+(o.pos[axis]-base)*k).toFixed(5);o.verts.forEach(p=>p[axis]=+(p[axis]*k).toFixed(5));if(o.pv)o.pv[axis]*=k;rebuild(o)}refresh();commit()}
function rename(v){const L=chosen(),n=v.trim().slice(0,30);if(L.length===1){if(n)L[0].nm=n;else delete L[0].nm}else if(n&&L[0].g)groups[L[0].g]=n;refresh();commit()}
/* ---------- qué se ve según lo elegido ---------- */
function sync(){const any=chosen().length>0,paint=tool==='paint';
  if(any&&!had&&tab==='esc'&&!(window.GRRig&&GRRig.isOn()))show('pro');had=any;
  P.pro.classList.toggle('nada',!any);P.pro.classList.toggle('pinta',!any&&paint);$g('prNada').hidden=any||paint;
  document.querySelectorAll('#Rp .solo').forEach(s=>s.hidden=!any);
  if(any)writeProps();if(window.GRFx&&tab==='fx')GRFx.draw()}
function init(){const st=el('style');st.textContent=
  '#Rp{width:284px!important}#tabs{display:grid!important;grid-template-columns:repeat(4,1fr)}#tabs button{flex-direction:column!important;gap:2px!important;padding:7px 0!important;font-size:10px!important}#tabs button i{width:auto!important;height:auto!important;font-style:normal;font-size:17px;border-radius:0!important}'+
  '#Rp .pane{padding:10px}#Rp .sec{display:flex;flex-direction:column;gap:6px}#Rp .sec[hidden],#Rp [hidden]{display:none!important}'+
  '#Rp .gb{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}#Rp .tb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:50px;padding:5px 2px;margin:0;width:auto;height:auto;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:9px;font:700 10.5px Inter,system-ui,sans-serif}#Rp .tb i{font-style:normal;font-size:18px;line-height:1}#Rp .tb small{font-size:10.5px;color:inherit;white-space:nowrap}#Rp .tb>svg{display:none}#Rp .tb.on{background:#b9a6f2;color:#111}#Rp .tb:hover{outline:2px solid #ffe14d}'+
  '.xyz{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}.xyz label{display:flex;align-items:center;gap:4px;font-weight:700;color:#a49fb4}.xyz input,#prNom{width:100%;min-width:0;background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:7px;padding:6px;font:600 12px Inter,system-ui,sans-serif}.xyz input:disabled,#prNom:disabled{opacity:.4}'+
  '#Rp .pane.nada>.sec{display:none}#Rp .pane.nada.pinta>.pintar{display:flex}'+
  '#Rp #fxPan{position:static!important;width:auto;max-height:none;padding:0;border:0;background:none;overflow:visible}'+
  '.rail{width:78px!important;display:flex!important}.rail .rb{height:clamp(36px,calc((100vh - 62px)/10 - 4px),52px)!important}'+
  '#views.show,#tmore,#tlBar,#grPan,#hsPan,#rbPan,#mkPanel,#tpan,#rdPan,#cxPan,#vhPan,#txPan,#eqPan,#lzPan,#fmPan{left:86px!important}'+
  '#cp{right:296px!important}#hint,#empty{left:calc(50% - 103px)!important}';
  st.textContent+='@media(max-width:820px){#Rp{width:200px!important}#Rp .gb{grid-template-columns:1fr 1fr}#cp{right:208px!important}#hint,#empty{left:calc(50% - 61px)!important}#tabs button{font-size:8px!important}}';
  document.head.appendChild(st);
  const rp=$g('Rp'),tabs=$g('tabs'),pa=$g('pa'),pb=$g('pb'),rail=document.querySelector('.rail');
  tabs.innerHTML='';for(const[k,i,n]of TABS){const b=el('button','',`<i>${i}</i>${n}`);b.dataset.tab=k;b.onclick=()=>show(k);tabs.appendChild(b);B[k]=b;P[k]=el('div','pane');P[k].id='pn-'+k;rp.appendChild(P[k])}
  const put=(s,...list)=>list.forEach(x=>x&&s.g.appendChild(x));
  /* Herramientas */
  const add=sec(P.her,'Formas','g2');[...pa.querySelectorAll('[data-add]')].forEach(b=>add.g.appendChild(b));
  const mas=sec(P.her,'Crear');put(mas,icon('tChat','💬','Modelo'),icon('bPxl','👾','Pixel art'),icon('tRigs','🤖','Roblox Rigs'));
  const frm=sec(P.her,'Forma');put(frm,icon('tDef','🌀','Deformar'),icon('tEsc','🗿','Esculpir'),icon('tJau','🕸','Jaula'));
  const mod=sec(P.her,'Modelar');
  put(mod,icon('[data-t=ext]','⬆','Extruir'),icon('[data-t=inset]','▣','Insertar'),icon('[data-t=paint]','🖌','Pintar'),icon('tText'),icon('tCalco'),icon('tCrack'),icon('tRed'),icon('tRev'));
  const obj=sec(P.her,'Objeto elegido');obj.classList.add('solo');put(obj,icon('bMir','🪞','Espejo'),icon('tPiv'),icon('tRep'),icon('bSep','✂','Soltar reflejo'));
  const per=sec(P.her,'Personajes y vehículos');put(per,icon('tBones'),icon('tEquip'),icon('tCar'));
  const org=sec(P.her,'Organizar');put(org,icon('tMany'),icon('tGrp'),icon('tUn'),icon('tLock'),icon('tMag'));
  /* Propiedades */
  const nada=el('p','','Sin selección');nada.id='prNada';nada.style.cssText='color:#a49fb4;text-align:center';P.pro.appendChild(nada);
  const xyz=(p)=>'<div class="xyz">'+['X','Y','Z'].map(a=>`<label>${a}<input type="number" step="0.1" id="${p}${a}"></label>`).join('')+'</div>';
  const id=el('div','sec','<h4>Nombre</h4><input id="prNom" maxlength="30"><h4>Posición</h4>'+xyz('p')+'<h4>Medidas</h4>'+xyz('s'));P.pro.appendChild(id);
  const col=el('div','sec pintar'),tex=el('div','sec pintar'),forma=el('div','sec');
  const h=t=>[...pa.querySelectorAll('h4')].find(x=>{const s=x.textContent.trim();return s.startsWith(t)||!!(window.GRIco&&GRIco.texto)&&s.startsWith(GRIco.texto(t))});
  const run=(from,to,box)=>{let n=from;while(n&&n!==to){const next=n.nextElementSibling;box.appendChild(n);n=next}};
  const hR=h('Redondear'),hC=h('Color'),hT=h('Textura'),px=$g('pxBox'),dead=h('Cara elegida');
  forma.appendChild(px);run(hR,hC,forma);run(hC,hT,col);run(hT,null,tex);P.pro.append(col,tex,forma);
  if(dead){dead.nextElementSibling.hidden=true;dead.hidden=true;pa.hidden=true}
  $g('prNom').onchange=e=>rename(e.target.value);
  ['X','Y','Z'].forEach((a,k)=>{$g('p'+a).onchange=e=>e.target.value!==''&&move(k,+e.target.value);$g('s'+a).onchange=e=>e.target.value!==''&&size(k,+e.target.value)});
  id.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')e.target.blur()});
  /* Efectos */
  GRFx.embed(P.fx);const tfx=$g('tFx');if(tfx)tfx.remove();
  /* Escena */
  while(pb.firstChild)P.esc.appendChild(pb.firstChild);
  const jg=sec(P.esc,'Juego');put(jg,icon('tCov'),icon('tLuz'));P.esc.insertBefore(jg,P.esc.firstChild);
  pa.hidden=pb.hidden=true;
  /* izquierda: mover, girar, tamaño, duplicar, borrar, atrás, rehacer, vista y la sala */
  rail.querySelectorAll('.rcap,.rsep').forEach(x=>x.remove());
  const more=$g('tMore');if(more)more.remove();
  /* pintar, extruir e insertar dejan a la vista sus ajustes */
  document.querySelector('#Rp [data-t=paint]').addEventListener('click',()=>show('pro'));
  const old=window.GR3Dui;window.GR3Dui=function(){if(old)old();sync()};
  let t='her';try{t=localStorage.getItem('gr-pestana')||'her'}catch(_){}
  show(P[t]?t:'her');had=chosen().length>0}
window.GRPanel={init,show,sync};
})();
