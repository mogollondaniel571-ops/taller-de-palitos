/* Game Resources Creator: chat que arma modelos 3D con recetas y las herramientas del Modelador. */
(function(){
'use strict';
const PI=Math.PI,COL={rojo:'#e5423f',azul:'#3b82f6',verde:'#3fae52',amarillo:'#ffd23f',naranja:'#ff8c2b',morado:'#8e5cf7',violeta:'#8e5cf7',rosa:'#ff7eb6',rosado:'#ff7eb6',negro:'#26252b',blanco:'#f2f2f5',gris:'#8b90a0',cafe:'#8a5a2b',marron:'#8a5a2b',celeste:'#4fc3ff',cian:'#2fd6d0',turquesa:'#2fd6d0',dorado:'#ffc93c',plateado:'#cfd6e4'};
const MATW={madera:'madera',piedra:'piedra',ladrillo:'ladrillo',ladrillos:'ladrillo',metal:'metal',hierro:'metal',acero:'metalico',metalico:'metalico',oro:'oro',pasto:'pasto',tierra:'tierra',arena:'arena',agua:'agua',vidrio:'vidrio',cristalino:'vidrio',hielo:'vidrio',lava:'lava',tela:'tela',cuero:'cuero',camuflaje:'camo',militar:'camo',brillante:'brillante',rocoso:'rocoso',plastico:'plastico',granito:'granito',suave:'suave',gelatina:'gelatina',gelatinoso:'gelatina',marmol:'marmol',galaxia:'galaxia',espacial:'galaxia',escamas:'escamas',escamoso:'escamas',panal:'panal',miel:'panal',circuito:'circuito',circuitos:'circuito',carbono:'carbono',oxido:'oxido',oxidado:'oxido',tachones:'tachones',holografico:'holo',peluche:'peluche',peludo:'peluche',neon:'neon'};
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

/* ---------- piezas ---------- */
let R=Math.random;
const rnd=(a,b)=>a+R()*(b-a),pick=L=>L[Math.floor(R()*L.length)];
function faceData(verts,faces,color){const c=hex2c(color);return{verts,faces:faces.map(v=>({v:v.v||v,c:c.slice()}))}}
/* coloca una pieza: s=tamaño, r=giro en grados, p=posición de su centro, t=textura */
function place(g,o){const s=o.s||[1,1,1],r=(o.r||[0,0,0]).map(a=>a*PI/180),p=o.p||[0,0,0];
  const q=new THREE.Quaternion(),ax=[[1,0,0],[0,1,0],[0,0,1]];for(let i=2;i>=0;i--)if(r[i])q.multiply(new THREE.Quaternion().setFromAxisAngle(V3(ax[i]),r[i]));
  g.verts=g.verts.map(v=>V3([v[0]*s[0],v[1]*s[1],v[2]*s[2]]).applyQuaternion(q).toArray().map(n=>+n.toFixed(5)));
  if(o.t)g.faces.forEach(f=>putTex(f,o.t));
  return{type:o.type||'cube',pos:p.slice(),verts:g.verts,faces:g.faces,accent:o.accent,keep:o.keep,hinge:o.hinge,wheel:o.wheel,fly:o.fly}}
function P(type,color,o){const g=prim(type);return place(faceData(g.verts,g.faces,color),Object.assign({type},o))}
/* torno: perfil de [radio, altura] de abajo hacia arriba (barriles, pociones, troncos) */
function lathe(prof,color,o={},n=24){const V=[],F=[],id=new Map(),add=v=>{const q=v.map(x=>+x.toFixed(5)),k=q.join();if(!id.has(k))id.set(k,V.push(q)-1);return id.get(k)};
  const at=(i,pr)=>[Math.cos(i/n*PI*2)*pr[0],pr[1],Math.sin(i/n*PI*2)*pr[0]];
  for(let j=0;j<prof.length-1;j++)for(let i=0;i<n;i++){const q=[...new Set([at(i,prof[j]),at(i,prof[j+1]),at(i+1,prof[j+1]),at(i+1,prof[j])].map(add))];if(q.length>2)F.push(q)}
  let vol=0;for(const f of F)for(let k=1;k<f.length-1;k++){const a=V[f[0]],b=V[f[k]],c=V[f[k+1]];vol+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])}
  if(vol<0)F.forEach(f=>f.reverse());return place(faceData(V,F,color),Object.assign({type:'cyl'},o))}
/* figura plana con grosor y orillas biseladas (hojas, escudos, hachas, coronas) */
function ears(P){const I=P.map((_,i)=>i),T=[],turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let guard=500;
  while(I.length>3&&guard--)for(let i=0;i<I.length;i++){const a=I[(i+I.length-1)%I.length],b=I[i],c=I[(i+1)%I.length];if(turn(P[a],P[b],P[c])<=1e-9)continue;
    if(I.some(p=>p!==a&&p!==b&&p!==c&&turn(P[a],P[b],P[p])>=0&&turn(P[b],P[c],P[p])>=0&&turn(P[c],P[a],P[p])>=0))continue;T.push([a,b,c]);I.splice(i,1);break}
  T.push(I.slice(0,3));return T}
function slab(pts,depth,bev,color,o){const area=pts.reduce((a,p,i)=>{const q=pts[(i+1)%pts.length];return a+p[0]*q[1]-q[0]*p[1]},0);if(area<0)pts=pts.slice().reverse();
  const n=pts.length,cx=pts.reduce((a,p)=>a+p[0],0)/n,cy=pts.reduce((a,p)=>a+p[1],0)/n;
  const inner=pts.map(p=>{const d=Math.hypot(p[0]-cx,p[1]-cy)||1,k=Math.max(.3,1-bev/d);return[cx+(p[0]-cx)*k,cy+(p[1]-cy)*k]});
  const h=depth/2,V=[...inner.map(p=>[...p,h]),...pts.map(p=>[...p,h*.3]),...pts.map(p=>[...p,-h*.3]),...inner.map(p=>[...p,-h])],F=[];
  for(const t of ears(inner)){F.push(t.slice());F.push([t[0],t[2],t[1]].map(i=>i+3*n))}
  for(let i=0;i<n;i++){const j=(i+1)%n;for(let l=0;l<3;l++){const a=l*n,b=(l+1)*n;F.push([b+i,b+j,a+j,a+i])}}
  return place(faceData(V,F,color),Object.assign({type:'cube'},o))}
const ring=(n,a,b=a,rot=PI/2)=>Array.from({length:n},(_,i)=>{const t=rot+i/n*PI*2,k=i%2?b:a;return[Math.cos(t)*k,Math.sin(t)*k]});
const blob=(r,color,o={},noise=.18)=>{const g=prim('sphere'),f=[rnd(3,6),rnd(3,6),rnd(3,6)];g.verts=g.verts.map(v=>{const k=1+noise*Math.sin(v[0]*f[0]*1.7+1)*Math.sin(v[1]*f[1]*1.7+2)*Math.sin(v[2]*f[2]*1.7+3)*1.6;return v.map(x=>x*k)});return place(faceData(g.verts,g.faces,color),Object.assign({type:'sphere',s:[r*2,r*2,r*2]},o))};
const box=(c,s,p,o={})=>P(o.hard?'cube':'rcube',c,Object.assign({s,p},o));
const cyl=(c,d,h,p,o={})=>P('cyl',c,Object.assign({s:[d,h,d],p},o));
const ball=(c,d,p,o={})=>P('sphere',c,Object.assign({s:[d,d,d],p},o));

/* ---------- piezas detalladas ---------- */
/* cierra cualquier malla y la voltea si quedó al revés */
function solid(V,F,color,o){let vol=0;for(const f of F)for(let k=1;k<f.length-1;k++){const a=V[f[0]],b=V[f[k]],c=V[f[k+1]];vol+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])}
  if(vol<0)F.forEach(f=>f.reverse());return place(faceData(V,F,color),Object.assign({type:'cube'},o))}
const shade=(hex,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
/* caja con las orillas biseladas (el bisel mide lo mismo en todos los lados) */
function bv(c,s,p,o={},r){const h=s.map(x=>x/2),b=Math.min(r??.025,...h.map(x=>x*.7)),V=[],F=[],id=new Map();
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const g=[x,y,z],k=g.join();const q=[0,1,2].map(a=>{const v=[0,1,2].map(i=>g[i]*(i===a?h[i]:h[i]-b));return V.push(v)-1});id.set(k,q)}
  const at=(x,y,z,a)=>id.get([x,y,z].join())[a],quad=(f,n)=>{const [p0,p1,p2]=[V[f[0]],V[f[1]],V[f[2]]],u=p1.map((v,i)=>v-p0[i]),w=p2.map((v,i)=>v-p0[i]),cr=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];F.push(cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]<0?f.reverse():f)};
  for(let a=0;a<3;a++)for(const s0 of[-1,1]){const u=(a+1)%3,w=(a+2)%3,n=[0,0,0];n[a]=s0;quad([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const g=[0,0,0];g[a]=s0;g[u]=i;g[w]=j;return at(...g,a)}),n)}
  for(let a=0;a<3;a++){const u=(a+1)%3,w=(a+2)%3;for(const i of[-1,1])for(const j of[-1,1]){const g=t=>{const q=[0,0,0];q[a]=t;q[u]=i;q[w]=j;return q};const n=[0,0,0];n[u]=i;n[w]=j;quad([at(...g(-1),u),at(...g(1),u),at(...g(1),w),at(...g(-1),w)],n)}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])quad([at(x,y,z,0),at(x,y,z,1),at(x,y,z,2)],[x,y,z]);
  return place(faceData(V,F,c),Object.assign({type:'cube',p},o))}
/* tubo que sigue una línea de puntos; r = radio fijo o uno por punto (para ramas, cuernos, asas, cuerdas) */
function tube(pts,r,c,o={},n=8){const V=[],F=[],P=pts.map(V3),rad=i=>Array.isArray(r)?r[i]:r;let ref=V3([0,0,1]);
  if(P[1].clone().sub(P[0]).normalize().z**2>.8)ref=V3([1,0,0]);
  P.forEach((p,i)=>{const d=P[Math.min(i+1,P.length-1)].clone().sub(P[Math.max(i-1,0)]).normalize(),a=ref.clone().cross(d).normalize(),b=d.clone().cross(a);ref=a.clone().cross(d).negate();if(ref.lengthSq()<.5)ref=b;
    for(let k=0;k<n;k++){const t=k/n*PI*2;V.push(p.clone().addScaledVector(a,Math.cos(t)*rad(i)).addScaledVector(b,Math.sin(t)*rad(i)).toArray())}});
  for(let i=0;i<P.length-1;i++)for(let k=0;k<n;k++){const j=(k+1)%n;F.push([i*n+k,i*n+j,(i+1)*n+j,(i+1)*n+k])}
  F.push([...Array(n).keys()].reverse());F.push([...Array(n).keys()].map(k=>(P.length-1)*n+k));return solid(V,F,c,o)}
/* arco de puntos en el plano XY (o XZ con plano='xz') */
const arc=(cx,cy,rx,ry,a0,a1,n,z=0,xz)=>Array.from({length:n+1},(_,i)=>{const t=(a0+(a1-a0)*i/n)*PI/180,x=cx+Math.cos(t)*rx,y=cy+Math.sin(t)*ry;return xz?[x,z,y]:[x,y,z]});
/* aro (línea cerrada convertida en tubo) */
function loop(pts,r,c,o={},n=6){const V=[],F=[],P=pts.map(V3),m=P.length;let nrm=V3([0,0,0]);P.forEach((p,i)=>nrm.add(p.clone().cross(P[(i+1)%m])));nrm.normalize();
  P.forEach((p,i)=>{const d=P[(i+1)%m].clone().sub(P[(i+m-1)%m]).normalize(),a=nrm.clone(),b=d.clone().cross(a).normalize();for(let k=0;k<n;k++){const t=k/n*PI*2;V.push(p.clone().addScaledVector(a,Math.cos(t)*r).addScaledVector(b,Math.sin(t)*r).toArray())}});
  for(let i=0;i<m;i++)for(let k=0;k<n;k++){const j=(k+1)%n,q=(i+1)%m;F.push([i*n+k,i*n+j,q*n+j,q*n+k])}return solid(V,F,c,o)}
const hoop=(c,rad,r,p,o={},axis='y',seg=20)=>loop(Array.from({length:seg},(_,i)=>{const t=i/seg*PI*2,x=Math.cos(t)*rad,y=Math.sin(t)*rad;return axis==='y'?[x,0,y]:axis==='x'?[0,x,y]:[x,y,0]}),r,c,Object.assign({p},o));
/* remache o bolita barata */
const stud=(c,d,p,o={})=>lathe([[0,-.5],[.36,-.36],[.5,0],[.36,.36],[0,.5]].map(q=>[q[0]*d,q[1]*d]),c,Object.assign({p,type:'sphere'},o),8);
/* piedra facetada */
function rock(c,s,p,o={},noise=.22){const t=(1+Math.sqrt(5))/2,B=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]],V=B.map(v=>V3(v).normalize().toArray());
  let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const mid=new Map(),m=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!mid.has(k))mid.set(k,V.push(V3(V[a]).add(V3(V[b])).normalize().toArray())-1);return mid.get(k)};
  F=F.flatMap(([a,b,d])=>{const x=m(a,b),y=m(b,d),z=m(d,a);return[[a,x,z],[b,y,x],[d,z,y],[x,y,z]]});
  const W=V.map(v=>{const k=1+(R()-.5)*2*noise;return[v[0]*k*s[0]/2,Math.max(-.38,v[1]*k)*s[1]/2,v[2]*k*s[2]/2]});
  const g=solid(W,F,c,Object.assign({type:'sphere',p},o));if(!o.t)g.faces.forEach(f=>f.c=hex2c(shade(c,.86+R()*.28)));return g}
/* punta en estrella (copas de pino, llamas) */
function skirt(c,rad,h,p,o={},n=11){const V=[],F=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*PI*2,k=i%2?.74:1,y=i%2?h*.09:0;V.push([Math.cos(a)*rad*k,y,Math.sin(a)*rad*k])}
  for(let i=0;i<n*2;i++){const a=i/(n*2)*PI*2,k=i%2?.34:.44;V.push([Math.cos(a)*rad*k,h*.55,Math.sin(a)*rad*k])}const top=V.push([0,h,0])-1,bot=V.push([0,h*.18,0])-1;
  for(let i=0;i<n*2;i++){const j=(i+1)%(n*2);F.push([i,j,n*2+j,n*2+i],[n*2+i,n*2+j,top],[j,i,bot])}return solid(V,F,c,Object.assign({p},o))}
/* hoja de espada: filo a los lados y lomo al centro. L = [mitad del ancho, altura, desvío] */
function blade(L,th,c,o){const V=[],F=[],m=L.length-1;for(let i=0;i<m;i++){const[w,y,x=0]=L[i];V.push([x-w,y,0],[x,y,th],[x+w,y,0],[x,y,-th])}const tip=V.push([L[m][2]||0,L[m][1],0])-1;
  for(let i=0;i<m-1;i++)for(let k=0;k<4;k++){const j=(k+1)%4;F.push([i*4+k,i*4+j,(i+1)*4+j,(i+1)*4+k])}for(let k=0;k<4;k++)F.push([(m-1)*4+k,(m-1)*4+(k+1)%4,tip]);F.push([3,2,1,0]);
  const g=solid(V,F,c,o);return g}
/* junta varias piezas en una sola (una rueda, una ventana…) */
function merge(L,o={}){const c=o.at||boxOf(L).c,verts=[],faces=[];for(const g of L){const n=verts.length;for(const v of g.verts)verts.push(v.map((x,a)=>+(x+g.pos[a]-c[a]).toFixed(5)));for(const f of g.faces)faces.push(Object.assign({},f,{v:f.v.map(i=>i+n),c:f.c.slice()}))}
  return{type:o.type||'cube',pos:c.slice(),verts,faces,wheel:o.wheel,hinge:o.hinge,keep:o.keep,accent:o.accent}}

