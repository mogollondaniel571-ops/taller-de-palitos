/* Game Resources Creator: dar forma y deformar el modelo (torcer/doblar, esculpir y jaula).
   Trabaja sobre el objeto elegido y usa las variables del modelador. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),f5=n=>+n.toFixed(5),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const copia=o=>JSON.parse(JSON.stringify({verts:o.verts,faces:o.faces,round:o.round,px:o.px||null}));
let modo=null,S=null,pan=null,guias=null,aro=null,antes='move',ultimo=null,picando=null;
const OPC={tam:28,fza:50,sim:true,pincel:'jalar',eje:1,pts:3,sim2:false};
const DEF=[['giro','Torcer',-360,360,'°'],['dobla','Doblar',-180,180,'°'],['afila','Afilar',-100,100,'%'],['estira','Estirar',-60,200,'%'],['bola','Volver bola',0,100,'%']];
const val={};
let ocupado=false; /* mientras se cierra, el repintado no debe volver a abrir */

/* ---------- más puntos donde hacen falta, sin cambiar la forma ---------- */
function cortar(o,parte,tope){
  let V=o.verts.map(v=>v.slice()),F=o.faces.map(f=>Object.assign({},f,{v:f.v.slice()}));
  const ext=[0,1,2].map(k=>{let a=1e9,b=-1e9;for(const v of V){if(v[k]<a)a=v[k];if(v[k]>b)b=v[k]}return b-a}),lim=Math.max(.02,Math.max(...ext)/parte);
  const media=L=>{const n=L.length;return L[0].map((_,k)=>L.reduce((a,p)=>a+p[k],0)/n)};
  const punto=p=>V.push(p.map(f5))-1;
  const cara=(f,v,uv)=>{const c={v,c:f.c.slice()};if(f.t)c.t=f.t;if(f.c0)c.c0=f.c0.slice();if(f.uv)c.uv=uv;return c};
  /* las tapas redondas (muchos lados) se parten en anillos para que puedan doblarse */
  const R=[];for(const f of F){const n=f.v.length;if(n<=4){R.push(f);continue}
    const cv=media(f.v.map(i=>V[i])),cu=f.uv&&media(f.uv);let fuera=f.v,fu=f.uv;
    for(const t of[.66,.33]){const dentro=f.v.map(i=>punto(V[i].map((x,k)=>cv[k]+(x-cv[k])*t))),du=f.uv&&f.uv.map(u=>u.map((x,k)=>cu[k]+(x-cu[k])*t));
      for(let i=0;i<n;i++){const j=(i+1)%n;R.push(cara(f,[fuera[i],fuera[j],dentro[j],dentro[i]],f.uv&&[fu[i],fu[j],du[j],du[i]]))}fuera=dentro;fu=du}
    const c=punto(cv);for(let i=0;i<n;i++){const j=(i+1)%n;R.push(cara(f,[fuera[i],fuera[j],c],f.uv&&[fu[i],fu[j],cu]))}}
  F=R;
  const largo=(a,b)=>Math.hypot(V[a][0]-V[b][0],V[a][1]-V[b][1],V[a][2]-V[b][2]);
  for(let vuelta=0;vuelta<6&&F.length<tope;vuelta++){
    const marca=new Map(),k=(a,b)=>a<b?a+'_'+b:b+'_'+a;
    for(const f of F)f.v.forEach((a,i)=>{const b=f.v[(i+1)%f.v.length];if(largo(a,b)>lim*1.001)marca.set(k(a,b),-1)});
    if(!marca.size)break;
    /* si la vuelta dispararía la cantidad de caras, se deja como está */
    let van=0;for(const f of F){const q=f.v.filter((a,i)=>marca.has(k(a,f.v[(i+1)%f.v.length]))).length;van+=!q?1:q===f.v.length?4:q===1?2:3}
    if(van>tope*1.4&&F.length>200)break;
    const med=(a,b)=>{const c=k(a,b);let m=marca.get(c);if(m===-1){m=punto(V[a].map((x,j)=>(x+V[b][j])/2));marca.set(c,m)}return m};
    const N=[];
    for(const f of F){const n=f.v.length,hay=f.v.map((a,i)=>marca.has(k(a,f.v[(i+1)%n]))),cuantos=hay.filter(Boolean).length;
      if(!cuantos){N.push(f);continue}
      const m=f.v.map((a,i)=>hay[i]?med(a,f.v[(i+1)%n]):-1),mu=f.uv&&f.uv.map((u,i)=>media([u,f.uv[(i+1)%n]])),U=i=>f.uv&&f.uv[i];
      if(n===4&&cuantos===2&&(hay[0]&&hay[2]||hay[1]&&hay[3])){const s=hay[0]?0:1,v=i=>f.v[(i+s)%4],u=i=>U((i+s)%4);
        N.push(cara(f,[v(0),m[s],m[(s+2)%4],v(3)],f.uv&&[u(0),mu[s],mu[(s+2)%4],u(3)]),cara(f,[m[s],v(1),v(2),m[(s+2)%4]],f.uv&&[mu[s],u(1),u(2),mu[(s+2)%4]]))}
      else if(n===4&&cuantos===4){const c=punto(media(f.v.map(i=>V[i]))),cu=f.uv&&media(f.uv);
        for(let i=0;i<4;i++){const p=(i+3)%4;N.push(cara(f,[f.v[i],m[i],c,m[p]],f.uv&&[U(i),mu[i],cu,mu[p]]))}}
      else if(n===3){
        if(cuantos===3){for(let i=0;i<3;i++){const p=(i+2)%3;N.push(cara(f,[f.v[i],m[i],m[p]],f.uv&&[U(i),mu[i],mu[p]]))}N.push(cara(f,[m[0],m[1],m[2]],f.uv&&[mu[0],mu[1],mu[2]]))}
        else if(cuantos===1){const i=hay.indexOf(true),j=(i+1)%3,h=(i+2)%3;N.push(cara(f,[f.v[i],m[i],f.v[h]],f.uv&&[U(i),mu[i],U(h)]),cara(f,[m[i],f.v[j],f.v[h]],f.uv&&[mu[i],U(j),U(h)]))}
        else{const i=(hay.indexOf(false)+1)%3,j=(i+1)%3,h=(i+2)%3;N.push(cara(f,[f.v[j],m[j],m[i]],f.uv&&[U(j),mu[j],mu[i]]),cara(f,[f.v[i],m[i],m[j],f.v[h]],f.uv&&[U(i),mu[i],mu[j],U(h)]))}}
      else if(n===4&&cuantos===1){const i=hay.indexOf(true),v=t=>f.v[(i+t)%4],u=t=>U((i+t)%4);
        N.push(cara(f,[v(0),m[i],v(3)],f.uv&&[u(0),mu[i],u(3)]),cara(f,[m[i],v(2),v(3)],f.uv&&[mu[i],u(2),u(3)]),cara(f,[m[i],v(1),v(2)],f.uv&&[mu[i],u(1),u(2)]))}
      else{const borde=[],bu=[];f.v.forEach((a,i)=>{borde.push(a);bu.push(U(i));if(hay[i]){borde.push(m[i]);bu.push(mu&&mu[i])}});
        const c=punto(media(f.v.map(i=>V[i]))),cu=f.uv&&media(f.uv);
        for(let i=0;i<borde.length;i++){const j=(i+1)%borde.length;N.push(cara(f,[borde[i],borde[j],c],f.uv&&[bu[i],bu[j],cu]))}}}
    F=N}
  o.verts=V;o.faces=F}
