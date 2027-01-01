/* Game Resources Creator: modo cinemática. Una cámara con sus ◆, todos los personajes en la misma línea de tiempo y la vista de la cámara a pantalla completa. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),V=a=>new THREE.Vector3(...a),f4=n=>+n.toFixed(4),snapT=t=>+(Math.round(t/.05)*.05).toFixed(2),EPS=.026;
let FOV=65,on=false,box=null,time=0,playing=false,t0=0,inView=false,manual=false,free=null,applied='',dirty=0,down=false,model=null,stage=null,pick=null,base={},srcs={},held={},H=3,lastN=0,rowsSig='';
const hint=t=>{$g('hint').textContent=t};
const data=()=>cineData||(cineData={len:6,on:false,at:0,cam:null,keys:[],actors:{},stage:true});
const actors=()=>[...new Set(objs.filter(o=>o.rig&&!o.rig.acc&&!o.hidden&&!(window.GRVeh&&GRVeh.is(o))).map(o=>o.rig.k))];
const nameOf=k=>{const r=GRRig.rootOf(k);return(r.g&&groups[r.g])||GRName.name(r)};
const track=(k,make)=>{const A=data().actors;if(!A[k]&&make)A[k]={len:data().len,loop:false,keys:[]};return A[k]||null};
const src=k=>{if(!srcs[k]||srcs[k].some(s=>!objs.includes(s.o)))srcs[k]=GRRig.source(k);return srcs[k]};
const remember=()=>{const D=data();D.base=D.base||{};for(const k of actors())if(!base[k])base[k]=D.base[k]=D.base[k]||GRRig.localPose(k)};

/* ---------- la cámara ---------- */
const state=(z=1)=>({c:orb.t.toArray().map(f4),th:f4(orb.th),ph:f4(orb.ph),r:f4(orb.r),z});
const posOf=s=>{const n=Math.sin(s.ph);return V([s.c[0]+s.r*n*Math.sin(s.th),s.c[1]+s.r*Math.cos(s.ph),s.c[2]+s.r*n*Math.cos(s.th)])};
const put=s=>{orb.t.fromArray(s.c);orb.th=s.th;orb.ph=s.ph;orb.r=s.r};
const sig=()=>[orb.t.x,orb.t.y,orb.t.z,orb.th,orb.ph,orb.r,data().cam&&data().cam.z].map(v=>f4(v||0)).join();
function camAt(t){const D=data(),K=D.keys;if(!K.length)return D.cam;let i=0;while(i<K.length&&K[i].t<=t)i++;const a=K[Math.max(0,i-1)],b=K[Math.min(K.length-1,i)];if(a===b||t<=a.t)return a;if(t>=b.t)return b;
  const F={suave:['slow','slow'],lin:['lin','lin'],acc:['slow','lin'],dec:['lin','slow'],bounce:['lin','bounce'],elastic:['lin','elastic'],cut:['lin','step']}[a.f||'suave'],u=GRAnim.curve(F[0],F[1],(t-a.t)/(b.t-a.t));const C=V(a.c).lerp(V(b.c),u),d=posOf(a).lerp(posOf(b),u).sub(C),r=Math.max(.1,d.length());
  return{c:C.toArray(),r,ph:Math.acos(Math.max(-1,Math.min(1,d.y/r))),th:Math.atan2(d.x,d.z),z:a.z+(b.z-a.z)*u}}
function camKey(){const D=data(),s=Object.assign({},D.cam,{t:snapT(time)}),old=D.keys.find(k=>Math.abs(k.t-s.t)<EPS);if(old&&old.f)s.f=old.f;else delete s.f;D.keys=D.keys.filter(k=>Math.abs(k.t-s.t)>=EPS);D.keys.push(s);D.keys.sort((a,b)=>a.t-b.t)}
function setZoom(z,fov=FOV){if(cam.zoom===z&&cam.fov===fov)return;cam.zoom=z;cam.fov=fov;cam.updateProjectionMatrix()}
function setView(v){if(v!==inView){inView=v;if(v){free=state();}else if(free)put(free);document.body.classList.toggle('cview',v)}
  if(v){const s=camAt(time);put(s);data().cam={c:s.c.slice(),th:s.th,ph:s.ph,r:s.r,z:s.z||1};setZoom(data().cam.z);applied=sig()}else setZoom(1,50);camUpd();wake()}
