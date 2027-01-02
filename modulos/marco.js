/* Marco común: barra con menús (como Blender), pestañas de herramientas, barra de estado
   y secciones plegables. Los menús accionan los botones de siempre, así todo funciona igual. */
(function(){
'use strict';
if(window.GRMarco)return;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const en=(document.documentElement.lang||'es').startsWith('en');
const t=(es,i)=>en?i:es;
const RAIZ=new URL('../',document.currentScript.src).href;
const nodo=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const ico=n=>window.GRIco?GRIco.icono(n):nodo('i');

const PAG=document.body.dataset.pag==='batalla'?'batalla':$('header.top .top-actions')?'animador':$('#top .marca')?'explorar':$('#gl')?'modelador':$('#tools')&&$('#cv')?'sprites':$('#C')?'particulas':$('#Cp')?'fuentes':document.body.dataset.pag==='interfaces'?'interfaces':null;
if(!PAG)return;
document.body.classList.add('gr-p-'+PAG);

/* ---------- las herramientas ---------- */
const HERR=[['animador','stick',t('Animador','Animator'),'#b9a6f2'],['video','video','Video','#f2a6c4'],['sprites','pixels','Sprites','#8fdcc2'],['modelador','cube','3D','#9fd8a8'],
  ['particulas','particles',t('Partículas','Particles'),'#ffe27a'],['fuentes','fontA',t('Fuentes','Fonts'),'#f5c98a'],['interfaces','monitor','Interfaces','#8ecbff'],['explorar','earth',t('Explorar','Explore'),'#9cc4f5'],['batalla','bolt',t('Batalla','Battle'),'#ff9d7a']];
const aqui=()=>(window.GRAsc&&GRAsc.actual())||PAG;
function irA(id){
  if(id===aqui())return;
  if(window.GRAsc&&id!=='batalla')return GRAsc.ir(id);
  const p={animador:'index.html',video:'index.html#editor-video',explorar:'modulos/explorar.html',modelador:'modulos/modelador-3d.html'}[id]||'modulos/'+id+'.html';
  location.href=RAIZ+p}

/* ---------- idioma ---------- */
const IDIOMAS=[['es','Español'],['en','English'],['pt','Português']];
const idioma=()=>leer('tp-lang')||(en?'en':/^pt/i.test(navigator.language||'')?'pt':'es');
async function ponerIdioma(l){
  if(l===idioma())return;
  guardar('tp-lang',l);
  try{const f=window.GRProj&&GRProj.ready?GRProj.flush:window.GRGuardar;if(f)await Promise.race([f(),new Promise(r=>setTimeout(r,1500))])}catch(_){}
  if(PAG==='animador')location.href=RAIZ+(l==='en'?'en.html':'')+location.hash;else location.reload()}

/* ---------- menús ---------- */
let abierto=null;
function cerrar(){if(!abierto)return;const{m,b}=abierto;abierto=null;m.hidden=true;b.classList.remove('gm-abierto');b.setAttribute('aria-expanded','false')}
function opcion(ic,texto,tecla,hacer){
  const b=nodo('button','gm-it');b.type='button';b.setAttribute('role','menuitem');b.append(ico(ic),nodo('span',null,texto));
  if(tecla)b.append(nodo('kbd',null,tecla));
  b.onclick=()=>{cerrar();hacer()};return b}
function abrir(M){
  cerrar();
  const{m,b,cosas}=M;
  /* lo prestado de la app se queda; lo demás se vuelve a armar para que refleje cómo está todo */
  for(const x of[...m.children])if(!x.dataset.fijo)x.remove();
  let previo=null;
  const poner=el=>{if(previo)previo.after(el);else m.prepend(el);previo=el};
  for(const c of cosas){
    if(c==='-'){if(previo&&!previo.classList.contains('gm-sep'))poner(nodo('div','gm-sep'))}
    else if(c.tit)poner(nodo('div','gm-tit',t(...c.tit)));
    else if(c.parte){poner(c.parte)}
    else if(c.app){ /* el menú que ya arma la app para ese botón */
      const ori=$(c.app),lista=$('#menu');if(!ori||!lista)continue;
      lista.hidden=true;ori.click();const caja=nodo('div','gm-parte');caja.append(...lista.children);lista.hidden=true;
      if(caja.children.length)poner(caja)}
    else{
      const ori=c.s?$(c.s):null;
      if(c.s&&(!ori||ori.hidden&&c.si))continue;
      const o=opcion(c.i,t(...c.n),c.k,c.f||(()=>ori.click()));
      if(ori){if(ori.disabled)o.disabled=true;const pr=ori.getAttribute('aria-pressed');if(pr!==null){o.setAttribute('aria-checked',pr);if(pr==='true'){const v=nodo('span','gm-marca');v.append(ico('check'));o.append(v)}}}
      if(c.marca){const v=nodo('span','gm-marca');v.append(ico('check'));o.append(v)}
      poner(o)}}
  if(previo&&previo.classList.contains('gm-sep'))previo.remove();
  m.hidden=false;b.classList.add('gm-abierto');b.setAttribute('aria-expanded','true');abierto=M;
  const r=b.getBoundingClientRect();
  m.style.top=Math.round(r.bottom+5)+'px';m.style.left=Math.round(Math.max(6,Math.min(r.left,innerWidth-m.offsetWidth-6)))+'px';
  m.style.setProperty('--ox',Math.round(r.left+r.width/2-parseFloat(m.style.left))+'px')}
function menu(nombre,icono,cosas){
  const b=nodo('button','gm-btn gm-m');b.type='button';b.append(ico(icono),nodo('span',null,nombre));b.title=nombre;b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false');
  const m=nodo('div','gm-menu');m.hidden=true;m.setAttribute('role','menu');document.body.append(m);
  const M={b,m,cosas};
  /* van dentro desde el principio: otros módulos buscan ahí sus botones */
  for(const c of cosas)if(c.parte){c.parte.dataset.fijo='1';m.append(c.parte)}
  b.onclick=()=>abierto===M?cerrar():abrir(M);
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&abierto&&abierto!==M&&abierto.b.parentElement===b.parentElement)abrir(M)};
  /* los botones prestados cierran el menú después de hacer lo suyo */
  m.addEventListener('click',e=>{if(e.target.closest('button,label,a'))setTimeout(cerrar,0)});
  return M}