function preparar(o,parte,tope){
  if(o.round>0){let V=o.verts,F=o.faces;for(let l=0;l<(o.det||2)&&F.length<tope/2;l++)({V,F}=subdiv(V,F,o.round));
    o.verts=V.map(v=>v.map(f5));o.faces=F.map(f=>{const c={v:f.v,c:f.c.slice()};if(f.t)c.t=f.t;return c});o.round=0}
  cortar(o,parte,tope);selFace=-1}

/* ---------- estado: original guardado hasta aplicar ---------- */
const vivo=()=>S&&objs.includes(S.o);
function caja(V){const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const v of V)for(let k=0;k<3;k++){if(v[k]<mn[k])mn[k]=v[k];if(v[k]>mx[k])mx[k]=v[k]}
  return{mn,mx,c:mn.map((a,k)=>(a+mx[k])/2),h:mn.map((a,k)=>(mx[k]-a)/2),s:mn.map((a,k)=>mx[k]-a)}}
function puede(o){if(!o){aviso('Toca primero un objeto');return false}if(o.lock){aviso('Ese objeto está bloqueado');return false}if(o.rig){aviso('Tiene huesos: quítalos primero para darle forma');return false}
  if(o.fx||o.lt){aviso('Esto no se puede deformar');return false}return true}
