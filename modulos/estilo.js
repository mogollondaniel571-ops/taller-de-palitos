/* Buscador de herramientas: Ctrl + K o clic en el palito. Escribe, Enter y listo. */
(function(){
'use strict';
const enModulos=location.pathname.includes('/modulos/'),ir=p=>enModulos?p:'modulos/'+p,raiz=enModulos?'../':'';
const SITIOS=[['✏️ Animador','animador',raiz+'index.html'],['🎬 Editor de video','video',raiz+'index.html#editor-video'],['🔤 Fuentes','fuentes',ir('fuentes.html')],['✨ Partículas','particulas',ir('particulas.html')],['🧊 Modelador 3D','modelador',ir('modelador-3d.html')],['👾 Sprites','sprites',ir('sprites.html')],['🌍 Explorar','explorar',ir('explorar.html')]];
const pref=k=>{try{return localStorage.getItem(k)}catch(_){return null}},poner=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const llano=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let caja=null,lista=[],vistos=[],n=0,antes=null;
function juntar(){const L=[],ya=new Set();
  for(const b of document.querySelectorAll('button,label.btn')){
    if(b.disabled||b.closest('#grq'))continue;
    /* visibles, o guardados en las pestañas del modelador */
    if(!b.getClientRects().length&&!b.closest('#Rp'))continue;
    if(b.closest('#Rp [hidden]:not(.pane)'))continue;
    let t=(b.getAttribute('aria-label')||b.textContent||'').replace(/\s+/g,' ').trim();
    if(!/\p{L}{2}/u.test(t))t=(b.title||'').trim();
    const clave=llano(t).replace(/[^\p{L}\p{N}]/gu,'');
    if(!/\p{L}{2}/u.test(t)||t.length>40||ya.has(clave))continue;
    ya.add(clave);L.push({t,usar:()=>b.click()})}
  for(const[t,id,u]of SITIOS)L.push({t,sitio:1,usar:()=>{if(window.GRAsc)GRAsc.ir(id);else location.href=u}});
  for(const[k,t]of[['grc-asc','🛗 Ascensor'],['grc-ding','🔔 Sonido del ascensor']]){const no=pref(k)==='no';L.push({t:t+(no?': activar':': quitar'),usar:()=>poner(k,no?'si':'no')})}
  if(window.GRExtras)L.push({t:'🗄 Respaldo',usar:()=>GRExtras.sotano()},{t:'🎭 Temas',usar:()=>window.GRUi&&GRUi.temas()},{t:'🎉 Diversión',usar:()=>window.GRChispa&&GRChispa.panel()},{t:'🎆 Fuegos artificiales',usar:()=>GRExtras.fiesta(true)},{t:'🌐 Idioma · Language',usar:()=>{let l=document.documentElement.lang;try{l=localStorage.getItem('tp-lang')||l}catch(e){}const en=!/^es/.test(l||'es'),r=location.pathname.includes('/modulos/')?'../':'./';try{localStorage.setItem('tp-lang',en?'es':'en')}catch(e){}location.href=r+(en?'':'en.html')}});
  return L}
function pintar(q){const s=llano(q.trim()),ul=caja.querySelector('ul');
  vistos=lista.filter(x=>llano(x.t).includes(s)).sort((a,b)=>llano(a.t).replace(/^[^a-z0-9]+/,'').startsWith(s)?-1:0).slice(0,40);n=0;ul.textContent='';
  vistos.forEach((x,i)=>{const li=document.createElement('li'),a=document.createElement('span');a.textContent=x.t;li.append(a);if(x.sitio){const m=document.createElement('small');m.textContent='ir';li.append(m)}
    li.onpointermove=()=>marcar(i);li.onclick=()=>usar(i);ul.append(li)});marcar(0)}
function marcar(i){if(!vistos.length)return;n=(i+vistos.length)%vistos.length;caja.querySelectorAll('li').forEach((l,k)=>l.classList.toggle('on',k===n));const l=caja.querySelectorAll('li')[n];if(l)l.scrollIntoView({block:'nearest'})}
function usar(i){const x=vistos[i];if(!x)return;cerrar();x.usar()}
function cerrar(){if(!caja)return;caja.remove();caja=null;if(antes&&antes.focus)antes.focus()}
function abrir(){if(caja)return cerrar();antes=document.activeElement;lista=juntar();
  caja=document.createElement('div');caja.id='grq';caja.innerHTML='<div><input placeholder="🔍 Buscar herramienta" autocomplete="off" spellcheck="false"><ul></ul></div>';
  caja.onpointerdown=e=>{if(e.target===caja)cerrar()};document.body.append(caja);const i=caja.querySelector('input');i.oninput=()=>pintar(i.value);pintar('');i.focus()}
/* mientras está abierto, las teclas no disparan atajos de la app */
addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopImmediatePropagation();abrir();return}
  if(!caja)return;e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();cerrar()}else if(e.key==='ArrowDown'){e.preventDefault();marcar(n+1)}else if(e.key==='ArrowUp'){e.preventDefault();marcar(n-1)}else if(e.key==='Enter'){e.preventDefault();usar(n)}},true);
