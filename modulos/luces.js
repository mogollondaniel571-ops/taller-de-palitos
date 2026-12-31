/* Game Resources Creator: iluminación opcional. Lámparas con modelo propio, cielo por hora, sombras y script para Roblox. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),f4=n=>+n.toFixed(4),hint=t=>{$g('hint').textContent=t};
const col=h=>{const n=parseInt(h.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};

/* ---------- los modelos ---------- */
function maker(){const verts=[],faces=[],M={verts,faces,glow:[]};
  const push=p=>verts.push([f4(p.x),f4(p.y),f4(p.z)])-1,face=(v,c,glow)=>{if(glow)M.glow.push(faces.length);faces.push({v,c:col(c)})};
  /* perfil de [radio, altura] girado alrededor de un eje que va de a hacia dir */
  M.lathe=(prof,seg,c,at=V(),dir=V(0,1,0),glow)=>{const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize()),R=prof.map(([r,y])=>Array.from({length:seg},(_,j)=>{const a=j/seg*Math.PI*2;return push(V(Math.cos(a)*r,y,Math.sin(a)*r).applyQuaternion(q).add(at))}));
    for(let i=0;i<R.length-1;i++)for(let j=0;j<seg;j++){const k=(j+1)%seg;face([R[i][j],R[i+1][j],R[i+1][k],R[i][k]],c,glow)}
    if(prof[0][0]>.001)face(R[0].slice(),c,glow);if(prof[prof.length-1][0]>.001)face(R[R.length-1].slice().reverse(),c,glow)};
  M.tube=(a,b,r,c,seg=10,glow)=>{const d=b.clone().sub(a);M.lathe([[r,0],[r,d.length()]],seg,c,a,d,glow)};
  M.ball=(at,r,c,glow,sy=1)=>{const P=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI;P.push([Math.max(.0005,Math.cos(a)*r),Math.sin(a)*r*sy])}M.lathe(P,14,c,at,V(0,1,0),glow)};
  M.ids=list=>[...new Set(list.flatMap(i=>faces[i].v))];
  M.push=push;return M}
