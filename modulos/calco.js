/* Game Resources Creator: calcomanías pegadas sobre los modelos (dibujos listos o tu propia imagen). */
(function(){
'use strict';
const $g=id=>document.getElementById(id),f5=n=>+n.toFixed(5),hint=t=>{$g('hint').textContent=t};
const EMO=['⭐','❤️','🔥','💀','⚡','😀','👑','💎','☢️','🎯','🐾','🍀','🎮','➡️','❌'];
let pan,btn,placing=false,pick='⭐',mine=null;
/* franjas de peligro, placa de número y agujero de bala se dibujan aquí */
const DRAWN={franjas:['🚧 Franjas',x=>{x.fillStyle='#ffd23f';x.fillRect(0,48,256,160);x.fillStyle='#141414';for(let i=-2;i<8;i++){x.beginPath();x.moveTo(i*56,208);x.lineTo(i*56+28,208);x.lineTo(i*56+108,48);x.lineTo(i*56+80,48);x.fill()}x.clearRect(-200,0,200,256);x.clearRect(256,0,200,256)}],
  numero:['🔢 Número',(x,n)=>{x.fillStyle='#fff';x.strokeStyle='#141414';x.lineWidth=16;x.beginPath();x.arc(128,128,112,0,7);x.fill();x.stroke();x.fillStyle='#141414';x.font='900 130px Impact, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n||'7',128,136)}],
  hueco:['🕳️ Agujero',x=>{x.strokeStyle='#1a1512';x.fillStyle='#1a1512';x.lineWidth=5;for(let i=0;i<11;i++){const a=i*.571,r=70+(i*37)%50;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r);x.stroke()}x.beginPath();x.arc(128,128,34,0,7);x.fill();x.strokeStyle='#8d8578';x.lineWidth=9;x.stroke()}]};
function picture(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let ratio=1;
  if(pick==='mine'){if(!mine)return null;const k=Math.min(1,512/Math.max(mine.width,mine.height));c.width=Math.max(1,Math.round(mine.width*k));c.height=Math.max(1,Math.round(mine.height*k));ratio=c.width/c.height;x.drawImage(mine,0,0,c.width,c.height);
    if($g('cxBg').checked){/* quita el color de la esquina desde los bordes, sin tocar lo de adentro */
      const W=c.width,H=c.height,I=x.getImageData(0,0,W,H),D=I.data,ref=[D[0],D[1],D[2]],seen=new Uint8Array(W*H),st=[];
      const push=i=>{if(!seen[i]){seen[i]=1;const p=i*4;if(D[p+3]<10||Math.abs(D[p]-ref[0])+Math.abs(D[p+1]-ref[1])+Math.abs(D[p+2]-ref[2])<60){D[p+3]=0;st.push(i)}}};
      for(let i=0;i<W;i++){push(i);push((H-1)*W+i)}for(let j=0;j<H;j++){push(j*W);push(j*W+W-1)}
      while(st.length){const i=st.pop(),a=i%W,b=(i/W)|0;if(a)push(i-1);if(a<W-1)push(i+1);if(b)push(i-W);if(b<H-1)push(i+W)}x.putImageData(I,0,0)}}
  else if(DRAWN[pick])DRAWN[pick][1](x,$g('cxN').value);
  else{x.font='200px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(pick,128,142)}
  return{url:c.toDataURL('image/png'),ratio}}
/* ---------- geometría: la calcomanía es una malla fina que abraza la superficie ---------- */
const N=16,AIRE=.012,val=id=>+$g(id).value;
const blancos=()=>{sc.updateMatrixWorld(true);const L=[];for(const o of objs)if(!o.hidden&&!o.txt){L.push(o.mesh);if(o.twin)L.push(o.twin)}return L};
function marco(n,angulo,haciaR){const up=Math.abs(n.y)>.9?V3([0,0,-1]):V3([0,1,0]);
  let R=haciaR?haciaR.clone().addScaledVector(n,-haciaR.dot(n)):null;
  if(!R||R.lengthSq()<.01){R=up.cross(n).normalize();const U=n.clone().cross(R),a=angulo*Math.PI/180;R.multiplyScalar(Math.cos(a)).addScaledVector(U,Math.sin(a))}
  R.normalize();return{n,R,U:n.clone().cross(R).normalize()}}
/* lanza un rayo por cada punto de la rejilla y deja el punto donde toca el modelo */
function proyectar(c,F,w,h){const M=blancos(),ray=new THREE.Raycaster(),hondo=Math.max(w,h)*.6+.08,atras=F.n.clone().negate(),P=[];ray.far=hondo*2;
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const p=c.clone().addScaledVector(F.R,(i/N-.5)*w).addScaledVector(F.U,(j/N-.5)*h);
    ray.set(p.clone().addScaledVector(F.n,hondo),atras);const q=ray.intersectObjects(M,false)[0];
    if(!q){P.push(null);continue}
    const m=q.face.normal.clone().transformDirection(q.object.matrixWorld);if(m.dot(atras)>0)m.negate();
    P.push({p:q.point.clone().addScaledVector(m,AIRE),d:q.distance,plano:m.dot(F.n)>.999&&Math.abs(q.distance-hondo)<.002})}
  return P}
/* despegar: la esquina de arriba a la derecha se enrolla */
function enrollar(p,s,t,F,w,h,cuanto){if(!cuanto)return p;const q=((1-s)+(1-t))/2;if(q>=cuanto)return p;
  const D=F.R.clone().multiplyScalar(w).addScaledVector(F.U,h),L=D.length()/2;D.normalize();
  const d=(cuanto-q)*L*2,r=Math.max(.03,L*.11),a=Math.min(Math.PI,d/r),pasa=Math.max(0,d-Math.PI*r);
  return p.clone().addScaledVector(D,r*Math.sin(a)-pasa-d).addScaledVector(F.n,r*(1-Math.cos(a)))}
/* vértices, caras y coordenadas de la imagen, relativos al punto c */
function armar(P,c,F,w,h,tex,cuanto,espejo){
  const verts=[],faces=[],idx=new Map(),cel=Math.max(w,h)/N,plano=!cuanto&&P.every(q=>q&&q.plano),paso=plano?N:1;
  const uv=(i,j)=>[espejo?1-i/N:i/N,j/N];
  const vert=(i,j)=>{const k=j*(N+1)+i;if(!idx.has(k)){idx.set(k,verts.length);verts.push(enrollar(P[k].p,i/N,j/N,F,w,h,cuanto).clone().sub(c).toArray().map(f5))}return idx.get(k)};
  for(let j=0;j<N;j+=paso)for(let i=0;i<N;i+=paso){const e=[[i,j],[i+paso,j],[i+paso,j+paso],[i,j+paso]],q=e.map(([a,b])=>P[b*(N+1)+a]);
    if(q.some(x=>!x))continue;const ds=q.map(x=>x.d);if(!plano&&Math.max(...ds)-Math.min(...ds)>Math.max(cel*3.5,.07))continue;
    faces.push({v:e.map(([a,b])=>vert(a,b)),c:[1,1,1],t:tex,uv:e.map(([a,b])=>uv(a,b))})}
  return{verts,faces}}
const texturaDe=img=>{let n=0;for(let i=0;i<img.url.length;i+=7)n=(n*31+img.url.charCodeAt(i))>>>0;const id='cal'+n.toString(36)+img.url.length.toString(36);custom[id]={url:img.url,txt:true};return id};
function crear(host,c,F,h,ratio,tex,espejo){
  const w=h*ratio,g=armar(proyectar(c,F,w,h),c,F,w,h,tex,0,espejo);if(!g.faces.length)return null;
  const t=addObj({type:'text',pos:c.toArray().map(f5),verts:g.verts,faces:g.faces,txt:{dec:true,grid:true,h,ratio,tex,espejo:!!espejo},nm:'Calcomanía'});
  recordar(t,F);GRText.stick(host,t,'Calcomanía');pop(t);return t}
const recordar=(t,F)=>{t.txt.n=F.n.toArray().map(f5);t.txt.R=F.R.toArray().map(f5)};
function pop(t){const m=t.mesh,t0=performance.now();
  const paso=a=>{const k=Math.min(1,(a-t0)/260);m.scale.setScalar(1+Math.sin(k*Math.PI)*.18);wake();if(k<1&&objs.includes(t))requestAnimationFrame(paso);else m.scale.setScalar(1)};requestAnimationFrame(paso)}
/* el plano que parte el modelo por la mitad, para «en espejo» */
function mitad(o){const L=o.rig?objs.filter(q=>q.rig&&q.rig.k===o.rig.k&&!q.txt):o.g?objs.filter(q=>q.g===o.g&&!q.txt):[o];return boxOf(L.length?L:[o]).c[0]}
function place(o,point,normal){const img=picture();if(!img)return hint('Primero elige tu imagen');
  const n=normal.clone().normalize(),F=marco(n,val('cxR')),h=val('cxT'),tex=texturaDe(img),t=crear(o,point.clone(),F,h,img.ratio,tex,false);
  if(!t)return hint('Ahí no se puede pegar');
  let dos=false;
  if($g('cxM').checked){const x=mitad(o);if(Math.abs(point.x-x)>h*img.ratio*.4){
    const p2=point.clone();p2.x=2*x-p2.x;const n2=n.clone();n2.x=-n2.x;const ray=new THREE.Raycaster(p2.clone().addScaledVector(n2,.5),n2.clone().negate(),0,1.5),q=ray.intersectObjects(blancos(),false)[0];
    if(q){const host=q.object.userData.o;const m=q.face.normal.clone().transformDirection(q.object.matrixWorld);if(m.dot(n2)<0)m.negate();const R=F.R.clone();R.x=-R.x;R.negate();
      dos=!!crear(host,q.point.clone(),marco(m,0,R),h,img.ratio,tex,true)}}}
  elegir(t);commit();hint(dos?'🏷️ Dos calcomanías pegadas':'🏷️ Calcomanía pegada')}
function elegir(t){solo=null;marks=new Set([t.id]);sel=objs.indexOf(t);selFace=-1;setTool('move');refresh()}
const marcada=()=>{const o=objs[sel];return o&&o.txt&&o.txt.grid?o:null};
/* saca hacia dónde mira y cómo está girada, a partir de su forma (aunque la hayan movido o girado) */
function frameDe(t){const n=new THREE.Vector3(),R=new THREE.Vector3();
  if(t.txt.peel&&t.txt.n)return marco(V3(t.txt.n),0,V3(t.txt.R));
  for(const f of t.faces){const v=f.v.map(i=>V3(t.verts[i])),e1=v[1].clone().sub(v[0]),e2=v[3].clone().sub(v[0]);n.add(e1.clone().cross(e2).normalize());R.add(e1.normalize())}
  return marco(n.normalize(),0,R)}
/* vuelve a pegarla (al moverla, cambiarle el tamaño o despegarla) sin crear otra */
function rehacer(t,c,F,h,P){const w=h*t.txt.ratio,g=armar(P||proyectar(c,F,w,h),c,F,w,h,t.txt.tex,t.txt.peel||0,t.txt.espejo);if(!g.faces.length)return false;
  t.verts=g.verts;t.faces=g.faces;t.pos=c.toArray().map(f5);t.txt.h=h;recordar(t,F);delete t.pv;rebuild(t);return true}

/* ---------- vista previa que sigue al mouse ---------- */
let fantasma=null,ultimo=null,pendiente=false;
function quitarFantasma(){if(!fantasma)return;sc.remove(fantasma);fantasma.geometry.dispose();fantasma.material.map.dispose();fantasma.material.dispose();fantasma=null;wake()}
function golpe(e){const r=$g('gl').getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);
  const h=ray.intersectObjects(blancos(),false)[0];if(!h)return null;const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(n.dot(ray.ray.direction)>0)n.negate();return{o:h.object.userData.o,p:h.point,n}}
function previa(){if(pendiente)return;pendiente=true;requestAnimationFrame(()=>{pendiente=false;if(!placing||!ultimo)return quitarFantasma();
  const q=golpe(ultimo),img=picture();if(!q||!img)return quitarFantasma();
  const F=marco(q.n,val('cxR')),h=val('cxT'),w=h*img.ratio,g=armar(proyectar(q.p,F,w,h),q.p,F,w,h,'x',0,false),pos=[],uvs=[];
  for(const f of g.faces)for(const k of[0,1,2,0,2,3]){pos.push(...g.verts[f.v[k]]);uvs.push(...f.uv[k])}
  if(!fantasma||fantasma.userData.url!==img.url){quitarFantasma();const im=new Image();im.src=img.url;const tx=new THREE.Texture(im);im.onload=()=>{tx.needsUpdate=true;wake()};tx.colorSpace=THREE.SRGBColorSpace;
    fantasma=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide}));fantasma.userData.url=img.url;fantasma.renderOrder=800;sc.add(fantasma)}
  fantasma.geometry.dispose();const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));fantasma.geometry=G;fantasma.position.copy(q.p);wake()})}
