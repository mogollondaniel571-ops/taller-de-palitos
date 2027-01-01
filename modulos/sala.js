/* Game Resources Creator: sala de pruebas. Maneja tu personaje con sus animaciones y lo que lleva puesto.
   Trabaja con copias de las piezas: no cambia nada de tu escena. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z),Qt=()=>new THREE.Quaternion();
/* el orden es la prioridad: si hay varias a la vez, manda la de más arriba que tenga animación */
const SLOTS={jump:['Saltar',' '],crouch:['Agacharse','c'],run:['Correr','shift'],walk:['Caminar','w'],back:['Caminar atrás','s'],right:['Lado derecho','d'],left:['Lado izquierdo','a'],idle:['Quieto',null]};
const ORDER=['crouch','run','walk','jump','back','right','left','idle'],ARROW={walk:'arrowup',back:'arrowdown',left:'arrowleft',right:'arrowright'};
/* combate: 4 ataques (pegan al frente) y 4 poderes (pegan alrededor, con recarga). Los usas tú y también los enemigos */
const COMBAT={atk1:['Ataque 1','z'],atk2:['Ataque 2','x'],atk3:['Ataque 3','v'],atk4:['Ataque 4','b'],pow1:['Poder 1','r'],pow2:['Poder 2','t'],pow3:['Poder 3','y'],pow4:['Poder 4','g']},RECHARGE=3;
let cool={};
const DEF=Object.fromEntries(Object.entries({...SLOTS,...COMBAT}).filter(([,v])=>v[1]).map(([k,v])=>[k,v[1]]));
let bind=Object.assign({},DEF),ids={},binding=null;
try{Object.assign(bind,JSON.parse(localStorage.getItem('gr-sala-teclas'))||{})}catch(_){}
for(const s in COMBAT)if(Object.keys(bind).some(o=>o!==s&&!COMBAT[o]&&bind[o]===bind[s]))bind[s]='';
const saveKeys=()=>{try{localStorage.setItem('gr-sala-teclas',JSON.stringify(bind))}catch(_){}};
const keyName=k=>k===' '?'Espacio':k==='shift'?'Shift':k.startsWith('arrow')?{arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→'}[k]:k.toUpperCase();
const held=a=>!!(keys[bind[a]]||ARROW[a]&&keys[ARROW[a]]&&!Object.values(bind).includes(ARROW[a]));
let box,cv,R,S,cam,on=false,raf=0,last=0,ch=null,keys={},joy=null,yaw=0,pitch=.25,dist=14,run=false,slow=false,action=null,state='idle',st=0,from=null,blend=1,shown=null,solids=[],mine=[],cars=[],car=null,cones=[],looked=0,unit=5,fxs=[],luz=null,parts=null,hemi=null,sun=null,lamps=[],light='estudio';
const hint=t=>{$g('hint').textContent=t};
const skels=()=>[...new Set(objs.filter(o=>o.rig&&!o.rig.acc&&!o.hidden&&!(window.GRVeh&&GRVeh.is(o))).map(o=>o.rig.k))];
const rootRig=()=>GRRig.rootOf(ch.k).rig;
const anims=()=>{const r=rootRig();return[r.anim,...(r.lib||[])].filter(a=>a&&a.keys&&a.keys.length)};
const named=(a,i)=>a.name||'Animación '+(i+1);
const slotId=s=>String((rootRig().slots||{})[s]||'');
/* la animación del ID que pusiste en esa acción (solo esas se reproducen) */
function slotAnim(s){const r=ids[slotId(s)];return r?r.anim:null}
async function loadIds(){try{const L=await GRMochila.all('library');ids={};for(const r of L.sort((a,b)=>(a.updated||0)-(b.updated||0)))if(r.aid&&r.anim)try{ids[r.aid]={anim:JSON.parse(r.anim),rig:r.rigName||'',bones:r.bones||[]}}catch(_){}}catch(_){}if(on&&ch)buttons()}

/* ---------- la habitación ---------- */
function mesh(w,h,d,color,x,y,z,solid){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));m.position.set(x,y+h/2,z);S.add(m);mine.push(m);
  if(solid)solids.push({mn:[x-w/2,y,z-d/2],mx:[x+w/2,y+h,z+d/2]});return m}
function room(y,H,c){const u=H,W=u*9;mesh(W*2,.2,W*2,0x2a2735,c.x,y-.2,c.z,false);const g=new THREE.GridHelper(W*2,36,0x7a6fb0,0x45405c);g.position.set(c.x,y+.01,c.z);S.add(g);mine.push(g);
  for(const[x,z,w,d]of[[0,-W,W*2,u*.3],[0,W,W*2,u*.3],[-W,0,u*.3,W*2],[W,0,u*.3,W*2]])mesh(w,u*.7,d,0x3a3650,c.x+x,y,c.z+z,true);
  /* escalones, una plataforma y cajas para probar el salto */
  for(let i=1;i<=4;i++)mesh(u*.9,u*.14*i,u*1.4,i%2?0x8fdcc2:0x6fbfa6,c.x+u*(2.2+i*.9),y,c.z+u*1.5,true);
  mesh(u*2,u*.56,u*1.4,0xb9a6f2,c.x+u*7.2,y,c.z+u*1.5,true);mesh(u*.6,u*.45,u*.6,0xf7b98b,c.x-u*2.5,y,c.z+u*2,true);mesh(u*.6,u*.8,u*.6,0xf2a9c9,c.x-u*3.4,y,c.z+u*2.8,true)}
