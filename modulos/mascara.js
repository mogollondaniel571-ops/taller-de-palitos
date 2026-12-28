/* Game Resources Creator: Extruir con máscara. Se pone una forma sobre el modelo, se deforma y se hunde o se saca. */
(function(){
'use strict';
const ring=(n,r,a0=-Math.PI/2)=>Array.from({length:n},(_,i)=>{const a=a0+i/n*Math.PI*2,k=Array.isArray(r)?r[i%r.length]:r;return[Math.cos(a)*k,-Math.sin(a)*k]});
const SHAPES=[
 ['circle','⚪','Círculo',ring(8,1),true],
 ['square','⬛','Cuadrado',[[-.85,.85],[-.85,-.85],[.85,-.85],[.85,.85]]],
 ['star','⭐','Estrella',ring(10,[1.15,.5])],
 ['tri','🔺','Triángulo',ring(3,1.1)],
 ['heart','❤','Corazón',[[0,.45],[.5,.9],[1,.55],[.9,-.05],[0,-.95],[-.9,-.05],[-1,.55],[-.5,.9]],true],
 ['hexa','⬢','Hexágono',ring(6,1,0)],
 ['line','➖','Línea',[[-1.4,.22],[-1.4,-.22],[1.4,-.22],[1.4,.22]]]];
/* curva que pasa por todos los puntos */
function outline(pts,smooth,n=6){const o=[],L=pts.length;for(let i=0;i<L;i++){const p=[0,1,2,3].map(k=>pts[(i+k-1+L)%L]);for(let s=0;s<n;s++){const t=s/n;
  o.push([0,1].map(j=>smooth?.5*(2*p[1][j]+(p[2][j]-p[0][j])*t+(2*p[0][j]-5*p[1][j]+4*p[2][j]-p[3][j])*t*t+(3*p[1][j]-p[0][j]-3*p[2][j]+p[3][j])*t*t*t):p[1][j]+(p[2][j]-p[1][j])*t))}}return o}
/* distancia al borde: negativa por dentro */
function sdf(P,u,v){let d=1e9,inside=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i],ex=b[0]-a[0],ey=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*ex+(v-a[1])*ey)/(ex*ex+ey*ey||1)));
  d=Math.min(d,Math.hypot(u-a[0]-ex*t,v-a[1]-ey*t));if((a[1]>v)!==(b[1]>v)&&u<a[0]+(v-a[1])/ey*ex)inside=!inside}return inside?-d:d}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const key=(a,b)=>a<b?a+'_'+b:b+'_'+a;

