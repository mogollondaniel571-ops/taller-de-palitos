/* Diversión: palito cargador, chispas del pincel, racha y repetición del dibujo. Todo se apaga en «Diversión». */
(function(){
'use strict';
if(window.GRChispa)return;
const YO=document.currentScript&&document.currentScript.src;
const $=s=>document.querySelector(s),leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const en=(document.documentElement.lang||'es').startsWith('en'),t=(es,i)=>en?i:es;
const si=k=>leer('grc-fx-'+k)!=='no',poco=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const al=(a,b)=>a+Math.random()*(b-a);
const nodo=(tag,id,html)=>{const e=document.createElement(tag);if(id)e.id=id;if(html)e.innerHTML=html;return e};
const palito=(brazos,extra)=>`<svg viewBox="0 0 48 66" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="14" r="8"/><path d="M24 22v20"/><path class="br" d="${brazos}"/><path class="p1" d="M24 42l-10 20"/><path class="p2" d="M24 42l10 20"/></g>${extra||''}</svg>`;
const FUENTE=()=>$('#view')||$('#cv'); /* el lienzo: animador o sprites */
const color=()=>{if(window.GRColor){return GRColor()||'#cfcbd8'}const c=$('#col');return c?c.value:'#ffd84d'};

/* ---------- estilos ---------- */
document.head.append(nodo('style','',`
.grf-b{display:inline-flex;align-items:center;gap:6px;flex:none;padding:6px 10px;border-radius:9px;border:1px solid #0b0a0e;background:#2f2b38;color:#f3f1f8;font:700 12px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.grf-b:hover{background:#3b3647}
.grf-b.fuego.apagado i{filter:grayscale(1);opacity:.6}
.grf-b.fuego i{font-style:normal;display:inline-block;transform-origin:50% 90%}.grf-b.fuego:hover i{animation:grf-fuego .45s ease-in-out infinite alternate}
.grf-b.fuego.sube{animation:grf-fuego-boton .7s}
@keyframes grf-fuego{to{transform:scale(1.12,.92) rotate(5deg)}}
@keyframes grf-fuego-boton{40%{transform:scale(1.4);box-shadow:0 0 18px #ff9d3c}}
#grf-capa{position:fixed;inset:0;pointer-events:none;z-index:2147483000}
#grf-carga{position:fixed;left:50%;bottom:28px;translate:-50% 0;width:min(460px,90vw);height:96px;z-index:2147483001;pointer-events:none;color:#f3f1f8}
#grf-carga .riel{position:absolute;left:0;right:0;bottom:8px;height:16px;border-radius:9px;background:#24232f;border:2px solid #0b0a0e;overflow:hidden}
#grf-carga .lleno{height:100%;width:0;background:linear-gradient(90deg,#9cc4f5,#b9a6f2,#f2a6c4);transition:width .25s}
#grf-carga .quien{position:absolute;bottom:22px;left:0;width:44px;margin-left:-34px;transition:left .25s;filter:drop-shadow(0 2px 2px #000a)}
#grf-carga .quien svg{display:block;width:44px;height:60px;transform:rotate(14deg)}
#grf-carga .p1,#grf-carga .p2{transform-origin:24px 42px;animation:grf-paso .5s ease-in-out infinite alternate}
#grf-carga .p2{animation-direction:alternate-reverse}
@keyframes grf-paso{from{transform:rotate(-18deg)}to{transform:rotate(18deg)}}
#grf-carga b{position:absolute;right:0;top:34px;font:800 14px Inter,system-ui,sans-serif;text-shadow:0 1px 3px #000}
#grf-carga .gota{position:absolute;left:34px;top:4px;font-size:14px;opacity:0}
#grf-carga.cansado .gota{animation:grf-gota 1s ease-in infinite}
#grf-carga.cansado .p1,#grf-carga.cansado .p2{animation-duration:1.1s}
#grf-carga.cansado svg{transform:rotate(30deg)}
@keyframes grf-gota{20%{opacity:1}to{opacity:0;transform:translate(6px,26px)}}
.grf-velo{position:fixed;inset:0;z-index:2147482000;background:#0b0a0ecc;display:grid;place-items:center;padding:16px}
.grf-caja{background:#1d1c26;color:#f3f1f8;border:2px solid #0b0a0e;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;max-width:min(760px,94vw);max-height:94vh;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 20px 60px #0009}
.grf-caja header,.grf-caja .fila{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.grf-caja header b{font-size:17px;margin-right:auto}
.grf-caja canvas{max-width:100%;max-height:60vh;align-self:center;border-radius:10px;background:#fff}
.grf-caja .grf-b[aria-pressed=true]{background:#b9a6f2;color:#17122b}
.grf-caja .grf-b:disabled{opacity:.45;cursor:default}
.grf-lista{display:grid;grid-template-columns:repeat(2,minmax(150px,1fr));gap:8px}
.grf-lista .grf-b{justify-content:center;padding:14px}
.grf-travi{position:fixed;width:30px;height:41px;z-index:2147481000;pointer-events:none;color:#ffd84d;filter:drop-shadow(0 1px 1px #000);transform-origin:50% 66%}
.grf-travi.cae{animation:grf-aterriza .24s ease-out}
@keyframes grf-aterriza{45%{scale:1.18 .8}}
.grf-travi svg{width:30px;height:41px;overflow:visible;scale:var(--mira,1) 1;transform-origin:50% 5%}
.grf-travi.colgado svg{animation:grf-cuelga 1.6s ease-in-out infinite alternate}
.grf-travi.sentado .p2{animation:grf-patea 1s ease-in-out infinite alternate}
.grf-travi .lp{display:none}.grf-travi[data-lapiz] .lp{display:inline}
.grf-travi.dibuja svg{animation:none}
#grf-garabato{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147480999;transition:opacity .6s}
@keyframes grf-cuelga{from{rotate:-9deg}to{rotate:9deg}}
@keyframes grf-patea{from{d:path("M24 42l14 2 2 16")}to{d:path("M24 42l14 2 12 11")}}
#grf-bomba{position:fixed;inset:0;pointer-events:none;z-index:2147483002}
html[data-cielo] :is(.stage,#stage){transition:background-color 2s}
html[data-cielo=amanecer] :is(.stage,#stage){background:linear-gradient(#3b3266,#8a5a7e 55%,#e0a07a)!important}
html[data-cielo=dia] :is(.stage,#stage){background:linear-gradient(#35527a,#5d86ad 60%,#9dc0d6)!important}
html[data-cielo=tarde] :is(.stage,#stage){background:linear-gradient(#2c2750,#7b3f6b 55%,#d9774f)!important}
html[data-cielo=amanecer] :is(header.top,#top){background:linear-gradient(90deg,#2a2440,#523552,#6b4440)!important}
html[data-cielo=dia] :is(header.top,#top){background:linear-gradient(90deg,#1f2c44,#27425f,#2f5473)!important}
html[data-cielo=tarde] :is(header.top,#top){background:linear-gradient(90deg,#262140,#4d2b49,#6a3a31)!important}
html[data-cielo=noche] :is(header.top,#top){background:radial-gradient(1px 1px at 14% 20%,#fff 60%,transparent 100%),radial-gradient(1.5px 1.5px at 38% 75%,#fff 60%,transparent 100%),radial-gradient(1px 1px at 57% 12%,#fff 60%,transparent 100%),radial-gradient(1px 1px at 73% 60%,#fff 60%,transparent 100%),radial-gradient(1.5px 1.5px at 91% 25%,#fff 60%,transparent 100%),linear-gradient(90deg,#11122a,#1d1b42,#2a2250)!important}
html[data-cielo=noche] :is(.stage,#stage){background:radial-gradient(1.5px 1.5px at 6% 12%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 17% 68%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 23% 31%,#fff 50%,transparent 100%),radial-gradient(1.5px 1.5px at 34% 9%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 41% 83%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 52% 22%,#fff 50%,transparent 100%),radial-gradient(1.5px 1.5px at 63% 72%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 71% 14%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 79% 47%,#fff 50%,transparent 100%),radial-gradient(1.5px 1.5px at 88% 27%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 94% 76%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 11% 91%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 58% 94%,#fff 50%,transparent 100%),radial-gradient(1px 1px at 97% 7%,#fff 50%,transparent 100%),linear-gradient(#0b0c1f,#1c1a3d 65%,#2e2450)!important}
`));

/* ---------- 1. palito cargador ---------- */
let carga=null,tCarga=0,inicio=0,deExportar=false;
function finCarga(){clearInterval(tCarga);if(carga){carga.remove();carga=null}}
function progreso(p){
  if(!si('carga'))return;
  if(!carga){if(p>=1)return;inicio=Date.now();
    carga=nodo('div','grf-carga',`<div class="riel"><div class="lleno"></div></div><div class="quien">${palito('M24 28l16 2M24 34l16-1','')}<span class="gota">💧</span></div><b></b>`);
    document.body.append(carga);
    tCarga=setInterval(()=>{const a=$('#expRing');if(deExportar&&a&&a.closest('[hidden]'))return finCarga();if(carga&&Date.now()-inicio>8000)carga.classList.add('cansado')},400)}
  const v=Math.max(0,Math.min(1,p));
  carga.querySelector('.lleno').style.width=v*100+'%';carga.querySelector('.quien').style.left=v*100+'%';carga.querySelector('b').textContent=Math.round(v*100)+'%';
  if(p>=1){clearInterval(tCarga);const c=carga;carga=null;c.classList.remove('cansado');c.querySelector('.br').setAttribute('d','M10 14l14 16 14-16');setTimeout(()=>c.remove(),1100)}}
addEventListener('gr-progreso',e=>{deExportar=true;progreso(e.detail)});

/* ---------- 2. chispas del color del pincel ---------- */
let capa=null,g=null,chispas=[],andando=false,dibujando=false;
function pintarChispas(){
  g.clearRect(0,0,capa.width,capa.height);
  for(const p of chispas){p.x+=p.vx;p.y+=p.vy;p.vy+=.08;p.v-=.035;if(p.v>0){g.globalAlpha=p.v;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r*p.v+.6,0,7);g.fill()}}
  chispas=chispas.filter(p=>p.v>0);
  if(chispas.length)requestAnimationFrame(pintarChispas);else{andando=false;g.clearRect(0,0,capa.width,capa.height)}}
function lanzar(x,y,n,c,fuerza){
  if(poco())return;
  if(!capa){capa=nodo('canvas','grf-capa');g=capa.getContext('2d');document.body.append(capa)}
  if(capa.width!==innerWidth||capa.height!==innerHeight){capa.width=innerWidth;capa.height=innerHeight}
  for(let i=0;i<n&&chispas.length<220;i++)chispas.push({x,y,vx:al(-1.6,1.6)*fuerza,vy:al(-2.2,.6)*fuerza,v:1,r:al(1.5,3.5),c});
  if(!andando){andando=true;requestAnimationFrame(pintarChispas)}}
let ultimaChispa=0;
addEventListener('pointermove',e=>{if(!dibujando||!si('chispas'))return;const n=performance.now();if(n-ultimaChispa<28)return;ultimaChispa=n;lanzar(e.clientX,e.clientY,2,color(),1)},{passive:true,capture:true});

/* ---------- 3. racha: un día más cada día que creas algo ---------- */
const dia=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
function racha(){let r={u:'',n:0};try{r=JSON.parse(leer('grc-racha'))||r}catch(_){}
  const a=new Date();a.setDate(a.getDate()-1);if(r.u!==dia(new Date())&&r.u!==dia(a))r.n=0;return r}
function sumar(){const r=racha(),hoy=dia(new Date());if(r.u===hoy)return;guardar('grc-racha',JSON.stringify({u:hoy,n:r.n+1}));pintarRacha(true)}
function pintarRacha(sube){const r=racha(),hoy=r.u===dia(new Date());
  document.querySelectorAll('.grf-b.fuego').forEach(b=>{b.hidden=!si('racha');b.classList.toggle('apagado',!hoy);b.querySelector('b').textContent=t('Racha ','Streak ')+r.n;
    if(sube){b.classList.remove('sube');void b.offsetWidth;b.classList.add('sube');const q=b.getBoundingClientRect();if(q.width&&si('racha'))lanzar(q.left+q.width/2,q.top+q.height/2,26,'#ff9d3c',1.6)}})}

/* ---------- 4. repetición: cómo hiciste tu dibujo ---------- */
let cuadros=[],tGrabar=0,ocupado=false,paso=1,cuenta=0;
function foto(forzar){
  const c=FUENTE();if(!c||!c.width||!si('repe')||(ocupado&&!forzar))return;
  if(!forzar&&cuenta++%paso)return;
  ocupado=true;
  const k=Math.min(1,960/Math.max(c.width,c.height)),o=document.createElement('canvas');o.width=Math.max(1,Math.round(c.width*k));o.height=Math.max(1,Math.round(c.height*k));
  const x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);x.imageSmoothingEnabled=k<1;x.drawImage(c,0,0,o.width,o.height);
  const lugar={b:null,chico:c.width<=256};cuadros.push(lugar);
  /* si el dibujo es muy largo, se guarda uno de cada dos y se sigue */
  if(cuadros.length>900){cuadros=cuadros.filter((_,i)=>!(i%2));paso*=2}
  o.toBlob(b=>{lugar.b=b;ocupado=false},'image/webp',.85)}