function waiting(v){placing=v;const b=$g('cxGo');b.textContent=v?'✕ Cancelar':'👆 Pegar';b.classList.toggle('on',v);if(!v)quitarFantasma()}
function rueda(e){if(!placing||e.target!==$g('gl'))return;e.preventDefault();e.stopImmediatePropagation();const d=Math.sign(e.deltaY||e.deltaX);
  if(e.shiftKey){let a=val('cxR')-d*10;if(a>180)a-=360;if(a<-180)a+=360;$g('cxR').value=a}else $g('cxT').value=Math.max(.1,Math.min(3,val('cxT')*(d<0?1.12:.89)));previa()}

/* ---------- arrastrar una ya pegada ---------- */
let arr=null;
function down(e){if(e.target!==$g('gl')||e.button!==0)return;
  if(placing){e.preventDefault();e.stopImmediatePropagation();const q=golpe(e);if(!q)return hint('Toca sobre un modelo');waiting(false);place(q.o,q.p,q.n);return}
  if(tool!=='move'||e.shiftKey)return;
  const r=$g('gl').getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);
  if(gz.visible&&ray.intersectObjects(hitm,false).length)return;
  sc.updateMatrixWorld(true);const h=ray.intersectObjects(objs.filter(o=>!o.hidden).map(o=>o.mesh),false)[0],t=h&&h.object.userData.o;
  if(!t||!t.txt||!t.txt.grid||t.lock)return;
  e.preventDefault();e.stopImmediatePropagation();arr={t,x:e.clientX,y:e.clientY,movio:false,R:frameDe(t).R,host:null,pos:t.pos.slice()};elegir(t)}
