/* Game Resources Creator: creador de interfaces para juegos (botones, marcos, textos, barras, iconos e imágenes). */
(()=>{
const $=id=>document.getElementById(id);
const lg=(()=>{try{return localStorage.getItem('tp-lang')}catch(_){return null}})();
const t=(es,en,pt)=>lg==='en'?en:lg==='pt'?(pt||es):es;
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const cv=$('lz'),g=cv.getContext('2d'),area=$('area'),R=$('R');
const nid=()=>Math.random().toString(36).slice(2,9);
const copia=o=>JSON.parse(JSON.stringify(o));

/* ---------- estilos ---------- */
const TEMAS={
  caricatura:{n:'Caricatura',fuente:'Fredoka',sombra:true,radio:22,borde:5,cb:'#1b1b2b',marco:['#4aa8ff','#2f7fe0'],hueco:'#1e4f96',ct:'#ffffff',
    normal:['#ffd84a','#ffab1f'],si:['#6fe36a','#2fb443'],no:['#ff7b6b','#e0392f'],vida:['#ff7b6b','#e0392f'],energia:['#6fd8ff','#2a8fe8'],xp:['#ffe36a','#ffab1f'],fondo:'#17172a'},
  moderno:{n:'Moderno',fuente:'Gotham',sombra:false,radio:12,borde:1,cb:'#3a3c4a',marco:['#1f212b','#181a22'],hueco:'#2a2d39',ct:'#f4f5fa',
    normal:['#3b3f51','#323545'],si:['#3d7bfd','#2f63d8'],no:['#e5484d','#c93a40'],vida:['#ff5c66','#e5484d'],energia:['#4cc3ff','#2f9be0'],xp:['#b48cff','#8a63e8'],fondo:'#0e0f14'},
  neon:{n:'Neón',fuente:'Gotham',sombra:false,radio:10,borde:3,cb:'#39f3ff',marco:['#14103a','#0a0820'],hueco:'#1d1850',ct:'#eaffff',
    normal:['#3a1c7a','#24105a'],si:['#0bbf8f','#067a64'],no:['#d6246e','#8c1250'],vida:['#ff3d8b','#c3146a'],energia:['#39f3ff','#1298d8'],xp:['#fff35a','#ff9f1c'],fondo:'#07051a'},
  madera:{n:'Madera',fuente:'Serif',sombra:true,radio:10,borde:6,cb:'#4a2a12',marco:['#c8904f','#a06a32'],hueco:'#7a4d22',ct:'#fff3da',
    normal:['#e0ad66','#b57c38'],si:['#8fbf4a','#5f8f25'],no:['#d6684a','#a8402a'],vida:['#e0604a','#a8321f'],energia:['#6fb8c8','#37808f'],xp:['#ffd35a','#d89a1c'],fondo:'#3a2210'},
  pixel:{n:'Pixel',fuente:'Pixel',sombra:true,radio:0,borde:4,cb:'#ffffff',marco:['#28283c','#28283c'],hueco:'#14141f',ct:'#ffffff',
    normal:['#5b6ee1','#5b6ee1'],si:['#37946e','#37946e'],no:['#ac3232','#ac3232'],vida:['#d95763','#d95763'],energia:['#5fcde4','#5fcde4'],xp:['#fbf236','#fbf236'],fondo:'#000000'}
};
function vestir(e,tema){
  const T=TEMAS[tema]||TEMAS.caricatura,rol=e.rol==='hueco'?[T.hueco,T.hueco]:T[e.rol]||T.normal,chico=Math.min(e.w,e.h);
  e.fuente=T.fuente;e.sombra=T.sombra;
  const radio=e.redondo?Math.round(chico/2):Math.min(T.radio,Math.round(chico/2));
  if(e.tipo==='marco'){const h=e.rol==='hueco',o=e.rol==='oscuro';
    e.c1=o?'#000000':h?T.hueco:T.marco[0];e.c2=o?'#000000':h?T.hueco:T.marco[1];e.cb=T.cb;e.borde=o?0:h?Math.max(1,T.borde-2):T.borde;e.radio=o?0:radio}
  else if(e.tipo==='boton'){e.c1=rol[0];e.c2=rol[1];e.cb=T.cb;e.borde=T.borde;e.radio=radio;e.ct=tema==='caricatura'||tema==='madera'||tema==='pixel'?'#ffffff':T.ct}
  else if(e.tipo==='barra'){e.c1=rol[0];e.c2=rol[1];e.cb=T.cb;e.borde=Math.min(T.borde,4);e.radio=T.radio?Math.round(e.h/2):0;e.fondo=T.fondo;e.ct='#ffffff';e.sombra=true}
  else if(e.tipo==='texto'){e.ct=e.rol==='xp'?T.xp[0]:T.ct}
  else if(e.tipo==='icono'){e.c1=rol[0];e.c2=rol[1]}
  else if(e.tipo==='imagen'){e.radio=radio}
  return e}

/* ---------- las piezas ---------- */
const NOMBRE={marco:t('Marco','Frame','Quadro'),boton:t('Botón','Button','Botão'),texto:t('Texto','Text','Texto'),barra:t('Barra','Bar','Barra'),icono:t('Icono','Icon','Ícone'),imagen:t('Imagen','Image','Imagem')};
const BASE={marco:{w:420,h:300},boton:{w:260,h:84,texto:t('Botón','Button','Botão'),tam:34},texto:{w:320,h:60,texto:t('Texto','Text','Texto'),tam:36},
  barra:{w:360,h:40,valor:70,tam:22,texto:'',rol:'vida'},icono:{w:90,h:90,icono:'moneda',rol:'xp'},imagen:{w:200,h:200,src:'',rbx:''}};
let doc=nuevo(),sel=null,hist=[],redo=[],prueba=null,vista={k:1,ox:0,oy:0},guias=[],fondoJuego=true;
function nuevo(){return{app:'gr-interfaz',v:1,w:1280,h:720,tema:'caricatura',els:[]}}
function crear(tipo,props){
  const e=Object.assign({id:nid(),tipo,nombre:'',x:0,y:0,op:1,vis:true,accion:'nada',destino:'',alinear:'centro',peso:'negrita',rol:'normal'},BASE[tipo],props);
  if(!e.nombre)e.nombre=NOMBRE[tipo]+' '+(doc.els.filter(q=>q.tipo===tipo).length+1);
  return vestir(e,doc.tema)}
const porId=id=>doc.els.find(e=>e.id===id);
const elegido=()=>porId(sel);
const padres=()=>GRIULua.arbol(doc.els);
function hijas(id){const p=padres(),out=[];const baja=i=>{for(const e of doc.els)if(p.get(e.id)===i){out.push(e);baja(e.id)}};baja(id);return out}
/* visible de verdad: ella y todos sus marcos */
function seVe(e,p,mapa){for(let q=e;q;q=porId(p.get(q.id))){if(!(mapa?mapa.get(q.id):q.vis!==false))return false}return true}

/* ---------- deshacer ---------- */
const foto=()=>JSON.stringify({w:doc.w,h:doc.h,tema:doc.tema,els:doc.els});
function marca(){const s=foto();if(hist[hist.length-1]!==s){hist.push(s);if(hist.length>60)hist.shift();redo.length=0;botonesHist()}}
function volver(de,a){if(!de.length)return;const s=de.pop();a.push(foto());Object.assign(doc,JSON.parse(s));if(!elegido())sel=null;todo()}
const deshacer=()=>volver(hist,redo),rehacer=()=>volver(redo,hist);
function botonesHist(){const u=$('bUndo'),r=$('bRedo');if(u)u.disabled=!hist.length;if(r)r.disabled=!redo.length}

/* ---------- dibujo ---------- */
function medir(){
  const a=area.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);
  const w=Math.max(10,area.clientWidth),h=Math.max(10,area.clientHeight);
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  const k=Math.max(.05,Math.min((w-36)/doc.w,(h-36)/doc.h));vista={k,ox:(w-doc.w*k)/2,oy:(h-doc.h*k)/2,d,w,h,z:a.width/w||1}}
function paisaje(x,W,H){
  let c=x.createLinearGradient(0,0,0,H*.62);c.addColorStop(0,'#6db7f2');c.addColorStop(1,'#cfeaff');x.fillStyle=c;x.fillRect(0,0,W,H*.62);
  c=x.createLinearGradient(0,H*.62,0,H);c.addColorStop(0,'#69b34c');c.addColorStop(1,'#3f7a31');x.fillStyle=c;x.fillRect(0,H*.62,W,H*.38);
  x.fillStyle='rgba(255,255,255,.75)';for(const[a,b,r]of[[.16,.17,.05],[.2,.15,.065],[.25,.18,.045],[.72,.27,.04],[.76,.25,.055],[.8,.28,.035]]){x.beginPath();x.arc(a*W,b*H,r*Math.min(W,H),0,7);x.fill()}
  for(const[a,alto,ancho]of[[.1,.24,.07],[.87,.3,.09],[.68,.16,.05]]){x.fillStyle='#8a8f9a';x.fillRect(a*W,H*(.62-alto),ancho*W,H*alto);x.fillStyle='#a5abb6';x.fillRect(a*W,H*(.62-alto),ancho*W,H*.025)}}
function cuadros(x,W,H){x.fillStyle='#211e29';x.fillRect(0,0,W,H);x.fillStyle='#2a2634';for(let i=0;i*40<W;i++)for(let j=0;j*40<H;j++)if((i+j)%2)x.fillRect(i*40,j*40,Math.min(40,W-i*40),Math.min(40,H-j*40))}
const estadoDe=(e,extra)=>Object.assign({avisar:dibuja},extra);
function piezas(x,lista,p,extra){
  for(const e of lista){
    const mapa=prueba&&prueba.vis;
    if(!seVe(e,p,mapa)){if(prueba||extra&&extra.sinVacios)continue;x.save();x.globalAlpha=.22;GRIU.pieza(x,e,estadoDe(e,extra));x.restore();continue}
    if(prueba){
      /* el botón crece o se hunde junto con lo que tiene dentro */
      let escala=1,ancla=e;for(let q=e;q;q=porId(p.get(q.id)))if(q.tipo==='boton'){const s=prueba.escala.get(q.id)||1;if(s!==1){escala=s;ancla=q}}
      x.save();if(escala!==1){const cx=ancla.x+ancla.w/2,cy=ancla.y+ancla.h/2;x.translate(cx,cy);x.scale(escala,escala);x.translate(-cx,-cy)}
      GRIU.pieza(x,e,estadoDe(e,{valor:e.tipo==='barra'?e.valor*prueba.llenado:null}));x.restore()}
    else GRIU.pieza(x,e,estadoDe(e,extra))}}
function dibuja(){
  medir();const{k,ox,oy,d}=vista;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(d*k,0,0,d*k,d*ox,d*oy);
  g.save();g.beginPath();g.rect(0,0,doc.w,doc.h);g.clip();(fondoJuego||prueba?paisaje:cuadros)(g,doc.w,doc.h);g.restore();
  g.save();g.beginPath();g.rect(0,0,doc.w,doc.h);g.clip();piezas(g,doc.els,padres());g.restore();
  g.strokeStyle='#b9a6f2';g.lineWidth=1/k;g.strokeRect(0,0,doc.w,doc.h);
  if(prueba)return;
  g.strokeStyle='#ff4fa0';g.lineWidth=1.5/k;for(const[eje,v]of guias){g.beginPath();if(eje==='x'){g.moveTo(v,0);g.lineTo(v,doc.h)}else{g.moveTo(0,v);g.lineTo(doc.w,v)}g.stroke()}
  const e=elegido();if(!e)return;
  g.strokeStyle='#fff';g.lineWidth=3/k;g.strokeRect(e.x,e.y,e.w,e.h);g.strokeStyle='#7c5cff';g.lineWidth=1.5/k;g.strokeRect(e.x,e.y,e.w,e.h);
  for(const[,hx,hy]of asas(e)){g.fillStyle='#fff';g.strokeStyle='#7c5cff';g.beginPath();g.rect(hx-5/k,hy-5/k,10/k,10/k);g.fill();g.stroke()}}
const asas=e=>[['no',e.x,e.y],['n',e.x+e.w/2,e.y],['ne',e.x+e.w,e.y],['e',e.x+e.w,e.y+e.h/2],['se',e.x+e.w,e.y+e.h],['s',e.x+e.w/2,e.y+e.h],['so',e.x,e.y+e.h],['o',e.x,e.y+e.h/2]];

/* ---------- mouse ---------- */
function punto(ev){const r=cv.getBoundingClientRect(),{k,ox,oy}=vista,z=r.width/cv.clientWidth||1;return{x:((ev.clientX-r.left)/z-ox)/k,y:((ev.clientY-r.top)/z-oy)/k}}
function bajoElMouse(m){
  const p=padres(),mapa=prueba&&prueba.vis;
  for(let i=doc.els.length-1;i>=0;i--){const e=doc.els[i];if(m.x<e.x||m.y<e.y||m.x>e.x+e.w||m.y>e.y+e.h||!seVe(e,p,mapa))continue;return e}
  return null}
/* imán: pega bordes y centros contra la pantalla y las demás piezas */
function iman(valores,eje,fuera){
  const lim=7/vista.k,L=eje==='x'?doc.w:doc.h,metas=[0,L/2,L];
  for(const e of doc.els)if(!fuera.has(e.id)&&e.vis!==false){const a=eje==='x'?e.x:e.y,s=eje==='x'?e.w:e.h;metas.push(a,a+s/2,a+s)}
  let mejor=null;for(const v of valores)for(const m of metas){const d=m-v;if(Math.abs(d)<=lim&&(!mejor||Math.abs(d)<Math.abs(mejor.d)))mejor={d,m}}
  return mejor}
let mano=null;
cv.addEventListener('pointerdown',ev=>{
  if(ev.button!==0)return;const m=punto(ev);
  if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
  if(prueba){const e=bajoElMouse(m),b=e&&botonDe(e);if(b){prueba.abajo=b.id;anima()}try{cv.setPointerCapture(ev.pointerId)}catch(_){}return}
  let e=elegido(),asa=null;
  if(e)for(const[n,hx,hy]of asas(e))if(Math.abs(m.x-hx)<=9/vista.k&&Math.abs(m.y-hy)<=9/vista.k){asa=n;break}
  if(!asa){const q=bajoElMouse(m);const antes=sel;sel=q?q.id:null;e=q;if(antes!==sel)panel()}
  if(e){const juntas=asa?[]:hijas(e.id);mano={asa,id:e.id,m,antes:copia(e),otras:juntas.map(q=>({id:q.id,x:q.x,y:q.y})),movido:false,previa:foto()};try{cv.setPointerCapture(ev.pointerId)}catch(_){}}
  dibuja()});
cv.addEventListener('pointermove',ev=>{
  const m=punto(ev);
  if(prueba){const e=bajoElMouse(m),b=e&&botonDe(e);const id=b?b.id:null;if(id!==prueba.encima){prueba.encima=id;anima()}cv.style.cursor=id?'pointer':'default';return}
  if(!mano){const e=elegido();let c='default';if(e)for(const[n,hx,hy]of asas(e))if(Math.abs(m.x-hx)<=9/vista.k&&Math.abs(m.y-hy)<=9/vista.k)c={n:'ns',s:'ns',e:'ew',o:'ew',ne:'nesw',so:'nesw',no:'nwse',se:'nwse'}[n]+'-resize';if(c==='default'&&bajoElMouse(m))c='move';cv.style.cursor=c;return}
  const e=porId(mano.id);if(!e)return;const a=mano.antes;let dx=m.x-mano.m.x,dy=m.y-mano.m.y;
  if(!mano.movido&&Math.hypot(dx,dy)*vista.k<3)return;
  if(!mano.movido){mano.movido=true;if(hist[hist.length-1]!==mano.previa){hist.push(mano.previa);redo.length=0;botonesHist()}}
  guias=[];const fuera=new Set([e.id,...mano.otras.map(q=>q.id)]);
  if(!mano.asa){
    if(!ev.altKey){const ix=iman([a.x+dx,a.x+a.w/2+dx,a.x+a.w+dx],'x',fuera),iy=iman([a.y+dy,a.y+a.h/2+dy,a.y+a.h+dy],'y',fuera);if(ix){dx+=ix.d;guias.push(['x',ix.m])}if(iy){dy+=iy.d;guias.push(['y',iy.m])}}
    e.x=Math.round(a.x+dx);e.y=Math.round(a.y+dy);for(const o of mano.otras){const q=porId(o.id);q.x=o.x+(e.x-a.x);q.y=o.y+(e.y-a.y)}}
  else{
    let x1=a.x,y1=a.y,x2=a.x+a.w,y2=a.y+a.h;const s=mano.asa,pega=(v,eje)=>{if(ev.altKey)return v;const i=iman([v],eje,fuera);if(i){guias.push([eje,i.m]);return i.m}return v};
    if(s.includes('o'))x1=Math.min(x2-8,pega(a.x+dx,'x'));if(s.includes('e'))x2=Math.max(x1+8,pega(a.x+a.w+dx,'x'));
    if(s[0]==='n')y1=Math.min(y2-8,pega(a.y+dy,'y'));if(s[0]==='s')y2=Math.max(y1+8,pega(a.y+a.h+dy,'y'));
    /* Mayús: mantiene la forma */
    if(ev.shiftKey&&s.length===2){const h=(x2-x1)*a.h/a.w;if(s[0]==='n')y1=y2-h;else y2=y1+h}
    e.x=Math.round(x1);e.y=Math.round(y1);e.w=Math.round(x2-x1);e.h=Math.round(y2-y1)}
  numeros();dibuja()});
function suelta(ev){
  if(prueba){const id=prueba.abajo;prueba.abajo=null;if(id&&ev.type==='pointerup'){const q=bajoElMouse(punto(ev)),b=q&&botonDe(q);if(b&&b.id===id)pulsa(b)}anima();return}
  if(!mano)return;const movido=mano.movido;mano=null;guias=[];if(movido)panel();dibuja()}
cv.addEventListener('pointerup',suelta);cv.addEventListener('pointercancel',suelta);
cv.addEventListener('dblclick',()=>{if(prueba)return;const i=R.querySelector('textarea');if(i){i.focus();i.select()}});

/* ---------- modo Probar ---------- */
function botonDe(e){const p=padres();for(let q=e;q;q=porId(p.get(q.id)))if(q.tipo==='boton')return q;return null}
function probar(){
  if(prueba){prueba=null;document.body.classList.remove('probando')}
  else{sel=null;guias=[];prueba={vis:new Map(doc.els.map(e=>[e.id,e.vis!==false])),escala:new Map(),encima:null,abajo:null,llenado:0,t0:performance.now()};document.body.classList.add('probando')}
  $('bProbar').textContent=prueba?'■ '+t('Salir','Stop','Sair'):'▶ '+t('Probar','Test','Testar');$('bProbar').classList.toggle('on',!!prueba);
  panel();dibuja();if(prueba)anima()}
function pulsa(b){
  if(b.accion==='nada'||!porId(b.destino))return;const ahora=prueba.vis.get(b.destino),v=b.accion==='abrir'?true:b.accion==='cerrar'?false:!ahora;
  if(v&&!ahora){prueba.t0=performance.now();prueba.llenado=0}prueba.vis.set(b.destino,v)}
let andando=false;
function anima(){
  if(andando)return;andando=true;
  const paso=ahora=>{if(!prueba){andando=false;return}
    let sigue=false;const k=Math.min(1,Math.max(0,(ahora-prueba.t0)/650));prueba.llenado=1-Math.pow(1-k,3);if(k<1)sigue=true;
    for(const e of doc.els)if(e.tipo==='boton'){const meta=prueba.abajo===e.id?.94:prueba.encima===e.id?1.06:1,s=prueba.escala.get(e.id)||1,n=s+(meta-s)*.35;prueba.escala.set(e.id,Math.abs(n-meta)<.002?meta:n);if(Math.abs(n-meta)>=.002)sigue=true}
    dibuja();if(sigue)requestAnimationFrame(paso);else andando=false};
  requestAnimationFrame(paso)}

/* ---------- agregar, copiar, borrar ---------- */
function agregar(tipo,props){
  if(prueba)probar();marca();
  const e=crear(tipo,props);
  if(!props||props.x==null){const p=elegido(),m=p&&p.tipo==='marco'?p:null,cx=m?m.x+m.w/2:doc.w/2,cy=m?m.y+m.h/2:doc.h/2;
    if(m){e.w=Math.min(e.w,Math.round(m.w*.85));e.h=Math.min(e.h,Math.round(m.h*.85));vestir(e,doc.tema)}
    e.x=Math.round(cx-e.w/2);e.y=Math.round(cy-e.h/2);
    while(doc.els.some(q=>q.x===e.x&&q.y===e.y)){e.x+=24;e.y+=24}}
  doc.els.push(e);sel=e.id;todo();return e}
function duplicar(){
  const e=elegido();if(!e||prueba)return;marca();
  const grupo=[e,...hijas(e.id)],ids=new Map(grupo.map(q=>[q.id,nid()]));
  const nuevas=doc.els.filter(q=>ids.has(q.id)).map(q=>{const c=copia(q);c.id=ids.get(q.id);c.x+=24;c.y+=24;if(ids.has(c.destino))c.destino=ids.get(c.destino);return c});
  doc.els.push(...nuevas);sel=ids.get(e.id);todo()}
function borrar(){
  const e=elegido();if(!e||prueba)return;marca();
  const fuera=new Set([e.id,...hijas(e.id).map(q=>q.id)]);doc.els=doc.els.filter(q=>!fuera.has(q.id));
  for(const q of doc.els)if(fuera.has(q.destino)){q.destino='';q.accion='nada'}
  sel=null;todo()}
/* mueve la pieza (con lo de dentro) por encima o por debajo de la siguiente hermana */
function orden(e,dir){
  const p=padres(),hermanas=doc.els.filter(q=>p.get(q.id)===p.get(e.id)),i=hermanas.indexOf(e),o=hermanas[i+dir];if(!o)return;marca();
  const grupo=new Set([e.id,...hijas(e.id).map(q=>q.id)]),mio=doc.els.filter(q=>grupo.has(q.id)),resto=doc.els.filter(q=>!grupo.has(q.id));
  const suyo=new Set([o.id,...hijas(o.id).map(q=>q.id)]);let en=resto.indexOf(o);
  if(dir>0)resto.forEach((q,n)=>{if(suyo.has(q.id))en=n+1});
  resto.splice(en,0,...mio);doc.els=resto;todo()}

/* ---------- panel derecho ---------- */
function campo(nombre,control){const d=el('div','','campo');d.append(el('label',nombre),control);R.appendChild(d);return control}
function titulo(s){R.appendChild(el('h4',s))}
function entrada(tipo,valor,alCambiar,extra){
  const i=el('input');i.type=tipo;Object.assign(i,extra||{});i.value=valor;let abierto=false;
  i.addEventListener('input',()=>{const e=elegido();if(!e)return;if(!abierto){marca();abierto=true}alCambiar(e,tipo==='number'||tipo==='range'?+i.value:i.value);dibuja()});
  i.addEventListener('change',()=>{abierto=false;capas()});return i}
function lista(valor,opciones,alCambiar){
  const s=el('select');for(const[v,n]of opciones){const o=el('option',n);o.value=v;s.appendChild(o)}s.value=valor;
  s.onchange=()=>{const e=elegido();if(!e)return;marca();alCambiar(e,s.value);todo()};return s}
function casilla(nombre,valor,alCambiar){
  const l=el('label','','ck'),i=el('input');i.type='checkbox';i.checked=valor;l.append(i,el('span',nombre));
  i.onchange=()=>{const e=elegido();if(!e)return;marca();alCambiar(e,i.checked);todo()};R.appendChild(l)}
function boton(txt,fn,cls){const b=el('button',txt,cls);b.type='button';b.onclick=fn;return b}
const NUM={};
function numeros(){const e=elegido();if(e)for(const k of['x','y','w','h'])if(NUM[k]&&document.activeElement!==NUM[k])NUM[k].value=e[k]}
let cajaCapas=null;
function capas(){
  if(!cajaCapas)return;cajaCapas.textContent='';const p=padres();
  const pinta=(padre,nivel)=>{for(const e of doc.els.filter(q=>p.get(q.id)===padre).reverse()){
    const f=el('div','','capa');f.style.paddingLeft=nivel*12+'px';
    const ojo=boton(e.vis!==false?'👁':'–',()=>{marca();e.vis=e.vis===false;todo()},'o');ojo.title=t('Visible al empezar','Visible at start','Visível no começo');
    const n=boton(e.nombre,()=>{sel=e.id;if(prueba)probar();todo()},'n'+(e.id===sel?' on':''));
    const s=boton('↑',()=>orden(e,1),'o'),b=boton('↓',()=>orden(e,-1),'o');s.title=t('Traer al frente','Bring forward','Trazer para frente');b.title=t('Mandar atrás','Send back','Enviar para trás');
    f.append(ojo,n,s,b);cajaCapas.appendChild(f);pinta(e.id,nivel+1)}};
  pinta(undefined,0)}
function panel(){
  R.textContent='';for(const k in NUM)delete NUM[k];cajaCapas=null;
  const e=elegido();
  if(e){
    titulo(NOMBRE[e.tipo]);
    campo(t('Nombre','Name','Nome'),entrada('text',e.nombre,(e,v)=>e.nombre=v.slice(0,30)));
    const xy=el('div','','row'),wh=el('div','','row');
    for(const[k,caja]of[['x',xy],['y',xy],['w',wh],['h',wh]]){NUM[k]=entrada('number',e[k],(e,v)=>{if(k==='w'||k==='h')e[k]=Math.max(4,Math.round(v)||4);else{const d=Math.round(v)-e[k];for(const q of[e,...hijas(e.id)])q[k]+=d}});NUM[k].title=k.toUpperCase();caja.appendChild(NUM[k])}
    campo('X · Y',xy);campo(t('Ancho · Alto','Width · Height','Largura · Altura'),wh);
    const centrar=el('div','','row');
    centrar.append(boton(t('↔ Centrar','↔ Center','↔ Centralizar'),()=>{marca();const d=Math.round((doc.w-e.w)/2)-e.x;for(const q of[e,...hijas(e.id)])q.x+=d;todo()}),
      boton(t('↕ Centrar','↕ Center','↕ Centralizar'),()=>{marca();const d=Math.round((doc.h-e.h)/2)-e.y;for(const q of[e,...hijas(e.id)])q.y+=d;todo()}));
    R.appendChild(centrar);
    const conTexto=e.tipo==='boton'||e.tipo==='texto'||e.tipo==='barra';
    if(conTexto){
      titulo(t('Texto','Text','Texto'));
      const a=el('textarea');a.rows=2;a.value=e.texto||'';let ab=false;a.addEventListener('input',()=>{const q=elegido();if(!q)return;if(!ab){marca();ab=true}q.texto=a.value;dibuja()});a.addEventListener('change',()=>{ab=false});R.appendChild(a);
      campo(t('Tamaño','Size','Tamanho'),entrada('range',e.tam||28,(e,v)=>e.tam=v,{min:10,max:100}));
      campo(t('Letra','Font','Fonte'),lista(e.fuente,GRIU.FUENTES.map(f=>[f,f]),(e,v)=>e.fuente=v));
      campo(t('Color','Color','Cor'),entrada('color',e.ct||'#ffffff',(e,v)=>e.ct=v));
      campo(t('Alinear','Align','Alinhar'),lista(e.alinear,[['izq',t('Izquierda','Left','Esquerda')],['centro',t('Centro','Center','Centro')],['der',t('Derecha','Right','Direita')]],(e,v)=>e.alinear=v));
      casilla(t('Sombra en el texto','Text shadow','Sombra no texto'),!!e.sombra,(e,v)=>e.sombra=v)}
    if(e.tipo==='barra'){titulo(t('Barra','Bar','Barra'));
      campo(t('Lleno %','Fill %','Cheio %'),entrada('range',e.valor,(e,v)=>e.valor=v,{min:0,max:100}));
      campo(t('Fondo','Back','Fundo'),entrada('color',e.fondo||'#14121a',(e,v)=>e.fondo=v))}
    if(e.tipo==='icono'){titulo(t('Icono','Icon','Ícone'));
      const q=el('div','','iconos');for(const n of GRIU.ICONOS){const b=boton('',()=>{marca();e.icono=n;todo()},e.icono===n?'on':'');b.title=n;const c=el('canvas');c.width=c.height=40;c.style.width='100%';GRIU.icono(c.getContext('2d'),n,3,3,34,34,e.icono===n?'#111':'#ece9f4');b.appendChild(c);q.appendChild(b)}R.appendChild(q);
      casilla(t('Sombra','Shadow','Sombra'),!!e.sombra,(e,v)=>e.sombra=v)}
    if(e.tipo==='imagen'){titulo(t('Imagen','Image','Imagem'));
      R.appendChild(boton(t('Elegir imagen…','Choose image…','Escolher imagem…'),()=>$('fImg').click()));
      campo(t('ID Roblox','Roblox ID','ID Roblox'),entrada('text',e.rbx||'',(e,v)=>e.rbx=v.replace(/\D/g,''),{inputMode:'numeric',placeholder:'rbxassetid'}))}
    if(e.tipo!=='texto'){titulo(t('Aspecto','Look','Aparência'));
      if(e.tipo!=='imagen'){const c=el('div','','row');c.append(entrada('color',e.c1,(e,v)=>e.c1=v),entrada('color',e.c2||e.c1,(e,v)=>e.c2=v));campo(e.tipo==='icono'?t('Color','Color','Cor'):t('Arriba · Abajo','Top · Bottom','Cima · Baixo'),c)}
      if(e.tipo!=='icono'){campo(t('Esquinas','Corners','Cantos'),entrada('range',e.radio||0,(e,v)=>e.radio=v,{min:0,max:Math.max(1,Math.round(Math.min(e.w,e.h)/2))}));
        if(e.tipo!=='imagen'){campo(t('Borde','Border','Borda'),entrada('range',e.borde||0,(e,v)=>e.borde=v,{min:0,max:14}));
          campo(t('Color borde','Border color','Cor da borda'),entrada('color',e.cb||'#000000',(e,v)=>e.cb=v))}}}
    campo(t('Opacidad','Opacity','Opacidade'),entrada('range',Math.round((e.op==null?1:e.op)*100),(e,v)=>e.op=v/100,{min:5,max:100}));
    if(e.tipo==='boton'){titulo(t('Al tocarlo','On click','Ao clicar'));
      campo(t('Hace','Does','Faz'),lista(e.accion,[['nada',t('Nada (lo programo yo)','Nothing (I code it)','Nada (eu programo)')],['abrir',t('Abrir','Open','Abrir')],['cerrar',t('Cerrar','Close','Fechar')],['alternar',t('Abrir / cerrar','Toggle','Abrir / fechar')]],(e,v)=>{e.accion=v;if(v!=='nada'&&!porId(e.destino)){const p=padres(),m=porId(p.get(e.id))||doc.els.find(q=>q.tipo==='marco');e.destino=m?m.id:''}}));
      if(e.accion!=='nada')campo(t('Qué pieza','Which piece','Qual peça'),lista(e.destino,[['','—'],...doc.els.filter(q=>q.id!==e.id).map(q=>[q.id,q.nombre])],(e,v)=>e.destino=v))}
    const acc=el('div','','row');acc.append(boton(t('⧉ Duplicar','⧉ Duplicate','⧉ Duplicar'),duplicar),boton(t('🗑 Borrar','🗑 Delete','🗑 Apagar'),borrar));R.appendChild(acc)}
  titulo(t('Capas','Layers','Camadas'));cajaCapas=el('div');cajaCapas.id='capas';R.appendChild(cajaCapas);capas()}
function todo(){botonesHist();if($('sPant'))$('sPant').value=doc.w+'x'+doc.h;$('sTema').value=doc.tema;panel();dibuja()}

/* ---------- plantillas ---------- */
/* los textos de las plantillas salen en tu idioma (van pintados en el lienzo, así que se cambian aquí) */
const PALABRAS=[['¡Hola! ¿Me ayudas a encontrar mi gema perdida?','Hi! Can you help me find my lost gem?','Olá! Você me ajuda a achar minha joia perdida?'],
  ['Título pausa','Pause title','Título da pausa'],['Ventana pausa','Pause window','Janela da pausa'],['Pausa icono','Pause icon','Ícone de pausa'],['Lo que dice','What they say','O que diz'],['Quién habla','Speaker','Quem fala'],
  ['Abrir ajustes','Open settings','Abrir ajustes'],['Abrir tienda','Open shop','Abrir loja'],['Abrir mochila','Open backpack','Abrir mochila'],['MI JUEGO','MY GAME','MEU JOGO'],['INVENTARIO','INVENTORY','INVENTÁRIO'],['SIGUIENTE','NEXT','PRÓXIMO'],['CONTINUAR','RESUME','CONTINUAR'],['OPCIONES','OPTIONS','OPÇÕES'],
  ['AJUSTES','SETTINGS','AJUSTES'],['TIENDA','SHOP','LOJA'],['PAUSA','PAUSE','PAUSA'],['JUGAR','PLAY','JOGAR'],['SALIR','QUIT','SAIR'],['Experiencia','Experience','Experiência'],['Inventario','Inventory','Inventário'],['Personaje','Character','Personagem'],['Siguiente','Next','Próximo'],['Continuar','Resume','Continuar'],['Opciones','Options','Opções'],
  ['Cantidad','Amount','Quantidade'],['Monedas','Coins','Moedas'],['Moneda','Coin','Moeda'],['Corazón','Heart','Coração'],['Energía','Energy','Energia'],['Espacio','Slot','Espaço'],['Casilla','Cell','Casa'],['Mochila','Backpack','Mochila'],['Carrito','Cart','Carrinho'],['Comprar','Buy','Comprar'],['Aldeano','Villager','Aldeão'],['Ajustes','Settings','Ajustes'],['Sonidos','Sounds','Sons'],['Música','Music','Música'],
  ['Espada','Sword','Espada'],['Escudo','Shield','Escudo'],['Oscuro','Dim','Escuro'],['Diálogo','Dialog','Diálogo'],['Retrato','Portrait','Retrato'],['Objeto','Item','Item'],['Título','Title','Título'],['Cerrar','Close','Fechar'],['Tienda','Shop','Loja'],['Cosa','Thing','Coisa'],['Gema','Gem','Joia'],['Vida','Health','Vida'],['Carta','Card','Carta'],['Jugar','Play','Jogar'],['Salir','Quit','Sair'],['Pausa','Pause','Pausa'],['Rayo','Bolt','Raio'],['icono','icon','ícone'],['nombre','name','nome'],['texto','text','texto']];
function traduce(s){const i=lg==='pt'?2:1;for(const p of PALABRAS)s=s.split(p[0]).join(p[i]);return s}
function plantilla(cual,d){
  const W=d.w,H=d.h,u=Math.min(1,W/1000,H/640),S=v=>Math.round(v*u),L=[];
  const pon=(tipo,nombre,x,y,w,h,extra)=>{const e=Object.assign({id:nid(),tipo,nombre,op:1,vis:true,accion:'nada',destino:'',alinear:'centro',peso:'negrita',rol:'normal'},BASE[tipo],{x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h)},extra);
    if(e.tam)e.tam=Math.max(10,S(e.tam));vestir(e,d.tema);if(extra&&extra.op!=null)e.op=extra.op;L.push(e);return e};
  const abre=(b,m,como)=>{b.accion=como;b.destino=m.id};
  /* ventana centrada con título y botón de cerrar */
  const ventana=(nombre,tit,w,h,oculta)=>{const x=(W-w)/2,y=(H-h)/2,m=pon('marco',nombre,x,y,w,h,{vis:!oculta});
    pon('texto',tit,x+S(20),y+S(14),w-S(40),S(60),{texto:tit,tam:40});
    const c=pon('boton','Cerrar '+nombre,x+w-S(70),y+S(14),S(56),S(56),{texto:'',rol:'no'});pon('icono','X '+nombre,c.x+S(13),c.y+S(13),S(30),S(30),{icono:'x',rol:'normal'});
    const equis=L[L.length-1];equis.c1=equis.c2='#ffffff';abre(c,m,'cerrar');return m};
  if(cual==='menu'){
    pon('texto','Título',(W-S(800))/2,H*.1,S(800),S(130),{texto:'MI JUEGO',tam:100,rol:'xp'});
    const bw=S(340),bh=S(92),x=(W-bw)/2,y=H*.1+S(180);
    pon('boton','Jugar',x,y,bw,bh,{texto:'JUGAR',tam:44,rol:'si'});
    const aj=pon('boton','Abrir ajustes',x,y+bh+S(26),bw,bh,{texto:'AJUSTES',tam:36});
    pon('boton','Salir',x,y+(bh+S(26))*2,bw,bh,{texto:'SALIR',tam:36,rol:'no'});
    const m=ventana('Ajustes','AJUSTES',S(560),S(360),true),mx=m.x,my=m.y;
    for(const[i,[n,v,rol]]of[['Música',70,'energia'],['Sonidos',90,'xp']].entries()){
      pon('texto',n+' texto',mx+S(30),my+S(110+i*90),S(170),S(44),{texto:n,tam:28,alinear:'izq'});pon('barra',n,mx+S(210),my+S(114+i*90),S(320),S(36),{valor:v,rol})}
    abre(aj,m,'abrir')}
  else if(cual==='hud'){
    pon('icono','Corazón',S(24),S(24),S(62),S(62),{icono:'corazon',rol:'vida'});pon('barra','Vida',S(100),S(36),S(330),S(40),{valor:75,rol:'vida',texto:'75 / 100',tam:22});
    pon('icono','Rayo',S(30),S(98),S(52),S(52),{icono:'rayo',rol:'energia'});pon('barra','Energía',S(100),S(108),S(260),S(32),{valor:55,rol:'energia'});
    const m=pon('marco','Monedas',W-S(270),S(24),S(246),S(72),{redondo:true});pon('icono','Moneda',m.x+S(12),m.y+S(11),S(50),S(50),{icono:'moneda',rol:'xp'});pon('texto','Cantidad',m.x+S(70),m.y+S(12),S(160),S(48),{texto:'1250',tam:36});
    const c=S(86),sep=S(12),total=c*5+sep*4,y=H-c-S(54),x=(W-total)/2;
    for(let i=0;i<5;i++){pon('boton','Espacio '+(i+1),x+i*(c+sep),y,c,c,{texto:'',rol:'hueco'});if(i<3)pon('icono','Objeto '+(i+1),x+i*(c+sep)+S(16),y+S(16),c-S(32),c-S(32),{icono:['rayo','escudo','gema'][i],rol:['xp','energia','si'][i]})}
    pon('barra','Experiencia',x,H-S(40),total,S(22),{valor:40,rol:'xp'})}
  else if(cual==='tienda'){
    const ab=pon('boton','Abrir tienda',S(24),H/2-S(50),S(100),S(100),{texto:'',rol:'si'});pon('icono','Carrito',ab.x+S(20),ab.y+S(20),S(60),S(60),{icono:'carrito'});L[L.length-1].c1=L[L.length-1].c2='#ffffff';
    const m=ventana('Tienda','TIENDA',S(760),S(460),false);
    for(const[i,[n,ic,precio,rol]]of[['Espada','rayo','100','xp'],['Escudo','escudo','250','energia'],['Gema','gema','500','si']].entries()){
      const x=m.x+S(34+i*240),y=m.y+S(100),c=pon('marco','Carta '+n,x,y,S(212),S(326),{rol:'hueco'});
      pon('icono',n+' icono',x+S(46),y+S(30),S(120),S(120),{icono:ic,rol});pon('texto',n+' nombre',x+S(10),y+S(170),S(192),S(44),{texto:n,tam:30});
      pon('boton','Comprar '+n,c.x+S(18),y+S(238),S(176),S(66),{texto:precio,tam:32,rol:'si'})}
    abre(ab,m,'alternar')}
  else if(cual==='pausa'){
    const ab=pon('boton','Pausa',W-S(104),S(24),S(80),S(80),{texto:''});pon('icono','Pausa icono',ab.x+S(20),ab.y+S(20),S(40),S(40),{icono:'pausa'});L[L.length-1].c1=L[L.length-1].c2='#ffffff';
    const velo=pon('marco','Oscuro',0,0,W,H,{rol:'oscuro',op:.55,vis:false});
    const m=pon('marco','Ventana pausa',(W-S(440))/2,(H-S(440))/2,S(440),S(440),{vis:false});
    pon('texto','Título pausa',m.x+S(20),m.y+S(20),S(400),S(70),{texto:'PAUSA',tam:52});
    const b=[['Continuar','si'],['Opciones','normal'],['Salir','no']].map(([n,rol],i)=>pon('boton',n,m.x+S(60),m.y+S(112+i*104),S(320),S(82),{texto:n.toUpperCase(),tam:34,rol}));
    /* el velo queda dentro de nada y la ventana dentro del velo: así se abren juntos */
    m.vis=true;for(const e of L)if(e!==velo&&e!==ab&&e.nombre!=='Pausa icono')e.vis=true;velo.vis=false;
    abre(ab,velo,'abrir');abre(b[0],velo,'cerrar')}
  else if(cual==='dialogo'){
    const w=Math.min(W-S(60),S(900)),h=S(220),x=(W-w)/2,y=H-h-S(30),m=pon('marco','Diálogo',x,y,w,h);
    const c=pon('marco','Retrato',x+S(24),y+S(34),S(150),S(150),{rol:'hueco',redondo:true});pon('icono','Personaje',c.x+S(30),c.y+S(28),S(90),S(90),{icono:'usuario',rol:'energia'});
    pon('texto','Quién habla',x+S(196),y+S(18),w-S(220),S(46),{texto:'Aldeano',tam:32,alinear:'izq',rol:'xp'});
    pon('texto','Lo que dice',x+S(196),y+S(66),w-S(220),S(80),{texto:'¡Hola! ¿Me ayudas a encontrar mi gema perdida?',tam:26,alinear:'izq',peso:'normal'});
    const s=pon('boton','Siguiente',x+w-S(190),y+h-S(76),S(166),S(56),{texto:'SIGUIENTE',tam:22,rol:'si'});abre(s,m,'cerrar')}
  else{
    const ab=pon('boton','Abrir mochila',W-S(124),H-S(124),S(100),S(100),{texto:''});pon('icono','Mochila',ab.x+S(18),ab.y+S(16),S(64),S(64),{icono:'mochila',rol:'xp'});
    const m=ventana('Inventario','INVENTARIO',S(700),S(470),false),c=S(96),sep=S(12),x0=m.x+(m.w-c*6-sep*5)/2,y0=m.y+S(104),cosas=['gema','escudo','rayo','moneda','corazon','estrella'];
    for(let j=0;j<3;j++)for(let i=0;i<6;i++){const x=x0+i*(c+sep),y=y0+j*(c+sep);pon('marco','Casilla '+(j*6+i+1),x,y,c,c,{rol:'hueco'});
      if(j===0&&i<cosas.length)pon('icono','Cosa '+(i+1),x+S(18),y+S(18),c-S(36),c-S(36),{icono:cosas[i],rol:['si','energia','xp','xp','vida','xp'][i]})}
    abre(ab,m,'alternar')}
  if(lg==='en'||lg==='pt')for(const e of L){e.nombre=traduce(e.nombre);if(e.texto)e.texto=traduce(e.texto)}
  return L}
