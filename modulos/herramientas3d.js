/* Game Resources Creator: barra con Varios, Agrupar, Punto de giro, Imán, Repetir y Portada. */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=
'#tbar,#tpan{position:fixed;z-index:5;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:6px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}'+
'#tbar{top:104px;left:calc(50% - 81px);transform:translateX(-50%);display:flex;gap:5px;flex-wrap:wrap;justify-content:center;width:max-content;max-width:calc(100% - 340px)}'+
'#tpan{left:78px;top:150px;width:236px;max-height:calc(100% - 210px);overflow:auto;display:flex;flex-direction:column;gap:7px;padding:10px}#tbar[hidden],#tpan[hidden]{display:none}'+
'#tbar button,#tpan button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:6px 9px;cursor:pointer;margin:0;width:auto;height:auto;white-space:nowrap}'+
'#tbar button.on,#tpan button.on{background:#b9a6f2;color:#111}#tpan .ok{background:#8fdcc2;color:#111}#tpan .g{display:grid;grid-template-columns:1fr 1fr;gap:5px}#tpan .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}'+
'#tpan label{display:grid;grid-template-columns:1fr auto;gap:2px 6px}#tpan label input{grid-column:1/-1;width:100%;margin:0}#tpan b{font-size:13px}#tpan small{color:#a49fb4;line-height:1.5}#tpan canvas{width:100%;border-radius:8px;background:#1b1922}'+
'#selRect{position:fixed;z-index:6;border:1.5px dashed #ffe14d;background:#ffe14d22;pointer-events:none}.it.in{margin-left:18px}.it.grp i{background:none!important;border:0!important;width:auto!important;font-style:normal;white-space:nowrap}'+
'@media(max-width:820px){#tbar{left:84px;right:6px;top:100px;transform:none;width:auto;max-width:none;flex-wrap:nowrap;justify-content:safe center;overflow-x:auto}#tpan{left:50%;transform:translateX(-50%);top:auto;bottom:52px;width:min(94%,420px);max-height:40%}}';
document.head.appendChild(css);
const bar=document.createElement('div');bar.id='tbar';const pan=document.createElement('div');pan.id='tpan';pan.hidden=true;document.body.append(bar,pan);
const B=(id,txt,title,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=txt;b.title=title;b.onclick=fn;bar.appendChild(b);return b};
let open=null,ghost=null,forIds='';
const ids=()=>[...marks].join();
const need=()=>{if(selected().length)return true;$('hint').textContent='Primero elige un objeto';return false};
function close(){if(open==='pivot'){pivotMode=false}open=null;pan.hidden=true;dropGhost()}
function show(name,html){close();open=name;forIds=ids();pan.innerHTML=html;pan.hidden=false}
B('tMany','☑ Varios','Elegir varios tocándolos (igual que Shift + clic)',()=>{many=!many;refresh();if(many)$('hint').textContent='Toca cada objeto que quieras sumar o quitar · en PC también: Shift + arrastrar'});
B('tGrp','📁 Agrupar','Juntar lo elegido en un grupo (Ctrl+G)',()=>groupSel());
B('tUn','📂 Separar','Deshacer el grupo (Ctrl+Shift+G)',()=>ungroupSel());
B('tPiv','📍 Punto de giro','Elegir desde dónde gira',()=>open==='pivot'?(close(),refresh(),buildGizmo(),refresh()):pivotPanel());
B('tMag','🧲 Imán','Pegar piezas entre sí y a la cuadrícula al moverlas',()=>{magnet=!magnet;refresh();$('hint').textContent=magnet?'🧲 Imán activado: las piezas se pegan al moverlas y giran de 15° en 15°':'Imán apagado'});
B('tRep','🔁 Repetir','Copias en fila o en círculo',()=>open==='rep'?(close(),refresh()):repeatPanel());
B('tCov','📸 Portada','Icono y miniatura de tu juego',()=>{close();refresh();GRCover.open()});
B('tLock','🔒 Bloquear','Bloquear lo elegido para no moverlo sin querer (L)',()=>lockSel());

