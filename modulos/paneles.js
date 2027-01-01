/* Game Resources Creator: paneles que se arrastran. Cada panel tiene un agarrador: suéltalo a la
   izquierda, a la derecha o donde quieras (flotando). Doble clic: flotar o volver.
   Mientras no muevas nada, la herramienta queda exactamente como venía. */
(function(){
'use strict';
if(window.GRPaneles)return;
const en=(document.documentElement.lang||'es').slice(0,2)==='en',t=(a,b)=>en?b:a;
const R=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const CLAVE='grc-paneles',FIJOS='grc-paneles-fijos';
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
let E={};try{E=JSON.parse(leer(CLAVE))||{}}catch(_){}
const persistir=()=>guardar(CLAVE,JSON.stringify(E));
let fijos=leer(FIJOS)==='1';

const P=(id,n,q,l)=>({id,n,q,l});
const CONF={
 animador:{cont:'.work',centro:['.work>.stagewrap'],p:[P('herr',t('Herramientas','Tools'),'.work>.rail','izq'),P('capas',t('Capas y ajustes','Layers and settings'),'.work>:is(.layers,.rtabs,.tools)','der')]},
 video:{cont:'#ed',centro:['#edStage'],p:[P('lib',t('Escenas y archivos','Scenes and files'),'#ed>.ed-lib','izq'),P('insp',t('Propiedades','Properties'),'#ed>.ed-insp','der')]},
 modelador:{fijo:true,p:[P('herr',t('Herramientas','Tools'),'body>.rail','izq'),P('lado',t('Panel 3D','3D panel'),'#Rp','der')]},
 sprites:{cont:'body',centro:['#stage','#B'],p:[P('herr',t('Herramientas','Tools'),'#tools','izq'),P('lado',t('Colores y ajustes','Colors and settings'),'#R','der'),P('cuadros',t('Cuadros','Frames'),'#B','abajo')]},
 particulas:{cont:'#app',centro:['#C','#B'],p:[P('herr',t('Herramientas','Tools'),'#app>.rail','izq'),P('gen',t('Generador','Generator'),'#L','izq'),P('lado',t('Propiedades','Properties'),'#R','der'),P('tiempo',t('Tiempo','Timeline'),'#B','abajo')]},
 interfaces:{cont:'body',centro:['#stage'],p:[P('herr',t('Herramientas','Tools'),'#tools','izq'),P('lado',t('Propiedades y capas','Properties and layers'),'#R','der')]},
 fuentes:{cont:'#app',centro:['#Cp'],p:[P('herr',t('Herramientas','Tools'),'#app>.rail','izq'),P('lado',t('Letra y estilo','Letter and style'),'#Rp','der')]}};

const pag=()=>{const m=document.body.className.match(/gr-p-(\w+)/);if(m&&m[1]!=='animador')return m[1];const ed=$('#ed');return ed&&!ed.hidden&&ed.getClientRects().length?'video':'animador'};
/* en pantalla limpia, tableta o ventana chica no se toca nada */
const activo=()=>innerWidth>=900&&!R.classList.contains('gr-limpio')&&!/(^| )(focus|clean|tablet|phone)( |$)/.test(document.body.className);

/* ---------- poner y quitar estilos sin pisar los que ya había ---------- */
let puestos=[];
function poner(e,prop,val){puestos.push([e,prop,e.style.getPropertyValue(prop),e.style.getPropertyPriority(prop)]);e.style.setProperty(prop,val,'important')}
function limpiar(){for(let i=puestos.length-1;i>=0;i--){const[e,p,v,pr]=puestos[i];if(v)e.style.setProperty(p,v,pr);else e.style.removeProperty(p)}puestos=[];$$('.grpn-flota').forEach(e=>e.classList.remove('grpn-flota'))}

const visibles=q=>$$(q).filter(e=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(e).visibility!=='hidden'});
const caja=els=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const e of els){const r=e.getBoundingClientRect();a=Math.min(a,r.left);b=Math.min(b,r.top);c=Math.max(c,r.right);d=Math.max(d,r.bottom)}return{x:a,y:b,w:c-a,h:d-b}};
const zoomDe=e=>parseFloat(getComputedStyle(e).zoom)||1;
const estado=(p,d)=>(E[p]&&E[p][d.id])||null;
const modo=(p,d)=>{const s=estado(p,d);return s?s.m:d.l};

