/* Game Resources Creator: el museo. Tus modelos de la Mochila, cada uno en su pedestal, y tus
   dibujos colgados como cuadros. Caminas, miras, sacas fotos o grabas el recorrido.
   Vive en el Modelador 3D porque usa sus mismas piezas y materiales. */
(function(){
'use strict';
if(window.GRMuseo)return;
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const t=(es,en,pt)=>{const l=leer('tp-lang')||'es';return l==='en'?en:l==='pt'?pt:es};
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
let M=null;

function estilos(){if(document.getElementById('gmu-css'))return;const s=el('style');s.id='gmu-css';s.dataset.fijo='1';s.textContent=
'#gmu{position:fixed;inset:0;z-index:462;background:#0d0c11;font:13px Inter,system-ui,sans-serif;color:#ece9f4;user-select:none}'+
'#gmu canvas{width:100%;height:100%;display:block;touch-action:none;cursor:grab}'+
'#gmu .top{position:absolute;top:12px;left:12px;right:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;pointer-events:none}#gmu .top>*{pointer-events:auto}#gmu .top b{font-size:17px;margin-right:8px}#gmu .top span{flex:1;pointer-events:none}'+
'#gmu button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#26232ee8;border:1px solid #3a3546;border-radius:10px;padding:9px 12px;cursor:pointer;width:auto;height:auto;margin:0}#gmu button:hover{filter:brightness(1.25)}#gmu button.on{background:#b9a6f2;color:#111}'+
'#gmu .ficha{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;padding:10px 12px 10px 18px;background:#26232ef2;border:1px solid #b9a6f2;border-radius:16px;white-space:nowrap;max-width:94vw}#gmu .ficha[hidden]{display:none}#gmu .ficha b{font-size:15px;overflow:hidden;text-overflow:ellipsis;max-width:260px}#gmu .ficha small{color:#a49fb4}'+
'#gmu .ayuda{position:absolute;right:14px;bottom:14px;padding:8px 12px;background:#26232ecc;border-radius:10px;color:#c9c4da;pointer-events:none;line-height:1.6;text-align:right}'+
'#gmu .vacio{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:420px;text-align:center;padding:22px;background:#26232ef2;border:1px solid #b9a6f2;border-radius:16px;line-height:1.7}';
  document.head.appendChild(s)}

/* textura hecha en un lienzo */
function pinta(w,h,fn){const c=el('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=4;return x}
function letrero(nombre,sub){return pinta(512,128,(g,w,h)=>{g.fillStyle='#1c1a22';g.fillRect(0,0,w,h);g.strokeStyle='#d8b35a';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';let px=46;g.font='800 '+px+'px Inter,system-ui,sans-serif';while(px>22&&g.measureText(nombre).width>w-40){px-=2;g.font='800 '+px+'px Inter,system-ui,sans-serif'}
  g.fillText(nombre,w/2,50);g.fillStyle='#b9a6f2';g.font='600 26px Inter,system-ui,sans-serif';g.fillText(sub,w/2,96)})}

/* el material del modelador, copiado: los reflejos de allá no sirven en esta otra pantalla */
function copia(m){let c=M.mats.get(m);if(!c){c=m.clone();c.envMap=null;c.vertexColors=m.vertexColors;M.mats.set(m,c)}return c}
function pieza(o,esp){const d=triData(o,esp),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(d.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(d.C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(d.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(d.U,2));
  d.G.forEach((q,i)=>g.addGroup(q.start,q.count,i));
  const m=new THREE.Mesh(g,d.G.map(q=>copia(matOf(q.t))));const p=o.pos||[0,0,0];m.position.set(esp?-p[0]:p[0],p[1],p[2]);return{m,tris:d.T.length}}
function armar(data){
  if(data.tex)Object.assign(custom,data.tex);
  const g=new THREE.Group();let tris=0;
  for(const o of data.objs||[]){if(o.hidden||o.fx||o.lt||!o.verts||!o.faces)continue;
    try{const a=pieza(o,false);g.add(a.m);tris+=a.tris;if(o.mirror){const b=pieza(o,true);g.add(b.m);tris+=b.tris}}catch(_){}}
  return{g,tris}}

async function juntar(){
  const out=[],cuadros=[];
  if(objs.some(o=>!o.hidden&&!o.fx))try{out.push({nombre:t('En tu mesa','On your desk','Na sua mesa'),data:JSON.parse(snap()),mesa:true})}catch(_){}
  let recs=[];try{recs=await GRMochila.all('library')}catch(_){}
  recs.sort((a,b)=>(b.updated||0)-(a.updated||0));
  for(const r of recs){if(r.m3d){if(out.length<30)try{out.push({nombre:r.name||t('Sin nombre','Untitled','Sem nome'),data:JSON.parse(r.m3d),json:r.m3d})}catch(_){}}
    else if(r.thumb&&cuadros.length<24)cuadros.push(r)}
  return{out,cuadros}}

/* ---------- la sala ---------- */
function sala(items,cuadros){
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x0d0c11);sc.fog=new THREE.Fog(0x0d0c11,16,48);
  sc.add(new THREE.HemisphereLight(0xfff1dc,0x2b2442,1.7));const sol=new THREE.DirectionalLight(0xffffff,1.4);sol.position.set(3,9,5);sc.add(sol);
  const filas=Math.max(Math.ceil(items.length/2),Math.ceil(cuadros.length/2),2),largo=filas*6+10,zc=6-largo/2;
  const plano=(w,h,mat,x,y,z,ry,rx)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;if(rx)m.rotation.x=rx;sc.add(m);return m};
  const madera=pinta(256,256,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=['#5a4232','#634a38','#523c2e'][i%3];g.fillRect(0,i*32,w,32);g.fillStyle='#00000033';g.fillRect(0,i*32,w,2);g.fillRect((i*97)%w,i*32,2,32)}});
  madera.wrapS=madera.wrapT=THREE.RepeatWrapping;madera.repeat.set(3,largo/5);
  plano(14,largo,new THREE.MeshStandardMaterial({map:madera,roughness:.6}),0,0,zc,0,-Math.PI/2);
  const pared=new THREE.MeshStandardMaterial({color:0x3a3548,roughness:.95}),zocalo=new THREE.MeshStandardMaterial({color:0xd8b35a,roughness:.4});
  plano(largo,6,pared,-7,3,zc,Math.PI/2);plano(largo,6,pared,7,3,zc,-Math.PI/2);plano(14,6,pared,0,3,zc-largo/2);plano(14,6,pared,0,3,zc+largo/2,Math.PI);
  for(const x of[-6.98,6.98]){const m=new THREE.Mesh(new THREE.BoxGeometry(.05,.2,largo),zocalo);m.position.set(x,.1,zc);sc.add(m)}
  plano(9,1.7,new THREE.MeshBasicMaterial({map:pinta(1024,192,(g,w,h)=>{g.textAlign='center';g.textBaseline='middle';g.fillStyle='#d8b35a';g.font='800 84px Georgia,serif';g.fillText(t('MI MUSEO','MY MUSEUM','MEU MUSEU'),w/2,h/2-18);g.fillStyle='#c9c4da';g.font='600 32px Inter,system-ui,sans-serif';g.fillText('Game Resources Creator',w/2,h-34)}),transparent:true}),0,4,zc-largo/2+.05);
  const luz=pinta(256,256,(g,w)=>{const d=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);d.addColorStop(0,'rgba(255,236,196,.55)');d.addColorStop(1,'rgba(255,236,196,0)');g.fillStyle=d;g.fillRect(0,0,w,w)});
  const mLuz=new THREE.MeshBasicMaterial({map:luz,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  const marmol=new THREE.MeshStandardMaterial({color:0xe9e4f2,roughness:.35});
  const puestos=items.map((it,i)=>{
    const x=i%2?3.4:-3.4,z=-Math.floor(i/2)*6-2;
    const base=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.3,.9,40),marmol);base.position.set(x,.45,z);base.userData.i=i;sc.add(base);
    const aro=new THREE.Mesh(new THREE.TorusGeometry(1.15,.04,8,48),zocalo);aro.rotation.x=Math.PI/2;aro.position.set(x,.9,z);sc.add(aro);
    plano(4.4,4.4,mLuz,x,.02,z,0,-Math.PI/2);
    const{g,tris}=armar(it.data),bb=new THREE.Box3().setFromObject(g),giro=new THREE.Group();
    if(!bb.isEmpty()){const s=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3()),k=Math.min(2.3/Math.max(s.x,s.z,.001),2.5/Math.max(s.y,.001));
      g.scale.setScalar(k);g.position.set(-c.x*k,-bb.min.y*k,-c.z*k)}
    giro.add(g);giro.position.set(x,.94,z);giro.userData.i=i;sc.add(giro);
    const p=plano(1.7,.43,new THREE.MeshBasicMaterial({map:letrero(it.nombre,tris+' '+t('triángulos','triangles','triângulos'))}),x-Math.sign(x)*1.27,.52,z,x<0?Math.PI/2:-Math.PI/2);p.userData.i=i;
    return{x,z,giro,base,nombre:it.nombre,tris,it}});
  cuadros.forEach((r,i)=>{const lado=i%2?1:-1,z=-Math.floor(i/2)*6-5;
    const marco=new THREE.Mesh(new THREE.BoxGeometry(.12,2.1,3.5),zocalo);marco.position.set(lado*6.92,2.7,z);sc.add(marco);
    const img=new Image(),tx=new THREE.Texture(img);tx.colorSpace=THREE.SRGBColorSpace;img.onload=()=>{tx.needsUpdate=true};img.src=r.png||r.thumb;
    plano(3.2,1.8,new THREE.MeshBasicMaterial({color:0xffffff}),lado*6.855,2.7,z,lado<0?Math.PI/2:-Math.PI/2);
    plano(3.2,1.8,new THREE.MeshBasicMaterial({map:tx,transparent:true}),lado*6.85,2.7,z,lado<0?Math.PI/2:-Math.PI/2)});
  return{sc,puestos,zmin:zc-largo/2+1.2,zmax:zc+largo/2-1.2}}

