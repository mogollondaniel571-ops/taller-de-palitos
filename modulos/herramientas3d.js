/* Game Resources Creator: barra con Varios, Agrupar, Punto de giro, Imán, Repetir y Portada. */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=
'#tbar,#tpan{position:fixed;z-index:5;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:6px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}'+
'#tbar{top:104px;left:calc((100% - 240px)/2);transform:translateX(-50%);display:flex;gap:5px;flex-wrap:wrap;justify-content:center;width:max-content;max-width:calc(100% - 340px)}'+
'#tpan{left:78px;top:150px;width:236px;max-height:calc(100% - 210px);overflow:auto;display:flex;flex-direction:column;gap:7px;padding:10px}#tbar[hidden],#tpan[hidden]{display:none}'+
'#tbar button,#tpan button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:6px 9px;cursor:pointer;margin:0;width:auto;height:auto;white-space:nowrap}'+
'#tbar button.on,#tpan button.on{background:#b9a6f2;color:#111}#tpan .ok{background:#8fdcc2;color:#111}#tpan .g{display:grid;grid-template-columns:1fr 1fr;gap:5px}#tpan .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}'+
'#tpan label{display:grid;grid-template-columns:1fr auto;gap:2px 6px}#tpan label input{grid-column:1/-1;width:100%;margin:0}#tpan b{font-size:13px}#tpan small{color:#a49fb4;line-height:1.5}#tpan canvas{width:100%;border-radius:8px;background:#1b1922}'+
'#selRect{position:fixed;z-index:6;border:1.5px dashed #ffe14d;background:#ffe14d22;pointer-events:none}.it.in{margin-left:18px}.it.grp i{background:none!important;border:0!important;width:auto!important;font-style:normal;white-space:nowrap}'+
'@media(max-width:820px){#tbar{left:50%;top:100px;max-width:96%}#tpan{left:50%;transform:translateX(-50%);top:auto;bottom:52px;width:min(94%,420px);max-height:40%}}';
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
B('tCov','📸 Portada','Foto del modelo para el icono de tu juego',()=>open==='cov'?(close(),refresh()):coverPanel());

/* ---------- punto de giro ---------- */
function pivotPanel(){if(!need())return;if(faceTool()||tool==='move')setTool('rot');
  show('pivot','<b>📍 Punto de giro</b><small>Elige un lugar, toca el modelo, o arrastra las flechas.</small><div class="g3">'+
  [['0,0,0','Centro'],['0,-1,0','Base'],['0,1,0','Arriba'],['-1,0,0','Izquierda'],['1,0,0','Derecha'],['0,0,1','Frente'],['0,0,-1','Atrás']].map(p=>'<button data-p="'+p[0]+'">'+p[1]+'</button>').join('')+
  '</div><button data-rb>📋 Copiar script para Roblox</button><button class="ok" data-ok>✓ Listo</button>');
  pivotMode=true;buildGizmo();refresh();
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
  return d=>{d.pos=V3(d.pos).sub(C).applyQuaternion(m).add(C).toArray().map(r5);d.verts=d.verts.map(v=>V3(v).applyQuaternion(m).toArray().map(r5));if(d.pv)d.pv=V3(d.pv).applyQuaternion(m).toArray().map(r5)}}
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

