/* Detalles especiales: el palito celebra cuando bajas un archivo, el edificio de pisos (Alt + P)
   con su sótano de respaldos, fuegos artificiales de año nuevo y el palito que se queda dormido si te vas. */
(function(){
'use strict';
if(window.GRExtras)return;
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const poco=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
const nodo=(tag,id,html)=>{const e=document.createElement(tag);if(id)e.id=id;if(html)e.innerHTML=html;return e};
/* los idiomas de la portada también */
const IDIOMA=(document.documentElement.lang||'es').slice(0,2);
const T={es:['Pisos','¡Listo!','archivos',a=>'¡Feliz '+a+'!'],en:['Floors','Done!','files',a=>'Happy '+a+'!'],fr:['Étages','C’est fait !','fichiers',a=>'Bonne année '+a+' !'],
  ja:['フロア','完了！','ファイル',a=>a+'年あけましておめでとう！'],zh:['楼层','完成！','个文件',a=>a+' 新年快乐！']}[IDIOMA]||null;
const L=T||['Pisos','¡Listo!','archivos',a=>'¡Feliz '+a+'!'];
const COLORES=['#b9a6f2','#f2a6c4','#f5c98a','#ffe27a','#9fd8a8','#8fdcc2','#9cc4f5'];
const al=(a,b)=>a+Math.random()*(b-a);
/* el palito de la casa; los brazos se pueden animar aparte */
const palito=(extra,brazos)=>`<svg viewBox="0 0 48 66" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="14" r="8"/><path d="M24 22v20"/><path class="br" d="${brazos||'M10 38l14-10 14 10'}"/><path d="M24 42l-10 20M24 42l10 20"/></g>${extra||''}</svg>`;

/* ---------- 1. celebración al bajar un archivo ---------- */
let cola=[],tCola=0,ultimo='',cuando=0;
function anotar(a){
  const n=(a.getAttribute('download')||'').trim();if(!a.hasAttribute('download'))return;
  const ahora=Date.now();if(n===ultimo&&ahora-cuando<900)return;ultimo=n;cuando=ahora;
  cola.push(n||'archivo');clearTimeout(tCola);tCola=setTimeout(celebrar,160)}
function celebrar(){
  const n=cola.splice(0);if(!n.length)return;
  /* primero el repartidor lleva el archivo; la tarjeta sale cuando llega */
  if(!(window.GRDetalles&&GRDetalles.entregar(n[0],()=>tarjeta(n))))tarjeta(n)}
function tarjeta(n){
  const v=$('#grx-listo');if(v)v.remove();
  const d=nodo('div','grx-listo',`<div class="grx-conf"></div><div class="grx-salta">${palito('','M8 14l16 14 16-14')}</div><div class="grx-txt"><b></b><span></span></div>`);
  d.querySelector('b').textContent=L[1];
  d.setAttribute('role','status');
  d.querySelector('span').textContent=n.length>1?'⬇ '+n.length+' '+L[2]:'⬇ '+n[0];
  const c=d.querySelector('.grx-conf');
  if(!poco())for(let i=0;i<30;i++){const p=document.createElement('i'),g=al(-2.8,-.35),r=al(60,170);
    p.style.cssText=`--x:${(Math.cos(g)*r).toFixed(0)}px;--y:${(Math.sin(g)*r).toFixed(0)}px;--g:${al(-400,400).toFixed(0)}deg;--c:${COLORES[i%COLORES.length]};animation-delay:${al(0,.12).toFixed(2)}s`;c.append(p)}
  document.body.append(d);
  setTimeout(()=>d.classList.add('fuera'),2400);setTimeout(()=>d.remove(),2800)}
const clic=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){try{anotar(this)}catch(_){}return clic.apply(this,arguments)};
addEventListener('click',e=>{const a=e.target&&e.target.closest&&e.target.closest('a[download]');if(a)anotar(a)},true);

/* ---------- 2. el edificio: los 7 pisos de una mirada ---------- */
let edif=null;
function cerrarEdificio(){if(!edif)return;const e=edif;edif=null;e.classList.add('fuera');setTimeout(()=>e.remove(),180)}
function edificio(){
  const A=window.GRAsc;if(!A)return;if(edif)return cerrarEdificio();
  A.foto();
  const aqui=A.actual()||'animador';let n=Math.max(0,A.pisos.findIndex(p=>p.id===aqui));
  edif=nodo('div','grx-edif',`<div class="torre"><div class="techo"><i></i></div><div class="pisos"></div><div class="suelo"></div><button type="button" class="sotano"><em>S</em><b>🗄 Respaldo</b></button></div>`);
  edif.querySelector('.sotano').onclick=sotano;
  edif.setAttribute('role','dialog');edif.setAttribute('aria-label','Pisos');
  const caja=edif.querySelector('.pisos');
  A.pisos.forEach((p,i)=>{const b=nodo('button','',`<em></em><img alt=""><b></b><span class="hueco"></span>`);b.type='button';
    b.style.setProperty('--c',p.color);b.style.animationDelay=(i*.028).toFixed(3)+'s';
    b.querySelector('em').textContent=p.n;b.querySelector('b').textContent=p.icono+' '+p.nombre;
    b.querySelector('img').src=A.miniatura(p);
    b.onpointerenter=()=>marcar(i);b.onfocus=()=>marcar(i);b.onclick=()=>subir(i);caja.append(b)});
  const cab=nodo('div','',palito('','M10 38l14-10 14 10'));cab.className='cabina';caja.append(cab);
  function marcar(i){n=(i+A.pisos.length)%A.pisos.length;caja.querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k===n));
    const b=caja.querySelectorAll('button')[n];cab.style.translate='0 '+(b.offsetTop+(b.offsetHeight-cab.offsetHeight)/2)+'px';cab.style.setProperty('--c',A.pisos[n].color)}
  function subir(i){const p=A.pisos[i];cerrarEdificio();if(p.id!==aqui)A.ir(p.id)}
  edif.marcar=marcar;edif.subir=()=>subir(n);edif.mover=d=>marcar(n+d);edif.numero=k=>{const i=A.pisos.findIndex(p=>p.n===k);if(i>=0)subir(i)};
  edif.onpointerdown=e=>{if(e.target===edif)cerrarEdificio()};
  document.body.append(edif);marcar(n);requestAnimationFrame(()=>{cab.classList.add('viva')})}
