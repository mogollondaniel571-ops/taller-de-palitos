/* Game Resources Creator: sección Portada (icono y miniatura del juego a partir del modelo). */
(function(){
'use strict';
const C={size:'icon',style:'normal',bg:'#6a5acd',fx:'rays',line:'#ffffff',lw:40,glow:'#ffe14d',gw:40};
let box=null,shotC=null,bgImg=null,cam0=null;
const q=s=>box.querySelector(s),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* acerca la cámara lo justo para que el modelo salga completo */
function frame(){const L=objs.filter(o=>!o.hidden),b=boxOf(L),rad=Math.hypot(...b.s)/2,v=cam.fov*Math.PI/360,h=Math.atan(Math.tan(v)*cam.aspect);orb.t.fromArray(b.c);orb.r=Math.max(1.2,Math.min(60,rad/Math.sin(Math.min(v,h))*1.05))}
function snapShot(){frame();camUpd();const pr=rend.getPixelRatio();rend.setPixelRatio(Math.max(2,pr));fit();const f=shot();rend.setPixelRatio(pr);fit();shotC=f&&GRMochila.trim(f.canvas)}
/* la silueta del modelo pintada de un color */
function tint(src,col){const c=mk(src.width,src.height),x=c.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return c}
function outlined(src,col,t){const c=mk(src.width+t*2,src.height+t*2),x=c.getContext('2d');x.imageSmoothingEnabled=false;
  if(col&&t){const s=tint(src,col),n=Math.max(8,Math.min(48,t*4));for(let i=0;i<n;i++){const a=i/n*Math.PI*2;x.drawImage(s,Math.round(t+Math.cos(a)*t),Math.round(t+Math.sin(a)*t))}}
  x.drawImage(src,t,t);return c}
function background(x,W,H){
  if(bgImg){const k=Math.max(W/bgImg.width,H/bgImg.height),w=bgImg.width*k,h=bgImg.height*k;x.drawImage(bgImg,(W-w)/2,(H-h)/2,w,h);return}
  if(!C.bg)return;const R=Math.hypot(W,H)/2,cx=W/2,cy=H/2,g=x.createRadialGradient(cx,cy*.85,0,cx,cy,R);g.addColorStop(0,C.bg);g.addColorStop(1,'#14121a');x.fillStyle=g;x.fillRect(0,0,W,H);
  if(C.fx==='rays'){x.fillStyle='#ffffff1c';for(let i=0;i<16;i++){const a=i/16*Math.PI*2;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R*1.2,a,a+Math.PI/16);x.fill()}}
  if(C.fx==='stars'){let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle='#fff';for(let i=0;i<60;i++){const px=rnd()*W,py=rnd()*H,r=(rnd()*.008+.003)*H;x.globalAlpha=.35+rnd()*.6;x.beginPath();x.moveTo(px,py-r*2);x.quadraticCurveTo(px,py,px+r*2,py);x.quadraticCurveTo(px,py,px,py+r*2);x.quadraticCurveTo(px,py,px-r*2,py);x.quadraticCurveTo(px,py,px,py-r*2);x.fill()}x.globalAlpha=1}}
function cover(){const W=C.size==='icon'?512:1920,H=C.size==='icon'?512:1080,c=mk(W,H),x=c.getContext('2d');background(x,W,H);
  if(!shotC)return c;let s=shotC;const k=Math.min(W*.74/s.width,H*.74/s.height),w=Math.max(1,Math.round(s.width*k)),h=Math.max(1,Math.round(s.height*k)),px=C.style==='pixel';
  const n=C.size==='icon'?64:160,small=px?n/Math.max(w,h):1,t=mk(Math.max(1,Math.round(w*small)),Math.max(1,Math.round(h*small))),y=t.getContext('2d');y.imageSmoothingEnabled=true;y.imageSmoothingQuality='high';y.drawImage(s,0,0,t.width,t.height);
  if(px){const im=y.getImageData(0,0,t.width,t.height),d=im.data;for(let i=0;i<d.length;i+=4){d[i+3]=d[i+3]>100?255:0;for(let j=0;j<3;j++)d[i+j]=Math.round(d[i+j]/24)*24}y.putImageData(im,0,0)}
  /* contorno: en pixel art se mide en píxeles gordos */
  const edge=C.line&&C.lw?(px?Math.max(1,Math.round(C.lw/40)):Math.max(1,Math.round(C.lw/100*H*.045))):0;
  s=outlined(t,C.line,edge);const up=px?1/small:1,dw=Math.round(s.width*up),dh=Math.round(s.height*up),dx=(W-dw)>>1,dy=(H-dh)>>1;x.imageSmoothingEnabled=!px;
  if(C.glow&&C.gw){const halo=mk(W,H),z=halo.getContext('2d');z.imageSmoothingEnabled=!px;z.shadowColor=C.glow;z.shadowBlur=C.gw/100*H*.12;z.shadowOffsetX=W*2;z.drawImage(tint(s,C.glow),dx-W*2,dy,dw,dh);for(let i=0;i<3;i++)x.drawImage(halo,0,0)}
  x.drawImage(s,dx,dy,dw,dh);return c}
function paint(){for(const k of['size','style','bg','fx','line','glow'])box.querySelectorAll('[data-k="'+k+'"]').forEach(b=>b.classList.toggle('on',b.dataset.v===C[k]&&!(k==='bg'&&bgImg)));
  q('[data-mine]').classList.toggle('on',!!bgImg);const c=cover(),p=q('#cvPrev');p.width=C.size==='icon'?512:960;p.height=C.size==='icon'?512:540;const y=p.getContext('2d');y.imageSmoothingEnabled=C.style!=='pixel';y.drawImage(c,0,0,p.width,p.height)}
function setBg(c){bgImg=c;paint()}
const sw=(k,list)=>'<div class="sw">'+list.map(c=>'<button data-k="'+k+'" data-v="'+c+'" style="background:'+(c||'repeating-conic-gradient(#777 0 25%,#ccc 0 50%) 0/10px 10px')+'" title="'+(c?'Color':'Ninguno')+'"></button>').join('')+'</div>';
const bt=(k,list)=>'<div class="g">'+list.map(([v,t])=>'<button data-k="'+k+'" data-v="'+v+'">'+t+'</button>').join('')+'</div>';
function build(){const st=document.createElement('style');st.textContent=
'#cover{position:fixed;inset:0;z-index:60;background:#14121af2;display:none;font:12px Inter,system-ui,sans-serif;color:#ece9f4}#cover.show{display:flex}'+
'#cover .view{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;padding:20px}#cover canvas{max-width:100%;max-height:100%;border-radius:12px;background:repeating-conic-gradient(#26232e 0 25%,#1b1922 0 50%) 0/24px 24px}'+
'#cover .side{width:290px;overflow-y:auto;background:#24212b;border-left:1px solid #3a3546;padding:12px;display:flex;flex-direction:column;gap:7px}#cover b{font-size:15px}#cover h5{margin:6px 0 0;font-size:11px;letter-spacing:.06em;color:#b9a6f2;text-transform:uppercase}'+
'#cover button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:7px 8px;cursor:pointer;margin:0;width:auto;height:auto}#cover button.on{background:#b9a6f2;color:#111}#cover .ok{background:#8fdcc2;color:#111}'+
'#cover .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));gap:5px}#cover .sw{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}#cover .sw button{height:24px;padding:0}#cover .sw button.on{outline:2px solid #fff;outline-offset:1px}#cover input{width:100%;margin:0}'+
'@media(max-width:700px){#cover{flex-direction:column}#cover .view{flex:none;height:42%;padding:10px}#cover .side{width:auto;flex:1;border-left:0}}';
  document.head.appendChild(st);box=document.createElement('div');box.id='cover';
  box.innerHTML='<div class="view"><canvas id="cvPrev"></canvas></div><div class="side"><b>📸 Portada</b>'+
   '<h5>Formato</h5>'+bt('size',[['icon','Icono'],['wide','Miniatura']])+bt('style',[['normal','Normal'],['pixel','👾 Pixel art']])+
   '<h5>Vista del modelo</h5><div class="g"><button data-turn="-1">⟲ Girar</button><button data-turn="1">Girar ⟳</button><button data-tilt="-1">▲ Desde arriba</button><button data-tilt="1">▼ Desde abajo</button></div>'+
   '<h5>Contorno</h5>'+sw('line',['','#ffffff','#111111','#ffe14d','#ff4d4d','#4fc3ff'])+'<input type="range" id="cvLw" min="5" max="100" title="Grosor del contorno">'+
   '<h5>Resplandor</h5>'+sw('glow',['','#ffffff','#ffe14d','#4fc3ff','#ff5fb0','#5dff8a'])+'<input type="range" id="cvGw" min="5" max="100" title="Fuerza del resplandor">'+
   '<h5>Fondo</h5>'+sw('bg',['','#6a5acd','#1e88e5','#e53935','#43a047','#fb8c00'])+bt('fx',[['none','Liso'],['rays','Rayos'],['stars','Brillos']])+'<div class="g"><button data-mine>🎒 De mi Mochila</button><button data-file>🖼 Mi imagen</button></div><input type="file" accept="image/*" hidden>'+
   '<h5>Guardar</h5><button class="ok" data-dl>⬇ Bajar PNG</button><button data-bag>🎒 Guardar en la Mochila</button><button data-x>✕ Volver al modelo</button><small data-msg></small></div>';
  document.body.appendChild(box);
  box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{C[b.dataset.k]=b.dataset.v;if(b.dataset.k==='bg'||b.dataset.k==='fx')bgImg=null;paint()});
  box.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>{orb.th+=+b.dataset.turn*Math.PI/8;snapShot();paint()});
  box.querySelectorAll('[data-tilt]').forEach(b=>b.onclick=()=>{orb.ph=Math.max(.15,Math.min(2.9,orb.ph+ +b.dataset.tilt*.2));snapShot();paint()});
  q('#cvLw').value=C.lw;q('#cvGw').value=C.gw;q('#cvLw').oninput=e=>{C.lw=+e.target.value;paint()};q('#cvGw').oninput=e=>{C.gw=+e.target.value;paint()};
  q('[data-mine]').onclick=()=>GRMochila.show({useText:'Usar de fondo',use:setBg});
  const file=q('input[type=file]');q('[data-file]').onclick=()=>file.click();
  file.onchange=()=>{const f=file.files[0];file.value='';if(!f)return;const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{setBg(i);URL.revokeObjectURL(u)};i.onerror=()=>q('[data-msg]').textContent='No pude abrir esa imagen.';i.src=u};
  q('[data-dl]').onclick=()=>cover().toBlob(b=>dlf((C.size==='icon'?'icono':'miniatura')+'.png',b));
  q('[data-bag]').onclick=async()=>{try{await GRMochila.save(cover(),'Portada');q('[data-msg]').textContent='Guardada en tu Mochila.'}catch(_){q('[data-msg]').textContent='No se pudo guardar en este navegador.'}};
  q('[data-x]').onclick=close;
  /* los atajos del modelador no actúan con la portada abierta */
  addEventListener('keydown',e=>{if(!box.classList.contains('show')||document.querySelector('#gm.show'))return;e.stopImmediatePropagation();if(e.key==='Escape')close()},true)}
function close(){box.classList.remove('show');orb.th=cam0.th;orb.ph=cam0.ph;orb.r=cam0.r;orb.t.copy(cam0.t)}
function open(){if(!objs.some(o=>!o.hidden)){$('hint').textContent='Primero crea un objeto';return}if(!box)build();cam0={th:orb.th,ph:orb.ph,r:orb.r,t:orb.t.clone()};q('[data-msg]').textContent='';box.classList.add('show');snapShot();paint()}
window.GRCover={open,cover};
})();