/* ---------- recetas: (v = opción 0,1,2 ; m = color o material pedido) ---------- */
const TINT=['brillante','metalico','plastico','suave','gelatina','neon','escamas','tachones','peluche'];
const M=(m,def,tx)=>({c:m.color||def,t:m.tex!==undefined?m.tex:m.color&&!TINT.includes(tx)?'suave':tx});
const WOOD='#8a5a2b',DARK='#5a3a1c',STEEL='#c9d2e0',GOLD='#ffc93c',STONE='#8b90a0',LEAF='#3fae52';
const RECIPES={
 espada:['⚔','Espada',['de caballero','mágica','pirata'],(v,m)=>{const b=M(m,[STEEL,'#57e6ff','#d9d9de'][v],['metalico','neon','metal'][v]),L=rnd(1.25,1.45),
   sec=v===2?[[.1,0],[.1,L*.3,.02],[.13,L*.6,.07],[.17,L*.8,.15],[.12,L*.93,.24],[0,L*1.02,.34]]:v===1?[[.085,0],[.1,L*.12],[.07,L*.3],[.15,L*.5],[.08,L*.62],[.17,L*.8],[.09,L*.93],[0,L*1.1]]:[[.115,0],[.1,L*.08],[.095,L*.7],[.085,L*.88],[0,L*1.04]],
   g=v===1?'#8e5cf7':GOLD,gt=v===1?'brillante':'oro',parts=[blade(sec,v===2?.03:.04,b.c,{p:[0,.54,0],t:b.t})];
   if(v===2){parts.push(tube([[-.2,.4,0],[-.12,.5,0],[0,.51,0],[.12,.5,0],[.2,.58,0]],[.035,.05,.06,.05,.03],g,{t:gt}),tube([[.14,.49,0],[.21,.34,0],[.19,.18,0],[.05,.07,0]],.022,g,{t:gt}))}
   else{const q=v?.34:.38;parts.push(tube([[-q,.56,0],[-q*.75,.49,0],[-.1,.47,0],[.1,.47,0],[q*.75,.49,0],[q,.56,0]],[.028,.044,.062,.062,.044,.028],g,{t:gt}));for(const x of[-q,q])parts.push(stud(g,.09,[x,.57,0],{t:gt}));parts.push(bv(g,[.16,.17,.13],[0,.48,0],{t:gt},.04))}
   parts.push(cyl(v===2?DARK:'#4a2f1a',.095,.34,[0,.25,0],{t:'cuero'}));for(let i=0;i<5;i++)parts.push(hoop(v===1?'#57e6ff':'#2e1c0f',.05,.012,[0,.13+i*.065,0],{t:v===1?'neon':'cuero'},'y',12));
   parts.push(hoop(g,.055,.02,[0,.08,0],{t:gt},'y',14),lathe([[0,-.09],[.05,-.08],[.085,-.02],[.075,.04],[.04,.08],[0,.085]],g,{p:[0,.01,0],t:gt},10));
   for(const z of[.075,-.075])parts.push(rock(['#e5423f','#57e6ff','#3fae52'][v],[.09,.11,.05],[0,.48,z],{t:v===1?'neon':'brillante'},.04));
   if(v===1)for(let i=0;i<3;i++)parts.push(bv('#ffffff',[.022,.09,.096],[0,.85+i*.24,0],{t:'neon'},.008));else parts.push(bv(shade(STEEL,.75),[.022,L*.6,.092],[0,.62+L*.3,0],{t:'metal'},.008));
   return parts}],
 hacha:['🪓','Hacha',['de leñador','de guerra','mágica'],(v,m)=>{const h=M(m,[STEEL,'#9aa3b5','#b06bff'][v],['metal','metalico','neon'][v]),
   head=[[0,-.13],[.14,-.16],[.3,-.33],[.4,-.22],[.45,-.05],[.45,.09],[.39,.24],[.27,.33],[.14,.15],[0,.13]],edge=[[.29,-.33],[.4,-.23],[.46,-.05],[.46,.1],[.39,.25],[.26,.34],[.34,.17],[.37,.02],[.35,-.15]];
   const L=[tube([[0,0,0],[.02,.25,0],[0,.6,0],[-.015,.95,0],[0,1.3,0]],[.066,.056,.055,.058,.062],WOOD,{t:'madera'},10),slab(head,.1,.035,h.c,{p:[.02,1.12,0],t:h.t}),slab(edge,.045,.02,shade(h.c,1.12),{p:[.03,1.12,0],t:v===2?'neon':'metalico'}),bv('#4a4f5e',[.17,.32,.17],[0,1.12,0],{t:'metal'},.03),lathe([[0,0],[.07,0],[.05,.09],[0,.14]],'#4a4f5e',{p:[0,1.28,0],t:'metal'},8)];
   for(const z of[-.09,.09])for(const y of[1.03,1.21])L.push(stud(GOLD,.05,[0,y,z],{t:'oro'}));
   for(let i=0;i<6;i++)L.push(hoop('#3b2414',.063,.016,[.006,.1+i*.06,0],{t:'cuero'},'y',12));
   L.push(lathe([[0,0],[.08,.01],[.095,.06],[.066,.11],[0,.11]],'#4a4f5e',{p:[0,-.08,0],t:'metal'},10));
   if(v===1)L.push(slab(head.map(p=>[-p[0],p[1]]),.1,.035,h.c,{p:[-.02,1.12,0],t:h.t}),slab(edge.map(p=>[-p[0],p[1]]),.045,.02,shade(h.c,1.12),{p:[-.03,1.12,0],t:'metalico'}));
   else L.push(tube([[-.06,1.12,0],[-.19,1.13,0],[-.3,1.08,0]],[.07,.04,.004],h.c,{t:h.t}));
   if(v===2)for(const z of[-.075,.075])L.push(rock('#57ffe0',[.13,.17,.05],[.19,1.12,z],{t:'neon'},.05));return L}],
 martillo:['🔨','Martillo',['de taller','de guerra','de juguete'],(v,m)=>{const h=M(m,['#9aa3b5','#c9d2e0','#e5423f'][v],['metal','metalico','plastico'][v]),w=[.6,.82,.72][v],r=[.15,.21,.2][v],tr=v===2?'#ffd23f':GOLD,tt=v===2?'plastico':'oro';
   const L=[tube([[0,0,0],[0,.55,0],[0,1.12,0]],[.064,.052,.062],v===2?'#ffd23f':WOOD,{t:v===2?'plastico':'madera'},10),
     lathe([[0,-w/2],[r*.82,-w/2],[r,-w/2+.05],[r*.9,-w/2+.1],[r*.9,w/2-.1],[r,w/2-.05],[r*.82,w/2],[0,w/2]],h.c,{r:[0,0,90],p:[0,1.15,0],t:h.t},v===2?24:8),bv(v===2?'#ffd23f':'#4a4f5e',[.2,r*2.05,r*2.05],[0,1.15,0],{t:v===2?'plastico':'metal'},.05)];
   for(const x of[-1,1]){L.push(hoop(tr,r*.93,.028,[x*(w/2-.13),1.15,0],{t:tt},'x',v===2?22:10),stud(tr,r*.7,[x*w/2,1.15,0],{t:tt}))}
   for(const z of[-1,1])L.push(rock(['#8b90a0','#57e6ff','#3b82f6'][v],[.11,.13,.06],[0,1.15,z*(r+.015)],{t:'brillante'},.04));
   for(let i=0;i<7;i++)L.push(hoop(v===2?'#3b82f6':'#3b2414',.06,.017,[0,.08+i*.055,0],{t:v===2?'plastico':'cuero'},'y',12));L.push(stud(tr,.17,[0,.01,0],{t:tt}),loop(arc(0,-.14,.065,.085,0,340,12),.012,DARK,{t:'cuero'}));return L}],
 pico:['⛏','Pico',['de minero','de diamante','de oro'],(v,m)=>{const h=M(m,['#9aa3b5','#4fe3ff','#ffc93c'][v],['metal','brillante','oro'][v]);
   const L=[tube([[0,0,0],[.012,.4,0],[0,.85,0],[0,1.2,0]],[.064,.052,.055,.065],WOOD,{t:'madera'},10),tube([[-.7,.86,0],[-.52,1.04,0],[-.3,1.15,0],[0,1.2,0],[.3,1.15,0],[.52,1.04,0],[.7,.86,0]],[.006,.048,.068,.08,.068,.048,.006],h.c,{t:h.t},6),bv('#4a4f5e',[.2,.22,.18],[0,1.18,0],{t:'metal'},.04),lathe([[0,0],[.05,0],[0,.09]],'#4a4f5e',{p:[0,1.29,0],t:'metal'},8)];
   for(const z of[-.095,.095])L.push(stud(GOLD,.06,[0,1.18,z],{t:'oro'}));for(let i=0;i<5;i++)L.push(hoop('#3b2414',.062,.016,[0,.1+i*.06,0],{t:'cuero'},'y',12));L.push(hoop('#4a4f5e',.068,.02,[0,.02,0],{t:'metal'},'y',14));
   if(v===1)for(const x of[-.3,.3])L.push(rock('#bff6ff',[.09,.14,.09],[x,1.24,0],{t:'neon'},.1));return L}],
 escudo:['🛡','Escudo',['de caballero','redondo','de héroe'],(v,m)=>{const b=M(m,['#3b82f6','#8a5a2b','#e5423f'][v],['brillante','madera','plastico'][v]),
   out=v===1?ring(28,.56):[[-.5,.55],[-.25,.5],[0,.46],[.25,.5],[.5,.55],[.49,.22],[.43,-.08],[.3,-.34],[.15,-.53],[0,-.67],[-.15,-.53],[-.3,-.34],[-.43,-.08],[-.49,.22]],rc=v===1?'#8b90a0':GOLD,rt=v===1?'metal':'oro';
   const L=[slab(out,.11,.08,b.c,{p:[0,.75,0],t:b.t}),loop(out.map(p=>[p[0],p[1]+.75,.03]),.045,rc,{t:rt},8)];
   out.forEach((p,i)=>{if(i%2===0)L.push(stud(v===1?STEEL:'#fff1b0',.055,[p[0]*.99,p[1]*.99+.75,.075],{t:'metalico'}))});
   if(v===1){for(const x of[-.36,-.18,0,.18,.36])L.push(bv(DARK,[.012,Math.sqrt(.27-x*x)*1.9,.012],[x+.09,.75,.062],{t:'cuero'},.004));L.push(hoop('#8b90a0',.2,.028,[0,.75,.07],{t:'metal'},'z',24),lathe([[0,0],[.16,0],[.13,.07],[.07,.12],[0,.135]],STEEL,{r:[90,0,0],p:[0,.75,.05],t:'metalico'},18),stud(rc,.09,[0,.75,.19],{t:rt}))}
   else{const inn=out.map(p=>[p[0]*.76,p[1]*.76+.75,.07]);L.push(loop(inn,.015,rc,{t:rt},6));
     if(v===2)L.push(hoop('#f2f2f5',.24,.024,[0,.78,.082],{t:'plastico'},'z',24),slab(ring(10,.23,.098),.09,.025,GOLD,{p:[0,.78,.085],t:'oro'}));
     else L.push(slab([[-.06,.3],[.06,.3],[.075,.09],[.23,.11],[.23,-.05],[.075,-.03],[.05,-.31],[0,-.37],[-.05,-.31],[-.075,-.03],[-.23,-.05],[-.23,.11],[-.075,.09]],.09,.025,GOLD,{p:[0,.77,.075],t:'oro'}),rock('#e5423f',[.12,.14,.07],[0,.8,.13],{t:'brillante'},.04))}
   return L}],
 pistola:['🔫','Pistola de juguete',['espacial','clásica','de agua'],(v,m)=>{const b=M(m,['#8e5cf7','#5b6172','#4fc3ff'][v],['brillante','metal','plastico'][v]),a=['#57ff9a','#ff8c2b','#ffd23f'][v],gr=v===1?WOOD:'#2b2a33',gt=v===1?'madera':'suave';
   const L=[slab([[-.36,.5],[.4,.5],[.46,.58],[.46,.68],[.38,.74],[-.22,.76],[-.36,.7],[-.4,.6]],.2,.03,b.c,{t:b.t}),slab([[-.26,.53],[-.04,.53],[-.1,.3],[-.14,.14],[-.34,.14],[-.36,.2],[-.3,.36]],.15,.028,gr,{t:gt}),tube([[-.07,.52,0],[.09,.5,0],[.11,.4,0],[.03,.34,0],[-.12,.35,0]],.016,'#26252b',{t:'metal'},6),tube([[0,.5,0],[-.015,.43,0],[.01,.39,0]],[.022,.018,.008],a,{t:'plastico'},6),bv('#26252b',[.22,.03,.16],[-.24,.13,0],{t:'suave'},.01)];
   for(let i=0;i<4;i++)L.push(bv(shade(gr,.6),[.12,.014,.166],[-.22-i*.015,.43-i*.06,0],{t:'suave'},.005));
   for(const z of[-.105,.105]){L.push(bv(a,[.42,.045,.015],[.06,.62,z],{t:v===0?'neon':'plastico'},.005));for(const x of[-.26,.34])L.push(stud(STEEL,.045,[x,.62,z],{t:'metalico'}))}
   L.push(cyl('#3a3f4d',.13,.34,[.62,.63,0],{r:[0,0,90],t:'metal'}),hoop(a,.072,.022,[.79,.63,0],{t:v===0?'neon':'plastico'},'x',18),cyl('#17161b',.07,.02,[.797,.63,0],{r:[0,0,90],t:'suave'}),bv('#26252b',[.06,.06,.05],[.38,.77,0],{},.012),bv('#26252b',[.04,.07,.11],[-.25,.78,0],{},.012));
   if(v===0){for(const x of[.52,.61,.7])L.push(hoop(a,.12,.02,[x,.63,0],{t:'neon'},'x',20));L.push(stud(a,.11,[.83,.63,0],{t:'neon'}),slab([[-.3,.74],[-.04,.74],[-.34,.92]],.04,.012,b.c,{t:b.t}))}
   else if(v===2)L.push(lathe([[0,0],[.1,.01],[.17,.09],[.18,.18],[.13,.27],[.05,.31],[0,.31]],a,{p:[.02,.75,0],t:'gelatina'},16),cyl('#e5423f',.09,.06,[.02,1.08,0],{t:'plastico'}));
   else L.push(cyl('#3a3f4d',.16,.19,[.04,.62,0],{r:[0,0,90],t:'metalico'}),tube([[-.36,.72,0],[-.44,.8,0],[-.47,.79,0]],[.03,.022,.012],'#3a3f4d',{t:'metal'},6));return L}],
 cofre:['🧰','Cofre',['pirata','real','mágico'],(v,m)=>{const b=M(m,[WOOD,'#a32035','#4b3a8f'][v],['madera','suave','brillante'][v]),g=['#9aa3b5',GOLD,'#57e6ff'][v],gt=['metal','oro','neon'][v],hg=[0,.6,-.36],L=[bv(shade(b.c,.55),[1.04,.5,.66],[0,.32,0],{t:b.t},.01)];
   for(let i=0;i<3;i++){const y=.15+i*.17;for(const z of[-.345,.345])L.push(bv(b.c,[1.08,.16,.05],[0,y,z],{t:b.t},.012));for(const x of[-.53,.53])L.push(bv(b.c,[.05,.16,.66],[x,y,0],{t:b.t},.012))}
   L.push(slab(arc(0,0,.34,.29,0,180,10).map(p=>[p[0],p[1]]),1.04,.008,shade(b.c,.7),{r:[0,90,0],p:[0,.59,0],t:b.t,hinge:hg}));
   for(let i=0;i<7;i++){const a=(12+i*26)*PI/180,z=Math.cos(a)*.345,y=Math.sin(a)*.295;L.push(bv(b.c,[1.08,.05,.155],[0,.59+y,z],{r:[90-Math.atan2(y*1.35,z)*180/PI,0,0],t:b.t,hinge:hg},.012))}
   for(const x of[-.42,.42]){L.push(tube(arc(0,0,.375,.325,0,180,14).map(p=>[x,.6+p[1],p[0]]),.028,g,{t:gt,hinge:hg},6));for(const z of[-.372,.372])L.push(bv(g,[.09,.54,.035],[x,.32,z],{t:gt},.012),stud(g,.05,[x,.14,z*1.06],{t:gt}),stud(g,.05,[x,.5,z*1.06],{t:gt}))}
   for(const y of[.085,.565])for(const z of[-.36,.36])L.push(bv(g,[1.14,.055,.045],[0,y,z],{t:gt},.012));
   for(const x of[-.55,.55])for(const z of[-.35,.35])L.push(bv(g,[.08,.56,.08],[x,.32,z],{t:gt},.02),bv(DARK,[.14,.09,.14],[x*.96,.045,z*.96],{t:'madera'},.03));
   for(const x of[-1,1])L.push(tube([[x*.57,.42,-.13],[x*.66,.36,-.1],[x*.67,.34,.1],[x*.57,.42,.13]],.022,g,{t:gt},6));
   L.push(bv(g,[.2,.23,.05],[0,.48,.385],{t:gt},.02),stud('#17161b',.06,[0,.5,.415]),bv('#17161b',[.02,.06,.01],[0,.45,.413],{},.004),bv(g,[.1,.1,.04],[0,.63,.375],{t:gt,hinge:hg},.015));return L}],
 puerta:['🚪','Puerta',['de madera','de castillo','futurista'],(v,m)=>{const b=M(m,[WOOD,'#6b4423','#4a5270'][v],['madera','madera','metalico'][v]),h=[-.45,1,0],L=[],fr=['#6b4423','#8b90a0','#2b2f42'][v],ft=['madera','piedra','metal'][v];
   if(v===1){for(const x of[-.6,.6])for(let i=0;i<5;i++)L.push(bv(shade(fr,.85+(i%2)*.2),[i%2?.24:.3,.33,.34],[x,.17+i*.34,0],{t:ft,keep:1},.04));
     for(let i=0;i<7;i++){const a=(12+i*26)*PI/180;L.push(bv(shade(fr,.85+(i%2)*.2),[.25,.3,.34],[Math.cos(a)*.6,1.7+Math.sin(a)*.6,0],{r:[0,0,a*180/PI-90],t:ft,keep:1},.04))}}
   else{for(const x of[-.56,.56])L.push(bv(fr,[.18,2.1,.24],[x,1.05,0],{t:ft,keep:1},.03),bv(shade(fr,.8),[.23,.16,.3],[x,.08,0],{t:ft,keep:1},.03));L.push(bv(fr,[1.36,.19,.28],[0,2.19,0],{t:ft,keep:1},.035),bv(shade(fr,.8),[1.48,.07,.32],[0,2.32,0],{t:ft,keep:1},.02))}
   for(let i=0;i<4;i++){const x=-.33+i*.22,top=v===1?1.7+Math.sqrt(Math.max(0,.2-x*x))*.95:2.04;L.push(bv(shade(b.c,i%2?.92:1.05),[.212,top,.1],[x,top/2+.02,0],{t:b.t,hinge:h},.018))}
   if(v===2){for(const y of[.45,1.6])L.push(bv('#2b2f42',[.9,.16,.13],[0,y,0],{t:'metal',hinge:h},.02),bv('#57e6ff',[.8,.035,.15],[0,y,0],{t:'neon',hinge:h},.008));
     L.push(hoop('#57e6ff',.16,.022,[0,1.05,.06],{t:'neon',hinge:h},'z',20),stud('#57e6ff',.14,[0,1.05,.07],{t:'neon',hinge:h}),bv('#1d1f2b',[.14,.22,.06],[.3,1.05,.07],{t:'suave',hinge:h},.02),stud('#57ff9a',.05,[.3,1.09,.11],{t:'neon',hinge:h}))}
   else{for(const y of[.45,1.6]){L.push(slab([[-.44,-.055],[.24,-.045],[.34,0],[.24,.045],[-.44,.055]],.04,.01,'#3a3f4d',{p:[0,y,.065],t:'metal',hinge:h}),cyl('#2b2f37',.075,.22,[-.45,y,.06],{t:'metal',hinge:h}));for(const x of[-.34,-.12,.1])L.push(stud('#9aa3b5',.05,[x,y,.095],{t:'metalico',hinge:h}))}
     L.push(bv('#3a3f4d',[.11,.2,.03],[.3,1.05,.065],{t:'metal',hinge:h},.01),hoop(GOLD,.085,.018,[.3,.98,.11],{t:'oro',hinge:h},'z',18),stud(GOLD,.07,[.3,1.07,.095],{t:'oro',hinge:h}));
     if(v===1)for(let i=0;i<4;i++)L.push(stud('#2b2f37',.055,[-.33+i*.22,1.05,.06],{t:'metal',hinge:h}))}
   return L}],
 mesa:['🪑','Mesa',['de comedor','redonda','moderna'],(v,m)=>{const b=M(m,[WOOD,'#a8703a','#d9f2ff'][v],['madera','madera','vidrio'][v]),L=[];
   if(v===1){L.push(lathe([[0,0],[.62,0],[.67,.025],[.67,.075],[.64,.1],[0,.1]],b.c,{p:[0,.75,0],t:b.t},32),hoop(DARK,.665,.02,[0,.8,0],{t:'madera'},'y',32),lathe([[0,0],[.14,0],[.09,.08],[.07,.2],[.12,.34],[.06,.52],[.1,.62],[.2,.68],[0,.68]],DARK,{p:[0,.08,0],t:'madera'},14));
     for(let i=0;i<4;i++){const a=i*PI/2+PI/4;L.push(tube([[Math.cos(a)*.07,.2,Math.sin(a)*.07],[Math.cos(a)*.22,.13,Math.sin(a)*.22],[Math.cos(a)*.34,.03,Math.sin(a)*.34],[Math.cos(a)*.42,.035,Math.sin(a)*.42]],[.06,.05,.032,.035],DARK,{t:'madera'}))}}
   else if(!v){for(let i=0;i<5;i++)L.push(bv(shade(b.c,i%2?.93:1.05),[1.56,.085,.176],[0,.81,-.36+i*.18],{t:b.t},.016));
     for(const x of[-.79,.79])L.push(bv(DARK,[.05,.095,.9],[x,.81,0],{t:'madera'},.012));
     for(const x of[-.64,.64])for(const z of[-.32,.32])L.push(lathe([[0,0],[.045,0],[.065,.04],[.045,.09],[.052,.3],[.072,.45],[.055,.52],[.055,.58],[0,.58]],b.c,{t:b.t},10),bv(b.c,[.13,.19,.13],[x,.67,z],{t:b.t},.015)),L[L.length-2].pos=[x,0,z];
     for(const z of[-.32,.32])L.push(bv(DARK,[1.17,.11,.05],[0,.71,z],{t:'madera'},.012));for(const x of[-.64,.64])L.push(bv(DARK,[.05,.11,.53],[x,.71,0],{t:'madera'},.012),bv(DARK,[.05,.06,.53],[x,.18,0],{t:'madera'},.012));L.push(bv(DARK,[1.24,.06,.07],[0,.18,0],{t:'madera'},.012))}
   else{L.push(bv(b.c,[1.56,.06,.9],[0,.8,0],{t:'vidrio'},.02));for(const z of[-.42,.42])L.push(bv('#c9d2e0',[1.5,.045,.045],[0,.75,z],{t:'metalico'},.014));for(const x of[-.72,.72]){L.push(bv('#c9d2e0',[.045,.045,.88],[x,.75,0],{t:'metalico'},.014));for(const z of[-.42,.42])L.push(tube([[x,.75,z],[x*1.07,0,z*1.08]],[.035,.022],'#c9d2e0',{t:'metalico'},10),stud('#26252b',.06,[x*1.07,.02,z*1.08]));L.push(bv('#c9d2e0',[.035,.035,.84],[x*1.035,.3,0],{t:'metalico'},.01))}L.push(bv('#d9f2ff',[1.38,.03,.6],[0,.3,0],{t:'vidrio'},.01))}
   return L}],
 silla:['💺','Silla',['de madera','trono','de oficina'],(v,m)=>{const b=M(m,[WOOD,'#a32035','#3a3f4d'][v],['madera','suave','suave'][v]),L=[];
   if(v===0){L.push(bv(b.c,[.64,.09,.62],[0,.53,0],{t:b.t},.025),bv('#c0392b',[.54,.07,.52],[0,.6,.02],{t:'suave'},.03));
     for(const x of[-.27,.27]){L.push(tube([[x,0,.27],[x,.5,.25]],[.03,.045],b.c,{t:b.t}),tube([[x,0,-.3],[x,.55,-.26],[x,.95,-.29],[x,1.3,-.36]],[.032,.048,.042,.034],b.c,{t:b.t}),stud(b.c,.085,[x,1.32,-.362],{t:b.t}),tube([[x,.18,.26],[x,.18,-.28]],.02,DARK,{t:'madera'}))}
     L.push(tube([[-.27,.24,.01],[.27,.24,.01]],.02,DARK,{t:'madera'}),slab([[-.27,-.05],[.27,-.05],[.27,.05],[.12,.11],[0,.125],[-.12,.11],[-.27,.05]],.05,.012,b.c,{p:[0,1.18,-.338],r:[-9,0,0],t:b.t}),bv(b.c,[.52,.07,.04],[0,.77,-.277],{t:b.t},.012));for(const x of[-.12,0,.12])L.push(bv(b.c,[.07,.34,.028],[x,.97,-.299],{r:[-7,0,0],t:b.t},.01))}
   else if(v===1){L.push(bv(GOLD,[.76,.14,.68],[0,.52,0],{t:'oro'},.03),bv(b.c,[.64,.13,.58],[0,.62,.03],{t:b.t},.06),slab([[-.34,.55],[.34,.55],[.34,1.5],[.22,1.66],[0,1.76],[-.22,1.66],[-.34,1.5]],.09,.02,GOLD,{p:[0,0,-.3],t:'oro'}),slab([[-.26,.68],[.26,.68],[.26,1.46],[.17,1.58],[0,1.65],[-.17,1.58],[-.26,1.46]],.08,.035,b.c,{p:[0,0,-.25],t:b.t}));
     for(let y=0;y<3;y++)for(const x of(y%2?[-.09,.09]:[-.17,0,.17]))L.push(stud(GOLD,.035,[x,.92+y*.19,-.205],{t:'oro'}));
     for(const x of[-.35,.35]){L.push(tube([[x,.6,.25],[x,.82,.26]],.038,GOLD,{t:'oro'}),bv(GOLD,[.11,.08,.58],[x,.85,.02],{t:'oro'},.03),bv(b.c,[.09,.05,.36],[x,.905,-.04],{t:b.t},.02),stud(GOLD,.13,[x,.86,.33],{t:'oro'}),stud(GOLD,.13,[x,1.6,-.3],{t:'oro'}),cyl(GOLD,.05,.12,[x,1.52,-.3],{t:'oro'}));
       for(const z of[-.28,.28])L.push(tube([[x*1.06,0,z*1.08],[x,.08,z],[x*.9,.28,z*.9],[x,.47,z]],[.055,.03,.06,.045],GOLD,{t:'oro'}))}
     L.push(rock('#57e6ff',[.15,.18,.07],[0,1.62,-.235],{t:'brillante'},.03))}
   else{L.push(bv(b.c,[.64,.12,.6],[0,.56,0],{t:b.t},.055),bv('#26252b',[.56,.04,.52],[0,.49,0],{t:'plastico'},.012),slab([[-.24,0],[.24,0],[.29,.28],[.26,.55],[.15,.63],[-.15,.63],[-.26,.55],[-.29,.28]],.1,.04,b.c,{p:[0,.73,-.29],r:[-6,0,0],t:b.t}),tube([[0,.5,-.2],[0,.52,-.36],[0,.85,-.36]],.035,'#26252b',{t:'plastico'}),cyl('#9aa3b5',.085,.34,[0,.3,0],{t:'metalico'}),cyl('#26252b',.13,.16,[0,.2,0],{t:'plastico'}));
     for(let i=0;i<5;i++){const a=i/5*PI*2,x=Math.cos(a),z=Math.sin(a);L.push(tube([[0,.17,0],[x*.36,.1,z*.36]],[.05,.032],'#26252b',{t:'plastico'}),cyl('#111114',.1,.06,[x*.37,.05,z*.37],{r:[90,-a*180/PI,0],t:'suave'}))}
     for(const x of[-.34,.34])L.push(tube([[x*.9,.52,0],[x*1.12,.56,0],[x*1.12,.8,0]],.028,'#26252b',{t:'plastico'}),bv('#26252b',[.1,.05,.34],[x*1.12,.82,.02],{t:'suave'},.02))}
   return L}],
 cama:['🛏','Cama',['sencilla','real','de juguete'],(v,m)=>{const c=M(m,['#3b82f6','#a32035','#ff7eb6'][v],'suave'),w=v===1?GOLD:v===2?'#ffd23f':WOOD,wt=v===1?'oro':v===2?'plastico':'madera',L=[];
   for(const x of[-.56,.56])L.push(bv(w,[.08,.22,1.86],[x,.32,0],{t:wt},.025));
   L.push(bv(w,[1.08,.08,1.86],[0,.27,0],{t:wt},.02),bv('#f2f2f5',[1.03,.2,1.82],[0,.46,0],{t:'suave'},.08),bv(c.c,[1.09,.13,1.18],[0,.56,.31],{t:c.t},.055),bv('#ffffff',[1.1,.05,.2],[0,.63,-.2],{t:'suave'},.022),bv(shade(c.c,.75),[1.1,.02,.09],[0,.628,.62],{t:c.t},.008));
   for(const x of[-.25,.25])L.push(bv('#ffffff',[.44,.15,.34],[x,.62,-.66],{r:[10,x*20,0],t:'suave'},.07));
   for(const[z,h]of[[-.98,1.05],[.98,.66]]){for(const x of[-.58,.58]){L.push(bv(w,[.13,h,.13],[x,h/2,z],{t:wt},.03),lathe([[0,0],[.05,.01],[.04,.05],[.085,.11],[.06,.18],[0,.19]],w,{p:[x,h,z],t:wt},12))}
     L.push(bv(w,[1.04,.09,.09],[0,h-.08,z],{t:wt},.03),bv(w,[1.04,.09,.07],[0,.3,z],{t:wt},.02));for(let i=0;i<5;i++)L.push(bv(shade(w,.9),[.14,h-.45,.045],[-.38+i*.19,.34+(h-.45)/2,z],{t:wt},.012))}
   if(v===1)for(const x of[-.3,0,.3])L.push(rock('#e5423f',[.09,.11,.05],[x,.97,-.925],{t:'brillante'},.04));return L}],
 lampara:['💡','Farola',['de calle','antigua','de neón'],(v,m)=>{const b=M(m,['#3a3f4d','#2b2b30','#8e5cf7'][v],['metal','metalico','brillante'][v]),l=['#ffe9a0','#ffb347','#57e6ff'][v];
   const L=[lathe([[0,0],[.3,0],[.3,.07],[.22,.1],[.18,.22],[.11,.27],[.085,.42],[.06,.5],[.05,1.85],[.08,1.9],[0,1.9]],b.c,{t:b.t},10)];for(const y of[.5,1.05,1.82])L.push(hoop(b.c,.067,.022,[0,y,0],{t:b.t},'y',14));
   if(v===2){L.push(hoop(l,.3,.045,[0,2.22,0],{t:'neon'},'z',28),hoop(b.c,.3,.015,[0,2.22,0],{t:b.t},'x',24),stud(l,.2,[0,2.22,0],{t:'neon'}),stud(b.c,.1,[0,2.56,0],{t:b.t}));for(let i=0;i<3;i++)L.push(hoop(l,.1,.012,[0,.7+i*.42,0],{t:'neon'},'y',16))}
   else{L.push(lathe([[0,0],[.1,0],[.2,.08],[.21,.11],[0,.11]],b.c,{p:[0,1.88,0],t:b.t},4),lathe([[0,0],[.14,0],[.21,.36],[0,.36]],l,{p:[0,1.99,0],t:'neon'},4),lathe([[0,0],[.34,0],[.31,.05],[.12,.19],[.05,.22],[0,.22]],b.c,{p:[0,2.35,0],t:b.t},4),stud(b.c,.1,[0,2.6,0],{t:b.t}),lathe([[0,0],[.015,0],[0,.09]],b.c,{p:[0,2.64,0],t:b.t},6));
     for(let i=0;i<4;i++){const a=i*PI/2;L.push(tube([[Math.cos(a)*.145,1.98,Math.sin(a)*.145],[Math.cos(a)*.218,2.36,Math.sin(a)*.218]],.018,b.c,{t:b.t},6))}
     if(v===0)for(const x of[-1,1])L.push(tube([[x*.05,1.55,0],[x*.22,1.62,0],[x*.25,1.8,0],[x*.14,1.92,0]],.018,b.c,{t:b.t},6))}
   return L}],
 arbol:['🌳','Árbol',['frondoso','de otoño','de cerezo'],(v,m)=>{const c=M(m,[LEAF,'#e8772e','#ff9ec7'][v],undefined),h=rnd(1,1.2),bk='#6b4423',L=[tube([[0,0,0],[.01,.12,0],[-.03,h*.45,.02],[.03,h*.75,0],[0,h+.15,0]],[.25,.17,.125,.11,.08],bk,{t:'madera'},9)];
   for(let i=0;i<5;i++){const a=i*PI*2/5+rnd(-.3,.3);L.push(tube([[Math.cos(a)*.1,.14,Math.sin(a)*.1],[Math.cos(a)*.26,.04,Math.sin(a)*.26],[Math.cos(a)*.42,.015,Math.sin(a)*.42]],[.08,.045,.008],bk,{t:'madera'},6))}
   for(const[x,y,z]of[[.42,h+.22,0],[-.4,h+.12,.12],[.05,h+.3,-.38]])L.push(tube([[0,h*.68,0],[x*.5,y-.2,z*.5],[x,y,z]],[.07,.045,.02],bk,{t:'madera'},6));
   const fol=[[0,h+.62,0,.52],[-.48,h+.28,.14,.33],[.5,h+.36,-.04,.36],[.05,h+.3,.42,.32],[.03,h+.36,-.44,.32],[-.3,h+.74,-.16,.3],[.3,h+.8,.18,.3],[0,h+1.04,-.04,.3]];
   fol.forEach(([x,y,z,r],i)=>L.push(rock(shade(c.c,.9+(y-h)*.18),[r*2.2,r*1.8,r*2.2],[x,y,z],{t:c.t},.13)));
   for(let i=0;i<14;i++){const f=fol[i%fol.length],a=rnd(0,PI*2),e=rnd(-.3,.7);L.push(rock(v===0?(i%3?'#5fce5a':'#e5423f'):v===1?'#ffc93c':'#ffe3f0',[.11,.11,.11],[f[0]+Math.cos(a)*Math.cos(e)*f[3]*1.05,f[1]+Math.sin(e)*f[3]*.86,f[2]+Math.sin(a)*Math.cos(e)*f[3]*1.05],{t:'suave'},.15))}
   return L}],
 pino:['🌲','Pino',['verde','nevado','de navidad'],(v,m)=>{const c=M(m,['#2f8f46','#3d7a6a','#1f7a35'][v],undefined),L=[tube([[0,0,0],[0,.14,0],[0,.75,0]],[.2,.13,.1],'#6b4423',{t:'madera'},9)];
   for(let i=0;i<5;i++){const d=.74-i*.12,y=.48+i*.31;L.push(skirt(shade(c.c,.85+i*.08),d,.56-i*.03,[0,y,0],{r:[0,i*23,0],t:c.t}));if(v===1)L.push(skirt('#f4fbff',d*.55,.32-i*.02,[0,y+.245-i*.013,0],{r:[0,i*23,0],t:'suave'}))}
   for(let i=0;i<4;i++){const a=i*PI/2+.5;L.push(tube([[Math.cos(a)*.08,.1,Math.sin(a)*.08],[Math.cos(a)*.27,.015,Math.sin(a)*.27]],[.065,.01],'#6b4423',{t:'madera'},6))}
   if(v===2){L.push(slab(ring(10,.2,.085),.08,.03,GOLD,{p:[0,2.4,0],t:'neon'}));for(let i=0;i<14;i++){const a=i*2.4,f=i/14,y=.6+f*1.35,r=.67*(1-f)+.1;L.push(ball(pick(['#e5423f','#ffd23f','#3b82f6','#ff7eb6']),.1,[Math.cos(a)*r,y,Math.sin(a)*r],{t:'brillante'}))}
     L.push(tube(Array.from({length:60},(_,i)=>{const f=i/59,a=f*PI*7,r=.71*(1-f)+.09;return[Math.cos(a)*r,.6+f*1.5,Math.sin(a)*r]}),.016,GOLD,{t:'oro'},5));
     for(const[x,z,col]of[[.55,.35,'#e5423f'],[-.5,.42,'#3b82f6'],[.1,.65,'#ffd23f']])L.push(bv(col,[.22,.2,.22],[x,.1,z],{r:[0,rnd(0,45),0],t:'plastico'},.025),bv('#ffffff',[.05,.21,.23],[x,.105,z],{t:'plastico'},.008))}
   return L}],
 roca:['🪨','Rocas',['grises','con musgo','de lava'],(v,m)=>{const c=M(m,['#8b90a0','#7d7f86','#4a3b3b'][v],v===1?'piedra':'rocoso'),L=[];
   for(const[x,z,w,h]of[[0,0,1.25,1.05],[.7,.18,.66,.55],[-.62,.28,.55,.42],[-.45,-.35,.5,.66]])L.push(rock(c.c,[w*rnd(.9,1.12),h,w*rnd(.8,1)],[x,h*.36,z],{t:c.t,r:[0,rnd(0,360),0]},.2));
   for(let i=0;i<9;i++){const a=rnd(0,PI*2),d=rnd(.55,.95),s=rnd(.08,.17);L.push(rock(shade(c.c,.85),[s,s*.7,s],[Math.cos(a)*d,s*.25,Math.sin(a)*d*.75],{t:c.t},.25))}
   if(v===2){for(let i=0;i<7;i++){const a=i*.9,x=Math.cos(a)*.42,z=Math.abs(Math.sin(a))*.4+.12;L.push(tube([[x*.4,.78,z*.4],[x*.8,.55,z*.95],[x,.25,z*1.15],[x*1.2,.03,z*1.3]],[.02,.035,.028,.045],'#ff6a00',{t:'lava'},6))}L.push(rock('#ffb020',[.3,.14,.3],[.02,.82,0],{t:'neon'},.15))}
   else{for(let i=0;i<6;i++){const a=rnd(0,PI*2),x=Math.cos(a)*.7,z=Math.sin(a)*.55;for(let k=0;k<4;k++)L.push(tube([[x+(k-1.5)*.025,0,z],[x+(k-1.5)*.06,rnd(.1,.19),z+rnd(-.04,.04)]],[.018,.002],LEAF,{t:'suave'},5))}
     if(v===1)for(const[x,y,z,s]of[[0,.84,0,.62],[.68,.46,.18,.34],[-.45,.53,-.35,.3]])L.push(rock(LEAF,[s,s*.28,s*.85],[x,y,z],{t:'pasto'},.25))}
   return L}],
 cristal:['💎','Cristales',['azules','morados','verdes'],(v,m)=>{const c=M(m,['#57d6ff','#b06bff','#4dff9a'][v],pick(['gelatina','brillante'])),L=[rock('#5c5f6b',[1.35,.42,1.1],[0,.11,0],{t:'rocoso'},.16)];
   for(const[x,z,h,a,b]of[[0,0,1.35,0,0],[.3,.05,.85,-24,8],[-.3,.1,.75,26,-6],[.08,-.28,.65,6,-28],[-.1,.3,.5,10,30],[.42,.26,.36,-35,24],[-.42,-.2,.42,30,-25]]){const d=h*.3;L.push(lathe([[0,0],[d*.38,0],[d*.52,h*.7],[d*.3,h*.88],[0,h*1.02]],c.c,{p:[x,.1,z],r:[b,0,a],t:c.t},6))}
   for(let i=0;i<9;i++){const a=i*2.4,r=.45+R()*.2,h=rnd(.12,.24);L.push(lathe([[0,0],[h*.17,0],[h*.19,h*.65],[0,h]],shade(c.c,1.15),{p:[Math.cos(a)*r,.03,Math.sin(a)*r*.8],r:[Math.sin(a)*25,0,-Math.cos(a)*25],t:c.t},5))}return L}],
 hongo:['🍄','Hongo',['rojo','mágico','marrón'],(v,m)=>{const c=M(m,['#e5423f','#8e5cf7','#a8703a'][v],['plastico','neon','suave'][v]),sp=v===1?'#57ffe0':'#ffffff',L=[];
   const one=(x,z,k,tilt)=>{const prof=[[.62,.62],[.64,.68],[.55,.86],[.4,.99],[.22,1.07],[0,1.11]],P=[lathe([[0,0],[.22,0],[.27,.08],[.2,.22],[.14,.45],[.15,.66],[0,.66]].map(p=>[p[0]*k,p[1]*k]),'#f4ead5',{t:'suave'},16),lathe([[.15,.58],[.6,.6],[.62,.63],[0,.66]].map(p=>[p[0]*k,p[1]*k]),'#f0d9b5',{t:'suave'},24),lathe(prof.map(p=>[p[0]*k,p[1]*k]),c.c,{t:c.t},24),lathe([[.14,.36],[.25,.33],[.23,.37],[.145,.42]].map(p=>[p[0]*k,p[1]*k]),'#f4ead5',{t:'suave'},18)];
     for(let i=0;i<18;i++){const a=i/18*PI*2;P.push(tube([[Math.cos(a)*.17*k,.6*k,Math.sin(a)*.17*k],[Math.cos(a)*.57*k,.605*k,Math.sin(a)*.57*k]],.012*k,'#d9b98a',{t:'suave'},4))}
     for(const[a,j,s]of[[0,5,.17],[20,3,.15],[95,2,.13],[160,3,.11],[230,2,.15],[300,3,.13],[60,1,.1],[190,1,.1],[330,1,.09]]){const p=prof[j],r=a*PI/180,n=j===5?[0,1]:[.55+(4-j)*.08,.75];P.push(lathe([[0,-.2],[.42,0],[.3,.14],[0,.2]].map(q=>[q[0]*s*k,q[1]*s*k]),sp,{p:[Math.cos(r)*p[0]*k*(j===5?0:1.01),p[1]*k,Math.sin(r)*p[0]*k*(j===5?0:1.01)],r:[0,-a,j===5?0:-Math.atan2(n[0],n[1])*180/PI],t:v===1?'neon':undefined},9))}
     for(const q of P){q.pos[0]+=x;q.pos[2]+=z;L.push(q)}};
   one(0,0,1);one(.6,.3,.42);one(-.55,.38,.32);for(let i=0;i<14;i++){const a=i*.9,r=rnd(.3,.75),x=Math.cos(a)*r,z=Math.sin(a)*r;L.push(tube([[x,0,z],[x+rnd(-.05,.05),rnd(.08,.2),z+rnd(-.05,.05)]],[.02,.002],LEAF,{t:'suave'},5))}return L}],
 casa:['🏠','Casa',['de campo','de ladrillo','moderna'],(v,m)=>{const w=M(m,['#e8d3a8','#b5523b','#eef2f7'][v],['madera','ladrillo','suave'][v]),roof=['#c0392b','#4a4f5e','#2b2f42'][v],tx=v?'ladrillo':'madera',trim=v===1?'#f2f2f5':'#6b4423',tt=v===1?'suave':'madera';
   const L=[bv('#8b90a0',[2.14,.16,1.74],[0,.08,0],{t:'piedra'},.03)];
   const win=(x,y,z,W,H,ry=0)=>{const P=[bv(trim,[W+.1,.06,.1],[0,H/2+.02,0],{t:tt},.015),bv(trim,[W+.16,.07,.16],[0,-H/2-.02,.02],{t:tt},.018),bv(trim,[.06,H,.1],[-W/2-.02,0,0],{t:tt},.012),bv(trim,[.06,H,.1],[W/2+.02,0,0],{t:tt},.012),bv('#9fdcff',[W,H,.04],[0,0,-.01],{t:'vidrio'},.008),bv(trim,[.03,H,.06],[0,0,0],{t:tt},.006),bv(trim,[W,.03,.06],[0,0,0],{t:tt},.006)];
     for(const q of P){const g=merge([q],{});const c=Math.cos(ry*PI/180),s=Math.sin(ry*PI/180),rot=a=>[a[0]*c+a[2]*s,a[1],-a[0]*s+a[2]*c],pp=rot(q.pos);q.verts=q.verts.map(rot);q.pos=[x+pp[0],y+pp[1],z+pp[2]]}return merge(P,{at:[x,y,z]})};
   const door=(x,z)=>{L.push(bv(trim,[.56,.86,.08],[x,.59,z],{t:tt},.02));for(let i=0;i<3;i++)L.push(bv(shade('#8a5a2b',i%2?.9:1.05),[.142,.76,.06],[x-.146+i*.146,.54,z+.03],{t:'madera'},.012));L.push(stud(GOLD,.075,[x+.13,.55,z+.075],{t:'oro'}),bv('#8b90a0',[.66,.1,.24],[x,.11,z+.13],{t:'piedra'},.025),bv('#8b90a0',[.78,.06,.2],[x,.03,z+.28],{t:'piedra'},.018))};
   if(v<2){L.push(bv(w.c,[1.9,1.2,1.5],[0,.76,0],{t:w.t},.015));for(const x of[-.95,.95])for(const z of[-.75,.75])L.push(bv(trim,[.11,1.22,.11],[x,.76,z],{t:tt},.02));L.push(bv(trim,[2.02,.09,1.62],[0,1.37,0],{t:tt},.02));
     L.push(slab([[-.95,0],[.95,0],[0,.82]],1.48,.008,w.c,{p:[0,1.4,0],t:w.t}));
     const ang=Math.atan2(.86,1.08)*180/PI,len=Math.hypot(1.08,.86),rows=6;for(const s of[-1,1])for(let i=0;i<rows;i++){const f=(i+.5)/rows,x=s*(1.14*(1-f)),y=1.4+.9*f+.02;L.push(bv(shade(roof,i%2?.9:1.08),[len/rows+.06,.07,1.82],[x,y,0],{r:[0,0,-s*(ang-4)],t:v?'piedra':'ladrillo'},.018))}
     L.push(bv(shade(roof,.8),[.14,.12,1.86],[0,2.32,0],{t:v?'piedra':'ladrillo'},.04),bv('#8a4a3a',[.26,.7,.26],[.58,1.97,-.32],{t:'ladrillo'},.015),bv('#8b90a0',[.34,.07,.34],[.58,2.35,-.32],{t:'piedra'},.015),bv('#26252b',[.16,.04,.16],[.58,2.39,-.32],{},.008));
     door(0,.76);for(const x of[-.57,.57]){L.push(win(x,.86,.77,.38,.38));for(const d of[-1,1])L.push(bv(shade(roof,1),[.1,.46,.035],[x+d*.3,.86,.775],{t:'madera'},.01));L.push(bv('#6b4423',[.5,.11,.13],[x,.56,.83],{t:'madera'},.02));for(let i=0;i<5;i++)L.push(rock(['#e5423f','#ffd23f','#ff7eb6',LEAF,'#ffffff'][i],[.09,.09,.09],[x-.18+i*.09,.64,.84],{t:'suave'},.2))}
     for(const s of[-1,1])L.push(win(s*.96,.86,0,.42,.38,s*90));L.push(win(0,1.72,.76,.22,.22))}
   else{L.push(bv(w.c,[1.9,1.1,1.5],[0,.71,0],{t:w.t},.02),bv(roof,[2.14,.14,1.76],[0,1.33,0],{t:'metal'},.025),bv(w.c,[1.15,.82,1.05],[.34,1.8,-.18],{t:w.t},.02),bv(roof,[1.34,.11,1.22],[.34,2.26,-.18],{t:'metal'},.025),bv('#a8703a',[.34,1.1,.05],[-.3,.71,.76],{t:'madera'},.012));
     door(-.62,.76);L.push(win(.4,.74,.77,.86,.72),win(.34,1.84,.36,.82,.46),win(.93,1.84,-.18,.6,.46,90),win(-.96,.8,0,.6,.5,-90),win(.96,.8,0,.6,.5,90));
     for(let i=0;i<7;i++)L.push(cyl('#c9d2e0',.028,.26,[-.98+i*.13,1.53,.8],{t:'metalico'}));L.push(bv('#c9d2e0',[.86,.035,.05],[-.59,1.67,.8],{t:'metalico'},.012));
     for(const x of[1.2,-1.2]){L.push(bv('#3a3f4d',[.26,.2,.26],[x,.1,.62],{t:'suave'},.025),rock(LEAF,[.34,.38,.34],[x,.37,.62],{t:'suave'},.18))}}
   return L}],
 torre:['🏰','Torre',['de castillo','de mago','de vigilancia'],(v,m)=>{const w=M(m,['#9aa0ad','#6a5a9f',WOOD][v],['piedra','suave','madera'][v]),L=[];
   if(v===2){for(const x of[-.55,.55])for(const z of[-.55,.55])L.push(tube([[x*1.25,0,z*1.25],[x,2,z]],[.1,.08],w.c,{t:w.t},8),bv('#8b90a0',[.26,.12,.26],[x*1.25,.06,z*1.25],{t:'piedra'},.03),bv(w.c,[.09,1,.09],[x*1.18,2.55,z*1.18],{t:w.t},.02));
     for(const s of[-1,1])for(const [y0,y1]of[[.25,1.05],[1.05,1.85]]){const k=y=>.55*(1.25-y*.125);L.push(tube([[-k(y0),y0,s*k(y0)],[k(y1),y1,s*k(y1)]],.033,DARK,{t:'madera'},6),tube([[s*k(y0),y0,k(y0)],[s*k(y1),y1,-k(y1)]],.033,DARK,{t:'madera'},6),bv(DARK,[k(y1)*2,.07,.07],[0,y1,s*k(y1)],{t:'madera'},.015),bv(DARK,[.07,.07,k(y1)*2],[s*k(y1),y1,0],{t:'madera'},.015))}
     for(let i=0;i<8;i++)L.push(bv(shade(w.c,i%2?.92:1.05),[1.56,.1,.19],[0,2.03,-.68+i*.194],{t:w.t},.016));
     for(const s of[-1,1]){L.push(bv(w.c,[1.56,.07,.07],[0,2.45,s*.72],{t:w.t},.018),bv(w.c,[.07,.07,1.5],[s*.72,2.45,0],{t:w.t},.018));for(let i=0;i<7;i++)L.push(bv(w.c,[.06,.36,.05],[-.6+i*.2,2.26,s*.72],{t:w.t},.012),bv(w.c,[.05,.36,.06],[s*.72,2.26,-.6+i*.2],{t:w.t},.012))}
     L.push(P('pyr','#c0392b',{s:[1.85,.65,1.85],p:[0,3.35,0],t:'ladrillo'}),bv(DARK,[1.8,.07,1.8],[0,3.02,0],{t:'madera'},.02),stud(GOLD,.13,[0,3.7,0],{t:'oro'}));for(const x of[-.2,.2])L.push(tube([[x,0,.82],[x,2.05,.68]],.028,DARK,{t:'madera'},6));for(let i=1;i<9;i++)L.push(tube([[-.2,i*.23,.82-i*.016],[.2,i*.23,.82-i*.016]],.022,WOOD,{t:'madera'},6));return L}
   L.push(lathe([[0,0],[.86,0],[.84,.14],[.72,.22],[.64,.5],[.6,2.2],[.64,2.28],[.77,2.36],[.77,2.56],[0,2.56]],w.c,{t:w.t},20),hoop(shade(w.c,.75),.66,.04,[0,.55,0],{t:w.t},'y',24),hoop(shade(w.c,.75),.63,.035,[0,1.55,0],{t:w.t},'y',24));
   for(let i=0;i<22;i++){const a=i*2.4,y=.35+(i*.37)%1.85,r=.64-y*.02;L.push(bv(shade(w.c,.82+R()*.34),[.22,.11,.06],[Math.cos(a)*r,y,-Math.sin(a)*r],{r:[0,a*180/PI+90,0],t:w.t},.022))}
   for(const[y,a]of[[1.15,90],[1.9,90],[1.5,0],[1.5,180],[1.9,270]]){const r=a*PI/180,x=Math.cos(r)*.62,z=-Math.sin(r)*.62;L.push(slab([[-.11,-.19],[.11,-.19],[.11,.1],[0,.21],[-.11,.1]],.08,.015,'#26252b',{p:[x,y,z],r:[0,a-90,0]}),bv(shade(w.c,.7),[.3,.06,.12],[x,y-.21,z],{r:[0,a-90,0],t:w.t},.015))}
   L.push(slab([[-.22,0],[.22,0],[.22,.46],[.13,.58],[0,.63],[-.13,.58],[-.22,.46]],.1,.015,'#6b4423',{p:[0,.02,.79],t:'madera'}),loop(arc(0,.46,.25,.21,0,180,9,.84).concat([[-.25,.02,.84]]).concat([[.25,.02,.84]]).slice(0,11),.03,shade(w.c,.65),{t:w.t}),stud(GOLD,.06,[.11,.3,.86],{t:'oro'}));
   if(v){L.push(lathe([[0,0],[.92,0],[.86,.07],[.6,.34],[.36,.75],[.17,1.2],[.05,1.55],[0,1.58]],'#3b2f7a',{p:[0,2.56,0],t:'suave'},24),hoop(GOLD,.82,.035,[0,2.66,0],{t:'oro'},'y',28),rock('#57e6ff',[.3,.42,.3],[0,4.34,0],{t:'neon'},.05),hoop('#57e6ff',.3,.014,[0,4.34,0],{t:'neon'},'y',20));for(let i=0;i<6;i++){const a=i*1.05;L.push(slab(ring(8,.09,.035),.04,.01,GOLD,{p:[Math.cos(a)*(.62-i*.07),2.95+i*.17,-Math.sin(a)*(.62-i*.07)],r:[0,a*180/PI+90,0],t:'neon'}))}}
   else{for(let i=0;i<10;i++){const a=i*36,r=a*PI/180;L.push(bv(shade(w.c,.9+(i%2)*.15),[.27,.32,.2],[Math.cos(r)*.68,2.72,-Math.sin(r)*.68],{r:[0,a+90,0],t:w.t},.035))}
     L.push(cyl('#6b4423',.06,1.2,[0,3.15,0],{t:'madera'}),stud(GOLD,.11,[0,3.78,0],{t:'oro'}),slab([[0,0],[.3,-.04],[.6,-.1],[.45,-.2],[.62,-.34],[.3,-.3],[0,-.36]],.035,.008,'#e5423f',{p:[.03,3.68,0],t:'suave'}))}
   return L}],
 cerca:['🚧','Cerca',['de madera','blanca','de hierro'],(v,m)=>{const c=M(m,[WOOD,'#f2f2f5','#3a3f4d'][v],['madera','plastico','metal'][v]),L=[];
   for(const x of[-1.14,1.14])L.push(bv(c.c,[.17,1.06,.17],[x,.53,-.04],{t:c.t},.025),bv(shade(c.c,.8),[.23,.07,.23],[x,1.09,-.04],{t:c.t},.02),v===2?stud(GOLD,.15,[x,1.18,-.04],{t:'oro'}):P('pyr',c.c,{s:[.19,.12,.19],p:[x,1.18,-.04],t:c.t}));
   for(let i=0;i<8;i++){const x=-.91+i*.26,h=v===0?rnd(.8,.96):v===1?.9+.08*Math.sin(i/7*PI):.92;
     if(v===2){L.push(tube([[x,0,0],[x,h,0]],.028,c.c,{t:c.t},8),lathe([[0,0],[.03,0],[.075,.06],[0,.2]],c.c,{p:[x,h,0],t:c.t},4),hoop(c.c,.042,.012,[x,h-.02,0],{t:c.t},'y',10));if(i<7)L.push(hoop(c.c,.085,.012,[x+.13,.44,0],{t:c.t},'z',16))}
     else{L.push(slab([[-.085,0],[.085,0],[.085,h-.13],[0,h],[-.085,h-.13]],.065,.016,shade(c.c,.9+R()*.18),{p:[x,.02,0],r:[0,0,v?0:rnd(-2.5,2.5)],t:c.t}));for(const y of[.25,.62])L.push(stud('#3a3f4d',.032,[x,y,.04],{t:'metal'}))}}
   for(const y of[.25,.62])L.push(bv(c.c,[2.2,.085,.055],[0,y,-.06],{t:c.t},.014));return L}],
 pozo:['🪣','Pozo',['de piedra','de ladrillo','mágico'],(v,m)=>{const c=M(m,['#9aa0ad','#b5523b','#6a5a9f'][v],['piedra','ladrillo','rocoso'][v]),L=[];
   for(let j=0;j<4;j++)for(let i=0;i<12;i++){const a=(i+j%2*.5)*30,r=a*PI/180;L.push(bv(shade(c.c,.82+R()*.35),[.31,.155,.19],[Math.cos(r)*.59,.085+j*.162,-Math.sin(r)*.59],{r:[0,a+90,0],t:c.t},.035))}
   L.push(lathe([[.48,0],[.71,0],[.72,.07],[.47,.07],[.48,0]],shade(c.c,.7),{p:[0,.65,0],t:c.t},24),cyl(v===2?'#57ffe0':'#3b82f6',1.02,.05,[0,.45,0],{t:v===2?'neon':'agua'}));
   for(const x of[-.62,.62])L.push(bv(WOOD,[.12,1.35,.12],[x,1.3,0],{t:'madera'},.022),tube([[x,1.55,0],[x*.62,1.93,0]],.032,DARK,{t:'madera'},6));
   L.push(bv(WOOD,[1.5,.1,.14],[0,1.98,0],{t:'madera'},.022),cyl(WOOD,.11,1.18,[0,1.45,0],{r:[0,0,90],t:'madera'}),tube([[.6,1.45,0],[.74,1.45,0],[.74,1.3,0],[.88,1.3,0]],.022,'#4a4f5e',{t:'metal'},6),hoop('#d8c59a',.065,.016,[0,1.45,0],{t:'suave'},'x',14),hoop('#d8c59a',.065,.016,[.04,1.45,0],{t:'suave'},'x',14),tube([[0,1.4,.055],[0,1.04,.055]],.014,'#d8c59a',{t:'suave'},6));
   const ang=Math.atan2(.45,.88)*180/PI;for(const s of[-1,1])for(let i=0;i<4;i++){const f=(i+.5)/4;L.push(bv(shade('#c0392b',i%2?.88:1.08),[.28,.055,1],[s*.92*(1-f),2.03+.46*f,0],{r:[0,0,-s*(ang-4)],t:'ladrillo'},.014))}
   L.push(bv(DARK,[.1,.09,1.04],[0,2.5,0],{t:'madera'},.025),lathe([[0,0],[.12,0],[.16,.23],[.135,.23],[.11,.05],[0,.05]],WOOD,{p:[0,.78,.055],t:'madera'},12),hoop('#4a4f5e',.132,.012,[0,.85,.055],{t:'metal'},'y',16),hoop('#4a4f5e',.153,.012,[0,.97,.055],{t:'metal'},'y',16),loop(arc(0,1,.145,.11,0,180,8,.055).concat([[-.07,.99,.055],[.07,.99,.055]]),.01,'#4a4f5e',{t:'metal'}));return L}],
 fogata:['🔥','Fogata',['normal','azul','mágica'],(v,m)=>{const f=[['#ff6a00','#ffd23f'],['#2b8cff','#8ff0ff'],['#8e5cf7','#57ffb0']][v],L=[cyl('#2b2522',1.15,.04,[0,.02,0],{t:'rocoso'})];
   for(let i=0;i<10;i++){const a=i/10*PI*2;L.push(rock(STONE,[rnd(.25,.32),rnd(.18,.25),rnd(.22,.28)],[Math.cos(a)*.6,.11,Math.sin(a)*.6],{t:'piedra'},.18))}
   for(let i=0;i<6;i++){const a=i/6*PI*2+.3,x=Math.cos(a),z=Math.sin(a),p0=[x*.46,.09,z*.46],p1=[x*.07,.55,z*.07];L.push(tube([p0,p1],[.075,.06],WOOD,{t:'madera'},8),tube([p0,p0.map((q,k)=>q+(q-p1[k])*.04)],.055,'#d9a96a',{t:'suave'},8),tube([[x*.2,.4,z*.2],[x*.28,.47,z*.28]],[.025,.012],DARK,{t:'madera'},5))}
   const flame=(x,z,h,d,k,tw)=>tube([0,.16,.34,.55,.77,1].map((t,i)=>[x+Math.sin(t*4+tw)*d*.22*t,.08+t*h,z+Math.cos(t*4+tw)*d*.18*t]),[d*.22,d*.5,d*.46,d*.3,d*.15,.004],f[k],{t:'neon'},7);
   L.push(flame(0,0,1.15,.5,0,0),flame(.17,.11,.72,.3,0,2),flame(-.18,.05,.8,.28,0,4),flame(0,-.19,.66,.26,0,1),flame(0,.19,.62,.26,1,3),flame(.08,.12,.45,.2,1,5),flame(-.11,.15,.4,.18,1,.5));
   for(let i=0;i<8;i++)L.push(rock(f[1],[.04,.06,.04],[rnd(-.35,.35),rnd(.85,1.5),rnd(-.25,.25)],{t:'neon'},.1));return L}],
 barril:['🛢','Barril',['de madera','de metal','tóxico'],(v,m)=>{const c=M(m,[WOOD,'#c0392b','#3a3f4d'][v],['madera','metal','metal'][v]),n=v?24:14,prof=[[0,0],[.4,0],[.43,.03],[.52,.3],[.555,.6],[.52,.9],[.43,1.17],[.4,1.2],[.365,1.2],[.36,1.13],[0,1.13]],L=[lathe(v===1?[[0,0],[.47,0],[.49,.04],[.49,1.16],[.47,1.2],[.44,1.2],[.43,1.15],[0,1.15]]:prof,c.c,{t:c.t},n)];
   const rad=y=>v===1?.49:y<.3?.43+(y-.03)/.27*.09:y<.6?.52+(y-.3)/.3*.035:y<.9?.555-(y-.6)/.3*.035:.52-(y-.9)/.27*.09,hc=v===2?'#57ff5a':'#4a4f5e',ht=v===2?'neon':'metalico';
   for(const y of(v===1?[.06,.4,.8,1.14]:[.14,.4,.8,1.06])){L.push(lathe([[rad(y)-.015,-.04],[rad(y)+.02,-.034],[rad(y)+.022,.034],[rad(y)-.015,.04],[rad(y)-.015,-.04]],hc,{p:[0,y,0],t:ht},n));if(!v)for(let i=0;i<5;i++){const a=i*PI*2/5+.3;L.push(stud('#c9d2e0',.038,[Math.cos(a)*(rad(y)+.02),y,Math.sin(a)*(rad(y)+.02)],{t:'metalico'}))}}
   if(v===0){for(let i=-2;i<=2;i++)L.push(bv(shade(c.c,i%2?.85:1),[.135,.035,Math.sqrt(.13-(i*.14)**2)*2],[i*.14,1.13,0],{t:'madera'},.01));L.push(cyl('#c9d2e0',.07,.1,[0,.5,.57],{r:[90,0,0],t:'metalico'}),bv('#c9d2e0',[.035,.07,.12],[0,.56,.61],{t:'metalico'},.01))}
   else if(v===1){L.push(cyl('#3a3f4d',.14,.05,[.2,1.17,0],{t:'metalico'}),hoop('#c9d2e0',.05,.012,[.2,1.2,0],{t:'metalico'},'y',12),bv('#ffd23f',[.3,.3,.02],[0,.6,.492],{t:'plastico'},.006),slab([[0,.11],[.075,-.03],[0,-.1],[-.075,-.03]],.02,.004,'#26252b',{p:[0,.6,.505]}))}
   else{L.push(cyl('#57ff5a',.72,.04,[0,1.15,0],{t:'neon'}));for(const[x,z,d]of[[.15,.1,.15],[-.18,-.05,.1],[0,-.2,.08]])L.push(stud('#8dff7a',d,[x,1.17,z],{t:'neon'}));for(const a of[.6,1.9,4.2])L.push(tube([[Math.cos(a)*.38,1.21,Math.sin(a)*.38],[Math.cos(a)*.46,1.14,Math.sin(a)*.46],[Math.cos(a)*(rad(.92)+.01),.92,Math.sin(a)*(rad(.92)+.01)]],[.03,.035,.022],'#57ff5a',{t:'neon'},6));
     L.push(slab([[0,.16],[.16,-.11],[-.16,-.11]],.025,.006,'#ffd23f',{p:[0,.6,.568],t:'plastico'}),bv('#26252b',[.035,.1,.02],[0,.61,.585],{},.008),stud('#26252b',.04,[0,.53,.585]))}
   return L}],
 caja:['📦','Caja',['de madera','de metal','de regalo'],(v,m)=>{const c=M(m,['#b07a3e','#8b90a0','#e5423f'][v],['madera','metal','plastico'][v]),e=['#6b4423','#3a3f4d','#ffd23f'][v],et=['madera','metalico','brillante'][v],L=[];
   if(v===2){L.push(bv(c.c,[.88,.7,.88],[0,.36,0],{t:c.t},.035),bv(shade(c.c,1.1),[.97,.2,.97],[0,.79,0],{t:c.t},.035),bv(e,[.17,.72,.9],[0,.36,0],{t:et},.012),bv(e,[.9,.72,.17],[0,.36,0],{t:et},.012),bv(e,[.18,.215,.99],[0,.79,0],{t:et},.012),bv(e,[.99,.215,.18],[0,.79,0],{t:et},.012));
     for(const a of[25,155,205,335]){const x=Math.cos(a*PI/180),z=Math.sin(a*PI/180);L.push(tube([[0,.92,0],[x*.15,1.08,z*.15],[x*.32,1.09,z*.32],[x*.34,.99,z*.34],[x*.19,.91,z*.19],[0,.92,0]],.037,e,{t:et},7))}L.push(rock(e,[.17,.14,.17],[0,.95,0],{t:et},.05));for(const s of[-1,1])L.push(tube([[0,.91,0],[s*.24,.915,.28],[s*.34,.9,.42]],[.045,.04,.025],e,{t:et},4));return L}
   L.push(bv(shade(c.c,.6),[.82,.82,.82],[0,.47,0],{t:c.t},.01));
   for(let i=0;i<4;i++){const q=-.3+i*.2;for(const s of[-1,1])L.push(bv(shade(c.c,i%2?.9:1.06),[.192,.76,.045],[q,.47,s*.42],{t:c.t},.012),bv(shade(c.c,i%2?.9:1.06),[.045,.76,.192],[s*.42,.47,q],{t:c.t},.012));L.push(bv(shade(c.c,i%2?.9:1.06),[.192,.045,.8],[q,.89,0],{t:c.t},.012))}
   for(const x of[-.43,.43])for(const z of[-.43,.43])L.push(bv(e,[.13,.96,.13],[x,.47,z],{t:et},.022));for(const y of[.055,.885])for(const z of[-.43,.43])L.push(bv(e,[.82,.11,.11],[0,y,z],{t:et},.018),bv(e,[.11,.11,.82],[z,y,0],{t:et},.018));
   for(const s of[-1,1])L.push(bv(e,[1,.1,.05],[0,.47,s*.452],{r:[0,0,44*s],t:et},.012),bv(e,[.05,.1,1],[s*.452,.47,0],{r:[44*s,0,0],t:et},.012));
   for(const x of[-.43,.43])for(const y of[.055,.885])for(const z of[-.5,.5])L.push(stud('#c9d2e0',.045,[x,y,z],{t:'metalico'}));return L}],
 carro:['🚗','Carro',['deportivo','camioneta','de juguete'],(v,m)=>{const c=M(m,['#e5423f','#3b82f6','#ffd23f'][v],['brillante','metalico','plastico'][v]),L=[],
   wx=[[-.74,.74],[-.76,.76],[-.62,.62]][v],wr=[.27,.31,.29][v],fx=[1.2,1.18,1][v],bx=[-1.16,-1.2,-.98][v],top=[.55,.66,.66][v];
   /* carrocería con el hueco de las ruedas */
   const arch=x=>arc(x,.27,wr+.055,wr+.055,180,0,8).map(p=>[p[0],p[1]]),under=[[bx,.24],...arch(wx[0]),...arch(wx[1]),[fx-.04,.24]];
   const up=v===1?[[fx,.34],[fx-.02,.56],[fx-.35,.66],[.3,.69],[-.14,.69],[-.16,.56],[bx+.02,.56],[bx,.4]]:v===2?[[fx,.36],[fx-.03,.54],[.62,.66],[.34,.68],[-.6,.68],[bx+.08,.62],[bx,.4]]:[[fx,.32],[fx-.04,.42],[.72,.54],[.36,.6],[-.66,.62],[-.92,.6],[bx+.02,.56],[bx,.36]];
   L.push(slab([...under,...up],.96,.035,c.c,{t:c.t}));
   const cab=v===1?[[-.12,.68],[.62,.68],[.4,1.06],[-.08,1.08]]:v===2?[[-.66,.67],[.44,.67],[.24,1.14],[-.52,1.14]]:[[-.62,.6],[.46,.6],[.1,.93],[-.3,.94]];
   const ty=cab[2][1],tc=[cab[3],cab[2]];L.push(slab(cab,.82,.015,'#9fdcff',{t:'vidrio'}));
   L.push(bv(c.c,[tc[1][0]-tc[0][0]+.1,.07,.88],[(tc[0][0]+tc[1][0])/2,ty+.015,0],{t:c.t},.03));
   for(const z of[-.415,.415]){L.push(tube([[cab[1][0],cab[1][1],z],[tc[1][0],ty,z]],.028,c.c,{t:c.t},6),tube([[cab[0][0],cab[0][1],z],[tc[0][0],ty,z]],.032,c.c,{t:c.t},6),tube([[(cab[0][0]+cab[1][0])/2-.04,cab[0][1],z],[(tc[0][0]+tc[1][0])/2-.04,ty,z]],.022,'#26252b',{t:'plastico'},6));
     const s=Math.sign(z),zz=s*.487;L.push(bv('#26252b',[.012,top-.32,.008],[.36,(top+.3)/2,zz],{},.003),bv('#26252b',[.012,top-.32,.008],[-.3,(top+.3)/2,zz],{},.003),bv(STEEL,[.12,.032,.025],[-.16,top-.07,zz],{t:'metalico'},.008),bv('#26252b',[wx[1]-wx[0]-wr*2-.14,.09,.05],[0,.25,s*.47],{t:'suave'},.02));
     for(const x of wx)L.push(tube(arc(x,.27,wr+.06,wr+.06,180,0,12,s*.485),.033,'#26252b',{t:'suave'},6));
     L.push(tube([[cab[1][0]-.04,cab[1][1]+.03,s*.44],[cab[1][0]-.02,cab[1][1]+.08,s*.54]],.018,'#26252b',{t:'plastico'},6),bv(c.c,[.09,.1,.13],[cab[1][0]-.03,cab[1][1]+.1,s*.57],{t:c.t},.035),bv('#cfe8ff',[.008,.07,.095],[cab[1][0]-.078,cab[1][1]+.1,s*.57],{t:'metalico'},.003))}
   /* frente y parte de atrás */
   L.push(bv(v===2?STEEL:'#26252b',[.12,.13,1.02],[fx-.02,.3,0],{t:v===2?'metalico':'suave'},.045),bv(v===2?STEEL:'#26252b',[.12,.13,1.02],[bx+.02,.3,0],{t:v===2?'metalico':'suave'},.045),bv('#17161b',[.04,.11,.4],[fx-.005,v===1?.46:.41,0],{t:'suave'},.01));
   for(let i=0;i<3;i++)L.push(bv(STEEL,[.02,.012,.38],[fx+.018,(v===1?.425:.375)+i*.033,0],{t:'metalico'},.004));L.push(bv('#f2f2f5',[.02,.09,.24],[fx+.042,.3,0],{t:'plastico'},.005),bv('#f2f2f5',[.02,.09,.24],[bx-.045,.3,0],{t:'plastico'},.005));
   for(const z of[-.33,.33]){const y=v===1?.47:.43;L.push(hoop(STEEL,.072,.02,[fx-.005,y,z],{t:'metalico'},'x',14),ball('#fff2a8',.13,[fx-.025,y,z],{t:'neon'}),bv('#ff3b3b',[.05,.09,.18],[bx+.005,v===1?.47:.47,z],{t:'neon'},.02),stud('#ffb020',.06,[fx-.015,y,z*1.34],{t:'neon'}))}
   if(v===0){L.push(bv(c.c,[.22,.04,1],[bx+.12,.78,0],{t:c.t},.015));for(const z of[-.36,.36])L.push(bv('#26252b',[.08,.2,.04],[bx+.13,.67,z],{t:'plastico'},.012),cyl(STEEL,.11,.16,[bx-.02,.26,z*.62],{r:[0,0,90],t:'metalico'}),cyl('#17161b',.07,.02,[bx-.105,.26,z*.62],{r:[0,0,90]}));for(const z of[-.13,.13])L.push(bv('#ffffff',[.5,.012,.1],[.76,.535,z],{r:[0,0,-12],t:'plastico'},.004))}
   else if(v===1){for(const z of[-.455,.455])L.push(bv(c.c,[1.02,.22,.07],[bx+.52,.66,z],{t:c.t},.025),bv('#26252b',[1.04,.04,.09],[bx+.52,.785,z],{t:'plastico'},.015));L.push(bv(c.c,[.07,.22,.9],[bx+.04,.66,0],{t:c.t},.025),tube([[-.24,.56,-.36],[-.3,.98,-.34],[-.3,.98,.34],[-.24,.56,.36]],.03,'#26252b',{t:'metal'},8));for(let i=0;i<6;i++)L.push(bv('#3a3f4d',[.92,.015,.06],[bx+.55,.565,-.33+i*.132],{t:'metal'},.004));for(const z of[-.2,0,.2])L.push(stud('#fff2a8',.09,[.18,1.14,z],{t:'neon'}))}
   else{for(const z of[-.3,.3])L.push(tube([[-.5,1.19,z],[.2,1.19,z]],.018,STEEL,{t:'metalico'},6));for(const x of[-.42,.12])L.push(tube([[x,1.19,-.3],[x,1.19,.3]],.018,STEEL,{t:'metalico'},6));L.push(bv('#8a5a2b',[.42,.2,.44],[-.15,1.31,0],{t:'cuero'},.06),cyl('#2b2a33',wr*1.5,.14,[bx-.09,.53,0],{r:[0,0,90],t:'suave'}),stud(STEEL,.16,[bx-.17,.53,0],{t:'metalico'}))}
   /* ruedas: cada una es una sola pieza para que pueda girar */
   let n=0;for(const x of wx)for(const z of[-.49,.49]){const s=Math.sign(z),W=[lathe([[wr*.62,-.11],[wr*.86,-.115],[wr*.98,-.085],[wr,-.04],[wr*.96,0],[wr,.04],[wr*.98,.085],[wr*.86,.115],[wr*.62,.11],[wr*.62,-.11]],'#1d1d22',{r:[90,0,0],p:[x,.27,z],t:'suave'},24),
       cyl('#4a4f5e',wr*1.28,.17,[x,.27,z],{r:[90,0,0],t:'metal'}),hoop(STEEL,wr*.6,.022,[x,.27,z+s*.1],{t:'metalico'},'z',24),stud(v===2?'#e5423f':STEEL,wr*.42,[x,.27,z+s*.105],{t:'metalico'})];
     for(let i=0;i<5;i++){const a=i/5*PI*2+.3;W.push(tube([[x,.27,z+s*.095],[x+Math.cos(a)*wr*.58,.27+Math.sin(a)*wr*.58,z+s*.095]],[.04,.025],STEEL,{t:'metalico'},6),stud('#26252b',.035,[x+Math.cos(a+.6)*wr*.3,.27+Math.sin(a+.6)*wr*.3,z+s*.1]))}
     L.push(merge(W,{at:[x,.27,z],type:'cyl',wheel:x>0?'f':'b'}))}
   return L}],
 cohete:['🚀','Cohete',['clásico','futurista','de juguete'],(v,m)=>{const c=M(m,['#f2f2f5','#8b90a0','#3b82f6'][v],['plastico','metalico','brillante'][v]),a=['#e5423f','#8e5cf7','#ffd23f'][v];
   const L=[lathe([[0,.34],[.25,.34],[.34,.45],[.41,.68],[.44,1.05],[.42,1.35],[.36,1.66],[0,1.66]],c.c,{t:c.t},28),lathe([[0,0],[.36,0],[.29,.18],[.18,.36],[.07,.48],[0,.5]],a,{p:[0,1.66,0],t:'plastico'},28),tube([[0,2.12,0],[0,2.34,0]],[.018,.008],STEEL,{t:'metalico'},6),stud(a,.07,[0,2.35,0],{t:'neon'}),
     hoop(STEEL,.362,.022,[0,1.66,0],{t:'metalico'},'y',32),hoop(a,.415,.028,[0,.68,0],{t:'plastico'},'y',32),lathe([[.13,0],[.22,0],[.17,.14],[.24,.18],[.12,.18],[.13,0]],'#4a4f5e',{p:[0,.17,0],t:'metalico'},20)];
   for(const[y,d,z]of[[1.28,.24,.425],[.93,.15,.437]])L.push(hoop(GOLD,d*.55,.032,[0,y,z],{t:'oro'},'z',20),lathe([[0,0],[d*.5,0],[d*.35,d*.2],[0,d*.26]],'#9fdcff',{r:[90,0,0],p:[0,y,z-.01],t:'vidrio'},16),bv('#ffffff',[d*.25,.025,.01],[-d*.12,y+d*.17,z+d*.25],{r:[0,0,35],t:'neon'},.004));
   for(let i=0;i<8;i++){const q=i*PI/4+.39;L.push(stud(STEEL,.035,[Math.cos(q)*.43,.8,Math.sin(q)*.43],{t:'metalico'}))}
   for(let i=0;i<4;i++){const t=i*90+45,r=t*PI/180;L.push(slab([[0,.1],[.3,-.18],[.42,-.34],[.44,-.02],[.34,.28],[0,.62]],.075,.022,a,{r:[0,t,0],p:[Math.cos(r)*.34,.4,-Math.sin(r)*.34],t:'plastico'}))}
   for(const[h,d,k,y]of[[.46,.17,'#ff8c2b',0],[.3,.1,'#ffd23f',0]])L.push(lathe([[0,.22-h],[d*.5,.22-h*.6],[d,.14],[d*.7,.2],[0,.2]],k,{p:[0,y+(d<.15?.02:0),d<.15?.06:0],t:'neon'},12));return L}],
 moneda:['🪙','Moneda',['de estrella','de corazón','de rayo'],(v,m)=>{const c=M(m,[GOLD,'#ff7eb6','#57e6ff'][v],v?'brillante':'oro'),em=[ring(10,.3,.13),[[0,-.29],[.2,-.1],[.29,.06],[.27,.2],[.17,.27],[.07,.24],[0,.15],[-.07,.24],[-.17,.27],[-.27,.2],[-.29,.06],[-.2,-.1]],[[.03,.33],[-.2,-.04],[-.03,-.04],[-.09,-.33],[.21,.08],[.03,.08]]][v];
   const L=[slab(ring(48,.55,.525),.1,.012,shade(c.c,.85),{p:[0,.55,0],t:c.t}),cyl(c.c,.94,.13,[0,.55,0],{r:[90,0,0],t:c.t})];
   for(const s of[-1,1]){L.push(hoop(c.c,.47,.035,[0,.55,s*.068],{t:c.t},'z',36),hoop(shade(c.c,.8),.37,.012,[0,.55,s*.068],{t:c.t},'z',32),slab(em,.07,.03,'#fff1b0',{p:[0,.55,s*.07],t:'brillante'}));for(let i=0;i<16;i++){const a=i/16*PI*2;L.push(stud('#fff1b0',.035,[Math.cos(a)*.42,.55+Math.sin(a)*.42,s*.072],{t:'brillante'}))}}return L}],
 corona:['👑','Corona',['de rey','de reina','mágica'],(v,m)=>{const c=M(m,[GOLD,'#dfe6f2','#8e5cf7'][v],['oro','metalico','neon'][v]),n=[5,7,6][v],gem=['#e5423f','#3b82f6','#3fae52'],L=[lathe([[.5,0],[.6,0],[.59,.24],[.51,.24],[.5,0]],c.c,{t:c.t},32),hoop(c.c,.61,.032,[0,.02,0],{t:c.t},'y',36),hoop(c.c,.6,.028,[0,.235,0],{t:c.t},'y',36),
     lathe([[0,.2],[.5,.22],[.46,.4],[.3,.52],[0,.57]],['#a32035','#3b2f7a','#1f7a6a'][v],{t:'suave'},24),lathe([[.51,-.03],[.63,-.02],[.63,.03],[.51,.03],[.51,-.03]],'#f4ead5',{t:'suave'},32)];
   for(let i=0;i<n;i++){const a=i/n*360+90,r=a*PI/180,h=v===1&&i%2?.3:.46,x=Math.cos(r)*.555,z=-Math.sin(r)*.555;L.push(slab([[-.18,0],[.18,0],[.1,h*.3],[.055,h*.55],[.1,h*.72],[0,h],[-.1,h*.72],[-.055,h*.55],[-.1,h*.3]],.065,.018,c.c,{r:[0,a-90,0],p:[x,.23,z],t:c.t}),stud('#fff8e0',.095,[x,.26+h,z],{t:'brillante'}));
     const gx=Math.cos(r)*.605,gz=-Math.sin(r)*.605;L.push(hoop(c.c,.07,.018,[0,0,0],{t:c.t},'z',14));const ho=L[L.length-1],rot=p=>{const q=(a-90)*PI/180,cc=Math.cos(q),s=Math.sin(q);return[p[0]*cc+p[2]*s,p[1],-p[0]*s+p[2]*cc]};ho.verts=ho.verts.map(rot);ho.pos=[gx,.125,gz];
     L.push(rock(gem[i%3],[.11,.13,.11],[gx,.125,gz],{t:'brillante'},.04),rock(gem[(i+1)%3],[.07,.08,.07],[x,.23+h*.3,z],{t:'brillante'},.04));const q=(a+180/n)*PI/180;L.push(stud('#ffffff',.05,[Math.cos(q)*.6,.12,-Math.sin(q)*.6],{t:'brillante'}))}
   if(v!==2){for(const q of[0,90])L.push(tube(arc(0,.2,.5,.5,0,180,12).map(p=>{const t=(q+45)*PI/180;return[Math.cos(t)*p[0],p[1],-Math.sin(t)*p[0]]}),.026,c.c,{t:c.t},6));L.push(stud(c.c,.14,[0,.73,0],{t:c.t}),bv(c.c,[.045,.19,.045],[0,.87,0],{t:c.t},.012),bv(c.c,[.13,.045,.045],[0,.89,0],{t:c.t},.012))}
   else L.push(rock('#57ffe0',[.2,.34,.2],[0,.8,0],{t:'neon'},.05));return L}],
 pocion:['🧪','Poción',['de vida','de maná','de veneno'],(v,m)=>{const c=M(m,['#ff3b5c','#3b82f6','#57e05a'][v],'gelatina'),round=[[0,0],[.3,.01],[.45,.17],[.48,.42],[.37,.65],[.17,.77],[.14,1.02],[.19,1.04],[.19,1.1],[0,1.1]],flask=[[0,0],[.45,0],[.48,.06],[.42,.2],[.16,.75],[.14,1.02],[.19,1.04],[.19,1.1],[0,1.1]],pr=v===2?flask:round;
   const L=[lathe(pr,c.c,{t:c.t},28),lathe([[0,0],[.1,0],[.13,.17],[0,.19]],'#a8703a',{p:[0,1.09,0],t:'madera'},14),hoop(GOLD,.175,.028,[0,1.07,0],{t:'oro'},'y',24),hoop('#d8c59a',.15,.016,[0,.9,0],{t:'suave'},'y',20),hoop('#d8c59a',.152,.016,[0,.93,0],{t:'suave'},'y',20),tube([[0,.92,.15],[.08,.84,.2],[.11,.73,v===2?.25:.33]],.01,'#d8c59a',{t:'suave'},5),bv('#f4ead5',[.12,.14,.015],[.12,.65,v===2?.27:.41],{r:[0,12,-10],t:'suave'},.004)];
   const lr=v===2?.4:.485,ly=v===2?.16:.3;L.push(tube(arc(0,0,lr,lr,55,125,10,ly,true),.085,'#f4ead5',{t:'suave'},4));
   L.push(slab(v===0?[[0,-.07],[.075,.015],[.055,.065],[.02,.065],[0,.035],[-.02,.065],[-.055,.065],[-.075,.015]]:v===1?[[0,.085],[.055,-.01],[.045,-.055],[0,-.075],[-.045,-.055],[-.055,-.01]]:ring(16,.075,.045),.025,.006,v===2?'#26252b':c.c,{p:[0,ly,lr+.085],t:'plastico'}));
   for(const[x,y,z,d]of[[-.2,.5,.42,.085],[-.25,.4,.39,.045],[.1,1.42,0,.06],[-.08,1.54,.05,.045],[.05,1.66,-.04,.032]])L.push(stud(y>1?c.c:'#ffffff',d,[x,y,y>1?z:v===2?z*.62:z],{t:'neon'}));
   L.push(lathe([[0,0],[.34,0],[.36,.05],[0,.05]],DARK,{p:[0,-.05,0],t:'madera'},24));return L}],
 llave:['🗝','Llave',['dorada','de hierro','de cristal'],(v,m)=>{const c=M(m,[GOLD,'#6b7080','#57e6ff'][v],['oro','metal','gelatina'][v]),L=[];
   for(const[x,y,r]of[[0,1.5,.17],[-.17,1.25,.17],[.17,1.25,.17]])L.push(hoop(c.c,r,.042,[x,y,0],{t:c.t},'z',22),stud(c.c,.09,[x+x*1.1,y+(x?0:r+.02),0],{t:c.t}));
   L.push(tube([[0,.04,0],[0,1.08,0]],.058,c.c,{t:c.t},12),stud(c.c,.13,[0,.03,0],{t:c.t}),slab([[0,.1],[.3,.1],[.3,.19],[.2,.19],[.2,.24],[.3,.24],[.3,.34],[.14,.34],[.14,.45],[.24,.45],[.24,.54],[0,.54]],.075,.014,c.c,{p:[.03,0,0],t:c.t}));
   for(const[y,r]of[[.62,.078],[.9,.068],[.97,.09],[1.06,.07]])L.push(hoop(c.c,r,.024,[0,y,0],{t:c.t},'y',18));for(const z of[-.06,.06])L.push(rock(['#e5423f','#57e6ff','#b06bff'][v],[.15,.18,.08],[0,1.25,z*.5],{t:'brillante'},.03));L.push(hoop(c.c,.1,.022,[0,1.25,0],{t:c.t},'z',18));return L}],
 bomba:['💣','Bomba',['clásica','dinamita','de plasma'],(v,m)=>{if(v===1){const L=[];for(const[x,z]of[[-.2,0],[.2,0],[0,.19],[0,-.19]])L.push(cyl('#d9352f',.33,.96,[x,.5,z],{t:'plastico'}),cyl('#f4ead5',.27,.03,[x,.99,z],{t:'suave'}),tube([[x,.99,z],[x*.7,1.12,z*.7],[x*.2,1.2,z*.2],[0,1.3,0]],.016,'#d8c59a',{t:'suave'},5));
       for(const y of[.25,.75])L.push(tube([...arc(0,0,.4,.38,0,330,22,y,true),[.4,y,0]],.04,'#26252b',{t:'cuero'},5));
       L.push(bv('#26252b',[.34,.28,.09],[0,.5,.39],{t:'plastico'},.025),bv('#17161b',[.26,.1,.02],[0,.55,.44],{},.006));for(let i=0;i<4;i++)L.push(bv('#ff3b3b',[.035,.06,.01],[-.08+i*.052,.55,.452],{t:'neon'},.003));L.push(stud('#57ff9a',.045,[-.07,.42,.442],{t:'neon'}),stud('#ffd23f',.045,[.07,.42,.442],{t:'neon'}),tube([[.17,.55,.4],[.3,.68,.36],[.26,.9,.24],[.2,1,.05]],.015,'#3b82f6',{t:'plastico'},5),slab(ring(12,.13,.055),.05,.015,'#ffb020',{p:[0,1.36,0],t:'neon'}));return L}
   const c=M(m,v?'#3a2f6b':'#2b2a33',v?'brillante':'metalico'),L=[ball(c.c,1,[0,.5,0],{t:c.t}),lathe([[0,0],[.18,0],[.17,.05],[.14,.07],[.14,.15],[.17,.17],[0,.17]],'#6b7080',{p:[0,.95,0],t:'metal'},18),tube([[0,1.1,0],[0,1.24,0],[.07,1.34,0],[.17,1.36,0],[.24,1.45,0]],.028,'#d8c59a',{t:'suave'},6),slab(ring(14,.15,.06),.05,.015,v?'#57ffe0':'#ffb020',{p:[.25,1.49,0],t:'neon'}),slab(ring(8,.09,.03),.07,.012,'#fff2a8',{p:[.25,1.49,0],t:'neon'}),stud('#ffffff',.11,[-.2,.74,.41],{t:'neon'}),stud('#ffffff',.05,[-.3,.6,.4],{t:'neon'})];
   for(let i=0;i<8;i++){const a=i*PI/4;L.push(stud('#9aa3b5',.035,[Math.cos(a)*.17,1,Math.sin(a)*.17],{t:'metalico'}))}
   if(v){L.push(hoop('#57ffe0',.72,.025,[0,.5,0],{r:[20,0,15],t:'neon'},'y',40),hoop('#ff7eb6',.66,.014,[0,.5,0],{r:[-35,0,-25],t:'neon'},'y',36));for(let i=0;i<5;i++){const a=i*1.25;L.push(rock('#57ffe0',[.09,.12,.09],[Math.cos(a)*.72,.5+Math.sin(a)*.2,Math.sin(a)*.72],{t:'neon'},.1))}}
   else L.push(hoop('#4a4f5e',.505,.025,[0,.5,0],{t:'metal'},'y',36),hoop('#d9352f',.49,.014,[0,.6,0],{t:'plastico'},'y',36));return L}],
 antorcha:['🕯','Antorcha',['normal','azul','verde'],(v,m)=>{const f=[['#ff6a00','#ffd23f'],['#2b8cff','#8ff0ff'],['#1fbf52','#c8ff6a']][v],L=[tube([[0,0,0],[.012,.4,0],[0,.75,0],[0,1.1,0]],[.062,.066,.078,.095],M(m,WOOD).c,{t:'madera'},9),lathe([[0,0],[.12,0],[.15,.05],[.17,.2],[.13,.22],[0,.22]],'#c9a97a',{p:[0,1.04,0],t:'suave'},12),stud('#3a3f4d',.14,[0,0,0],{t:'metal'})];
   for(const[y,r]of[[1.08,.14],[1.14,.155],[1.2,.165]])L.push(hoop('#8a6a44',r,.022,[0,y,0],{r:[rnd(-8,8),0,rnd(-8,8)],t:'suave'},'y',18));
   L.push(hoop('#3a3f4d',.1,.024,[0,.99,0],{t:'metal'},'y',16),hoop('#3a3f4d',.075,.018,[0,.3,0],{t:'metal'},'y',14));for(let i=0;i<4;i++){const a=i*PI/2+.4,x=Math.cos(a),z=Math.sin(a);L.push(tube([[x*.095,.99,z*.095],[x*.175,1.1,z*.175],[x*.2,1.26,z*.2],[x*.15,1.36,z*.15]],[.022,.022,.018,.008],'#3a3f4d',{t:'metal'},6))}
   const flame=(x,z,h,d,k,tw)=>tube([0,.16,.34,.55,.77,1].map(t=>[x+Math.sin(t*4+tw)*d*.22*t,1.22+t*h,z+Math.cos(t*4+tw)*d*.18*t]),[d*.25,d*.5,d*.46,d*.3,d*.15,.004],f[k],{t:'neon'},7);
   L.push(flame(0,0,.66,.3,0,0),flame(.08,.05,.4,.17,0,2),flame(-.08,0,.46,.17,0,4),flame(0,.11,.36,.17,1,1));for(let i=0;i<5;i++)L.push(rock(f[1],[.035,.05,.035],[rnd(-.18,.18),rnd(1.8,2.15),rnd(-.12,.12)],{t:'neon'},.1));return L}],
 muro:['🧱','Muro',['de ladrillo','de piedra','de hielo'],(v,m)=>{const c=M(m,['#b5523b','#9aa0ad','#bfe9ff'][v],['ladrillo','piedra','vidrio'][v]),L=[bv(v===2?'#dff4ff':'#8b8680',[1.96,1.22,.24],[0,.63,0],{t:v===2?'vidrio':'suave'},.01)];
   for(let r=0;r<5;r++){const y=.14+r*.248;let x=-1.02;const end=1.02;let first=true;while(x<end-.01){let w=v===1?rnd(.32,.56):.5;if(first&&r%2&&v!==1)w=.25;first=false;w=Math.min(w,end-x);if(end-x-w<.16)w=end-x;
       L.push(bv(shade(c.c,.86+R()*.26),[w-.028,.222,v===1?rnd(.32,.4):.36],[x+w/2,y,rnd(-.008,.008)],{t:c.t},v===1?.06:.022));x+=w}}
   for(let i=0;i<4;i++)L.push(bv(shade(c.c,.75),[.52,.1,.46],[-.78+i*.52,1.3,0],{t:c.t},.028));
   for(const x of[-1.14,1.14])L.push(bv(shade(c.c,.9),[.24,1.45,.44],[x,.725,0],{t:c.t},.035),bv(shade(c.c,.75),[.31,.09,.52],[x,1.49,0],{t:c.t},.025),P('pyr',shade(c.c,.8),{s:[.27,.17,.46],p:[x,1.61,0],t:c.t}));
   if(v!==2)for(let i=0;i<10;i++){const x=rnd(-.95,.95);L.push(tube([[x,0,.2],[x+rnd(-.06,.06),rnd(.09,.2),.23]],[.022,.002],LEAF,{t:'suave'},5))}return L}],
 pelota:['⚽','Pelota',['de playa','de fútbol','de energía'],(v,m)=>{const c=M(m,['#e5423f','#f2f2f5','#57e6ff'][v],['plastico','suave','neon'][v]),g=prim('sphere');const f=faceData(g.verts,g.faces,c.c);
   f.faces.forEach(fc=>{const p=cent(g.verts,fc.v),a=Math.floor((Math.atan2(p[2],p[0])+PI)/(PI/3));if(v===0)fc.c=hex2c(Math.abs(p[1])>.45?'#ffffff':['#e5423f','#ffffff','#ffd23f','#3fae52','#3b82f6','#ff8c2b'][a%6]);else if(v===2){fc.c=hex2c(shade(c.c,.75+Math.abs(Math.sin(p[0]*9+p[1]*7+p[2]*11))*.4))}});
   const L=[place(f,{type:'sphere',p:[0,.5,0],t:v===0?undefined:c.t})];
   if(v===0){for(const y of[.995,.005])L.push(lathe([[0,0],[.09,0],[.07,.02],[0,.03]],'#ffffff',{p:[0,y-.012,0],t:'plastico'},16))}
   else if(v===1){const t=(1+Math.sqrt(5))/2,D=[];for(const a of[-1,1])for(const b of[-t,t])D.push([0,a,b],[a,b,0],[b,0,a]);for(const d of D){const n=V3(d).normalize(),u=V3([0,1,0]).cross(n);if(u.lengthSq()<.01)u.set(1,0,0);u.normalize();const w=n.clone().cross(u),pt=(rad,k)=>{const q=k/5*PI*2,p=n.clone().multiplyScalar(.5).addScaledVector(u,Math.cos(q)*rad).addScaledVector(w,Math.sin(q)*rad);return p.setLength(.506)};
       const V=[n.clone().multiplyScalar(.51).toArray()],F=[];for(let k=0;k<5;k++)V.push(pt(.125,k).toArray());for(let k=0;k<5;k++)V.push(pt(.125,k).multiplyScalar(.96).toArray());V.push(n.clone().multiplyScalar(.47).toArray());for(let k=0;k<5;k++){const j=(k+1)%5;F.push([0,1+k,1+j],[1+k,6+k,6+j,1+j],[11,6+j,6+k])}L.push(solid(V,F,'#26252b',{type:'sphere',p:[0,.5,0],t:'suave'}));
       L.push(loop([0,1,2,3,4].map(k=>{const p=pt(.21,k+.5).setLength(.502);return[p.x,p.y+.5,p.z]}),.006,'#4a4f5e',{t:'suave'},4))}}
   else{for(const[a,b,r]of[[25,20,.72],[-40,-15,.66],[75,40,.62]])L.push(hoop('#ffffff',r,.016,[0,.5,0],{r:[a,0,b],t:'neon'},'y',36));for(let i=0;i<6;i++){const a=i*1.05;L.push(rock('#bff6ff',[.07,.1,.07],[Math.cos(a)*.75,.5+Math.sin(a*2)*.25,Math.sin(a)*.75],{t:'neon'},.1))}}
   return L}],
 moto:['🏍','Moto',['deportiva','clásica','de cross'],(v,m)=>{const c=M(m,['#e5423f','#2b2a33','#57e05a'][v],['brillante','metalico','plastico'][v]),r=v===2?.33:.3,L=[];
   for(const[x,w]of[[.68,'f'],[-.62,'b']]){const W=[hoop('#1d1d22',r-.07,.07,[x,r,0],{t:'suave'},'z',26),hoop(STEEL,r-.14,.022,[x,r,0],{t:'metalico'},'z',22),cyl('#4a4f5e',.11,.16,[x,r,0],{r:[90,0,0],t:'metal'})];
     for(let i=0;i<8;i++){const a=i*PI/4;W.push(tube([[x,r,0],[x+Math.cos(a)*(r-.13),r+Math.sin(a)*(r-.13),0]],.014,STEEL,{t:'metalico'},5))}L.push(merge(W,{at:[x,r,0],type:'cyl',wheel:w}))}
   L.push(slab([[-.56,.5],[-.3,.62],[-.02,.62],[.12,.74],[.34,.7],[.42,.56],[.16,.4],[-.26,.38]],.26,.06,c.c,{t:c.t}),bv('#26252b',[.46,.08,.2],[-.3,.66,0],{t:'cuero'},.035),slab([[-.7,.56],[-.44,.66],[-.4,.56],[-.66,.48]],.2,.04,c.c,{t:c.t}),
     bv('#4a4f5e',[.34,.24,.24],[0,.34,0],{t:'metal'},.06),stud(STEEL,.14,[.02,.34,.13],{t:'metalico'}),stud(STEEL,.14,[.02,.34,-.13],{t:'metalico'}));
   for(const z of[-.11,.11])L.push(tube([[.68,r,z],[.46,.78,z*.8],[.42,.9,z*.8]],.028,STEEL,{t:'metalico'},8),tube([[-.62,r,z],[-.14,.4,z]],.032,'#3a3f4d',{t:'metal'},6));
   L.push(tube([[.42,.9,-.26],[.4,.93,-.1],[.4,.93,.1],[.42,.9,.26]],.022,'#3a3f4d',{t:'metal'},8),cyl('#17161b',.06,.09,[.425,.89,-.28],{r:[90,0,0],t:'suave'}),cyl('#17161b',.06,.09,[.425,.89,.28],{r:[90,0,0],t:'suave'}),
     lathe([[0,-.08],[.08,-.05],[.11,.04],[0,.06]],c.c,{p:[.5,.78,0],r:[0,0,-90],t:c.t},14),stud('#fff2a8',.13,[.57,.78,0],{t:'neon'}),bv('#ff3b3b',[.04,.05,.12],[-.7,.55,0],{t:'neon'},.015),tube([[.05,.26,.15],[-.3,.24,.17],[-.8,.34,.17]],[.035,.045,.055],STEEL,{t:'metalico'},8));
   if(v===2)L.push(slab([[-.3,0],[.3,0],[.22,.05],[-.3,.04]],.2,.02,c.c,{p:[.7,.72,0],r:[0,0,-8],t:c.t}));return L}],
 bicicleta:['🚲','Bicicleta',['de ciudad','de montaña','de niña'],(v,m)=>{const c=M(m,['#3b82f6','#e5423f','#ff7eb6'][v],['metalico','brillante','plastico'][v]),r=.34,tw=v===1?.045:.028,L=[];
   for(const[x,w]of[[.56,'f'],[-.52,'b']]){const W=[hoop('#1d1d22',r-tw,tw,[x,r,0],{t:'suave'},'z',28),hoop(STEEL,r-tw*2-.012,.012,[x,r,0],{t:'metalico'},'z',28),cyl('#4a4f5e',.07,.1,[x,r,0],{r:[90,0,0],t:'metal'})];
     for(let i=0;i<12;i++){const a=i*PI/6;W.push(tube([[x,r,0],[x+Math.cos(a)*(r-tw*2),r+Math.sin(a)*(r-tw*2),0]],.005,STEEL,{t:'metalico'},4))}L.push(merge(W,{at:[x,r,0],type:'cyl',wheel:w}))}
   const T=(a,b,rad=.026,col=c.c,t=c.t)=>L.push(tube([a,b],rad,col,{t},8));
   T([-.52,r,.06],[-.08,.3,.02],.018);T([-.52,r,-.06],[-.08,.3,-.02],.018);T([-.52,r,.06],[-.22,.72,.02],.018);T([-.52,r,-.06],[-.22,.72,-.02],.018);T([-.08,.3,0],[-.24,.78,0]);T([-.08,.3,0],[.38,.68,0],.032);T([-.22,.72,0],[.36,.76,0]);T([.34,.82,0],[.4,.64,0],.036);
   T([.4,.64,.055],[.56,r,.055],.018);T([.4,.64,-.055],[.56,r,-.055],.018);T([-.24,.76,0],[-.26,.86,0],.018,STEEL,'metalico');T([.34,.8,0],[.3,.94,0],.018,STEEL,'metalico');
   L.push(slab([[-.42,.86],[-.34,.9],[-.14,.89],[-.12,.86],[-.3,.83]],.11,.03,'#26252b',{t:'cuero'}),tube([[.33,.96,-.24],[.3,.95,-.1],[.3,.95,.1],[.33,.96,.24]],.018,'#3a3f4d',{t:'metal'},8),cyl('#17161b',.048,.09,[.335,.96,-.26],{r:[90,0,0],t:'suave'}),cyl('#17161b',.048,.09,[.335,.96,.26],{r:[90,0,0],t:'suave'}),
     hoop(STEEL,.1,.014,[-.08,.3,.05],{t:'metalico'},'z',20),hoop('#26252b',.075,.006,[-.52,r,.05],{t:'metal'},'z',16),bv('#26252b',[.46,.008,.008],[-.3,.395,.05],{r:[0,0,-6]},.002),bv('#26252b',[.44,.008,.008],[-.3,.265,.05],{r:[0,0,5]},.002));
   for(const s of[-1,1])L.push(tube([[-.08,.3,s*.07],[-.08+s*.09,.3-s*.09,s*.08]],.014,'#3a3f4d',{t:'metal'},6),bv('#26252b',[.11,.035,.08],[-.08+s*.09,.3-s*.09,s*.13],{t:'suave'},.01));
   if(v!==1){L.push(tube(arc(.56,r,r+.05,r+.05,35,150,10),.022,c.c,{t:c.t},6),tube(arc(-.52,r,r+.05,r+.05,30,150,10),.022,c.c,{t:c.t},6),lathe([[0,0],[.1,0],[.13,.17],[.11,.17],[.085,.02],[0,.02]],'#c9a97a',{p:[.52,.76,0],t:'madera'},10))}
   L.push(stud('#fff2a8',.07,[.44,.8,0],{t:'neon'}),bv('#ff3b3b',[.03,.04,.06],[-.34,.76,0],{t:'neon'},.01));return L}],
 bus:['🚌','Bus',['escolar','de ciudad','de dos pisos'],(v,m)=>{const c=M(m,['#ffc93c','#3b82f6','#e5423f'][v],'suave'),tall=v===2?1.75:1.15,wr=.27,L=[];
   const arch=x=>arc(x,.27,wr+.05,wr+.05,180,0,8).map(p=>[p[0],p[1]]);
   L.push(slab([[-1.6,.24],...arch(-1.02),...arch(1.02),[1.56,.24],[1.62,.6],[1.6,tall],[1.5,tall+.1],[-1.52,tall+.1],[-1.6,tall]],1.1,.03,c.c,{t:c.t}),bv(shade(c.c,v===0?1:.6),[2.9,.07,1],[0,tall+.13,0],{t:c.t},.03),bv('#26252b',[3.24,.05,1.12],[0,.56,0],{t:'suave'},.01));
   for(const y of(v===2?[.86,1.45]:[.88]))for(const z of[-.557,.557]){for(let i=0;i<6;i++)L.push(bv('#26252b',[.4,.36,.012],[-1.28+i*.45,y,z],{},.004),bv('#9fdcff',[.34,.3,.016],[-1.28+i*.45,y,z*1.006],{t:'vidrio'},.004))}
   L.push(bv('#9fdcff',[.03,.46,.92],[1.615,.85,0],{t:'vidrio'},.008),bv('#9fdcff',[.03,.3,.86],[-1.605,.88,0],{t:'vidrio'},.008),bv('#26252b',[.015,.8,.34],[1.618,.66,.3],{},.004),bv('#f2f2f5',[.03,.12,.6],[1.62,tall-.02,0],{t:'neon'},.008),bv('#26252b',[.12,.14,1.16],[1.6,.3,0],{t:'suave'},.04),bv('#26252b',[.12,.14,1.16],[-1.6,.3,0],{t:'suave'},.04));
   for(const z of[-.38,.38])L.push(ball('#fff2a8',.14,[1.6,.45,z],{t:'neon'}),bv('#ff3b3b',[.05,.14,.1],[-1.62,.48,z],{t:'neon'},.02),bv('#26252b',[.05,.18,.1],[1.66,.9,z*1.65],{t:'plastico'},.02),tube([[1.58,.98,z*1.4],[1.66,.98,z*1.65]],.014,'#26252b',{t:'plastico'},5));
   for(const x of[-1.02,1.02])for(const z of[-.52,.52]){const s=Math.sign(z);L.push(merge([lathe([[wr*.6,-.1],[wr*.95,-.1],[wr,0],[wr*.95,.1],[wr*.6,.1],[wr*.6,-.1]],'#1d1d22',{r:[90,0,0],p:[x,.27,z],t:'suave'},22),cyl(STEEL,wr*1.24,.18,[x,.27,z],{r:[90,0,0],t:'metalico'}),stud('#4a4f5e',wr*.6,[x,.27,z+s*.09],{t:'metal'}),...[0,1,2,3,4,5].map(i=>stud('#26252b',.04,[x+Math.cos(i*PI/3)*wr*.42,.27+Math.sin(i*PI/3)*wr*.42,z+s*.095]))],{at:[x,.27,z],type:'cyl',wheel:x>0?'f':'b'}))}
   return L}],
 dron:['🚁','Dron',['de cámara','de carreras','de reparto'],(v,m)=>{const c=M(m,['#f2f2f5','#2b2a33','#ffc93c'][v],['plastico','metalico','plastico'][v]),a=['#3b82f6','#57ff9a','#e5423f'][v],L=[bv(c.c,[.56,.17,.4],[0,.42,0],{t:c.t},.075),bv(shade(c.c,.75),[.3,.08,.26],[-.02,.52,0],{t:c.t},.035),stud(a,.09,[.24,.46,0],{t:'neon'})];
   for(const[x,z]of[[.52,.46],[.52,-.46],[-.52,.46],[-.52,-.46]]){L.push(tube([[x*.3,.43,z*.3],[x,.46,z]],[.045,.03],c.c,{t:c.t},8),cyl('#3a3f4d',.11,.11,[x,.49,z],{t:'metal'}),hoop(a,.245,.012,[x,.56,z],{t:'neon'},'y',26));
     const P=[stud('#26252b',.055,[x,.575,z]),slab([[-.22,-.012],[-.14,-.032],[0,-.012],[.14,.018],[.22,.012],[.14,.032],[0,.012],[-.14,-.018]],.008,.002,'#c9d2e0',{r:[90,0,0],p:[x,.565,z],t:'plastico'})];L.push(merge(P,{at:[x,.565,z],wheel:'p'}))}
   for(const z of[-.17,.17])L.push(tube([[-.2,.06,z*1.35],[.2,.06,z*1.35]],.022,'#3a3f4d',{t:'metal'},6),tube([[-.14,.36,z],[-.16,.06,z*1.35]],.018,'#3a3f4d',{t:'metal'},6),tube([[.14,.36,z],[.16,.06,z*1.35]],.018,'#3a3f4d',{t:'metal'},6));
   if(v===2)L.push(bv('#b07a3e',[.26,.2,.26],[0,.22,0],{t:'madera'},.02),bv('#f4ead5',[.27,.21,.06],[0,.22,0],{t:'suave'},.006));else L.push(stud('#3a3f4d',.17,[.2,.3,0],{t:'metal'}),stud('#57e6ff',.08,[.285,.3,0],{t:'brillante'}));
   L.forEach(p=>p.fly=true);return L}]};