/* ---------- abrir y cerrar ---------- */
function cerrar(){if(!M)return;const m=M;M=null;cancelAnimationFrame(m.raf);if(m.rec){m.rec.cancelado=true;try{m.rec.stop()}catch(_){}}
  removeEventListener('keydown',m.abajo,true);removeEventListener('keyup',m.arriba,true);removeEventListener('resize',m.medir);
  m.sc&&m.sc.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const c of m.mats.values())c.dispose();
  if(m.rend){m.rend.dispose();m.rend.forceContextLoss()}m.caja.remove();if(window.wake)wake();
  if(location.hash==='#museo')history.replaceState(null,'',location.pathname+location.search)}
const bajar=(url,nombre)=>{const a=el('a');a.href=url;a.download=nombre;document.body.append(a);a.click();a.remove()};

async function abrir(){
  if(M)return;estilos();
  const caja=el('div');caja.id='gmu';caja.setAttribute('role','dialog');caja.setAttribute('aria-label',t('Museo','Museum','Museu'));
  const m=M={caja,mats:new Map(),teclas:{},yaw:0,pitch:-.08,pos:null,meta:null,foco:-1,tour:false,reloj:0,raf:0,rec:null};
  const cv=el('canvas'),top=el('div','','top');caja.append(cv,top);
  top.append(el('b','🏛 '+t('Mi museo','My museum','Meu museu')));
  const boton=(txt,fn)=>{const b=el('button',txt);b.type='button';b.onclick=fn;top.append(b);return b};
  document.body.append(caja);
  const{out,cuadros}=await juntar();if(M!==m)return;
  const ficha=el('div','','ficha');ficha.hidden=true;caja.append(ficha);
  let S,rend;
  try{rend=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'low-power'});rend.setPixelRatio(Math.min(devicePixelRatio||1,1.25));S=sala(out,cuadros)}
  catch(e){console.error(e);caja.append(el('div',t('No pude abrir el museo en este equipo.','Could not open the museum on this computer.','Não consegui abrir o museu neste computador.'),'vacio'));boton('✕ '+t('Cerrar','Close','Fechar'),cerrar);return}
  Object.assign(m,{rend,sc:S.sc,puestos:S.puestos});
  const cam=new THREE.PerspectiveCamera(62,1,.1,80);m.cam=cam;m.pos=new THREE.Vector3(0,2.3,5);
  m.medir=()=>{const w=innerWidth,h=innerHeight;rend.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};m.medir();addEventListener('resize',m.medir);

  function mirar(i){if(!S.puestos.length)return;i=(i+S.puestos.length)%S.puestos.length;const p=S.puestos[i];m.foco=i;
    m.meta={pos:new THREE.Vector3(p.x-Math.sign(p.x)*3.9,2.55,p.z+1.3),yaw:0,pitch:-.17};
    const dx=p.x-m.meta.pos.x,dz=p.z-m.meta.pos.z;m.meta.yaw=Math.atan2(-dx,-dz);
    ficha.textContent='';ficha.hidden=false;ficha.append(el('b',p.nombre),el('small',p.tris+' '+t('triángulos','triangles','triângulos')));
    const b=(txt,fn)=>{const x=el('button',txt);x.type='button';x.onclick=fn;ficha.append(x)};
    b('◀',()=>{parar();mirar(m.foco-1)});b('▶',()=>{parar();mirar(m.foco+1)});
    if(p.it.json)b('➕ '+t('Traer a la mesa','Bring to desk','Levar à mesa'),()=>{const j=p.it.json;cerrar();addModel(j)})}
  const soltar=()=>{m.meta=null;m.foco=-1;ficha.hidden=true};
  function parar(){m.tour=false;bt.classList.remove('on');bt.textContent='▶ '+t('Recorrido','Tour','Passeio');if(m.rec){try{m.rec.stop()}catch(_){}}}
  const bt=boton('▶ '+t('Recorrido','Tour','Passeio'),()=>{if(m.tour)return parar();if(!S.puestos.length)return;m.tour=true;m.reloj=performance.now();bt.classList.add('on');bt.textContent='⏸ '+t('Parar','Stop','Parar');mirar(0)});
  boton('📷 '+t('Foto','Photo','Foto'),()=>{rend.render(S.sc,cam);bajar(cv.toDataURL('image/png'),'museo.png')});
  if(window.MediaRecorder&&cv.captureStream){const br=boton('🎬 '+t('Grabar recorrido','Record tour','Gravar passeio'),()=>{
    if(m.rec||!S.puestos.length)return;
    const mime=['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp9','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
    const rec=new MediaRecorder(cv.captureStream(30),mime?{mimeType:mime,videoBitsPerSecond:8e6}:{}),trozos=[];
    rec.ondataavailable=e=>e.data.size&&trozos.push(e.data);
    rec.onstop=()=>{m.rec=null;br.classList.remove('on');if(rec.cancelado||!trozos.length)return;const tp=rec.mimeType||mime||'video/webm',u=URL.createObjectURL(new Blob(trozos,{type:tp}));bajar(u,'mi-museo'+(tp.includes('mp4')?'.mp4':'.webm'));setTimeout(()=>URL.revokeObjectURL(u),5000)};
    m.pos.set(0,2.3,5);m.yaw=0;m.rec=rec;br.classList.add('on');rec.start();m.tour=true;m.reloj=performance.now();bt.classList.add('on');bt.textContent='⏸ '+t('Parar','Stop','Parar');mirar(0)})}
  top.append(el('span'));boton('✕ '+t('Cerrar','Close','Fechar'),cerrar);
  const ayuda=el('div','','ayuda');ayuda.append(el('div','W A S D / ← ↑ → ↓ · '+t('caminar','walk','andar')),el('div',t('Arrastra para mirar · clic en un modelo para acercarte','Drag to look · click a model to get closer','Arraste para olhar · clique num modelo para chegar perto')));caja.append(ayuda);
  if(!S.puestos.length)caja.append(el('div',t('Todavía no hay modelos. Haz uno y guárdalo con 🎒 Mochila → «Guardar lo que tengo aquí».','No models yet. Make one and save it with 🎒 Backpack → “Save what I have here”.','Ainda não há modelos. Faça um e salve com 🎒 Mochila → «Salvar o que tenho aqui».'),'vacio'));

  /* mirar arrastrando; un clic sin arrastrar elige */
  let ag=null;const ray=new THREE.Raycaster();
  cv.onpointerdown=e=>{ag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,movio:false};cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!ag)return;if(Math.hypot(e.clientX-ag.x0,e.clientY-ag.y0)>6){if(!ag.movio){ag.movio=true;parar();soltar()}m.yaw+=(e.clientX-ag.x)*.005;m.pitch=Math.max(-.9,Math.min(.9,m.pitch+(e.clientY-ag.y)*.004))}ag.x=e.clientX;ag.y=e.clientY};
  cv.onpointerup=e=>{const a=ag;ag=null;if(!a||a.movio)return;ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),cam);
    for(const h of ray.intersectObjects(S.sc.children,true)){let o=h.object;while(o&&o.userData.i===undefined)o=o.parent;if(o){parar();return mirar(o.userData.i)}}};
  cv.onwheel=e=>{e.preventDefault();parar();soltar();const k=-Math.sign(e.deltaY)*.7;m.pos.x+=-Math.sin(m.yaw)*k;m.pos.z+=-Math.cos(m.yaw)*k};
  const CAMINA={w:'f',arrowup:'f',s:'b',arrowdown:'b',a:'i',arrowleft:'i',d:'d',arrowright:'d',shift:'r'};
  m.abajo=e=>{e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();return cerrar()}const k=CAMINA[e.key.toLowerCase()];if(!k)return;e.preventDefault();m.teclas[k]=true;if(k!=='r'){parar();soltar()}};
  m.arriba=e=>{const k=CAMINA[e.key.toLowerCase()];if(k)m.teclas[k]=false};
  addEventListener('keydown',m.abajo,true);addEventListener('keyup',m.arriba,true);

  let antes=performance.now();
  const bucle=ahora=>{if(M!==m)return;m.raf=requestAnimationFrame(bucle);const dt=Math.max(0,Math.min(.05,(ahora-antes)/1000));antes=ahora;
    if(m.tour&&ahora-m.reloj>4200){m.reloj=ahora;if(m.foco>=S.puestos.length-1)parar();else mirar(m.foco+1)}
    if(m.meta){const k=1-Math.pow(.03,dt);m.pos.lerp(m.meta.pos,k);let d=m.meta.yaw-m.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));m.yaw+=d*k;m.pitch+=(m.meta.pitch-m.pitch)*k}
    else{const T=m.teclas,v=(T.r?9:4.5)*dt,f=(T.f?1:0)-(T.b?1:0),l=(T.d?1:0)-(T.i?1:0);
      m.pos.x+=(-Math.sin(m.yaw)*f+Math.cos(m.yaw)*l)*v;m.pos.z+=(-Math.cos(m.yaw)*f-Math.sin(m.yaw)*l)*v;m.pos.y+=(2.3-m.pos.y)*.1;
      /* no se atraviesan los pedestales ni las paredes */
      for(const p of S.puestos){const dx=m.pos.x-p.x,dz=m.pos.z-p.z,r=Math.hypot(dx,dz);if(r<1.7&&r>.001){m.pos.x=p.x+dx/r*1.7;m.pos.z=p.z+dz/r*1.7}}}
    m.pos.x=Math.max(-6,Math.min(6,m.pos.x));m.pos.z=Math.max(S.zmin,Math.min(S.zmax,m.pos.z));
    for(const p of S.puestos)p.giro.rotation.y+=dt*(p===S.puestos[m.foco]?.6:.18);
    cam.position.copy(m.pos);cam.rotation.set(m.pitch,m.yaw,0,'YXZ');rend.render(S.sc,cam)};
  m.raf=requestAnimationFrame(bucle)}
window.GRMuseo={abrir,cerrar,get on(){return!!M}};
if(location.hash==='#museo')addEventListener('load',()=>setTimeout(abrir,900));
})();