addEventListener('pointerdown',e=>{
  const c=e.target;if(!c||c.tagName!=='CANVAS'||e.button>0)return;
  if(c.closest('.grf-velo'))return;
  setTimeout(sumar,0);
  if(c!==FUENTE())return;
  dibujando=true;foto(true);clearInterval(tGrabar);tGrabar=setInterval(()=>foto(false),110)},true);
const soltar=()=>{if(!dibujando)return;dibujando=false;clearInterval(tGrabar);setTimeout(()=>foto(true),90)};
addEventListener('pointerup',soltar,true);addEventListener('pointercancel',soltar,true);

function velo(titulo){
  const v=nodo('div','',`<div class="grf-caja" role="dialog"><header><b></b><button type="button" class="grf-b x">✕ ${t('Cerrar','Close')}</button></header></div>`);v.className='grf-velo';
  v.querySelector('b').textContent=titulo;v.setAttribute('aria-label',titulo);
  const fin=()=>{v.remove();removeEventListener('keydown',tecla,true);if(v.alCerrar)v.alCerrar()},tecla=e=>{e.stopImmediatePropagation();if(e.key==='Escape')fin()};
  v.querySelector('.x').onclick=fin;v.onpointerdown=e=>{if(e.target===v)fin()};addEventListener('keydown',tecla,true);
  document.body.append(v);return v}
