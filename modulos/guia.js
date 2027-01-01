/* 🎓 Tutorial corto de cada herramienta: ilumina la parte de la que habla */
(()=>{
let en=false;try{en=localStorage.getItem('tp-lang')==='en'}catch(_){}
const T=(a,b)=>en?b:a;
const pag=(location.pathname.split('/').pop()||'').replace('.html','');
const tr=s=>window.GRIco&&GRIco.texto?GRIco.texto(s):s;
const txt=p=>()=>[...document.querySelectorAll('button')].find(b=>(b.textContent.includes(p)||b.textContent.includes(tr(p)))&&b.getClientRects().length);
const fin=[['.grx-pisos','🛗 Pisos','🛗 Floors','Cambia de herramienta. Cada piso guarda tu último trabajo.','Switch tools. Each floor keeps your last work.'],
  ['#gm-btn','🎒 Mochila','🎒 Backpack','Guarda algo aquí y úsalo en otra herramienta.','Save something here and use it in another tool.']];
const PASOS={
'modelador-3d':[['#gl','La vista','The view','Arrastra el fondo para girar, rueda para acercar. Mantén clic derecho: rueda de herramientas.','Drag the background to orbit, wheel to zoom. Hold right click for the tool wheel.'],
  ['nav.rail','Mover y editar','Move and edit','Mover, girar, tamaño, duplicar, borrar y atrás.','Move, rotate, scale, duplicate, delete and undo.'],
  [txt('Cubo'),'Formas','Shapes','Toca una para ponerla en la escena.','Tap one to add it to the scene.'],
  [txt('Extruir'),'Modelar','Modeling','Toca una cara y sácala o húndela.','Tap a face and pull or push it.'],
  [txt('Pintar'),'🖌️ Pintar','🖌️ Paint','Pincel, aerosol, borrar, rellenar, gotero y espejo. Con [ y ] cambias el grosor.','Brush, spray, erase, fill, eyedropper and mirror. [ and ] change the size.'],
  ['#tCalco','🏷️ Calcomanías','🏷️ Decals','Pégalas, arrástralas, dibuja la tuya o anima cómo se despegan.','Stick them, drag them, draw your own or animate them peeling off.'],
  ['#tBones','🦴 Personajes y vehículos','🦴 Characters and vehicles','Pon huesos para animar, equipa objetos o arma un vehículo.','Add bones to animate, equip items or build a vehicle.'],
  ['#tCine','🎬 Cinemática','🎬 Cinematic','Mueve una cámara, anima y graba tu escena.','Move a camera, animate and record your scene.'],
  ['#tPlay','🎮 Sala de pruebas','🎮 Test room','Camina con tu personaje y prueba sus animaciones.','Walk with your character and test its animations.'],
  ['#bExp','Exportar','Export','Llévalo a Roblox Studio, Unity, Blender o Unreal.','Take it to Roblox Studio, Unity, Blender or Unreal.']],
sprites:[['#cv','Tu cuadro','Your canvas','Pixel por pixel.','Pixel by pixel.'],['#tools','Herramientas','Tools','Lápiz, borrar, cubo, gotero, formas y mover.','Pencil, eraser, bucket, eyedropper, shapes and move.'],
  ['#gGo','✨ Generador','✨ Generator','Escribe qué quieres y elige una opción.','Type what you want and pick an option.'],['#fAdd','Animación','Animation','Suma frames y dale a ▶ Animar.','Add frames and press ▶ Animate.'],
  ['#bTo3d','🧊 Pasar a 3D','🧊 Make it 3D','Tu dibujo se vuelve un modelo.','Your drawing becomes a model.'],['#bExp','Exportar','Export','PNG, GIF u hoja de sprites.','PNG, GIF or sprite sheet.']],
particulas:[['#gGo','✨ Crear','✨ Create','Escribe un efecto y elige una opción.','Type an effect and pick an option.'],['#cv','Tu efecto','Your effect','Aquí lo ves moverse.','Watch it move here.'],
  ['#gMut','🎲 Mutar','🎲 Mutate','Variaciones del mismo efecto.','Variations of the same effect.'],['#bDraw','✏️ Trazo','✏️ Path','Dibuja por dónde se mueven.','Draw where they travel.'],
  ['#bId','🔢 Crear ID','🔢 Create ID','Pega ese ID en el Modelador 3D y el efecto sale en 3D.','Paste that ID into the 3D Modeler and the effect appears in 3D.'],['#bEx','Exportar','Export','Imagen, video o para tu motor.','Image, video or for your engine.']],
fuentes:[['#cv','Tu letra','Your letter','Rueda para acercar, Espacio + arrastrar para moverte.','Wheel to zoom, Space + drag to pan.'],['nav.rail','Herramientas','Tools','Lápiz, mano alzada, mover, curva, borrar y licuar.','Pencil, freehand, move, curve, erase and liquify.'],
  [txt('Autocompletar'),'✨ Autocompletar','✨ Autocomplete','Crea las minúsculas, números, tildes y signos que faltan.','Creates the missing lowercase, digits, accents and signs.'],['#grid','Letras','Letters','Elige cuál editar. Con ← → pasas a la siguiente.','Pick one to edit. ← → move between them.'],
  ['#pv','Prueba','Preview','Escribe y mira tu fuente.','Type and see your font.'],['[data-tab="estilo"]','Estilo','Style','Grosor, borde, sombra, colores y ⬇ .ttf.','Thickness, outline, shadow, colors and .ttf export.']],
explorar:[['#bEntrar','Entrar','Sign in','Con Google, para publicar, comentar y dar like.','With Google, to publish, comment and like.'],['#bPub','➕ Publicar','➕ Publish','Sube modelos, animaciones, arte o fuentes, con o sin licencia.','Upload models, animations, art or fonts, with or without license.'],['#bReglas','📜 Reglas','📜 Rules','Lo que se puede publicar.','What can be published.']]};
const lista=PASOS[pag];if(!lista)return;
const css=document.createElement('style');css.textContent='#gu{position:fixed;inset:0;z-index:2147481900}#gu.sin{background:#080a12bd}#gu i{position:fixed;border:2px solid #8fdcc2;border-radius:12px;box-shadow:0 0 0 200vmax #080a12bd;pointer-events:none;transition:left .22s,top .22s,width .22s,height .22s}#gu.sin i{display:none}#gu>div{position:fixed;width:min(320px,90vw);background:#24212b;border:1px solid #b9a6f2;border-radius:14px;padding:13px 14px;color:#ece9f4;font:13.5px/1.4 Inter,system-ui,sans-serif;transition:left .22s,top .22s}#gu h3{margin:0 0 6px;font-size:15.5px}#gu p{margin:0 0 10px}#gu footer{display:flex;gap:6px;align-items:center}#gu footer span{margin-right:auto;color:#a49fb4;font-size:12px}#gu button{font:700 12.5px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:7px 10px;cursor:pointer}#gu button.ok{background:#b9a6f2;color:#111}.gu-nuevo{animation:guPulso 1.4s ease-in-out 4}@keyframes guPulso{50%{box-shadow:0 0 0 3px #8fdcc2}}';document.head.appendChild(css);
let v=null,i=0,pasos=[];
const elem=s=>typeof s==='function'?s():document.querySelector(s);
const visible=e=>!!e&&e.getClientRects().length>0&&e.getBoundingClientRect().width>1;
function pintar(){
  const[s,es,ie,xes,xen]=pasos[i],e=elem(s),[h,p,c]=['h3','p','span'].map(q=>v.querySelector(q));
  h.textContent=T(es,ie);p.textContent=T(xes,xen);c.textContent=(i+1)+' / '+pasos.length;
  v.querySelector('[data-a]').hidden=!i;v.querySelector('[data-s]').textContent=i===pasos.length-1?T('✓ Listo','✓ Done'):T('Siguiente','Next');
  const card=v.querySelector('div'),W=innerWidth,H=innerHeight,m=12,cw=card.offsetWidth,ch=card.offsetHeight;let x=(W-cw)/2,y=(H-ch)/2;
  v.classList.toggle('sin',!visible(e));
  if(visible(e)){e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect(),hu=v.querySelector('i');
    Object.assign(hu.style,{left:r.left-6+'px',top:r.top-6+'px',width:r.width+12+'px',height:r.height+12+'px'});
    if(H-r.bottom>ch+2*m){x=r.left;y=r.bottom+m}else if(r.top>ch+2*m){x=r.left;y=r.top-ch-m}else if(W-r.right>cw+2*m){x=r.right+m;y=r.top}else if(r.left>cw+2*m){x=r.left-cw-m;y=r.top}else{x=(W-cw)/2;y=H-ch-m}}
  card.style.left=Math.max(m,Math.min(W-cw-m,x))+'px';card.style.top=Math.max(m,Math.min(H-ch-m,y))+'px'}
function cerrar(){if(!v)return;v.remove();v=null;removeEventListener('keydown',tecla,true);removeEventListener('resize',pintar)}
function ir(d){if(i+d>=pasos.length)return cerrar();i=Math.max(0,i+d);pintar()}
function tecla(e){e.stopImmediatePropagation();e.preventDefault();if(e.key==='Escape')cerrar();else if(e.key==='ArrowRight'||e.key==='Enter')ir(1);else if(e.key==='ArrowLeft')ir(-1)}
function empezar(){
  if(v)return;const tab=document.querySelector('#tabs button, #rtabs button');if(tab)tab.click();
  pasos=[...lista,...fin].filter(p=>visible(elem(p[0])));if(!pasos.length)return;i=0;
  v=document.createElement('div');v.id='gu';v.innerHTML='<i></i><div role="dialog" aria-label="Tutorial"><h3></h3><p></p><footer><span></span><button type="button" data-x>'+T('Saltar','Skip')+'</button><button type="button" data-a>'+T('Atrás','Back')+'</button><button type="button" class="ok" data-s></button></footer></div>';
  document.body.appendChild(v);v.querySelector('[data-x]').onclick=cerrar;v.querySelector('[data-a]').onclick=()=>ir(-1);v.querySelector('[data-s]').onclick=()=>ir(1);
  addEventListener('keydown',tecla,true);addEventListener('resize',pintar);pintar()}
function boton(){
  const p=document.querySelector('.grx-pisos');if(!p||document.querySelector('.gu-b'))return;
  const b=document.createElement('button');b.type='button';b.className='grf-b gu-b';b.innerHTML='🎓 <b>Tutorial</b>';
  let visto=false;try{visto=!!localStorage.getItem('grc-guia-'+pag)}catch(_){}
  if(!visto)b.classList.add('gu-nuevo');
  b.onclick=()=>{b.classList.remove('gu-nuevo');try{localStorage.setItem('grc-guia-'+pag,'1')}catch(_){}empezar()};
  const ultimo=[...p.parentElement.querySelectorAll('.grf-b')].pop()||p;ultimo.after(b)}
const arrancar=()=>setTimeout(boton,400);
if(document.readyState==='complete')arrancar();else addEventListener('load',arrancar);
window.GRGuia={empezar};
})();