const ALIAS={espada:'espada espadas sable katana',hacha:'hacha hachas',martillo:'martillo mazo',pico:'pico picos',escudo:'escudo escudos',pistola:'pistola arma blaster',cofre:'cofre cofres tesoro baul',puerta:'puerta puertas porton',mesa:'mesa mesas escritorio',silla:'silla sillas trono',cama:'cama camas',lampara:'lampara farola farol poste luz',arbol:'arbol arboles planta',pino:'pino pinos navidad',roca:'roca rocas piedras mineral',cristal:'cristal cristales gema gemas diamante',hongo:'hongo hongos seta champinon',casa:'casa casas cabana',torre:'torre torres castillo',cerca:'cerca cercas valla reja',pozo:'pozo pozos',fogata:'fogata hoguera fuego campamento',barril:'barril barriles tonel',caja:'caja cajas regalo',carro:'carro carros auto coche camioneta',cohete:'cohete nave cohetes',moneda:'moneda monedas',moto:'moto motos motocicleta',bicicleta:'bicicleta bicicletas bici bicis',bus:'bus buses autobus autobuses camion',dron:'dron drones helicoptero',corona:'corona coronas',pocion:'pocion pociones frasco',llave:'llave llaves',bomba:'bomba bombas dinamita',antorcha:'antorcha antorchas',muro:'muro pared paredes muros',pelota:'pelota balon bola'};
const NUM={un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6};