const aviso=t=>{$g('hint').textContent=t};
function empezar(o){S={o,orig:copia(o),listo:false,sucio:false};for(const d of DEF)val[d[0]]=0}
function alistar(){if(!vivo()||S.listo)return;const o=S.o;preparar(o,modo==='esculpir'?13:modo==='jaula'?7:9,modo==='esculpir'?2400:1800);delete o.px;S.base=o.verts.map(v=>v.slice());S.box=caja(S.base);S.listo=true;rebuild(o);
  if(modo==='jaula')armar()}
function volver(o,g){o.verts=g.verts.map(v=>v.slice());o.faces=JSON.parse(JSON.stringify(g.faces));o.round=g.round;if(g.px)o.px=JSON.parse(JSON.stringify(g.px));selFace=-1;rebuild(o)}
/* aplica (guardar=true) o deja el objeto como estaba */
function cerrar(guardar){if(!S)return;const s=S;S=null;for(const d of DEF)val[d[0]]=0;quitarGuias();if(!objs.includes(s.o))return;
  const ya=ocupado;ocupado=true;
  try{if(!guardar||!s.sucio){if(s.listo){volver(s.o,s.orig);refresh()}}else{rebuild(s.o);refresh();commit()}}finally{ocupado=ya}}

/* ---------- 1) deformar con barras ---------- */
function deformar(){if(!vivo())return;alistar();const o=S.o,b=S.box,a=+OPC.eje,u=a===1?0:1,w=3-a-u,ha=b.h[a]||1e-6;
  const gi=val.giro*Math.PI/180,phi=val.dobla*Math.PI/180,af=val.afila/100,es=val.estira/100,bo=val.bola/100;
  o.verts=S.base.map(p0=>{const p=p0.slice();
    if(bo){const q=p.map((x,k)=>(x-b.c[k])/(b.h[k]||1e-6)),l=Math.hypot(...q);if(l>1e-6)for(let k=0;k<3;k++)p[k]+=(b.c[k]+q[k]/l*b.h[k]-p[k])*bo}
    const t=clamp((p[a]-b.c[a])/ha,-1.5,1.5);
    if(af){const k=Math.max(.02,1-af*(t+1)/2);p[u]=b.c[u]+(p[u]-b.c[u])*k;p[w]=b.c[w]+(p[w]-b.c[w])*k}
    if(es){p[a]=b.c[a]+(p[a]-b.c[a])*(1+es);const k=1+(1/Math.sqrt(1+es)-1)*Math.max(0,1-t*t*.7);p[u]=b.c[u]+(p[u]-b.c[u])*k;p[w]=b.c[w]+(p[w]-b.c[w])*k}
    if(gi){const g=gi*t/2,x=p[u]-b.c[u],y=p[w]-b.c[w],c=Math.cos(g),s=Math.sin(g);p[u]=b.c[u]+x*c-y*s;p[w]=b.c[w]+x*s+y*c}
    if(Math.abs(phi)>1e-3){const L=2*ha*(1+es),R=L/phi,s=p[a]-b.c[a],d=p[u]-b.c[u],th=s/R;p[a]=b.c[a]+(R-d)*Math.sin(th);p[u]=b.c[u]+R-(R-d)*Math.cos(th)}
    return p.map(f5)});
  S.sucio=DEF.some(d=>val[d[0]]);rebuild(o,true);gizmo();wake()}
const gizmo=()=>{gz.visible=false;pdot.visible=false;hlClear()};

/* ---------- 2) esculpir ---------- */
function puntoEn(e){ndc(e);if(!vivo())return null;const o=S.o,L=o.twin?[o.mesh,o.twin]:[o.mesh],h=ray.intersectObjects(L,false)[0];if(!h)return null;
  const p=h.point,gemelo=h.object===o.twin;return{p:gemelo?[-p.x-o.pos[0],p.y-o.pos[1],p.z-o.pos[2]]:[p.x-o.pos[0],p.y-o.pos[1],p.z-o.pos[2]],w:p.clone(),n:h.face.normal.clone(),gemelo,d:h.distance}}