/* ---------- aplicar la distribución ---------- */
let firma='',zonas=[];
function flotar(medidas,s){
  const k=zoomDe(medidas[0].e)/(s.z||1),ancho=s.w*k,alto=s.h*k;
  s.x=Math.max(0,Math.min(s.x,innerWidth-60));s.y=Math.max(66,Math.min(s.y,innerHeight-60));
  const partes=[...medidas].sort((a,b)=>a.r.top-b.r.top);
  /* varias piezas apiladas: la tira de pestañas conserva su alto y el resto se reparte */
  const fijas=partes.filter(p=>p.r.height<60&&partes.length>1),libres=partes.filter(p=>!fijas.includes(p));
  const usado=fijas.reduce((a,p)=>a+p.r.height,0),total=libres.reduce((a,p)=>a+p.r.height,0)||1;
  let y=s.y;
  for(const p of partes){const h=fijas.includes(p)?p.r.height:Math.max(40,(alto-usado)*p.r.height/total),z=zoomDe(p.e),e=p.e;
    e.classList.add('grpn-flota');
    poner(e,'position','fixed');poner(e,'left',s.x/z+'px');poner(e,'top',y/z+'px');poner(e,'right','auto');poner(e,'bottom','auto');
    poner(e,'width',ancho/z+'px');poner(e,'height',h/z+'px');poner(e,'max-height','none');poner(e,'margin','0');poner(e,'z-index',pag()==='video'?'34':'35');poner(e,'box-sizing','border-box');
    y+=h}}
function aplicar(){
  limpiar();
  const p=pag(),C=CONF[p];
  if(!C||!activo()){grips([]);return avisar('')}
  const cont=C.cont&&(C.cont==='body'?document.body:$(C.cont));
  const lista=C.p.map((d,i)=>{const els=visibles(d.q);return els.length?{d,els,r:caja(els),m:modo(p,d),o:(estado(p,d)||{}).o??i}:null}).filter(Boolean);
  zonas=lista;
  if(!E[p]||!lista.some(x=>estado(p,x.d))){grips(lista);return avisar('')}
  const izq=lista.filter(x=>x.m==='izq').sort((a,b)=>a.o-b.o),der=lista.filter(x=>x.m==='der').sort((a,b)=>a.o-b.o);
  /* los anchos naturales se miden antes de tocar nada */
  for(const x of lista){x.w=Math.round(x.r.w);x.partes=x.els.map(e=>({e,r:e.getBoundingClientRect()}))}
  let sig=p;
  if(C.fijo){
    let a=0;for(const x of izq){for(const e of x.els){const z=zoomDe(e);poner(e,'left',a/z+'px');poner(e,'right','auto')}a+=x.w}
    let b=0;for(const x of[...der].reverse()){for(const e of x.els){const z=zoomDe(e);poner(e,'right',b/z+'px');poner(e,'left','auto')}b+=x.w}
    /* lo que flota sobre el lienzo 3D se acomoda al nuevo hueco */
    const cp=$('#cp');if(cp){const z=zoomDe(cp),antes=parseFloat(getComputedStyle(cp).right)||252,ladoN=(lista.find(x=>x.d.id==='lado')||{w:0}).w;poner(cp,'right',(antes*z-ladoN+b)/z+'px')}
    for(const q of['#views','#empty','#hint']){const e=$(q);if(e&&e.getClientRects().length)poner(e,'margin-left',(a-b)/2-((lista.find(x=>x.d.id==='herr')||{w:0}).w-(lista.find(x=>x.d.id==='lado')||{w:0}).w)/2+'px')}
    sig+=':'+a+':'+b;
  }else if(cont){
    const cs=getComputedStyle(cont),filas=cs.gridTemplateRows.split(' ');
    const cols=[...izq.map(x=>x.w+'px'),'minmax(0,1fr)',...der.map(x=>x.w+'px')],centro=izq.length+1;
    const centros=C.centro.flatMap(q=>$$(q));
    const abajo=lista.filter(x=>x.d.l==='abajo'),sueltoAbajo=abajo.some(x=>x.m==='flota');
    if(p==='animador'){poner(cont,'grid-template-areas','none');poner(cont,'grid-template-rows',filas.length===3?filas[0]+' '+filas[1]+' minmax(0,1fr)':'minmax(0,1fr)')}
    if(sueltoAbajo&&filas.length>=3)poner(cont,'grid-template-rows',filas[0]+' minmax(0,1fr) 0px');
    poner(cont,'grid-template-columns',cols.join(' '));
    for(const e of cont.children){if(/^(top|gm-barra)/.test(e.id)||e.matches('.ed-top,.ed-bar,.ed-tl,#top,header'))poner(e,'grid-column','1 / -1')}
    for(const e of centros){if(abajo.some(x=>x.m==='flota'&&x.els.includes(e)))continue;poner(e,'grid-column',String(centro));if(p==='animador')poner(e,'grid-row','1 / -1')}
    const lado=(x,col)=>{x.els.forEach(e=>{poner(e,'grid-column',String(col));
      if(p==='animador')poner(e,'grid-row',x.d.id==='herr'?'1 / -1':e.matches('.layers')?'1':e.matches('.rtabs')?'2':'3');
      else if(p==='video')poner(e,'grid-row','2');
      else poner(e,'grid-row','2 / -1')})};
    izq.forEach((x,i)=>lado(x,i+1));der.forEach((x,i)=>lado(x,centro+1+i));
    sig+=':'+cols.join(',')+(sueltoAbajo?':s':'');
  }
  for(const x of lista)if(x.m==='flota'){const s=estado(p,x.d);flotar(x.partes,s);sig+=':f'+x.d.id+s.w+'x'+s.h}
  for(const x of lista)x.r=caja(x.els);
  grips(lista);avisar(sig)}