addEventListener('keydown',e=>{
  if(e.altKey&&!e.ctrlKey&&e.key.toLowerCase()==='p'){e.preventDefault();e.stopImmediatePropagation();edificio();return}
  if(!edif)return;e.stopImmediatePropagation();
  if(e.key==='Escape')cerrarEdificio();
  else if(e.key==='ArrowUp'){e.preventDefault();edif.mover(-1)}
  else if(e.key==='ArrowDown'){e.preventDefault();edif.mover(1)}
  else if(e.key==='Enter'){e.preventDefault();edif.subir()}
  else if(/^[1-7]$/.test(e.key))edif.numero(+e.key);
  else if(e.key==='0'||e.key.toLowerCase()==='s')sotano()},true);
/* el sótano: guardar o recuperar todo. Antes se guarda lo que tienes abierto. */
async function sotano(){
  cerrarEdificio();
  try{if(window.GRGuardar)await GRGuardar();if(window.GRProj&&GRProj.flush)await GRProj.flush()}catch(_){}
  location.href=(location.pathname.includes('/modulos/')?'':'modulos/')+'respaldo.html'}
/* botón «Pisos» junto al logo, en todas las barras */
function ponerBoton(){
  if($('#grx-pisos')||!window.GRAsc)return;
  const boton=()=>{const b=nodo('button','','🛗 <b></b>');b.querySelector('b').textContent=L[0];b.type='button';b.className='grx-pisos';b.title=L[0]+' (Alt + P)';b.onclick=edificio;return b};
  const marca=$('#top .marca, #top .gr-brand, .bar .gr-brand');
  if(marca){const b=boton();b.id='grx-pisos';marca.after(b);return}
  const acts=$('#ed .ed-acts');if(acts){const b=boton();b.id='grx-pisos';b.classList.add('btn');acts.prepend(b)}
  const top=$('header.top .top-actions');if(top){const b=boton();b.classList.add('btn');if(!acts)b.id='grx-pisos';top.prepend(b)}}