function viewCam(){stop();manual=!manual;setView(manual);bar();hint(manual?'Arrastra: girar · clic derecho: mover · rueda: acercar':'')}
/* lleva la cámara a lo que estás viendo ahora y te aparta para que la veas */
function placeCam(){stop();if(manual)return;const D=data();D.cam=state(1);if(D.keys.length)camKey();orb.r=Math.min(60,orb.r*1.8);orb.th+=.6;commit();bar();wake();hint('📍 Cámara puesta')}
/* la cámara: de cine, con carretes que giran, lente con vidrio, visera y luz de grabar */
function camModel(){const g=new THREE.Group(),PI=Math.PI;
  const S=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.38,metalness:.45,emissive:c,emissiveIntensity:.14},o));
  const negro=S(0x2b2735),oscuro=S(0x15131b),metal=S(0xc9c6da,{metalness:.75,roughness:.25}),lila=S(0xb9a6f2,{metalness:.2}),oro=S(0xffcf33,{metalness:.65,roughness:.3});
  const add=(geo,mat,x,y,z,p=g)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m};
  const tubo=(r1,r2,h,mat,x,y,z)=>{const m=add(new THREE.CylinderGeometry(r1,r2,h,32),mat,x,y,z);m.rotation.x=PI/2;return m};
  const redondo=(w,h,d,r,mat,x,y,z)=>{const q=new THREE.Shape(),a=w/2,b=h/2;q.moveTo(-a+r,-b);q.lineTo(a-r,-b);q.quadraticCurveTo(a,-b,a,-b+r);q.lineTo(a,b-r);q.quadraticCurveTo(a,b,a-r,b);q.lineTo(-a+r,b);q.quadraticCurveTo(-a,b,-a,b-r);q.lineTo(-a,-b+r);q.quadraticCurveTo(-a,-b,-a+r,-b);
    const geo=new THREE.ExtrudeGeometry(q,{depth:d-.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.025,bevelSegments:3,curveSegments:8});geo.translate(0,0,-(d-.06)/2);return add(geo,mat,x,y,z)};
  redondo(.46,.46,.72,.11,negro,0,0,0);
  for(const x of[-.262,.262]){add(new THREE.BoxGeometry(.012,.2,.46),lila,x,.02,-.02);for(const z of[-.2,.16])add(new THREE.SphereGeometry(.022,10,8),metal,x*1.03,.02,z)}
  /* carretes */
  const carretes=[];for(const[z,r]of[[-.2,.25],[.25,.19]]){const c=new THREE.Group();c.position.set(0,.25+r,z);g.add(c);carretes.push(c);
    const disco=(rad,ancho,mat,y,zz)=>{const m=add(new THREE.CylinderGeometry(rad,rad,ancho,32),mat,0,y,zz,c);m.rotation.z=PI/2;return m};
    for(const x of[-.065,.065])disco(r,.025,negro,0,0).position.x=x;disco(r*.72,.1,oscuro,0,0);
    const aro=add(new THREE.TorusGeometry(r,.014,8,36),metal,.08,0,0,c);aro.rotation.y=PI/2;disco(r*.2,.18,oro,0,0);
    for(let i=0;i<3;i++){const a=i*PI*2/3;disco(r*.2,.165,oscuro,Math.sin(a)*r*.56,Math.cos(a)*r*.56)}
    add(new THREE.BoxGeometry(.06,r,.06),metal,0,.25+r/2-.02,z)}
  /* lente */
  tubo(.205,.205,.07,metal,0,-.01,.4);tubo(.165,.17,.24,negro,0,-.01,.52);tubo(.185,.185,.08,oscuro,0,-.01,.52);
  for(let i=0;i<24;i++){const a=i*PI/12;add(new THREE.BoxGeometry(.018,.018,.08),metal,Math.cos(a)*.187,-.01+Math.sin(a)*.187,.52).rotation.z=a}
  tubo(.176,.176,.025,oro,0,-.01,.635);
  add(new THREE.CircleGeometry(.14,40),S(0x2a5ccc,{metalness:.9,roughness:.08,emissiveIntensity:.5}),0,-.01,.655);
  add(new THREE.CircleGeometry(.07,32),new THREE.MeshBasicMaterial({color:0x0b1030}),0,-.01,.657);
  add(new THREE.CircleGeometry(.026,16),new THREE.MeshBasicMaterial({color:0xdff4ff}),-.05,.04,.659);
  /* visera: cuatro aletas */
  const q=(pts,mat,p=g)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>pts[i]),3));geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);p.add(m);return m};
  const ch=[[-.23,-.2,.66],[.23,-.2,.66],[.23,.18,.66],[-.23,.18,.66]],gr=[[-.36,-.29,.9],[.36,-.29,.9],[.36,.27,.9],[-.36,.27,.9]],aleta=S(0x1d1a24,{side:THREE.DoubleSide,metalness:.2});
  for(let i=0;i<4;i++){const j=(i+1)%4;q([ch[i],ch[j],gr[j],gr[i]],aleta)}
  g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(gr.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color:0xb9a6f2})));
  /* visor, empuñadura y base */
  redondo(.13,.13,.26,.04,negro,-.31,.13,-.2);tubo(.085,.062,.1,oscuro,-.31,.13,-.38);tubo(.05,.05,.01,metal,-.31,.13,-.055);
  add(new THREE.BoxGeometry(.3,.06,.46),metal,0,-.29,0);const mango=add(new THREE.CylinderGeometry(.065,.055,.34,20),oscuro,0,-.47,-.1);mango.rotation.x=.22;add(new THREE.SphereGeometry(.068,16,10),oro,0,-.64,-.138);
  /* luz de grabar */
  const luz=add(new THREE.SphereGeometry(.06,20,14),new THREE.MeshBasicMaterial({color:0xff3b3b}),.15,.27,.34);
  const halo=add(new THREE.SphereGeometry(.11,20,14),new THREE.MeshBasicMaterial({color:0xff3b3b,transparent:true,opacity:.22,depthWrite:false}),.15,.27,.34);
  /* lo que ve */
  const p=[],c=[[-.85,-.52],[.85,-.52],[.85,.48],[-.85,.48]],caras=[];c.forEach(([x,y],i)=>{const[a,b]=c[(i+1)%4];p.push(0,0,.9,x,y,2.3,x,y,2.3,a,b,2.3);caras.push(0,0,.9,x,y,2.3,a,b,2.3)});
  const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.add(new THREE.LineSegments(gm,new THREE.LineBasicMaterial({color:0xff8f8f,transparent:true,opacity:.75})));
  const gc=new THREE.BufferGeometry();gc.setAttribute('position',new THREE.Float32BufferAttribute(caras,3));g.add(new THREE.Mesh(gc,new THREE.MeshBasicMaterial({color:0xff6b6b,transparent:true,opacity:.06,side:THREE.DoubleSide,depthWrite:false})));
  g.userData={carretes,luz,halo};return g}
