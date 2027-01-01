/* Interfaz viva: botones que se animan, rueda de herramientas (clic derecho sostenido) y temas. */
(function(){
'use strict';
if(window.GRUi)return;
const $=s=>document.querySelector(s),leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const en=(document.documentElement.lang||'es').startsWith('en'),t=(es,i)=>en?i:es;
const si=k=>leer('grc-fx-'+k)!=='no',poco=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const llano=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const nodo=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e};

/* ---------- 1. botones vivos: cada icono hace lo suyo ---------- */
const GESTOS=[
 [/borrar todo|vaciar|eliminar|papelera|quitar|🗑/,'tiembla'],[/borra|goma|eras/,'frota'],[/deshacer|atras|undo|volver/,'atras'],[/rehacer|redo/,'adelante'],
 [/pincel|lapiz|dibuj|tinta|marcador|crayon|brush|pencil|draw|pen\b/,'escribe'],[/relleno|cubo|fill|bucket/,'vierte'],[/gotero|eyedrop/,'gotea'],[/cortar|dividir|tijera|cut|split|recort/,'corta'],
 [/exportar|descargar|publicar|export|download|⬇/,'baja'],[/importar|abrir|subir|import|open|📂/,'sube'],[/guardar|save|💾|mochila/,'guarda'],[/reproducir|play|animar|probar/,'empuja'],
 [/zoom|acercar|agrandar|escala|scale|modo dibujo|pantalla/,'crece'],[/camara|camera|foto|imagen|portada/,'flash'],[/musica|audio|sonido|voz|music|sound|🔔/,'nota'],
 [/girar|rotar|rotate|bucle|reiniciar|empezar/,'gira'],[/mover|move|seleccion|select|cursor|mano/,'pasea'],[/copiar|duplicar|copy|dup|espejo|mirror|nuevo|new|frame|\+/,'duplica'],
 [/lazo|lasso|curva|curve|forma|shape|circulo|linea|line|cuadro|skel|esqueleto|hueso/,'traza'],[/texto|text|fuente|font|letra/,'salta'],[/ver|ocultar|eye|capa|layer|papel cebolla/,'parpadea'],
 [/efecto|particula|fuego|magia|licuar|luz|pro\b|diversion|tema|racha|explorar/,'brilla']];
const EMOJI=/^(\s*)((?:\p{Extended_Pictographic}|[＋+▶◀⧉◆▦⬇⬆↺↻✕])(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/u;
function icono(b){
  let i=b.querySelector('svg,img,.grf-ico,i');if(i)return i;
  const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){if(!n.nodeValue.trim())continue;const m=n.nodeValue.match(EMOJI);if(!m)return null;
    const s=nodo('span','grf-ico');s.textContent=m[2];const resto=n.nodeValue.slice(m[0].length);n.nodeValue=m[1];n.after(s,resto);return s}
  return null}
function gestoDe(b){
  for(const txt of [b.dataset.nom,b.getAttribute('aria-label'),b.title,b.textContent]){const s=llano(txt).trim();if(!s)continue;const g=GESTOS.find(([r])=>r.test(s));if(g)return g[1]}
  return'brinca'}
function adorno(ic,g){
  const q=ic.getBoundingClientRect();if(!q.width)return;
  const D={escribe:'',vierte:'💧',gotea:'💧',nota:'🎵',brilla:'✨',corta:'',flash:'',guarda:'✔',traza:''};if(!(g in D))return;
  const e=nodo('span','grf-adorno a-'+g);e.textContent=D[g];e.style.left=q.left+q.width/2+'px';e.style.top=q.top+q.height/2+'px';e.style.color=getComputedStyle(ic).color;
  document.body.append(e);setTimeout(()=>e.remove(),900)}
function vivir(b){
  if(!si('vivos')||poco()||b.disabled||b.closest('.grf-rueda,.grf-velo'))return;
  const ic=icono(b);if(!ic)return;const g=gestoDe(b);
  ic.classList.add('grf-g');ic.dataset.g='';void ic.getBoundingClientRect();ic.dataset.g=g;adorno(ic,g);
  clearTimeout(ic._g);ic._g=setTimeout(()=>{delete ic.dataset.g;ic.classList.remove('grf-g')},900)}
let ultimo=null;
addEventListener('pointerover',e=>{if(e.pointerType==='touch'||e.buttons)return;const b=e.target.closest&&e.target.closest('button,label.btn,[role=tab]');if(b===ultimo)return;ultimo=b;if(b)vivir(b)},true);

/* ---------- 2. rueda de herramientas: deja presionado el clic derecho sobre el lienzo ---------- */
const ZONA=e=>e.target&&e.target.closest&&e.target.closest('canvas#view,canvas#cv,canvas#gl,#stage,#Cp,#C');
const visible=b=>b.getClientRects().length&&!b.disabled;
const nombre=b=>(b.dataset.nom||(b.querySelector('small')||{}).textContent||b.getAttribute('aria-label')||b.title||b.textContent||'').replace(/\(.*?\)/g,'').replace(EMOJI,'').trim().slice(0,14);
function herramientas(){
  const ya=new Set(),L=[],pon=b=>{if(!b||!visible(b)||L.length>=8)return;const n=nombre(b);if(!n||ya.has(llano(n)))return;ya.add(llano(n));L.push({b,n})};
  const deshacer=[...document.querySelectorAll('button')].find(b=>visible(b)&&/^(deshacer|atras|undo)/.test(llano(nombre(b)||b.title)));
  const todas=[...document.querySelectorAll('.rail .rb:not(.mode),#tools button')].filter(visible);
  todas.slice(0,deshacer?7:8).forEach(pon);
  if(deshacer){const n=t('Deshacer','Undo');if(!ya.has(llano(n))&&!L.some(x=>x.b===deshacer))L.push({b:deshacer,n})}
  return L}
let R=null,espera=0,ini=null;
function cerrarRueda(){clearTimeout(espera);if(R){R.el.remove();R=null}ini=null}
function abrir(x,y){
  const L=herramientas();if(L.length<2)return;
  const radio=112;x=Math.max(radio+50,Math.min(innerWidth-radio-50,x));y=Math.max(radio+40,Math.min(innerHeight-radio-40,y));
  const el=nodo('div','grf-rueda');el.style.left=x+'px';el.style.top=y+'px';el.append(nodo('div','centro'));
  const items=L.map((h,i)=>{const a=i/L.length*Math.PI*2-Math.PI/2,s=nodo('div','g'),q=h.b.querySelector('svg,img');
    if(q){const c=q.cloneNode(true);c.removeAttribute('id');c.classList.remove('grf-g');delete c.dataset.g;s.append(c)}else{const m=h.b.textContent.match(EMOJI),sp=nodo('span');sp.textContent=m?m[2]:'•';s.append(sp)}
    const n=nodo('b');n.textContent=h.n;s.append(n);s.style.setProperty('--x',Math.cos(a)*radio+'px');s.style.setProperty('--y',Math.sin(a)*radio+'px');s.style.animationDelay=i*18+'ms';el.append(s);return s});
  document.body.append(el);R={el,x,y,L,items,n:-1}}
function apuntar(e){const dx=e.clientX-R.x,dy=e.clientY-R.y,N=R.L.length;
  R.n=Math.hypot(dx,dy)<34?-1:Math.round(((Math.atan2(dy,dx)+Math.PI/2+Math.PI*2)%(Math.PI*2))/(Math.PI*2)*N)%N;
  R.items.forEach((s,i)=>s.classList.toggle('on',i===R.n));R.el.querySelector('.centro').textContent=R.n<0?'✕':R.L[R.n].n}
addEventListener('pointerdown',e=>{
  if(e.grf||e.button!==2||e.pointerType==='touch'||!si('rueda')||!ZONA(e))return;
  ini={x:e.clientX,y:e.clientY,en:e.target,id:e.pointerId,t:performance.now()};
  /* en Sprites el clic derecho es el gotero: se espera a ver si es un toque corto */
  if(e.target.id==='cv'&&$('#tools')){e.stopImmediatePropagation();ini.gotero=true}
  clearTimeout(espera);espera=setTimeout(()=>{if(ini)abrir(ini.x,ini.y)},220)},true);
addEventListener('pointermove',e=>{
  if(R){e.stopImmediatePropagation();apuntar(e);return}
  if(ini&&Math.hypot(e.clientX-ini.x,e.clientY-ini.y)>7){clearTimeout(espera);ini.movido=true}},true);
addEventListener('pointerup',e=>{
  if(e.button!==2||!ini)return;const i=ini;clearTimeout(espera);
  if(R){e.stopImmediatePropagation();const h=R.n>=0&&R.L[R.n];R.el.remove();R=null;ini=null;if(h){h.b.click();if(window.GRChispa&&GRChispa.si('chispas'))GRChispa.lanzar(e.clientX,e.clientY,18,'#b9a6f2',1.4)}return}
  ini=null;if(i.movido)return;
  /* toque corto: lo de siempre */
  if(i.gotero){const p=new PointerEvent('pointerdown',{bubbles:true,button:2,buttons:2,clientX:i.x,clientY:i.y,pointerId:i.id});p.grf=true;i.en.dispatchEvent(p)}
  else if(i.menu){const m=new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,clientX:i.x,clientY:i.y});m.grf=true;i.en.dispatchEvent(m)}},true);
