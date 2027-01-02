/* Game Resources Creator: detalles de la interfaz.
   1. Globitos propios (icono, nombre y tecla) en lugar del aviso gris del navegador.
   2. Palito repartidor: cuando descargas algo, te lo lleva hasta la esquina.
   3. Modo ligero: un clic apaga los adornos que pesan; si la compu va justa, lo ofrece. */
(function(){
'use strict';
if(window.GRDetalles)return;
const en=(document.documentElement.lang||'es').slice(0,2)==='en',t=(a,b)=>en?b:a;
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){}};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const quieto=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const ligero=()=>leer('grc-ligero')!==null;

const css=el('style');css.textContent=`
button:active:not(:disabled){scale:.96}
#gr-globo{position:fixed;left:0;top:0;z-index:2147483600;display:flex;align-items:center;gap:8px;max-width:280px;padding:7px 11px;border-radius:10px;background:#15131c;color:#f3f1f8;border:1px solid #4a4459;box-shadow:0 8px 22px #0009;font:700 12px/1.35 Inter,system-ui,sans-serif;pointer-events:none;animation:gr-globo .14s ease-out}
#gr-globo svg{width:16px;height:16px;flex:none;fill:none;stroke:#b9a6f2;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#gr-globo kbd{flex:none;padding:1px 6px;border-radius:5px;background:#2f2b38;border:1px solid #5a536c;border-bottom-width:2px;font:700 11px ui-monospace,monospace;color:#ffe27a}
@keyframes gr-globo{from{opacity:0;scale:.9}}
.gr-rep{position:fixed;z-index:2147483100;pointer-events:none;color:#f3f1f8}
.gr-rep svg{display:block;width:44px;height:62px;overflow:visible;filter:drop-shadow(0 2px 2px #000b)}
.gr-rep g{fill:none;stroke:currentColor;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round}
.gr-rep .p1,.gr-rep .p2{transform-box:view-box;transform-origin:22px 40px;animation:gr-zanca .22s ease-in-out infinite alternate}.gr-rep .p2{animation-direction:alternate-reverse}
@keyframes gr-zanca{from{rotate:-34deg}to{rotate:34deg}}
.gr-rep.llego .p1,.gr-rep.llego .p2{animation:none}
.gr-paq{position:fixed;z-index:2147483101;pointer-events:none;width:46px;height:34px;display:grid;place-items:center;border-radius:6px;border:2px solid #3a2410;background:linear-gradient(90deg,#0000 42%,#e9d9a8 42% 58%,#0000 58%),#c98f4e;box-shadow:0 4px 10px #0008;color:#2a1704;font:800 10px Inter,system-ui,sans-serif}
.gr-paq b{padding:1px 4px;border-radius:3px;background:#fff6e0}
.gr-destello{position:fixed;z-index:2147483101;pointer-events:none;width:8px;height:8px;border-radius:2px;background:#ffd84d}
.gr-listo{position:fixed;z-index:2147483102;pointer-events:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#8fdcc2;border:2px solid #0b0a0e;color:#0b0a0e;font:900 20px Inter,system-ui,sans-serif}
#gr-oferta,#gr-nota{position:fixed;right:10px;bottom:calc(var(--gm-pie,24px) + 10px);z-index:2147483200;width:min(320px,90vw);display:flex;flex-direction:column;gap:9px;padding:13px;border-radius:13px;background:#26232e;border:1px solid #4a4459;box-shadow:0 14px 36px #000b;color:#ece9f4;font:600 13px/1.45 Inter,system-ui,sans-serif;animation:gr-globo .2s ease-out}
#gr-oferta div{display:flex;gap:8px}#gr-oferta button{flex:1;padding:9px;border-radius:9px;border:1px solid #0b0a0e;background:#2f2b38;color:#ece9f4;font:700 12.5px Inter,system-ui,sans-serif;cursor:pointer}#gr-oferta button.si{background:#8fdcc2;color:#0b0a0e}
html.gr-ligero *,html.gr-ligero *::before,html.gr-ligero *::after{backdrop-filter:none!important}
`;
(document.head||document.documentElement).append(css);

/* ---------- 1. globitos ---------- */
let sobre=null,globo=null,reloj=0;
const TECLA=/^(.*?)\s*\(((?:Ctrl|Alt|Shift|Mayús)[^)]{0,14}|Tab|Supr|Del|Esc|Enter|Espacio|Space|F\d{1,2}|[A-Z0-9?+−–-]{1,3})\)\s*$/;
function quitarGlobo(){clearTimeout(reloj);if(globo){globo.remove();globo=null}}
function guarda(e){const v=e.getAttribute('title');if(!v)return;e.dataset.gt=v;e.removeAttribute('title');
  if(!e.getAttribute('aria-label')&&!(e.textContent||'').trim())e.setAttribute('aria-label',v)}