/* mientras se reproduce: giran los carretes y parpadea la luz */
function camVive(dt){if(!model)return;const u=model.userData,on_=!playing||performance.now()%900<600;if(playing)u.carretes.forEach((c,i)=>c.rotation.x+=dt*(i?5:3.8));u.luz.visible=u.halo.visible=on_}
/* el mapa de la sala de pruebas como decorado */
function buildStage(){const g=new THREE.Group(),u=H,W=u*7;
  const mesh=(w,h,d,color,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));m.position.set(x,y+h/2,z);g.add(m)};
  mesh(W*2,.1,W*2,0x2a2735,0,-.12,0);for(const[x,z,w,d]of[[0,-W,W*2,u*.3],[0,W,W*2,u*.3],[-W,0,u*.3,W*2],[W,0,u*.3,W*2]])mesh(w,u*.7,d,0x3a3650,x,0,z);
  for(let i=1;i<=4;i++)mesh(u*.9,u*.14*i,u*1.4,i%2?0x8fdcc2:0x6fbfa6,u*(2.2+i*.9),0,u*1.5);mesh(u*2,u*.56,u*1.4,0xb9a6f2,u*7.2-u,0,u*1.5);mesh(u*.6,u*.45,u*.6,0xf7b98b,-u*2.5,0,u*2);mesh(u*.6,u*.8,u*.6,0xf2a9c9,-u*3.4,0,u*2.8);return g}
const dropTree=g=>{if(!g)return;sc.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})};

/* ---------- luz: se elige para toda la toma o cambia desde un segundo, con transición ---------- */
const LIGHT={estudio:{n:'💡 Estudio',bg:0x131117,sky:0xffffff,gr:0x55506a,h:1.7,c:0xffffff,s:2,p:[3,6,4],f:.6},dia:{n:'☀ Día',bg:0x8ecbff,sky:0xdcefff,gr:0x8a7a5c,h:1.9,c:0xfff3d6,s:2.6,p:[2,8,3],f:.4},
  tarde:{n:'🌇 Atardecer',bg:0xf08a5d,sky:0xffc9a3,gr:0x4a3150,h:1.1,c:0xff9a4a,s:2.4,p:[8,2.2,2],f:.3},noche:{n:'🌙 Noche',bg:0x070a18,sky:0xa9bcff,gr:0x2e2a4a,h:1.5,c:0xb8c8ff,s:1.5,p:[-4,7,-3],f:.15}};