addEventListener('contextmenu',e=>{
  if(e.grf||!si('rueda')||!ZONA(e))return;
  e.preventDefault();if(ini){e.stopImmediatePropagation();ini.menu=true}
  else if(performance.now()-cerrada<400)e.stopImmediatePropagation()},true);
let cerrada=0;addEventListener('pointerup',e=>{if(e.button===2)cerrada=performance.now()},true);
addEventListener('blur',cerrarRueda);addEventListener('keydown',e=>{if(R&&e.key==='Escape'){e.stopImmediatePropagation();cerrarRueda()}},true);

/* ---------- 3. temas: se repintan los fondos y bordes; tus dibujos no cambian ---------- */
const TEMAS={original:{n:'Original',i:'🌑'},neon:{n:t('Neón','Neon'),i:'💜',h:268,s:.55,a:178,l:0},pergamino:{n:t('Pergamino','Parchment'),i:'📜',h:30,s:.32,a:38,l:.03},
 lava:{n:'Lava',i:'🌋',h:4,s:.4,a:22,l:0},espacio:{n:t('Espacio','Space'),i:'🪐',h:226,s:.55,a:200,l:-.01},bosque:{n:t('Bosque','Forest'),i:'🌲',h:148,s:.32,a:105,l:0}};
const actual=()=>TEMAS[leer('grc-tema')]?leer('grc-tema'):'original';
function hsl(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;if(!d)return[0,0,l];const s=d/(1-Math.abs(2*l-1));let h=M===r?(g-b)/d%6:M===g?(b-r)/d+2:(r-g)/d+4;return[(h*60+360)%360,s,l]}
function mapa(r,g,b,a,T){const[h,s,l]=hsl(r,g,b);let H,S,L;
  if(l<.4&&l>.015&&s<.5){H=T.h;S=T.s;L=Math.max(0,l+T.l)}else if(h>240&&h<275&&s>.4&&l>.5){H=T.a;S=s;L=l}else return null;
  return`hsla(${H},${Math.round(S*100)}%,${(L*100).toFixed(1)}%,${a})`}