/* los lienzos se vuelven a medir solo si cambió el hueco */
let propio=false;
function avisar(sig){if(sig===firma)return;firma=sig;propio=true;dispatchEvent(new Event('resize'));propio=false}
let pendiente=0;
const luego=()=>{if(pendiente)return;pendiente=requestAnimationFrame(()=>{pendiente=0;aplicar()})};

/* ---------- los agarradores ---------- */
let capa=null;const nodos=new Map();
function estilos(){
  const s=el('style');s.id='grpn-css';s.textContent=
  '#grpn{position:static}'+
  '.grpn-g{position:fixed;z-index:36;margin:0;padding:0;border:1px solid #0b0a0e;background:#4a4458;cursor:grab;opacity:.45;touch-action:none;transition:opacity .15s,background .15s}'+
  '.grpn-g:hover{opacity:1;background:#b9a6f2}.grpn-g.v{width:9px;height:46px;border-radius:6px}.grpn-g.h{width:46px;height:9px;border-radius:6px}'+
  '.grpn-g::after{content:"";position:absolute;left:50%;top:50%;width:2px;height:16px;margin:-8px 0 0 -1px;border-left:2px dotted #ece9f4}.grpn-g.h::after{width:16px;height:2px;margin:-1px 0 0 -8px;border-left:0;border-top:2px dotted #ece9f4}'+
  '.grpn-t{position:fixed;z-index:36;display:flex;align-items:center;gap:4px;height:24px;padding:0 4px 0 8px;box-sizing:border-box;background:#b9a6f2;color:#111;border:1px solid #0b0a0e;border-radius:10px 10px 0 0;font:700 11px Inter,system-ui,sans-serif;cursor:grab;touch-action:none;overflow:hidden;white-space:nowrap}'+
  '.grpn-t b{flex:1;overflow:hidden;text-overflow:ellipsis}.grpn-t button{width:20px;height:18px;padding:0;margin:0;border:0;border-radius:5px;background:#0002;color:#111;font:700 12px system-ui;cursor:pointer;min-width:0}.grpn-t button:hover{background:#fff8}'+
  '.grpn-r{position:fixed;z-index:36;width:16px;height:16px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#b9a6f2 50%);border-radius:0 0 6px 0}'+
  '.grpn-flota{box-shadow:0 14px 36px #000a!important;border:1px solid #b9a6f2!important;overflow:auto!important}'+
  '.grpn-zona{position:fixed;z-index:455;top:46px;bottom:26px;width:90px;border:2px dashed #b9a6f2;border-radius:12px;background:#b9a6f21a;pointer-events:none}.grpn-zona.on{background:#b9a6f266}'+
  '.grpn-zona.abajo{left:96px;right:96px;width:auto;top:auto;height:84px}'+
  'html.gr-limpio .grpn-g,html.gr-limpio .grpn-t,html.gr-limpio .grpn-r{display:none}';
  document.head.appendChild(s)}