function move(e){
  if(placing){ultimo={clientX:e.clientX,clientY:e.clientY};if(e.target===$g('gl'))previa();else quitarFantasma();return}
  if(!arr)return;e.stopImmediatePropagation();
  if(!arr.movio&&Math.hypot(e.clientX-arr.x,e.clientY-arr.y)<5)return;arr.movio=true;
  const q=golpe(e);if(!q)return;if(rehacer(arr.t,q.p.clone(),marco(q.n,0,arr.R),arr.t.txt.h)){arr.host=q.o;refresh()}}
function soltar(e){if(!arr)return;e.stopImmediatePropagation();const a=arr;arr=null;if(!a.movio)return;
  if(a.host){delete a.t.rig;delete a.t.g;a.t.kind=undefined;GRText.stick(a.host,a.t,'Calcomanía')}elegir(a.t);commit()}
function cambiarElegida(){const t=marcada();if(!t||placing)return;const F=frameDe(t);if(rehacer(t,V3(t.pos),F,val('cxT'))){refresh()}}
function girarElegida(){const t=marcada();if(!t||placing)return;const F=frameDe(t),a=(val('cxR')-(girarElegida.a||0))*Math.PI/180;girarElegida.a=val('cxR');
  F.R.multiplyScalar(Math.cos(a)).addScaledVector(F.U,Math.sin(a));if(rehacer(t,V3(t.pos),marco(F.n,0,F.R),t.txt.h))refresh()}

