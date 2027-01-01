/* Pájaro: pasa volando, a veces se posa en un botón. Con un clic canta y suelta una pluma:
   tocar la pluma pone ese color en el pincel. Se asusta al dibujar cerca y con las explosiones. */
(()=>{
if(window.GRPajaro)return;
const en=(document.documentElement.lang||'es').startsWith('en'),t=(es,i)=>en?i:es;
const si=()=>{try{return localStorage.getItem('grc-fx-pajaro')!=='no'}catch(_){return true}},quieto=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const al=(a,b)=>a+Math.random()*(b-a);
const SVG=`<svg viewBox="0 0 120 100" aria-hidden="true">
<defs>
 <linearGradient id="pjC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ed0f5"/><stop offset=".55" stop-color="#2f8fe0"/><stop offset="1" stop-color="#2659b8"/></linearGradient>
 <linearGradient id="pjA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fb8f0"/><stop offset="1" stop-color="#1d3f94"/></linearGradient>
 <radialGradient id="pjP" cx=".6" cy=".35" r=".8"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#ffc66b"/></radialGradient>
</defs>
<g stroke="#14233f" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
 <g class="pj-cola"><path d="M36 58C22 56 10 47 3 38c10 1 17 3 21 5C18 38 15 31 15 25c9 7 18 14 26 25z" fill="url(#pjA)"/></g>
 <g class="pj-ala2"><path d="M58 48C48 32 44 18 46 6c11 8 22 22 26 40z" fill="#1d3f94"/></g>
 <g class="pj-patas" fill="none" stroke="#e0761c" stroke-width="3.4"><path d="M54 80v12m-6 2l6-2 7 2M68 79v13m-6 2l6-2 7 2"/></g>
 <path d="M30 56c0-16 15-26 31-25 4-14 17-22 29-18 13 4 18 18 12 31-2 5-3 9-4 13-4 16-18 25-35 25-20 0-33-12-33-26z" fill="url(#pjC)"/>
 <path d="M50 78c3-16 17-27 38-23 4 1 8 2 10 1-3 15-16 25-31 25-6 0-12-1-17-3z" fill="url(#pjP)" stroke="none"/>
 <path d="M78 15c-3-8-9-12-17-12 5 3 7 6 8 9-5-3-11-3-15 0 7 1 12 4 15 9" fill="#5ed0f5"/>
 <g class="pj-pico"><path class="pj-arriba" d="M100 31c8-1 14 2 19 7-6 2-12 3-19 3z" fill="#ffb02e"/><path class="pj-abajo" d="M100 41c5 0 9 0 14-1-3 6-8 9-15 7z" fill="#e8821a"/></g>
 <g class="pj-ojo"><ellipse cx="87" cy="31" rx="7.5" ry="8.5" fill="#fff"/><g class="pj-nina"><circle cx="89" cy="32" r="4.6" fill="#14233f" stroke="none"/><circle cx="91" cy="30" r="1.7" fill="#fff" stroke="none"/></g></g>
 <path class="pj-parpado" d="M80 32q7 5 14 0" fill="none"/>
 <ellipse cx="88" cy="45" rx="6" ry="3.6" fill="#ff7f9d" stroke="none" opacity=".75"/>
 <g class="pj-ala"><path d="M72 50C62 46 45 46 34 55c-8 7-14 16-17 24 7-2 11-2 14-1-2 3-3 6-4 10 7-5 12-6 17-6-1 3-1 5-1 8 16-7 31-22 29-40z" fill="url(#pjA)"/><path d="M62 57c-10 2-20 10-27 20M66 65c-6 5-13 11-20 17" fill="none" stroke="#8fdcff" stroke-width="2"/></g>
</g></svg>`;
const css=document.createElement('style');css.textContent=`
#gr-pajaro{position:fixed;left:0;top:0;width:86px;height:72px;z-index:2147481500;cursor:pointer;filter:drop-shadow(0 5px 5px #0007);touch-action:none;border:0;padding:0;background:none}
#gr-pajaro svg{width:100%;height:100%;overflow:visible;scale:var(--mira,1) 1}
#gr-pajaro .pj-ala{transform-origin:68px 52px}#gr-pajaro .pj-ala2{transform-origin:66px 46px}#gr-pajaro .pj-cola{transform-origin:38px 54px}#gr-pajaro .pj-ojo{transform-origin:87px 31px}
#gr-pajaro.vuela .pj-ala{animation:pj-aleteo .24s ease-in-out infinite alternate}
#gr-pajaro.vuela .pj-ala2{animation:pj-aleteo2 .24s ease-in-out infinite alternate}
#gr-pajaro.vuela .pj-patas,#gr-pajaro.posado .pj-ala2,#gr-pajaro .pj-parpado{display:none}
#gr-pajaro.posado .pj-cola{animation:pj-cola 2.2s ease-in-out infinite}
#gr-pajaro.posado .pj-ojo{animation:pj-parpadeo 3.1s infinite}
#gr-pajaro.canta .pj-abajo{transform-origin:100px 42px;animation:pj-canta .16s linear infinite alternate}
@keyframes pj-aleteo{from{transform:rotate(58deg) scaleY(1.05)}to{transform:rotate(-22deg) scaleY(.75)}}
@keyframes pj-aleteo2{from{transform:scaleY(1)}to{transform:scaleY(-.75)}}
@keyframes pj-cola{45%,55%{transform:rotate(0)}50%{transform:rotate(-13deg)}}
@keyframes pj-parpadeo{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}
@keyframes pj-canta{to{transform:rotate(24deg)}}
.pj-nota{position:fixed;z-index:2147481501;pointer-events:none;font:800 20px system-ui;text-shadow:0 1px 3px #000;animation:pj-nota 1.2s ease-out forwards}
@keyframes pj-nota{to{transform:translate(var(--x),-54px) rotate(18deg);opacity:0}}
.pj-pluma{position:fixed;z-index:2147481499;width:34px;height:64px;border:0;background:none;padding:0;cursor:pointer;filter:drop-shadow(0 2px 3px #0009)}
.pj-pluma svg{width:100%;height:100%}
.pj-aviso{position:fixed;z-index:2147481502;pointer-events:none;padding:6px 10px;border-radius:9px;border:2px solid #0b0a0e;background:#1d1c26;color:#f3f1f8;font:800 13px Inter,system-ui,sans-serif;white-space:nowrap}`;
document.head.appendChild(css);

/* canto: silbidos que suben y bajan */
let AC=null;
function cantar(){
  try{if(localStorage.getItem('grc-fx-sonido')==='no')return}catch(_){}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=AC||new C();AC.resume();
  let t0=AC.currentTime+.02;
  for(let i=0;i<6;i++){const o=AC.createOscillator(),h=AC.createOscillator(),v=AC.createGain(),d=al(.06,.13),f=al(2300,3400);
    for(const[os,m]of[[o,1],[h,2]]){os.frequency.setValueAtTime(f*m,t0);os.frequency.exponentialRampToValueAtTime(f*al(1.18,1.55)*m,t0+d*.4);os.frequency.exponentialRampToValueAtTime(f*al(.75,1.05)*m,t0+d)}
    const hv=AC.createGain();hv.gain.value=.16;v.gain.setValueAtTime(.0001,t0);v.gain.exponentialRampToValueAtTime(.13,t0+.012);v.gain.exponentialRampToValueAtTime(.0001,t0+d);
    o.connect(v);h.connect(hv).connect(v);v.connect(AC.destination);o.start(t0);h.start(t0);o.stop(t0+d);h.stop(t0+d);t0+=d+al(.02,.09)}}

let ave=null,raf=0,espera=0,dibujando=false,rx=-999,ry=-999;
const programar=s=>{clearTimeout(espera);espera=setTimeout(()=>venir(),s*1000)};
/* cada 5 a 7 minutos; la hora se recuerda para que cambiar de herramienta no reinicie la cuenta */
function proxima(nueva){let h=0;try{h=+sessionStorage.getItem('grc-pajaro')||0}catch(_){}
  if(nueva||!h){h=Date.now()+al(300,420)*1000;try{sessionStorage.setItem('grc-pajaro',h)}catch(_){}}
  programar(Math.max(5,(h-Date.now())/1000))}
const ocupado=()=>document.hidden||dibujando||!!document.getElementById('gr-intro');
/* un botón libre donde posarse, que no quede pegado arriba */
function percha(){const l=[...document.querySelectorAll('button')].map(b=>({b,r:b.getBoundingClientRect()})).filter(({b,r})=>r.width>44&&r.height>18&&r.top>80&&r.bottom<innerHeight-8&&!b.closest('.grf-velo,.overlay,[hidden],#gr-pajaro')&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')===b);
  return l.length?l[al(0,l.length)|0].b:null}
function irse(){if(ave)ave.meta='fuera'}
function quitar(){cancelAnimationFrame(raf);if(ave){ave.el.remove();ave=null}if(si())proxima(true)}
function venir(ya){
  if(ave)return;if(!ya&&(!si()||quieto()))return;if(!ya&&ocupado())return programar(8);
  const dir=Math.random()<.5?1:-1,el=document.createElement('button');el.type='button';el.id='gr-pajaro';el.className='vuela';el.innerHTML=SVG;el.setAttribute('aria-label',t('Pájaro','Bird'));document.body.appendChild(el);
  ave={el,x:dir>0?-100:innerWidth+14,y:al(70,innerHeight*.45),vx:dir*190,vy:0,dir,meta:'posar',boton:null,hasta:0,fase:0};
  ave.boton=Math.random()<.75||ya?percha():null;if(!ave.boton)ave.meta='cruzar';
  el.onclick=tocar;let antes=performance.now();
  const paso=ahora=>{if(!ave)return;const dt=Math.min(.05,(ahora-antes)/1000),a=ave;antes=ahora;a.fase+=dt;
    if(a.meta==='posar'&&a.boton){const r=a.boton.getBoundingClientRect();if(!r.width){a.meta='fuera'}else{const tx=r.left+r.width/2-43,ty=r.top-66,dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy),v=Math.min(260,60+d*1.6);
          a.vx+=(dx/(d||1)*v-a.vx)*Math.min(1,dt*4);a.vy+=(dy/(d||1)*v-a.vy)*Math.min(1,dt*4);a.x+=a.vx*dt;a.y+=a.vy*dt+Math.sin(a.fase*9)*.8*Math.min(1,d/120);
          if(d<6){a.meta='posado';a.hasta=a.fase+al(7,13);a.el.className='posado'}}}
    else if(a.meta==='posado'){const r=a.boton.getBoundingClientRect();a.x=r.left+r.width/2-43;const salto=a.fase%3.7<.28?Math.sin(a.fase%3.7/.28*Math.PI)*7:0;a.y=r.top-66-salto;
      if(Math.abs(rx-a.x-43)<420)a.dir=rx<a.x+43?-1:1;
      const ni=a.el.querySelector('.pj-nina'),ang=Math.atan2(ry-a.y-22,(rx-a.x-43)*a.dir);ni.setAttribute('transform','translate('+(Math.cos(ang)*1.8)+','+(Math.sin(ang)*2.2)+')');
      if(!r.width||a.fase>a.hasta)a.meta='fuera'}
    else{if(a.el.className==='posado'){a.el.className='vuela';a.vx=a.dir*120;a.vy=-150}
      a.vx+=(a.dir*(a.meta==='susto'?520:230)-a.vx)*Math.min(1,dt*3);a.vy+=((a.meta==='cruzar'?Math.sin(a.fase*2.6)*80:-90)-a.vy)*Math.min(1,dt*2);a.x+=a.vx*dt;a.y+=a.vy*dt+Math.sin(a.fase*11)*.9;
      if(a.x<-130||a.x>innerWidth+40||a.y<-110)return quitar()}
    if(a.meta!=='posado'&&Math.abs(a.vx)>8)a.dir=a.vx>0?1:-1;
    a.el.style.setProperty('--mira',a.dir);a.el.style.translate=a.x+'px '+a.y+'px';a.el.style.rotate=a.meta==='posado'?'0deg':Math.max(-18,Math.min(18,a.vy*.09))*a.dir+'deg';
    raf=requestAnimationFrame(paso)};
  paso(antes)}

const COLORES=[['#ff4d6d','Rojo cereza','Cherry red'],['#ff8a1f','Naranja','Orange'],['#ffc93c','Dorado','Gold'],['#2fbf71','Verde hoja','Leaf green'],['#17b8c8','Turquesa','Turquoise'],['#2f6fe4','Azul','Blue'],['#7c5cff','Violeta','Violet'],['#ff7eb6','Rosa','Pink'],['#8b5a3c','Café','Brown']];
function aviso(x,y,texto){const a=document.createElement('div');a.className='pj-aviso';a.textContent=texto;document.body.appendChild(a);a.style.left=Math.max(6,Math.min(innerWidth-a.offsetWidth-6,x-a.offsetWidth/2))+'px';a.style.top=Math.max(6,y-40)+'px';setTimeout(()=>a.remove(),1500)}
function usar(color){
  const i=document.querySelector('#customColor')||document.querySelector('#col')||document.querySelector('input[type=color]#color,#k1');
  if(i){i.value=color;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return t('🎨 En tu pincel','🎨 On your brush')}
  if(navigator.clipboard)navigator.clipboard.writeText(color).catch(()=>{});return t('📋 Copiado ','📋 Copied ')+color}
function pluma(x,y){
  document.querySelectorAll('.pj-pluma').forEach(p=>p.remove());
  const[color,es,ing]=COLORES[al(0,COLORES.length)|0],b=document.createElement('button');b.type='button';b.className='pj-pluma';b.setAttribute('aria-label',t('Pluma ','Feather ')+t(es,ing));
  b.innerHTML=`<svg viewBox="0 0 34 64"><path d="M17 2C33 14 33 38 20 50l-3-6-3 7C2 38 3 15 17 2z" fill="${color}" stroke="#fff" stroke-width="2"/><path d="M17 9v53" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M17 20l8-6M17 30l10-7M17 40l8-6M17 22l-8-6M17 32l-10-7" stroke="#fff9" stroke-width="1.4" fill="none"/></svg>`;
  document.body.appendChild(b);let py=y,fase=0,antes=performance.now(),suelo=Math.min(innerHeight-74,y+190),fin=0;
  const cae=ahora=>{if(!b.isConnected)return;const dt=Math.min(.05,(ahora-antes)/1000);antes=ahora;if(py<suelo){fase+=dt;py+=46*dt}else fin+=dt;
    b.style.left=Math.max(4,Math.min(innerWidth-38,x+Math.sin(fase*3)*34))+'px';b.style.top=py+'px';b.style.rotate=Math.cos(fase*3)*38+'deg';b.style.opacity=fin>6?Math.max(0,1-(fin-6)):1;
    if(fin>7)return b.remove();requestAnimationFrame(cae)};
  cae(antes);
  b.onclick=()=>{const r=b.getBoundingClientRect();aviso(r.left+17,r.top,t(es,ing)+' · '+usar(color));b.remove()}}
function tocar(){
  const a=ave;if(!a)return;cantar();a.el.classList.add('canta');
  for(let i=0;i<4;i++)setTimeout(()=>{if(!ave)return;const n=document.createElement('div');n.className='pj-nota';n.textContent=i%2?'♫':'♪';n.style.color=COLORES[al(0,COLORES.length)|0][0];n.style.left=ave.x+43+ave.dir*30+'px';n.style.top=ave.y+6+'px';n.style.setProperty('--x',ave.dir*al(10,46)+'px');document.body.appendChild(n);setTimeout(()=>n.remove(),1200)},i*170);
  pluma(a.x+26,a.y+40);
  setTimeout(()=>{if(ave){ave.el.classList.remove('canta');irse()}},1100)}

addEventListener('pointermove',e=>{rx=e.clientX;ry=e.clientY},{passive:true,capture:true});
addEventListener('pointerdown',e=>{if(!e.target||e.target.tagName!=='CANVAS')return;dibujando=true;
  if(ave){ave.el.style.pointerEvents='none';if(Math.hypot(ave.x+43-e.clientX,ave.y+36-e.clientY)<260){ave.dir=ave.x+43<e.clientX?-1:1;ave.meta='susto'}}},true);
addEventListener('pointerup',()=>{dibujando=false;if(ave)ave.el.style.pointerEvents=''},true);
addEventListener('gr-boom',()=>{if(ave){ave.dir=ave.x<innerWidth/2?-1:1;ave.meta='susto'}});
window.GRPajaro={venir:()=>{clearTimeout(espera);venir(true)},aplicar:()=>{if(si())proxima(true);else{clearTimeout(espera);if(ave){ave.el.remove();ave=null;cancelAnimationFrame(raf)}}}};
if(si())proxima();
})();
