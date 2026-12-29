/* Game Resources Creator: Grietas. Se dibuja o se elige una línea sobre el modelo para marcarlo o partirlo en una pieza nueva. */
(function(){
'use strict';
/* ---------- cortar sólidos (árbol BSP) ---------- */
const E=1e-5;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
  dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
function poly(v,s){const n=cross(sub(v[1],v[0]),sub(v[2],v[0])),l=Math.hypot(...n);if(l<1e-10)return null;const u=mul(n,1/l);return{v,s,n:u,w:dot(u,v[0])}}
const flip=p=>({v:p.v.slice().reverse(),s:p.s,n:mul(p.n,-1),w:-p.w});
function split(pl,p,cf,cb,f,b){let type=0;const T=p.v.map(v=>{const t=dot(pl.n,v)-pl.w,k=t<-E?2:t>E?1:0;type|=k;return k});
  if(!type)(dot(pl.n,p.n)>0?cf:cb).push(p);else if(type===1)f.push(p);else if(type===2)b.push(p);
  else{const F=[],B=[];for(let i=0;i<p.v.length;i++){const j=(i+1)%p.v.length,ti=T[i],tj=T[j],vi=p.v[i],vj=p.v[j];if(ti!==2)F.push(vi);if(ti!==1)B.push(vi);
      if((ti|tj)===3){const t=(pl.w-dot(pl.n,vi))/dot(pl.n,sub(vj,vi)),v=add(vi,mul(sub(vj,vi),t));F.push(v);B.push(v)}}
    if(F.length>2)f.push({v:F,s:p.s,n:p.n,w:p.w});if(B.length>2)b.push({v:B,s:p.s,n:p.n,w:p.w})}}
const node=()=>({p:null,f:null,b:null,list:[]});
function build(root,polys){let seed=1;const todo=[[root,polys]];while(todo.length){const[n,L]=todo.pop();if(!L.length)continue;if(!n.p){seed=(seed*48271)%2147483647;const q=L[seed%L.length];n.p={n:q.n,w:q.w}}
    const f=[],b=[];for(const p of L)split(n.p,p,n.list,n.list,f,b);if(f.length)todo.push([n.f||(n.f=node()),f]);if(b.length)todo.push([n.b||(n.b=node()),b])}return root}
function nodes(root){const all=[root];for(let i=0;i<all.length;i++){const n=all[i];if(n.f)all.push(n.f);if(n.b)all.push(n.b)}return all}
const every=root=>nodes(root).flatMap(n=>n.list);
function invert(root){for(const n of nodes(root)){n.list=n.list.map(flip);if(n.p)n.p={n:mul(n.p.n,-1),w:-n.p.w};[n.f,n.b]=[n.b,n.f]}}
function clip(root,polys){const out=[],todo=[[root,polys]];while(todo.length){const[n,L]=todo.pop();if(!L.length)continue;if(!n.p){for(const p of L)out.push(p);continue}
    const f=[],b=[];for(const p of L)split(n.p,p,f,b,f,b);if(n.f)todo.push([n.f,f]);else for(const p of f)out.push(p);if(n.b)todo.push([n.b,b])}return out}
const clipTo=(a,b)=>{for(const n of nodes(a))n.list=clip(b,n.list)};
function subtract(A,B){const a=build(node(),A),b=build(node(),B);invert(a);clipTo(a,b);clipTo(b,a);invert(b);clipTo(b,a);invert(b);build(a,every(b));invert(a);return every(a)}
function intersect(A,B){const a=build(node(),A),b=build(node(),B);invert(a);clipTo(b,a);invert(b);clipTo(a,b);clipTo(b,a);build(a,every(b));invert(a);return every(a)}

/* ---------- de caras del modelador a polígonos y de vuelta ---------- */
function toPolys(verts,faces){const out=[];for(const f of faces){const s={c:f.c,t:f.t,c0:f.c0},v=f.v.map(i=>verts[i]);
    const flat=v.length>3&&(()=>{const p=poly(v.slice(0,3),s);return p&&v.every(q=>Math.abs(dot(p.n,q)-p.w)<E/2)&&v.every((q,i)=>dot(cross(sub(v[(i+1)%v.length],q),sub(v[(i+2)%v.length],v[(i+1)%v.length])),p.n)>=-E)})();
    if(flat){const p=poly(v,s);if(p)out.push(p)}else for(let k=1;k<v.length-1;k++){const p=poly([v[0],v[k],v[k+1]],s);if(p)out.push(p)}}return out}
/* junta puntos repetidos y cierra las rendijas que deja el corte */
function toMesh(polys){const V=[],map=new Map(),K=2e-4;
  const id=v=>{const c=v.map(x=>Math.round(x/K));for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++)for(let dz=-1;dz<2;dz++){const i=map.get((c[0]+dx)+','+(c[1]+dy)+','+(c[2]+dz));if(i!==undefined&&Math.hypot(...sub(V[i],v))<K)return i}map.set(c.join(),V.length);V.push(v.slice());return V.length-1};
  let F=[];for(const p of polys){const q=p.v.map(id).filter((v,i,a)=>v!==a[(i+1)%a.length]);if(new Set(q).size>2)F.push({v:q,s:p.s})}
  const order=V.map((_,i)=>i).sort((a,b)=>V[a][0]-V[b][0]),xs=order.map(i=>V[i][0]);
  const first=x=>{let lo=0,hi=xs.length;while(lo<hi){const m=(lo+hi)>>1;xs[m]<x?lo=m+1:hi=m}return lo};
  const out=[];for(const f of F){const q=[];let added=false;
    for(let i=0;i<f.v.length;i++){const a=f.v[i],b=f.v[(i+1)%f.v.length],A=V[a],d=sub(V[b],A),l2=dot(d,d),mid=[];q.push(a);
      for(let k=first(Math.min(A[0],V[b][0])-K);k<xs.length&&xs[k]<=Math.max(A[0],V[b][0])+K;k++){const j=order[k];if(j===a||j===b)continue;const w=sub(V[j],A),t=dot(w,d)/l2;if(t<=1e-4||t>=1-1e-4)continue;if(Math.hypot(...sub(w,mul(d,t)))<K)mid.push([t,j])}
      mid.sort((x,y)=>x[0]-y[0]);for(const[,j]of mid){q.push(j);added=true}}
    const face=v=>{const o={v,c:f.s.c.slice()};if(f.s.t){o.t=f.s.t;if(f.s.c0)o.c0=f.s.c0}out.push(o)};
    if(!added)face(q);else{const c=mul(q.reduce((s,i)=>add(s,V[i]),[0,0,0]),1/q.length),ci=V.push(c)-1;q.forEach((a,i)=>face([a,q[(i+1)%q.length],ci]))}}
  const used=new Map(),NV=[];for(const f of out)f.v=f.v.map(i=>{let j=used.get(i);if(j===undefined){j=NV.push(V[i].map(x=>+x.toFixed(5)))-1;used.set(i,j)}return j});
  return{verts:NV,faces:out}}

/* ---------- la forma del corte ---------- */
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function crosses(P){const n=P.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const a=P[i],b=P[(i+1)%n],c=P[j],d=P[(j+1)%n];if(turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0)return true}return false}
/* parte un polígono plano en triángulos (recortando orejas) */
function ears(P){const I=P.map((_,i)=>i),T=[];let guard=2000;while(I.length>3&&guard--){let done=false;
    for(let i=0;i<I.length;i++){const a=I[(i+I.length-1)%I.length],b=I[i],c=I[(i+1)%I.length],k=turn(P[a],P[b],P[c]);if(k<=1e-12){if(Math.abs(k)<=1e-12){I.splice(i,1);done=true;break}continue}
      if(I.some(p=>p!==a&&p!==b&&p!==c&&turn(P[a],P[b],P[p])>=0&&turn(P[b],P[c],P[p])>=0&&turn(P[c],P[a],P[p])>=0))continue;T.push([a,b,c]);I.splice(i,1);done=true;break}
    if(!done)break}if(I.length===3)T.push(I.slice());return T}