function devuelve(e){if(e&&e.dataset.gt!==undefined){if(!e.getAttribute('title'))e.setAttribute('title',e.dataset.gt);delete e.dataset.gt}}
function suelta(){quitarGlobo();devuelve(sobre);sobre=null}
function muestra(){
  const e=sobre;if(!e||!e.isConnected||!e.dataset.gt)return;quitarGlobo();
  const m=e.dataset.gt.match(TECLA),nombre=m?m[1]:e.dataset.gt;
  globo=el('div');globo.id='gr-globo';globo.setAttribute('role','tooltip');
  const ic=e.querySelector('svg');if(ic&&ic.getBoundingClientRect().width&&ic.getBoundingClientRect().width<=34){const c=ic.cloneNode(true);c.removeAttribute('id');c.removeAttribute('class');c.removeAttribute('style');globo.append(c)}
  globo.append(el('span','',nombre));if(m)globo.append(el('kbd','',m[2]));
  document.body.append(globo);
  const r=e.getBoundingClientRect(),w=globo.offsetWidth,h=globo.offsetHeight;
  /* en la barra de la izquierda sale al lado, para no tapar el botón de abajo */
  const lado=r.left<70&&r.width<90&&r.top>60&&r.right+w+14<innerWidth;
  globo.style.left=Math.round(lado?r.right+10:Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2)))+'px';
  globo.style.top=Math.round(lado?r.top+r.height/2-h/2:r.bottom+h+10<innerHeight?r.bottom+8:r.top-h-8)+'px'}
addEventListener('pointerover',ev=>{
  if(ev.pointerType!=='mouse'||ev.buttons)return;
  const e=ev.target.closest&&ev.target.closest('[title],[data-gt]');
  if(e===sobre){if(e&&e.getAttribute('title'))guarda(e);return}
  suelta();if(!e||e.tagName==='IFRAME')return;
  sobre=e;guarda(e);reloj=setTimeout(muestra,380)},true);
addEventListener('pointerout',ev=>{if(sobre&&!sobre.contains(ev.relatedTarget))suelta()},true);
/* al hacer clic la app vuelve a ver su «title» tal cual */
addEventListener('pointerdown',()=>{quitarGlobo();devuelve(sobre)},true);
addEventListener('keydown',suelta,true);addEventListener('wheel',quitarGlobo,{capture:true,passive:true});addEventListener('blur',suelta);

/* ---------- 2. palito repartidor (extras.js lo llama antes de sacar su tarjeta «¡Listo!») ---------- */
let ocupado=0;
const NOMBRE=n=>{const e=/\.([a-z0-9]{2,5})$/i.exec(n||'');return e?e[1].toUpperCase():'★'};
function entregar(archivo,alLlegar){
  if(!document.body||document.hidden||quieto()||ligero()||leer('grc-fx-entrega')==='no'||Date.now()-ocupado<3200||!Element.prototype.animate)return false;
  ocupado=Date.now();
  let dado=false;const llego=()=>{if(dado)return;dado=true;if(alLlegar)alLlegar()};
  const pie=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gm-pie'))||0,base=innerHeight-pie-62,meta=Math.max(120,innerWidth-330);
  const yo=el('div','gr-rep');yo.innerHTML='<svg viewBox="0 0 44 62" aria-hidden="true"><g><circle cx="22" cy="12" r="7.5"/><path d="M22 20v20"/><path d="M22 27L9 14M22 27L35 14"/><path class="p1" d="M22 40v20"/><path class="p2" d="M22 40v20"/></g></svg>';
  const caja=el('div','gr-paq');caja.append(el('b','',NOMBRE(archivo)));
  yo.style.cssText='left:0;top:'+base+'px';caja.style.cssText='left:-1px;top:'+(base-24)+'px';document.body.append(yo,caja);
  const ir=[{translate:'-60px 0'},{translate:meta+'px 0'}],op={duration:1250,easing:'cubic-bezier(.3,.1,.5,1)',fill:'forwards'};
  yo.animate(ir,op);const a=caja.animate(ir,op);
  /* por si la pestaña se esconde a medias */
  const limpiar=setTimeout(()=>{yo.remove();caja.remove();llego()},3200);
  a.onfinish=()=>{
    yo.classList.add('llego');yo.animate([{translate:meta+'px 0'},{translate:meta+'px -26px'},{translate:meta+'px 0'},{translate:meta+'px -14px'},{translate:meta+'px 0'}],{duration:760,easing:'ease-out',fill:'forwards'});
    const dx=innerWidth-58-meta,dy=12-(base-24);
    caja.animate([{translate:meta+'px 0',rotate:'0deg',scale:'1'},{translate:(meta+dx*.35)+'px '+(dy*.8)+'px',rotate:'200deg',scale:'.9',offset:.55},{translate:(meta+dx)+'px '+dy+'px',rotate:'360deg',scale:'.3'}],{duration:620,easing:'cubic-bezier(.35,0,.6,1)',fill:'forwards'}).onfinish=()=>{
      caja.remove();llego();yo.animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards'}).onfinish=()=>{yo.remove();clearTimeout(limpiar)};
      const x=innerWidth-52,y=8,ok=el('div','gr-listo','✓');ok.style.cssText='left:'+x+'px;top:'+y+'px';document.body.append(ok);
      ok.animate([{scale:'.2',opacity:0},{scale:'1.25',opacity:1,offset:.25},{scale:'1',opacity:1,offset:.75},{scale:'.6',opacity:0}],{duration:1000,fill:'forwards'}).onfinish=()=>ok.remove();
      for(let i=0;i<10;i++){const d=el('i','gr-destello'),an=i/10*6.283;d.style.cssText='left:'+(x+15)+'px;top:'+(y+15)+'px;background:'+['#ffd84d','#b9a6f2','#8fdcc2','#f2a6c4'][i%4];document.body.append(d);
        d.animate([{translate:'0 0',opacity:1},{translate:Math.cos(an)*44+'px '+Math.sin(an)*44+'px',opacity:0,rotate:'180deg'}],{duration:600,easing:'ease-out',fill:'forwards'}).onfinish=()=>d.remove()}}}
  return true}

