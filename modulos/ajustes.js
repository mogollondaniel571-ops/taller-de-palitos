/* Game Resources Creator: Ajustes (tema, modo, tamaño de la interfaz, solo iconos, unidades y atajos)
   y Tab para esconder los paneles. */
(function(){
'use strict';
if(window.GRAjustes)return;
const en=(document.documentElement.lang||'es').slice(0,2)==='en',t=(a,b)=>en?b:a;
const R=document.documentElement,$=s=>document.querySelector(s);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const pag=()=>{const m=document.body.className.match(/gr-p-(\w+)/);if(m&&m[1]!=='animador')return m[1];const ed=$('#ed');return ed&&!ed.hidden&&ed.getClientRects().length?'video':'animador'};
const CLAVE='grc-ajustes',BASE={modo:'experto',tam:100,iconos:false,uni:'studs',teclas:{}};
let A=Object.assign({},BASE);
try{Object.assign(A,JSON.parse(localStorage.getItem(CLAVE))||{})}catch(_){}
A.tam=Math.min(150,Math.max(50,+A.tam||100));if(!A.teclas||typeof A.teclas!=='object')A.teclas={};
const guardar=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(A))}catch(_){}};

/* ---------- atajos ---------- */
const ESP=' ';
const ATAJOS={
 animador:[['b',t('Pincel','Brush')],['e',t('Borrador','Eraser')],['g',t('Relleno','Fill')],['l',t('Lazo','Lasso')],['v',t('Selección','Selection')],['t',t('Texto','Text')],['i',t('Cuentagotas','Eyedropper')],['k',t('Esqueleto','Skeleton')],['c',t('Cámara','Camera')],['f',t('Modo dibujo','Drawing mode')],['p',t('Vista previa','Preview')],[ESP,t('Reproducir','Play')]],
 video:[[ESP,t('Reproducir','Play')],['s',t('Dividir','Split')],['b','Beat']],
 modelador:[['g',t('Mover','Move')],['r',t('Girar','Rotate')],['s',t('Tamaño','Scale')],['e',t('Extruir','Extrude')],['i',t('Insertar','Inset')],['p',t('Pintar','Paint')],['m',t('Espejo','Mirror')],['f',t('Centrar','Focus')]],
 sprites:[['b',t('Lápiz','Pencil')],['e',t('Borrar','Erase')],['g',t('Cubo','Fill')],['i',t('Gotero','Eyedropper')],['l',t('Línea','Line')],['r',t('Cuadro','Rectangle')],['c',t('Círculo','Circle')],['m',t('Mover','Move')],['h',t('Espejo ↔','Mirror ↔')],['v',t('Espejo ↕','Mirror ↕')],[ESP,t('Animar','Play')]],
 interfaces:[['m',t('Marco','Frame')],['b',t('Botón','Button')],['t',t('Texto','Text')],['r',t('Barra','Bar')],['k',t('Icono','Icon')],['i',t('Imagen','Image')],['p',t('Probar','Test')]],
 fuentes:[['1',t('Pluma','Pen')],['2',t('Mover','Move')],['3',t('Curva','Curve')],['4',t('Borrar','Erase')],['5',t('Licuar','Liquify')],['0',t('Centrar vista','Reset view')]],
 batalla:[['b',t('Pincel','Brush')],['e',t('Borrador','Eraser')]]};
const NOMBRES={animador:t('Animador','Animator'),video:'Video',modelador:t('3D','3D'),sprites:'Sprites',interfaces:'Interfaces',fuentes:t('Fuentes','Fonts'),batalla:t('Batalla','Battle')};
const norma=k=>k.length===1?k.toLowerCase():k;
const verTecla=k=>k===ESP?t('Espacio','Space'):k==='Tab'?'Tab':k.toUpperCase();
const teclaDe=(p,orig)=>(A.teclas[p]&&A.teclas[p][orig])||orig;
/* letra que se pulsó → letra que la herramienta espera (null: esa tecla quedó libre) */
function traducir(p,k){const C=A.teclas[p];if(!C)return k;
  for(const o in C)if(C[o]===k)return o;
  return C[k]&&C[k]!==k?null:k}