let studio=null;
const lamps=()=>{const h=sc.children.find(c=>c.isHemisphereLight),d=sc.children.filter(c=>c.isDirectionalLight);return{h,sun:d[0],fill:d[1]}};
function applyLight(t=time){if(window.GRLuz&&GRLuz.on()&&!GRLuz.cineRules())return;const D=data(),L=lamps();let a=LIGHT[D.light]||LIGHT.estudio,b=a,u=0;
  for(const c of D.lights||[])if(t>=c.t-1e-6){a=mixed(a,b,u);b=LIGHT[c.l];u=Math.min(1,(t-c.t)/1.5)}
  const m=mixed(a,b,u);sc.background.setHex(m.bg);L.h.color.setHex(m.sky);L.h.groundColor.setHex(m.gr);L.h.intensity=m.h;L.sun.color.setHex(m.c);L.sun.intensity=m.s;L.sun.position.set(...m.p);L.fill.intensity=m.f}
function mixed(a,b,u){if(u<=0)return a;if(u>=1)return b;const col=k=>new THREE.Color(a[k]).lerp(new THREE.Color(b[k]),u).getHex(),n=k=>a[k]+(b[k]-a[k])*u;
  return{bg:col('bg'),sky:col('sky'),gr:col('gr'),c:col('c'),h:n('h'),s:n('s'),f:n('f'),p:a.p.map((v,i)=>v+(b.p[i]-v)*u)}}
/* la luz que se ve elegida en este segundo */
const lightNow=()=>{let l=data().light||'estudio';for(const c of data().lights||[])if(time>=c.t-1e-6)l=c.l;return l};
function setLight(l){stop();const D=data(),t=snapT(time);D.lights=(D.lights||[]).filter(c=>Math.abs(c.t-t)>=EPS);
  if(t<EPS)D.light=l;else{D.lights.push({t,l});D.lights.sort((a,b)=>a.t-b.t)}commit();applyLight();bar();wake();hint(LIGHT[l].n+(t<EPS?'':' desde '+t.toFixed(2)+' s'))}
const nextLight=()=>{const K=Object.keys(LIGHT);setLight(K[(K.indexOf(lightNow())+1)%K.length])};

/* ---------- línea de tiempo ---------- */
function poseAll(){applyLight();for(const k of actors()){const A=track(k);if(A&&A.keys.length)GRRig.apply(src(k),GRAnim.sample(A,time))}
  if(GRRig.isOn()){const c=objs.find(o=>o.id===GRRig.cur());if(c&&c.rig&&gz.visible)gz.position.copy(GRRig.joint(c))}}
function go(t){time=Math.max(0,Math.min(data().len,t));poseAll();if(inView)setView(true);bar();wake()}
function stop(){if(!playing)return;playing=false;srcs={};setView(manual);bar()}
function play(){if(playing)return stop();const D=data();if(time>=D.len-.01)time=0;playing=true;srcs={};t0=performance.now()-time*1000;bar()}
/* cuando cambias una pose a mano, queda guardada en este segundo */
function posed(k){if(k===null)return;stop();delete srcs[k];time=snapT(time);const A=track(k,true),now=GRRig.localPose(k);
  if(!A.keys.length&&time>0)A.keys.push({t:0,p:base[k]||now,s:true});
  const q=A.keys.find(x=>Math.abs(x.t-time)<EPS);if(q)q.p=now;else{A.keys.push({t:time,p:now,s:true});A.keys.sort((a,b)=>a.t-b.t)}pick={row:String(k),t:time};setTimeout(bar,0)}
function addPoseKey(){const k=GRRig.isOn()?GRRig.curSkel():null;if(k===null)return hint('Toca primero un personaje');posed(k);commit();bar();hint('◆ Pose guardada en '+time.toFixed(2)+' s')}
function addCamKey(){stop();const D=data();if(!inView&&D.keys.length)D.cam=Object.assign({},camAt(time));camKey();pick={row:'cam',t:snapT(time)};commit();bar();hint('◆ Cámara guardada en '+time.toFixed(2)+' s')}
function delKey(cam_){stop();const D=data();if(cam_){if(!pick||pick.row!=='cam')pick=D.keys.some(k=>Math.abs(k.t-time)<EPS)?{row:'cam',t:snapT(time)}:null}else if(pick&&pick.row==='cam')pick=null;
  if(!pick)return hint('Toca primero un ◆');const far=k=>Math.abs(k.t-pick.t)>=EPS;
  if(pick.row==='cam')D.keys=D.keys.filter(far);else{const A=D.actors[pick.row];if(A){A.keys=A.keys.filter(far);if(!A.keys.length)delete D.actors[pick.row]}}pick=null;commit();go(time)}