/* ---------- entender el pedido ---------- */
function parse(text){const t=norm(text),words=t.split(/[^a-z0-9]+/).filter(Boolean),items=[];let n=1,cur=null,carry={};
  for(const w of words){const num=NUM[w]||(/^\d+$/.test(w)?Math.min(8,+w):0);if(num){n=num;continue}
    const key=Object.keys(ALIAS).find(k=>ALIAS[k].split(' ').includes(w)&&!(cur&&w==='navidad'));
    if(key){cur=Object.assign({key,n,scale:1,broken:false},carry);items.push(cur);n=1;carry={};continue}
    const tgt=cur&&w!=='y'?cur:carry,color=COL[w]||COL[w.replace(/a$/,'o')]||COL[w.replace(/s$/,'')];
    if(w==='y'||w==='con'){if(w==='y')cur=null;continue}
    if(color)tgt.color=color;const mat=MATW[w];if(mat)tgt.tex=mat;
    if(/^(grande|gigante|enorme)s?$/.test(w))tgt.scale=w.startsWith('g')&&w!=='grande'?2.2:1.6;if(/^(pequen|chiqui|chic|mini)/.test(w))tgt.scale=.55;
    if(/^(rot[oa]|agrietad|viej|dañad|danad|destruid|abandonad)/.test(w))tgt.broken=true;if(/^(magic|legendari)/.test(w))tgt.style=1}
  return items}

