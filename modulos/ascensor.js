/* El ascensor: las 7 herramientas son pisos. Cambiar de herramienta sube o baja,
   y cada piso del camino muestra su última imagen (o una portada si no hay). Alt + ↑ / ↓. */
(function(){
'use strict';
const enMod=location.pathname.includes('/modulos/'),R=enMod?'../':'',M=enMod?'':'modulos/';
const P=[ /* de arriba a abajo */
 {id:'animador',n:7,nombre:'Animador',icono:'✏️',color:'#b9a6f2',url:R+'index.html',arch:'index.html'},
 {id:'video',n:6,nombre:'Editor de video',icono:'🎬',color:'#f2a6c4',url:R+'index.html#editor-video'},
 {id:'fuentes',n:5,nombre:'Creador de fuentes',icono:'🔤',color:'#f5c98a',url:M+'fuentes.html',arch:'fuentes.html'},
 {id:'particulas',n:4,nombre:'Editor de partículas',icono:'✨',color:'#ffe27a',url:M+'particulas.html',arch:'particulas.html'},
 {id:'modelador',n:3,nombre:'Modelador 3D',icono:'🧊',color:'#9fd8a8',url:M+'modelador-3d.html',arch:'modelador-3d.html'},
 {id:'sprites',n:2,nombre:'Sprites',icono:'👾',color:'#8fdcc2',url:M+'sprites.html',arch:'sprites.html'},
 {id:'explorar',n:1,nombre:'Explorar',icono:'🌍',color:'#9cc4f5',url:M+'explorar.html',arch:'explorar.html'}];
const pos=id=>P.findIndex(p=>p.id===id);
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const $=s=>document.querySelector(s);
const quieto=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||leer('grc-asc')==='no';
function actual(){
  const a=location.pathname.split('/').pop()||'index.html',p=P.find(x=>x.arch===a);
  if(!p)return null;
  if(p.id==='animador'){const ed=$('#ed');if(ed&&ed.getClientRects().length)return'video'}
  return p.id}

/* ---------- última imagen de cada piso ---------- */
function lienzo(id){
  const s={video:'#edView',modelador:'#gl',sprites:'#cv',particulas:'#cv',fuentes:'#cv'}[id];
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
  explorar:`<g fill="none" stroke="${c}" stroke-width="6"><circle cx="160" cy="100" r="72"/><ellipse cx="160" cy="100" rx="32" ry="72"/><path d="M88 100h144M100 62h120M100 138h120"/></g>`}[p.id];
  return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="640" height="400">${d}</svg>`)}

/* ---------- la cabina ---------- */
function portada(p){
  const d=document.createElement('div');d.className='piso';d.style.setProperty('--c',p.color);
  d.innerHTML='<header><b></b><span></span></header><figure><img alt=""></figure>';
  d.querySelector('b').textContent=p.n;d.querySelector('span').textContent=p.icono+' '+p.nombre;
  const im=d.querySelector('img'),f=leer('grc-piso-'+p.id);im.src=f||arte(p);if(f)im.className='real';
  return d}
function cabina(){
  const o=document.createElement('div');o.id='asc';o.innerHTML='<div class="hueco"></div><nav></nav>';
  const nav=o.lastChild;for(const p of P){const b=document.createElement('i');b.textContent=p.n;b.style.setProperty('--c',p.color);nav.append(b)}
  return o}
const luz=(o,i)=>o.querySelectorAll('nav i').forEach((b,k)=>b.classList.toggle('on',k===i));
let ac=null;
function ding(){
  if(leer('grc-ding')==='no')return;
  try{ac=ac||new AudioContext();const t=ac.currentTime;
    for(const[f,d]of[[1318,0],[1047,.09]]){const os=ac.createOscillator(),g=ac.createGain();os.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.05,t+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d+.35);os.connect(g).connect(ac.destination);os.start(t+d);os.stop(t+d+.4)}}catch(_){}}
const espera=ms=>new Promise(r=>setTimeout(r,ms));
async function abrirPuertas(o){
  await o.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out',fill:'forwards'}).finished;o.remove()}

let viajando=false;
async function ir(id,accion){
  const de=actual(),a=pos(id);if(a<0||viajando)return;
  const p=P[a],d=pos(de);
  /* dentro de index.html, animador y editor son la misma página */
  const misma=(id==='video'&&de==='animador')||(id==='animador'&&de==='video');
  if(de===id)return;
  const hacer=accion||(misma?()=>$(id==='video'?'#btnEditor':'#edAnim').click():null);
  const navegar=()=>{if(misma)hacer();else location.href=p.url};
  if(quieto()||d<0){navegar();return}
  viajando=true;foto();
  const o=cabina(),h=o.firstChild,i0=Math.min(a,d),i1=Math.max(a,d),k=i1-i0;
  for(let i=i0;i<=i1;i++)h.append(portada(P[i]));
  const y=i=>`translateY(${-(i-i0)*100}%)`;h.style.transform=y(d);luz(o,d);document.documentElement.append(o);
  try{
    await o.animate([{opacity:0},{opacity:1}],{duration:110}).finished;
    const dur=Math.min(1250,430+190*(k-1)),an=h.animate([{transform:y(d)},{transform:y(a)}],{duration:dur,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'});
    const t=setInterval(()=>{const m=new DOMMatrix(getComputedStyle(h).transform);luz(o,i0+Math.round(-m.m42/(h.clientHeight||1)))},40);
    setTimeout(ding,Math.max(0,dur-180));
    await an.finished;clearInterval(t);luz(o,a);
    if(misma){hacer();await espera(260);foto();await abrirPuertas(o);viajando=false}
    else{try{sessionStorage.setItem('grc-llega',JSON.stringify({id,t:Date.now()}))}catch(_){}
      await espera(60);location.href=p.url;
      /* si no se llega a ir (sin internet, descarga…), no dejar la puerta cerrada */
      setTimeout(()=>{o.remove();viajando=false},4000)}
  }catch(_){o.remove();viajando=false;navegar()}}

/* ---------- llegada a la otra página ---------- */
let llega=null;try{llega=JSON.parse(sessionStorage.getItem('grc-llega'));sessionStorage.removeItem('grc-llega')}catch(_){}
if(llega&&Date.now()-llega.t<6000&&pos(llega.id)>=0){
  const a=pos(llega.id),o=cabina();o.firstChild.append(portada(P[a]));luz(o,a);document.documentElement.append(o);
  const abrir=async()=>{for(let i=0;i<40&&llega.id==='video'&&actual()!=='video';i++)await espera(60);await espera(180);await abrirPuertas(o)};
  if(document.readyState==='complete')abrir();else addEventListener('load',abrir);
  setTimeout(()=>o.remove(),5000)}
addEventListener('pageswap',e=>{if(viajando&&e.viewTransition)e.viewTransition.skipTransition()});
addEventListener('pagereveal',e=>{if(llega&&e.viewTransition)e.viewTransition.skipTransition()});
addEventListener('pageshow',e=>{if(e.persisted){const o=$('#asc');if(o)o.remove();viajando=false}});
addEventListener('pagehide',foto);

/* ---------- por dónde se llama al ascensor ---------- */
function piso(url){
  const u=new URL(url,location.href);if(u.origin!==location.origin)return null;
  const a=u.pathname.split('/').pop()||'index.html';
  if(a==='index.html'&&u.hash==='#editor-video')return'video';
  if(u.hash)return null;
  const p=P.find(x=>x.arch===a);return p?p.id:null}
addEventListener('click',e=>{
  if(!e.isTrusted||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!e.target.closest)return;
  const b=e.target.closest('#btnEditor,#edAnim');
  if(b){if(quieto())return;e.preventDefault();e.stopImmediatePropagation();ir(b.id==='edAnim'?'animador':'video',()=>b.click());return}
  const l=e.target.closest('a[href]');if(!l||l.target||l.hasAttribute('download'))return;
  const id=piso(l.href);if(!id||!actual()||id===actual())return;
  e.preventDefault();ir(id)},true);
addEventListener('keydown',e=>{
  if(!e.altKey||e.ctrlKey||e.metaKey||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;
  const i=pos(actual()),n=i+(e.key==='ArrowUp'?-1:1);if(i<0)return;
  e.preventDefault();e.stopImmediatePropagation();if(P[n])ir(P[n].id)},true);

window.GRAsc={ir,pisos:P,foto,actual};
})();
