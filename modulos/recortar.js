/* Recortar (Modelador 3D): una pieza «molde» abre huecos en las demás, como puertas y ventanas. */
(()=>{
if(typeof objs==='undefined'||!document.getElementById('tbar'))return;
const E=1e-5;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

/* ---------- cortes por árbol BSP ---------- */
function poly(v,c,t){const n=unit(cross(sub(v[1].p,v[0].p),sub(v[2].p,v[0].p)));return{v,c,t,n,w:dot(n,v[0].p)}}
const voltear=p=>({v:p.v.slice().reverse(),c:p.c,t:p.t,n:p.n.map(x=>-x),w:-p.w});
function partir(pl,p,copF,copB,front,back){
  let tipo=0;const T=p.v.map(x=>{const d=dot(pl.n,x.p)-pl.w,k=d<-E?2:d>E?1:0;tipo|=k;return k});
  if(tipo===0)(dot(pl.n,p.n)>0?copF:copB).push(p);
  else if(tipo===1)front.push(p);else if(tipo===2)back.push(p);
  else{const f=[],b=[];for(let i=0;i<p.v.length;i++){const j=(i+1)%p.v.length,ti=T[i],tj=T[j],vi=p.v[i],vj=p.v[j];
      if(ti!==2)f.push(vi);if(ti!==1)b.push(vi);
      if((ti|tj)===3){const s=(pl.w-dot(pl.n,vi.p))/dot(pl.n,sub(vj.p,vi.p)),m={p:mix(vi.p,vj.p,s),uv:vi.uv&&vj.uv?mix(vi.uv,vj.uv,s):null};f.push(m);b.push(m)}}
    if(f.length>=3)front.push({v:f,c:p.c,t:p.t,n:p.n,w:p.w});if(b.length>=3)back.push({v:b,c:p.c,t:p.t,n:p.n,w:p.w})}}
let cuenta=0;
class Nodo{
  constructor(ps){this.pl=null;this.f=null;this.b=null;this.ps=[];if(ps)this.agrega(ps)}
  agrega(ps){const pila=[[this,ps]];while(pila.length){const[n,l]=pila.pop();if(!l.length)continue;if(++cuenta>60000)throw new Error('grande');
      if(!n.pl){const q=l[l.length>>1];n.pl={n:q.n,w:q.w}}const f=[],b=[];for(const p of l)partir(n.pl,p,n.ps,n.ps,f,b);
      if(f.length){n.f=n.f||new Nodo();pila.push([n.f,f])}if(b.length){n.b=n.b||new Nodo();pila.push([n.b,b])}}}
  nodos(){const o=[],p=[this];while(p.length){const n=p.pop();o.push(n);if(n.f)p.push(n.f);if(n.b)p.push(n.b)}return o}
  invertir(){for(const n of this.nodos()){n.ps=n.ps.map(voltear);if(n.pl)n.pl={n:n.pl.n.map(x=>-x),w:-n.pl.w};const t=n.f;n.f=n.b;n.b=t}}
  recortar(ps){if(!this.pl)return ps.slice();let f=[],b=[];for(const p of ps)partir(this.pl,p,f,b,f,b);if(this.f)f=this.f.recortar(f);b=this.b?this.b.recortar(b):[];return f.concat(b)}
  recortarPor(o){for(const n of this.nodos())n.ps=o.recortar(n.ps)}
  todos(){return this.nodos().flatMap(n=>n.ps)}
}
function restar(A,B){cuenta=0;const a=new Nodo(A),b=new Nodo(B);a.invertir();a.recortarPor(b);b.recortarPor(a);b.invertir();b.recortarPor(a);b.invertir();a.agrega(b.todos());a.invertir();return a.todos()}

/* pieza → triángulos en el mundo */
function aPoligonos(o,color){let V=o.verts,F=o.faces.map(f=>({v:f.v,c:f.c,t:f.t,uv:f.uv}));if(o.round>0)for(let l=0;l<Math.min(2,o.det||2);l++)({V,F}=subdiv(V,F,o.round));
  const out=[];for(const f of F)for(let k=1;k<f.v.length-1;k++){const idx=[0,k,k+1],v=idx.map(i=>({p:V[f.v[i]].map((x,j)=>x+o.pos[j]),uv:f.uv?f.uv[i]:null}));
    if(Math.hypot(...cross(sub(v[1].p,v[0].p),sub(v[2].p,v[0].p)))>1e-8)out.push(poly(v,color||f.c,color?null:f.t))}return out}
function aPieza(o,polys){const verts=[],mapa=new Map(),faces=[];
  const ind=p=>{const l=p.map((x,j)=>x-o.pos[j]),k=l.map(x=>Math.round(x*1e4)).join();let i=mapa.get(k);if(i===undefined){i=verts.push(l)-1;mapa.set(k,i)}return i};
  for(const p of polys){const v=[],uv=[];for(const q of p.v){const i=ind(q.p);if(!v.includes(i)){v.push(i);uv.push(q.uv)}}if(v.length<3)continue;const f={v,c:p.c.slice()};if(p.t)f.t=p.t;if(uv.every(Boolean))f.uv=uv;faces.push(f)}
  return{verts,faces}}
const caja=ps=>{const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const p of ps)for(const q of p.v)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],q.p[k]);mx[k]=Math.max(mx[k],q.p[k])}return{mn,mx}};
const tocan=(a,b)=>[0,1,2].every(k=>a.mn[k]<b.mx[k]-1e-4&&a.mx[k]>b.mn[k]+1e-4);
const hint=t=>{const h=document.getElementById('hint');if(h)h.textContent=t};