function nodoDe(p,d){
  const k=p+'/'+d.id;let n=nodos.get(k);if(n)return n;
  const g=el('div','grpn-g'),tit=el('div','grpn-t'),r=el('div','grpn-r');
  g.title=d.n+' · '+t('arrastra para moverlo; doble clic para que flote','drag to move; double click to float');
  g.setAttribute('role','separator');g.setAttribute('aria-label',d.n);
  tit.append(el('b',null,'⠿ '+d.n));
  const boton=(txt,nombre,fn)=>{const b=el('button',null,txt);b.type='button';b.title=nombre;b.setAttribute('aria-label',nombre);b.onpointerdown=e=>e.stopPropagation();b.onclick=fn;tit.append(b)};
  if(d.l!=='abajo'){boton('⇤',t('Pegar a la izquierda','Dock left'),()=>mover(p,d,'izq'));boton('⇥',t('Pegar a la derecha','Dock right'),()=>mover(p,d,'der'))}
  boton('↺',t('Volver a su sitio','Back to its place'),()=>volver(p,d));
  for(const x of[g,tit]){x.addEventListener('pointerdown',e=>arrastrar(e,p,d));x.addEventListener('dblclick',()=>{modo(p,d)==='flota'?volver(p,d):soltarFlotando(p,d)})}
  r.addEventListener('pointerdown',e=>estirar(e,p,d));
  n={g,t:tit,r};nodos.set(k,n);return n}
function grips(lista){
  const p=pag(),padre=p==='video'?$('#ed'):document.body;
  if(!capa){capa=el('div');capa.id='grpn'}
  if(padre&&capa.parentElement!==padre)padre.append(capa);
  const usar=new Set();
  if(!fijos)for(const x of lista){
    const n=nodoDe(p,x.d),r=x.r;
    if(x.m==='flota'){const s=estado(p,x.d);usar.add(n.t);usar.add(n.r);
      Object.assign(n.t.style,{left:r.x+'px',top:r.y-24+'px',width:r.w+'px'});
      Object.assign(n.r.style,{left:r.x+r.w-15+'px',top:r.y+r.h-15+'px'});if(!s)continue}
    else{usar.add(n.g);const v=x.m!=='abajo';n.g.className='grpn-g '+(v?'v':'h');
      const left=x.m==='izq'?r.x+r.w-5:x.m==='der'?r.x-4:r.x+r.w/2-23,top=v?r.y+r.h/2-23:r.y-4;
      Object.assign(n.g.style,{left:left+'px',top:top+'px'})}}
  for(const n of usar)if(n.parentElement!==capa)capa.append(n);
  for(const n of[...capa.children])if(!usar.has(n))n.remove()}

/* ---------- mover ---------- */
const guardarDe=(p,id,s)=>{(E[p]||(E[p]={}))[id]=s;persistir();aplicar()};
function volver(p,d){if(E[p]){delete E[p][d.id];if(!Object.keys(E[p]).length)delete E[p]}persistir();aplicar()}
function datos(p,d){const x=zonas.find(z=>z.d.id===d.id),s=estado(p,d)||{};
  return{m:s.m||d.l,x:s.x??(x?x.r.x:200),y:s.y??(x?x.r.y:120),w:s.w??Math.round(x?x.r.w:260),h:s.h??Math.round(Math.min(x?x.r.h:400,innerHeight*.7)),z:s.z??(x?zoomDe(x.els[0]):1),o:s.o}}
function mover(p,d,m){
  const s=datos(p,d),os=CONF[p].p.map((q,i)=>(estado(p,q)||{}).o??i);
  s.m=m;if(m==='izq')s.o=Math.min(...os)-1;else if(m==='der')s.o=Math.max(...os)+1;
  guardarDe(p,d.id,s)}
function soltarFlotando(p,d){const s=datos(p,d);s.m='flota';
  if(d.l==='abajo'){s.w=Math.min(s.w,620);s.h=Math.max(130,s.h);s.x=(innerWidth-s.w)/2;s.y=innerHeight-s.h-90}
  else{s.x=d.l==='izq'?Math.min(innerWidth-s.w-20,s.x+70):Math.max(20,s.x-70);s.y=110;s.h=Math.min(s.h,innerHeight-180)}
  guardarDe(p,d.id,s)}