const METAL='#2b2e36',DARK='#1d1f25',GOLD='#b08d4a';
const KINDS={
  farol:{n:'Farol',i:'🏮',spot:false,c:'#ffd27a',p:1.4,r:22,y:0,make(M){
    M.lathe([[.62,0],[.62,.16],[.46,.24],[.4,.55],[.27,.66],[.2,.9]],16,METAL);M.lathe([[.15,.9],[.12,4.6],[.1,6.6]],12,METAL);
    for(const y of[1.05,3.2,6.45])M.lathe([[.2,y],[.24,y+.09],[.2,y+.18]],14,GOLD);
    const arm=[V(0,6.6,0),V(.1,7.1,0),V(.45,7.45,0),V(.95,7.55,0),V(1.4,7.35,0),V(1.5,7.05,0)];for(let i=0;i<arm.length-1;i++)M.tube(arm[i],arm[i+1],.085,METAL);
    M.tube(V(.1,6.1,0),V(.85,7.45,0),.045,METAL,8);
    const x=1.5;M.lathe([[.06,7.08],[.5,6.82],[.56,6.76],[.44,6.72]],4,METAL,V(x,0,0));M.ball(V(x,7.14,0),.09,GOLD);
    const n=M.faces.length;M.lathe([[.24,5.98],[.38,6.72]],4,'#fff1c4',V(x,0,0),V(0,1,0),true);M.e=M.ids([n,n+1,n+2,n+3]);
    for(let j=0;j<4;j++){const a=j*Math.PI/2;M.tube(V(x+Math.cos(a)*.25,5.98,Math.sin(a)*.25),V(x+Math.cos(a)*.4,6.74,Math.sin(a)*.4),.028,METAL,6)}
    M.lathe([[.02,5.72],[.12,5.82],[.3,5.92],[.27,5.99]],4,METAL,V(x,0,0))}},
  techo:{n:'Colgante',i:'💡',spot:true,c:'#fff0cf',p:1.6,r:20,a:60,y:8,make(M){
    M.lathe([[.34,0],[.34,-.08],[.12,-.16]].reverse(),16,METAL);M.tube(V(0,-.1,0),V(0,-1.6,0),.03,DARK,6);
    M.lathe([[.16,-1.9],[.16,-1.62],[.08,-1.5]],14,GOLD);
    M.lathe([[1.02,-2.62],[.95,-2.4],[.7,-2.1],[.34,-1.92],[.14,-1.88]],24,'#3c6e66');M.lathe([[.96,-2.6],[.89,-2.4],[.65,-2.14],[.14,-1.96]],24,'#e9e2cf');M.lathe([[1.06,-2.66],[1.02,-2.6],[.96,-2.64]],24,GOLD);
    const n=M.faces.length;M.ball(V(0,-2.42,0),.27,'#fff6da',true,1.15);M.e=M.ids(range(n,M.faces.length));
    const m=M.faces.length;M.lathe([[.1,-2.18],[.12,-1.92]],12,'#9a9ca4');M.d=M.ids(range(m,M.faces.length))}},
  foco:{n:'Reflector',i:'🔦',spot:true,c:'#ffffff',p:2.2,r:30,a:32,y:0,make(M){
    for(let j=0;j<3;j++){const a=j*Math.PI*2/3+Math.PI/2,f=V(Math.cos(a)*1.1,.06,Math.sin(a)*1.1);M.tube(f,V(0,1.7,0),.06,METAL,8);M.ball(f,.11,DARK);M.tube(V(f.x*.5,.9,f.z*.5),V(0,1.1,0),.028,DARK,6)}
    M.tube(V(0,1.6,0),V(0,3.5,0),.075,METAL);M.lathe([[.13,2.3],[.13,2.52]],12,GOLD);
    M.tube(V(-.66,3.5,0),V(.66,3.5,0),.06,METAL,8);for(const s of[-1,1])M.tube(V(s*.66,3.5,0),V(s*.66,4.2,0),.055,METAL,8),M.ball(V(s*.66,4.2,0),.11,GOLD);
    const at=V(0,4.2,0),dir=V(0,-.25,1).normalize(),along=t=>at.clone().addScaledVector(dir,t);
    M.lathe([[.3,-.6],[.44,-.45],[.56,.1],[.6,.42],[.64,.46],[.56,.48]],20,DARK,at,dir);for(const t of[-.34,-.2,-.06])M.lathe([[.55,t],[.57,t+.05],[.53,t+.08]],20,METAL,at,dir);
    const n=M.faces.length;M.lathe([[.5,.43],[.34,.5],[.001,.54]],20,'#f4f9ff',at,dir,true);M.e=M.ids(range(n,M.faces.length));
    const m=M.faces.length;M.lathe([[.2,-.6],[.24,-.66]],10,GOLD,at,dir);M.d=M.ids(range(m,M.faces.length));
    for(const[u,w]of[[V(0,1,0),V(1,0,0)],[V(0,-1,0),V(1,0,0)],[V(1,0,0),V(0,1,0)],[V(-1,0,0),V(0,1,0)]]){const up=u.clone(),side=w.clone();if(up.y)up.applyAxisAngle(V(1,0,0),.245);if(side.y)side.applyAxisAngle(V(1,0,0),.245);
      const a=along(.46).addScaledVector(up,.64),b=along(.82).addScaledVector(up,.92),i=[a.clone().addScaledVector(side,-.4),a.clone().addScaledVector(side,.4),b.clone().addScaledVector(side,.56),b.clone().addScaledVector(side,-.56)].map(M.push);M.faces.push({v:i,c:col('#15161a')})}}},
  antorcha:{n:'Antorcha',i:'🔥',spot:false,c:'#ff8a2a',p:1.5,r:18,fl:1,y:0,make(M){
    M.lathe([[.34,0],[.34,.14],[.18,.22],[.12,.34]],12,'#4a4d55');M.lathe([[.09,.3],[.11,1.4],[.14,2.45]],9,'#6b4423');
    for(const y of[1.15,1.3,1.45,2.05,2.2])M.lathe([[.14,y],[.165,y+.05],[.14,y+.1]],10,'#8a6a3c');
    M.lathe([[.14,2.42],[.3,2.62],[.34,2.86],[.38,2.9],[.3,2.92]],10,METAL);for(let j=0;j<5;j++){const a=j*Math.PI*.4;M.tube(V(Math.cos(a)*.3,2.6,Math.sin(a)*.3),V(Math.cos(a)*.42,3.08,Math.sin(a)*.42),.035,GOLD,6)}
    const n=M.faces.length;M.lathe([[.22,2.88],[.3,3.08],[.22,3.34],[.11,3.6],[.001,3.92]],9,'#ff9a2a',V(),V(0,1,0),true);M.lathe([[.11,2.95],[.15,3.1],[.08,3.36],[.001,3.6]],9,'#ffe27a',V(.02,.02,.17),V(0,1,0),true);M.e=M.ids(range(n,M.faces.length))}},
  neon:{n:'Neón',i:'🌈',spot:false,c:'#ff4fd8',p:1.2,r:14,y:3,make(M){
    M.tube(V(-1.7,.02,-.22),V(1.7,.02,-.22),.09,DARK,8);
    for(const s of[-1,1]){M.lathe([[.19,0],[.19,.26],[.12,.3]],12,METAL,V(s*1.74,0,0),V(-s,0,0));M.tube(V(s*1.55,0,-.22),V(s*1.55,0,0),.05,METAL,8)}
    const n=M.faces.length;M.tube(V(-1.5,0,0),V(1.5,0,0),.12,'#ffd6f5',14,true);M.e=M.ids(range(n,M.faces.length))}}};