/* pega en la cinemática la animación que el personaje ya tiene (si se repite, llena hasta el final) */
function useAnim(){stop();const k=GRRig.isOn()?GRRig.curSkel():null;if(k===null)return hint('Toca primero un personaje');const a=GRRig.rootOf(k).rig.anim;if(!a||!a.keys.length)return hint('Ese personaje no tiene una animación guardada');
  const D=data(),A=track(k,true),start=snapT(time),step=a.len||2;D.len=Math.max(D.len,Math.min(60,Math.ceil(start+step)));
  A.keys=A.keys.filter(x=>x.t<start-EPS);for(let off=start;off<D.len-.01;off+=step){for(const x of a.keys){const t=snapT(off+x.t);if(x.t>step+1e-6||t>D.len+1e-6)continue;A.keys=A.keys.filter(y=>Math.abs(y.t-t)>=EPS);A.keys.push(Object.assign({},x,{t}))}if(!a.loop)break}
  A.keys.sort((x,y)=>x.t-y.t);commit();go(start);hint('🎞 «'+(a.name||'Animación')+'» puesta desde '+start.toFixed(2)+' s')}
function toggleOn(){stop();const D=data();if(D.on){D.on=false;hint('🎥 Cámara desactivada: al reproducir ves tu vista')}else{D.on=true;D.at=snapT(time);if(!D.keys.length)camKey();hint('🎥 Cámara activada desde '+D.at.toFixed(2)+' s')}commit();bar()}

function rows(){const D=data(),sel=GRRig.isOn()?String(GRRig.curSkel()):null,list=[['cam','🎥 Cámara',D.keys]].concat(actors().map(k=>[String(k),'🧍 '+nameOf(k),(track(k)||{}).keys||[]]));
  const R=$g('cnRows'),CR=$g('cnCamRows'),s=JSON.stringify([D.len,D.on,D.at,sel,pick,list.map(([id,n,K])=>[id,n,K.map(k=>k.t)])]);if(s===rowsSig)return;rowsSig=s;R.textContent='';CR.textContent='';const pct=t=>(t/D.len*100).toFixed(2)+'%';
  for(const[id,n,K]of list){const row=document.createElement('div');row.className='row'+(id===sel?' sel':'');row.dataset.row=id;
    const lab=document.createElement('span');lab.textContent=id==='cam'?'':n;const tr=document.createElement('div');tr.className='tr';
    if(id==='cam'&&D.on){const z=document.createElement('s');z.style.left=pct(D.at);z.style.width=pct(Math.max(0,D.len-D.at));tr.appendChild(z)}
    for(const k of K)if(k.t<=D.len+1e-6){const b=document.createElement('b');b.style.left=pct(k.t);if(pick&&pick.row===id&&Math.abs(pick.t-k.t)<EPS)b.className='on';tr.appendChild(b)}
    tr.appendChild(document.createElement('u'));
    const at=e=>{const r=tr.getBoundingClientRect();return snapT(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*data().len)};
    tr.onpointerdown=e=>{e.preventDefault();stop();const r=tr.getBoundingClientRect(),len=data().len,hit=K.find(k=>Math.abs(e.clientX-(r.left+k.t/len*r.width))<9);pick=hit?{row:id,t:hit.t}:null;go(hit?hit.t:at(e));
      /* la fila se vuelve a dibujar al elegir: se sigue arrastrando con la nueva */
      const move=ev=>{const now=box.querySelector('[data-row="'+id+'"] .tr');if(!now)return;const q=now.getBoundingClientRect();go(snapT(Math.max(0,Math.min(1,(ev.clientX-q.left)/q.width))*data().len))},up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up)};
      addEventListener('pointermove',move);addEventListener('pointerup',up)};
    row.append(lab,tr);(id==='cam'?CR:R).appendChild(row)}}
function bar(){if(!on||!box)return;const D=data();rows();const x=(time/D.len*100).toFixed(2)+'%';box.querySelectorAll('.tr u').forEach(u=>u.style.left=x);
  $g('cnPlay').textContent=playing?'⏸':'▶';$g('cnTime').textContent=time.toFixed(2)+' s';if(document.activeElement!==$g('cnLen'))$g('cnLen').value=D.len;
  $g('cnOn').textContent=D.on?'🎥 Cámara activada':'🎥 Activar cámara';$g('cnOn').classList.toggle('on',D.on);$g('cnView').textContent=manual?'✕ Salir de la vista (E)':'👁 E: Ver campo de visión';$g('cnStage').classList.toggle('on',D.stage!==false);$g('cnLight').textContent=LIGHT[lightNow()].n;
  const z=((inView?D.cam:camAt(time)).z||1)*100;if(document.activeElement!==$g('cnZoom'))$g('cnZoom').value=Math.round(z);$g('cnZoomN').textContent=Math.round(z)+'%';
  $g('cnPut').hidden=manual;for(const[id,t]of[['cnMove','move'],['cnRot','rot']])$g(id).classList.toggle('on',tool===t)}
