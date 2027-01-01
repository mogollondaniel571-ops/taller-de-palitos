/* Carga y ascensor.
   Carga: tapa la página hasta que tu proyecto guardado ya está puesto (así no parpadea vacío).
   Ascensor: las 8 herramientas son pisos; cambiar de herramienta sube o baja y cada piso
   del camino muestra su última imagen (o una portada si no hay). Alt + ↑ / ↓. */
(function(){
'use strict';
const enMod=location.pathname.includes('/modulos/'),R=enMod?'../':'',M=enMod?'':'modulos/';
const P=[ /* de arriba a abajo */
 {id:'animador',n:8,nombre:'Animador',icono:'✏️',color:'#b9a6f2',url:R+'index.html',arch:'index'},
 {id:'video',n:7,nombre:'Editor de video',icono:'🎬',color:'#f2a6c4',url:R+'index.html#editor-video'},
 {id:'fuentes',n:6,nombre:'Creador de fuentes',icono:'🔤',color:'#f5c98a',url:M+'fuentes.html',arch:'fuentes'},
 {id:'interfaces',n:5,nombre:'Creador de interfaces',icono:'🖥',color:'#8ecbff',url:M+'interfaces.html',arch:'interfaces'},
 {id:'particulas',n:4,nombre:'Editor de partículas',icono:'✨',color:'#ffe27a',url:M+'particulas.html',arch:'particulas'},
 {id:'modelador',n:3,nombre:'Modelador 3D',icono:'🧊',color:'#9fd8a8',url:M+'modelador-3d.html',arch:'modelador-3d'},
 {id:'sprites',n:2,nombre:'Sprites',icono:'👾',color:'#8fdcc2',url:M+'sprites.html',arch:'sprites'},
 {id:'explorar',n:1,nombre:'Explorar',icono:'🌍',color:'#9cc4f5',url:M+'explorar.html',arch:'explorar'}];
const pos=id=>P.findIndex(p=>p.id===id);
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const $=s=>document.querySelector(s);
const espera=ms=>new Promise(r=>setTimeout(r,ms));
const poco=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const quieto=()=>poco()||leer('grc-asc')==='no';
/* Cloudflare quita el «.html» de las direcciones: hay que reconocer las dos formas */
function archivo(ruta){const a=ruta.split('/').pop().replace(/\.html$/,'');return/^(|en|ja|zh|fr)$/.test(a)?'index':a}
function actual(){
  const a=archivo(location.pathname),p=P.find(x=>x.arch===a);
  if(!p)return null;
  if(p.id==='animador'){const ed=$('#ed');if(ed&&ed.getClientRects().length)return'video'}
  return p.id}

/* ---------- ¿ya está todo puesto? ---------- */
let darListo;const listo=new Promise(r=>{darListo=r});
window.GRCarga={listo:()=>darListo()};
document.addEventListener('DOMContentLoaded',()=>{
  let n=0;
  const mira=()=>{
    /* las herramientas con proyectos avisan cuando terminan de abrir el tuyo; el animador llama a GRCarga.listo() */
    if(window.GRProj){if(GRProj.ready)return darListo()}
    else if(!$('#ed'))return darListo();
    if(++n<240)setTimeout(mira,33);else darListo()};
  mira()});
setTimeout(()=>darListo(),9000);
const pintado=()=>new Promise(r=>{requestAnimationFrame(()=>requestAnimationFrame(r));setTimeout(r,200)});

/* ---------- última imagen de cada piso ---------- */
function lienzo(id){
  const s={video:'#edView',modelador:'#gl',sprites:'#cv',particulas:'#cv',fuentes:'#cv',interfaces:'#lz'}[id];
  if(s&&$(s))return $(s);
  let m=null,a=0;for(const c of document.querySelectorAll('canvas')){if(c.closest('#ed,#asc')||!c.getClientRects().length)continue;const r=c.getBoundingClientRect();if(r.width*r.height>a){a=r.width*r.height;m=c}}
  return m}
function foto(){
  const id=actual();if(!id||id==='explorar')return;
  try{
    const c=lienzo(id);if(!c||!c.width||!c.height)return;
    /* el 3D hay que pintarlo justo antes de copiarlo */
    if(id==='modelador'&&typeof rend!=='undefined')rend.render(sc,cam);
    const k=Math.min(640/c.width,400/c.height),w=Math.max(1,Math.round(c.width*k)),h=Math.max(1,Math.round(c.height*k));
    const t=document.createElement('canvas');t.width=w;t.height=h;const g=t.getContext('2d');
    g.fillStyle=id==='animador'?'#fff':'#17151c';g.fillRect(0,0,w,h);g.imageSmoothingEnabled=k<1;g.drawImage(c,0,0,w,h);
    guardar('grc-piso-'+id,t.toDataURL('image/jpeg',.72))}catch(_){}}

/* ---------- portadas de respaldo (dibujos propios) ---------- */
function arte(p){
  const c=p.color,d={
  animador:`<g fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="160" cy="50" r="22"/><path d="M160 74V126M160 88l-38 20M160 88l36-26M160 126l-30 44M160 126l36 34 18-6"/></g>`,
  video:`<rect x="60" y="45" width="200" height="110" rx="12" fill="none" stroke="${c}" stroke-width="7"/><path d="M142 76v48l40-24z" fill="${c}"/><path d="M60 175h200" stroke="${c}" stroke-width="12" stroke-dasharray="26 10"/>`,
  fuentes:`<text x="160" y="142" text-anchor="middle" font-family="Georgia,serif" font-size="128" font-weight="700" fill="${c}">Aa</text><path d="M55 165h210" stroke="${c}" stroke-width="5" stroke-dasharray="4 10"/>`,
  particulas:`<g fill="${c}">${Array.from({length:34},(_,i)=>{const a=i*2.4,r=14+i*2.4;return`<circle cx="${(160+Math.cos(a)*r).toFixed(1)}" cy="${(100+Math.sin(a)*r).toFixed(1)}" r="${(9-i*.2).toFixed(1)}"/>`}).join('')}</g>`,
  modelador:`<g stroke="#17151c" stroke-width="3" stroke-linejoin="round"><path d="M160 30l66 36-66 36-66-36z" fill="${c}"/><path d="M94 66l66 36v70l-66-36z" fill="${c}" opacity=".7"/><path d="M226 66l-66 36v70l66-36z" fill="${c}" opacity=".45"/></g>`,
  sprites:`<g fill="${c}">${['0110110','1111111','1111111','0111110','0011100','0001000'].map((f,y)=>[...f].map((v,x)=>v==='1'?`<rect x="${76+x*24}" y="${30+y*24}" width="22" height="22"/>`:'').join('')).join('')}</g>`,
  interfaces:`<rect x="45" y="30" width="230" height="140" rx="16" fill="none" stroke="${c}" stroke-width="7"/><rect x="66" y="50" width="96" height="18" rx="9" fill="${c}"/><circle cx="246" cy="59" r="11" fill="${c}"/><rect x="110" y="92" width="100" height="30" rx="12" fill="${c}"/><rect x="110" y="130" width="100" height="22" rx="10" fill="${c}" opacity=".55"/>`,
  explorar:`<g fill="none" stroke="${c}" stroke-width="6"><circle cx="160" cy="100" r="72"/><ellipse cx="160" cy="100" rx="32" ry="72"/><path d="M88 100h144M100 62h120M100 138h120"/></g>`}[p.id];
  return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="640" height="400">${d}</svg>`)}
const miniatura=p=>leer('grc-piso-'+p.id)||arte(p);

/* ---------- la cabina ---------- */
const BRAZOS={quieto:'M8 27l8-7 8 7',arriba:'M7 12l9 8 9-8',saludo:'M8 27l8-7 9-9'};
function portada(p){
  const d=document.createElement('div');d.className='piso';d.style.setProperty('--c',p.color);
  d.innerHTML='<header><b></b><span></span></header><figure><img alt=""></figure><u></u>';
  d.querySelector('b').textContent=p.n;d.querySelector('span').textContent=p.icono+' '+p.nombre;
  const im=d.querySelector('img'),f=leer('grc-piso-'+p.id);im.src=f||arte(p);if(f)im.className='real';
  return d}
function cabina(){
  const o=document.createElement('div');o.id='asc';o.innerHTML='<div class="hueco"></div><nav><em></em></nav>';
  const nav=o.lastChild;for(const p of P){const b=document.createElement('i');b.textContent=p.n;b.style.setProperty('--c',p.color);nav.append(b)}
  nav.insertAdjacentHTML('beforeend','<svg class="pasajero" viewBox="0 0 32 46" aria-hidden="true"><g fill="none" stroke="#ffd84d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="9" r="6"/><path d="M16 15v15"/><path class="brazos" d="'+BRAZOS.quieto+'"/><path d="M9 43l7-13 7 13"/></g></svg>');
  return o}
const luz=(o,i)=>o.querySelectorAll('nav i').forEach((b,k)=>b.classList.toggle('on',k===i));
function gesto(o,clase,brazos){const s=o.querySelector('.pasajero');if(!s)return;s.setAttribute('class','pasajero '+clase);s.querySelector('.brazos').setAttribute('d',BRAZOS[brazos])}
let ac=null;
function ding(){
  if(leer('grc-ding')==='no')return;
  try{ac=ac||new AudioContext();const t=ac.currentTime;
    for(const[f,d]of[[1318,0],[1047,.09]]){const os=ac.createOscillator(),g=ac.createGain();os.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.05,t+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d+.35);os.connect(g).connect(ac.destination);os.start(t+d);os.stop(t+d+.4)}}catch(_){}}
/* las puertas se parten por la mitad y se abren hacia los lados */
async function abrirPuertas(o){
  o.classList.add('puertas');
  const d=o.cloneNode(true);o.style.clipPath='inset(0 50% 0 0)';d.style.clipPath='inset(0 0 0 50%)';document.documentElement.append(d);
  const op={duration:poco()?1:460,easing:'cubic-bezier(.7,0,.25,1)',fill:'forwards'};
  try{await Promise.race([Promise.all([o.animate([{transform:'none'},{transform:'translateX(-50%)'}],op).finished,d.animate([{transform:'none'},{transform:'translateX(50%)'}],op).finished]),espera(900)])}catch(_){}
  o.remove();d.remove()}

/* antes de irte de una herramienta, se guarda */
function guardarTodo(){
  const f=window.GRProj&&GRProj.ready?GRProj.flush:window.GRGuardar;
  return f?Promise.race([Promise.resolve().then(f),espera(1500)]).catch(()=>{}):Promise.resolve()}

let viajando=false;
async function ir(id,accion){
  const de=actual(),a=pos(id);if(a<0||viajando||de===id)return;
  const p=P[a],d=pos(de);
  /* dentro de index.html, animador y editor son la misma página */
  const misma=(id==='video'&&de==='animador')||(id==='animador'&&de==='video');
  const hacer=accion||(misma?()=>$(id==='video'?'#btnEditor':'#edAnim').click():null);
  const guardado=misma?Promise.resolve():guardarTodo();
  const salir=async()=>{
    if(misma){hacer();return}
    await guardado;
    /* para caer en el piso que pediste y no en el último que usaste */
    if(id==='animador')guardar('tp-mode','anim');else if(id==='video')guardar('tp-mode','editor');
    location.href=p.url};
  viajando=true;
  if(quieto()||d<0){await salir();if(misma)viajando=false;return}
  foto();
  const o=cabina(),h=o.firstChild,i0=Math.min(a,d),i1=Math.max(a,d),k=i1-i0,sube=a<d;
  for(let i=i0;i<=i1;i++)h.append(portada(P[i]));
  const y=i=>`translateY(${-(i-i0)*100}%)`;h.style.transform=y(d);luz(o,d);
  o.querySelector('em').textContent=sube?'▲':'▼';document.documentElement.append(o);
  try{
    await o.animate([{opacity:0},{opacity:1}],{duration:110}).finished;
    const dur=Math.min(1200,420+180*(k-1)),an=h.animate([{transform:y(d)},{transform:y(a)}],{duration:dur,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'});
    gesto(o,sube?'sube':'baja',sube?'quieto':'arriba');
    const t=setInterval(()=>{const m=new DOMMatrix(getComputedStyle(h).transform);luz(o,i0+Math.round(-m.m42/(h.clientHeight||1)))},50);
    setTimeout(ding,Math.max(0,dur-180));
    await an.finished;clearInterval(t);luz(o,a);gesto(o,'llega','saludo');
    if(misma){hacer();await espera(200);await pintado();foto();await abrirPuertas(o);viajando=false}
    else{try{sessionStorage.setItem('grc-llega',JSON.stringify({id,t:Date.now()}))}catch(_){}
      await salir();
      /* si no se llega a ir (sin internet, descarga…), no dejar la puerta cerrada */
      setTimeout(()=>{o.remove();viajando=false},6000)}
  }catch(_){o.remove();viajando=false;salir()}}

/* ---------- llegada a la otra página, o primera carga ---------- */
let llega=null;try{llega=JSON.parse(sessionStorage.getItem('grc-llega'));sessionStorage.removeItem('grc-llega')}catch(_){}
if(llega&&Date.now()-llega.t<8000&&pos(llega.id)>=0){
  const a=pos(llega.id),o=cabina();o.firstChild.append(portada(P[a]));luz(o,a);gesto(o,'','saludo');document.documentElement.append(o);
  const tarda=setTimeout(()=>o.classList.add('esperando'),450);
  (async()=>{await listo;for(let i=0;i<50&&llega.id==='video'&&actual()!=='video';i++)await espera(60);await pintado();clearTimeout(tarda);await abrirPuertas(o)})();
  setTimeout(()=>o.remove(),11000)}
else if(actual()&&actual()!=='explorar'){
  llega=null;
  const p=P[pos(actual())],o=document.createElement('div');o.id='grc-carga';
  o.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="17" fill="#ffd84d"/><g fill="none" stroke="#141218" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="17" r="7" pathLength="1"/><path d="M32 24v17" pathLength="1"/><path d="M20 35l12-8 12 8" pathLength="1"/><path d="M22 54l10-13 10 13" pathLength="1"/></g></svg><b></b><i></i>';
  o.querySelector('b').textContent=p.arch==='index'?'Game Resources Creator':p.nombre;document.documentElement.append(o);
  /* sin esperas de adorno: en cuanto está listo, fuera */
  (async()=>{await listo;await pintado();o.classList.add('fuera');await espera(180);o.remove()})();
  setTimeout(()=>o.remove(),11000)}
else llega=null;
addEventListener('pageswap',e=>{if(viajando&&e.viewTransition)e.viewTransition.skipTransition()});
addEventListener('pagereveal',e=>{if(llega&&e.viewTransition)e.viewTransition.skipTransition()});
addEventListener('pageshow',e=>{if(e.persisted){document.querySelectorAll('#asc,#grc-carga').forEach(o=>o.remove());viajando=false}});
addEventListener('pagehide',foto);

/* ---------- por dónde se llama al ascensor ---------- */
function piso(url){
  const u=new URL(url,location.href);if(u.origin!==location.origin)return null;
  const a=archivo(u.pathname);
  if(a==='index'&&u.hash==='#editor-video')return'video';
  if(u.hash)return null;
  if(a==='index'&&/\/modulos\/$/.test(u.pathname))return null;
  const p=P.find(x=>x.arch===a);return p?p.id:null}
/* se atiende antes que nadie, para que ningún otro código cambie de página a mitad del viaje */
addEventListener('click',e=>{
  if(!e.isTrusted||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!e.target.closest)return;
  const b=e.target.closest('#btnEditor,#edAnim');
  if(b){if(quieto())return;e.preventDefault();e.stopImmediatePropagation();ir(b.id==='edAnim'?'animador':'video',()=>b.click());return}
  const l=e.target.closest('a[href]');if(!l||l.target||l.hasAttribute('download'))return;
  const id=piso(l.href);if(!id||!actual())return;
  e.preventDefault();e.stopImmediatePropagation();if(id!==actual())ir(id)},true);
addEventListener('keydown',e=>{
  if(!e.altKey||e.ctrlKey||e.metaKey||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;
  const i=pos(actual()),n=i+(e.key==='ArrowUp'?-1:1);if(i<0)return;
  e.preventDefault();e.stopImmediatePropagation();if(P[n])ir(P[n].id)},true);

window.GRAsc={ir,pisos:P,foto,actual,miniatura};

/* ---------- apertura instantánea y avisos de versión nueva ---------- */
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&location.port!=='47321'){
  const habia=!!navigator.serviceWorker.controller;let reg=null,ultima=Date.now();
  addEventListener('load',()=>{navigator.serviceWorker.register(R+'sw.js').then(r=>{reg=r}).catch(()=>{})});
  /* al volver a la pestaña se mira si hay versión nueva (como mucho cada 10 minutos) */
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&reg&&Date.now()-ultima>6e5){ultima=Date.now();reg.update().catch(()=>{})}});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(!habia||$('#grc-nueva'))return;
    const d=document.createElement('div');d.id='grc-nueva';d.innerHTML='<span>✨ Versión nueva lista</span><button type="button">🔄 Recargar</button><button type="button" aria-label="Cerrar">✕</button>';
    const [ir_,no]=d.querySelectorAll('button');
    ir_.onclick=async()=>{await guardarTodo();location.reload()};no.onclick=()=>d.remove();document.body.append(d)})}
})();