/* columna con la forma, desde z0 (afuera) hasta z1 (adentro) */
function prism(M,P,z0,z1,s){const area=P.reduce((a,p,i)=>{const q=P[(i+1)%P.length];return a+p[0]*q[1]-q[0]*p[1]},0);if(area<0)P=P.slice().reverse();
  const at=(p,z)=>add(add(add(M.c,mul(M.a,p[0])),mul(M.b,p[1])),mul(M.n,z)),out=[],push=v=>{const q=poly(v,s);if(q)out.push(q)};
  for(const t of ears(P)){push(t.map(i=>at(P[i],z0)));push([t[0],t[2],t[1]].map(i=>at(P[i],z1)))}
  P.forEach((p,i)=>{const q=P[(i+1)%P.length];push([at(p,z0),at(p,z1),at(q,z1),at(q,z0)])});return out}
/* línea suave o con picos que pasa por los puntos */
function curve(pts,closed,smooth,n=6){const o=[],L=pts.length,at=i=>closed?pts[(i+L)%L]:pts[Math.max(0,Math.min(L-1,i))];
  for(let i=0;i<(closed?L:L-1);i++){const p=[at(i-1),at(i),at(i+1),at(i+2)];for(let s=0;s<(smooth?n:1);s++){const t=s/n;o.push(smooth?[0,1].map(j=>.5*(2*p[1][j]+(p[2][j]-p[0][j])*t+(2*p[0][j]-5*p[1][j]+4*p[2][j]-p[3][j])*t*t+(3*p[1][j]-p[0][j]-3*p[2][j]+p[3][j])*t*t*t)):p[1].slice())}}
  if(!closed)o.push(pts[L-1].slice());return o}
