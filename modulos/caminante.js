/* Game Resources Creator: el palito de la barra. Camina por la barra de abajo, se duerme si no haces nada
   y salta si le acercas el mouse. No tapa ningún clic. */
(function(){
'use strict';
if(window.GRCamina)return;
const si=()=>{try{return localStorage.getItem('grc-fx-camina')!=='no'}catch(_){return true}};
const quieto=matchMedia('(prefers-reduced-motion: reduce)');
const DORMIR=60000,ANCHO=36,VEL=38;
let cita=false,tc=0,y=null,x=60,dir=1,tm=0,ultimo=Date.now(),estado='',salto=0,llega=0;
const CSS='#gr-camina{position:fixed;left:0;bottom:calc(var(--gm-pie,0px) - 2px);width:36px;height:46px;z-index:46;pointer-events:none;color:#ece9f4;transition:transform linear;will-change:transform;contain:layout style}'+
'#gr-camina svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 2px #000c);transform-origin:50% 100%}'+
'#gr-camina g{fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}'+
'#gr-camina .a,#gr-camina .b{transform-box:view-box;transform-origin:24px 40px}#gr-camina .c,#gr-camina .d{transform-box:view-box;transform-origin:24px 27px}'+
'#gr-camina.camina .a,#gr-camina.camina .d{animation:grc-paso .6s steps(5,jump-both) infinite alternate}#gr-camina.camina .b,#gr-camina.camina .c{animation:grc-paso .6s steps(5,jump-both) infinite alternate-reverse}'+
'@keyframes grc-paso{from{rotate:-26deg}to{rotate:26deg}}'+
'#gr-camina.salta svg{animation:grc-salta .5s ease-out}@keyframes grc-salta{45%{translate:0 -22px}}'+
'#gr-camina.duerme svg{rotate:90deg;translate:-19px -13px;scale:.9}#gr-camina.duerme{opacity:.75}'+
'#gr-camina .z{position:absolute;left:30px;bottom:26px;display:none;font:800 12px Inter,system-ui,sans-serif}#gr-camina.duerme .z{display:block}'+
'#gr-camina .z i{display:inline-block;font-style:normal;animation:grc-z 2.4s ease-in-out infinite}#gr-camina .z i:nth-child(2){animation-delay:.5s}#gr-camina .z i:nth-child(3){animation-delay:1s}'+
'@keyframes grc-z{0%,100%{opacity:0;translate:0 4px}50%{opacity:1;translate:0 -6px}}'+
'#gr-camina.corre .a,#gr-camina.corre .b,#gr-camina.corre .c,#gr-camina.corre .d{animation-duration:.2s}'+
'body.cine #gr-camina,body.focus #gr-camina,html.cine #gr-camina{display:none}';
const SVG='<svg viewBox="0 0 48 66" aria-hidden="true"><g><circle cx="24" cy="14" r="8"/><path d="M24 22v18"/><path class="c" d="M24 27l-10 13"/><path class="d" d="M24 27l10 13"/><path class="a" d="M24 40l-7 22"/><path class="b" d="M24 40l7 22"/></g></svg><span class="z"><i>z</i><i>z</i><i>Z</i></span>';
const donde=()=>{const m=new DOMMatrixReadOnly(getComputedStyle(y).transform);return m.m41};
function poner(e){estado=e;if(y)y.className=e}
function parar(){if(!y)return;x=donde();y.style.transitionDuration='0s';y.style.transform='translateX('+x+'px)'}
function andar(){
  clearTimeout(tm);if(!y||estado==='duerme'||cita)return;
  const max=Math.max(80,innerWidth-ANCHO-10);let meta=8+Math.random()*(max-8);if(Math.abs(meta-x)<80)meta=x<max/2?Math.min(max,x+220):Math.max(8,x-220);
  dir=meta>x?1:-1;const s=Math.abs(meta-x)/VEL;
  poner('camina');y.style.transitionDuration=s+'s';y.style.transform='translateX('+meta+'px)';llega=Date.now()+s*1000;
  tm=setTimeout(()=>{x=meta;poner('');tm=setTimeout(andar,2500+Math.random()*6000)},s*1000)}
function dormir(){if(cita)return;clearTimeout(tm);parar();poner('duerme')}
function despertar(){if(cita||estado!=='duerme')return;poner('salta');tm=setTimeout(()=>{poner('');andar()},600)}
function saltar(){if(!y||cita||Date.now()-salto<1500||estado==='duerme')return;salto=Date.now();const antes=estado;clearTimeout(tm);parar();poner('salta');tm=setTimeout(()=>{poner('');andar()},antes==='camina'?520:900)}
function crear(){
  if(y||!si()||quieto.matches||!document.body)return;
  if(!document.getElementById('grc-camina-css')){const s=document.createElement('style');s.id='grc-camina-css';s.textContent=CSS;document.head.appendChild(s)}
  y=document.createElement('div');y.id='gr-camina';y.setAttribute('aria-hidden','true');y.innerHTML=SVG;y.style.transform='translateX('+x+'px)';document.body.append(y);
  ultimo=Date.now();poner('');tm=setTimeout(andar,1200)}
function quitar(){clearTimeout(tm);if(y){y.remove();y=null}estado=''}
const aplicar=()=>si()?crear():quitar();
let ult=0;
addEventListener('pointermove',e=>{ultimo=Date.now();if(!y)return;if(estado==='duerme')return despertar();
  if(ultimo-ult<90)return;ult=ultimo;const r=y.getBoundingClientRect();if(Math.hypot(e.clientX-(r.left+18),e.clientY-(r.top+24))<44)saltar()},{capture:true,passive:true});
for(const e of['pointerdown','keydown','wheel'])addEventListener(e,()=>{ultimo=Date.now();despertar()},{capture:true,passive:true});
setInterval(()=>{if(y&&estado!=='duerme'&&Date.now()-ultimo>DORMIR)dormir()},3000);
if(document.readyState==='complete')setTimeout(crear,900);else addEventListener('load',()=>setTimeout(crear,900));
/* para encontrarse con el palito travieso */
const rect=()=>y&&y.getClientRects().length?y.getBoundingClientRect():null;
function citar(meta,vel){if(!y)return 0;cita=true;clearTimeout(tm);clearTimeout(tc);if(estado==='duerme')poner('');parar();
  meta=Math.max(8,Math.min(innerWidth-ANCHO-10,meta));const s=Math.abs(meta-x)/vel;void y.offsetWidth;
  poner(vel>100?'camina corre':'camina');y.style.transitionDuration=s+'s';y.style.transform='translateX('+meta+'px)';
  tc=setTimeout(()=>{x=meta;if(cita)poner('')},s*1000);return s*1000}
function brazo(arriba){const c=y&&y.querySelector('.c');if(c)c.setAttribute('d',arriba?'M24 27L7 12':'M24 27l-10 13')}
function suelta(){if(!cita)return;cita=false;clearTimeout(tc);brazo(false);if(y){parar();poner('');clearTimeout(tm);tm=setTimeout(andar,1800)}ultimo=Date.now()}
window.GRCamina={si,aplicar,dormir,rect,citar,brazo,suelta,estado:()=>estado};
})();