addEventListener('pointerdown',e=>{if(abierto&&!abierto.m.contains(e.target)&&!abierto.b.contains(e.target))cerrar()},true);
addEventListener('keydown',e=>{if(abierto&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();cerrar()}},true);
addEventListener('blur',cerrar);

const opIdioma=()=>[{tit:['Idioma','Language']},...IDIOMAS.map(([l,n])=>({i:'globe',n:[n,n],marca:idioma()===l,f:()=>ponerIdioma(l)}))];
const tecla=k=>()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
const buscar={i:'search',n:['Buscar en toda la app','Search the whole app'],k:'Ctrl+K',f:()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}))};
const publicar_={i:'earth',n:['Publicar en Explorar','Publish to Explore'],f:()=>window.GRPub&&GRPub.hacer()};
const verFps={i:'eye',n:['Contador de FPS','FPS counter'],f:()=>window.GRMedidor&&GRMedidor.fps()};
const verLigero={i:'bolt',n:['Modo ligero','Light mode'],get marca(){return !!(window.GRDetalles&&GRDetalles.ligero())},f:()=>window.GRDetalles&&GRDetalles.alternar()};
const calificar={i:'star',n:['Califícame','Rate the app'],f:()=>window.GRCalif&&GRCalif.abrir()};
const paquete={i:'box',n:['Paquete del juego (ZIP)','Game pack (ZIP)'],f:()=>window.GRPaquete&&GRPaquete.abrir()};
const nuevo={i:'sparkle',n:['Qué hay de nuevo',"What's new"],f:()=>window.GRNovedades&&GRNovedades.abrir()};
const ajustes={i:'wrench',n:['Ajustes','Settings'],k:'Ctrl+,',f:()=>window.GRAjustes&&GRAjustes.abrir()};
const colocar_={i:'move',n:['Paneles como venían','Reset panel layout'],f:()=>window.GRPaneles&&GRPaneles.restablecer()};
const resumen={i:'star',n:['Tu año en resumen','Your year in review'],f:()=>window.GRResumen&&GRResumen.abrir()};
const museo={i:'cube',n:['Museo de mis modelos','Museum of my models'],f:()=>{if(window.GRMuseo)return GRMuseo.abrir();location.href=RAIZ+'modulos/modelador-3d.html#museo'}};
const paneles={i:'fullscreen',n:['Esconder paneles','Hide panels'],k:'Tab',f:()=>window.GRAjustes&&GRAjustes.limpio()};
const global_=n=>()=>{if(typeof window[n]==='function')window[n]()};