/* lo llama el bucle del modelador en cada cuadro */
function tick(){if(!on)return;const n=performance.now(),dt=Math.min(.05,(n-lastN)/1000||0);lastN=n;const D=data();
  const ed=window.GRCineV&&GRCineV.on;
  if(playing){const prev=time>0?time:-1;time=Math.min(D.len,(n-t0)/1000);if(window.GRSnd)GRSnd.fire(D,prev,time);poseAll();if(time>=D.len)stop();else if(!ed){setView(manual||D.on&&time>=D.at-1e-6);bar();wake()}}
  if(ed){GRCineV.tick();$g('cnCam').hidden=true;return}
  /* caminar por el mapa con el teclado (dentro de la cámara, la mueve a ella) */
  const f=(held.w?1:0)-(held.s?1:0),r=(held.d?1:0)-(held.a?1:0);
  if((f||r)&&!playing){const v=H*1.6*dt,fx=-Math.sin(orb.th),fz=-Math.cos(orb.th);orb.t.x+=(fx*f-fz*r)*v;orb.t.z+=(fz*f+fx*r)*v;camUpd();wake()}
  if(inView&&!playing){if(sig()!==applied){Object.assign(D.cam,state(D.cam.z));applied=sig();dirty=n;wake()}
    else if(dirty&&!down&&!(f||r)&&n-dirty>350){dirty=0;if(D.keys.length){camKey();pick={row:'cam',t:snapT(time)}}commit();bar()}}
  camVive(dt);const s=inView?null:camAt(time);model.visible=!inView;if(s){const p=posOf(s);model.position.copy(p);model.lookAt(V(s.c))}
  stage.visible=D.stage!==false;
  place(s);if(!playing)rows()}
/* dentro de la cámara el editor va arriba a la derecha; fuera, justo encima de ella cuando estás cerca */
function place(s){const E=$g('cnCam');let show=!playing,x,y;if(show&&s){const p=model.position.clone(),d=cam.position.distanceTo(p);p.y+=.9*model.scale.x;p.project(cam);show=d<Math.max(H*6,20)&&Math.abs(p.x)<.95&&Math.abs(p.y)<.95&&p.z<1;x=(p.x+1)/2*innerWidth;y=(1-p.y)/2*innerHeight}
  if(E.hidden===show){E.hidden=!show;if(show){rowsSig='';rows();bar()}}if(!show)return;const w=E.offsetWidth,h=E.offsetHeight,max=box.querySelector('.bot').getBoundingClientRect().top-h-6;
  E.style.left=Math.round(s?Math.max(8,Math.min(innerWidth-w-8,x-w/2)):innerWidth-w-8)+'px';E.style.top=Math.round(s?Math.max(50,Math.min(max,y-h-14)):50)+'px'}

/* ---------- entrar y salir ---------- */
function open(){if(on)return;if(window.GRRig)GRRig.off();if(window.GREquip)GREquip.toggle(false);if(!box)build();on=true;time=0;playing=manual=inView=false;pick=null;base={};srcs={};held={};rowsSig='';
  const L=actors();H=L.length?Math.max(1,boxOf(GRRig.skeleton(L[0])).s[1]):3;remember();const D=data();
  if(!D.cam){const B=L.length?boxOf(L.flatMap(k=>GRRig.skeleton(k))):{c:[0,H/2,0],s:[H,H,H]};D.cam={c:B.c.map(f4),th:0,ph:1.45,r:f4(Math.min(60,Math.max(...B.s)*2.8)),z:1}}
  {const L=lamps();studio={bg:sc.background.getHex(),sky:L.h.color.getHex(),gr:L.h.groundColor.getHex(),h:L.h.intensity,c:L.sun.color.getHex(),s:L.sun.intensity,p:L.sun.position.toArray(),f:L.fill.intensity}}model=camModel();model.scale.setScalar(Math.max(1.3,H*.42));stage=buildStage();sc.add(model,stage);
  const keep=state();put({c:D.cam.c,th:.8,ph:1.15,r:Math.min(60,Math.max(H*4.5,D.cam.r*1.5,10))});box._back=keep;
  box.hidden=false;document.body.classList.add('cine');const top=document.querySelector('.gr-brand');if(top)top.parentElement.classList.add('cnHide');
  sel=-1;marks.clear();setTool('rot');refresh();poseAll();camUpd();bar();wake();hint(L.length?'Toca un personaje para posarlo':'Agrega un personaje con 🎒')}