const radio=()=>{const b=S.box||caja(S.o.verts);return Math.max(.04,Math.max(...b.s)*OPC.tam/100)};
const peso=(d,r)=>{if(d>=r)return 0;const k=1-(d/r)*(d/r);return k*k};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const espejo=p=>[2*S.cx-p[0],p[1],p[2]];
/* normales de cada punto (los puntos repetidos en la misma posición se mueven juntos) */
function normales(o){const N=o.verts.map(()=>[0,0,0]);for(const f of o.faces){const n=normalOf(o.verts,f.v);for(const i of f.v){N[i][0]+=n[0];N[i][1]+=n[1];N[i][2]+=n[2]}}
  for(const n of N){const l=Math.hypot(...n)||1;n[0]/=l;n[1]/=l;n[2]/=l}return N}
function vecinos(o){if(S.vec&&S.vec.n===o.verts.length)return S.vec.L;const L=o.verts.map(()=>new Set());for(const f of o.faces)f.v.forEach((a,i)=>{const b=f.v[(i+1)%f.v.length];L[a].add(b);L[b].add(a)});S.vec={n:o.verts.length,L};return L}
function brocha(c,menos){const o=S.o,V=o.verts,r=radio(),f=OPC.fza/100,m=OPC.pincel;
  const centros=[c];if(OPC.sim&&Math.abs(c[0]-S.cx)>r*.15)centros.push(espejo(c));
  const N=m==='inflar'?normales(o):null,nb=m==='suavizar'?vecinos(o):null;
  for(const q of centros){
    const toca=[];for(let i=0;i<V.length;i++){const w=peso(dist(V[i],q),r);if(w)toca.push([i,w])}if(!toca.length)continue;
    if(m==='inflar'){const k=r*f*.09*(menos?-1:1);for(const[i,w]of toca)V[i]=V[i].map((x,j)=>f5(x+N[i][j]*k*w))}
    else if(m==='suavizar'){const nuevos=toca.map(([i,w])=>{const L=[...nb[i]];if(!L.length)return V[i];return V[i].map((x,j)=>f5(x+(L.reduce((a,n)=>a+V[n][j],0)/L.length-x)*w*f*.7))});toca.forEach(([i],k)=>V[i]=nuevos[k])}
    else{/* aplanar: se empuja hacia el plano medio de lo que toca la brocha */
      const n=[0,0,0],p=[0,0,0];let s=0;const NN=normales(o);for(const[i,w]of toca){for(let j=0;j<3;j++){p[j]+=V[i][j]*w;n[j]+=NN[i][j]*w}s+=w}
      const l=Math.hypot(...n)||1;for(let j=0;j<3;j++){p[j]/=s;n[j]/=l}
      for(const[i,w]of toca){const d=(V[i][0]-p[0])*n[0]+(V[i][1]-p[1])*n[1]+(V[i][2]-p[2])*n[2];V[i]=V[i].map((x,j)=>f5(x-n[j]*d*w*f*.6))}}}
  S.sucio=true;rebuild(o,true);gizmo()}
function trazoEmpieza(h,e){alistar();const o=S.o;S.box=caja(o.verts);if(!S.trazos)S.cx=S.box.c[0];S.trazos=1;
  if(OPC.pincel==='jalar'){const r=radio(),W=[],c=h.p,ce=OPC.sim&&Math.abs(c[0]-S.cx)>r*.15?espejo(c):null;
    for(let i=0;i<o.verts.length;i++){const a=peso(dist(o.verts[i],c),r),b=ce?peso(dist(o.verts[i],ce),r):0;if(a||b)W.push([i,o.verts[i].slice(),a,b])}
    const normal=cam.getWorldDirection(new THREE.Vector3()),plano=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,h.w);
    picando={jalar:true,W,plano,desde:h.w.clone(),gemelo:h.gemelo,f:.35+OPC.fza/77}}
  else{picando={jalar:false,ult:h.p};brocha(h.p,e.ctrlKey||e.altKey)}}