function copyMesh(o){const m=new THREE.Mesh(o.mesh.geometry,o.mesh.material);m.userData.shared=true;m.position.copy(o.mesh.position);if(o.fx){m.visible=false;fxs.push([o,m])}S.add(m);return m}

/* ---------- personaje y vehículos ---------- */
/* luz: color del cielo, luz general, sol y su altura */
const LIGHT={estudio:{n:'💡 Estudio',bg:0x17151d,sky:0xffffff,gr:0x55506a,h:1.7,sc:0xffffff,s:2,p:[3,6,4]},dia:{n:'☀ Día',bg:0x8ecbff,sky:0xdcefff,gr:0x8a7a5c,h:1.9,sc:0xfff3d6,s:2.6,p:[2,8,3]},
  tarde:{n:'🌇 Atardecer',bg:0xf08a5d,sky:0xffc9a3,gr:0x4a3150,h:1.1,sc:0xff9a4a,s:2.4,p:[8,2.2,2]},ciclo:{n:'⏱ Ciclo',bg:0x8ecbff,sky:0xdcefff,gr:0x8a7a5c,h:1.9,sc:0xfff3d6,s:2.6,p:[2,8,3]},noche:{n:'🌙 Noche',bg:0x070a18,sky:0x6f86d6,gr:0x141226,h:.55,sc:0x9db4ff,s:.55,p:[-4,7,-3]}};
function applyLight(){const L=LIGHT[light]||LIGHT.estudio;if(!S||!hemi)return;S.background.setHex(L.bg);hemi.color.setHex(L.sky);hemi.groundColor.setHex(L.gr);hemi.intensity=L.h;sun.color.setHex(L.sc);sun.intensity=L.s;sun.position.set(...L.p);
  for(const l of lamps)l.visible=l.userData.always||light==='noche'||light==='tarde';const b=document.getElementById('slSun');if(b)b.textContent=L.n}
/* ciclo: pasa solo de día a atardecer, noche y vuelta (un minuto entero) */
const KEYS=['dia','tarde','noche','tarde'];let clock=0;
function cycle(dt){if(light!=='ciclo'||!hemi)return;clock=(clock+dt/15)%4;const i=Math.floor(clock),a=LIGHT[KEYS[i]],b=LIGHT[KEYS[(i+1)%4]],u=clock-i,col=(c,x,y)=>c.setHex(x).lerp(new THREE.Color(y),u),m=(x,y)=>x+(y-x)*u;
  col(S.background,a.bg,b.bg);col(hemi.color,a.sky,b.sky);col(hemi.groundColor,a.gr,b.gr);col(sun.color,a.sc,b.sc);hemi.intensity=m(a.h,b.h);sun.intensity=m(a.s,b.s);sun.position.set(...a.p.map((v,k)=>m(v,b.p[k])));
  for(const l of lamps)l.visible=l.userData.always||clock>.6&&clock<3.4}
/* el fuego, las chispas y la magia alumbran de noche (hasta 6, para que no pese) */
function addLamps(){const G={luz:0,fuego:0xff8a2a,chispas:0xffc24a,magia:0xb06bff,brillos:0xffe27a},L=[...fxs].sort((a,b)=>(b[0].fx&&b[0].fx.k==='luz')-(a[0].fx&&a[0].fx.k==='luz'));
  for(const[o,m]of L){if(lamps.length>=8||!o.fx||G[o.fx.k]===undefined||o.hidden)continue;const mine_=o.fx.k==='luz',l=new THREE.PointLight(mine_?new THREE.Color(o.fx.c0):G[o.fx.k],unit*unit*(mine_?1.6*o.fx.amount:.5),unit*(mine_?5*o.fx.size:3),2);
    l.userData={m,always:mine_};m.updateWorldMatrix(true,false);m.getWorldPosition(l.position);l.position.y+=unit*.15;S.add(l);lamps.push(l)}}