/* ---------- punto de giro ---------- */
function pivotPanel(){if(!need())return;if(faceTool()||tool==='move')setTool('rot');
  show('pivot','<b>📍 Punto de giro</b><small>Es el punto que se queda quieto al girar. Toca una pieza, elige un lugar o arrastra las flechas.</small><small>Al tocar, ponerlo en:</small><div class="g"><button data-tm="center">Centro de la pieza</button><button data-tm="point">Justo donde toco</button></div><div class="g3">'+
  [['0,0,0','Centro'],['0,-1,0','Base'],['0,1,0','Arriba'],['-1,0,0','Izquierda'],['1,0,0','Derecha'],['0,0,1','Frente'],['0,0,-1','Atrás']].map(p=>'<button data-p="'+p[0]+'">'+p[1]+'</button>').join('')+
  '</div><button data-rb>📋 Copiar script para Roblox</button><button class="ok" data-ok>✓ Listo</button>');
  pivotMode=true;buildGizmo();refresh();
  const tm=()=>pan.querySelectorAll('[data-tm]').forEach(b=>b.classList.toggle('on',b.dataset.tm===pivotTap));tm();pan.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{pivotTap=b.dataset.tm;tm()});
  pan.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const q=b.dataset.p.split(',').map(Number),x=boxOf(selected());setPivot(q.some(v=>v)?x.c.map((c,k)=>c+q[k]*x.s[k]/2):null);refresh();commit()});
  pan.querySelector('[data-ok]').onclick=()=>{close();buildGizmo();refresh()};
  pan.querySelector('[data-rb]').onclick=async()=>{const x=boxOf(selected()),p=pivot(),f=p.map((v,k)=>x.s[k]?+((v-x.c[k])/x.s[k]).toFixed(3):0).join(',');
    const s='local m=game.Selection:Get()[1] local f=Vector3.new('+f+') if m:IsA("Model") then local c,s=m:GetBoundingBox() m.WorldPivot=c*CFrame.new(s*f) else m.PivotOffset=CFrame.new(m.Size*f) end';
    try{await navigator.clipboard.writeText(s);$('hint').textContent='Copiado. En Roblox: elige la pieza y pégalo en la barra de comandos'}catch(_){prompt('Copia este script',s)}}}

/* ---------- repetir ---------- */
let R={mode:'row',n:4,axis:0,gap:.2,rad:2};
function dropGhost(){if(ghost){sc.remove(ghost);ghost=null}}
/* dónde va cada copia: devuelve la función que transforma un objeto */
function placer(k){const L=selected(),x=boxOf(L);
  if(R.mode==='row'){const step=x.s[R.axis]+R.gap;return d=>{d.pos[R.axis]=r5(d.pos[R.axis]+step*k)}}
  const o=objs[sel],C=V3(o.pv?pivot():[x.c[0]-R.rad,x.c[1],x.c[2]]),m=new THREE.Quaternion().setFromAxisAngle(V3([0,1,0]),k/R.n*Math.PI*2);
  return d=>{d.pos=V3(d.pos).sub(C).applyQuaternion(m).add(C).toArray().map(r5);d.verts=d.verts.map(v=>V3(v).applyQuaternion(m).toArray().map(r5));if(d.pv)d.pv=V3(d.pv).applyQuaternion(m).toArray().map(r5);if(d.rig)d.rig=GRRig.xform(clone(d.rig),m)}}
function preview(){dropGhost();ghost=new THREE.Group();for(let k=1;k<R.n;k++){const f=placer(k);for(const o of selected()){const d={pos:o.pos.slice(),verts:o.verts.map(v=>v.slice()),pv:o.pv&&o.pv.slice()};f(d);
      const m=new THREE.Mesh(new THREE.BufferGeometry(),mat);setGeo(m,triData(Object.assign({},o,{verts:d.verts})));m.position.set(...d.pos);m.visible=!o.hidden;ghost.add(m)}}sc.add(ghost)}