function range(a,b){return Array.from({length:b-a},(_,i)=>a+i)}

/* ---------- el cielo según la hora ---------- */
/* hora, arriba, horizonte, sol (color y fuerza), luz del cielo (color, suelo, fuerza) */
const SKY=[[0,'#030611','#111a33','#9db4ff',.45,'#7f95d8','#1b1830',.75],[5,'#050a18','#1d2444','#9db4ff',.4,'#7f95d8','#1b1830',.75],[6.6,'#3b5b92','#f7a56b','#ffb066',1.4,'#ffd2b0','#4a3a48',1],
  [9,'#3f8ee0','#bfe3ff','#fff1d6',2.3,'#dcefff','#7d7058',1.4],[12,'#2f7fe0','#a9d8ff','#fffaf0',2.6,'#e6f4ff','#8a7a5c',1.6],[16,'#3f8ee0','#c5e2f7','#ffe9bf',2.3,'#dcefff','#7d7058',1.4],
  [18,'#46457e','#ff8a4c','#ff8a3d',1.7,'#ffbf9a','#43304a',1],[19.6,'#0b1030','#3a2b55','#9db4ff',.4,'#8b8ad0','#1f1a34',.8],[24,'#030611','#111a33','#9db4ff',.45,'#7f95d8','#1b1830',.75]];
function skyAt(h){let i=0;while(i<SKY.length-2&&SKY[i+1][0]<=h)i++;const a=SKY[i],b=SKY[i+1],u=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0]))),c=k=>new THREE.Color(a[k]).lerp(new THREE.Color(b[k]),u),n=k=>a[k]+(b[k]-a[k])*u;
  return{top:c(1),hor:c(2),sun:c(3),sunI:n(4),sky:c(5),gr:c(6),hemi:n(7)}}
const isNight=h=>h<6.3||h>18.4;
function sunDir(h){const a=(h-6)/12*Math.PI,d=V(Math.cos(a),Math.sin(a),.45);if(isNight(h))d.set(-d.x,Math.max(.45,-d.y),.45);else d.y=Math.max(.12,d.y);return d.normalize()}