const escribe=e=>{const x=e.target;return x&&(x.isContentEditable||x.tagName==='TEXTAREA'||x.tagName==='SELECT'||(x.tagName==='INPUT'&&!/^(range|checkbox|radio|button|color)$/.test(x.type)))};
let esperando=null;
for(const tipo of['keydown','keyup'])addEventListener(tipo,e=>{
  if(!e.isTrusted||e.ctrlKey||e.metaKey||e.altKey||escribe(e)||esperando||document.getElementById('graj')||document.getElementById('grq'))return;
  const p=pag();if(p==='video')return; /* el editor de video traduce sus propias teclas */
  const k=norma(e.key),o=traducir(p,k);if(o===k)return;
  e.preventDefault();e.stopImmediatePropagation();if(o===null)return;
  const cod=o===ESP?'Space':/^[a-z]$/.test(o)?'Key'+o.toUpperCase():/^\d$/.test(o)?'Digit'+o:o;
  e.target.dispatchEvent(new KeyboardEvent(tipo,{key:o,code:cod,bubbles:true,cancelable:true,shiftKey:e.shiftKey,repeat:e.repeat}))},true);
function asignar(p,orig,nueva){
  const C=A.teclas[p]||(A.teclas[p]={}),antes=teclaDe(p,orig);
  /* si la tecla ya era de otra acción, se intercambian */
  for(const[o]of ATAJOS[p])if(o!==orig&&teclaDe(p,o)===nueva){if(antes===o)delete C[o];else C[o]=antes}
  if(nueva===orig)delete C[orig];else C[orig]=nueva;
  if(!Object.keys(C).length)delete A.teclas[p];guardar();titulos();dispatchEvent(new Event('gr-atajos'))}
/* los globitos «(G)» muestran la letra que elegiste */
function titulos(){const p=pag();for(const b of document.querySelectorAll('[title]')){
  const base=b.dataset.tit||b.title,m=base.match(/\(([A-Za-z0-9])\)$/);if(!m)continue;const n=teclaDe(p,m[1].toLowerCase());
  if(n===m[1].toLowerCase()){if(b.dataset.tit){b.title=b.dataset.tit;delete b.dataset.tit}continue}
  b.dataset.tit=base;b.title=base.slice(0,-3)+'('+verTecla(n)+')'}}

/* ---------- modo principiante ---------- */
const AVANZADO={
 animador:'.work>.rail :is(.r-lasso,.r-quick,.r-grad,.r-liq,.r-pick,.r-cam),#tlKeys,#tlLoopA,#tlLoopB,#tlLoopX,#btnCam,#btnRoom,.btn.brush:nth-child(n+4),#ed :is(#edFrz,#edMir,#edLay,#edSpeed,#edBeat,#edBeatAuto,#edMulti,#edRange,#edComp,#edUncomp,#edBg,#edRec,#edVoice)',
 modelador:'.tb[data-t=inset],#tCut,#tCine,#tCalco,#tCrack,#tRed,#tRev,#tBones,#tEquip,#tMany,#tMag,#tRigs',
 sprites:'#t_line,#t_rect,#t_circ,#t_move,#bMx,#bMy,#bGolpes,#R details',
 particulas:'#bDraw,#bPts,#bId,#rImg,#rOpen',
 fuentes:'.rb.tool[data-t=curve],.rb.tool[data-t=liq],#bLiqAll'};
/* secciones de Fuentes que solo salen en modo experto */
const SECCIONES=/^(Espaciado|Formas lineales|Copiar de otra|Organizar|Spacing|Line shapes|Copy from|Organi[sz]e)/i;
function secciones(){if(!['fuentes','modelador'].includes(pag()))return;
  for(const h of document.querySelectorAll('#Rp h4')){if(!SECCIONES.test(h.dataset.sec||h.textContent.trim()))continue;
    h.classList.add('gr-adv');for(let x=h.nextElementSibling;x&&x.tagName!=='H4';x=x.nextElementSibling)x.classList.add('gr-adv')}}