/* ---------- despegar ---------- */
let pelando=false;
function base(t){const viejo=t.txt.peel||0;const F=frameDe(t),c=V3(t.pos),w=t.txt.h*t.txt.ratio;return{F,c,P:proyectar(c,F,w,t.txt.h),viejo}}
function ponerPeel(t,B,v){t.txt.peel=v;return rehacer(t,B.c,B.F,t.txt.h,B.P)}
function deslizarPeel(){const t=marcada();if(!t)return hint('Elige una calcomanía');const k=t.id+'|'+t.pos+'|'+t.txt.h;if(deslizarPeel.k!==k){deslizarPeel.k=k;deslizarPeel.B=base(t)}ponerPeel(t,deslizarPeel.B,val('cxP')/100);refresh()}
function animar(grabar){const t=marcada();if(!t)return hint('Elige una calcomanía');if(pelando)return;pelando=true;
  const B=base(t),fin=t.txt.peel||0,t0=performance.now(),DUR=2600;let rec=null;const trozos=[];
  if(grabar&&window.MediaRecorder){const tipo=['video/mp4;codecs=avc1','video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
    if(tipo){rec=new MediaRecorder($g('gl').captureStream(30),{mimeType:tipo,videoBitsPerSecond:8e6});rec.ondataavailable=e=>{if(e.data.size)trozos.push(e.data)};
      rec.onstop=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob(trozos,{type:tipo.split(';')[0]}));a.href=u;a.download='despegar.'+(tipo.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(u),20000)};rec.start()}}
  const paso=a=>{const k=Math.min(1,(a-t0)/DUR);if(!objs.includes(t)){pelando=false;if(rec)rec.stop();return}
    const v=k<.15?0:k<.8?(k-.15)/.65:1;ponerPeel(t,B,v*v*(3-2*v));wake();
    if(k<1)requestAnimationFrame(paso);else{if(rec)rec.stop();setTimeout(()=>{ponerPeel(t,B,fin);pelando=false;refresh()},600)}};
  requestAnimationFrame(paso)}