function camSaved(){try{return JSON.parse(localStorage.getItem('gr-sala-cam'))}catch(_){return null}}
function applyCam(){const v=camSaved();if(!v)return;const u=car?car.len:ch?ch.H:1;yaw=(car?car.head:0)+v.yaw;pitch=v.pitch;dist=u*v.k}
function load(k){if(window.GRNpc)GRNpc.reset();for(const m of mine){S.remove(m);if(m.geometry&&!m.userData.shared)m.geometry.dispose()}if(luz){luz.dispose();luz=null}S.clear();mine=[];solids=[];cars=[];cones=[];car=null;ch=null;fxs=[];if(parts){parts.dispose();parts=null}
  hemi=new THREE.HemisphereLight(0xffffff,0x55506a,1.7);S.add(hemi);sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(3,6,4);S.add(sun);lamps=[];
  const keysV=window.GRVeh?GRVeh.list():[];
  if(k!==null){const src=GRRig.source(k),rest=GRRig.solve(src,{}),mn=V(1e9,1e9,1e9),mx=V(-1e9,-1e9,-1e9);
    for(const p of rest)for(const v of p.s.verts){const w=V(...v).applyQuaternion(p.dq).add(p.pos);mn.min(w);mx.max(w)}
    const origin=V((mn.x+mx.x)/2,mn.y,(mn.z+mx.z)/2),H=Math.max(1,mx.y-mn.y),group=new THREE.Group();S.add(group);
    const meshes=src.map(s=>{const m=copyMesh(s.o);S.remove(m);group.add(m);return m});
    ch={k,src,meshes,origin,H,group,pos:origin.clone(),vy:0,head:0,ground:true,floor:origin.y}}
  for(const q of keysV)cars.push(GRVeh.create(S,q));
  unit=Math.max(1,ch?ch.H:0,...cars.map(c=>c.len*.8));
  const at=ch?ch.origin:cars[0].pos,base=ch?ch.origin.y:Math.min(...cars.map(c=>c.pos.y));
  room(base,unit,at);for(const c of cars){c.floor=base;solids.push(c.solid)}
  if(cars.length)addCones(base,cars[0]);
  /* lo demás de tu escena queda como decorado sólido */
  for(const o of objs){if(o.hidden||o.rig||(window.GRVeh&&GRVeh.is(o)))continue;if(o.txt){copyMesh(o);continue}copyMesh(o);if(o.fx)continue;const b=boxOf([o]);if(b.mx[1]-base>unit*.04)solids.push({mn:b.mn.slice(),mx:b.mx.slice()})}
  for(const c of cars)fxs.push(...c.fx);if(fxs.length&&window.GRFx){parts=GRFx.system(S);parts.sync(fxs)}
  addLamps();if(window.GRLuz&&GRLuz.on())luz=GRLuz.rig(S);applyLight();
  /* si aparece metido dentro de algo, empieza encima */
  if(ch)for(const b of solids)if(!b.car&&ch.pos.x>b.mn[0]&&ch.pos.x<b.mx[0]&&ch.pos.z>b.mn[2]&&ch.pos.z<b.mx[2])ch.pos.y=Math.max(ch.pos.y,b.mx[1]);
  /* el personaje no empieza metido dentro de un vehículo */
  if(ch)for(const c of cars){const b=c.solid;if(ch.pos.x>b.mn[0]-ch.H*.16&&ch.pos.x<b.mx[0]+ch.H*.16&&ch.pos.z>b.mn[2]-ch.H*.16&&ch.pos.z<b.mx[2]+ch.H*.16){ch.pos.y=ch.floor;ch.pos.x=b.mn[0]-ch.H*.45}}
  if(ch)ch.group.position.copy(ch.pos);dist=ch?ch.H*2.8:cars[0].len*2.6;action=null;state='idle';st=0;from=shown=null;blend=1;buttons()}
/* conos para esquivar (o tumbar) al manejar */
function addCones(y,q){const u=unit*.3,fx=Math.sin(q.head),fz=Math.cos(q.head),g=new THREE.ConeGeometry(u*.28,u*.75,10),m=new THREE.MeshStandardMaterial({color:0xff8c2b,roughness:.7});
  for(let i=0;i<8;i++){const o=new THREE.Mesh(g,m);o.userData.shared=i>0;const f=q.len*.5+unit*(1.2+i*.75),l=(i%2?1:-1)*unit*.45;o.position.set(q.pos.x+fx*f+fz*l,y+u*.375,q.pos.z+fz*f-fx*l);S.add(o);mine.push(o);cones.push({m:o,v:V(0,0,0),y:y+u*.375,r:u*.28})}}
function hitCones(dt){for(const c of cones){const p=c.m.position;for(const q of cars){const dx=p.x-q.pos.x,dz=p.z-q.pos.z,s=Math.sin(q.head),co=Math.cos(q.head),f=dx*s+dz*co,l=dx*co-dz*s;
      if(Math.abs(f)<q.len/2+c.r&&Math.abs(l)<q.wide/2+c.r&&q.pos.y<c.y&&Math.abs(q.v)>.05){const d=Math.hypot(dx,dz)||1,k=Math.abs(q.v)*1.1;c.v.set(dx/d*k,Math.abs(q.v)*.6,dz/d*k)}}
    if(c.v.lengthSq()>.0001){p.addScaledVector(c.v,dt);c.v.y-=unit*5*dt;c.m.rotation.x+=c.v.z*dt*1.5;c.m.rotation.z-=c.v.x*dt*1.5;if(p.y<c.y){p.y=c.y;c.v.multiplyScalar(.6);c.v.y=Math.abs(c.v.y)*.4;if(c.v.length()<unit*.08){c.v.set(0,0,0);c.m.rotation.set(0,0,Math.PI/2);p.y=c.y-unit*.03}}}}}
/* ---------- manejar ---------- */
const nearCar=()=>ch?cars.map(c=>[Math.hypot(c.pos.x-ch.pos.x,c.pos.z-ch.pos.z)-c.len/2,c]).sort((a,b)=>a[0]-b[0]).filter(q=>q[0]<ch.H*.8).map(q=>q[1])[0]:null;
function getIn(c){car=c;c.driven=true;keys={};action=null;dist=c.len*2.6;yaw=c.head+Math.PI;pitch=.32;applyCam();if(ch)ch.group.visible=false;buttons()}
function getOut(){if(!car||!ch)return;const c=car,side=c.wide/2+ch.H*.3;c.driven=false;c.v=0;car=null;keys={};
  /* se baja por el primer lado que esté libre */
  const spots=[[1,0],[-1,0],[0,-1],[0,1]].map(([l,f])=>[c.pos.x+Math.cos(c.head)*l*side+Math.sin(c.head)*f*(c.len/2+ch.H*.3),c.pos.z-Math.sin(c.head)*l*side+Math.cos(c.head)*f*(c.len/2+ch.H*.3)]);
  const free=spots.find(([x,z])=>!hits(x,z,c.pos.y,ch.H*.16,ch.H,ch.H*.16))||spots[0];ch.pos.set(free[0],c.pos.y,free[1]);ch.vy=0;ch.group.visible=true;ch.group.position.copy(ch.pos);dist=ch.H*2.8;buttons()}
