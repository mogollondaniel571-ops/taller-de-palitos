/* Game Resources Creator: medidor de memoria en la barra de abajo, con consejos según el proyecto. */
(function(){
'use strict';
if(window.GRMedidor)return;
const en=(document.documentElement.lang||'es').slice(0,2)==='en',t=(a,b)=>en?b:a;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const tam=mb=>mb>=1024?(mb/1024).toFixed(1)+' GB':Math.round(mb)+' MB';
function medir(){const js=performance.memory?performance.memory.usedJSHeapSize/1048576:0;
  let p=null;try{p=window.GRApp&&GRApp.peso?GRApp.peso():null}catch(_){}
  const total=js+(p?p.mb:0);return{js,p,total,nivel:total>=1300?2:total>=650?1:0}}
/* solo dice lo que de verdad aplica a este proyecto */
function consejos(m){const L=[],p=m.p;
  if(p&&m.nivel){if(p.w*p.h>1280*720*1.2)L.push(t('Lienzo '+p.w+'×'+p.h+': a 1280×720 pesa '+(p.w*p.h/921600).toFixed(1)+' veces menos','Canvas '+p.w+'×'+p.h+': 1280×720 is '+(p.w*p.h/921600).toFixed(1)+'× lighter'));
    if(p.layers>4)L.push(t('Une las capas que no se mueven ('+p.layers+' capas)','Merge layers that do not move ('+p.layers+' layers)'));
    if(p.frames>60)L.push(t('Parte la animación en dos proyectos ('+p.frames+' frames)','Split the animation into two projects ('+p.frames+' frames)'))}
  if(m.nivel===2)L.push(t('Cierra otras pestañas y programas','Close other tabs and programs'));
  return L}
let chip=null,caja=null;
const cerrar=()=>{if(caja){caja.remove();caja=null}};
function detalle(){
  if(caja)return cerrar();const m=medir();caja=el('div');caja.id='grm';
  caja.append(el('b','🧠 '+tam(m.total)+' · '+[t('Ligero','Light'),t('Pesado','Heavy'),t('Muy pesado','Very heavy')][m.nivel]));
  if(m.p){caja.append(el('div',m.p.frames+' frames · '+m.p.layers+t(' capas · ',' layers · ')+m.p.w+'×'+m.p.h));caja.append(el('div',t('Dibujo ','Drawing ')+tam(m.p.mb)+(m.js?' · App '+tam(m.js):'')))}
  for(const c of consejos(m))caja.append(el('div','→ '+c,'c'));
  document.body.append(caja)}
function pinta(){if(!chip)return;const m=medir();if(!m.total){chip.hidden=true;return}chip.hidden=false;chip.textContent='🧠 '+tam(m.total);chip.dataset.n=m.nivel}
function crear(){const h=document.querySelector('#gm-estado .gm-extra');if(!h)return setTimeout(crear,700);if(chip)return;
  const s=el('style');s.textContent='#gm-estado #grm-chip{height:18px;padding:0 6px;margin:0 0 0 10px;background:none;border:1px solid transparent;border-radius:5px;color:inherit;font:inherit;cursor:pointer;width:auto}#gm-estado #grm-chip:hover{border-color:#3a3546;color:#fff}#grm-chip[data-n="1"]{color:#ffe27a!important}#grm-chip[data-n="2"]{color:#ff8f8f!important}'+
    '#grm{position:fixed;right:8px;bottom:calc(var(--gm-pie,24px) + 6px);z-index:420;max-width:330px;display:flex;flex-direction:column;gap:5px;padding:11px 13px;background:#26232e;border:1px solid #3a3546;border-radius:11px;box-shadow:0 10px 30px #000a;color:#ece9f4;font:500 12px Inter,system-ui,sans-serif}#grm .c{color:#ffe27a}';
  document.head.appendChild(s);chip=el('button');chip.type='button';chip.id='grm-chip';chip.title=t('Memoria que usa la app','Memory the app is using');chip.onclick=detalle;h.append(chip);
  pinta();setInterval(pinta,4000)}
addEventListener('pointerdown',e=>{if(caja&&!e.target.closest('#grm,#grm-chip'))cerrar()},true);
addEventListener('keydown',e=>{if(e.key==='Escape')cerrar()});
crear();
/* ---------- contador de FPS: cuántos cuadros por segundo va la pantalla ---------- */
let fps=null,fraf=0,n=0,t0=0,ult=0,peor=0,lentos=0;
const quiere=()=>{try{return localStorage.getItem('grc-fps')==='1'}catch(_){return false}};
function cuadro(a){fraf=requestAnimationFrame(cuadro);n++;if(ult&&a-ult>peor)peor=a-ult;ult=a;
  if(!t0){t0=a;n=0;return}if(a-t0<600)return;
  const v=Math.round(n*1000/(a-t0)),tirón=Math.round(peor);n=0;t0=a;peor=0;
  if(!fps)return;fps.querySelector('b').textContent=v+' FPS';
  fps.dataset.n=v<24?2:v<45?1:0;lentos=v<24?lentos+1:0;
  let tri=0;try{if(typeof objs!=='undefined')for(const o of objs)if(!o.hidden)tri+=(o.mesh.userData.T||[]).length*(o.mirror?2:1)}catch(_){}
  fps.querySelector('small').textContent=(tri?' · '+tri.toLocaleString()+t(' triángulos',' triangles'):'')+(tirón>120?t(' · tirón ',' · stutter ')+tirón+' ms':'')+(lentos>3&&tri&&typeof ECO!=='undefined'&&!ECO?t(' · prueba ⚡ Ahorro',' · try ⚡ Saver'):'')}
function ponerFps(si){try{localStorage.setItem('grc-fps',si?'1':'0')}catch(_){}
  if(fraf){cancelAnimationFrame(fraf);fraf=0}t0=ult=peor=lentos=0;
  if(!fps)return;fps.setAttribute('aria-pressed',si);fps.dataset.n=0;fps.querySelector('b').textContent='FPS';fps.querySelector('small').textContent='';
  if(si)fraf=requestAnimationFrame(cuadro)}
function crearFps(){const h=document.querySelector('#gm-estado .gm-extra');if(!h)return setTimeout(crearFps,700);if(fps)return;
  const s=el('style');s.textContent='#gm-estado #grm-fps{display:inline-flex;align-items:center;gap:5px;height:18px;padding:0 8px;margin:0 0 0 10px;background:#2f2b38;border:1px solid #4a4459;border-radius:5px;color:#ece9f4;font:inherit;cursor:pointer;width:auto;white-space:nowrap}#gm-estado #grm-fps:hover{border-color:#b9a6f2}#grm-fps b{font-variant-numeric:tabular-nums}#grm-fps small{color:#a49fb4;font-size:inherit}#grm-fps[aria-pressed="true"] b{color:#7dffb0}#grm-fps[data-n="1"] b{color:#ffe27a!important}#grm-fps[data-n="2"] b{color:#ff8f8f!important}';
  document.head.appendChild(s);fps=el('button');fps.type='button';fps.id='grm-fps';fps.title=t('Contador de FPS','FPS counter');fps.append(el('span','📈'),el('b','FPS'),el('small',''));fps.onclick=()=>ponerFps(!quiere());h.append(fps);ponerFps(quiere())}
crearFps();
window.GRMedidor={medir,consejos,fps:()=>ponerFps(!quiere())};
})();