/* la cuenta: M = {c, n, a, b (ejes sobre la superficie), poly (en unidades del modelo), depth, soft} */
function cut(verts,faces,M){
  const V=verts.map(v=>v.slice()),P=M.poly;
  const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
  const size=Math.max(mxx-mnx,mxy-mny),L=Math.max(.02,size/16),reach=Math.max(.2,size*.6);
  const uvw=p=>{const q=sub(p,M.c);return[dot(q,M.a),dot(q,M.b),dot(q,M.n)]};
  /* 1) partir en triángulos chicos solo la zona de la forma (cada orilla se decide igual en sus dos caras) */
  /* se mira la cara entera, no solo sus orillas: la forma puede caer en medio de una cara grande */
  const near=ids=>{const q=ids.map(i=>uvw(V[i])),lo=k=>Math.min(...q.map(p=>p[k])),hi=k=>Math.max(...q.map(p=>p[k]));
    return hi(0)>mnx-L&&lo(0)<mxx+L&&hi(1)>mny-L&&lo(1)<mxy+L&&hi(2)>-reach&&lo(2)<reach};
  let F=faces.map(f=>({v:f.v.slice(),f}));
  const tris=[];for(const x of F){if(!near(x.v)){tris.push(x);continue}for(let k=1;k<x.v.length-1;k++)tris.push({v:[x.v[0],x.v[k],x.v[k+1]],f:x.f})}
  F=tris;
  for(let round=0;round<16&&F.length<12000;round++){const mid=new Map();
    for(const x of F)if(near(x.v)){const E=x.v.map((a,i)=>Math.hypot(...sub(V[a],V[x.v[(i+1)%x.v.length]]))),big=Math.max(...E)*.7;
      E.forEach((l,i)=>{const a=x.v[i],b=x.v[(i+1)%x.v.length],k=key(a,b);if(!mid.has(k)&&l>L&&l>=big)mid.set(k,V.push([0,1,2].map(j=>(V[a][j]+V[b][j])/2))-1)})}
    if(!mid.size)break;const next=[];
    for(const x of F){const m=x.v.map((a,i)=>mid.get(key(a,x.v[(i+1)%x.v.length])));
      if(m.every(q=>q===undefined)){next.push(x);continue}
      if(x.v.length>3){const poly=[];x.v.forEach((a,i)=>{poly.push(a);if(m[i]!==undefined)poly.push(m[i])});const s=poly.indexOf(m.find(q=>q!==undefined)),r=poly.slice(s).concat(poly.slice(0,s));for(let k=1;k<r.length-1;k++)next.push({v:[r[0],r[k],r[k+1]],f:x.f});continue}
      const n=m.filter(q=>q!==undefined).length,add=v=>next.push({v,f:x.f});
      let r=0;if(n===1)r=m.findIndex(q=>q!==undefined);else if(n===2)r=(m.findIndex(q=>q===undefined)+1)%3;
      const [a,b,c]=[0,1,2].map(i=>x.v[(i+r)%3]),[ab,bc,ca]=[0,1,2].map(i=>m[(i+r)%3]);
      if(n===3){add([a,ab,ca]);add([ab,b,bc]);add([ca,bc,c]);add([ab,bc,ca])}
      else if(n===1){add([a,ab,c]);add([ab,b,c])}
      else{add([ab,b,bc]);if(Math.hypot(...sub(V[a],V[bc]))<Math.hypot(...sub(V[ab],V[c]))){add([a,ab,bc]);add([a,bc,c])}else{add([a,ab,c]);add([ab,bc,c])}}}
    F=next}
  /* 2) cortar por el borde de la forma */
  const normal=v=>unit(cross(sub(V[v[1]],V[v[0]]),sub(V[v[2]],V[v[0]])));
  const D=new Map(),dist=i=>{let d=D.get(i);if(d===undefined){const q=uvw(V[i]);d=sdf(P,q[0],q[1]);if(Math.abs(d)<L*.01)d=0;D.set(i,d)}return d};
  for(const x of F)if(x.v.length===3){const n=normal(x.v),w=(uvw(V[x.v[0]])[2]+uvw(V[x.v[1]])[2]+uvw(V[x.v[2]])[2])/3;x.ok=dot(n,M.n)>.25&&Math.abs(w)<reach;x.n=n}
  const cuts=new Map(),cutAt=(a,b)=>{const k=key(a,b);let i=cuts.get(k);if(i===undefined){let lo=a,hi=b;if(lo>hi)[lo,hi]=[hi,lo];let t0=0,t1=1;const s0=dist(lo)<0;
      for(let it=0;it<12;it++){const t=(t0+t1)/2,p=[0,1,2].map(j=>V[lo][j]+(V[hi][j]-V[lo][j])*t),q=uvw(p);(sdf(P,q[0],q[1])<0)===s0?t0=t:t1=t}
      const t=(t0+t1)/2;i=V.push([0,1,2].map(j=>V[lo][j]+(V[hi][j]-V[lo][j])*t))-1;D.set(i,0);cuts.set(k,i)}return i};
  const parts=[],add=(v,f,n,inside)=>{for(let k=1;k<v.length-1;k++)parts.push({v:[v[0],v[k],v[k+1]],f,n,inside})};
  for(const x of F)if(x.ok){const s=x.v.map(i=>Math.sign(dist(i))),IN=[],OUT=[];
    x.v.forEach((a,i)=>{const j=(i+1)%3,b=x.v[j];if(s[i]<=0)IN.push(a);if(s[i]>=0)OUT.push(a);if(s[i]*s[j]<0){const c=cutAt(a,b);IN.push(c);OUT.push(c)}});
    if(!s.includes(1)){const q=uvw([0,1,2].map(j=>(V[x.v[0]][j]+V[x.v[1]][j]+V[x.v[2]][j])/3));add(x.v,x.f,x.n,s.includes(-1)||sdf(P,q[0],q[1])<0)}
    else if(!s.includes(-1))add(x.v,x.f,x.n,false);
    else{add(IN,x.f,x.n,true);add(OUT,x.f,x.n,false)}}
  /* las caras que no se cortan reciben los puntos nuevos para que no queden grietas */
  for(const x of F)if(!x.ok){const poly=[];let first=-1;x.v.forEach((a,i)=>{poly.push(a);const c=cuts.get(key(a,x.v[(i+1)%x.v.length]));if(c!==undefined){if(first<0)first=poly.length;poly.push(c)}});
    parts.push({v:first<0?poly:poly.slice(first).concat(poly.slice(0,first)),f:x.f,inside:false})}
  const IN=parts.filter(p=>p.inside);if(!IN.length)return null;
  /* 3) hundir o sacar */
  const VN=new Set();for(const p of IN)for(const i of p.v)VN.add(i);
  const dirs=new Set();for(const p of IN)p.v.forEach((a,i)=>dirs.add(a+'>'+p.v[(i+1)%p.v.length]));
  const rim=[];for(const p of IN)p.v.forEach((a,i)=>{const b=p.v[(i+1)%p.v.length];if(!dirs.has(b+'>'+a))rim.push([a,b,p])});
  const out=new Set();for(const p of parts)if(!p.inside)p.v.forEach(i=>out.add(i));
  let deep=0;for(const i of VN)deep=Math.max(deep,-dist(i));
  const moved=new Map();
  /* todo se empuja en la misma dirección: así las paredes salen derechas y la malla nunca se dobla */
  for(const i of VN){let h=M.depth,edge=out.has(i);
    if(M.soft>0){const t=Math.max(0,Math.min(1,-dist(i)/(deep*M.soft||1)));h=M.depth*Math.sin(t*Math.PI/2);if(edge&&t<=0)continue}
    const p=V[i].map((v,k)=>v+M.n[k]*h);
    if(edge&&M.soft===0)moved.set(i,V.push(p)-1);else V[i]=p}
  const face=(v,f)=>{const o={v,c:f.c.slice()};if(f.t){o.t=f.t;o.c0=f.c0}return o};
  const R=parts.map(p=>face(p.inside?p.v.map(i=>moved.has(i)?moved.get(i):i):p.v,p.f));
  if(M.soft===0&&M.depth)for(const[a,b,p]of rim)if(moved.has(a)||moved.has(b))R.push(face([...new Set([a,b,moved.has(b)?moved.get(b):b,moved.has(a)?moved.get(a):a])],p.f));
  /* quitar puntos sin usar */
  const map=new Map(),NV=[];for(const f of R)f.v=f.v.map(i=>{let j=map.get(i);if(j===undefined){j=NV.push(V[i].map(v=>+v.toFixed(5)))-1;map.set(i,j)}return j});
  return{verts:NV,faces:R}}