const PLANTILLAS=[['menu',t('Menú principal','Main menu','Menu principal')],['hud','HUD'],['tienda',t('Tienda','Shop','Loja')],['pausa',t('Pausa','Pause','Pausa')],['dialogo',t('Diálogo','Dialog','Diálogo')],['inventario',t('Inventario','Inventory','Inventário')]];

/* ---------- ventanas ---------- */
function velo(tit){
  cerrarVelo();const v=el('div');v.id='vel';const c=el('div','','c'),h=el('div','','row');h.style.alignItems='center';
  const n=el('h3',tit),x=boton('✕',cerrarVelo);x.style.flex='none';h.append(n,x);c.appendChild(h);v.appendChild(c);
  v.addEventListener('pointerdown',ev=>{if(ev.target===v)cerrarVelo()});document.body.appendChild(v);return c}
function cerrarVelo(){const v=$('vel');if(v)v.remove()}
function miniatura(L,w,h){const c=el('canvas');c.width=480;c.height=Math.round(480*h/w);const x=c.getContext('2d');x.scale(480/w,480/w);paisaje(x,w,h);const p=GRIULua.arbol(L),m=new Map(L.map(e=>[e.id,e]));
  for(const e of L){let v=true;for(let q=e;q;q=m.get(p.get(q.id)))if(q.vis===false)v=false;if(v)GRIU.pieza(x,e,{})}return c}