function close(){if(!on)return;if(window.GRCineV)GRCineV.close();stop();manual=false;setView(false);GRRig.leave();
  for(const k of actors())if(base[k]&&track(k)&&track(k).keys.length)GRRig.apply(GRRig.source(k),base[k]);
  on=false;held={};delete data().base;box.hidden=true;document.body.classList.remove('cine','cview');document.querySelectorAll('.cnHide').forEach(e=>e.classList.remove('cnHide'));
  {const L=lamps(),m=studio;sc.background.setHex(m.bg);L.h.color.setHex(m.sky);L.h.groundColor.setHex(m.gr);L.h.intensity=m.h;L.sun.color.setHex(m.c);L.sun.intensity=m.s;L.sun.position.set(...m.p);L.fill.intensity=m.f}dropTree(model);dropTree(stage);model=stage=null;if(box._back)put(box._back);setZoom(1,50);setTool('move');camUpd();refresh();commit();wake();hint('')}
/* después de Atrás, Rehacer o cambiar de proyecto */
function reloaded(){if(!on)return;srcs={};rowsSig='';remember();const D=data();if(!D.cam)D.cam=state(1);if(inView)setView(true);bar();wake()}

function build(){box=document.createElement('div');box.id='cine';box.hidden=true;
  box.innerHTML='<div class="top"><button id="cnNo">✕ Salir</button><button id="cnPut">📍 Cámara aquí</button><button id="cnBag">🎒 Agregar</button><button id="cnStage">🏟 Mapa</button><button id="cnLight"></button></div>'+
    '<div id="cnCam" hidden><div class="r"><b>🎥 Cámara</b><button id="cnView"></button><button id="cnOn"></button><button id="cnEdit">✎ T: Editar video</button></div><div id="cnCamRows"></div><div class="r"><button id="cnKC">◆ Guardar</button><button id="cnDelC">🗑 ◆</button><span id="cnZoomBox">🔍 <input id="cnZoom" type="range" min="100" max="300" step="5"><b id="cnZoomN"></b></span></div></div>'+
    '<div class="bot"><div class="r"><button id="cnStart">⏮</button><button id="cnPlay">▶</button><span id="cnTime"></span><label>Duración <input id="cnLen" type="number" min="1" max="60" step="1"> s</label><button id="cnMove">✥ Mover</button><button id="cnRot">⟳ Girar</button><button id="cnUndo">↶ Atrás</button><button id="cnKP">◆ Pose</button><button id="cnAnim">🎞 Su animación</button><button id="cnDel">🗑 Borrar ◆</button></div><div id="cnRows"></div></div>';
  document.body.appendChild(box);
  const on_=(id,f)=>$g(id).onclick=e=>{e.currentTarget.blur();f();bar();wake()};
  on_('cnNo',close);on_('cnView',viewCam);on_('cnLight',nextLight);on_('cnEdit',()=>GRCineV.open());on_('cnDelC',()=>delKey(true));on_('cnPut',placeCam);on_('cnOn',toggleOn);on_('cnStage',()=>{data().stage=data().stage===false;commit()});
  on_('cnBag',()=>{stop();manual=false;setView(false);GRMochila.show()});on_('cnStart',()=>{stop();go(0)});on_('cnPlay',play);on_('cnMove',()=>setTool('move'));on_('cnRot',()=>setTool('rot'));
  on_('cnUndo',()=>{stop();undo()});on_('cnKP',addPoseKey);on_('cnKC',addCamKey);on_('cnAnim',useAnim);on_('cnDel',()=>delKey(false));
  $g('cnLen').onchange=e=>{stop();data().len=Math.max(1,Math.min(60,Math.round(+e.target.value)||6));commit();go(Math.min(time,data().len));e.target.blur()};
  $g('cnZoom').oninput=e=>{stop();const D=data(),z=+e.target.value/100;if(inView){D.cam.z=z;setZoom(z);dirty=performance.now();applied=sig()}else{D.cam=Object.assign({},camAt(time),{z});delete D.cam.t;if(D.keys.length)camKey()}bar();wake()};
  $g('cnZoom').onchange=e=>{if(!inView)commit();e.target.blur()}}