/* ---------- qué va en cada menú de cada herramienta ---------- */
const CONF={
 animador:{
  archivo:[{i:'newfile',n:['Proyecto nuevo','New project'],s:'#btnNew'},{i:'folder',n:['Mis proyectos','My projects'],s:'#btnProjects'},'-',{app:'#btnFile'},publicar_,paquete,'-',{tit:['Personajes y objetos','Characters and objects']},{app:'#btnTpl'}],
  editar:[{i:'undo',n:['Deshacer','Undo'],s:'#btnUndo',k:'Ctrl+Z'},{i:'redo',n:['Rehacer','Redo'],s:'#btnRedo',k:'Ctrl+Y'},'-',{i:'copy',n:['Copiar frame','Copy frame'],s:'#btnCopyFrame',k:'Ctrl+C'},{i:'clipboard',n:['Pegar frame','Paste frame'],s:'#btnPasteFrame',k:'Ctrl+V'},'-',{i:'trash',n:['Borrar el dibujo de la capa','Clear layer drawing'],s:'#btnClear'}],
  ver:[{i:'onion',n:['Papel cebolla','Onion skin'],s:'#btnOnion'},colocar_,{i:'grid',n:['Guías','Guides'],s:'#btnGuides'},{i:'videocam',n:['Cámara','Camera'],s:'#btnCam',k:'C'},{i:'layers',n:['Resaltar capa','Highlight layer'],s:'#btnFocus'},'-',
    {i:'pencil',n:['Modo dibujo','Drawing mode'],s:'#btnDraw',k:'F'},{i:'fullscreen',n:['Pantalla limpia','Clean screen'],k:'Tab',f:tecla('Tab')},{i:'play',n:['Vista previa','Preview'],s:'#btnPreview',k:'P'},'-',
    {i:'zoomin',n:['Acercar','Zoom in'],s:'#zoomIn',k:'+'},{i:'zoomout',n:['Alejar','Zoom out'],s:'#zoomOut',k:'−'},{i:'search',n:['Tamaño real','Actual size'],s:'#zoomReset',k:'0'},'-',
    {i:'cursor',n:['Usar mi cursor…','Use my cursor…'],s:'#btnCursor'},{i:'close',n:['Cursor normal','Normal cursor'],s:'#btnCursorOff',si:1}],
  ayuda:[{i:'keyboard',n:['Atajos de teclado','Keyboard shortcuts'],s:'#btnKeys',k:'?'}],
  mudar:['#btnNew','#btnProjects','#btnTpl','#btnFile','#btnEditor'],iconos:['#btnAudio','#btnMusic','#btnRoom','#btnProfile'],
  pistas:[['B',t('Pincel','Brush')],['E',t('Borrador','Eraser')],['G',t('Relleno','Fill')],['T',t('Texto','Text')],['V',t('Selección','Selection')],[t('Espacio','Space'),t('Reproducir','Play')],['← →','Frames']]},
 video:{
  archivo:[{i:'save',n:['Guardar copia del edit','Save a copy of the edit'],s:'#edBak'},{i:'folderopen',n:['Abrir una copia guardada','Open a saved copy'],s:'#edBakOpen'},'-',{i:'download',n:['Exportar video…','Export video…'],s:'#edExport'}],
  editar:[{i:'undo',n:['Deshacer','Undo'],s:'#edUndo',k:'Ctrl+Z'},{i:'redo',n:['Rehacer','Redo'],s:'#edRedo',k:'Ctrl+Y'},'-',{i:'scissors',n:['Dividir','Split'],s:'#edSplit',k:'S'},{i:'trash',n:['Borrar','Delete'],s:'#edDel',k:'Supr'}],
  ver:[{i:'fullscreen',n:['Pantalla completa','Full screen'],s:'#edFs'},{i:'ratio',n:['Formato del video…','Video format…'],s:'#edRes'},colocar_],
  ayuda:[],mudar:['#edAnim','#edFs','#edBak','#edBakOpen'],
  pistas:[[t('Espacio','Space'),t('Reproducir','Play')],['S',t('Dividir','Split')],[t('Supr','Del'),t('Borrar','Delete')],['Ctrl Z',t('Deshacer','Undo')]]},
 modelador:{
  archivo:[{i:'save',n:['Guardar proyecto','Save project'],s:'#bSave'},{i:'folderopen',n:['Abrir proyecto','Open project'],s:'label[for=fOpen]'},'-',{i:'clapper',n:['Presentación en video','Showcase video'],s:'#bShow'},'-',{i:'gamepad',n:['Exportar .glb (con colores)','Export .glb (with colors)'],s:'#bGlb'},{i:'box',n:['Exportar .obj (sin colores)','Export .obj (no colors)'],s:'#bObj'},{i:'earth',n:['Publicar en Explorar','Publish to Explore'],s:'#bPubl'},{i:'earth',n:['Publicar animación','Publish animation'],f:()=>window.GRPub&&GRPub.hacer('anim')},'-',{i:'trash',n:['Empezar de cero','Start over'],s:'#bNew'},paquete],
  editar:[{i:'undo',n:['Deshacer','Undo'],k:'Ctrl+Z',f:global_('undo')},{i:'redo',n:['Rehacer','Redo'],k:'Ctrl+Y',f:global_('redoF')},'-',{i:'copy',n:['Duplicar','Duplicate'],s:'#bDup',k:'Ctrl+D'},{i:'mirror',n:['Espejo','Mirror'],s:'#bMir',k:'M'},{i:'trash',n:['Borrar','Delete'],s:'#bDel',k:'Supr'}],
  ver:[paneles,colocar_,{i:'cube',n:['Vista 3D','3D view'],s:'#views [data-view="0.7,1.15"]'},{i:'square',n:['Frente','Front'],s:'#views [data-view="0,1.5708"]'},{i:'arrowr',n:['Lado','Side'],s:'#views [data-view="1.5708,1.5708"]'},{i:'arrowd',n:['Arriba','Top'],s:'#views [data-view="0,0.08"]'},'-',{i:'target',n:['Centrar','Focus'],s:'#bFocus',k:'F'},{i:'pin',n:['Fijar vista','Pin view'],s:'#bPin'},{i:'rotl',n:['Vista original','Reset view'],s:'#bPinX'},{i:'bolt',n:['Ahorro de batería','Battery saver'],s:'#bEco'}],
  ayuda:[{i:'help',n:['Controles','Controls'],s:'#bHelp'}],mudar:['#bHelp'],
  pistas:[['G',t('Mover','Move')],['R',t('Mover/Girar','Move/Rotate')],['T',t('Tamaño','Scale')],['WASD',t('Cámara','Camera')],['F',t('Centrar','Focus')],['Ctrl D',t('Duplicar','Duplicate')],[t('Clic der.','Right click'),t('Rueda','Wheel')]]},
 sprites:{
  archivo:[{i:'save',n:['Guardar','Save'],s:'#bSave'},{i:'folderopen',n:['Abrir','Open'],s:'#bOpen'},{i:'image',n:['Importar imagen','Import image'],s:'#bImp'},'-',{i:'image',n:['Exportar PNG','Export PNG'],s:'#xPng'},{i:'film',n:['Exportar GIF','Export GIF'],s:'#xGif'},{i:'puzzle',n:['Hoja de sprites','Sprite sheet'],s:'#xSheet'},{i:'earth',n:['Publicar en Explorar','Publish to Explore'],s:'#xPubl'},'-',{i:'trash',n:['Empezar de cero','Start over'],s:'#bNew'},paquete],
  editar:[{i:'undo',n:['Deshacer','Undo'],k:'Ctrl+Z',f:global_('undo')},{i:'redo',n:['Rehacer','Redo'],k:'Ctrl+Y',f:global_('redo')},'-',{i:'plus',n:['Frame nuevo','New frame'],s:'#fAdd'},{i:'copy',n:['Duplicar frame','Duplicate frame'],s:'#fDup'},{i:'trash',n:['Borrar frame','Delete frame'],s:'#fDel'}],
  ver:[paneles,colocar_,{i:'grid',n:['Cuadrícula','Grid'],s:'#cGrid'},{i:'play',n:['Animar','Play'],s:'#bPlay',k:'Espacio'}],
  ayuda:[],mudar:[],
  pistas:[['H',t('Espejo ↔','Mirror ↔')],['V',t('Espejo ↕','Mirror ↕')],[t('Espacio','Space'),t('Animar','Play')],['Ctrl Z',t('Deshacer','Undo')]]},
 particulas:{
  archivo:[{i:'newfile',n:['Efecto desde cero','Empty effect'],s:'#bNew'},{i:'folderopen',n:['Abrir efecto (.json)','Open effect (.json)'],s:'#rOpen'},{i:'image',n:['Usar mi imagen','Use my image'],s:'#rImg'},'-',{i:'download',n:['Exportar…','Export…'],s:'#bEx'},{i:'hash',n:['Crear ID','Create ID'],s:'#bId'},publicar_,paquete],
  editar:[{i:'undo',n:['Efecto anterior','Previous effect'],s:'#bUn',k:'Ctrl+Z'},{i:'dice',n:['Mutar','Mutate'],s:'#gMut'},{i:'plus',n:['Capa nueva','New layer'],s:'#bAdd'}],
  ver:[paneles,colocar_,{i:'pause',n:['Pausa o seguir','Pause or play'],s:'#bPlay'},{i:'burst',n:['Disparar de nuevo','Fire again'],s:'#bFire'},{i:'loop',n:['Repetir','Loop'],s:'#bLoop'}],
  ayuda:[],mudar:['#bUn'],
  pistas:[['Enter',t('Crear lo que escribiste','Create what you typed')],['Ctrl Z',t('Efecto anterior','Previous effect')]]},
 fuentes:{
  archivo:[{i:'save',n:['Guardar fuente','Save font'],s:'#bSave'},{i:'folderopen',n:['Abrir fuente','Open font'],s:'#bOpen'},'-',{i:'image',n:['Atlas PNG','PNG atlas'],s:'#bAtlas'},{i:'download',n:['Exportar .ttf','Export .ttf'],s:'#bTtf'},publicar_,paquete],
  editar:[{i:'undo',n:['Deshacer','Undo'],s:'#bUndo',k:'Ctrl+Z'},{i:'redo',n:['Rehacer','Redo'],s:'#bRedo',k:'Ctrl+Y'},'-',{i:'check',n:['Terminar trazo','Finish stroke'],s:'#bEnd',k:'Enter'},{i:'mirror',n:['Espejo','Mirror'],s:'#bMir'},{i:'rotl',n:['Letra original','Original letter'],s:'#bRest'},{i:'trash',n:['Limpiar letra','Clear letter'],s:'#bClr'}],
  ver:[paneles,colocar_],ayuda:[],mudar:[],iconos:['#bUndo','#bRedo'],
  pistas:[['1–5',t('Herramientas','Tools')],[t('Espacio + arrastrar','Space + drag'),t('Mover la vista','Pan')],[t('Supr','Del'),t('Borrar trazo','Delete stroke')],['Ctrl Z',t('Deshacer','Undo')]]},
 interfaces:{
  archivo:[{i:'save',n:['Guardar proyecto (.json)','Save project (.json)'],f:()=>GRInterfaz.guardar()},{i:'folderopen',n:['Abrir proyecto (.json)','Open project (.json)'],f:()=>GRInterfaz.abrir()},'-',{i:'gamepad',n:['Script para Roblox','Roblox script'],f:()=>GRInterfaz.script()},{i:'image',n:['Pantalla en PNG','Screen as PNG'],f:()=>GRInterfaz.png()},{i:'puzzle',n:['Piezas sueltas (ZIP)','Pieces (ZIP)'],f:()=>GRInterfaz.zip()},publicar_,paquete],
  editar:[{i:'undo',n:['Deshacer','Undo'],s:'#bUndo',k:'Ctrl+Z'},{i:'redo',n:['Rehacer','Redo'],s:'#bRedo',k:'Ctrl+Y'},'-',{i:'copy',n:['Duplicar','Duplicate'],k:'Ctrl+D',f:()=>GRInterfaz.duplicar()},{i:'trash',n:['Borrar','Delete'],k:'Supr',f:()=>GRInterfaz.borrar()}],
  ver:[paneles,colocar_,{i:'grid',n:['Plantillas…','Templates…'],s:'#bPlant'},{i:'play',n:['Probar','Test'],s:'#bProbar',k:'P'}],
  ayuda:[],mudar:[],
  pistas:[['M B T R K I',t('Agregar pieza','Add piece')],['Ctrl D',t('Duplicar','Duplicate')],[t('Supr','Del'),t('Borrar','Delete')],['P',t('Probar','Test')]]},
 explorar:{archivo:[],editar:[],ver:[],ayuda:[],mudar:[],pistas:[]},
 batalla:{archivo:[],editar:[],ver:[],ayuda:[],mudar:[],pistas:[['B',t('Pincel','Brush')],['E',t('Borrador','Eraser')],['Ctrl Z',t('Deshacer','Undo')]]}
};