/* junta los detalles del mismo material: menos piezas = menos lag y más fácil de pintar en Roblox. Las ruedas quedan sueltas */
function compact(parts){const G=new Map();parts.forEach((p,i)=>{const k=p.wheel?'w'+i:[p.faces[0].t||'',p.hinge||'',p.keep?1:0].join('|');if(!G.has(k))G.set(k,[]);G.get(k).push(p)});
  return[...G.values()].map(L=>L.length<2?L[0]:Object.assign(merge(L,{hinge:L[0].hinge,keep:L[0].keep}),{fly:L[0].fly}))}
/* arma las piezas de un pedido para la opción v */
function assemble(it,v,seed){let s=seed*7919+v*131+1;R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<4;i++)R();
  const r=RECIPES[it.key],m={color:it.color,tex:it.tex};let parts=r[3](v,m);
  if(it.broken){const big=parts.map((p,i)=>[boxOf([p]).s.reduce((a,b)=>a*b,1),i]).sort((a,b)=>b[0]-a[0]).slice(0,3);
    for(const[,i]of big){const p=parts[i],b=boxOf([p]),n=[0,0,1],c=[b.c[0]-p.pos[0],b.c[1]-p.pos[1],b.mx[2]-p.pos[2]],w=Math.max(b.s[0],b.s[1]);
      const res=GRCrack.crack(p.verts,p.faces,{c,n,a:[1,0,0],b:[0,1,0]},{mode:'mark',closed:false,smooth:false,twigs:true,pts:[[-.04,.55],[.035,.22],[-.035,0],[.03,-.22],[-.02,-.55]].map(q=>[q[0]*w-(b.s[0]>1.2&&p.type!=='cyl'?.44:.14)*b.s[0]+(R()-.5)*.03*w,q[1]*w]),depth:.3,width:Math.min(.07,w*.06),inner:c=>c.map(x=>x*.4)});
      if(res.rest){p.verts=res.rest.verts;p.faces=res.rest.faces}}}
  parts=compact(parts);
  if(it.scale!==1)for(const p of parts){p.pos=p.pos.map(x=>x*it.scale);p.verts=p.verts.map(q=>q.map(x=>x*it.scale));if(p.hinge)p.hinge=p.hinge.map(x=>x*it.scale)}
  return parts}