function init(){const st=document.createElement('style');st.textContent=
  'body.cine #Rp,body.cine .rail,body.cine #tbar,body.cine #views,body.cine #cp,body.cine #empty,body.cine .cnHide{display:none!important}body.cine #hint{bottom:auto!important;top:52px;left:50%!important}'+
  '#cine{font:12px Inter,system-ui,sans-serif;color:#ece9f4;user-select:none}#cine[hidden],#cine [hidden]{display:none!important}'+
  '#cine button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:9px;padding:8px 10px;cursor:pointer;margin:0;width:auto;height:auto}#cine button.on{background:#b9a6f2;color:#111}#cine #cnNo{background:#f2a9c9;color:#111}#cine #cnPlay{background:#8fdcc2;color:#111;min-width:42px}#cine #cnOn.on{background:#ff6b6b;color:#111}'+
  '#cine .top{position:fixed;z-index:8;left:8px;right:8px;top:8px;display:flex;gap:5px;flex-wrap:wrap;align-items:center}#cnZoomBox{display:flex;align-items:center;gap:5px;margin-left:auto}#cnZoom{width:110px}#cnZoomN{min-width:36px}#cine #cnCam{position:fixed;z-index:9;width:470px;box-sizing:border-box;background:#24212bf5;border:2px solid #ff6b6b;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px}#cnCam b{margin-right:auto}'+
  '#cine #cnView{background:#ffe14d;color:#111}'+
  '#cine .bot{position:fixed;z-index:8;left:8px;right:8px;bottom:8px;background:#24212bf0;border:1px solid #3a3546;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px}#cine .r{display:flex;gap:4px;align-items:center;flex-wrap:wrap}#cnTime{min-width:52px;font-weight:700}#cnLen{width:48px;background:#1b1922;border:1px solid #3a3546;border-radius:6px;color:#fff;padding:5px;font:12px Inter,system-ui,sans-serif}'+
  '.tr{box-sizing:border-box}#cnRows{max-height:96px;overflow-y:auto;overflow-x:hidden}#cnCamRows .row{display:block;height:22px;padding:2px 6px 0}#cnRows .row{display:grid;grid-template-columns:120px 1fr;gap:10px;align-items:center;height:24px;padding-right:12px}#cnRows .row span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}#cnRows .row.sel span{color:#ffe14d}'+
  '.tr{position:relative;height:18px;background:#1b1922;border-radius:5px;cursor:pointer;touch-action:none}.tr b{position:absolute;top:3px;width:11px;height:11px;margin-left:-5px;background:#57e6ff;border:2px solid #111;border-radius:3px;transform:rotate(45deg);box-sizing:border-box}#cine .row[data-row=cam] b{background:#ff6b6b}.tr b.on{background:#ffe14d!important}.tr s{position:absolute;top:0;bottom:0;background:#ff6b6b33;border-left:3px solid #8fdcc2;pointer-events:none}.tr u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#fff;pointer-events:none}';
  document.head.appendChild(st);
  const b=document.createElement('button');b.id='tCine';b.textContent='🎬 Cinemática';b.onclick=()=>open();$g('tbar').appendChild(b);
  addEventListener('keydown',e=>{if(!on||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey){if(k==='d')e.stopImmediatePropagation();return}
    if(!['w','a','s','d','e','t',' ','delete','backspace','m','escape','i','p','g','r','f'].includes(k))return;e.preventDefault();e.stopImmediatePropagation();
    if(window.GRCineV&&GRCineV.on)return GRCineV.key(e,k);if(k==='t')return void(e.repeat||GRCineV.open());
    if(k==='e')return void(e.repeat||viewCam());if(k==='escape'){if(manual)viewCam();return}if(k==='delete'||k==='backspace')return delKey(!!pick&&pick.row==='cam');if(k==='g'||k==='r'){setTool(k==='g'?'move':'rot');return bar()}
    if(k===' ')return void(e.repeat||play());held[k]=true},true);
  addEventListener('keyup',e=>{const k=e.key.toLowerCase();delete held[k]},true);addEventListener('blur',()=>{held={};down=false});
  addEventListener('pointerdown',e=>{if(e.target.id==='gl')down=true},true);addEventListener('pointerup',()=>down=false,true);addEventListener('pointercancel',()=>down=false,true)}
const apiV={LIGHT,setLight,lightNow,data,camAt,camKey,posOf,go,play,stop,fov:FOV,time:()=>time,playing:()=>playing,model:()=>model,changed:()=>{commit();rowsSig='';bar()},
  zoomKey:z=>{const D=data();D.cam=Object.assign({},camAt(time),{z});delete D.cam.t;camKey()}};
window.GRCine={api:apiV,init,open,close,tick,posed,stop,reloaded,on:()=>on,go,play,debug:()=>({time,playing,inView,manual,data:cineData,zoom:cam.zoom,cam:cam.position.toArray()})};
})();