function trazoSigue(e){if(!picando||!vivo())return;const o=S.o;
  if(picando.jalar){ndc(e);const q=ray.ray.intersectPlane(picando.plano,new THREE.Vector3());if(!q)return;const d=q.sub(picando.desde).multiplyScalar(picando.f);if(picando.gemelo)d.x=-d.x;
    for(const[i,v,a,b]of picando.W)o.verts[i]=[f5(v[0]+d.x*a-d.x*b),f5(v[1]+d.y*Math.min(1,a+b)),f5(v[2]+d.z*Math.min(1,a+b))];
    S.sucio=true;rebuild(o,true);gizmo();ponerAro(e);return}
  const h=puntoEn(e);if(!h)return;ponerAro(e,h);if(dist(h.p,picando.ult)<radio()*.12)return;picando.ult=h.p;brocha(h.p,e.ctrlKey||e.altKey)}
function trazoTermina(){if(!picando)return;picando=null;if(!vivo()||!S.sucio)return;rebuild(S.o);refresh();gizmo();commit();
  /* cada trazo queda guardado: Atrás lo deshace */
  S.orig=copia(S.o);S.sucio=false}
function ponerAro(e,h){if(!aro)return;h=h||(e&&puntoEn(e));if(!h||modo!=='esculpir'){if(aro.visible){aro.visible=false;wake()}return}
  const r=radio(),w=h.w,n=h.n.clone();if(h.gemelo)n.x=-n.x;aro.visible=true;aro.position.copy(w).addScaledVector(n,.006);aro.scale.setScalar(r);aro.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n.normalize());wake()}

/* ---------- 3) jaula ---------- */
function armar(){quitarJaula();if(!vivo())return;const n=+OPC.pts,b=caja(S.o.verts),pad=Math.max(...b.s)*.04+.01;
  const mn=b.mn.map(v=>v-pad),s=b.s.map(v=>v+pad*2);S.base=S.o.verts.map(v=>v.slice());
  /* cada punto del modelo se guarda como su lugar relativo dentro de la jaula */
  S.uvw=S.base.map(v=>v.map((x,k)=>s[k]?(x-mn[k])/s[k]:0));
  const P=[],I=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){I.push([i,j,k]);P.push([mn[0]+s[0]*i/(n-1),mn[1]+s[1]*j/(n-1),mn[2]+s[2]*k/(n-1)])}
  S.J={n,P,ini:P.map(p=>p.slice()),I,activo:-1,s};
  guias=new THREE.Group();const geo=new THREE.SphereGeometry(1,10,8);
  S.J.bolas=P.map(()=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffd84d,depthTest:false,transparent:true}));m.renderOrder=1002;guias.add(m);return m});
  const pares=[];const id=(i,j,k)=>(i*n+j)*n+k;for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){if(i+1<n)pares.push(id(i,j,k),id(i+1,j,k));if(j+1<n)pares.push(id(i,j,k),id(i,j+1,k));if(k+1<n)pares.push(id(i,j,k),id(i,j,k+1))}
  S.J.pares=pares;S.J.lineas=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xb9a6f2,depthTest:false,transparent:true,opacity:.75}));S.J.lineas.renderOrder=1001;guias.add(S.J.lineas);
  sc.add(guias);pintarJaula()}
function pintarJaula(){if(!vivo()||!S.J)return;const J=S.J,o=S.o,p=o.pos,v=new THREE.Vector3(),r=cam.position.distanceTo(v.set(...o.pos))*.011;
  J.bolas.forEach((m,i)=>{m.position.set(J.P[i][0]+p[0],J.P[i][1]+p[1],J.P[i][2]+p[2]);m.scale.setScalar(i===J.activo?r*1.5:r);m.material.color.set(i===J.activo?0x8fdcc2:0xffd84d)});
  J.lineas.geometry.dispose();J.lineas.geometry=new THREE.BufferGeometry().setFromPoints(J.pares.map(i=>J.bolas[i].position));wake()}
const BEZ=(n,t)=>{const m=1-t;return n===2?[m,t]:n===3?[m*m,2*m*t,t*t]:[m*m*m,3*m*m*t,3*m*t*t,t*t*t]};
function doblarJaula(){const J=S.J,o=S.o,n=J.n;
  o.verts=S.uvw.map(q=>{const a=BEZ(n,q[0]),b=BEZ(n,q[1]),c=BEZ(n,q[2]);let x=0,y=0,z=0,h=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const ab=a[i]*b[j];for(let k=0;k<n;k++,h++){const w=ab*c[k],P=J.P[h];x+=P[0]*w;y+=P[1]*w;z+=P[2]*w}}return[f5(x),f5(y),f5(z)]});
  S.sucio=true;rebuild(o,true);gizmo()}