const boton=(html,fn)=>{const b=nodo('button','',html);b.type='button';b.className='grf-b';if(fn)b.onclick=fn;return b};
async function repeticion(){
  const v=velo(t('Repetición','Replay')),caja=v.firstChild;
  const c=document.createElement('canvas'),x=c.getContext('2d'),fila=nodo('div','');fila.className='fila';
  const imgs=[];let vivo=true,vertical=false,grabando=false,rec=null;
  v.alCerrar=()=>{vivo=false;if(rec&&rec.state!=='inactive'){rec.onstop=null;rec.stop()}};
  for(const q of cuadros){if(!q.b)continue;const i=await createImageBitmap(q.b);i.chico=q.chico;imgs.push(i)}
  if(!vivo)return;
  const pon=i=>{const m=imgs[i];x.fillStyle=vertical?'#16161d':'#fff';x.fillRect(0,0,c.width,c.height);if(!m)return;
    const k=Math.min(c.width/m.width,c.height/m.height),w=m.width*k,h=m.height*k;x.imageSmoothingEnabled=!m.chico;x.drawImage(m,(c.width-w)/2,(c.height-h)/2,w,h);
    const p=(i+1)/imgs.length;x.fillStyle='#b9a6f2';x.fillRect(0,c.height-10,c.width*p,10)};
  const medida=()=>{[c.width,c.height]=vertical?[1080,1920]:[1280,720]};
  const dura=()=>Math.min(14000,Math.max(3000,imgs.length*70));
  let t0=performance.now();
  const anima=ahora=>{if(!vivo)return;const d=dura(),f=(ahora-t0)%(d+1500);
    if(imgs.length)pon(Math.min(imgs.length-1,Math.floor(f/d*imgs.length)));
    if(grabando&&ahora-t0>=d+1400){grabando=false;rec.stop()}
    requestAnimationFrame(anima)};
  const hor=boton('🖥 '+t('Horizontal','Landscape')),ver=boton('📱 TikTok'),baja=boton('⬇ '+t('Descargar video','Download video')),cero=boton('🗑 '+t('Empezar de cero','Start over'));
  const elegir=vt=>{if(grabando)return;vertical=vt;medida();hor.setAttribute('aria-pressed',String(!vt));ver.setAttribute('aria-pressed',String(vt));t0=performance.now()};
  hor.onclick=()=>elegir(false);ver.onclick=()=>elegir(true);
  cero.onclick=()=>{cuadros=[];paso=1;v.querySelector('.x').click()};
  baja.onclick=()=>{
    const tipo=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));if(!tipo)return;
    const trozos=[];rec=new MediaRecorder(c.captureStream(30),{mimeType:tipo,videoBitsPerSecond:8e6});
    rec.ondataavailable=e=>{if(e.data.size)trozos.push(e.data)};
    rec.onstop=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob(trozos,{type:tipo.split(';')[0]}));a.href=u;a.download=t('repeticion','replay')+'.'+(tipo.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(u),20000);
      baja.disabled=false;progreso(1)};
    baja.disabled=true;deExportar=false;t0=performance.now();grabando=true;pon(0);rec.start();
    const marca=setInterval(()=>{if(!vivo||!grabando){clearInterval(marca);if(!vivo)finCarga();return}progreso(Math.min(.99,(performance.now()-t0)/(dura()+1400)))},200)};
  if(imgs.length>1){fila.append(hor,ver,baja,cero);caja.append(c,fila);elegir(false);requestAnimationFrame(anima)}
  else{const p=nodo('p','');p.textContent=t('Dibuja algo primero.','Draw something first.');caja.append(p)}}