/* ---------- aplicar ---------- */
function estilos(){
  const s=el('style');s.id='graj-css';
  s.textContent=
  /* tamaño: crecen barras y paneles; el lienzo se queda con lo que sobra, así dibujar sigue exacto */
  'html.gr-z{--gr-pie:max(24px,calc(24px*var(--gr-z)))}'+
  'html.gr-z .gm-barra.gm-barra,html.gr-z #gm-estado>*{zoom:var(--gr-z)}html.gr-z{--gm-pie:var(--gr-pie)}'+
  'html.gr-z :is(.work>.rail,.work>.layers,.work>.rtabs,.work>.tools,.stagewrap>.quickbar,.timeline>.tl-head){zoom:var(--gr-z)}'+
  'html.gr-z body.gr-p-animador:not(.focus):not(.clean):not(.tablet):not(.phone) .work{grid-template-columns:calc(150px*var(--gr-z)) minmax(0,1fr) calc(288px*var(--gr-z))!important}'+
  'html.gr-z .gr-p-sprites :is(#tools,#R,#B>*){zoom:var(--gr-z)}'+
  'html.gr-z body.gr-p-sprites{grid-template-columns:calc(78px*var(--gr-z)) 1fr calc(240px*var(--gr-z))!important;grid-template-rows:calc(var(--gm-alto)*var(--gr-z)) 1fr calc(128px*var(--gr-z))!important}'+
  '@media(max-height:900px){html.gr-z body.gr-p-sprites{grid-template-columns:calc(136px*var(--gr-z)) 1fr calc(240px*var(--gr-z))!important}}'+
  'html.gr-z .gr-p-particulas #app>:is(.rail,#L,#R){zoom:var(--gr-z)}'+
  'html.gr-z body.gr-p-particulas #app{grid-template-columns:calc(62px*var(--gr-z)) calc(262px*var(--gr-z)) 1fr calc(296px*var(--gr-z))!important;grid-template-rows:calc(var(--gm-alto)*var(--gr-z)) 1fr 150px!important}'+
  'html.gr-z body.gr-p-interfaces>:is(#tools,#R){zoom:var(--gr-z)}html.gr-z body.gr-p-interfaces{grid-template-columns:calc(84px*var(--gr-z)) 1fr calc(290px*var(--gr-z))!important}'+
  'html.gr-limpio body.gr-p-interfaces{grid-template-columns:0 1fr 0!important}html.gr-limpio body.gr-p-interfaces>:is(#tools,#R){visibility:hidden;overflow:hidden;min-width:0;padding:0;border:0}'+
  'html.gr-z .gr-p-fuentes #app>:is(.rail,#Rp){zoom:var(--gr-z)}'+
  'html.gr-z body.gr-p-fuentes #app{grid-template-columns:calc(62px*var(--gr-z)) 1fr calc(296px*var(--gr-z))!important;grid-template-rows:calc(var(--gm-alto)*var(--gr-z)) 1fr!important}'+
  'html.gr-z .gr-p-modelador :is(.rail,#Rp,#cp){zoom:var(--gr-z)}'+
  'html.gr-z body.gr-p-modelador :is(.rail,#Rp){bottom:calc(var(--gr-pie)/var(--gr-z))!important}'+
  'html.gr-z body.gr-p-modelador #cp{right:252px}'+
  /* solo iconos */
  'html.gr-solo :is(.rail,#tools,.gm-barra,.ed-bar) :is(button,label):has(>svg,>gr-i,>img,>i>gr-i){font-size:0!important;gap:0!important}'+
  'html.gr-solo :is(.rail,#tools,.gm-barra,.ed-bar) :is(button,label):has(>svg,>gr-i,>img,>i>gr-i)>:is(span,b,small){display:none!important}'+
  'html.gr-solo :is(.rail,#tools,.ed-bar) .rb::after,html.gr-solo .work>.rail .rb::after,html.gr-solo .ed-bar button::after{display:none!important}'+
  'html.gr-solo :is(.rail,#tools,.gm-barra,.ed-bar) gr-i{font-size:18px!important}html.gr-solo .rcap{visibility:hidden;height:4px}'+
  /* paneles escondidos con Tab */
  'html.gr-limpio body.gr-p-sprites{grid-template-columns:0 1fr 0!important;grid-template-rows:var(--gm-alto) 1fr 0!important}html.gr-limpio .gr-p-sprites :is(#tools,#R,#B){visibility:hidden;overflow:hidden;min-width:0;min-height:0;padding:0;border:0}'+
  'html.gr-limpio body.gr-p-particulas #app{grid-template-columns:0 0 1fr 0!important;grid-template-rows:var(--gm-alto) 1fr 0!important}html.gr-limpio .gr-p-particulas #app>:is(.rail,#L,#R,#B){visibility:hidden;overflow:hidden;min-width:0;min-height:0;padding:0;border:0}'+
  'html.gr-limpio body.gr-p-fuentes #app{grid-template-columns:0 1fr 0!important}html.gr-limpio .gr-p-fuentes #app>:is(.rail,#Rp){visibility:hidden;overflow:hidden;min-width:0;padding:0;border:0}'+
  'html.gr-limpio .gr-p-modelador :is(.rail,#Rp,#tbar,#tpan,#cp){display:none!important}'+
  '#graj-volver{position:fixed;left:10px;top:calc(var(--gm-alto,44px)*var(--gr-z,1) + 10px);z-index:420;font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#26232e;border:1px solid #3a3546;border-radius:10px;padding:8px 12px;cursor:pointer;width:auto;height:auto;margin:0}'+
  '#gm-estado #graj-med{height:18px;padding:0 6px;margin:0 6px 0 0;background:none;border:1px solid transparent;border-radius:5px;color:#ffe27a;font:inherit;cursor:pointer;width:auto}html.gr-claro #gm-estado #graj-med{color:#7a5a00}'+
  '#gm-estado #graj-abrir,#gm-estado #graj-modo{height:18px;padding:0 6px;margin:0 0 0 10px;background:none;border:1px solid transparent;border-radius:5px;color:inherit;font:inherit;cursor:pointer;width:auto}#gm-estado #graj-abrir:hover,#gm-estado #graj-modo:hover{border-color:#3a3546}'+
  /* la ventana */
  '#graj{position:fixed;inset:0;z-index:455;background:#000a;display:flex;align-items:center;justify-content:center;font:13px Inter,system-ui,sans-serif;color:#ece9f4}'+
  '#graj .c{width:min(620px,94vw);max-height:88vh;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:16px;background:#24212b;border:1px solid #3a3546;border-radius:14px}'+
  '#graj h3{margin:0;font-size:17px;flex:1}#graj h4{margin:6px 0 0;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#b9a6f2}'+
  '#graj .f{display:flex;flex-wrap:wrap;gap:6px;align-items:center}'+
  '#graj button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:8px 11px;cursor:pointer;margin:0;width:auto;height:auto}#graj button:hover{filter:brightness(1.15)}#graj button[aria-pressed=true]{outline:2px solid #b9a6f2;outline-offset:1px}'+
  '#graj input[type=range].tam{flex:1;min-width:160px;accent-color:#b9a6f2}#graj output{min-width:44px;font-weight:700}'+
  '#graj select{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:7px}'+
  '#graj .at{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:5px}#graj .at button{display:flex;justify-content:space-between;gap:8px;align-items:center}#graj .at kbd{padding:2px 7px;border:1px solid #3a3546;border-radius:5px;background:#131117;color:#ece9f4;font:700 11px ui-monospace,Consolas,monospace}#graj .at button.espera kbd{background:#ffe27a;color:#111}';
  document.head.appendChild(s);
  /* tema claro: lo que trae su color puesto a mano (esta hoja el tema no la repinta) */
  const c=el('style');c.id='graj-claro';c.dataset.fijo='1';c.textContent=
  'html.gr-claro :is(#gia-btn,#gia-btn-ed){background:#d6d3e0!important;color:#1a1820!important;border-color:#8f8b9f!important}'+
  'html.gr-claro body.gr-p-fuentes .grid canvas{filter:brightness(.55) saturate(1.5)}html.gr-claro #pvc{background:#1b1924!important}'+
  'html.gr-claro body :is(#L,#R,#Rp) h4{color:#5335c2!important}html.gr-claro body.gr-p-particulas .pre button span{color:#fff!important}';
  document.head.appendChild(c)}