/* ---------- dibujar la tuya o traerla de Sprites ---------- */
function usarMia(c){const im=new Image();im.onload=()=>{mine=im;$g('cxBg').checked=false;choose('mine');if(!placing&&objs.some(o=>!o.txt&&!o.hidden))waiting(true)};im.src=c.toDataURL()}
function recortar(c){const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,e=-1,f=-1;
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>20){a=Math.min(a,i);e=Math.max(e,i);b=Math.min(b,j);f=Math.max(f,j)}
  if(e<0)return null;const o=document.createElement('canvas');o.width=e-a+1;o.height=f-b+1;o.getContext('2d').drawImage(c,a,b,o.width,o.height,0,0,o.width,o.height);return o}
function dibujar(){const v=document.createElement('div');v.id='cxDib';
  v.innerHTML='<div><header><b>✏️ Dibujar</b><button type="button" data-x>✕ Cerrar</button></header><canvas width="384" height="384"></canvas><p class="col">'+['#141414','#ffffff','#e5484d','#ff9a3c','#ffd23f','#46c46a','#3e8ef7','#a56cf0','#f2a9c9','#8a5a2b'].map(c=>'<button type="button" data-k="'+c+'" style="background:'+c+'"></button>').join('')+'<input type="color" value="#141414"></p><p><input type="range" min="3" max="60" value="16" aria-label="Grosor"><button type="button" data-b>🧽 Borrar</button><button type="button" data-u>↶ Atrás</button><button type="button" data-n>🗑 Vaciar</button><button type="button" data-ok>✓ Usar</button></p></div>';
  document.body.append(v);const c=v.querySelector('canvas'),x=c.getContext('2d',{willReadFrequently:true}),hist=[];let color='#141414',goma=false,dib=false,ant;
  const pto=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
  const linea=(a,b)=>{x.globalCompositeOperation=goma?'destination-out':'source-over';x.strokeStyle=color;x.lineWidth=+v.querySelector('[type=range]').value;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(...a);x.lineTo(b[0]+.01,b[1]);x.stroke()};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);hist.push(x.getImageData(0,0,384,384));if(hist.length>30)hist.shift();dib=true;ant=pto(e);linea(ant,ant)};
  c.onpointermove=e=>{if(!dib)return;const p=pto(e);linea(ant,p);ant=p};c.onpointerup=c.onpointercancel=()=>dib=false;
  const pinta=k=>{color=k;goma=false;v.querySelector('[data-b]').classList.remove('on')};
  v.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>pinta(b.dataset.k));v.querySelector('[type=color]').oninput=e=>pinta(e.target.value);
  v.querySelector('[data-b]').onclick=e=>{goma=!goma;e.target.classList.toggle('on',goma)};v.querySelector('[data-u]').onclick=()=>{const d=hist.pop();if(d)x.putImageData(d,0,0)};
  v.querySelector('[data-n]').onclick=()=>{hist.push(x.getImageData(0,0,384,384));x.clearRect(0,0,384,384)};v.querySelector('[data-x]').onclick=()=>v.remove();
  v.querySelector('[data-ok]').onclick=()=>{const o=recortar(c);if(!o)return;v.remove();usarMia(o)};v.addEventListener('keydown',e=>e.stopPropagation())}