/* ---------- armar una barra ---------- */
const barras=[];
function montar(H,pag){
  const C=CONF[pag];if(!H||!C||H.classList.contains('gm-barra'))return;
  H.classList.add('gm-barra');H.classList.remove('gr-top');H.style.overflow='';
  const izq=nodo('div','gm-izq'),tabs=nodo('nav','gm-tabs');
  let der=$('.top-actions,.ed-acts',H);const propio=!der;if(propio)der=nodo('div');der.classList.add('gm-der');
  /* logo (un clic abre el buscador) */
  const marca=$('.gr-brand,.brand,.marca,.ed-title',H);
  if(marca){if(!$('.logo',marca)){const l=$('.logo');if(l){const c=l.cloneNode(true);marca.prepend(c);c.addEventListener('click',buscar.f)}}izq.append(marca)}
  /* menús */
  const extras=nodo('div','gm-parte'),ayuda=nodo('div','gm-parte');
  const menus=[];
  const pon=(n,i,c)=>{if(!c.length)return;const M=menu(n,i,c);menus.push(M);izq.append(M.b)};
  pon(t('Archivo','File'),'folder',C.archivo);
  pon(t('Editar','Edit'),'pencil',C.editar);
  pon(t('Ver','View'),'eye',[...C.ver,'-',verLigero,verFps]);
  pon('Extras','sparkle',[{parte:extras}]);
  pon(t('Ayuda','Help'),'help',[...C.ayuda,buscar,ajustes,resumen,museo,nuevo,calificar,{parte:ayuda},'-',...opIdioma()]);
  /* pestañas */
  const lomo=nodo('i','gm-lomo');tabs.append(lomo);
  const mueve=b=>{if(!b||!b.offsetWidth)return;lomo.style.width=b.offsetWidth+'px';lomo.style.transform=`translateX(${b.offsetLeft}px)`;lomo.style.setProperty('--c',b.style.getPropertyValue('--c'))};
  let actual=null;
  for(const[id,i,n,c]of HERR){
    const b=nodo('button','gm-tab'+(id===pag?' on':''));b.type='button';b.dataset.ir=id;b.title=n;b.style.setProperty('--c',c);b.append(ico(i),nodo('span',null,n));
    if(id===pag){actual=b;b.setAttribute('aria-current','page')}
    b.onclick=()=>{if(id===pag&&id===aqui())return;mueve(b);irA(id);setTimeout(()=>mueve(actual),1600)};
    tabs.append(b)}
  H.prepend(izq,tabs);
  /* lo que ya estaba en la barra */
  const colocar=x=>{
    if(x.nodeType!==1||x===izq||x===tabs||x===der)return;
    if(x.matches('a.mod,span.mod,#top>a,.act,span.sp,.vsep')){x.classList.add('gm-oculto');return}
    if(x.matches('.grx-pisos,.grf-b:not(.gu-b)')){extras.append(x);return}
    if(x.matches('.gu-b')){ayuda.append(x);return}
    if(x.matches('#info')){estado.querySelector('.gm-extra').append(x);return}
    if(propio&&x.parentElement!==der)der.append(x)};
  const repartir=()=>{
    for(const x of[...H.children,...izq.children,...(propio?[]:der.children)])if(!x.matches('.gm-btn,.gr-brand,.brand,.marca,.ed-title'))colocar(x);
    const campo=$('.name-field',H);if(campo&&campo.parentElement!==der)der.prepend(campo);
    for(const s of C.mudar){const x=$(s,der);if(x)x.classList.add('gm-oculto')}
    for(const s of C.iconos||[]){const x=$(s,der);if(x)x.classList.add('icono')}
    for(const b of $$(':scope>#bExp,:scope>#bEx',der))if(!b.querySelector('gr-i,svg'))b.prepend(ico('download'));
    for(const b of $$(':scope>button:not([title])',der)){const n=(b.textContent||'').trim();if(n)b.title=n}
    medir()};
  if(propio)H.append(der);else H.append(der);
  const medir=()=>{
    H.classList.remove('gm-c1','gm-c2','gm-c3');if(!H.clientWidth)return;
    for(const c of['gm-c1','gm-c2','gm-c3']){if(izq.offsetWidth+tabs.offsetWidth+der.scrollWidth+32<=H.clientWidth)break;H.classList.add(c)}
    mueve(actual)};
  let reloj=0;const luego=()=>{clearTimeout(reloj);reloj=setTimeout(repartir,60)};
  const ojo=new MutationObserver(luego);ojo.observe(H,{childList:true});ojo.observe(izq,{childList:true});ojo.observe(der,{childList:true});
  new ResizeObserver(()=>requestAnimationFrame(medir)).observe(H);
  repartir();setTimeout(repartir,900);setTimeout(repartir,2600);
  if(document.fonts)document.fonts.ready.then(medir);
  barras.push({H,pag,repartir,medir})}