function toggleCar(){if(car)return ch?getOut():switchCar();const c=nearCar();if(c)getIn(c)}
function switchCar(){if(cars.length<2)return;const i=cars.indexOf(car);car.driven=false;car.v=0;getIn(cars[(i+1)%cars.length])}
function driveInput(){let gas=(held('walk')?1:0)-(held('back')?1:0),turn=(held('right')?1:0)-(held('left')?1:0);if(joy){gas-=joy.y;turn+=joy.x}
  const jump=held('jump')||!!keys.jump,down=held('crouch');
  return{gas:Math.max(-1,Math.min(1,gas)),turn:Math.max(-1,Math.min(1,turn)),turbo:run||held('run'),brake:!car.fly&&jump,up:(jump?1:0)-(down?1:0)}}
function drive(dt){car.update(dt,driveInput(),solids);
  if(performance.now()-looked>1500&&Math.abs(car.v)>car.len*.15){let d=car.head+(car.v<0&&!car.fly?0:Math.PI)-yaw;if(car.v<0)d=car.head+Math.PI-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=d*Math.min(1,dt*3)}}

/* ---------- poses ---------- */
const E=(x,y,z)=>({q:Qt().setFromEuler(new THREE.Euler(x,y||0,z||0)).toArray(),t:[0,0,0]});
function mix(a,b,u){const out={};for(const n of new Set([...Object.keys(a),...Object.keys(b)])){const x=GRRig.norm(a[n]),y=GRRig.norm(b[n]);out[n]={q:new THREE.Quaternion(...x.q).slerp(new THREE.Quaternion(...y.q),u).toArray(),t:x.t.map((v,i)=>v+(y.t[i]-v)*u)}}return out}
function setState(s){if(s===state)return;from=shown;blend=0;state=s;st=0}
function pose(dt){const was=st;st+=dt;let L;
  if(window.GRSnd){const a=action||slotAnim(state);if(a&&a.len){if(action||state==='jump'||a.loop===false)GRSnd.fire(a,was||-1,st);else{const x=was%a.len,y=st%a.len;if(y<x){GRSnd.fire(a,x,a.len);GRSnd.fire(a,-1,y)}else GRSnd.fire(a,was?x:-1,y)}}}
  if(action){const t=st;L=GRAnim.sample(action,Math.min(t,action.len));if(t>=action.len){action=null;from=L;blend=0;state='idle';st=0}}
  else{const a=slotAnim(state);L=a&&a.keys.length?GRAnim.sample(a,state==='jump'||a.loop===false?Math.min(st,a.len):st%a.len):{}}
  if(blend<1&&from){blend=Math.min(1,blend+dt/.15);L=mix(from,L,blend)}shown=L;
  const P=GRRig.solve(ch.src,window.GRNpc?GRNpc.arm(L):L);P.forEach((p,i)=>{const m=ch.meshes[i];m.quaternion.copy(p.dq);m.position.copy(p.pos).sub(ch.origin)})}

/* ---------- moverse ---------- */
const hits=(x,z,y,r,h,step)=>solids.some(b=>x+r>b.mn[0]&&x-r<b.mx[0]&&z+r>b.mn[2]&&z-r<b.mx[2]&&b.mx[1]>y+step&&b.mn[1]<y+h);
function update(dt){const H=ch.H,r=H*.16;let ix=(held('right')?1:0)-(held('left')?1:0),iz=(held('walk')?1:0)-(held('back')?1:0);
  const runKey=run||held('run'),crouch=held('crouch')&&ch.ground;
  if(runKey&&!ix&&!iz&&held('run'))iz=1;
  if(joy){ix+=joy.x;iz-=joy.y}const len=Math.hypot(ix,iz),moving=len>.15,fast=moving&&runKey&&!crouch;
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw);let dx=0,dz=0;
  if(moving){const k=Math.min(1,len)/len,v=H*(crouch?.55:fast?2.2:1.1)*dt,step=ch.ground?H*.16:.05;dx=(fx*iz-fz*ix)*k;dz=(fz*iz+fx*ix)*k;
    const nx=ch.pos.x+dx*v;if(!hits(nx,ch.pos.z,ch.pos.y,r,H,step))ch.pos.x=nx;const nz=ch.pos.z+dz*v;if(!hits(ch.pos.x,nz,ch.pos.y,r,H,step))ch.pos.z=nz;if(action&&action.loop)action=null}
  if((held('jump')||keys.jump)&&ch.ground){ch.vy=H*2.7;ch.ground=false;action=null;keys.jump=false}
  ch.vy-=H*7*dt;let y=ch.pos.y+ch.vy*dt;
  let floor=ch.floor;for(const b of solids)if(ch.pos.x+r>b.mn[0]&&ch.pos.x-r<b.mx[0]&&ch.pos.z+r>b.mn[2]&&ch.pos.z-r<b.mx[2]&&b.mx[1]<=ch.pos.y+H*.17)floor=Math.max(floor,b.mx[1]);
  if(y<=floor){y=floor;ch.vy=0;ch.ground=true}else ch.ground=y-floor<H*.03;ch.pos.y=y;
  const air=!ch.ground&&Math.abs(ch.vy)>H*.3,now={jump:air,crouch,run:fast,walk:moving&&iz>.15,back:moving&&iz<-.15,right:moving&&ix>.15,left:moving&&ix<-.15,idle:!moving&&!air};
  const active=Object.keys(SLOTS).filter(k=>now[k]),pick=active.find(k=>slotAnim(k))||active[0]||'idle';
  if(!action)setState(pick);
  /* con Caminar o Correr gira hacia donde va; con atrás o de lado sigue mirando al frente */
  if(moving){const turn=['walk','run','crouch','jump'].includes(pick)&&slotAnim(pick),want=turn?Math.atan2(dx,dz):Math.atan2(fx,fz);let d=want-ch.head;d=Math.atan2(Math.sin(d),Math.cos(d));ch.head+=d*Math.min(1,dt*14)}
  ch.group.position.copy(ch.pos);ch.group.rotation.y=ch.head}