const title=(it,v)=>RECIPES[it.key][1]+' '+RECIPES[it.key][2][v];

/* ---------- miniaturas ---------- */
let tr=null;
function thumb(sets){const W=240,H=180;if(!tr){tr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(W,H);tr.outputColorSpace=rend.outputColorSpace;tr.toneMapping=rend.toneMapping}
  const scene=new THREE.Scene();sc.children.filter(c=>c.isLight).forEach(l=>scene.add(l.clone()));scene.environment=sc.environment;
  for(const p of sets){const m=new THREE.Mesh(new THREE.BufferGeometry(),mat);setGeo(m,triData({verts:p.verts,faces:p.faces,round:0,type:p.type}));m.position.set(...p.pos);scene.add(m)}
  const b=boxOf(sets),rad=Math.hypot(...b.s)/2,camT=cam.clone();camT.aspect=W/H;camT.updateProjectionMatrix();const d=rad/Math.sin(camT.fov*PI/360)*.92,c=V3(b.c);
  camT.position.set(c.x+d*.5,c.y+d*.32,c.z+d*.8);camT.lookAt(c);tr.render(scene,camT);const out=document.createElement('canvas');out.width=W;out.height=H;out.getContext('2d').drawImage(tr.domElement,0,0,W,H);
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});return out}
/* pone las piezas en la escena: agrupadas, sobre el piso y al lado de lo que ya hay */
function insert(parts,name,count){const b=boxOf(parts),old=objs.filter(o=>!o.hidden),O=old.length?boxOf(old):null;let x=O?O.mx[0]+.5-b.mn[0]:-b.c[0]-(count-1)*(b.s[0]+.3)/2;
  const all=[];for(let k=0;k<count;k++){const g=uid++;let nm=name,i=2;while(Object.values(groups).includes(nm))nm=name+' '+i++;groups[g]=nm;
    for(const p of parts){const d={type:p.type,verts:p.verts,faces:p.faces,pos:[p.pos[0]+x,p.pos[1]-b.mn[1],p.pos[2]-b.c[2]],g};
      if(p.rig)d.rig=p.rig;
      if(parts.some(q=>q.wheel))d.veh={w:p.wheel||'',fly:parts.some(q=>q.fly)};
      if(p.hinge)d.pv=[p.hinge[0]+x-d.pos[0],p.hinge[1]-b.mn[1]-d.pos[1],p.hinge[2]-b.c[2]-d.pos[2]];all.push(addObj(d))}x+=b.s[0]+.3}
  if(faceTool())setTool('move');solo=null;marks=new Set(all.filter(o=>o.g===all[all.length-1].g).map(o=>o.id));sel=objs.indexOf(all[all.length-1]);selFace=-1;
  const A=boxOf(all);orb.t.fromArray(A.c);orb.r=Math.max(3,Math.hypot(...A.s)*1.35);refresh();commit();return all}