/* una línea que cruza se continúa recta hacia los dos lados y se cierra por un costado */
function halfPlane(line){const a=line[0],b=line[line.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d=[(b[0]-a[0])/l,(b[1]-a[1])/l],p=[-d[1],d[0]],R=30;
  const s=[a[0]-d[0]*R,a[1]-d[1]*R],e=[b[0]+d[0]*R,b[1]+d[1]*R];return[s,...line,e,[e[0]+p[0]*R,e[1]+p[1]*R],[s[0]+p[0]*R,s[1]+p[1]*R]]}
/* cinta delgada con puntas afiladas: la marca de la grieta */
function strip(line,w){const len=[0];for(let i=1;i<line.length;i++)len.push(len[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const total=len[len.length-1]||1;
  for(let tries=0;tries<4;tries++,w/=2){const L=[],R=[];line.forEach((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,t=len[i]/total,h=w/2*(.12+.88*Math.min(1,t*4,(1-t)*4));
      L.push([p[0]-dy/l*h,p[1]+dx/l*h]);R.push([p[0]+dy/l*h,p[1]-dx/l*h])});const P=L.concat(R.reverse());if(!crosses(P))return P}
  return null}
function branches(line,size){let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,out=[];
  [.28,.55,.76].forEach((f,k)=>{const i=Math.max(1,Math.min(line.length-2,Math.round(f*(line.length-1)))),p=line[i],q=line[i+1],base=Math.atan2(q[1]-p[1],q[0]-p[0])+(k%2?-1:1)*(.7+r()*.5),B=[p.slice()];let x=p[0],y=p[1];
    for(let j=1;j<4;j++){const a=base+(j%2?.35:-.35),d=size*(.1+r()*.08);x+=Math.cos(a)*d;y+=Math.sin(a)*d;B.push([x,y])}out.push(B)});return out}

/* M={c,n,a,b}; O={mode:'split'|'mark', pts, closed, smooth, depth 0..1, width, twigs, inner(f)} */
function crack(verts,faces,M,O){const A=toPolys(verts,faces);let back=0,front=0;for(const v of verts){const z=dot(sub(v,M.c),M.n);back=Math.max(back,-z);front=Math.max(front,z)}
  const xs=O.pts.map(p=>p[0]),ys=O.pts.map(p=>p[1]),size=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys),.1),z0=Math.min(front+.05,size*.6+.12);
  const base=faces[0],inner={c:O.inner(base.c),t:base.t,c0:base.c0};
  if(O.mode==='mark'){const deep=.008+O.depth*.19;let line=curve(O.pts,O.closed,O.smooth);if(O.closed)line.push(line[0].map((x,i)=>x+(line[1][i]-x)*.3));
    let out=A,hit=false;const cut=(l,w,d)=>{const P=strip(l,w);if(!P)return;const next=subtract(out,prism(M,P,z0,-d,inner));if(next.some(p=>p.s===inner)){out=next;hit=true}};
    cut(line,O.width,deep);if(O.twigs)for(const b of branches(line,size))cut(b,O.width*.6,deep*.75);
    return hit?{rest:toMesh(out)}:{error:'La grieta no toca el modelo'}}
  const line=curve(O.pts,O.closed,O.smooth),P=O.closed?line:halfPlane(line);if(crosses(P))return{error:'La línea se cruza sola: mueve los puntos'};
  const z1=O.depth>=.995?-(back+.05):-Math.max(.02,O.depth*(back+.02)),cutter=prism(M,P,z0,z1,inner);
  const piece=intersect(A,cutter),rest=subtract(A,cutter);
  if(!piece.some(p=>p.s!==inner))return{error:'La línea no toca el modelo'};if(!rest.some(p=>p.s!==inner))return{error:'Encierra solo una parte del modelo'};
  return{rest:toMesh(rest),piece:toMesh(piece)}}

/* ---------- pantalla ---------- */
const PRESETS={closed:[['trozo','🪨 Trozo',[[-.9,.2],[-.35,.85],[.3,.6],[.95,.75],[.7,-.05],[.9,-.7],[.05,-.6],[-.55,-.9]],false],['tri','🔺 Astilla',[[-.55,-.6],[.15,1],[.65,-.45]],false],['circ','⚪ Círculo',Array.from({length:8},(_,i)=>[Math.cos(i/8*6.2832),Math.sin(i/8*6.2832)]),true]],
  open:[['rayo','⚡ Rayo',[[-.1,1],[.22,.55],[-.2,.2],[.18,-.2],[-.15,-.55],[.1,-1]],false],['curva','〰 Curva',[[-.1,1],[.4,.45],[-.4,-.45],[.1,-1]],true],['recta','➖ Recta',[[0,1],[0,0],[0,-1]],false]]};
let on=false,S=null,chosen=false,more=false,mode='split',closed=true,shape='trozo',smooth=false,twigs=true,inside='dark',mine=null,drawing=false,stroke=[],drag=null,raf=0,last='',bar,pan,svg;
const $g=id=>document.getElementById(id),V=a=>new THREE.Vector3(...a),rc=new THREE.Raycaster();
function setRay(x,y){const r=$('gl').getBoundingClientRect();rc.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1),cam)}
function screen(p){const q=V(add(p,S.o.pos)).project(cam),r=$('gl').getBoundingClientRect();return[(q.x+1)/2*r.width+r.left,(1-q.y)/2*r.height+r.top]}
function baked(o){let v=o.verts,f=o.faces;if(o.round>0)for(let l=0;l<(o.det||2);l++)({V:v,F:f}=subdiv(v,f,o.round));return{verts:v,faces:f}}
function frameOf(n){const up=Math.abs(n[1])>.9?[0,0,-1]:[0,1,0],a=unit(cross(up,n)),b=cross(n,a);return{a,b}}
function hit(x,y){if(!S)return null;setRay(x,y);const h=rc.intersectObject(S.o.mesh,false)[0];if(!h)return null;let n=h.face.normal.toArray();const p=h.point.clone().sub(V(S.o.pos)).toArray();if(dot(n,rc.ray.direction.toArray())>0)n=mul(n,-1);return{p,n}}
function preset(){if(shape==='free'&&mine){S.pts=mine.map(p=>p.slice());return}const s=PRESETS[closed?'closed':'open'].find(s=>s[0]===shape)||PRESETS[closed?'closed':'open'][0];shape=s[0];S.pts=s[2].map(p=>p.slice());smooth=s[3]}
const size=()=>+$g('grSize').value/100,ang=()=>+$g('grRot').value*Math.PI/180;
const local=p=>{const r=size(),c=Math.cos(ang()),s=Math.sin(ang());return[(p[0]*c-p[1]*s)*r,(p[0]*s+p[1]*c)*r]};
const unlocal=p=>{const r=size(),c=Math.cos(-ang()),s=Math.sin(-ang());return[(p[0]*c-p[1]*s)/r,(p[0]*s+p[1]*c)/r]};
function start(o,x,y){S={o};const h=hit(x,y);if(!h){S=null;return false}Object.assign(S,{c:h.p,n:h.n},frameOf(h.n));preset();last='';ui();loop();return true}
function cancel(){S=null;cancelAnimationFrame(raf);if(svg)svg.innerHTML='';last='';drag=null}
function project(p){const w=add(add(S.c,mul(S.a,p[0])),mul(S.b,p[1]));rc.set(V(add(w,S.o.pos)).addScaledVector(V(S.n),.5),V(S.n).negate());const h=rc.intersectObject(S.o.mesh,false)[0];return screen(h?h.point.clone().sub(V(S.o.pos)).toArray():w)}
function draw(){if(!S)return;const k=cam.position.toArray().join()+cam.quaternion.toArray().join()+innerWidth+innerHeight+$g('grSize').value+$g('grRot').value;if(k===last&&!drag)return;last=k;
  const P=S.pts.map(local),line=curve(P,closed,smooth,5),pts=line.map(p=>project(p).join()).join(' '),H=P.map(project),n=closed?P.length:P.length-1,full=curve(P,closed,smooth,2);
  const mids=Array.from({length:n},(_,i)=>project(smooth?full[i*2+1]:[0,1].map(j=>(P[i][j]+P[(i+1)%P.length][j])/2))),c=project([0,0]);
  svg.innerHTML='<'+(closed?'polygon':'polyline')+' points="'+pts+'"/>'+mids.map((p,i)=>'<circle class="mid" data-m="'+i+'" cx="'+p[0]+'" cy="'+p[1]+'" r="5"/>').join('')+H.map((p,i)=>'<circle class="pt" data-p="'+i+'" cx="'+p[0]+'" cy="'+p[1]+'" r="8"/>').join('')+'<circle class="ct" data-c="1" cx="'+c[0]+'" cy="'+c[1]+'" r="10"/>'}