/* la cámara sigue con suavidad, el zoom de la rueda no da saltos y al correr se abre un poco */
const look={p:V(0,0,0),d:0,who:null,last:V(0,0,0)};
function follow(dt){const who=car||ch,t=car?car.pos.clone().add(V(0,car.h*.8,0)):ch.pos.clone().add(V(0,ch.H*.7,0)),u=car?car.len:ch.H;
  if(look.who!==who||look.p.distanceTo(t)>u*4){look.who=who;look.p.copy(t);look.d=dist;look.last.copy(t)}
  const speed=Math.hypot(t.x-look.last.x,t.z-look.last.z)/Math.max(dt,.001)/u;look.last.copy(t);
  const k=1-Math.exp(-dt*14);look.p.lerp(t,k);look.d+=(dist-look.d)*(1-Math.exp(-dt*10));
  const fov=50+Math.max(0,Math.min(8,(speed-1.3)*8));if(Math.abs(cam.fov-fov)>.05){cam.fov+=(fov-cam.fov)*(1-Math.exp(-dt*5));cam.updateProjectionMatrix()}
  const p=look.p,d=look.d;cam.position.set(p.x+Math.sin(yaw)*Math.cos(pitch)*d,p.y+Math.sin(pitch)*d,p.z+Math.cos(yaw)*Math.cos(pitch)*d);cam.lookAt(p)}