addEventListener('click',e=>{const l=e.target.closest&&e.target.closest('.gr-brand .logo,.brand .logo,#top .marca .logo');if(l){e.preventDefault();abrir()}},true);
})();

/* nombres en los botones del animador y del editor de video */
(function(){
'use strict';
const CORTOS={anim:'Animar',skel:'Esqueleto',video:'Video',typo:'Fuentes',part:'Partículas',m3d:'3D',spr:'Sprites',explo:'Explorar',pen:'Pincel',eraser:'Borrador',fill:'Relleno',lasso:'Lazo',shapes:'Formas',text:'Texto',sel:'Selección',quick:'Rápido',pick:'Gotero',grad:'Fondos',liq:'Licuar',cam:'Cámara',img:'Imagen'};
const OTROS={en:{anim:'Animate',skel:'Skeleton',video:'Video',typo:'Fonts',part:'Particles',m3d:'3D',spr:'Sprites',explo:'Explore',quick:'Quick',grad:'Backgrounds'},
 fr:{anim:'Animer',skel:'Squelette',video:'Vidéo',typo:'Polices',part:'Particules',m3d:'3D',spr:'Sprites',explo:'Explorer',quick:'Rapide',grad:'Fonds'}};
const BARRA={edRec:'Grabar',edProj:'Proyectos',edUndo:'Deshacer',edRedo:'Rehacer',edSplit:'Dividir',edFrz:'Congelar',edMir:'Espejo',edLay:'Capas',edSpeed:'Velocidad',edImport:'Importar',edTxt:'Texto',edAdd:'Escena',edBeat:'Beat',edBeatAuto:'Auto beat',edMulti:'Varias',edRange:'Rango',edComp:'Juntar',edUncomp:'Separar',edBg:'Sin fondo',edFx:'Efecto',edSnd:'Sonido',edVoice:'Voz',edEdit:'Animar',edDel:'Borrar',edSnap:'Imán'};
function nombrar(){
  const en=(document.documentElement.lang||'es').slice(0,2)!=='es';
  for(const[id,t]of[['edBak',en?'💾 Copy':'💾 Copia'],['edBakOpen',en?'📂 Open':'📂 Abrir']]){const b=document.getElementById(id);if(b&&b.textContent!==t)b.textContent=t}
  const es=(document.documentElement.lang||'es').startsWith('es');
  for(const b of document.querySelectorAll('.work>.rail .rb')){const k=(b.className.match(/\br-(\w+)/)||[])[1];b.dataset.nom=(es&&CORTOS[k])||((OTROS[(document.documentElement.lang||'').slice(0,2)]||{})[k])||b.getAttribute('aria-label')||''}
  for(const b of document.querySelectorAll('#ed .ed-bar button,#ed .ed-bar label')){if(!b.id||['edPlay','edHome','edBack'].includes(b.id))continue;b.dataset.nom=(es&&BARRA[b.id])||(b.getAttribute('aria-label')||'').split(':')[0]}
  if(document.querySelector('.work>.rail'))document.body.classList.add('gr-nom')}
addEventListener('load',()=>{nombrar();setTimeout(nombrar,900)});
})();