/* ---------- las luces de verdad (sirve para el modelador y para la sala) ---------- */
let haloTex=null;
const halo=()=>{if(haloTex)return haloTex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return haloTex=new THREE.CanvasTexture(c)};
const center=(o,ids,m)=>{const c=V();let n=0;for(const i of ids){const v=o.verts[i];if(v){c.x+=v[0];c.y+=v[1];c.z+=v[2];n++}}if(n)c.divideScalar(n);return c.add(m?m.position:V(...o.pos))};
function rig(scene){const map=new Map();
  function make(o){const L=o.lt,K=KINDS[L.k]||KINDS.farol,G={g:new THREE.Group(),sig:''};
    G.light=K.spot?new THREE.SpotLight(0xffffff,1,20,.6,.55,1):new THREE.PointLight(0xffffff,1,20,1);
    if(K.spot){G.g.add(G.light.target);G.cone=new THREE.Mesh(new THREE.ConeGeometry(1,1,32,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
        uniforms:{c:{value:new THREE.Color()},a:{value:.2}},vertexShader:'varying float k;void main(){k=position.y+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float a;varying float k;void main(){gl_FragColor=vec4(c,a*k*k);}'}));G.g.add(G.cone)}
    G.glow=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    G.halo=new THREE.Sprite(new THREE.SpriteMaterial({map:halo(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    G.g.add(G.light,G.glow,G.halo);scene.add(G.g);return G}
  function free(G){scene.remove(G.g);G.glow.geometry.dispose();G.glow.material.dispose();G.halo.material.dispose();if(G.cone){G.cone.geometry.dispose();G.cone.material.dispose()}if(G.light.shadow&&G.light.shadow.map)G.light.shadow.map.dispose()}
  /* o = objeto; night = si es de noche; shadows = cuántas lámparas pueden dar sombra */
  function sync(list,night,shadows,time){const seen=new Set();let used=0;
    for(const o of list){if(!o.lt||o.hidden)continue;seen.add(o.id);let G=map.get(o.id);if(G&&G.k!==o.lt.k){free(G);G=null}if(!G){G=make(o);G.k=o.lt.k;map.set(o.id,G)}
      const L=o.lt,K=KINDS[L.k]||KINDS.farol,on=!(L.night&&!night),f=L.fl?1+L.fl*(Math.sin(time*11+o.id)*.11+Math.sin(time*23.7+o.id*2)*.07+Math.sin(time*5.3)*.05):1,P=center(o,L.e,o.mesh);
      G.light.position.copy(P);G.light.color.set(L.c);G.light.distance=L.r;G.light.intensity=on?L.p*(K.spot?3.4:2.4)*f:0;
      const cast=on&&used<shadows&&(K.spot||L.k==='farol');if(cast)used++;
      if(G.light.castShadow!==cast){G.light.castShadow=cast;if(cast){G.light.shadow.mapSize.set(1024,1024);G.light.shadow.bias=-.002;G.light.shadow.normalBias=.04;G.light.shadow.camera.near=.6}}
      if(K.spot){const d=P.clone().sub(center(o,L.d,o.mesh));if(d.lengthSq()<1e-6)d.set(0,-1,0);d.normalize();const ang=(L.a||40)*Math.PI/180,len=Math.min(L.r*.55,9);
        G.light.angle=ang;G.light.target.position.copy(P).add(d);G.light.target.updateMatrixWorld();G.light.position.addScaledVector(d,.35);
        G.cone.visible=on;G.cone.scale.set(Math.tan(ang)*len*.8,len,Math.tan(ang)*len*.8);G.cone.position.copy(P).addScaledVector(d,len/2+.2);G.cone.quaternion.setFromUnitVectors(V(0,-1,0),d);
        G.cone.material.uniforms.c.value.set(L.c);G.cone.material.uniforms.a.value=(night?.22:.08)*Math.min(1.5,L.p/1.6)}
      const sig=o.verts.length+'|'+(L.g||[]).length+'|'+o.pos.join()+'|'+(o.verts[L.e[0]]||[]).join()+(o.verts[L.e[L.e.length-1]]||[]).join();
      if(sig!==G.sig){G.sig=sig;const pts=[],C=[];for(const i of L.g||[]){const q=o.faces[i];if(!q)continue;for(let k=1;k<q.v.length-1;k++)for(const j of[q.v[0],q.v[k],q.v[k+1]]){const v=o.verts[j];if(!v)continue;pts.push(v[0]+o.pos[0],v[1]+o.pos[1],v[2]+o.pos[2]);C.push(...q.c)}}
        G.glow.geometry.dispose();G.glow.geometry=new THREE.BufferGeometry();G.glow.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));G.glow.geometry.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.tint=null}
      G.glow.visible=on;/* la llama conserva sus dos colores mientras no le cambies el color */
      const own=L.k==='antorcha'&&L.c===K.c,M=G.glow.material;if(M.vertexColors!==own){M.vertexColors=own;M.needsUpdate=true}
      if(own)M.color.setRGB(1,1,1);else M.color.set(L.c).lerp(new THREE.Color(1,1,1),.45);M.color.multiplyScalar(Math.min(1,.85+.15*f));
      G.halo.visible=on;G.halo.position.copy(P);G.halo.material.color.set(L.c);const s=(L.k==='neon'?4.2:L.k==='antorcha'?2.6:2.2)*(.7+L.p*.22)*(.93+.07*f);G.halo.scale.set(s,L.k==='neon'?s*.4:s,1);G.halo.material.opacity=night?.6:.2}
    for(const[id,G]of map)if(!seen.has(id)){free(G);map.delete(id)}}
  return{sync,dispose(){map.forEach(free);map.clear()},get size(){return map.size}}}

/* ---------- en el modelador ---------- */
let pan=null,R=null,dome=null,ground=null,saved=null,applied=false,lastN=0,panSig='',hourSave=0;
const data=()=>luzData||(luzData={on:false,h:18.8,sh:true,floor:true,cycle:false});
const on=()=>!!(luzData&&luzData.on);
const lampsIn=()=>objs.filter(o=>o.lt&&!o.hidden);
const lightsOf=()=>({hemi:sc.children.find(c=>c.isHemisphereLight),sun:sc.children.find(c=>c.isDirectionalLight&&!c.userData.fill),fill:sc.children.filter(c=>c.isDirectionalLight)[1]});
/* si la cinemática tiene elegida su propia luz, manda ella */
const cineRules=()=>!!(window.GRCine&&GRCine.on()&&cineData&&(cineData.light&&cineData.light!=='estudio'||(cineData.lights||[]).length));
function buildSky(){dome=new THREE.Mesh(new THREE.SphereGeometry(200,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
    uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sunD:{value:V(0,1,0)},night:{value:0}},
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 top,hor,sunC,sunD;uniform float night;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}void main(){float y=max(0.,d.y);vec3 c=mix(hor,top,pow(y,.55));'+
      'float s=max(0.,dot(d,sunD));c+=sunC*(smoothstep(.9990,.9994,s)*(1.-night*.25)+pow(s,48.)*.35*(1.-night*.7)+pow(s,6.)*.12*(1.-night));'+
      'vec3 g=d*170.;vec3 cell=floor(g);float r=h(cell);c+=vec3(step(.99,r)*smoothstep(.42,.12,length(fract(g)-.5)))*night*smoothstep(.02,.2,d.y)*(.45+.55*fract(r*91.));if(d.y<0.)c=mix(c,hor*.45,min(1.,-d.y*6.));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));
  dome.renderOrder=-10;dome.frustumCulled=false;sc.add(dome);
  ground=new THREE.Mesh(new THREE.CircleGeometry(60,64),new THREE.MeshStandardMaterial({color:0x6b6a72,roughness:.95}));ground.rotation.x=-Math.PI/2;ground.position.y=-.03;ground.receiveShadow=true;sc.add(ground)}
function restore(){if(!applied)return;applied=false;const{hemi,sun,fill}=lightsOf(),m=saved;hemi.color.setHex(m.sky);hemi.groundColor.setHex(m.gr);hemi.intensity=m.h;sun.color.setHex(m.c);sun.intensity=m.s;sun.position.set(...m.p);sun.castShadow=false;if(fill)fill.intensity=m.f}
function apply(){const D=data(),{hemi,sun,fill}=lightsOf(),k=skyAt(D.h),dir=sunDir(D.h);applied=true;
  hemi.color.copy(k.sky);hemi.groundColor.copy(k.gr);hemi.intensity=k.hemi;sun.color.copy(k.sun);sun.intensity=k.sunI;sun.position.copy(dir).multiplyScalar(40);if(fill)fill.intensity=.12;
  if(sun.castShadow!==!!D.sh){sun.castShadow=!!D.sh;if(D.sh){const c=sun.shadow.camera;c.left=c.bottom=-28;c.right=c.top=28;c.near=1;c.far=110;c.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.04}}
  const U=dome.material.uniforms;U.top.value.copy(k.top);U.hor.value.copy(k.hor);U.sunC.value.copy(k.sun);U.sunD.value.copy(dir);U.night.value=D.h<5?1:D.h<7?(7-D.h)/2:D.h>20?1:D.h>18?(D.h-18)/2:0}
function tick(){if(!R)return;const n=performance.now(),dt=Math.min(.1,(n-lastN)/1000||0);lastN=n;const active=on(),lamps=lampsIn();
  if(active&&data().cycle){data().h=(data().h+dt*.6)%24;hourSave+=dt;wake();if(pan&&!pan.hidden)paintHour()}
  const sky=active&&!cineRules();if(sky)apply();else restore();
  dome.visible=sky;if(sky)dome.position.copy(cam.position);ground.visible=sky&&data().floor&&!(window.GRCine&&GRCine.on()&&cineData.stage!==false);
  R.sync(active?lamps:[],cineRules()?['noche','tarde'].includes(GRCine.api.lightNow()):isNight(data().h),data().sh?2:0,n/1000);
  if(active){const sh=!!data().sh;sc.traverse(m=>{if(m.isMesh&&m.material&&!m.material.isShaderMaterial){const lit=Array.isArray(m.material)?m.material.some(x=>x.isMeshStandardMaterial):m.material.isMeshStandardMaterial;if(lit){m.castShadow=sh&&m!==ground;m.receiveShadow=sh}}});
    if(lamps.some(o=>o.lt.fl))wake()}
  draw()}
/* para las fotos de la Mochila: sin cielo ni suelo */
function hideSky(){const was=[dome&&dome.visible,ground&&ground.visible];if(dome)dome.visible=ground.visible=false;return()=>{if(dome){dome.visible=was[0];ground.visible=was[1]}}}

function add(kind){const K=KINDS[kind],M=maker();K.make(M);const D=data();if(!D.on){D.on=true}
  const n=lampsIn().length,x=f4(Math.round((orb.t.x+(n%5)*.9)*2)/2),z=f4(Math.round((orb.t.z+(n%3)*.6)*2)/2);
  const o=addObj({type:'cube',pos:[x,K.y,z],verts:M.verts,faces:M.faces});o.nm=K.n+' '+(objs.filter(q=>q.lt&&q.lt.k===kind).length+1);
  o.lt={k:kind,c:K.c,p:K.p,r:K.r,e:M.e,g:M.glow};if(K.spot){o.lt.a=K.a;o.lt.d=M.d}if(K.fl)o.lt.fl=K.fl;
  if(window.GRRig&&GRRig.isOn())GRRig.leave();solo=null;marks=new Set([o.id]);sel=objs.indexOf(o);selFace=-1;setTool('move');orb.r=Math.max(orb.r,16);orb.t.set(x,K.y?K.y-2:3,z);refresh();commit();wake();draw();hint(K.i+' '+K.n+' puesta');return o}

/* ---------- script para Roblox Studio ---------- */
function script(){const D=data(),L=lampsIn(),k=skyAt(D.h),n=v=>+v.toFixed(3),rgb=c=>'Color3.fromRGB('+[c.r,c.g,c.b].map(v=>Math.round(Math.min(1,v)*255)).join(', ')+')';
  const hex=h=>'Color3.fromHex("'+h+'")',out=['-- Iluminación de Game Resources Creator. Pega esto en la Command Bar de Roblox Studio.','local Lighting = game:GetService("Lighting")',
    'Lighting.ClockTime = '+n(D.h),'Lighting.GlobalShadows = '+!!D.sh,'Lighting.Brightness = '+n(Math.max(.6,k.sunI)),'Lighting.OutdoorAmbient = '+rgb(k.sky.clone().multiplyScalar(isNight(D.h)?.3:.55)),'Lighting.Ambient = '+rgb(k.gr.clone().multiplyScalar(.7)),
    'local old = workspace:FindFirstChild("LucesGRC"); if old then old:Destroy() end','local carpeta = Instance.new("Folder"); carpeta.Name = "LucesGRC"; carpeta.Parent = workspace'];
  L.forEach((o,i)=>{const T=o.lt,K=KINDS[T.k]||KINDS.farol,P=center(o,T.e),p=[P.x,P.y,P.z].map(n).join(', ');
    out.push('','do -- '+K.n,'\tlocal p = Instance.new("Part")','\tp.Name = "'+K.n+' '+(i+1)+'"','\tp.Anchored, p.CanCollide, p.CanQuery, p.Transparency = true, false, false, 1','\tp.Size = Vector3.new(0.2, 0.2, 0.2)');
    if(K.spot){const d=P.clone().sub(center(o,T.d)).normalize();if(Math.abs(d.y)>.999)d.set(.001,d.y,0).normalize();out.push('\tlocal pos = Vector3.new('+p+')','\tp.CFrame = CFrame.lookAt(pos, pos + Vector3.new('+[d.x,d.y,d.z].map(n).join(', ')+'))','\tlocal l = Instance.new("SpotLight")','\tl.Face = Enum.NormalId.Front','\tl.Angle = '+n(Math.min(180,(T.a||40)*2)))}
    else out.push('\tp.Position = Vector3.new('+p+')','\tlocal l = Instance.new("PointLight")');
    out.push('\tl.Color = '+hex(T.c),'\tl.Brightness = '+n(T.p*1.6),'\tl.Range = '+n(Math.min(60,T.r)),'\tl.Shadows = '+!!D.sh,'\tl.Parent = p');
    if(T.night)out.push('\tp:SetAttribute("SoloNoche", true)','\tl.Enabled = '+isNight(D.h));if(T.fl)out.push('\tp:SetAttribute("Titila", '+n(T.fl)+')');
    out.push('\tp.Parent = carpeta','end')});
  if(D.cycle||L.some(o=>o.lt.fl||o.lt.night))out.push('','-- el titileo, las luces de noche y el ciclo necesitan un Script que corra en el juego','local s = Instance.new("Script"); s.Name = "Animar luces"','s.Source = [==[','local Lighting = game:GetService("Lighting")','local luces = {}',
    'for _, p in script.Parent:GetChildren() do','\tlocal l = p:FindFirstChildWhichIsA("Light")','\tif l then table.insert(luces, {p = p, l = l, base = l.Brightness}) end','end','while true do','\tlocal dt = task.wait(0.05)',
    D.cycle?'\tLighting.ClockTime = (Lighting.ClockTime + dt * 0.6) % 24':'','\tlocal noche = Lighting.ClockTime < 6.3 or Lighting.ClockTime > 18.4','\tfor _, x in luces do',
    '\t\tif x.p:GetAttribute("SoloNoche") then x.l.Enabled = noche end','\t\tlocal f = x.p:GetAttribute("Titila")','\t\tif f then x.l.Brightness = x.base * (1 + f * (math.noise(os.clock() * 6, x.base) * 0.45)) end','\tend','end',']==]','s.Parent = carpeta');
  out.push('','print("Listo: '+L.length+' luces en la carpeta LucesGRC")');return out.join('\n')}
async function copy(){const s=script();try{await navigator.clipboard.writeText(s);hint('📋 Script copiado')}catch(_){prompt('Copia este script',s)}}

/* ---------- el panel ---------- */
const clock=h=>{const m=Math.floor((h%1)*60);return Math.floor(h)+':'+String(m).padStart(2,'0')};
function paintHour(){const D=data();if(document.activeElement!==$g('lzH'))$g('lzH').value=D.h;$g('lzHn').textContent=(isNight(D.h)?'🌙 ':D.h<8||D.h>17?'🌇 ':'☀ ')+clock(D.h)}
function draw(){if(!pan||pan.hidden)return;const D=data(),o=objs[sel],L=o&&o.lt,sig=JSON.stringify([D.on,D.h.toFixed(1),D.sh,D.floor,D.cycle,L,o&&o.id]);if(sig===panSig)return;panSig=sig;
  $g('lzOn').classList.toggle('on',D.on);$g('lzOn').textContent=D.on?'💡 Iluminación encendida':'💡 Encender iluminación';paintHour();
  for(const[id,v]of[['lzSh',D.sh],['lzFl',D.floor],['lzCy',D.cycle]])$g(id).classList.toggle('on',!!v);
  $g('lzSel').hidden=!L;if(!L)return;const K=KINDS[L.k]||KINDS.farol;$g('lzName').textContent=K.i+' '+(o.nm||K.n);
  for(const[id,v]of[['lzC',L.c],['lzP',L.p],['lzR',L.r],['lzA',L.a||40]])if(document.activeElement!==$g(id))$g(id).value=v;$g('lzAr').hidden=!K.spot;
  $g('lzFk').classList.toggle('on',!!L.fl);$g('lzNt').classList.toggle('on',!!L.night)}
function open(){pan.hidden=!pan.hidden;$g('tLuz').classList.toggle('on',!pan.hidden);panSig='';draw()}
function init(){const st=document.createElement('style');st.textContent=
  '#lzPan{position:fixed;z-index:8;left:86px;top:60px;width:250px;max-height:calc(100% - 70px);overflow:auto;box-sizing:border-box;background:#24212bf5;border:1px solid #3a3546;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:5px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}#lzPan[hidden],#lzPan [hidden]{display:none!important}'+
  '#lzPan button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:5px 6px;cursor:pointer;margin:0;width:auto;height:auto}#lzPan button.on{background:#ffe14d;color:#111}#lzPan .g{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px}#lzPan .h{display:flex;justify-content:space-between;align-items:center}'+
  '#lzPan label{display:flex;align-items:center;justify-content:space-between;gap:6px;font-weight:700}#lzPan input[type=range]{flex:1;max-width:150px}#lzPan input[type=color]{width:52px;height:26px;padding:0;border:0;background:none}#lzSel{display:flex;flex-direction:column;gap:6px;border-top:1px solid #3a3546;padding-top:7px}#lzPan h4{margin:2px 0;color:#b9a6f2;font-size:11px}body.cine #lzPan{display:none}';
  document.head.appendChild(st);
  const b=document.createElement('button');b.id='tLuz';b.textContent='💡 Iluminación';b.onclick=open;$g('tbar').appendChild(b);
  pan=document.createElement('div');pan.id='lzPan';pan.hidden=true;
  pan.innerHTML='<div class="h"><b>💡 Iluminación</b><button id="lzX">✕</button></div><button id="lzOn"></button><button id="lzRb">📋 Script para Roblox</button>'+
    '<label>Hora <b id="lzHn"></b></label><input id="lzH" type="range" min="0" max="23.9" step="0.1">'+
    '<div class="g"><button data-h="7">🌅 Amanecer</button><button data-h="12">☀ Día</button><button data-h="18.1">🌇 Tarde</button><button data-h="0.5">🌙 Noche</button><button id="lzCy">⏱ Ciclo</button><button id="lzSh">◐ Sombras</button></div><button id="lzFl">▭ Suelo</button>'+
    '<h4>AGREGAR LUZ</h4><div class="g">'+Object.entries(KINDS).map(([k,v])=>'<button data-k="'+k+'">'+v.i+' '+v.n+'</button>').join('')+'</div>'+
    '<div id="lzSel"><b id="lzName"></b><label>Color <input id="lzC" type="color"></label><label>Fuerza <input id="lzP" type="range" min="0.2" max="4" step="0.1"></label><label>Alcance <input id="lzR" type="range" min="4" max="60" step="1"></label><label id="lzAr">Apertura <input id="lzA" type="range" min="10" max="75" step="1"></label><div class="g"><button id="lzFk">🔥 Titila</button><button id="lzNt">🌙 Solo noche</button></div></div>'+
    '';
  document.body.appendChild(pan);
  const save=()=>{commit();panSig='';draw();wake()},on_=(id,f)=>$g(id).onclick=e=>{e.currentTarget.blur();f()},lamp=()=>objs[sel]&&objs[sel].lt;
  on_('lzX',open);on_('lzOn',()=>{data().on=!data().on;save()});on_('lzCy',()=>{const D=data();D.cycle=!D.cycle;D.on=true;save()});on_('lzSh',()=>{data().sh=!data().sh;save()});on_('lzFl',()=>{data().floor=!data().floor;save()});on_('lzRb',copy);
  pan.querySelectorAll('[data-h]').forEach(q=>q.onclick=()=>{q.blur();const D=data();D.on=true;D.cycle=false;D.h=+q.dataset.h;save()});
  pan.querySelectorAll('[data-k]').forEach(q=>q.onclick=()=>{q.blur();add(q.dataset.k)});
  $g('lzH').oninput=e=>{const D=data();D.on=true;D.cycle=false;D.h=+e.target.value;wake();draw()};$g('lzH').onchange=e=>{e.target.blur();save()};
  for(const[id,key]of[['lzC','c'],['lzP','p'],['lzR','r'],['lzA','a']]){$g(id).oninput=e=>{const L=lamp();if(L){L[key]=key==='c'?e.target.value:+e.target.value;wake()}};$g(id).onchange=e=>{e.target.blur();save()}}
  on_('lzFk',()=>{const L=lamp();if(L){if(L.fl)delete L.fl;else L.fl=1;save()}});on_('lzNt',()=>{const L=lamp();if(L){if(L.night)delete L.night;else L.night=true;save()}});
  rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;
  {const{hemi,sun,fill}=lightsOf();saved={sky:hemi.color.getHex(),gr:hemi.groundColor.getHex(),h:hemi.intensity,c:sun.color.getHex(),s:sun.intensity,p:sun.position.toArray(),f:fill?fill.intensity:0}}
  buildSky();R=rig(sc)}
window.GRLuz={init,tick,add,script,rig,on,isNight:()=>isNight(data().h),hour:()=>data().h,hideSky,cineRules,KINDS};
})();