function frame(n){if(!on)return;const dt=Math.min(.05,(n-last)/1000||0)*(slow?.3:1);last=n;
  try{if(car)drive(dt);else{update(dt);pose(dt)}if(window.GRNpc)GRNpc.update(dt);tickFight(dt);for(const c of cars)if(c!==car){if(Math.abs(c.v)+Math.abs(c.vy)>0||c.fly)c.update(dt,{gas:0,turn:0,up:c.fly&&c.pos.y>c.floor?-.6:0},solids);else c.apply(dt)}hitCones(dt)}catch(e){return fail(e)}
  const near=!car&&nearCar(),cb=$g('slCar');cb.hidden=car?!ch&&cars.length<2:!near;cb.textContent=car?(ch?'⏏ Bajarse (E)':'🔀 Otro vehículo (E)'):'🚗 Subirse (E)';
  const w=box.clientWidth,h=box.clientHeight;if(cv.width!==Math.round(w*R.getPixelRatio())||cv.height!==Math.round(h*R.getPixelRatio())){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  follow(dt);
  if(parts)parts.update(dt,cam,R);cycle(dt);if(luz)luz.sync(objs,light==='noche'||light==='tarde',0,n/1000);for(const l of lamps){l.userData.m.getWorldPosition(l.position);l.position.y+=unit*.15}R.render(S,cam);$g('slState').textContent=car?(car.fly?'🚁 ':'🚗 ')+car.name+' · '+Math.round(Math.abs(car.v)/car.len*22)+' km/h':action?'▶ '+(action.name||'animación'):SLOTS[state][0]+(slotAnim(state)?' · ID '+slotId(state):' · sin animación');raf=requestAnimationFrame(frame)}

/* ---------- controles ---------- */
function play(a,move){action=a;from=shown;blend=0;st=0;if(window.GRNpc)GRNpc.onPlay(a,move)}
const isPow=s=>s.startsWith('pow'),hurts=s=>!(rootRig().nodmg||{})[s];
/* los ataques y poderes que tienen un ID que existe */
const moves=()=>ch?Object.keys(COMBAT).map(s=>({s,name:COMBAT[s][0],a:slotAnim(s),pow:isPow(s),dmg:hurts(s)})).filter(m=>m.a&&m.a.keys&&m.a.keys.length):[];
function useMove(s){const m=moves().find(m=>m.s===s);if(!m||car||cool[s]>0||action&&action.move)return false;
  if(m.pow)cool[s]=RECHARGE;play({...m.a,loop:false,move:s,name:m.name},m);return true}
function drawFight(){const F=$g('slFight');if(!F)return;F.textContent='';for(const m of moves()){const b=document.createElement('button');b.dataset.s=m.s;b.className=m.pow?'pow':'atk';
  b.dataset.t=(m.pow?'✨ ':'⚔️ ')+m.name+(bind[m.s]?' ('+keyName(bind[m.s])+')':'')+(m.pow?(m.dmg?' ❤️✔':' ❤️✘'):'');b.textContent=b.dataset.t;b.onclick=()=>{useMove(m.s);b.blur()};F.appendChild(b)}}
function tickFight(dt){for(const s in cool){if(cool[s]<=0)continue;cool[s]-=dt;const b=box.querySelector('#slFight [data-s="'+s+'"]');if(b){const w=cool[s]>0;b.disabled=w;b.textContent=w?b.dataset.t+' '+Math.ceil(cool[s])+'s':b.dataset.t}}}
/* lo que los NPCs necesitan saber de la sala */
const npcApi={S:()=>S,ch:()=>ch,driving:()=>!!car,floor:()=>ch.floor,skels:()=>skels(),anims:()=>anims(),play:a=>play(a),moves:()=>moves(),useMove:s=>useMove(s),hits:(...a)=>hits(...a),
  walkAnim:(k,s)=>{const r=GRRig.rootOf(k).rig,L=[r.anim,...(r.lib||[])].filter(a=>a&&a.keys&&a.keys.length),re=s==='walk'?/camin|walk|correr|run/i:/quiet|idle|repos/i;return slotAnim(s)||L.find(a=>re.test(a.name||''))||null}};
function buttons(){$g('slSet').hidden=!ch||!!car;for(const i of['slDummy','slEnemy','slNoNpc','slHit']){const b=$g(i);if(b)b.hidden=!ch||!!car}$g('slRun').textContent=car?'💨 Turbo':'💨 Correr';$g('slJump').textContent=car?(car.fly?'⤒ Subir':'🛑 Freno'):'⤒ Saltar';
  box.querySelector('.help').textContent=car?(car.fly?'W S · A D · Espacio subir · C bajar · Shift turbo':'W S · A D · Espacio freno · Shift turbo'):cars.length?'E · vehículo':'';
  if(!ch||car){$g('slActs').textContent='';$g('slCfg').hidden=true;$g('slNext').hidden=!ch||skels().length<2;return}
  const L=anims(),B=$g('slActs');B.textContent='';const F=document.createElement('div');F.id='slFight';B.appendChild(F);drawFight();L.forEach((a,i)=>{const b=document.createElement('button');b.textContent='▶ '+named(a,i)+(i<9?' ('+(i+1)+')':'');b.onclick=()=>{play(a);b.blur()};B.appendChild(b)});
  drawCfg();
  $g('slNext').hidden=skels().length<2}
function drawCfg(){const cfg=$g('slCfg'),bones=new Set(GRRig.skeleton(ch.k).filter(o=>!o.rig.acc).map(o=>o.rig.n));cfg.textContent='';
  const el=(t,txt,c)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(c)e.className=c;return e};
  const dl=el('datalist');dl.id='slIds';for(const[id,r]of Object.entries(ids)){const o=el('option');o.value=id;o.label=(r.anim.name||'Animación')+(r.rig?' · '+r.rig:'');dl.appendChild(o)}
  cfg.append(el('b','Pega el ID de cada acción'),dl);
  for(const s of[...ORDER,...Object.keys(COMBAT)]){if(s==='atk1')cfg.append(el('b','⚔️ Ataques'));if(s==='pow1')cfg.append(el('b','✨ Poderes'));const def=SLOTS[s]||COMBAT[s],row=el('div','','row'),inp=el('input'),info=el('small'),k=el('button');
    inp.setAttribute('list','slIds');inp.maxLength=8;inp.inputMode='numeric';inp.placeholder='ID vacío';inp.value=slotId(s);inp.dataset.s=s;
    const tell=()=>{const v=inp.value,r=ids[v];info.textContent=!v?'':!r?(v.length<8?'':'No existe ese ID en tu Mochila'):r.bones.length&&!r.bones.some(b=>bones.has(b))?'⚠ Es de otro tipo de rig':'✓ '+(r.anim.name||'Animación')};
    inp.oninput=()=>{inp.value=inp.value.replace(/\D/g,'').slice(0,8);const root=rootRig(),sl=Object.assign({},root.slots);if(inp.value)sl[s]=inp.value;else delete sl[s];root.slots=sl;commit();st=0;tell();drawFight()};tell();
    if(def[1]){k.textContent=binding===s?'Pulsa una tecla…':keyName(bind[s])||'—';k.title='Cambiar la tecla';k.className='key'+(binding===s?' on':'');k.dataset.k=s;k.onclick=()=>{binding=binding===s?null:s;k.blur();drawCfg()}}
    else{k.textContent='sin tocar nada';k.disabled=true;k.className='key'}
    row.append(el('span',def[0]),inp,k);
    if(COMBAT[s]&&isPow(s)){const h=el('button','','heart'),paint=()=>{h.textContent=hurts(s)?'❤️✔':'❤️✘';h.title=hurts(s)?'Hace daño':'No hace daño'};paint();
      h.onclick=()=>{const root=rootRig(),o=Object.assign({},root.nodmg);if(o[s])delete o[s];else o[s]=1;root.nodmg=o;commit();paint();drawFight();h.blur()};row.appendChild(h)}
    row.appendChild(info);cfg.appendChild(row)}
  const reset=el('button','↺ Teclas originales');reset.onclick=()=>{bind=Object.assign({},DEF);binding=null;saveKeys();reset.blur();drawCfg();drawFight()};
  cfg.append(reset,el('small','Para crear un ID: en la línea de tiempo pulsa 🔢 Crear ID.'))}