function repeatPanel(){if(!need())return;if(faceTool())setTool('move');
  show('rep','<b>🔁 Repetir</b><div class="g"><button data-m="row">➡ En fila</button><button data-m="ring">⭕ En círculo</button></div>'+
   '<label>Cuántas en total<span id="oN"></span><input type="range" id="rN" min="2" max="24"></label>'+
   '<div data-row class="g3"><button data-a="0">↔ Lado</button><button data-a="1">↕ Arriba</button><button data-a="2">⤢ Fondo</button></div>'+
   '<label data-row>Separación<span id="oG"></span><input type="range" id="rG" min="-0.5" max="3" step="0.05"></label>'+
   '<label data-ring>Radio<span id="oR"></span><input type="range" id="rR" min="0.25" max="8" step="0.25"></label>'+
   '<small data-ring>Si pusiste un punto de giro, ese es el centro del círculo.</small><div class="g"><button class="ok" data-ok>✓ Crear</button><button data-no>✕ Cancelar</button></div>');
  const paint=()=>{pan.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===R.mode));pan.querySelectorAll('[data-a]').forEach(b=>b.classList.toggle('on',+b.dataset.a===R.axis));
    pan.querySelectorAll('[data-row]').forEach(e=>e.style.display=R.mode==='row'?'':'none');pan.querySelectorAll('[data-ring]').forEach(e=>e.style.display=R.mode==='ring'?'':'none');$('oN').textContent=R.n;$('oG').textContent=R.gap.toFixed(2);$('oR').textContent=R.rad;preview()};
  $('rN').value=R.n;$('rG').value=R.gap;$('rR').value=R.rad;
  $('rN').oninput=e=>{R.n=+e.target.value;paint()};$('rG').oninput=e=>{R.gap=+e.target.value;paint()};$('rR').oninput=e=>{R.rad=+e.target.value;paint()};
  pan.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{R.mode=b.dataset.m;paint()});pan.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{R.axis=+b.dataset.a;paint()});
  pan.querySelector('[data-no]').onclick=()=>{close();refresh()};
  pan.querySelector('[data-ok]').onclick=()=>{const L=selected(),F=[];for(let k=1;k<R.n;k++)F.push(placer(k));close();let N=[];for(const f of F)N=N.concat(copyObjs(L,f));
    marks=new Set([...L,...N].map(o=>o.id));sel=objs.indexOf(L[L.length-1]);selFace=-1;refresh();commit();$('hint').textContent='Listo: '+R.n+' en total · pulsa «Agrupar» si quieres que sean una sola'};
  paint()}

/* la barra se actualiza con cada cambio; los paneles se cierran si cambias de selección */
window.GR3Dui=function(){const n=selected().length,face=faceTool();bar.hidden=face;
  $('tMany').classList.toggle('on',many);$('tMag').classList.toggle('on',magnet);$('tPiv').classList.toggle('on',open==='pivot');$('tRep').classList.toggle('on',open==='rep');
  const L=selected(),allLocked=n&&L.every(o=>o.lock),any=objs.some(o=>o.lock);$('tLock').hidden=!n&&!any;$('tLock').textContent=!n?'🔓 Desbloquear todo':allLocked?'🔓 Desbloquear':'🔒 Bloquear';$('tGrp').hidden=n<2;$('tUn').hidden=!selected().some(o=>o.g);
  if(open&&(forIds!==ids()||face)){const p=open==='pivot';close();if(p)buildGizmo()}};
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='g'){e.preventDefault();e.shiftKey?ungroupSel():groupSel()}
  else if((e.ctrlKey||e.metaKey)&&k==='a'){e.preventDefault();selectAll()}
  else if(k==='l'&&!e.ctrlKey&&!e.metaKey)lockSel();
  else if(k==='escape'&&open){close();buildGizmo();refresh()}});
})();