async function deSprites(){let d=null;try{d=JSON.parse(localStorage.getItem('gr-pixel'))}catch(_){}
  if(!d||!d.frames||!d.frames.length)return hint('No hay dibujos en Sprites');
  const im=new Image();im.src=d.frames[d.cur]||d.frames[0];try{await im.decode()}catch(_){return hint('No pude abrir ese dibujo')}
  const c=document.createElement('canvas');c.width=c.height=384;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(im,0,0,384,384);
  const o=recortar(c);if(!o)return hint('Ese dibujo está vacío');usarMia(o)}

function choose(k){pick=k;pan.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c===k));$g('cxNl').hidden=k!=='numero';$g('cxBl').hidden=k!=='mine';if(placing)previa()}
function toggle(v){pan.hidden=!v;btn.classList.toggle('on',v);if(!v&&placing)waiting(false)}
function init(){const st=document.createElement('style');st.textContent='#cxPan{position:fixed;left:86px;top:62px;z-index:56;width:250px;max-height:calc(100vh - 80px);overflow:auto;display:flex;flex-direction:column;gap:7px;padding:12px;background:#24212b;border:1px solid #3a3546;border-radius:12px;color:#ece9f4;font:13px Inter,system-ui,sans-serif}#cxPan[hidden],#cxPan [hidden]{display:none}#cxPan .gr{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}#cxPan button,#cxDib button{font:700 12.5px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:8px;padding:7px 4px;cursor:pointer;margin:0;width:auto;height:auto}#cxPan .gr button{font-size:18px}#cxPan .d{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;flex:none}#cxPan .dos{grid-template-columns:1fr 1fr}#cxPan button.on,#cxDib button.on{background:#b9a6f2;color:#111}#cxPan #cxGo,#cxDib [data-ok]{background:#8fdcc2;color:#111;padding:9px 12px}#cxPan label{display:flex;align-items:center;justify-content:space-between;gap:8px}#cxPan input[type=range]{flex:1}#cxPan #cxN{width:64px;background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:8px;padding:6px}#cxDib{position:fixed;inset:0;z-index:2147481800;background:#0b0a0ecc;display:grid;place-items:center}#cxDib>div{background:#24212b;border:1px solid #3a3546;border-radius:14px;padding:12px;color:#ece9f4;font:13px Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:8px;align-items:center}#cxDib header,#cxDib p{display:flex;gap:6px;align-items:center;margin:0;width:100%;justify-content:center}#cxDib header b{margin-right:auto;font-size:16px}#cxDib canvas{width:min(384px,80vw,55vh);aspect-ratio:1;border-radius:10px;touch-action:none;cursor:crosshair;background:conic-gradient(#ddd 25%,#fff 0 50%,#ddd 0 75%,#fff 0) 0 0/24px 24px}#cxDib .col button{width:26px;height:26px;padding:0}#cxDib input[type=color]{width:34px;height:28px;border:0;background:none;padding:0}';document.head.appendChild(st);
  pan=document.createElement('div');pan.id='cxPan';pan.hidden=true;
  pan.innerHTML='<b>🏷️ Calcomanías</b><div class="gr">'+EMO.map(e=>'<button data-c="'+e+'">'+e+'</button>').join('')+'</div><div class="d">'+Object.entries(DRAWN).map(([k,v])=>'<button data-c="'+k+'">'+v[0]+'</button>').join('')+'</div><div class="d"><button data-c="mine">🖼️ Mi imagen</button><button id="cxDr">✏️ Dibujar</button><button id="cxSp">👾 Sprites</button></div><input id="cxF" type="file" accept="image/*" hidden><label id="cxBl" hidden>Quitar el fondo<input id="cxBg" type="checkbox"></label><label id="cxNl" hidden>Número<input id="cxN" maxlength="3" value="7"></label><label>Tamaño<input id="cxT" type="range" min="0.1" max="3" step="0.01" value="0.6"></label><label>Girar<input id="cxR" type="range" min="-180" max="180" step="5" value="0"></label><label>🪞 En espejo<input id="cxM" type="checkbox"></label><button id="cxGo">👆 Pegar</button><label>🩹 Despegar<input id="cxP" type="range" min="0" max="100" value="0"></label><div class="d dos"><button id="cxPa">▶ Despegar</button><button id="cxPv">⬇ Video</button></div><button id="cxX">✕ Cerrar</button>';
  document.body.appendChild(pan);
  pan.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(b.dataset.c==='mine')return $g('cxF').click();choose(b.dataset.c)});
  $g('cxF').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const url=URL.createObjectURL(f),im=new Image();im.onload=()=>{mine=im;choose('mine');URL.revokeObjectURL(url)};im.onerror=()=>hint('No pude abrir esa imagen');im.src=url};
  $g('cxDr').onclick=dibujar;$g('cxSp').onclick=deSprites;
  $g('cxGo').onclick=()=>{if(!placing&&!objs.some(o=>!o.txt&&!o.hidden))return hint('Primero crea un modelo');waiting(!placing)};
  $g('cxT').addEventListener('input',cambiarElegida);$g('cxT').addEventListener('change',()=>{if(marcada()&&!placing)commit()});
  $g('cxR').addEventListener('pointerdown',()=>girarElegida.a=val('cxR'));$g('cxR').addEventListener('input',girarElegida);$g('cxR').addEventListener('change',()=>{if(marcada()&&!placing)commit()});
  $g('cxP').addEventListener('input',deslizarPeel);$g('cxP').addEventListener('change',()=>{if(marcada())commit()});
  $g('cxPa').onclick=()=>animar(false);$g('cxPv').onclick=()=>animar(true);
  $g('cxX').onclick=()=>toggle(false);pan.addEventListener('keydown',e=>e.stopPropagation());
  addEventListener('pointerdown',down,true);addEventListener('pointermove',move,true);addEventListener('pointerup',soltar,true);addEventListener('pointercancel',soltar,true);addEventListener('wheel',rueda,{capture:true,passive:false});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&placing){e.stopImmediatePropagation();waiting(false)}},true);
  btn=document.createElement('button');btn.id='tCalco';btn.textContent='🏷️ Calcomanía';btn.onclick=()=>toggle(pan.hidden);$g('tbar').appendChild(btn);choose(pick)}
window.GRDecal={init,toggle,choose,place};
})();
