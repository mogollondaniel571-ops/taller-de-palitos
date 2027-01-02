/* Game Resources Creator: «Califícame». Abre las estrellas de Microsoft Store. La tarjeta sale una sola vez,
   después de bajar algo y con 3 días de uso. */
(function(){
'use strict';
if(window.GRCalif)return;
const ID='9NWN2SG3JW1B',DIAS='grc-dias',YA='grc-calif';
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const en=(document.documentElement.lang||'es').startsWith('en'),t=(a,b)=>en?b:a;
const windows=/Windows NT/.test(navigator.userAgent);
function abrir(){guardar(YA,'1');quitar();
  if(windows){const a=document.createElement('a');a.href='ms-windows-store://review/?ProductId='+ID;document.body.append(a);a.click();a.remove()}
  else window.open('https://apps.microsoft.com/detail/'+ID,'_blank','noopener')}
let caja=null;function quitar(){if(caja){caja.remove();caja=null}}
function tarjeta(){
  if(caja||leer(YA))return;guardar(YA,'1');
  if(!document.getElementById('grcal-css')){const s=document.createElement('style');s.id='grcal-css';s.dataset.fijo='1';s.textContent=
  '#grcal{position:fixed;right:16px;bottom:40px;z-index:460;display:flex;gap:12px;align-items:center;padding:14px 16px;background:#24212b;border:1px solid #ffcf33;border-radius:16px;color:#ece9f4;font:13px Inter,system-ui,sans-serif;box-shadow:0 14px 40px #000a;animation:grcal .5s cubic-bezier(.2,1.3,.4,1)}@keyframes grcal{from{transform:translateY(140%)}}'+
  '#grcal .p{width:46px;height:64px;flex:none;color:#fff;overflow:visible}#grcal .e{transform-origin:24px 4px;animation:grcale 1.6s ease-in-out infinite alternate}@keyframes grcale{from{transform:rotate(-10deg) scale(.94)}to{transform:rotate(10deg) scale(1.1)}}'+
  '#grcal b{display:block;font-size:15px;margin-bottom:9px}#grcal div div{display:flex;gap:6px}#grcal button{font:700 12.5px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:9px;padding:8px 12px;cursor:pointer;margin:0;width:auto;height:auto}#grcal .s{background:#ffcf33;color:#111}'+
  '@media(prefers-reduced-motion:reduce){#grcal,#grcal .e{animation:none}}';document.head.append(s)}
  caja=document.createElement('div');caja.id='grcal';caja.setAttribute('role','dialog');
  caja.innerHTML='<svg class="p" viewBox="0 0 48 66" aria-hidden="true"><path class="e" d="M24-10l4.2 8.6 9.5 1.3-6.9 6.6 1.7 9.4L24 11.4l-8.5 4.5 1.7-9.4-6.9-6.6 9.5-1.3z" fill="#ffcf33"/><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="25" r="6.5" fill="currentColor"/><path d="M24 32v16M24 36L13 27l2-12M24 36l11-9-2-12M24 48l-7 16M24 48l7 16"/></g></svg><div><b></b><div><button class="s"></button><button class="n"></button></div></div>';
  caja.querySelector('b').textContent=t('¿Te gusta la app?','Do you like the app?');const s=caja.querySelector('.s'),n=caja.querySelector('.n');
  s.textContent=t('Calificar','Rate');n.textContent=t('Ahora no','Not now');s.onclick=abrir;n.onclick=quitar;document.body.append(caja)}
/* días distintos de uso */
const hoy=new Date().toDateString();let d;try{d=JSON.parse(leer(DIAS)||'[]')}catch(_){d=[]}if(!Array.isArray(d))d=[];
if(d.length<3&&!d.includes(hoy)){d.push(hoy);guardar(DIAS,JSON.stringify(d))}
const toca=()=>{if(d.length>=3&&!leer(YA))setTimeout(tarjeta,2500)};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[download]');if(a)toca()},true);
const clic=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.hasAttribute('download')&&!this.isConnected)toca();return clic.apply(this,arguments)};
window.GRCalif={abrir,tarjeta};
})();