/* ---------- 5. palito travieso: se sienta en los botones y huye del mouse ---------- */
/* Se queda pegado a su botón: si el botón se mueve, se esconde o se tapa, se muda. Salta en arco. */
let travi=null,tTravi=0,tSigue=0,ratonX=-999,ratonY=-999,casa=null,volando=0,llegoEn=0,sinSitio=0;
const POSES={sentado:['M12 38l12-9 12 9','M24 42l-14 2 -2 16','M24 42l14 2 2 16'],colgado:['M14 4L10 19 24 28 38 19 34 4','M24 42l-7 20','M24 42l7 20'],parado:['M10 38l14-10 14 10','M24 42l-10 20','M24 42l10 20'],salta:['M11 14l13 17 13-17','M24 42l-12 8 5 11','M24 42l12 8 -5 11'],dibuja:['M13 41L24 30 40 35','M24 42l-10 20','M24 42l10 20']};
const VENTANAS='.grf-velo,.overlay,.gm-menu,#vel,#mExp,#graj,#grq,#grn,#gmu,[role=dialog]:not(#ed)';
const hayVentana=()=>[...document.querySelectorAll(VENTANAS)].some(v=>v.getClientRects().length&&getComputedStyle(v).visibility!=='hidden');
function pose(n){const q=POSES[n];travi.className='grf-travi '+n;['.br','.p1','.p2'].forEach((k,i)=>travi.querySelector(k).setAttribute('d',q[i]))}
/* un botón sirve si se ve entero y nada lo tapa */
function libre(b){if(!b.isConnected)return null;const r=b.getBoundingClientRect();
  if(r.width<=46||r.height<=20||r.top<=4||r.bottom>=innerHeight-4||r.left<0||r.right>innerWidth||b.closest('[hidden]')||b.closest(VENTANAS))return null;
  return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')===b?r:null}
function sitios(){return [...document.querySelectorAll('button')].map(b=>({b,r:libre(b)})).filter(q=>q.r&&(!casa||q.b!==casa.b))}
/* dónde le toca estar respecto a su botón: sentado con la cadera en el borde, o colgado de las manos */
function puesto(r){const x=r.left+Math.min(Math.max(0,r.width-30),casa.dx),y=casa.como==='sentado'?r.top-27:r.bottom-3;return{x,y}}
const mover=(x,y)=>{travi.style.left=x+'px';travi.style.top=y+'px'};
function saltarA(x1,y1,alLlegar){
  const x0=parseFloat(travi.style.left)||0,y0=parseFloat(travi.style.top)||0,d=Math.hypot(x1-x0,y1-y0);
  const dura=Math.min(850,260+d*.55),alto=Math.min(110,34+d*.14),t0=performance.now();
  if(Math.abs(x1-x0)>4)travi.style.setProperty('--mira',x1<x0?-1:1);
  travi.style.opacity=1;
  pose('salta');cancelAnimationFrame(volando);
  const paso=ahora=>{if(!travi)return;const k=Math.min(1,Math.max(0,(ahora-t0)/dura));
    mover(x0+(x1-x0)*k,Math.max(2,y0+(y1-y0)*k-Math.sin(Math.PI*k)*alto));
    if(k<1)volando=requestAnimationFrame(paso);else{volando=0;llegoEn=performance.now();alLlegar()}};
  volando=requestAnimationFrame(paso)}
function mudarse(){
  if(!travi||modo||document.hidden||dibujando||volando||hayVentana())return;
  const l=sitios().filter(({r})=>Math.hypot(r.left+r.width/2-ratonX,r.top-ratonY)>220);if(!l.length)return;
  const{b,r}=l[al(0,l.length)|0],como=r.top>70&&Math.random()<.65?'sentado':'colgado';
  casa={b,como,dx:al(4,Math.max(5,r.width-34))};
  const{x,y}=puesto(r);
  saltarA(x,y,()=>{const q=libre(casa.b);if(!q){casa=null;return}const p=puesto(q);mover(p.x,p.y);pose(casa.como);travi.classList.add('cae')})}
/* mientras está quieto, sigue a su botón */
function seguir(){
  if(!travi||document.hidden)return;
  const ventana=hayVentana();travi.style.opacity=ventana?0:1;if(ventana){if(modo)dejar();return}
  if(modo||volando)return;
  const r=casa&&libre(casa.b);
  if(r){sinSitio=0;const{x,y}=puesto(r);mover(x,y);return}
  /* su botón desapareció: salta a otro (sin volverse transparente) */
  if(++sinSitio>1){sinSitio=0;casa=null;mudarse()}}
function travieso(){
  const quiero=si('travieso')&&!poco();
  if(!quiero){if(travi){dejar();travi.remove();travi=null;casa=null;clearInterval(tTravi);clearInterval(tSigue);cancelAnimationFrame(volando);volando=0}return}
  if(travi)return;
  travi=nodo('div','',palito(POSES.parado[0]));travi.querySelector('svg').insertAdjacentHTML('beforeend','<g class="lp"><path d="M36 23L44 47" fill="none" stroke="#ff9d3c" stroke-width="6" stroke-linecap="round"/><path d="M40.5 48l5.5 5 1-7.5z" fill="#f3f1f8"/></g>');pose('parado');mover(-40,innerHeight*.6);document.body.append(travi);
  tSigue=setInterval(seguir,120);tTravi=setInterval(numero,14000);setTimeout(mudarse,1200)}
/* ---------- sus números: subirse al cursor y dibujar con el lápiz ---------- */
let modo=null,turno=0,movio=Date.now(),dentro=false,vaivenes=[],antesX=0,rumbo=0,apagado=null;
/* lo deja todo como estaba */
function dejar(){turno++;modo=null;cancelAnimationFrame(volando);volando=0;$('#grf-garabato')?.remove();
  if(travi){delete travi.dataset.lapiz;travi.style.removeProperty('--mira')}if(apagado){apagado.style.opacity='';apagado=null}}
function bajar(){dejar();casa=null;mudarse()}
function subirAlCursor(){
  if(!travi||modo||volando||hayVentana())return;
  dejar();modo='cursor';casa=null;const mio=turno;vaivenes=[];
  saltarA(ratonX-12,ratonY-27,()=>{const t0=performance.now();
    const paso=()=>{if(mio!==turno||!travi)return;
      if(performance.now()-t0>12000)return bajar();
      /* quieto: sentado encima de la flecha; moviéndose: colgado de ella */
      const mueve=Date.now()-movio<260,n=mueve?'colgado':'sentado',x=mueve?ratonX-10:ratonX-12,y=mueve?ratonY+17:ratonY-27;
      if(!travi.classList.contains(n))pose(n);
      const ax=parseFloat(travi.style.left)||0,ay=parseFloat(travi.style.top)||0;mover(ax+(x-ax)*.3,ay+(y-ay)*.3);
      requestAnimationFrame(paso)};
    paso()})}
const GARABATOS=['M50 88C5 58 8 18 32 18c11 0 18 9 18 18 0-9 7-18 18-18 24 0 27 40-18 70','M50 6L62 38 96 40 69 61 79 94 50 74 21 94 31 61 4 40 38 38 50 6',
  'M50 50c6 0 8 9 0 10-12 1-16-16-2-21 17-6 30 14 18 29-15 18-46 7-43-19 3-30 40-45 62-25','M50 10c54 0 54 80 0 80S-4 10 50 10M34 36v8M66 36v8M30 62c10 16 30 16 40 0',
  'M12 92V46L50 12l38 34v46H12M40 92V64h20v28'];
const NS='http://www.w3.org/2000/svg',pausa=ms=>new Promise(r=>setTimeout(r,ms));
const vuela=(x,y)=>new Promise(r=>saltarA(x,y,r));
const botonLapiz=()=>[...document.querySelectorAll('button')].find(b=>/l[aá]piz|pincel|pencil|brush|lápis|dibujar|draw/i.test((b.title||'')+' '+(b.getAttribute('aria-label')||'')+' '+b.textContent)&&libre(b));
/* el lienzo más grande que se vea */
function papel(){let m=null,a=0;for(const c of document.querySelectorAll('canvas')){const r=c.getBoundingClientRect();if(r.width*r.height>a&&r.width>200&&r.height>160&&getComputedStyle(c).visibility!=='hidden'){a=r.width*r.height;m=r}}
  return m||{left:innerWidth*.25,top:innerHeight*.2,width:innerWidth*.5,height:innerHeight*.6}}
async function dibujarAlgo(){
  if(!travi||modo||volando||hayVentana())return;
  dejar();modo='lapiz';casa=null;const mio=turno,sigue=()=>mio===turno&&travi;
  const b=botonLapiz(),icono=b&&(b.querySelector('svg,gr-i,i,canvas')||b);let r=b&&b.getBoundingClientRect();
  if(b){await vuela(r.left+r.width/2-15,r.top-30);if(!sigue())return;pose('parado');await pausa(450);if(!sigue())return;apagado=icono;icono.style.opacity='.15'}
  travi.dataset.lapiz='1';pose('parado');await pausa(400);if(!sigue())return;
  /* busca un hueco en el lienzo */
  const p=papel(),lado=Math.min(110,p.height*.4),gx=p.left+al(.08,.75)*Math.max(1,p.width-lado),gy=p.top+al(.1,.65)*Math.max(1,p.height-lado),k=lado/100;
  const svg=document.createElementNS(NS,'svg');svg.id='grf-garabato';const t=document.createElementNS(NS,'path');
  for(const[n,v]of Object.entries({d:GARABATOS[al(0,GARABATOS.length)|0],transform:`translate(${gx} ${gy}) scale(${k})`,fill:'none',stroke:'#ffd84d','stroke-width':4.5,'stroke-linecap':'round','stroke-linejoin':'round'}))t.setAttribute(n,v);
  svg.append(t);document.body.append(svg);const L=t.getTotalLength();t.style.strokeDasharray=L;t.style.strokeDashoffset=L;
  const en=d=>{const q=t.getPointAtLength(d);return{x:gx+q.x*k-29,y:gy+q.y*k-33}};
  const ini=en(0);await vuela(ini.x,ini.y);if(!sigue())return;travi.style.removeProperty('--mira');pose('dibuja');
  await new Promise(fin=>{const t0=performance.now();const paso=ahora=>{if(!sigue())return fin();const k2=Math.min(1,Math.max(0,(ahora-t0)/2600)),d=L*k2;t.style.strokeDashoffset=L-d;const q=en(d);mover(q.x,q.y);if(k2<1)requestAnimationFrame(paso);else fin()};requestAnimationFrame(paso)});
  if(!sigue())return;
  /* lo admira y celebra */
  await vuela(gx+lado+8,gy+lado-34);if(!sigue())return;pose('salta');await pausa(1300);if(!sigue())return;
  svg.style.opacity=0;await pausa(500);if(!sigue())return;svg.remove();
  if(b&&libre(b)){r=b.getBoundingClientRect();await vuela(r.left+r.width/2-15,r.top-30);if(!sigue())return}
  bajar()}
/* cada tanto elige qué hacer */
function numero(){
  if(!travi||modo||volando||document.hidden||dibujando||hayVentana())return;
  const q=Math.random();
  if(q<.22&&dentro&&Date.now()-movio>2500)subirAlCursor();else if(q<.45&&Date.now()-movio>2500)dibujarAlgo();else mudarse()}
let tMira=0;
addEventListener('pointermove',e=>{ratonX=e.clientX;ratonY=e.clientY;movio=Date.now();dentro=true;
  if(!travi)return;
  if(modo==='cursor'){ /* sacudir el mouse lo tira */
    const dx=e.clientX-antesX;if(Math.abs(dx)>14){const d=Math.sign(dx);if(rumbo&&d!==rumbo)vaivenes.push(movio);rumbo=d;antesX=e.clientX}
    vaivenes=vaivenes.filter(t=>movio-t<900);if(vaivenes.length>=4){vaivenes=[];bajar()}return}
  if(dibujando||volando&&!modo)return;const n=performance.now();if(n-tMira<80||n-llegoEn<350)return;tMira=n;
  const q=travi.getBoundingClientRect();if(Math.hypot(q.left+q.width/2-ratonX,q.top+q.height/2-ratonY)<60){if(modo)bajar();else mudarse()}},{passive:true,capture:true});
document.documentElement.addEventListener('mouseleave',()=>{dentro=false;if(modo==='cursor')bajar()});
/* si te pones a dibujar se quita de en medio; si haces clic en su botón, se asusta */
addEventListener('pointerdown',e=>{if(!travi||!e.target.closest)return;
  if(modo){if(e.target.closest('canvas'))bajar();return}
  if(casa&&!volando&&e.target.closest('button')===casa.b){ratonX=e.clientX;ratonY=e.clientY;mudarse()}},{passive:true,capture:true});
window.GRTravi={cursor:subirAlCursor,dibujar:dibujarAlgo,estado:()=>modo};

/* ---------- 6. borrar con bomba: el dibujo sale volando (Atrás lo devuelve) ---------- */
function bomba(){
  /* en el Animador explota con explota.js; esta versión simple queda para Sprites */
  const c=FUENTE();if(window.GRBoom||!si('bomba')||poco()||!c)return;
  const r=c.getBoundingClientRect();if(!r.width)return;
  const copia=document.createElement('canvas');copia.width=Math.min(960,c.width);copia.height=Math.max(1,Math.round(copia.width*c.height/c.width));
  const cx=copia.getContext('2d');cx.imageSmoothingEnabled=c.width>256;cx.drawImage(c,0,0,copia.width,copia.height);
  /* un instante después ya se borró: solo vuela lo que desapareció */
  setTimeout(()=>estallar(c,r,copia),60)}
function estallar(c,r,copia){
  const ahora=document.createElement('canvas');ahora.width=copia.width;ahora.height=copia.height;
  const a=ahora.getContext('2d',{willReadFrequently:true});a.imageSmoothingEnabled=c.width>256;a.drawImage(c,0,0,copia.width,copia.height);
  const cx=copia.getContext("2d"),previo=cx.getImageData(0,0,copia.width,copia.height),d=a.getImageData(0,0,copia.width,copia.height).data,q=previo.data;
  let hay=0;for(let i=0;i<q.length;i+=4){if(Math.abs(q[i]-d[i])+Math.abs(q[i+1]-d[i+1])+Math.abs(q[i+2]-d[i+2])+Math.abs(q[i+3]-d[i+3])<24)q[i+3]=0;else hay++}
  if(!hay)return;cx.putImageData(previo,0,0);
  const o=nodo('canvas','grf-bomba');o.width=innerWidth;o.height=innerHeight;document.body.append(o);const x=o.getContext('2d');
  lanzar(r.left+r.width/2,r.top+r.height/2,60,'#ffb13d',4);
  const N=12,M=7,w=r.width/N,h=r.height/M,sw=copia.width/N,sh=copia.height/M,trozos=[];
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const px=r.left+i*w+w/2,py=r.top+j*h+h/2,a=Math.atan2(py-r.top-r.height/2,px-r.left-r.width/2)+al(-.4,.4),v=al(5,17);
    trozos.push({i,j,x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-6,g:0,vg:al(-.25,.25)})}
  const t0=performance.now();let antes=t0;
  const paso=ahora=>{const k=Math.min(3,(ahora-antes)/16.7),d=(ahora-t0)/1000;antes=ahora;if(d>1.15)return o.remove();
    x.clearRect(0,0,o.width,o.height);x.globalAlpha=Math.max(0,1-d/1.15);
    for(const p of trozos){p.x+=p.vx*k;p.y+=p.vy*k;p.vy+=.7*k;p.g+=p.vg*k;x.save();x.translate(p.x,p.y);x.rotate(p.g);x.drawImage(copia,p.i*sw,p.j*sh,sw,sh,-w/2,-h/2,w,h);x.restore()}
    if(d<.4){x.globalAlpha=1-d/.4;x.font=(90+d*500)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('💥',r.left+r.width/2,r.top+r.height/2)}
    requestAnimationFrame(paso)};
  paso(t0)}