const repintar=(v,T)=>v.replace(/rgba?\(([^()]*)\)|#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g,(todo,rgb,hx)=>{let c;
  if(rgb){c=rgb.split(/[\s,\/]+/).filter(Boolean).map(Number);if(c.length<3||c.some(isNaN))return todo}
  else{const x=hx.length<6?[...hx].map(q=>q+q).join(''):hx;c=[0,2,4].map(i=>parseInt(x.substr(i,2),16));if(x.length===8)c.push(parseInt(x.substr(6),16)/255)}
  return mapa(c[0],c[1],c[2],c[3]===undefined?1:c[3],T)||todo});
let cambios=[];
function despintar(){for(let i=cambios.length-1;i>=0;i--){const[st,p,v,pr]=cambios[i];st.setProperty(p,v,pr)}cambios=[]}
function pintar(){
  despintar();const T=TEMAS[actual()];document.documentElement.dataset.tema=actual();if(!T.h&&T.h!==0)return;
  const recorre=reglas=>{for(const r of reglas){const st=r.style;
    if(st)for(const p of [...st]){if(!/^(--|background|border|outline|scrollbar)/.test(p))continue;const v=st.getPropertyValue(p);if(!v)continue;const n=repintar(v,T);if(n!==v){const pr=st.getPropertyPriority(p);cambios.push([st,p,v,pr]);st.setProperty(p,n,pr)}}
    if(r.cssRules)recorre(r.cssRules)}};
  for(const h of document.styleSheets){try{recorre(h.cssRules)}catch(_){}}}
function poner(id,x,y){
  const hacer=()=>{guardar('grc-tema',id);pintar();if(window.GRChispa)GRChispa.cielo()};
  if(!document.startViewTransition||poco())return hacer();
  const v=document.startViewTransition(hacer),r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  v.ready.then(()=>document.documentElement.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:650,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})}