/* la marca de la pestaña activa sigue a su botón aunque cambie de tamaño */
const lomos=()=>{for(const l of document.querySelectorAll('.gm-lomo')){const b=l.parentElement.querySelector('.gm-tab.on');if(b&&b.offsetWidth){l.style.width=b.offsetWidth+'px';l.style.transform='translateX('+b.offsetLeft+'px)'}}};
const reajustar=()=>{for(const ms of[30,320])setTimeout(()=>{dispatchEvent(new Event('resize'));lomos()},ms);setTimeout(lomos,1200)};
function aplicar(){
  const z=A.tam/100;R.classList.toggle('gr-z',z!==1);if(z!==1)R.style.setProperty('--gr-z',z);else R.style.removeProperty('--gr-z');
  R.classList.toggle('gr-novato',A.modo==='novato');R.classList.toggle('gr-solo',!!A.iconos);
  const p=pag();let s=$('#graj-modo-css');if(!s){s=el('style');s.id='graj-modo-css';document.head.appendChild(s)}
  const sel=AVANZADO[p==='video'?'animador':p];
  s.textContent=A.modo==='novato'&&sel?'html.gr-novato body :is('+sel+'),html.gr-novato .gr-adv{display:none!important}':'';
  secciones();
  if(A.iconos)for(const b of document.querySelectorAll('.rail button,#tools button,.gm-barra button,.ed-bar button'))if(!b.title&&b.textContent.trim())b.title=b.textContent.trim();
  const m=$('#graj-modo');if(m)m.hidden=A.modo!=='novato';
  reajustar()}