/* antes de que el botón borre, se toma la foto del dibujo */
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#btnClear'))bomba()},true);

/* ---------- 7. cielo según tu hora ---------- */
const momento=h=>h<5||h>=19?'noche':h<8?'amanecer':h<17?'dia':'tarde';
function cielo(){const r=document.documentElement;if(si('cielo')&&(leer('grc-tema')||'original')==='original')r.dataset.cielo=momento(new Date().getHours());else delete r.dataset.cielo}
setInterval(cielo,60000);

/* ---------- panel «Diversión» ---------- */
const COSAS=[['paseo','🐠',t('Paseo de dibujos','Drawing parade')],['disena','📐',t('Monito diseñador','Designer stickman')],['camina','🚶',t('Palito de la barra','Bar stickman')],['pajaro','🐦',t('Pájaro','Bird')],['intro','🎞',t('Intro al entrar','Entry intro')],['anim','🎬',t('Animaciones','Animations')],['carga','🏃',t('Palito cargador','Loading stickman')],['chispas','✨',t('Chispas del pincel','Brush sparks')],['racha','🔥',t('Racha','Streak')],['repe','⏪',t('Repetición','Replay')],['travieso','🤸',t('Palito travieso','Playful stickman')],['bomba','💣',t('Borrar con explosión','Explosive erase')],['sonido','🔊',t('Sonido al borrar','Erase sound')],['cielo','🌙',t('Cielo','Sky')],['rueda','🌀',t('Rueda de herramientas','Tool wheel')],['vivos','🔍',t('Botones vivos','Lively buttons')]];
function panel(){
  const v=velo(t('Diversión','Fun')),l=nodo('div','');l.className='grf-lista';v.firstChild.append(l);
  for(const[k,i,n]of COSAS){const b=boton(i+' '+n,()=>{guardar('grc-fx-'+k,si(k)?'no':'si');b.setAttribute('aria-pressed',String(si(k)));aplicar();if(k==='pajaro'&&window.GRPajaro)GRPajaro.aplicar();if(k==='camina'&&window.GRCamina)GRCamina.aplicar()});b.setAttribute('aria-pressed',String(si(k)));l.append(b)}
  if(si('travieso')){l.append(boton('🖱 '+t('Que se suba al cursor','Climb on my cursor'),e=>{v.remove();setTimeout(subirAlCursor,60)}));l.append(boton('✏️ '+t('Que dibuje','Make him draw'),()=>{v.remove();setTimeout(dibujarAlgo,200)}))}
  if(window.GRPajaro)l.append(boton('🐦 '+t('Llamar al pájaro','Call the bird'),()=>{v.remove();GRPajaro.venir()}))
  if(window.GRIntro)l.append(boton('▶ '+t('Ver intro','Watch intro'),()=>{v.remove();GRIntro.ver()}))}