/* ---------- 3. modo ligero ---------- */
const ADORNOS=['paseo','disena','camina','pajaro','intro','anim','carga','chispas','repe','travieso','bomba','cielo','vivos','nieve'];
function aplicar(){
  document.documentElement.classList.toggle('gr-ligero',ligero());
  for(const m of['GRCamina','GRPajaro','GRNieve','GRChispa'])try{window[m]&&window[m].aplicar&&window[m].aplicar()}catch(_){}}
function aviso(texto){const a=el('div');a.id='gr-nota';a.setAttribute('role','status');a.append(el('span','',texto));document.body.append(a);setTimeout(()=>a.remove(),4200)}
function poner(si,callado){
  if(si===ligero())return;
  if(si){
    const antes={};for(const k of ADORNOS){antes[k]=leer('grc-fx-'+k);guardar('grc-fx-'+k,'no')}
    antes.asc=leer('grc-asc');guardar('grc-asc','no');antes.ahorro=leer('gr-ahorro');guardar('gr-ahorro','1');
    guardar('grc-ligero',JSON.stringify(antes));
  }else{
    let antes={};try{antes=JSON.parse(leer('grc-ligero'))||{}}catch(_){}
    for(const k of ADORNOS)guardar('grc-fx-'+k,antes[k]===undefined?null:antes[k]);
    guardar('grc-asc',antes.asc===undefined?null:antes.asc);guardar('gr-ahorro',antes.ahorro===undefined?null:antes.ahorro);
    guardar('grc-ligero',null)}
  aplicar();
  if(!callado)aviso(si?t('⚡ Modo ligero puesto. El 3D baja su calidad la próxima vez que lo abras.','⚡ Light mode on. 3D lowers its quality next time you open it.'):t('Modo ligero quitado. Los adornos vuelven.','Light mode off. The extras are back.'))}
function ofrecer(){
  if(ligero()||leer('grc-ligero-oferta')||document.getElementById('gr-oferta')||!document.body)return;
  guardar('grc-ligero-oferta','1');
  const a=el('div');a.id='gr-oferta';a.setAttribute('role','alertdialog');
  const f=el('div'),si=el('button','si',t('⚡ Activar Modo ligero','⚡ Turn on Light mode')),no=el('button','',t('✕ Ahora no','✕ Not now'));
  si.onclick=()=>{a.remove();poner(true)};no.onclick=()=>a.remove();f.append(si,no);
  a.append(el('span','',t('🐢 La app va con tirones en esta compu. El Modo ligero apaga los adornos y baja la calidad del 3D. Se quita en Ver.','🐢 The app is stuttering on this computer. Light mode turns the extras off and lowers 3D quality. Turn it off in View.')),f);
  document.body.append(a)}
/* tirones de verdad: muchas tareas largas en medio minuto (sin contar la carga inicial) */
let largas=[];
try{new PerformanceObserver(l=>{for(const x of l.getEntries())if(x.startTime>15000)largas.push([x.startTime,x.duration]);
  const desde=performance.now()-30000;largas=largas.filter(x=>x[0]>desde);
  if(largas.length>=14&&largas.reduce((s,x)=>s+x[1],0)>4500){largas=[];ofrecer()}}).observe({type:'longtask'})}catch(_){}
document.documentElement.classList.toggle('gr-ligero',ligero());

window.GRDetalles={entregar,ligero,poner,ofrecer,alternar:()=>poner(!ligero())};
})();