function poner(k,v){A[k]=v;guardar();aplicar();if(k==='uni')dispatchEvent(new Event('gr-unidades'))}

/* ---------- Tab: esconder paneles (el animador ya tiene su «pantalla limpia») ---------- */
const CON_TAB=['modelador','sprites','particulas','fuentes','interfaces'];
function limpio(si){
  if(si===undefined)si=!R.classList.contains('gr-limpio');
  R.classList.toggle('gr-limpio',si);let b=$('#graj-volver');
  if(si&&!b){b=el('button','☰ '+t('Paneles (Tab)','Panels (Tab)'));b.id='graj-volver';b.type='button';b.onclick=()=>limpio(false);document.body.append(b)}
  else if(!si&&b)b.remove();
  reajustar()}
addEventListener('keydown',e=>{
  if(e.key!=='Tab'||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!CON_TAB.includes(pag())||escribe(e))return;
  if(document.querySelector('#graj,#grk,#grn,#grq,#gm.show,#grp.show,#help.show,#modal.show'))return;
  e.preventDefault();e.stopImmediatePropagation();limpio()},true);

/* ---------- ventana de Ajustes ---------- */
let caja=null,verP=null;
function cerrar(){if(!caja)return;caja.remove();caja=null;esperando=null}
function opciones(f,k,lista){for(const[v,n]of lista){const b=el('button',n);b.type='button';b.setAttribute('aria-pressed',String(A[k]===v));b.onclick=()=>{poner(k,v);for(const o of f.querySelectorAll('button'))o.setAttribute('aria-pressed',String(o===b))};f.append(b)}}
function abrir(){
  if(caja)return cerrar();
  caja=el('div');caja.id='graj';caja.setAttribute('role','dialog');const c=el('div','','c');caja.append(c);
  const cab=el('div','','f'),x=el('button','✕ '+t('Cerrar','Close'));x.type='button';x.onclick=cerrar;cab.append(el('h3','⚙ '+t('Ajustes','Settings')),x);c.append(cab);
  const sec=(n,cls)=>{c.append(el('h4',n));const f=el('div','',cls||'f');c.append(f);return f};
  const tm=sec(t('Tema','Theme'));if(window.GRUi)GRUi.botones(tm);
  opciones(sec(t('Modo','Mode')),'modo',[['novato','🌱 '+t('Principiante','Beginner')],['experto','🚀 '+t('Experto','Expert')]]);
  const ft=sec(t('Tamaño de la interfaz','Interface size')),r=el('input','','tam'),o=el('output',A.tam+'%'),n=el('button','↺ 100%');
  r.type='range';r.min=50;r.max=150;r.step=5;r.value=A.tam;r.setAttribute('aria-label',t('Tamaño de la interfaz','Interface size'));n.type='button';
  r.oninput=()=>{o.textContent=r.value+'%'};r.onchange=()=>poner('tam',+r.value);n.onclick=()=>{r.value=100;o.textContent='100%';poner('tam',100)};ft.append(r,o,n);
  opciones(sec(t('Nombres en los botones','Button names')),'iconos',[[false,'🔤 '+t('Con nombre','With name')],[true,'🔳 '+t('Solo iconos','Icons only')]]);
  opciones(sec(t('Unidades (3D)','Units (3D)')),'uni',[['studs','🧱 Studs'],['m','📏 '+t('Metros','Meters')]]);
  /* paneles */
  if(window.GRPaneles){const pn=sec(t('Paneles','Panels'));
    for(const[v,n]of[[false,'✥ '+t('Se pueden arrastrar','Draggable')],[true,'🔒 '+t('Fijos','Locked')]]){const b=el('button',n);b.type='button';b.setAttribute('aria-pressed',String(GRPaneles.fijos()===v));b.onclick=()=>{GRPaneles.fijar(v);for(const o of pn.querySelectorAll('[aria-pressed]'))o.setAttribute('aria-pressed',String(o===b))};pn.append(b)}
    const rp=el('button','↺ '+t('Como venían','Original layout'));rp.type='button';rp.onclick=()=>GRPaneles.restablecer(true);pn.append(rp)}
  /* atajos */
  c.append(el('h4',t('Atajos','Shortcuts')));const barra=el('div','','f'),sl=el('select'),rs=el('button','↺ '+t('Restablecer','Reset'));rs.type='button';
  for(const[k,v]of Object.entries(NOMBRES)){const op=el('option',v);op.value=k;sl.append(op)}
  verP=ATAJOS[pag()]?pag():verP||'animador';sl.value=verP;barra.append(sl,rs);c.append(barra);
  const lista=el('div','','at');c.append(lista);
  const pinta=()=>{lista.textContent='';esperando=null;for(const[orig,nombre]of ATAJOS[verP]){const b=el('button');b.type='button';b.append(el('span',nombre),el('kbd',verTecla(teclaDe(verP,orig))));
    b.onclick=()=>{pinta.marca&&pinta.marca();esperando={p:verP,orig,b};b.classList.add('espera');b.lastChild.textContent='…';pinta.marca=()=>{b.classList.remove('espera');b.lastChild.textContent=verTecla(teclaDe(verP,orig))}};lista.append(b)}};
  sl.onchange=()=>{verP=sl.value;pinta.marca=null;pinta()};rs.onclick=()=>{delete A.teclas[verP];guardar();titulos();dispatchEvent(new Event('gr-atajos'));pinta.marca=null;pinta()};pinta();
  caja.repinta=()=>{pinta.marca=null;pinta()};
  document.body.append(caja);caja.addEventListener('pointerdown',e=>{if(e.target===caja)cerrar()})}
