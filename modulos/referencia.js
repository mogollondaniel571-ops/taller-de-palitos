/* Game Resources Creator: video de referencia en una esquina, sincronizado con la línea de tiempo. */
(function(){
'use strict';
let box=null,v,inp,url=null,visible=false,time=0,playing=false,off=0,small=false;
const $=s=>box.querySelector(s),hint=t=>{document.getElementById('hint').textContent=t};
function build(){if(box)return;const st=document.createElement('style');st.textContent=
  '#refBox{position:fixed;z-index:8;right:254px;top:108px;width:260px;background:#24212bf5;border:1px solid #3a3546;border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:5px;font:12px Inter,system-ui,sans-serif;color:#ece9f4;touch-action:none}#refBox[hidden]{display:none}'+
  '#refBox video{width:100%;max-height:38vh;background:#000;border-radius:8px;cursor:move;display:block}#refBox .r{display:flex;gap:4px;align-items:center;flex-wrap:wrap}'+
  '#refBox button{font:700 11px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:5px 6px;cursor:pointer;margin:0;width:auto;height:auto}#refBox button.on{background:#b9a6f2;color:#111}'+
  '#refBox input[type=number]{width:52px;background:#1b1922;border:1px solid #3a3546;border-radius:6px;color:#fff;padding:3px}#refBox input[type=range]{flex:1;min-width:60px}'+
  '@media(max-width:820px){#refBox{right:auto;left:84px;top:170px;width:126px;padding:4px}#refBox .ex{display:none}#refBox.open .ex{display:flex}}@media(min-width:821px){#refBox [data-cfg]{display:none}}';
  document.head.appendChild(st);box=document.createElement('div');box.id='refBox';box.hidden=true;
  box.innerHTML='<video muted playsinline preload="auto"></video><div class="r"><button data-cfg title="Más opciones">⚙</button><button data-size class="ex" title="Grande o pequeño">⤡ Tamaño</button><button class="ex" data-flip title="Voltear como espejo">⇆ Espejo</button><button class="ex" data-new title="Cambiar de video">📂</button><button data-x title="Quitar video">✕</button></div>'+
    '<div class="r ex"><label title="En qué segundo del video empieza tu animación">Empieza en <input data-off type="number" min="0" step="0.05" value="0"> s</label><button data-len title="La animación dura lo mismo que el video desde ese punto">⏱ Igualar duración</button></div>'+
    '<div class="r ex">Opacidad <input data-op type="range" min="25" max="100" value="100"></div>';
  document.body.appendChild(box);v=$('video');
  $('[data-x]').onclick=()=>{box.hidden=true;v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);url=null};
  $('[data-new]').onclick=pick;$('[data-cfg]').onclick=()=>box.classList.toggle('open');$('[data-flip]').onclick=e=>{const on=e.target.classList.toggle('on');v.style.transform=on?'scaleX(-1)':''};
  $('[data-size]').onclick=()=>{small=!small;const n=innerWidth<=820;box.style.width=small?(n?'230px':'420px'):''};
  $('[data-off]').onchange=e=>{off=Math.max(0,+e.target.value||0);sync(time,playing)};
  $('[data-op]').oninput=e=>{box.style.opacity=e.target.value/100};
  $('[data-len]').onclick=()=>{if(!v.duration)return;GRAnim.setLen(v.duration-off)};
  v.addEventListener('seeked',()=>{if(!playing)seek()});v.addEventListener('loadeddata',()=>{seek();hint('🎬 Video listo ('+v.duration.toFixed(2)+' s): mueve la línea blanca y el video la sigue')});
  v.addEventListener('error',()=>{if(url)hint('No pude abrir ese video. Prueba con un MP4 normal (H.264)')});
  /* arrastrar el cuadro desde el video */
  let d=null;v.addEventListener('pointerdown',e=>{const r=box.getBoundingClientRect();d=[e.clientX-r.left,e.clientY-r.top];v.setPointerCapture(e.pointerId)});
  v.addEventListener('pointermove',e=>{if(!d)return;box.style.left=Math.max(0,Math.min(innerWidth-60,e.clientX-d[0]))+'px';box.style.top=Math.max(50,Math.min(innerHeight-60,e.clientY-d[1]))+'px';box.style.right='auto'});
  v.addEventListener('pointerup',()=>d=null);v.addEventListener('pointercancel',()=>d=null)}
function pick(){build();if(!inp){inp=document.createElement('input');inp.type='file';inp.id='refFile';inp.accept='video/mp4,video/*';inp.hidden=true;document.body.appendChild(inp);
    inp.onchange=()=>{const f=inp.files[0];inp.value='';if(f)load(f)}}inp.click()}
function load(f){build();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);v.src=url;box.hidden=!visible}
const target=()=>Math.max(0,Math.min((v.duration||0)-.001,time+off));
function seek(){if(!v.duration||v.seeking)return;const t=target();if(Math.abs(v.currentTime-t)>.015)v.currentTime=t}
function sync(t,p){time=t;const was=playing;playing=p;if(!url||!v.duration)return;
  if(p&&time+off<v.duration-.05){if(Math.abs(v.currentTime-target())>(was?.15:.02))v.currentTime=target();if(v.paused)v.play().catch(()=>{})}
  else{if(!v.paused)v.pause();seek()}}
function show(s){visible=s;if(!box)return;box.hidden=!s||!url;if(!s&&!v.paused)v.pause()}
window.GRRef={pick,load,sync,show};
})();