/* si la tecla ya era de otra acción, las dos se intercambian */
function setKey(k){if(k!=='escape'){if(/^[0-9]$/.test(k)||['control','alt','meta','altgraph','tab'].includes(k)||/^f\d+$/.test(k))return;const other=Object.keys(bind).find(a=>a!==binding&&bind[a]===k);if(other)bind[other]=bind[binding];bind[binding]=k;saveKeys()}binding=null;keys={};drawCfg();drawFight()}
function open(want){const L=skels(),C=window.GRVeh?GRVeh.list():[];if(!L.length&&!C.length)return hint('Primero agrega un personaje (🤖 Roblox Rigs) o un vehículo (🚗 Vehículo)');
  if(!box)build();GRRig.off();if(window.GRCrack&&GRCrack.isOn())GRCrack.off();if(window.GREquip)GREquip.toggle(false);
  const s=objs[sel],vk=typeof want==='string'?want:s&&window.GRVeh&&GRVeh.is(s)?GRVeh.keyOf(s):null;on=true;keys={};joy=null;box.hidden=false;$g('slErr').hidden=true;
  try{load(s&&s.rig&&L.includes(s.rig.k)?s.rig.k:L.length?L[0]:null);yaw=Math.PI*.85;if(!car)applyCam();const c=cars.find(c=>c.k===vk)||(!ch&&cars[0]);if(c)getIn(c)}catch(e){return fail(e)}last=performance.now();raf=requestAnimationFrame(frame);loadIds()}
/* si algo falla, se dice en pantalla en vez de dejar la sala vacía */
function fail(e){console.error(e);const m=$g('slErr');m.textContent='No pude abrir la sala. Recarga la página con Ctrl + F5. Si sigue igual, manda una captura de esto: '+(e&&e.message||e);m.hidden=false;cancelAnimationFrame(raf)}
/* al salir se suelta toda la memoria de la sala; la próxima vez se arma de nuevo */
function close(){if(window.GRNpc)GRNpc.reset();on=false;cancelAnimationFrame(raf);keys={};joy=null;binding=null;for(const m of mine)if(m.geometry&&!m.userData.shared)m.geometry.dispose();mine=[];solids=[];cars=[];cones=[];car=null;ch=null;fxs=[];if(luz){luz.dispose();luz=null}if(parts){parts.dispose();parts=null}
  if(R){R.dispose();R.forceContextLoss()}if(box)box.remove();box=cv=R=S=cam=null;refresh()}

function build(){box=document.createElement('div');box.id='sala';box.hidden=true;
  box.innerHTML='<canvas></canvas><div class="top"><button id="slNo">✕ Salir</button><button id="slNext">🔄 Personaje</button><button id="slSlow">🐢 Cámara lenta</button><button id="slSet">⚙ Animaciones</button><button id="slCine">🎬 Cinemática</button><button id="slSun"></button><button id="slPin">📌 Fijar cámara</button><span id="slState"></span></div><button id="slCar" hidden></button>'+
    '<div id="slErr" hidden></div><div id="slCfg" hidden></div><div id="slActs"></div><div id="slJoy"><i></i></div><div class="pad"><button id="slRun">💨 Correr</button><button id="slJump">⤒ Saltar</button></div><div class="help"></div>';
  document.body.appendChild(box);cv=box.querySelector('canvas');R=new THREE.WebGLRenderer({canvas:cv,antialias:!window.ECO});R.setPixelRatio(window.ECO?1:Math.min(devicePixelRatio||1,1.25));R.outputColorSpace=THREE.SRGBColorSpace;
  S=new THREE.Scene();S.background=new THREE.Color(0x17151d);cam=new THREE.PerspectiveCamera(50,1,.1,2000);
  $g('slNo').onclick=close;$g('slCine').onclick=()=>{close();GRCine.open()};$g('slCar').onclick=e=>{e.target.blur();toggleCar()};$g('slNext').onclick=e=>{const L=skels();load(L[(L.indexOf(ch.k)+1)%L.length]);e.target.blur()};
  try{light=localStorage.getItem('gr-sala-luz')||'estudio'}catch(_){}
  $g('slSun').onclick=e=>{const K=Object.keys(LIGHT);light=K[(K.indexOf(light)+1)%K.length];try{localStorage.setItem('gr-sala-luz',light)}catch(_){}applyLight();e.target.blur()};
  $g('slPin').onclick=e=>{const u=car?car.len:ch?ch.H:1;try{localStorage.setItem('gr-sala-cam',JSON.stringify({yaw:yaw-(car?car.head:0),pitch,k:dist/u}));e.target.textContent='📌 Cámara guardada'}catch(_){}e.target.blur()};
  if(window.GRNpc)GRNpc.build(box,npcApi);
  $g('slSlow').onclick=e=>{slow=!slow;e.target.classList.toggle('on',slow);e.target.blur()};$g('slRun').onclick=e=>{run=!run;e.target.classList.toggle('on',run);e.target.blur()};
  $g('slSet').onclick=e=>{const c=$g('slCfg');c.hidden=!c.hidden;binding=null;if(!c.hidden)loadIds();e.target.blur()};for(const ev of['pointerup','pointercancel','pointerleave'])$g('slJump').addEventListener(ev,()=>keys.jump=false);$g('slJump').addEventListener('pointerdown',e=>{e.preventDefault();keys.jump=true});
  /* mirar alrededor */
  let d=null;cv.addEventListener('pointerdown',e=>{d=[e.pointerId,e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!d||d[0]!==e.pointerId)return;looked=performance.now();yaw-=(e.clientX-d[1])*.008;pitch=Math.max(-.05,Math.min(1.3,pitch+(e.clientY-d[2])*.006));d=[d[0],e.clientX,e.clientY]});
  cv.addEventListener('pointerup',()=>d=null);cv.addEventListener('pointercancel',()=>d=null);
  cv.addEventListener('wheel',e=>{e.preventDefault();const u=car?car.len:ch.H;dist=Math.max(u*1.2,Math.min(u*7,dist*(1+Math.sign(e.deltaY)*.1)))},{passive:false});
  const J=$g('slJoy'),nub=J.firstChild;let jid=null;
  const move=e=>{const r=J.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy={x,y};nub.style.transform='translate('+x*34+'px,'+y*34+'px)'};
  J.addEventListener('pointerdown',e=>{jid=e.pointerId;J.setPointerCapture(jid);move(e)});J.addEventListener('pointermove',e=>{if(e.pointerId===jid)move(e)});
  const up=()=>{jid=null;joy=null;nub.style.transform=''};J.addEventListener('pointerup',up);J.addEventListener('pointercancel',up)}