/* con la ventana abierta, las teclas son para la ventana */
addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key===','){e.preventDefault();e.stopImmediatePropagation();abrir();return}
  if(!caja)return;
  if(e.key==='Tab'&&!esperando)return;
  e.stopImmediatePropagation();
  if(esperando){e.preventDefault();const k=norma(e.key);
    if(k==='Escape')return caja.repinta();
    if(!(k.length===1&&/[a-z0-9ñ ,.;]/.test(k)))return;
    asignar(esperando.p,esperando.orig,k);return caja.repinta()}
  if(e.key==='Escape'){e.preventDefault();cerrar()}},true);

/* ---------- botones en la barra de abajo ---------- */
function botones(){const h=$('#gm-estado .gm-extra');if(!h)return setTimeout(botones,700);if($('#graj-abrir'))return;
  const m=el('button','🌱 '+t('Principiante','Beginner'));m.id='graj-modo';m.type='button';m.title=t('Cambiar de modo','Change mode');m.hidden=A.modo!=='novato';m.onclick=abrir;
  const b=el('button','⚙ '+t('Ajustes','Settings'));b.id='graj-abrir';b.type='button';b.title=t('Ajustes (Ctrl+,)','Settings (Ctrl+,)');b.onclick=abrir;h.append(m,b)}
/* ---------- medidas del objeto en el 3D (1 unidad del modelador = 1 stud = 0,28 m) ---------- */
function medidas(){
  let chip=$('#graj-med');
  if(!chip){const h=$('#gm-estado .gm-extra');if(!h)return;chip=el('button');chip.id='graj-med';chip.type='button';chip.title=t('Cambiar studs o metros','Switch studs or meters');chip.onclick=()=>{poner('uni',A.uni==='studs'?'m':'studs');medidas()};h.prepend(chip)}
  let o=null;try{o=objs[sel]}catch(_){}
  if(!o||!o.verts||!o.verts.length){chip.hidden=true;return}
  const k=A.uni==='m'?.28:1,d=[0,1,2].map(i=>{let a=Infinity,b=-Infinity;for(const v of o.verts){if(v[i]<a)a=v[i];if(v[i]>b)b=v[i]}return +((b-a)*k).toFixed(2)});
  const tx='📏 '+d.join(' × ')+' '+(A.uni==='m'?'m':'studs');chip.hidden=false;if(chip.dataset.tx!==tx){chip.dataset.tx=tx;chip.textContent=tx}}
if(/gr-p-modelador/.test(document.body.className))setInterval(medidas,400);
estilos();aplicar();botones();
/* algunos paneles se arman tarde */
setTimeout(()=>{secciones();titulos()},1600);
window.GRAjustes={abrir,cerrar,limpio,poner,tecla:(p,o)=>verTecla(teclaDe(p,o)),cambiada:(p,o)=>teclaDe(p,o)!==o,get:k=>A[k],trad:(p,k)=>traducir(p,norma(k))};
})();