/* ---------- 3. fuegos artificiales de año nuevo ---------- */
function fiesta(forzar){
  const h=new Date(),m=h.getMonth(),d=h.getDate(),esDia=(m===11&&d===31&&h.getHours()>=12)||(m===0&&d<=2);
  if(!forzar&&!esDia)return;
  const clave=h.getFullYear()+'-'+m+'-'+d;if(!forzar&&leer('grc-fiesta')===clave)return;guardar('grc-fiesta',clave);
  if($('#grx-fiesta'))return;
  const anio=m===11?h.getFullYear()+1:h.getFullYear();
  const f=nodo('div','grx-fiesta',`<canvas></canvas><div class="cartel"><div class="saluda">${palito('<path d="M17 8l7-12 7 12z" fill="#ff7fa8" stroke="none"/><circle cx="24" cy="-4" r="2.6" fill="#ffd84d"/>','M10 40l14-12 13-14')}</div><b></b><button type="button" aria-label="Cerrar">✕</button></div>`);
  const cartel=f.querySelector('.cartel');cartel.querySelector('b').textContent=esDia?L[3](anio):'🎆';
  document.body.append(f);
  const c=f.querySelector('canvas'),g=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  let chispas=[],vivo=true,t0=performance.now(),ultima=0;
  const fin=()=>{if(!vivo)return;vivo=false;f.classList.add('fuera');setTimeout(()=>f.remove(),500)};
  cartel.querySelector('button').onclick=fin;
  const estalla=()=>{const x=al(c.width*.12,c.width*.88),y=al(c.height*.1,c.height*.5),col=COLORES[al(0,COLORES.length)|0],N=46;
    for(let i=0;i<N;i++){const a=i/N*6.283+al(-.06,.06),v=al(1.4,4.6);chispas.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vida:1,col})}};
  if(!poco()){let antes=t0,sig=0;
    const paso=t=>{if(!vivo)return;const k=Math.min(3,(t-antes)/16.7);antes=t;
      if(t-t0<5200&&t>sig){estalla();sig=t+al(240,520)}
      g.globalCompositeOperation='destination-out';g.globalAlpha=1;g.fillStyle=`rgba(0,0,0,${Math.min(1,.2*k)})`;g.fillRect(0,0,c.width,c.height);
      g.globalCompositeOperation='lighter';
      for(const p of chispas){p.x+=p.vx*k;p.y+=p.vy*k;p.vy+=.045*k;p.vx*=.985;p.vida-=.014*k;if(p.vida>0){g.globalAlpha=p.vida;g.fillStyle=p.col;g.fillRect(p.x-1.5,p.y-1.5,3.2,3.2)}}
      chispas=chispas.filter(p=>p.vida>0);requestAnimationFrame(paso)};
    requestAnimationFrame(paso)}
  setTimeout(fin,7000)}

/* ---------- 4. si te vas un rato, el palito se duerme en una esquina ---------- */
let tSueno=0,dormido=null;
function despertar(){
  clearTimeout(tSueno);tSueno=setTimeout(dormir,240000);
  if(!dormido)return;const d=dormido;dormido=null;d.classList.add('susto');setTimeout(()=>d.remove(),750)}
function dormir(){
  if(dormido||document.hidden||poco()||(window.GRCamina&&GRCamina.si()))return; /* el de la barra ya duerme */
  if([...document.querySelectorAll('video,audio')].some(v=>!v.paused))return;
  dormido=nodo('div','grx-sueno',`<span class="z"><i>z</i><i>z</i><i>Z</i></span>${palito('','M12 40l12-10 12 10')}`);
  document.body.append(dormido);
  const d=dormido;setTimeout(()=>d.classList.add('quieto'),30000)}
for(const e of ['pointermove','pointerdown','keydown','wheel'])addEventListener(e,()=>{if(dormido)despertar();else{clearTimeout(tSueno);tSueno=setTimeout(dormir,240000)}},{passive:true,capture:true});

window.GRExtras={edificio,sotano,fiesta,celebrar:n=>{cola.push(n||'archivo');celebrar()},dormir};
function arrancar(){ponerBoton();despertar();
  /* que el navegador no borre tus proyectos si le falta espacio (Firefox preguntaría: ahí no) */
  if(!/Firefox/.test(navigator.userAgent))try{navigator.storage.persist()}catch(_){}
  /* la fiesta espera a que se vea la app */
  const mira=n=>{if($('#grc-carga')&&n<60)return setTimeout(()=>mira(n+1),200);setTimeout(()=>fiesta(false),700)};
  setTimeout(()=>mira(0),300)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrancar);else arrancar();
})();