function arrastrar(e,p,d){
  if(e.button)return;e.preventDefault();e.stopPropagation();
  const s=datos(p,d),x0=e.clientX,y0=e.clientY,flotaba=s.m==='flota';
  const dx=flotaba?x0-s.x:Math.min(90,s.w/2),dy=flotaba?y0-s.y:-12;
  let va=false,marcas=[];
  const zonaDe=ev=>d.l==='abajo'?(ev.clientY>innerHeight-110?'abajo':null):ev.clientX<96?'izq':ev.clientX>innerWidth-96?'der':null;
  const mueve=ev=>{
    if(!va){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<7)return;va=true;
      if(d.l==='abajo'){s.w=Math.min(s.w,620);s.h=Math.max(130,s.h)}
      for(const l of d.l==='abajo'?['abajo']:['izq','der']){const z=el('div','grpn-zona'+(l==='abajo'?' abajo':''));z.dataset.l=l;if(l==='izq')z.style.left='4px';if(l==='der')z.style.right='4px';if(l==='abajo')z.style.bottom='28px';document.body.append(z);marcas.push(z)}}
    s.m='flota';s.x=ev.clientX-dx;s.y=ev.clientY-dy;(E[p]||(E[p]={}))[d.id]=s;aplicar();
    const z=zonaDe(ev);for(const m of marcas)m.classList.toggle('on',m.dataset.l===z)};
  const fin=ev=>{removeEventListener('pointermove',mueve,true);removeEventListener('pointerup',fin,true);removeEventListener('pointercancel',fin,true);
    marcas.forEach(m=>m.remove());if(!va)return;const z=ev.type==='pointerup'?zonaDe(ev):null;
    if(z==='abajo')return volver(p,d);if(z)return mover(p,d,z);persistir();aplicar()};
  addEventListener('pointermove',mueve,true);addEventListener('pointerup',fin,true);addEventListener('pointercancel',fin,true)}
function estirar(e,p,d){
  if(e.button)return;e.preventDefault();e.stopPropagation();
  const s=datos(p,d),x=zonas.find(q=>q.d.id===d.id),z=x?zoomDe(x.els[0]):1;s.w=Math.round(s.w*z/s.z);s.h=Math.round(s.h*z/s.z);s.z=z;
  const x0=e.clientX,y0=e.clientY,w=s.w,h=s.h;
  const mueve=ev=>{s.w=Math.round(Math.max(d.id==='herr'?60:180,Math.min(innerWidth-40,w+ev.clientX-x0)));s.h=Math.round(Math.max(120,Math.min(innerHeight-110,h+ev.clientY-y0)));(E[p]||(E[p]={}))[d.id]=s;aplicar()};
  const fin=()=>{removeEventListener('pointermove',mueve,true);removeEventListener('pointerup',fin,true);persistir()};
  addEventListener('pointermove',mueve,true);addEventListener('pointerup',fin,true)}

/* ---------- para Ajustes y los menús ---------- */
function restablecer(todas){if(todas)E={};else delete E[pag()];persistir();aplicar()}
function fijar(si){fijos=si;guardar(FIJOS,si?'1':'0');aplicar()}

function arrancar(){
  estilos();aplicar();
  addEventListener('resize',()=>{if(!propio)luego()});
  const ojo=new MutationObserver(luego);
  ojo.observe(R,{attributes:true,attributeFilter:['class','style']});ojo.observe(document.body,{attributes:true,attributeFilter:['class']});
  const ed=$('#ed');if(ed)ojo.observe(ed,{attributes:true,attributeFilter:['hidden','style']});
  /* paneles que se arman o cambian de tamaño después */
  for(const ms of[900,2600])setTimeout(luego,ms);
  let antes='';setInterval(()=>{const C=CONF[pag()];if(!C||document.hidden)return;
    const s=C.p.map(d=>$$(d.q).map(e=>{const r=e.getBoundingClientRect();return[r.x|0,r.y|0,r.width|0,r.height|0]}).join()).join('|');if(s!==antes){antes=s;luego()}},600)}
if(document.readyState==='complete')setTimeout(arrancar,400);else addEventListener('load',()=>setTimeout(arrancar,400));
window.GRPaneles={restablecer,fijar,fijos:()=>fijos,movidos:()=>!!E[pag()],aplicar,mover:(id,m)=>{const d=CONF[pag()].p.find(q=>q.id===id);if(!d)return;m==='flota'?soltarFlotando(pag(),d):mover(pag(),d,m)}};
})();