function init(){const st=document.createElement('style');st.textContent=
  '#sala{position:fixed;inset:0;z-index:90;background:#17151d;font:12px Inter,system-ui,sans-serif;color:#ece9f4;user-select:none;touch-action:none}#sala[hidden],#sala [hidden]{display:none!important}#sala canvas{width:100%;height:100%;display:block}'+
  '#sala button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:9px;padding:9px 11px;cursor:pointer;margin:0;width:auto;height:auto}#sala button.on{background:#b9a6f2;color:#111}#sala #slNo{background:#f2a9c9;color:#111}'+
  '#sala #slCar{position:absolute;right:16px;bottom:110px;background:#ffe14d;color:#111;padding:12px 16px;z-index:2}#sala .top{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:5px;flex-wrap:wrap;align-items:center}#slState{margin-left:auto;background:#0b0a0ecc;border-radius:8px;padding:7px 10px;font-weight:700;color:#ffe14d}'+
  '#slErr{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);width:min(440px,90vw);background:#24212b;border:1px solid #f2a9c9;border-radius:12px;padding:14px;line-height:1.6;user-select:text}'+
  '#slCfg .row{display:grid;grid-template-columns:96px 92px 92px 48px;gap:6px;align-items:center;font-weight:700}#slCfg .row small{grid-column:2/5;color:#8fdcc2;font-weight:400}#slCfg .row small:empty{display:none}#slCfg input{background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:6px;padding:6px;font:13px Inter,system-ui,sans-serif;width:100%;box-sizing:border-box;user-select:text}#slCfg>small{color:#a49fb4}#slCfg{z-index:3;max-height:calc(100% - 70px);overflow:auto;position:absolute;left:8px;top:52px;background:#24212bf5;border:1px solid #3a3546;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:7px}#slCfg label{display:flex;justify-content:space-between;gap:10px;align-items:center;font-weight:700}#slCfg select{background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:6px;padding:5px;max-width:170px}'+
  '#slActs{position:absolute;left:160px;right:200px;bottom:34px;display:flex;gap:5px;flex-wrap:wrap;justify-content:center}#slActs small{background:#0b0a0ecc;padding:7px 10px;border-radius:8px;color:#a49fb4}'+
  '#slFight{flex-basis:100%;display:flex;gap:5px;flex-wrap:wrap;justify-content:center}#slFight:empty{display:none}#sala #slCfg .heart{white-space:nowrap;padding:9px 2px}#sala #slFight .atk{background:#f2a9c9;color:#111}#sala #slFight .pow{background:#ffd23f;color:#111}#sala #slFight button:disabled{opacity:.5}'+
  '#slJoy{position:absolute;left:22px;bottom:30px;width:112px;height:112px;border-radius:50%;background:#ffffff14;border:2px solid #ffffff33;touch-action:none}#slJoy i{position:absolute;left:33px;top:33px;width:42px;height:42px;border-radius:50%;background:#b9a6f2}'+
  '#sala .pad{position:absolute;right:16px;bottom:40px;display:flex;gap:8px}#sala #slJump{background:#8fdcc2;color:#111;padding:18px 16px}#sala .help{position:absolute;left:0;right:0;bottom:8px;text-align:center;color:#8d889d;font-size:11px;pointer-events:none}'+
  '@media(max-width:820px){#slActs{left:10px;right:10px;bottom:160px}#sala .help{display:none}#slState{margin-left:0}}';
  document.head.appendChild(st);
  const b=document.createElement('button');b.id='tPlay';b.textContent='🎮 Sala prueba';b.onclick=()=>open();$g('tbar').appendChild(b);
  /* mientras juegas, los atajos del editor no actúan (para no borrar nada sin querer) */
  addEventListener('keydown',e=>{if(!on)return;const k=e.key.toLowerCase();e.stopImmediatePropagation();if(binding){e.preventDefault();return setKey(k)}if(e.target.tagName==='INPUT'){if(k==='escape'||k==='enter')e.target.blur();return}e.preventDefault();
    if(k==='escape')return close();const c=Object.keys(COMBAT).find(s=>bind[s]===k);if(c)return void(e.repeat||useMove(c));if(k==='e'&&!Object.values(bind).includes('e'))return void(e.repeat||toggleCar());if(k==='f'&&!Object.values(bind).includes('f'))return void(e.repeat||window.GRNpc&&GRNpc.attack());if(/^[1-9]$/.test(k)){if(car||!ch)return;const a=anims()[+k-1];if(a)play(a);return}keys[k]=true},true);
  addEventListener('keyup',e=>{if(on)keys[e.key.toLowerCase()]=false},true);addEventListener('blur',()=>keys={})}
window.GRSala={init,open,close,get on(){return on},get light(){return light},cam:()=>({yaw,pitch,dist}),debug:()=>({pos:ch&&ch.pos.toArray(),state,H:ch&&ch.H,origin:ch&&ch.origin.toArray(),action:action&&action.name,car:car&&{pos:car.pos.toArray(),v:car.v,head:car.head,len:car.len,fly:car.fly},cars:cars.length})};
})();