function cercano(e){if(!S||!S.J)return-1;let best=-1,bd=16*16,bz=1e9;S.J.bolas.forEach((m,i)=>{const p=scr(m.position.clone()),d=(p.x-e.clientX)**2+(p.y-e.clientY)**2,z=cam.position.distanceTo(m.position);if(d<bd-9||d<bd+9&&z<bz){best=i;bd=d;bz=z}});return best}
function jalaPunto(i,e){const J=S.J,m=J.bolas[i],plano=new THREE.Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(new THREE.Vector3()),m.position);ndc(e);const q=ray.ray.intersectPlane(plano,new THREE.Vector3())||m.position.clone();
  let par=-1;if(OPC.sim2){const[a,b,c]=J.I[i],n=J.n;if(a!==n-1-a)par=((n-1-a)*n+b)*n+c}
  J.activo=i;picando={punto:i,par,plano,desde:q.clone(),p0:J.P[i].slice(),q0:par>=0?J.P[par].slice():null};pintarJaula()}
function sigueJaula(e){ndc(e);const q=ray.ray.intersectPlane(picando.plano,new THREE.Vector3());if(!q)return;const d=q.sub(picando.desde),J=S.J;
  J.P[picando.punto]=[picando.p0[0]+d.x,picando.p0[1]+d.y,picando.p0[2]+d.z];if(picando.par>=0)J.P[picando.par]=[picando.q0[0]-d.x,picando.q0[1]+d.y,picando.q0[2]+d.z];
  doblarJaula();pintarJaula()}
function quitarJaula(){if(!guias)return;sc.remove(guias);guias.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material)x.material.dispose()});guias=null;if(S)S.J=null;wake()}
function quitarGuias(){quitarJaula();if(aro)aro.visible=false;picando=null;wake()}

/* ---------- ratón (lo llama el modelador) ---------- */
function down(e){if(!modo||tool!=='forma'||e.button===2)return false;
  if(modo==='jaula'){const i=cercano(e);if(i>=0){jalaPunto(i,e);return true}}
  ndc(e);let h=modo==='jaula'?null:puntoEn(e);
  if(!h){ndc(e);const x=hitObj();if(x&&(!vivo()||x.o!==S.o)){cerrar(true);sel=x.i;solo=x.o.id;marks=new Set([x.o.id]);selFace=-1;refresh();if(puede(x.o)){if(!S||S.o!==x.o)empezar(x.o);if(modo==='jaula')alistar();gizmo();h=modo==='esculpir'?puntoEn(e):null}if(!h)return true}}
  if(modo==='esculpir'&&h){trazoEmpieza(h,e);return true}
  return false}
function move(e){if(!picando)return;if(picando.punto!==undefined)sigueJaula(e);else trazoSigue(e)}
function up(){if(!picando)return;if(picando.punto!==undefined){picando=null;if(vivo())rebuild(S.o);gizmo()}else trazoTermina()}