function loop(){cancelAnimationFrame(raf);const f=()=>{if(!S)return;draw();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function onPlane(x,y){setRay(x,y);const o=V(add(S.c,S.o.pos)),n=V(S.n),den=rc.ray.direction.dot(n);if(Math.abs(den)<.08)return null;const t=o.clone().sub(rc.ray.origin).dot(n)/den,q=rc.ray.origin.clone().addScaledVector(rc.ray.direction,t).sub(o).toArray();return[dot(q,S.a),dot(q,S.b)]}
const INNER={dark:c=>c.map(v=>v*.45),same:c=>c.slice(),pick:()=>hex2c($('col').value)};
function apply(){if(!S)return;const o=S.o,src=baked(o);$('hint').textContent='Cortando…';
  setTimeout(()=>{if(!S||S.o!==o)return;const res=crack(src.verts,src.faces,S,{mode,closed,smooth,twigs,pts:S.pts.map(local),depth:+$g('grDepth').value/100,width:+$g('grWidth').value/1000,inner:INNER[inside]});
    if(res.error){$('hint').textContent=res.error;return}
    cancel();o.verts=res.rest.verts;o.faces=res.rest.faces;o.round=0;delete o.px;rebuild(o);
    if(res.piece){const p=addObj({type:o.type,verts:res.piece.verts,faces:res.piece.faces,pos:o.pos.slice(),det:o.det,tx:o.tx,g:o.g});off();sel=objs.indexOf(p);solo=p.id;marks=new Set([p.id]);setTool('move');commit();$('hint').textContent='✂ Listo: la pieza nueva está elegida. Arrástrala con las flechas para separarla'}
    else{if(shape==='free')drawing=true;refresh();commit();$('hint').textContent='⚡ Grieta hecha. Dibuja otra o pulsa ✕ Salir'}},30)}
function label(){const d=+$g('grDepth').value;$g('grD').textContent=mode==='mark'?d+'%':d>=100?'Atraviesa':d+'%';$g('grW').textContent=$g('grWidth').value}
function ui(){if(!pan)return;pan.hidden=!on;bar.classList.toggle('on',on);$g('tbar').classList.toggle('gr',on);if(!on)return;
  const step=!chosen?1:!S?2:3;
  $g('grSteps').innerHTML=['1. Elige','2. Dibuja','3. Listo'].map((t,i)=>'<i class="'+(i+1===step?'on':'')+'">'+t+'</i>').join('');
  const list=PRESETS[closed?'closed':'open'];$g('grShapes').innerHTML=list.map(s=>'<button data-s="'+s[0]+'">'+s[1]+'</button>').join('')+'<button data-s="free">✏ Dibujar</button>';
  pan.querySelectorAll('[data-s]').forEach(b=>{b.classList.toggle('on',b.dataset.s===shape);b.onclick=()=>{shape=b.dataset.s;drawing=shape==='free';if(drawing)cancel();else if(S){preset();last=''}ui()}});
  pan.querySelectorAll('[data-md]').forEach(b=>b.classList.toggle('on',chosen&&b.dataset.md===mode));
  for(const[k,v]of[['cl',closed?'1':'0'],['sm',smooth?'1':'0'],['in',inside]])pan.querySelectorAll('[data-'+k+']').forEach(b=>b.classList.toggle('on',b.dataset[k]===v));
  pan.querySelectorAll('[data-mark]').forEach(e=>e.style.display=mode==='mark'?'':'none');$g('grTw').checked=twigs;label();
  pan.querySelectorAll('[data-chosen]').forEach(e=>e.hidden=!chosen);$g('grAdv').hidden=!chosen||!more;$g('grMore').classList.toggle('on',more);
  $g('grOk').hidden=$g('grAgain').hidden=!S;
  $('hint').textContent=!chosen?'¿Quieres partirlo en pedazos o solo agrietarlo?':S?'Revisa la línea (puedes arrastrar los puntos) y pulsa ✓ Listo':drawing?'Dibuja la línea sobre el modelo sin soltar · cerrada saca un pedazo, cruzada lo parte en dos':'Toca el modelo donde va la grieta'}
function setDefaults(){$g('grDepth').value=mode==='mark'?30:closed?35:100}
function off(){on=false;drawing=false;chosen=false;cancel();ui()}
function choose(v){mode=v;chosen=true;cancel();$g('grSize').value=40;$g('grRot').value=0;shape='free';drawing=true;setDefaults();ui()}
function toggle(){if(on){off();refresh();return}if(!objs.some(o=>!o.hidden&&!o.lock)){$('hint').textContent='Primero crea un objeto';return}on=true;pivotMode=false;if(faceTool()||tool!=='move')setTool('move');else refresh()}
/* dibujar a mano */
function finish(o){const st=stroke;stroke=[];svg.innerHTML='';last='';if(st.length<4)return ui();
  const A=st[0],B=st[st.length-1],isClosed=st.length>8&&Math.hypot(A[0]-B[0],A[1]-B[1])<35;
  const mid=st[Math.floor(st.length/2)],c=[st.reduce((a,p)=>a+p[0],0)/st.length,st.reduce((a,p)=>a+p[1],0)/st.length];closed=isClosed;shape='free';mine=null;
  if(!start(o,...c)&&!start(o,...mid)&&!st.some(p=>start(o,...p))){drawing=true;return ui()}
  const step=Math.max(1,Math.ceil(st.length/16)),Q=st.filter((_,i)=>i%step===0||i===st.length-1).map(p=>onPlane(...p)).filter(Boolean);if(closed)Q.pop();if(Q.length<3){cancel();drawing=true;return ui()}
  const r=Math.max(.05,Math.min(1.5,Math.max(...Q.map(q=>Math.hypot(...q)))));$g('grSize').value=Math.round(r*100);$g('grRot').value=0;S.pts=Q.map(unlocal);mine=S.pts.map(p=>p.slice());smooth=true;drawing=false;setDefaults();last='';ui()}
function init(){
  const st=document.createElement('style');st.textContent=
  '#grSteps{display:flex;gap:4px;justify-content:space-between}#grSteps i{font-style:normal;font-weight:700;color:#8d889d;padding:3px 6px;border-radius:6px}#grSteps i.on{background:#ffe14d;color:#111}#grPan .big{display:grid;grid-template-columns:1fr 1fr;gap:6px}#grPan .big button{font-size:15px;padding:12px 4px;line-height:1.5}#grAdv{display:flex;flex-direction:column;gap:6px}#grAdv[hidden],#grPan button[hidden]{display:none}'+
  '#grPan{position:fixed;z-index:5;left:78px;top:64px;width:236px;max-height:calc(100% - 130px);overflow:auto;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}#grPan[hidden]{display:none}'+
  '#grPan button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:6px 8px;cursor:pointer;margin:0;width:auto;height:auto}#grPan button.on{background:#b9a6f2;color:#111}#grPan button:disabled{opacity:.4}#grPan #grOk{background:#8fdcc2;color:#111}'+
  '#grPan .g{display:grid;grid-template-columns:1fr 1fr;gap:5px}#grPan .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}#grPan label{display:grid;grid-template-columns:1fr auto;gap:2px 6px}#grPan label input{grid-column:1/-1;width:100%;margin:0}#grPan label.ck{display:flex;align-items:center}#grPan label.ck input{width:auto}'+
  '#tbar.gr button:not(#tCrack){display:none}#grSvg{position:fixed;inset:0;width:100%;height:100%;z-index:3;pointer-events:none}#grSvg polygon,#grSvg polyline{fill:none;stroke:#ff5f5f;stroke-width:3;stroke-linejoin:round}#grSvg circle{pointer-events:auto;cursor:grab;stroke:#111;stroke-width:1.5;touch-action:none}#grSvg .pt{fill:#ffe14d}#grSvg .mid{fill:#fff;opacity:.75}#grSvg .ct{fill:#8fdcc2;cursor:move}'+
  '@media(max-width:820px){#grPan{left:50%;transform:translateX(-50%);top:auto;bottom:52px;width:min(94%,420px);max-height:38%}}';
  document.head.appendChild(st);
  bar=document.createElement('button');bar.id='tCrack';bar.textContent='⚡ Grietas';bar.title='Agrietar o partir el modelo';bar.onclick=toggle;$g('tbar').appendChild(bar);
  pan=document.createElement('div');pan.id='grPan';pan.hidden=true;pan.innerHTML='<div id="grSteps"></div><div class="big"><button data-md="split">✂<br>Partir</button><button data-md="mark">⚡<br>Agrietar</button></div>'+
   '<button id="grOk" hidden>✓ Listo</button><button id="grAgain" hidden>↺ Dibujar otra vez</button><button id="grMore" data-chosen>⚙ Más ajustes</button>'+
   '<div id="grAdv"><div class="g"><button data-cl="1">⭕ Encerrar</button><button data-cl="0">〰 Cruzar</button></div><div class="g" id="grShapes"></div><div class="g"><button data-sm="0">△ Picos</button><button data-sm="1">◠ Curvas</button></div>'+
   '<label>Profundidad<span id="grD"></span><input type="range" id="grDepth" min="5" max="100" step="5" value="35"></label>'+
   '<label data-mark>Grosor<span id="grW"></span><input type="range" id="grWidth" min="10" max="150" value="45"></label><label class="ck" data-mark><input type="checkbox" id="grTw">Ramitas</label>'+
   '<label>Tamaño<input type="range" id="grSize" min="8" max="150" value="40"></label><label>Giro<input type="range" id="grRot" min="-180" max="180" step="5" value="0"></label>'+
   '<span>Color por dentro</span><div class="g3"><button data-in="dark">Oscuro</button><button data-in="same">Igual</button><button data-in="pick">Elegido</button></div></div>'+
   '<button id="grNo">✕ Salir</button>';
  svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='grSvg';document.body.append(pan,svg);
  const set=(k,fn)=>pan.querySelectorAll('[data-'+k+']').forEach(b=>b.onclick=()=>{fn(b.dataset[k]);last='';ui()});
  set('md',v=>choose(v));
  $g('grAgain').onclick=()=>{cancel();shape='free';drawing=true;ui()};$g('grMore').onclick=()=>{more=!more;ui()};set('cl',v=>{closed=v==='1';if(!drawing){shape=closed?'trozo':'rayo';if(S)preset()}setDefaults()});set('sm',v=>smooth=v==='1');set('in',v=>inside=v);
  $g('grTw').onchange=e=>twigs=e.target.checked;for(const id of['grDepth','grWidth'])$g(id).oninput=label;for(const id of['grSize','grRot'])$g(id).oninput=()=>last='';
  $g('grOk').onclick=apply;$g('grNo').onclick=()=>{off();refresh()};
  svg.addEventListener('pointerdown',e=>{const t=e.target.dataset;if(!S)return;e.preventDefault();
    if(t.m!==undefined){const i=+t.m,m=smooth?curve(S.pts,closed,true,2)[i*2+1]:[0,1].map(j=>(S.pts[i][j]+S.pts[(i+1)%S.pts.length][j])/2);S.pts.splice(i+1,0,m.slice());drag={p:i+1}}else if(t.p!==undefined)drag={p:+t.p};else if(t.c)drag={c:1};last=''});
  addEventListener('pointermove',e=>{if(!drag||!S)return;if(drag.c){const h=hit(e.clientX,e.clientY);if(h){S.c=h.p;S.n=h.n;Object.assign(S,frameOf(h.n))}}else{const q=onPlane(e.clientX,e.clientY);if(q)S.pts[drag.p]=unlocal(q)}last=''});
  addEventListener('pointerup',()=>{drag=null;last=''});
  addEventListener('keydown',e=>{if(!on)return;if(e.key==='Escape'){off();refresh()}else if(e.key==='Enter'&&S)apply()});
  /* se conecta donde ya escucha la máscara */
  const m=MASK;MASK={on:()=>on||m.on(),
    down:e=>{if(!on)return m.down(e);if(!drawing)return false;stroke=[[e.clientX,e.clientY]];return true},
    move:e=>{if(!on)return m.move(e);const l=stroke[stroke.length-1];if(l&&Math.hypot(e.clientX-l[0],e.clientY-l[1])>5){stroke.push([e.clientX,e.clientY]);svg.innerHTML='<polyline points="'+stroke.map(p=>p.join()).join(' ')+'"/>'}},
    up:h=>{if(!on)return m.up(h);/* el dibujo puede empezar o terminar fuera: se busca qué modelo cruzó */
      const n=stroke.length;for(let k=0;k<n;k++){const p=stroke[(Math.floor(n/2)+(k%2?-1:1)*Math.ceil(k/2)+n)%n];ndc({clientX:p[0],clientY:p[1]});const q=hitObj();if(q)return finish(q.o)}stroke=[];svg.innerHTML='';ui()},
    tap:h=>{if(!on)return m.tap(h);if(S&&S.o===h.o){const q=hit(h.x,h.y);if(q){S.c=q.p;S.n=q.n;Object.assign(S,frameOf(q.n));last=''}}else{cancel();sel=h.i;marks=new Set([h.o.id]);start(h.o,h.x,h.y)}refresh()},
    sync:()=>{m.sync();if(on&&(faceTool()||tool!=='move'))off();if(on&&S&&!objs.includes(S.o))cancel();if(on){gz.visible=false;last='';ui()}else ui()}};
}
window.GRCrack={init,crack,off,isOn:()=>on};
})();