function verPlantillas(){
  const c=velo(t('Plantillas','Templates','Modelos prontos')),q=el('div','','plant');
  for(const[id,n]of PLANTILLAS){const b=boton('',()=>{cerrarVelo();if(prueba)probar();marca();const L=plantilla(id,doc);
      const usados=new Set(doc.els.map(e=>e.nombre));for(const e of L){let m=e.nombre,i=2;while(usados.has(m))m=e.nombre+' '+i++;usados.add(m);e.nombre=m}
      doc.els.push(...L);sel=null;todo()});
    b.append(miniatura(plantilla(id,doc),doc.w,doc.h),el('span',n));q.appendChild(b)}
  c.appendChild(q);
  if(doc.els.length){const v=boton(t('Vaciar la pantalla','Clear screen','Limpar a tela'),()=>{cerrarVelo();marca();doc.els=[];sel=null;todo()});c.appendChild(v)}}

/* ---------- exportar ---------- */
function bajar(blob,nombre){const a=el('a');a.href=URL.createObjectURL(blob);a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function pantalla(){const c=el('canvas');c.width=doc.w;c.height=doc.h;const x=c.getContext('2d'),p=padres();
  for(const e of doc.els)if(seVe(e,p))GRIU.pieza(x,e,{sinVacios:true});return c}
const aBlob=c=>new Promise(r=>c.toBlob(r,'image/png'));
function verScript(){
  const codigo=GRIULua.generar(doc),c=velo(t('Script para Roblox Studio','Roblox Studio script','Script para o Roblox Studio'));
  c.appendChild(el('div','StarterPlayer → StarterPlayerScripts → LocalScript','nota'));
  const a=el('textarea');a.readOnly=true;a.value=codigo;a.spellcheck=false;c.appendChild(a);
  const f=el('div','','row'),b=boton(t('📋 Copiar','📋 Copy','📋 Copiar'),async()=>{try{await navigator.clipboard.writeText(codigo)}catch(_){a.select();document.execCommand('copy')}b.textContent=t('✔ Copiado','✔ Copied','✔ Copiado')},'on');
  f.append(b,boton(t('Descargar .lua','Download .lua','Baixar .lua'),()=>bajar(new Blob([codigo],{type:'text/plain'}),'MiInterfaz.client.lua')));c.appendChild(f)}
async function piezasZip(){
  const p=padres(),n=GRIULua.nombres(doc.els),L=[],datos={pantalla:{ancho:doc.w,alto:doc.h},piezas:[]},usados=new Set();
  for(const e of doc.els){
    const m=Math.ceil((e.borde||0)+(e.sombra&&e.tipo!=='boton'?Math.max(4,e.h*.1):0)),c=el('canvas');c.width=Math.ceil(e.w+m*2);c.height=Math.ceil(e.h+m*2);
    const x=c.getContext('2d');x.translate(m-e.x,m-e.y);GRIU.pieza(x,e,{sinVacios:true});
    let f=(n.get(e.id).replace(/[^\p{L}\p{N} _-]/gu,'').trim()||e.tipo),i=2,base=f;while(usados.has(f.toLowerCase()))f=base+' '+i++;usados.add(f.toLowerCase());
    L.push([f+'.png',new Uint8Array(await(await aBlob(c)).arrayBuffer())]);
    datos.piezas.push({nombre:n.get(e.id),tipo:e.tipo,archivo:f+'.png',x:e.x-m,y:e.y-m,ancho:c.width,alto:c.height,dentroDe:p.has(e.id)?n.get(p.get(e.id)):null,visible:e.vis!==false,capa:datos.piezas.length+1})}
  L.push(['posiciones.json',JSON.stringify(datos,null,1)]);
  bajar(zip(L),'interfaz piezas.zip')}
const CRC=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function zip(archivos){const enc=new TextEncoder(),partes=[],dir=[];let pos=0;
  for(const[nombre,data]of archivos){const n=enc.encode(nombre),d=typeof data==='string'?enc.encode(data):data;let c=~0;for(let i=0;i<d.length;i++)c=CRC[(c^d[i])&255]^(c>>>8);c=(~c)>>>0;
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
    const k=new DataView(new ArrayBuffer(46));k.setUint32(0,0x02014b50,true);k.setUint16(4,20,true);k.setUint16(6,20,true);k.setUint16(8,0x800,true);k.setUint16(14,0x21,true);k.setUint32(16,c,true);k.setUint32(20,d.length,true);k.setUint32(24,d.length,true);k.setUint16(28,n.length,true);k.setUint32(42,pos,true);
    partes.push(h.buffer,n,d);dir.push(k.buffer,n);pos+=30+n.length+d.length}
  const tam=dir.reduce((a,b)=>a+b.byteLength,0),f=new DataView(new ArrayBuffer(22));f.setUint32(0,0x06054b50,true);f.setUint16(8,archivos.length,true);f.setUint16(10,archivos.length,true);f.setUint32(12,tam,true);f.setUint32(16,pos,true);
  return new Blob([...partes,...dir,f.buffer],{type:'application/zip'})}
let menu=null;
function cerrarMenu(){if(menu){menu.remove();menu=null}}
$('bExp').onclick=()=>{
  if(menu)return cerrarMenu();menu=el('div');menu.id='mExp';
  const op=(n,fn,necesita)=>{const b=boton(n,()=>{cerrarMenu();fn()});b.disabled=necesita&&!doc.els.length;menu.appendChild(b)};
  op(t('Script para Roblox','Roblox script','Script para Roblox'),verScript,true);
  op(t('Pantalla en PNG','Screen as PNG','Tela em PNG'),async()=>bajar(await aBlob(pantalla()),'interfaz.png'),true);
  op(t('Piezas sueltas (ZIP)','Pieces (ZIP)','Peças soltas (ZIP)'),piezasZip,true);
  op(t('Guardar proyecto (.json)','Save project (.json)','Salvar projeto (.json)'),()=>bajar(new Blob([JSON.stringify(doc)],{type:'application/json'}),'interfaz.json'));
  op(t('Abrir proyecto (.json)','Open project (.json)','Abrir projeto (.json)'),()=>$('fPrj').click());
  const r=$('bExp').getBoundingClientRect();menu.style.top=r.bottom+6+'px';menu.style.right=Math.max(8,innerWidth-r.right)+'px';document.body.appendChild(menu)};
addEventListener('pointerdown',ev=>{if(menu&&!ev.target.closest('#mExp,#bExp'))cerrarMenu()},true);

/* ---------- abrir archivos ---------- */
function sano(j){
  if(!j||j.app!=='gr-interfaz'||!Array.isArray(j.els))throw new Error('no');
  const num=(v,d)=>Number.isFinite(+v)?+v:d,col=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;
  return{app:'gr-interfaz',v:1,w:Math.max(200,Math.min(4000,num(j.w,1280))),h:Math.max(200,Math.min(4000,num(j.h,720))),tema:TEMAS[j.tema]?j.tema:'caricatura',
    els:j.els.filter(e=>e&&BASE[e.tipo]).slice(0,500).map(e=>{const o=Object.assign({},e);o.id=String(e.id||nid());o.nombre=String(e.nombre||NOMBRE[e.tipo]).slice(0,40);
      for(const k of['x','y'])o[k]=num(e[k],0);for(const k of['w','h'])o[k]=Math.max(4,num(e[k],100));
      for(const k of['c1','c2','ct','cb','fondo'])if(o[k]!=null)o[k]=col(o[k],'#888888');
      if(o.src&&!/^data:image\//.test(o.src))o.src='';return o})}}
$('fPrj').onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;try{const j=sano(JSON.parse(await f.text()));marca();doc=j;sel=null;todo()}catch(_){alert(t('Ese archivo no es una interfaz guardada.','That file is not a saved interface.','Esse arquivo não é uma interface salva.'))}};
function achicar(origen,w,h){const k=Math.min(1,1024/Math.max(w,h)),c=el('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(origen,0,0,c.width,c.height);return c}
function ponerImagen(c,nombre){
  const e=elegido();if(e&&e.tipo==='imagen'){marca();e.src=c.toDataURL();todo();return}
  const k=Math.min(1,360/Math.max(c.width,c.height)),w=Math.round(c.width*k),h=Math.round(c.height*k);
  agregar('imagen',{src:c.toDataURL(),w,h,nombre:(nombre||'').slice(0,30)})}
function deArchivo(f){if(!f||!/^image\//.test(f.type))return;const u=URL.createObjectURL(f),i=new Image();
  i.onload=()=>{ponerImagen(achicar(i,i.naturalWidth,i.naturalHeight),f.name.replace(/\.[^.]+$/,''));URL.revokeObjectURL(u)};i.src=u}
$('fImg').onchange=ev=>{deArchivo(ev.target.files[0]);ev.target.value=''};
area.addEventListener('dragover',ev=>ev.preventDefault());
area.addEventListener('drop',ev=>{ev.preventDefault();sel=null;deArchivo(ev.dataTransfer.files[0])});
addEventListener('paste',ev=>{if(/INPUT|TEXTAREA/.test(ev.target.tagName))return;for(const i of ev.clipboardData.items)if(i.type.startsWith('image/')){sel=null;deArchivo(i.getAsFile());break}});

/* ---------- teclado ---------- */
const TIPOS=[['m','marco','square'],['b','boton','tap'],['t','texto','type'],['r','barra','sliders'],['k','icono','star'],['i','imagen','image']];
addEventListener('keydown',ev=>{
  if($('vel')){if(ev.key==='Escape')cerrarVelo();return}
  if(/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)){if(ev.key==='Escape')ev.target.blur();return}
  const k=ev.key.toLowerCase();
  if(ev.ctrlKey||ev.metaKey){if(k==='z'){ev.preventDefault();ev.shiftKey?rehacer():deshacer()}else if(k==='y'){ev.preventDefault();rehacer()}else if(k==='d'){ev.preventDefault();duplicar()}return}
  if(ev.altKey)return;
  if(k==='p'){probar();return}
  if(k==='escape'){cerrarMenu();if(prueba)probar();else{sel=null;panel();dibuja()}return}
  if(prueba)return;
  if(k==='delete'||k==='backspace'){ev.preventDefault();borrar();return}
  const e=elegido();
  if(e&&k.startsWith('arrow')){ev.preventDefault();if(!ev.repeat)marca();const n=ev.shiftKey?10:1,dx=k==='arrowleft'?-n:k==='arrowright'?n:0,dy=k==='arrowup'?-n:k==='arrowdown'?n:0;for(const q of[e,...hijas(e.id)]){q.x+=dx;q.y+=dy}numeros();dibuja();return}
  const q=TIPOS.find(v=>v[0]===k);if(q)agregar(q[1])});

/* ---------- arranque ---------- */
{const st=el('style');st.textContent='#mExp{position:fixed;z-index:80;display:flex;flex-direction:column;gap:5px;padding:8px;background:#24212b;border:1px solid #3a3546;border-radius:12px;box-shadow:0 12px 34px #000a}#mExp button{text-align:left}body.probando #R,body.probando #tools{opacity:.35;pointer-events:none}';document.head.appendChild(st)}
const rail=$('tools'),COLOR={marco:'vi',boton:'or',texto:'',barra:'pk',icono:'gr',imagen:''};
const rb=(ic,n,fn,cls,id,tit)=>{const b=boton('',fn,'rb'+(cls?' '+cls:''));if(id)b.id=id;b.title=tit||n;b.setAttribute('aria-label',n);
  if(window.GRIco)b.appendChild(GRIco.svg(ic));b.appendChild(el('span',n));rail.appendChild(b);return b};
for(const[k,tipo,ic]of TIPOS)rb(ic,NOMBRE[tipo],()=>tipo==='imagen'?(sel=null,$('fImg').click()):agregar(tipo),COLOR[tipo],'t_'+tipo,NOMBRE[tipo]+' ('+k.toUpperCase()+')');
rail.appendChild(el('hr'));
rb('rewind',t('Deshacer','Undo','Desfazer'),deshacer,'','bUndo','Ctrl+Z');rb('forward',t('Rehacer','Redo','Refazer'),rehacer,'','bRedo','Ctrl+Y');
for(const[w,h,n]of[[1280,720,t('Compu 16:9','PC 16:9','PC 16:9')],[720,1280,t('Celular vertical','Phone portrait','Celular em pé')],[1024,768,'Tablet 4:3']]){const o=el('option',n);o.value=w+'x'+h;$('sPant').appendChild(o)}
$('sPant').onchange=()=>{marca();const[w,h]=$('sPant').value.split('x').map(Number),p=padres();
  /* cada pieza suelta sigue pegada a su esquina */
  for(const e of doc.els.filter(q=>!p.has(q.id))){const lleno=e.w>=doc.w*.96&&e.h>=doc.h*.96;if(lleno){e.x=0;e.y=0;e.w=w;e.h=h;continue}
    const[ax,ay]=GRIULua.ancla(e,doc.w,doc.h),dx=Math.round(ax*(w-doc.w)),dy=Math.round(ay*(h-doc.h));for(const q of[e,...hijas(e.id)]){q.x+=dx;q.y+=dy}}
  doc.w=w;doc.h=h;todo()};
for(const k in TEMAS){const o=el('option','🎨 '+TEMAS[k].n);o.value=k;$('sTema').appendChild(o)}
$('sTema').onchange=()=>{marca();doc.tema=$('sTema').value;for(const e of doc.els){const op=e.op,ct=e.ct,blanco=e.tipo==='icono'&&e.c1==='#ffffff';vestir(e,doc.tema);e.op=op;if(blanco)e.c1=e.c2='#ffffff'}todo()};
$('bPlant').onclick=verPlantillas;$('bPlant').textContent=t('▦ Plantillas','▦ Templates','▦ Modelos');
$('bProbar').onclick=probar;$('bProbar').textContent='▶ '+t('Probar','Test','Testar');
{const b=boton('🏞',()=>{fondoJuego=!fondoJuego;b.classList.toggle('on',fondoJuego);dibuja()},'on');b.title=t('Ver sobre un juego','Show over a game','Ver sobre um jogo');$('bPlant').after(b)}
new ResizeObserver(()=>dibuja()).observe(area);
if(document.fonts){for(const f of['800 20px Montserrat','700 20px Fredoka','20px "Press Start 2P"','800 20px Merriweather'])document.fonts.load(f).then(dibuja,()=>{});document.fonts.ready.then(dibuja)}
todo();
if(window.GRProj)GRProj.init({tool:'interfaces',get:()=>JSON.stringify(doc),set:async s=>{try{doc=sano(JSON.parse(s))}catch(_){doc=nuevo()}sel=null;hist=[];redo=[];if(prueba)probar();todo()},blank:()=>JSON.stringify(nuevo())});
if(window.GRMochila)GRMochila.init({useText:t('Poner en la pantalla','Place on screen','Colocar na tela'),use:(c,nombre)=>{sel=null;ponerImagen(achicar(c,c.width,c.height),nombre)},
  save:()=>doc.els.length?{canvas:pantalla(),name:t('Interfaz','Interface','Interface')}:null});
async function publicar(){if(!doc.els.length)return;const b=await aBlob(pantalla());
  await GRPub.ir({tipo:'arte',nombre:'',vista:b,cuadros:1,archivos:[{ext:'png',blob:b},{ext:'roblox.lua',blob:new Blob([GRIULua.generar(doc)],{type:'text/plain'})}]})}
if(window.GRPub)GRPub.accion=publicar;
window.GRInterfaz={publicar,get doc(){return doc},agregar,probar,duplicar,borrar,script:()=>doc.els.length&&verScript(),png:async()=>doc.els.length&&bajar(await aBlob(pantalla()),'interfaz.png'),zip:()=>doc.els.length&&piezasZip(),
  guardar:()=>bajar(new Blob([JSON.stringify(doc)],{type:'application/json'}),'interfaz.json'),abrir:()=>$('fPrj').click()};
})();