/* ---------- panel ---------- */
const TIT={deformar:'🌀 Deformar',esculpir:'🗿 Esculpir',jaula:'🕸 Jaula'};
const B=(cls,txt,attr)=>`<button class="${cls}" ${attr||''}>${txt}</button>`;
const barra=(id,nom,min,max,v,un)=>`<label class="fl"><span>${nom}</span><b id="fo_${id}">${v}${un}</b></label><input type="range" data-r="${id}" data-u="${un}" min="${min}" max="${max}" value="${v}">`;
function pintarPanel(){if(!pan)return;pan.hidden=!modo;for(const[id,m]of[['tDef','deformar'],['tEsc','esculpir'],['tJau','jaula']]){const b=$g(id);if(b)b.classList.toggle('on',modo===m)}if(!modo)return;
  let h=`<div class="fh"><b>${TIT[modo]}</b>${B('fx','✕ Salir','data-a="salir"')}</div>`;
  if(modo==='deformar'){h+='<div class="fg g3">'+['↔ Ancho','↕ Alto','⤢ Fondo'].map((t,i)=>B(+OPC.eje===i?'on':'',t,`data-eje="${i}"`)).join('')+'</div>';
    h+=DEF.map(d=>barra(d[0],d[1],d[2],d[3],val[d[0]]||0,d[4])).join('');
    h+='<div class="fg">'+B('ok','✔ Aplicar','data-a="aplicar"')+B('','↺ En cero','data-a="cero"')+'</div>'}
  else if(modo==='esculpir'){h+='<div class="fg">'+[['jalar','✋ Jalar'],['inflar','🎈 Inflar'],['suavizar','🫧 Suavizar'],['aplanar','🥞 Aplanar']].map(([k,t])=>B(OPC.pincel===k?'on':'',t,`data-p="${k}"`)).join('')+'</div>';
    h+=barra('tam','Tamaño',8,70,OPC.tam,'%')+barra('fza','Fuerza',5,100,OPC.fza,'%');
    h+=`<label class="fc"><input type="checkbox" data-c="sim" ${OPC.sim?'checked':''}>🪞 Los dos lados a la vez</label>`;
    if(OPC.pincel==='inflar')h+='<p>Con Ctrl, hunde.</p>'}
  else{h+='<div class="fg g3">'+[2,3,4].map(n=>B(+OPC.pts===n?'on':'',n+' puntos',`data-n="${n}"`)).join('')+'</div>';
    h+=`<label class="fc"><input type="checkbox" data-c="sim2" ${OPC.sim2?'checked':''}>🪞 Los dos lados a la vez</label>`;
    h+='<div class="fg">'+B('ok','✔ Aplicar','data-a="aplicar"')+B('','↺ Reiniciar','data-a="reiniciar"')+'</div>'}
  pan.innerHTML=h}
function salir(guardar){const m=modo;modo=null;cerrar(guardar);pintarPanel();if(m&&tool==='forma')setTool(antes)}
function abrir(m){if(modo===m){salir(true);return}
  const o=objs[sel];if(!o&&objs.length!==1){aviso(objs.length?'Toca primero un objeto':'Crea primero una forma');return}
  const x=o||objs[0];if(!puede(x))return;
  if(modo)cerrar(true);else antes=tool==='forma'?'move':tool;
  if(!o){sel=0;solo=x.id;marks=new Set([x.id])}
  modo=m;selFace=-1;empezar(x);setTool('forma');
  if(m==='jaula')alistar();pintarPanel();gizmo();wake()}
/* cada vez que el modelador se repinta: si se cambió de herramienta u objeto, se ajusta */
function sync(){if(!modo||ocupado)return;ocupado=true;try{ajustar()}finally{ocupado=false}}
function ajustar(){
  if(tool!=='forma'){cerrar(true);modo=null;pintarPanel();return}
  if(S&&!objs.includes(S.o))S=null,quitarGuias();
  const o=objs[sel];
  if(o&&(!S||S.o!==o)){cerrar(true);if(puede(o)){empezar(o);if(modo==='jaula')alistar()}pintarPanel()}
  gizmo();if(S&&S.J){/* Atrás o un cambio de fuera: la jaula se vuelve a armar */if(S.J.n&&S.uvw.length!==S.o.verts.length)armar();else pintarJaula()}}