/* ---------- barra de estado: atajos y ayuda de lo que tienes bajo el mouse ---------- */
const estado=nodo('footer');estado.id='gm-estado';
estado.innerHTML='<div class="gm-pista"></div><span class="gm-extra"></span><button type="button" class="gm-idioma"></button>';
document.body.append(estado);
const pista=estado.firstChild;
const bIdioma=estado.lastChild;bIdioma.append(ico('globe'),nodo('span',null,idioma().toUpperCase()));bIdioma.title=t('Idioma','Language');
bIdioma.onclick=()=>{const M={b:bIdioma,m:menuIdioma,cosas:opIdioma()};if(abierto)return cerrar();abrir(M);menuIdioma.style.top='auto';menuIdioma.style.bottom='30px';menuIdioma.style.left=innerWidth-menuIdioma.offsetWidth-6+'px'};
const menuIdioma=nodo('div','gm-menu');menuIdioma.hidden=true;document.body.append(menuIdioma);
const dato=(k,n)=>{const s=nodo('span');if(k){s.append(nodo('kbd',null,k))}s.append(nodo('span',null,n));return s};
let ultima='';
function pistas(){
  const C=CONF[aqui()]||CONF[PAG];ultima='';
  /* si cambiaste un atajo, aquí sale el tuyo */
  const q=aqui(),mia=k=>window.GRAjustes&&k.length===1&&GRAjustes.cambiada(q,k.toLowerCase())?GRAjustes.tecla(q,k.toLowerCase()):k;
  pista.replaceChildren(...C.pistas.map(([k,n])=>dato(mia(k),n)),dato('Ctrl K',t('Buscar','Search')),dato('Alt ↑↓',t('Cambiar de herramienta','Switch tool')))}