function temas(){
  if($('.grf-temas'))return;
  const v=nodo('div','grf-temas'),c=nodo('div','caja');v.append(c);
  const fin=()=>{v.remove();removeEventListener('keydown',tecla,true)},tecla=e=>{e.stopImmediatePropagation();if(e.key==='Escape')fin()};
  for(const[id,T]of Object.entries(TEMAS)){const b=nodo('button');b.type='button';b.textContent=T.i+' '+T.n;b.setAttribute('aria-pressed',String(id===actual()));
    b.style.background=T.h===undefined?'#2f2b38':`hsl(${T.h},${T.s*100}%,22%)`;b.style.borderColor=T.h===undefined?'#b9a6f2':`hsl(${T.a},80%,70%)`;
    b.onclick=e=>{const q=b.getBoundingClientRect();poner(id,e.clientX||q.left,e.clientY||q.top);c.querySelectorAll('button[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))};c.append(b)}
  const x=nodo('button','cerrar');x.type='button';x.textContent='✕ '+t('Cerrar','Close');x.onclick=fin;c.append(x);
  v.onpointerdown=e=>{if(e.target===v)fin()};addEventListener('keydown',tecla,true);document.body.append(v)}

/* ---------- estilos ---------- */
const A=(g,d)=>`.grf-g[data-g=${g}]{animation:grf-${g} ${d} ease-in-out}`;
document.head.append(nodo('style','',`
svg.grf-g,img.grf-g,i.grf-g,.grf-ico.grf-g{display:inline-block;transform-origin:50% 50%;overflow:visible}
.grf-ico{display:inline-block;font-style:normal}
${A('tiembla','.5s')}${A('frota','.7s')}${A('atras','.6s')}${A('adelante','.6s')}${A('escribe','.8s')}${A('vierte','.8s')}${A('gotea','.6s')}${A('corta','.6s')}${A('baja','.7s')}${A('sube','.7s')}${A('guarda','.6s')}${A('empuja','.6s')}
${A('crece','.6s')}${A('flash','.5s')}${A('nota','.7s')}${A('gira','.7s')}${A('pasea','.8s')}${A('duplica','.7s')}${A('traza','.8s')}${A('salta','.6s')}${A('parpadea','.7s')}${A('brilla','.8s')}${A('brinca','.5s')}
@keyframes grf-tiembla{20%,60%{transform:rotate(-16deg)}40%,80%{transform:rotate(16deg)}}
@keyframes grf-frota{20%,60%{transform:translateX(-6px) rotate(-14deg)}40%,80%{transform:translateX(6px) rotate(6deg)}}
@keyframes grf-atras{60%{transform:rotate(-360deg) scale(.85)}61%,100%{transform:rotate(-360deg)}}
@keyframes grf-adelante{60%{transform:rotate(360deg) scale(.85)}61%,100%{transform:rotate(360deg)}}
@keyframes grf-escribe{15%{transform:translate(-6px,3px) rotate(-18deg)}40%{transform:translate(-2px,1px) rotate(8deg)}65%{transform:translate(2px,3px) rotate(-14deg)}85%{transform:translate(6px,0) rotate(6deg)}}
@keyframes grf-vierte{35%,70%{transform:rotate(50deg) translateY(-2px)}}
@keyframes grf-gotea{40%{transform:scale(1.2,.7) translateY(3px)}70%{transform:scale(.85,1.2) translateY(-3px)}}
@keyframes grf-corta{25%,75%{transform:rotate(-30deg) scaleY(.7)}50%{transform:rotate(12deg)}}
@keyframes grf-baja{40%{transform:translateY(7px) scale(1,.8)}65%{transform:translateY(-4px)}}
@keyframes grf-sube{40%{transform:translateY(-8px) scale(.9,1.15)}70%{transform:translateY(2px)}}
@keyframes grf-guarda{40%{transform:scale(.65)}70%{transform:scale(1.25)}}
@keyframes grf-empuja{35%{transform:translateX(-5px)}65%{transform:translateX(7px) scale(1.15)}}
@keyframes grf-crece{50%{transform:scale(1.5)}}
@keyframes grf-flash{30%{transform:scale(.8);filter:brightness(1)}55%{transform:scale(1.3);filter:brightness(2.4)}}
@keyframes grf-nota{25%{transform:rotate(-14deg) translateY(-3px)}50%{transform:rotate(14deg)}75%{transform:rotate(-8deg) translateY(-3px)}}
@keyframes grf-gira{to{transform:rotate(360deg)}}
@keyframes grf-pasea{20%{transform:translate(-5px,0)}40%{transform:translate(0,-5px)}60%{transform:translate(5px,0)}80%{transform:translate(0,5px)}}
@keyframes grf-duplica{45%{transform:translate(-3px,-3px);filter:drop-shadow(6px 6px 0 currentColor)}}
@keyframes grf-traza{25%{transform:rotate(-20deg) scale(1.15)}50%{transform:rotate(0) scale(.85)}75%{transform:rotate(20deg) scale(1.15)}}
@keyframes grf-salta{30%{transform:translateY(-9px) scale(.9,1.15)}55%{transform:translateY(0) scale(1.2,.75)}75%{transform:translateY(-3px)}}
@keyframes grf-parpadea{25%,65%{transform:scaleY(.1)}45%,85%{transform:scaleY(1)}}
@keyframes grf-brilla{40%{transform:scale(1.35) rotate(14deg);filter:drop-shadow(0 0 6px #ffd84d)}70%{transform:scale(1.05) rotate(-10deg)}}
@keyframes grf-brinca{40%{transform:translateY(-5px) scale(1.12)}70%{transform:translateY(1px) scale(1,.9)}}
.grf-adorno{position:fixed;pointer-events:none;z-index:2147481500;translate:-50% -50%;font:700 12px system-ui}
.grf-adorno.a-escribe,.grf-adorno.a-traza{width:24px;height:3px;border-radius:3px;background:currentColor;margin-top:11px;transform-origin:left;animation:grf-raya .85s ease-out forwards}
.grf-adorno.a-corta{width:30px;height:0;border-top:2px dashed currentColor;animation:grf-raya .7s ease-out forwards}
.grf-adorno.a-vierte,.grf-adorno.a-gotea{animation:grf-cae .8s ease-in .2s both;margin-left:11px}
.grf-adorno.a-nota,.grf-adorno.a-brilla,.grf-adorno.a-guarda{animation:grf-vuela .85s ease-out forwards;margin-left:12px}
.grf-adorno.a-flash{width:46px;height:46px;border-radius:50%;background:radial-gradient(#fff,#fff0 70%);animation:grf-destello .5s ease-out .2s both}
@keyframes grf-raya{from{transform:scaleX(0)}70%{transform:scaleX(1);opacity:1}to{transform:scaleX(1);opacity:0}}
@keyframes grf-cae{from{transform:translateY(0);opacity:1}to{transform:translateY(18px);opacity:0}}
@keyframes grf-vuela{from{transform:translateY(0) scale(.4);opacity:1}to{transform:translate(6px,-20px) scale(1.2);opacity:0}}
@keyframes grf-destello{from{transform:scale(.2);opacity:1}to{transform:scale(1.4);opacity:0}}
.grf-rueda{position:fixed;width:0;height:0;z-index:2147482500;pointer-events:none;color:#f3f1f8;font:700 11px Inter,system-ui,sans-serif}
.grf-rueda:before{content:'';position:absolute;left:-150px;top:-150px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,#0b0a0ed9 52%,#0b0a0e00 72%);animation:grf-abre .18s ease-out}
.grf-rueda .centro{position:absolute;translate:-50% -50%;width:66px;height:66px;border-radius:50%;border:2px solid #b9a6f2;background:#1d1c26;display:grid;place-items:center;text-align:center;line-height:1.1}
.grf-rueda .g{position:absolute;left:0;top:0;translate:calc(var(--x) - 50%) calc(var(--y) - 50%);width:68px;height:58px;border-radius:16px;background:#2f2b38;border:2px solid #0b0a0e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;animation:grf-sale .24s cubic-bezier(.3,1.5,.6,1) both;transition:scale .12s,background .12s}
.grf-rueda .g.on{background:#b9a6f2;color:#17122b;scale:1.2;box-shadow:0 0 22px #b9a6f2aa}
.grf-rueda svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.grf-rueda img{width:22px;height:22px}
.grf-rueda span{font-size:20px;line-height:1}
.grf-rueda b{max-width:64px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
@keyframes grf-sale{from{translate:-50% -50%;opacity:0;scale:.3}}
@keyframes grf-abre{from{transform:scale(.3);opacity:0}}
.grf-temas{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:end center;padding:24px}
.grf-temas .caja{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;background:#16151dee;border:2px solid #0b0a0e;border-radius:16px;padding:12px;max-width:94vw;box-shadow:0 20px 60px #000a}
.grf-temas button{color:#fff;border:2px solid;border-radius:11px;padding:12px 16px;font:800 14px Inter,system-ui,sans-serif;cursor:pointer}
.grf-temas button[aria-pressed=true]{outline:3px solid #fff}
.grf-temas .cerrar{background:#2f2b38;border-color:#0b0a0e}
`));
window.GRUi={temas,poner,pintar,actual};
function arrancar(){pintar();setTimeout(pintar,2600)}
if(document.readyState==='complete')arrancar();else addEventListener('load',arrancar);
})();