/* ---------- pantalla ---------- */
let A,bar,panel,svg,S=null,active=false,shape='circle',mine=null,drawing=false,stroke=[],raf=0,dirty=false,drag=null,last='';
const $=id=>document.getElementById(id);
const V3=a=>new THREE.Vector3(...a),ray=new THREE.Raycaster();
function setRay(x,y){const r=$('gl').getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1),A.cam)}
function screen(p){const q=V3(p).add(V3(S.o.pos)).project(A.cam),r=$('gl').getBoundingClientRect();return[(q.x+1)/2*r.width+r.left,(1-q.y)/2*r.height+r.top]}
/* el modelo sin la máscara, para saber dónde está su superficie */
function baseMesh(o){const d=A.triData(o),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(d.P,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.position.set(...o.pos);m.updateMatrixWorld();return m}
function hitBase(x,y){setRay(x,y);const h=ray.intersectObject(S?S.base:null,false)[0];if(!h)return null;const n=h.face.normal.toArray(),p=h.point.clone().sub(V3(S.o.pos)).toArray();if(dot(n,ray.ray.direction.toArray())>0)n.forEach((v,i)=>n[i]=-v);return{p,n}}
function frame(n){const up=Math.abs(n[1])>.9?[0,0,-1]:[0,1,0],a=unit(cross(up,n)),b=cross(n,a);return{a,b}}
function start(o,p,n){end();const base=baseMesh(o);S={o,base,c:p,n,...frame(n),...form(),res:null};ui();update();loop()}
/* la forma elegida; la dibujada a mano se recuerda */
function form(){const s=SHAPES.find(s=>s[0]===shape)||(mine?[0,0,0,mine,true]:SHAPES[0]);return{pts:s[3].map(q=>q.slice()),smooth:!!s[4]}}
function end(){if(!S)return;const o=S.o;S=null;cancelAnimationFrame(raf);svg.innerHTML='';last='';if(A.objs().includes(o))A.rebuild(o);ui()}
/* puntos de la forma ya con tamaño y giro, en unidades del modelo */
const local=p=>{const r=+$('mkSize').value/100,g=+$('mkRot').value*Math.PI/180,c=Math.cos(g),s=Math.sin(g);return[(p[0]*c-p[1]*s)*r,(p[0]*s+p[1]*c)*r]};
const unlocal=p=>{const r=+$('mkSize').value/100,g=-$('mkRot').value*Math.PI/180,c=Math.cos(g),s=Math.sin(g);return[(p[0]*c-p[1]*s)/r,(p[0]*s+p[1]*c)/r]};
const params=()=>({c:S.c,n:S.n,a:S.a,b:S.b,poly:outline(S.pts.map(local),S.smooth),depth:+$('mkDepth').value/200,soft:+$('mkSoft').value/100});
function update(){dirty=true}
function preview(){dirty=false;if(!S)return;const o=S.o;
  const src=o.round>0?A.bake(o):o;S.res=cut(src.verts,src.faces,params());
  const tmp=Object.assign({},o,S.res||{verts:src.verts,faces:src.faces},{round:0});A.setGeo(o.mesh,A.triData(tmp));o.lines.geometry.dispose();o.lines.geometry=new THREE.EdgesGeometry(o.mesh.geometry,40);last=''}
/* contorno y puntos dibujados encima */
function project(u,v,d){const p=[0,1,2].map(k=>S.c[k]+S.a[k]*u+S.b[k]*v);ray.set(V3(p).add(V3(S.o.pos)).addScaledVector(V3(S.n),.6),V3(S.n).negate());const h=ray.intersectObject(S.base,false)[0];
  const q=h?h.point.clone().sub(V3(S.o.pos)).toArray():p;return screen(q.map((x,k)=>x+S.n[k]*Math.max(0,d)))}
function draw(){if(!S)return;const k=A.cam.position.toArray().join()+A.cam.quaternion.toArray().join()+innerWidth+innerHeight;if(k===last&&!drag)return;last=k;
  const d=+$('mkDepth').value/200,P=S.pts.map(local),line=outline(P,S.smooth,5).map(p=>project(...p,d).join()).join(' ');
  const H=P.map(p=>project(...p,d)),mids=outline(P,S.smooth,2).filter((_,i)=>i%2).map(p=>project(...p,d)),c=project(0,0,d);
  svg.innerHTML='<polygon points="'+line+'"/>'+mids.map((p,i)=>'<circle class="mid" data-m="'+i+'" cx="'+p[0]+'" cy="'+p[1]+'" r="5"/>').join('')+H.map((p,i)=>'<circle class="pt" data-p="'+i+'" cx="'+p[0]+'" cy="'+p[1]+'" r="8"/>').join('')+'<circle class="ct" data-c="1" cx="'+c[0]+'" cy="'+c[1]+'" r="11"/>'}
function loop(){cancelAnimationFrame(raf);const f=()=>{if(!S)return;if(dirty)preview();draw();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
/* punto del mouse sobre el plano de la forma */
function onPlane(x,y){setRay(x,y);const o=V3(S.c).add(V3(S.o.pos)),n=V3(S.n),den=ray.ray.direction.dot(n);if(Math.abs(den)<.08)return null;const t=o.clone().sub(ray.ray.origin).dot(n)/den,q=ray.ray.origin.clone().addScaledVector(ray.ray.direction,t).sub(o).toArray();return[dot(q,S.a),dot(q,S.b)]}
function ui(){const o=A.objs()[A.sel()],ext=A.tool()==='ext';bar.hidden=!ext;panel.hidden=!ext||!active;
  bar.querySelector('#mkFaces').classList.toggle('on',!active);bar.querySelector('#mkMask').classList.toggle('on',active);
  panel.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',b.dataset.s===shape));
  $('mkOk').disabled=$('mkNo').disabled=!S;
  if(ext&&active)$('hint').textContent=drawing?'Dibuja tu forma sobre el modelo, sin soltar':!S?'Toca el modelo donde quieras la máscara':'Arrastra los puntos para deformar · el punto grande la mueve · luego ✓ Aplicar'}
function sync(){if(!A)return;const o=A.objs()[A.sel()];if(S&&(A.tool()!=='ext'||!active||S.o!==o||!A.objs().includes(S.o)))end();else if(S){S.base=baseMesh(S.o);update()}
  if(A.tool()!=='ext')drawing=false;ui()}
function apply(){if(!S)return;preview();const o=S.o,res=S.res;if(!res){$('hint').textContent='La forma no toca el modelo';return}
  if(!+$('mkDepth').value){$('hint').textContent='Mueve la barra «Hundir ↔ Sacar» antes de aplicar';return}
  S=null;cancelAnimationFrame(raf);svg.innerHTML='';last='';o.verts=res.verts;o.faces=res.faces;o.round=0;A.rebuild(o);A.refresh();A.commit();$('hint').textContent='Listo. Toca otra parte para hacer otra máscara'}
function label(){const d=+$('mkDepth').value;$('mkD').textContent=d>0?'Sacar '+d+'%':d<0?'Hundir '+-d+'%':'Plano';$('mkS').textContent=+$('mkSoft').value?'Suave '+$('mkSoft').value+'%':'Recto'}
function init(api){A=api;
  const st=document.createElement('style');st.textContent='#mkBar,#mkPanel{position:fixed;z-index:5;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:8px;display:flex;gap:6px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}#mkBar{top:104px;left:calc((100% - 240px)/2);transform:translateX(-50%)}#mkPanel{left:78px;top:64px;width:236px;max-height:calc(100% - 130px);overflow:auto;flex-direction:column}#mkBar[hidden],#mkPanel[hidden]{display:none}'+
  '#mkBar button,#mkPanel button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:6px 9px;cursor:pointer;margin:0;width:auto;height:auto}#mkBar button.on,#mkPanel button.on{background:#b9a6f2;color:#111}#mkPanel button:disabled{opacity:.4}#mkPanel #mkOk{background:#8fdcc2;color:#111}'+
  '#mkPanel .row{display:grid;grid-template-columns:1fr 1fr;gap:6px}#mkPanel label{display:grid;grid-template-columns:1fr auto;gap:2px 6px;align-items:center}#mkPanel label input{grid-column:1/-1;width:100%;margin:0}@media(max-width:820px){#mkPanel{left:50%;transform:translateX(-50%);top:auto;bottom:52px;width:min(94%,420px);max-height:38%}#mkPanel .row{grid-template-columns:1fr 1fr 1fr}#mkBar{left:50%}}'+
  '#mkSvg{position:fixed;inset:0;width:100%;height:100%;z-index:3;pointer-events:none}#mkSvg polygon{fill:#ffe14d22;stroke:#ffe14d;stroke-width:2}#mkSvg circle{pointer-events:auto;cursor:grab;stroke:#111;stroke-width:1.5;touch-action:none}#mkSvg .pt{fill:#ffe14d}#mkSvg .mid{fill:#fff;opacity:.75}#mkSvg .ct{fill:#8fdcc2;cursor:move}';
  document.head.appendChild(st);
  bar=document.createElement('div');bar.id='mkBar';bar.innerHTML='<button id="mkFaces" title="Extruir una cara entera">⬆ Caras</button><button id="mkMask" title="Extruir con una forma">🎭 Máscara</button>';
  panel=document.createElement('div');panel.id='mkPanel';panel.innerHTML='<div class="row">'+SHAPES.map(s=>'<button data-s="'+s[0]+'">'+s[1]+' '+s[2]+'</button>').join('')+'<button data-s="free">✏ Dibujar</button></div>'+
   '<label>Hundir ↔ Sacar<span id="mkD"></span><input type="range" id="mkDepth" min="-100" max="100" step="2" value="30"></label>'+
   '<label>Borde<span id="mkS"></span><input type="range" id="mkSoft" min="0" max="100" step="5" value="0"></label>'+
   '<label>Tamaño<input type="range" id="mkSize" min="5" max="90" value="25"></label>'+
   '<label>Giro<input type="range" id="mkRot" min="-180" max="180" step="5" value="0"></label>'+
   '<div class="row"><button id="mkOk">✓ Aplicar</button><button id="mkNo">✕ Cancelar</button></div>';
  svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='mkSvg';document.body.append(bar,panel,svg);bar.hidden=panel.hidden=true;
  bar.querySelector('#mkFaces').onclick=()=>{active=false;drawing=false;end();A.refresh()};
  bar.querySelector('#mkMask').onclick=()=>{active=true;A.refresh()};
  panel.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{shape=b.dataset.s;drawing=shape==='free';if(S&&!drawing){const s=SHAPES.find(s=>s[0]===shape);S.pts=s[3].map(q=>q.slice());S.smooth=!!s[4];update();last=''}ui()});
  for(const id of['mkDepth','mkSoft','mkSize','mkRot'])$(id).oninput=()=>{label();if(S){update();last=''}};
  $('mkOk').onclick=apply;$('mkNo').onclick=()=>{end();A.refresh()};
  addEventListener('keydown',e=>{if(!S)return;if(e.key==='Escape'){end();A.refresh()}else if(e.key==='Enter')apply()});
  svg.addEventListener('pointerdown',e=>{const t=e.target.dataset;if(!S)return;e.preventDefault();
    if(t.m!==undefined){const i=+t.m+1,m=outline(S.pts,S.smooth,2)[t.m*2+1];S.pts.splice(i,0,m);drag={p:i}}else if(t.p!==undefined)drag={p:+t.p};else if(t.c)drag={c:1};last=''});
  addEventListener('pointermove',e=>{if(!drag||!S)return;if(drag.c){const h=hitBase(e.clientX,e.clientY);if(h){S.c=h.p;S.n=h.n;Object.assign(S,frame(h.n))}}else{const q=onPlane(e.clientX,e.clientY);if(q)S.pts[drag.p]=unlocal(q)}update();last=''});
  addEventListener('pointerup',()=>{drag=null;last=''});
  label();ui()}
/* toques sobre el lienzo */
function tap(h){if(!h){return}const o=h.o;if(A.objs()[A.sel()]!==o){A.select(h.i)}
  const keep=S&&S.o===o?S:null;if(!keep){S={o,base:baseMesh(o)}}
  const q=hitBase(h.x,h.y);if(!keep)S=null;if(!q)return;
  if(keep){keep.c=q.p;keep.n=q.n;Object.assign(keep,frame(q.n));update();last=''}else start(o,q.p,q.n);ui()}
/* dibujar la forma a mano */
function down(e){if(!drawing)return false;stroke=[[e.clientX,e.clientY]];return true}
function move(e){const l=stroke[stroke.length-1];if(Math.hypot(e.clientX-l[0],e.clientY-l[1])>5){stroke.push([e.clientX,e.clientY]);svg.innerHTML='<polygon points="'+stroke.map(p=>p.join()).join(' ')+'"/>'}}
function up(h){const st=stroke;stroke=[];svg.innerHTML='';last='';if(st.length<4||!h)return;
  const cx=st.reduce((a,p)=>a+p[0],0)/st.length,cy=st.reduce((a,p)=>a+p[1],0)/st.length;
  drawing=false;tap({o:h.o,i:h.i,x:cx,y:cy});if(!S){tap({o:h.o,i:h.i,x:st[0][0],y:st[0][1]})}if(!S){drawing=true;ui();return}
  const step=Math.max(1,Math.ceil(st.length/18)),Q=st.filter((_,i)=>i%step===0).map(p=>onPlane(...p)).filter(Boolean);if(Q.length<3){end();drawing=true;ui();return}
  const r=Math.max(.05,Math.min(.9,Math.max(...Q.map(q=>Math.hypot(...q)))));$('mkSize').value=Math.round(r*100);$('mkRot').value=0;
  S.pts=Q.map(unlocal);S.smooth=true;mine=S.pts.map(q=>q.slice());update();last='';ui()}
window.GRMask={init,sync,tap,down,move,up,on:()=>active&&A.tool()==='ext',cut,apply};
})();