addEventListener('gr-atajos',()=>pistas());
addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return;
  const x=e.target.closest&&e.target.closest('button,label.btn,select,input[type=range],input[type=color],[role=slider],[data-tip]');
  if(!x||x.closest('#gm-estado,.gm-menu')){if(ultima)pistas();return}
  let n=x.dataset.tip||x.getAttribute('title')||x.getAttribute('aria-label')||x.textContent||'';n=n.replace(/\s+/g,' ').trim();if(!n)return;
  let k=x.dataset.k||'';const m=n.match(/^(.*?)\s*\(([^()]{1,12})\)$/);if(m){n=m[1];k=k||m[2]}
  if(n.length>90)n=n.slice(0,88)+'…';
  if(n+k===ultima)return;ultima=n+k;
  const b=nodo('b',null,n),s=nodo('span');s.append(b);if(k)s.append(nodo('kbd',null,k));pista.replaceChildren(s)},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{if(ultima)pistas()});

/* ---------- secciones de los paneles que se pliegan ---------- */
const PANELES='#R,#L,#pa,#pb,#Rp';
const CLAVE='gm-pleg-'+PAG;
let plegadas=new Set();try{plegadas=new Set(JSON.parse(leer(CLAVE)||'[]'))}catch(_){}
const nombreSec=h=>{const n=h.cloneNode(true);n.querySelectorAll('span,output,s').forEach(x=>x.remove());return n.textContent.trim()};
function plegar(h,si){
  h.classList.toggle('gm-cerrado',si);h.setAttribute('aria-expanded',String(!si));
  for(let x=h.nextElementSibling;x&&x.tagName!=='H4';x=x.nextElementSibling){x.classList.toggle('gm-plegado',si);if(!si){x.classList.add('gm-despliega');setTimeout(()=>x.classList.remove('gm-despliega'),260)}}}
