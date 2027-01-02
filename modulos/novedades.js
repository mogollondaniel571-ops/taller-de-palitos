/* Game Resources Creator: «Qué hay de nuevo». En cada versión, agregar arriba de la lista. */
(function(){
'use strict';
if(window.GRNovedades)return;
const en=(document.documentElement.lang||'es').slice(0,2)==='en',t=(a,b)=>en?b:a;
const LISTA=[
 [229,[['🦴','Rigs: cada pieza se mueve sola y el torso mueve todo el personaje','Rigs: each piece moves on its own and the torso moves the whole character'],['🎥','Con WASD se mueve la cámara y R cambia entre mover y girar (Tamaño ahora es T)','WASD moves the camera and R switches between move and rotate (Scale is now T)'],['⌨','Ctrl+C, Ctrl+V y Ctrl+X para los ◆, y botones de animación ordenados','Ctrl+C, Ctrl+V and Ctrl+X for ◆ keys, and tidier animation buttons'],['▶','▶ empieza desde el inicio','▶ starts from the beginning'],['👻','Al deshacer, el fantasma sale junto con el objeto','On undo, the ghost now appears together with the object'],['🌎','Inglés completo','Full English version']]],
 [228,[['🎁','Una sorpresa en el modelador: ábrela desde «Exportar»','A surprise in the 3D modeler: open it from Export'],['⚡','Con texturas, el modelador se traba menos mientras te mueves','With textures, the modeler stutters less while you move'],['🦴','Borrar o duplicar piezas de un rig ya no falla','Deleting or duplicating rig pieces no longer fails'],['🔊','Quitar un sonido de una animación ya no da error','Removing a sound from an animation no longer errors']]],
 [227,[['🧊','En Forma, cancelar ya deja la pieza como estaba','In Forma, cancel now really restores the piece']]],
  [226,[['📌','Explorar ahora es un tablero como Pinterest, con «Más como esto»','Explore is now a Pinterest style board, with “More like this”'],['🧊','3 herramientas nuevas en el modelador, en la sección Forma','3 new tools in the 3D modeler, under Forma'],['🎨','10 texturas nuevas','10 new textures'],['📦','Alguien te entrega tus descargas','Someone now delivers your downloads'],['⚡','Modo ligero, en Ver','Light mode, in View']]],
 [225,[['⚡','El modelador 3D va más fluido: girar, mover y pasar el mouse pesan mucho menos','The 3D modeler is smoother: orbiting, moving and hovering cost far less'],['📈','Contador de FPS en la barra de abajo','FPS counter in the bottom bar']]],
 [224,[['🌍','Publica de todo: animaciones 3D y 2D, fuentes, partículas e interfaces','Publish everything: 3D and 2D animations, fonts, particles and interfaces'],['✍','Prueba una fuente antes de bajarla','Try a font before downloading it'],['⭐','Califícame, en Ayuda','Rate the app, in Help']]],
 [223,[['❤️','Explorar: likes, favoritos y seguidores','Explore: likes, favorites and followers'],['🏆','Más gustados, con podio de la semana, del mes y de siempre','Most liked, with a podium for the week, the month and all time'],['👑','Corona para lo más gustado de la semana','A crown for the most liked of the week']]],
 [221,[['🎪','El palito travieso pesca, se columpia, cuelga su hamaca, sube en globo y barre','The playful stickman fishes, swings, naps in a hammock, floats on a balloon and sweeps'],['✋','Los dos palitos chocan esos cinco y se persiguen','The two stickmen high five and chase each other'],['↕','Los dos palitos son más grandes','Both stickmen are bigger']]],
 [220,[['🖱','El palito travieso se sube a tu cursor (sacude el mouse para tirarlo)','The playful stickman climbs on your cursor (shake the mouse to drop him)'],['✏️','Agarra el lápiz y hace un garabato','He grabs the pencil and doodles'],['🦵','Ya no se le sale la pierna al sentarse','His leg no longer comes off when sitting']]],
 [219,[['🤸','El palito travieso ahora salta en arco y ya no tiembla ni se queda flotando','The playful stickman now jumps in arcs and no longer jitters or floats']]],
 [217,[['🖥','Creador de interfaces: botones, barras y menús, con script para Roblox','Interface maker: buttons, bars and menus, with a Roblox script'],['▦','6 plantillas y 5 estilos de un clic, y modo Probar','6 templates and 5 one-click styles, plus Test mode'],['🗑','Borrar en el 3D ya no prende fuego','Deleting in 3D no longer catches fire']]],
 [216,[['✥','Arrastra los paneles donde quieras','Drag panels wherever you want'],['🏆','Tu año en resumen, con tarjeta y video','Your year in review, with card and video'],['🏛','Museo de tus modelos, para caminar y grabar','A museum of your models to walk and record']]],
 [215,[['⚙','Ajustes: botón abajo o Ctrl + ,','Settings: button at the bottom or Ctrl + ,'],['☀️','Tema claro, «Como Windows» y tu propio color','Light theme, Follow Windows and your own color'],['🌱','Modo principiante y experto','Beginner and expert modes'],['🔳','Interfaz de 50 % a 150 % y botones solo con icono','Interface from 50% to 150% and icon-only buttons'],['⌨','Cambia cualquier atajo','Change any shortcut'],['⇥','Tab esconde los paneles','Tab hides the panels'],['📏','Medidas en studs o metros en el 3D','Sizes in studs or meters in 3D']]],
 [214,[['🔍','Buscador en la Mochila, la Biblioteca y tus proyectos','Search in the Backpack, Library and projects'],['⧉','Duplicar proyectos en el Animador','Duplicate projects in the Animator'],['🎞','GIF sin fondo','GIF without background'],
   ['📦','Paquete del juego: lo que exportas, junto en un ZIP','Game pack: your exports together in one ZIP'],['🧠','Medidor de memoria abajo','Memory meter at the bottom'],['🚶','Un palito camina por la barra y se duerme','A stickman walks the bar and naps']]],
 [213,[['🤖','El conector de IA llega a Animador, Partículas y Fuentes','The AI connector now covers Animator, Particles and Fonts'],['🎥','Cámara de cine nueva en la sala de pruebas','New cinema camera in the test room']]]];
const V=LISTA[0][0],CLAVE='grc-vista';
const leer=()=>{try{return localStorage.getItem(CLAVE)}catch(_){return String(V)}},guardar=v=>{try{localStorage.setItem(CLAVE,v)}catch(_){}};
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
let caja=null;
const cerrar=()=>{if(caja){caja.remove();caja=null}};
function abrir(desde){
  cerrar();guardar(V);
  if(!document.getElementById('grn-css')){const s=el('style');s.id='grn-css';s.textContent=
  '#grn{position:fixed;inset:0;z-index:470;background:#000a;display:flex;align-items:center;justify-content:center;font:13px Inter,system-ui,sans-serif;color:#ece9f4}'+
  '#grn .c{width:min(440px,94vw);max-height:84vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:16px;background:#24212b;border:1px solid #3a3546;border-radius:14px}'+
  '#grn h3{margin:0;font-size:17px}#grn .v{margin-top:6px;font-weight:700;color:#b9a6f2}#grn .f{display:flex;gap:10px;align-items:center;padding:6px 9px;background:#2f2b38;border-radius:8px}#grn .f i{font-style:normal;font-size:17px}'+
  '#grn button{align-self:flex-end;font:700 12px Inter,system-ui,sans-serif;color:#111;background:#8fdcc2;border:1px solid #0b0a0e;border-radius:8px;padding:8px 14px;cursor:pointer;width:auto;height:auto;margin:6px 0 0}';
  document.head.appendChild(s)}
  caja=el('div');caja.id='grn';caja.setAttribute('role','dialog');const c=el('div','','c');c.append(el('h3','✨ '+t('Qué hay de nuevo',"What's new")));
  const ver=desde?LISTA.filter(x=>x[0]>desde):LISTA;
  for(const[v,cosas]of(ver.length?ver:LISTA.slice(0,1))){c.append(el('div','v'+v,'v'));for(const[i,es,ing]of cosas){const f=el('div','','f');f.append(el('i',i),el('span',t(es,ing)));c.append(f)}}
  const b=el('button','✓ '+t('Listo','Done'));b.onclick=cerrar;c.append(b);caja.append(c);document.body.append(caja);b.focus();
  caja.addEventListener('pointerdown',e=>{if(e.target===caja)cerrar()})}
addEventListener('keydown',e=>{if(caja&&e.key==='Escape'){e.stopImmediatePropagation();cerrar()}},true);
/* sale una vez al estrenar versión (a quien ya usaba la app), después de la intro */
const antes=leer();let usada=false;try{usada=['tp-profiles','tp-lang','tp-session','grc-racha'].some(k=>localStorage.getItem(k)!=null)}catch(_){}
if(antes==null&&!usada)guardar(V);
else if(antes==null||+antes<V){const espera=()=>{if(document.getElementById('gr-intro')||document.hidden)return setTimeout(espera,600);abrir(antes==null?V-1:+antes)};setTimeout(espera,2200)}
window.GRNovedades={abrir:()=>abrir(0),V};
})();
