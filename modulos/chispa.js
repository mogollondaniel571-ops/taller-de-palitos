/* Diversión: palito cargador, chispas del pincel, racha y repetición del dibujo. Todo se apaga en «Diversión». */
(function(){
'use strict';
if(window.GRChispa)return;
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
.grf-b.fuego i{font-style:normal;display:inline-block;transform-origin:50% 90%;animation:grf-llama .9s ease-in-out infinite alternate}
.grf-b.fuego.sube{animation:grf-sube .7s}
@keyframes grf-llama{to{transform:scale(1.12,.92) rotate(5deg)}}
@keyframes grf-sube{40%{transform:scale(1.4);box-shadow:0 0 18px #ff9d3c}}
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

/* ---------- panel «Diversión» ---------- */
const COSAS=[['carga','🏃',t('Palito cargador','Loading stickman')],['chispas','✨',t('Chispas del pincel','Brush sparks')],['racha','🔥',t('Racha','Streak')],['repe','⏪',t('Repetición','Replay')]];
function panel(){
  const v=velo(t('Diversión','Fun')),l=nodo('div','');l.className='grf-lista';v.firstChild.append(l);
  for(const[k,i,n]of COSAS){const b=boton(i+' '+n,()=>{guardar('grc-fx-'+k,si(k)?'no':'si');b.setAttribute('aria-pressed',String(si(k)));aplicar()});b.setAttribute('aria-pressed',String(si(k)));l.append(b)}}
function aplicar(){
  pintarRacha();document.querySelectorAll('.grf-b.repe').forEach(b=>b.hidden=!si('repe'));
  if(!si('carga'))finCarga();if(!si('repe'))cuadros=[]}
function ponerBotones(){
  const pisos=document.querySelectorAll('.grx-pisos');if(!pisos.length)return;
  pisos.forEach(p=>{if(p.nextElementSibling&&p.nextElementSibling.classList.contains('grf-b'))return;
    const lista=[];
    const f=boton('<i>🔥</i> <b></b>',()=>{const q=f.getBoundingClientRect();lanzar(q.left+q.width/2,q.bottom,30,'#ff9d3c',1.5)});f.classList.add('fuego');lista.push(f);
    if(FUENTE()&&!p.closest('#ed')){const r=boton('⏪ <b>'+t('Repetición','Replay')+'</b>',repeticion);r.classList.add('repe');lista.push(r)}
    lista.push(boton('🎉 <b>'+t('Diversión','Fun')+'</b>',panel));
    p.after(...lista)});
  aplicar()}
window.GRChispa={panel,repeticion,lanzar,progreso,si};
function arrancar(){setTimeout(ponerBotones,60)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrancar);else arrancar();
})();