function cortar(molde){
  if(!molde)return hint('Primero elige el molde');
  const otros=objs.filter(o=>o!==molde&&!o.hidden&&!o.fx&&!o.esMolde);
  const B=aPoligonos(molde),cb=caja(B);let n=0;
  const hechos=[];
  try{for(const o of otros){const A=aPoligonos(o);if(!tocan(caja(A),cb))continue;
      /* las paredes del hueco quedan del color de la pieza, un poco más oscuro */
      const c=(o.faces[0]&&o.faces[0].c||[.5,.5,.5]).map(x=>x*.68),res=restar(A,aPoligonos(molde,c));hechos.push([o,aPieza(o,res)])}}
  catch(e){return hint('Esa forma tiene demasiadas caras: usa «Reducir» y vuelve a probar')}
  if(!hechos.length)return hint('El molde no está tocando ninguna pieza');
  for(const[o,d]of hechos){o.verts=d.verts;o.faces=d.faces;o.round=0;o.mirror=false;o.type='cube';rebuild(o);n++}
  const i=objs.indexOf(molde);sc.remove(molde.mesh);if(molde.twin)sc.remove(molde.twin);objs.splice(i,1);
  sel=objs.indexOf(hechos[0][0]);selFace=-1;marks=new Set([hechos[0][0].id]);solo=null;refresh();commit();wake();hint('✂️ Hueco hecho en '+n+(n>1?' piezas':' pieza'))}

/* ---------- moldes listos: se ponen delante de la pieza elegida y se mueven con las flechas ---------- */
function prisma(pts,hondo){const n=pts.length,V=[...pts.map(p=>[p[0],p[1],hondo/2]),...pts.map(p=>[p[0],p[1],-hondo/2])],c=[1,.35,.55],
  F=[{v:[...Array(n).keys()],c},{v:[...Array(n).keys()].reverse().map(i=>i+n),c}];for(let i=0;i<n;i++){const j=(i+1)%n;F.push({v:[i,i+n,j+n,j],c})}return{V,F}}
const aro=(n,r,a0,a1,cx,cy)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]});
const MOLDES={ventana:['🪟 Ventana',()=>[[-.22,-.2],[.22,-.2],[.22,.2],[-.22,.2]]],puerta:['🚪 Puerta',()=>[[-.2,-.34],[.2,-.34],...aro(8,.2,0,Math.PI,0,.18)]],redondo:['⭕ Redondo',()=>aro(20,.22,0,Math.PI*2*19/20,0,0)]};
function ponerMolde(k){
  const o=objs[sel];if(!o)return hint('Primero toca la pieza que quieres agujerear');
  const c=caja(aPoligonos(o)),alto=c.mx[1]-c.mn[1],ancho=c.mx[0]-c.mn[0],e=Math.max(.2,Math.min(alto,ancho,3)),
    m=prisma(MOLDES[k][1]().map(p=>[p[0]*e,p[1]*e]),(c.mx[2]-c.mn[2])*.5+.1);
  const y=k==='puerta'?c.mn[1]+.34*e+.002:(c.mn[1]+c.mx[1])/2;
  const q=addObj({type:'cube',verts:m.V,faces:m.F,pos:[(c.mn[0]+c.mx[0])/2,y,c.mx[2]]});q.nm='Molde';q.esMolde=true;
  sel=objs.indexOf(q);selFace=-1;marks=new Set([q.id]);solo=null;setTool('move');commit();hint('Mueve el molde con las flechas y pulsa ✂️ Cortar')}

const st=document.createElement('style');st.textContent='#gr-rec{position:fixed;z-index:58;display:none;flex-direction:column;gap:6px;padding:10px;background:#24212b;border:1px solid #3a3546;border-radius:12px;box-shadow:0 12px 30px #000a;width:170px}#gr-rec.show{display:flex}#gr-rec button{font:700 13px Inter,system-ui,sans-serif;color:#ece9f4;background:#35303f;border:1px solid #0b0a0e;border-radius:9px;padding:9px;cursor:pointer;text-align:left;width:auto;height:auto;margin:0}#gr-rec .ya{background:#8fdcc2;color:#111;text-align:center}';document.head.appendChild(st);
const panel=document.createElement('div');panel.id='gr-rec';document.body.appendChild(panel);
for(const k in MOLDES){const b=document.createElement('button');b.type='button';b.textContent=MOLDES[k][0];b.onclick=()=>ponerMolde(k);panel.appendChild(b)}
const ya=document.createElement('button');ya.type='button';ya.className='ya';ya.textContent='✂️ Cortar';ya.title='La pieza elegida abre hueco en las que toca';ya.onclick=()=>{cortar(objs[sel]);panel.classList.remove('show')};panel.appendChild(ya);
const btn=document.createElement('button');btn.id='tCut';btn.type='button';btn.textContent='✂️ Recortar';btn.style.cssText='background:#f2a9c9;color:#111';
btn.onclick=()=>{const v=panel.classList.toggle('show');if(v){const r=btn.getBoundingClientRect();panel.style.left=Math.max(8,Math.min(r.left,innerWidth-200))+'px';panel.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-220))+'px';if(r.left<90){panel.style.left=r.right+8+'px';panel.style.top=Math.max(8,Math.min(r.top,innerHeight-220))+'px'}}};
document.getElementById('tbar').prepend(btn);
window.GRRecortar={ponerMolde,cortar,restar};
})();