/* ---------- ventana del chat ---------- */
let box_=null,log,input,seed=1,last=[];
function say(html,me){const d=document.createElement('div');d.className='msg'+(me?' me':'');d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
const esc=t=>t.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
function hello(){log.innerHTML='';say('¡Hola! Dime qué quieres y te doy <b>3 opciones</b>. Puedes añadir color, material, tamaño o «roto».');
  say('<div class="chips">'+Object.entries(RECIPES).map(([k,r])=>'<button data-ask="'+k+'">'+r[0]+' '+r[1]+'</button>').join('')+'</div>')}
function options(it){const d=say('<b>'+(it.n>1?it.n+' × ':'')+RECIPES[it.key][1]+'</b> · toca la que te guste<div class="opts"></div><button data-more>🔁 Otras 3</button>'),wrap=d.querySelector('.opts');let mine=seed;
  const fill=()=>{wrap.innerHTML='';for(let v=0;v<3;v++){const parts=assemble(it,v,mine),b=document.createElement('button');b.className='opt';b.dataset.v=v;b.appendChild(thumb(parts));const s=document.createElement('span');s.textContent=title(it,v);b.appendChild(s);
      b.onclick=()=>{insert(parts.map(p=>Object.assign({},p)),title(it,v),it.n);say('Listo, ya está en tu escena como el grupo 📁 <b>'+title(it,v)+'</b>.'+(parts.some(p=>p.hinge)?' Ya le puse el 📍 punto de giro en la bisagra.':''));if(innerWidth<=820)close()};wrap.appendChild(b)}log.scrollTop=log.scrollHeight};
  d.querySelector('[data-more]').onclick=()=>{mine=++seed*31+7;fill()};fill()}
function ask(text){text=text.trim();if(!text)return;say(esc(text),true);const items=parse(text);
  if(!items.length)return say('Todavía no sé hacer eso. Toca uno de la lista o escribe, por ejemplo, «escudo rojo».');
  seed++;disenar(items.slice(0,4))}
/* el monito de encima del chat dibuja el plano antes de entregar las opciones */
let dis=null;
function disenar(items){if(!dis)return items.forEach(options);
  let pl=[];try{pl=GRDis.plano(assemble(items[0],0,seed))}catch(_){}
  dis.trabajar({plano:pl}).then(()=>items.forEach(options))}
function close(){box_.classList.remove('show')}
function build(){const st=document.createElement('style');st.textContent=
'#chat3{position:fixed;z-index:55;right:0;top:0;bottom:0;width:340px;background:#24212bfa;border-left:1px solid #3a3546;display:none;flex-direction:column;font:13px Inter,system-ui,sans-serif;color:#ece9f4}#chat3.show{display:flex}'+
'#chat3 header{display:flex;gap:6px;align-items:center;padding:10px;border-bottom:1px solid #3a3546}#chat3 header b{flex:1;font-size:15px}#chat3 .log{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}#chat3 .msg{background:#2f2b38;border-radius:12px;padding:9px;line-height:1.5;flex:none}#chat3 .me{background:#b9a6f2;color:#111;align-self:flex-end}#chat3 small{color:#a49fb4}'+
'#chat3 button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#35303f;border:1px solid #0b0a0e;border-radius:8px;padding:6px 8px;cursor:pointer;margin:0;width:auto;height:auto}#chat3 .chips{display:flex;flex-wrap:wrap;gap:5px}#chat3 .opts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin:8px 0}#chat3 .opt{padding:4px;display:flex;flex-direction:column;gap:3px;font-size:10px;line-height:1.25}#chat3 .opt:hover{outline:2px solid #ffe14d}#chat3 .opt canvas{width:100%;height:auto;background:#1b1922;border-radius:6px}'+
'#chat3 form{display:flex;gap:6px;padding:10px;border-top:1px solid #3a3546;margin:0}#chat3 input{flex:1;min-width:0;background:#1b1922;border:1px solid #3a3546;border-radius:8px;color:#fff;padding:9px;font:13px Inter,system-ui,sans-serif}#chat3 [type=submit]{background:#8fdcc2;color:#111}'+
'@media(max-width:820px){#chat3{width:100%;top:22%;border-left:0;border-top:1px solid #3a3546}}';
  document.head.appendChild(st);box_=document.createElement('div');box_.id='chat3';
  box_.innerHTML='<header><b>💬 Crear con el chat</b><button data-new>↺ Reiniciar</button><button data-x>✕</button></header><div class="log"></div><form><input placeholder="¿Qué quieres crear?" maxlength="80" autocomplete="off"><button type="submit">Enviar</button></form>';
  document.body.appendChild(box_);log=box_.querySelector('.log');input=box_.querySelector('input');
  box_.querySelector('[data-x]').onclick=close;box_.querySelector('[data-new]').onclick=()=>{seed=1;hello()};
  box_.querySelector('form').onsubmit=e=>{e.preventDefault();ask(input.value);input.value=''};
  log.addEventListener('click',e=>{const k=e.target.dataset.ask;if(k){say(RECIPES[k][1],true);seed++;disenar([{key:k,n:1,scale:1}])}});
  addEventListener('keydown',e=>{if(!box_.classList.contains('show')||!box_.contains(e.target))return;e.stopImmediatePropagation();if(e.key==='Escape')close()},true);
  if(window.GRDis)dis=GRDis.montar(box_.querySelector('form'),'plano');
  hello()}
function open(){if(!box_)build();if(window.GRCrack&&GRCrack.isOn()){GRCrack.off();refresh()}box_.classList.add('show');if(innerWidth>820)input.focus()}
const b=document.createElement('button');b.id='tChat';b.textContent='💬 Crear';b.style.cssText='background:#8fdcc2;color:#111';b.onclick=()=>box_&&box_.classList.contains('show')?close():open();document.getElementById('tbar').prepend(b);
window.GRChat={open,parse,assemble,insert,thumb,keys:Object.keys(RECIPES),ask:t=>{open();ask(t)}};
})();