function init(){const st=document.createElement('style');st.textContent=
  '#fmPan{position:fixed;left:86px;top:64px;z-index:57;width:226px;max-height:calc(100vh - 80px);overflow:auto;display:flex;flex-direction:column;gap:7px;padding:12px;background:#24212bf7;border:1px solid #6d5fa8;border-radius:14px;box-shadow:0 12px 34px #000a;color:#ece9f4;font:600 12px Inter,system-ui,sans-serif;animation:fmIn .18s ease-out}'+
  '#fmPan[hidden]{display:none}@keyframes fmIn{from{opacity:0;transform:translateX(-10px)}}@media(prefers-reduced-motion:reduce){#fmPan{animation:none}}'+
  '#fmPan button{font:700 11.5px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:9px;padding:8px 4px;cursor:pointer;margin:0;width:auto;height:auto;min-height:0}#fmPan button:hover{border-color:#b9a6f2}#fmPan button.on{background:#b9a6f2;color:#17151d}#fmPan button.ok{background:#8fdcc2;color:#10261f}'+
  '#fmPan .fh{display:flex;justify-content:space-between;align-items:center;gap:8px}#fmPan .fh b{font-size:14px}#fmPan .fh button{padding:5px 9px}'+
  '#fmPan .fg{display:grid;grid-template-columns:1fr 1fr;gap:5px}#fmPan .fg.g3{grid-template-columns:1fr 1fr 1fr}#fmPan .fl{display:flex;justify-content:space-between;margin-top:3px}#fmPan .fl b{color:#8fdcc2}#fmPan input[type=range]{width:100%;margin:0}#fmPan .fc{display:flex;gap:7px;align-items:center}#fmPan p{margin:0;color:#a49fb4}';
  document.head.appendChild(st);
  pan=document.createElement('div');pan.id='fmPan';pan.hidden=true;document.body.appendChild(pan);
  const caja=document.createElement('div');caja.hidden=true;document.body.appendChild(caja);
  for(const[id,m,t]of[['tDef','deformar','🌀 Deformar'],['tEsc','esculpir','🗿 Esculpir'],['tJau','jaula','🕸 Jaula']]){const b=document.createElement('button');b.id=id;b.textContent=t;b.title=t.slice(t.indexOf(' ')+1);b.onclick=()=>abrir(m);caja.appendChild(b)}
  aro=new THREE.Group();aro.visible=false;for(const[a,b,c,op]of[[.93,1,0xffffff,.95],[.06,0,0xffd84d,1]]){const m=new THREE.Mesh(b?new THREE.RingGeometry(a,b,48):new THREE.CircleGeometry(a,16),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthTest:false,side:THREE.DoubleSide}));m.renderOrder=1003;aro.add(m)}sc.add(aro);
  pan.addEventListener('keydown',e=>e.stopPropagation());
  pan.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.a==='salir')salir(true);
    else if(d.a==='aplicar'){const eraJaula=modo==='jaula',o=S&&S.o;cerrar(true);if(o&&objs.includes(o)){empezar(o);if(eraJaula)alistar()}pintarPanel();gizmo();aviso('Aplicado')}
    else if(d.a==='cero'){for(const x of DEF)val[x[0]]=0;if(S&&S.listo){deformar()}pintarPanel()}
    else if(d.a==='reiniciar'){if(vivo()&&S.listo){S.o.verts=S.base.map(v=>v.slice());rebuild(S.o);S.sucio=false;armar();gizmo()}}
    else if(d.eje!==undefined){OPC.eje=+d.eje;if(S&&S.sucio)deformar();pintarPanel()}
    else if(d.p){OPC.pincel=d.p;pintarPanel()}
    else if(d.n){OPC.pts=+d.n;if(vivo()&&S.listo){/* lo ya deformado se conserva */armar();gizmo()}pintarPanel()}});
  pan.addEventListener('input',e=>{const r=e.target.dataset.r;if(!r)return;const v=+e.target.value,t=$g('fo_'+r);if(t)t.textContent=v+e.target.dataset.u;
    if(r==='tam'||r==='fza')OPC[r]=v;else{val[r]=v;if(!vivo()){const o=objs[sel];if(!puede(o))return;empezar(o);val[r]=v}deformar()}});
  pan.addEventListener('change',e=>{const c=e.target.dataset.c;if(c)OPC[c]=e.target.checked;else if(e.target.dataset.r&&vivo()&&S.listo&&modo==='deformar'){rebuild(S.o);gizmo()}});
  $g('gl').addEventListener('pointermove',e=>{if(modo==='esculpir'&&!picando&&!e.buttons){ponerAro(e)}});
  $g('gl').addEventListener('pointerleave',()=>{if(aro&&aro.visible&&!picando){aro.visible=false;wake()}});
  addEventListener('keydown',e=>{if(!modo||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;
    if(e.key==='Escape'){e.stopImmediatePropagation();salir(false)}else if(e.key==='Enter'){e.preventDefault();salir(true)}
    else if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){/* lo que esté sin aplicar se descarta antes de ir atrás */if(S&&S.sucio){e.stopImmediatePropagation();e.preventDefault();volver(S.o,S.orig);const o=S.o;S=null;quitarGuias();refresh();if(!S){empezar(o);if(modo==='jaula')alistar()}pintarPanel()}}},true);
  const viejo=window.GR3Dui;window.GR3Dui=function(){if(viejo)viejo();sync()}}
/* antes de exportar o guardar no hace falta nada: lo que se ve ya está en el objeto */
window.GRForma={init,down,move,up,abrir,salir,sync,on:()=>!!modo,_estado:()=>({modo,S,OPC,val}),_cortar:cortar};
})();