function aplicar(){
  pintarRacha();document.querySelectorAll('.grf-b.repe').forEach(b=>b.hidden=!si('repe'));
  cielo();travieso();if(!si('carga'))finCarga();if(!si('repe'))cuadros=[]}
function ponerBotones(){
  const pisos=document.querySelectorAll('.grx-pisos');if(!pisos.length)return;
  pisos.forEach(p=>{if(p.nextElementSibling&&p.nextElementSibling.classList.contains('grf-b'))return;
    const lista=[];
    const f=boton('<i>🔥</i> <b></b>',()=>{const q=f.getBoundingClientRect();lanzar(q.left+q.width/2,q.bottom,30,'#ff9d3c',1.5)});f.classList.add('fuego');lista.push(f);
    if(FUENTE()&&!p.closest('#ed')){const r=boton('⏪ <b>'+t('Repetición','Replay')+'</b>',repeticion);r.classList.add('repe');lista.push(r)}
    lista.push(boton('🧰 <b>'+t('Caja','Toolbox')+'</b>',()=>window.GRCaja&&GRCaja.abrir()));
    lista.push(boton('🎭 <b>'+t('Temas','Themes')+'</b>',()=>window.GRUi&&GRUi.temas()));
    lista.push(boton('🎉 <b>'+t('Diversión','Fun')+'</b>',panel));
    p.after(...lista)});
  aplicar()}
window.GRChispa={panel,repeticion,lanzar,progreso,si,cielo};
/* el pájaro se carga junto a la diversión, en todas las herramientas */
if(YO)for(const m of['pajaro.js','caja.js','nieve.js','paseo.js','paquete.js','cuenta.js','caminante.js','medidor.js','novedades.js','filtro.js','ajustes.js','paneles.js','resumen.js']){const s=document.createElement('script');s.src=new URL(m,YO).href;s.async=false;document.head.appendChild(s)}
function arrancar(){cielo();setTimeout(ponerBotones,60);setTimeout(travieso,2500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrancar);else arrancar();
})();