/* ---------- portada ---------- */
let C={size:'icon',style:'normal',bg:'#6a5acd'},snap0=null;
function cover(){const W=C.size==='icon'?512:1920,H=C.size==='icon'?512:1080,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  if(C.bg){const g=x.createRadialGradient(W/2,H*.42,0,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,C.bg);g.addColorStop(1,'#14121a');x.fillStyle=g;x.fillRect(0,0,W,H)}
  let s=snap0;if(!s)return c;const k=Math.min(W*.82/s.width,H*.82/s.height),w=Math.max(1,Math.round(s.width*k)),h=Math.max(1,Math.round(s.height*k));
  if(C.style==='pixel'){const n=C.size==='icon'?64:160,p=n/Math.max(w,h),t=document.createElement('canvas');t.width=Math.max(1,Math.round(w*p));t.height=Math.max(1,Math.round(h*p));const y=t.getContext('2d');y.drawImage(s,0,0,t.width,t.height);
    const im=y.getImageData(0,0,t.width,t.height),d=im.data;for(let i=0;i<d.length;i+=4){d[i+3]=d[i+3]>100?255:0;for(let j=0;j<3;j++)d[i+j]=Math.round(d[i+j]/24)*24}y.putImageData(im,0,0);s=t;x.imageSmoothingEnabled=false}
  x.drawImage(s,(W-w)>>1,(H-h)>>1,w,h);return c}
function coverPanel(){const pr=rend.getPixelRatio();rend.setPixelRatio(Math.max(2,pr));fit();const f=shot();rend.setPixelRatio(pr);fit();
  if(!f){$('hint').textContent='Primero crea un objeto';return}snap0=GRMochila.trim(f.canvas);
  show('cov','<b>📸 Portada</b><small>Toma el modelo como lo estás viendo.</small><canvas id="cvPrev"></canvas><div class="g"><button data-s="icon">Icono</button><button data-s="wide">Miniatura</button><button data-y="normal">Normal</button><button data-y="pixel">👾 Pixel art</button></div>'+
   '<div class="g3">'+['#6a5acd','#1e88e5','#e53935','#43a047','#fb8c00',''].map(c=>'<button data-bg="'+c+'" style="background:'+(c||'repeating-conic-gradient(#888 0 25%,#ccc 0 50%) 0/10px 10px')+';height:22px" title="'+(c?'Fondo':'Sin fondo')+'"></button>').join('')+'</div>'+
   '<button class="ok" data-dl>⬇ Bajar PNG</button><button data-bag>🎒 Guardar en la Mochila</button>');
  const paint=()=>{pan.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',b.dataset.s===C.size));pan.querySelectorAll('[data-y]').forEach(b=>b.classList.toggle('on',b.dataset.y===C.style));
    const p=$('cvPrev'),c=cover();p.width=C.size==='icon'?256:320;p.height=C.size==='icon'?256:180;const y=p.getContext('2d');y.imageSmoothingEnabled=C.style!=='pixel';y.drawImage(c,0,0,p.width,p.height)};
  pan.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{C.size=b.dataset.s;paint()});pan.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{C.style=b.dataset.y;paint()});pan.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{C.bg=b.dataset.bg;paint()});
  pan.querySelector('[data-dl]').onclick=()=>cover().toBlob(b=>dlf((C.size==='icon'?'icono':'miniatura')+'.png',b));
  pan.querySelector('[data-bag]').onclick=async()=>{try{await GRMochila.save(cover(),'Portada');$('hint').textContent='Portada guardada en la Mochila'}catch(_){$('hint').textContent='No se pudo guardar en este navegador'}};
  paint()}

/* la barra se actualiza con cada cambio; los paneles se cierran si cambias de selección */
window.GR3Dui=function(){const n=selected().length,face=faceTool();bar.hidden=face;
  $('tMany').classList.toggle('on',many);$('tMag').classList.toggle('on',magnet);$('tPiv').classList.toggle('on',open==='pivot');$('tRep').classList.toggle('on',open==='rep');$('tCov').classList.toggle('on',open==='cov');
  $('tGrp').hidden=n<2;$('tUn').hidden=!selected().some(o=>o.g);
  if(open&&open!=='cov'&&(forIds!==ids()||face)){const p=open==='pivot';close();if(p)buildGizmo()}};
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='g'){e.preventDefault();e.shiftKey?ungroupSel():groupSel()}
  else if((e.ctrlKey||e.metaKey)&&k==='a'){e.preventDefault();selectAll()}
  else if(k==='escape'&&open){close();buildGizmo();refresh()}});
})();