function secciones(){
  for(const h of $$(PANELES.split(',').map(p=>p+' h4').join(','))){
    if(h.classList.contains('gm-plegable'))continue;
    h.classList.add('gm-plegable');h.tabIndex=0;h.dataset.sec=nombreSec(h);
    plegar(h,plegadas.has(h.dataset.sec))}}
const alternar=h=>{const si=!h.classList.contains('gm-cerrado');plegar(h,si);si?plegadas.add(h.dataset.sec):plegadas.delete(h.dataset.sec);guardar(CLAVE,JSON.stringify([...plegadas]))};
addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.gm-plegable');if(h&&!e.target.closest('input,button,select,label'))alternar(h)});
addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('gm-plegable')){e.preventDefault();e.stopImmediatePropagation();alternar(e.target)}},true);

/* ---------- arrancar ---------- */
function arrancar(){
  montar(PAG==='animador'?$('header.top'):PAG==='modelador'?$('.bar'):$('#top'),PAG);
  if(PAG==='animador'){
    const st=$('#status'),w=$('#workTime'),caja=estado.querySelector('.gm-extra');
    if(st)caja.append(st);if(w)caja.append(w);
    const ed=$('#ed .ed-top');if(ed){montar(ed,'video');
      new MutationObserver(()=>{cerrar();pistas();dispatchEvent(new Event('resize'))}).observe($('#ed'),{attributes:true,attributeFilter:['hidden']})}}
  pistas();secciones();setTimeout(secciones,1200);
  requestAnimationFrame(()=>dispatchEvent(new Event('resize')))}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrancar);else arrancar();

window.GRMarco={cerrar,barras,ponerIdioma,idioma};
})();
