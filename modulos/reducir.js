/* Game Resources Creator: reducir triángulos juntando los puntos que menos cambian la forma. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),f5=n=>+n.toFixed(5);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(...a);return l>1e-12?[a[0]/l,a[1]/l,a[2]/l]:null};
/* error cuadrático de un punto respecto a los planos que lo rodean */
const plane=(Q,n,p,w)=>{const d=-dot(n,p),v=[n[0],n[1],n[2],d];let k=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++)Q[k++]+=w*v[i]*v[j]};
const cost=(Q,p)=>{const v=[p[0],p[1],p[2],1];let k=0,s=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++)s+=(i===j?1:2)*Q[k++]*v[i]*v[j];return s};
class Heap{constructor(){this.a=[]}push(x){const a=this.a;a.push(x);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p].c<=x.c)break;a[i]=a[p];i=p}a[i]=x}
  pop(){const a=this.a,top=a[0],x=a.pop();if(a.length){let i=0;for(;;){let j=i*2+1;if(j>=a.length)break;if(j+1<a.length&&a[j+1].c<a[j].c)j++;if(a[j].c>=x.c)break;a[i]=a[j];i=j}a[i]=x}return top}}
/* keep = parte de los triángulos que se quiere conservar; 1 = solo quitar lo que no cambia la forma */
function simplify(verts,faces,keep){const P=[],ids=new Map(),map=verts.map(v=>{const k=v.map(x=>x.toFixed(4)).join();let i=ids.get(k);if(i===undefined){i=P.push(v.slice())-1;ids.set(k,i)}return i});
  const T=[];for(const f of faces){const v=f.v.map(i=>map[i]);for(let k=1;k<v.length-1;k++){const t=[v[0],v[k],v[k+1]];if(new Set(t).size===3)T.push({v:t,c:f.c,t:f.t,key:(f.t||'')+f.c.join(),dead:false})}}
  const start=T.length,VT=P.map(()=>new Set()),Q=P.map(()=>new Float64Array(10)),ver=P.map(()=>0),E=new Map(),ek=(a,b)=>a<b?a+'_'+b:b+'_'+a;
  T.forEach((t,i)=>{const[a,b,c]=t.v.map(j=>P[j]),raw=cross(sub(b,a),sub(c,a)),n=norm(raw);for(const j of t.v){VT[j].add(i);if(n)plane(Q[j],n,a,Math.hypot(...raw)/2+1e-6)}
    for(let k=0;k<3;k++){const key=ek(t.v[k],t.v[(k+1)%3]);let l=E.get(key);if(!l)E.set(key,l=[]);l.push(i)}});
  /* los bordes abiertos y los cambios de color no se deben mover */
  for(const[key,l]of E)if(l.length!==2||T[l[0]].key!==T[l[1]].key){const[a,b]=key.split('_').map(Number);for(const i of l){const t=T[i],n=norm(cross(sub(P[t.v[1]],P[t.v[0]]),sub(P[t.v[2]],P[t.v[0]])));if(!n)continue;
        const m=norm(cross(sub(P[b],P[a]),n));if(!m)continue;const w=4*dot(sub(P[b],P[a]),sub(P[b],P[a]))+1e-4;plane(Q[a],m,P[a],w);plane(Q[b],m,P[a],w)}}
  const heap=new Heap(),consider=(a,b)=>{const S=Q[a].map((v,k)=>v+Q[b][k]),mid=P[a].map((v,k)=>(v+P[b][k])/2);let best=null;for(const p of[P[a],P[b],mid]){const c=cost(S,p);if(!best||c<best.c-1e-12)best={c,p}}
    heap.push({c:best.c,p:best.p.slice(),a,b,va:ver[a],vb:ver[b]})};
  for(const key of E.keys())consider(...key.split('_').map(Number));
  const all=T.flatMap(t=>t.v.map(i=>P[i])),size=Math.max(.01,...[0,1,2].map(k=>all.reduce((m,p)=>Math.max(m,p[k]),-1e9)-all.reduce((m,p)=>Math.min(m,p[k]),1e9)));
  let live=start;const target=Math.max(4,Math.floor(start*keep)),limit=keep>=1?Math.pow(size*.001,4):Infinity;
  while(heap.a.length){if(keep<1&&live<=target)break;const e=heap.pop();if(e.va!==ver[e.a]||e.vb!==ver[e.b])continue;if(e.c>limit)break;const{a,b,p}=e;
    /* no se permite que un triángulo se voltee */
    let bad=false,gone=0;for(const i of new Set([...VT[a],...VT[b]])){const t=T[i];if(t.v.includes(a)&&t.v.includes(b)){gone++;continue}
      const o=t.v.map(j=>P[j]),n0=norm(cross(sub(o[1],o[0]),sub(o[2],o[0]))),q=t.v.map(j=>j===a||j===b?p:P[j]),n1=norm(cross(sub(q[1],q[0]),sub(q[2],q[0])));if(n0&&(!n1||dot(n0,n1)<.3)){bad=true;break}}
    if(bad||!gone)continue;
    P[a]=p;for(let k=0;k<10;k++)Q[a][k]+=Q[b][k];ver[a]++;ver[b]++;
    for(const i of[...VT[b]]){const t=T[i];if(t.v.includes(a)){t.dead=true;live--;for(const j of t.v)VT[j].delete(i)}else{t.v[t.v.indexOf(b)]=a;VT[a].add(i)}}VT[b].clear();
    const near=new Set();for(const i of VT[a])for(const j of T[i].v)if(j!==a)near.add(j);for(const j of near)consider(a,j)}
  const used=new Map(),V=[],F=[];for(const t of T)if(!t.dead){const v=t.v.map(i=>{let j=used.get(i);if(j===undefined){j=V.push(P[i].map(f5))-1;used.set(i,j)}return j});F.push(Object.assign({v,c:t.c.slice()},t.t?{t:t.t}:{}))}
  return{verts:V,faces:F,before:start,after:F.length}}
const count=o=>triData(o).P.length/9;
const chosen=()=>{const L=objs.filter(o=>marks.has(o.id));const S=L.length?L:objs[sel]?[objs[sel]]:objs;return S.filter(o=>!o.hidden&&!o.txt&&!o.fx)};
function run(keep,list){const L=list||chosen();let a=0,b=0;
  for(const o of L){const before=count(o);let n=before;
    if(o.round>0&&(o.det||2)>1){o.det=1;n=count(o)}
    /* una pieza redondeada se deja suave si ya bajó lo suficiente */
    if(!(o.round>0&&n<=before*Math.max(keep,.3))){const m=o.round>0?(()=>{const d=triData(o),V=[],F=[];for(let i=0;i<d.P.length/9;i++){const g=d.G.find(g=>i*3>=g.start&&i*3<g.start+g.count),base=V.length;for(let k=0;k<3;k++)V.push(d.P.slice(i*9+k*3,i*9+k*3+3));
            F.push({v:[base,base+1,base+2],c:g&&g.t?g.c:o.faces[0].c,t:g&&g.t||undefined})}return{V,F}})():{V:o.verts,F:o.faces};
      const r=simplify(m.V,m.F,o.round>0?Math.min(1,keep*before/Math.max(1,n/1)):keep);
      if(r.faces.length&&r.after<n){o.verts=r.verts;o.faces=r.faces;o.round=0;delete o.px}}
    rebuild(o);a+=before;b+=count(o)}
  if(a){selFace=-1;refresh();commit()}return{before:a,after:b}}
let pan,btn;
const total=()=>chosen().reduce((s,o)=>s+count(o),0);
function draw(msg){$g('rdN').textContent=msg||total().toLocaleString('es')+' triángulos'}
function toggle(v){pan.hidden=!v;btn.classList.toggle('on',v);if(v)draw()}
function init(){const st=document.createElement('style');st.textContent='#rdPan{position:fixed;left:86px;top:64px;z-index:56;width:220px;display:flex;flex-direction:column;gap:7px;padding:12px;background:#24212b;border:1px solid #3a3546;border-radius:12px;color:#ece9f4;font:13px Inter,system-ui,sans-serif}#rdPan[hidden]{display:none}#rdPan button{font:700 12.5px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:8px;padding:9px;cursor:pointer;margin:0;width:auto;height:auto}#rdN{color:#ffe14d;font-weight:700}';document.head.appendChild(st);
  pan=document.createElement('div');pan.id='rdPan';pan.hidden=true;
  pan.innerHTML='<b>🔻 Reducir triángulos</b><span id="rdN"></span><button data-k="1">Sin cambiar la forma</button><button data-k="0.7">Un poco (70 %)</button><button data-k="0.5">A la mitad</button><button data-k="0.25">Muy liviano (25 %)</button><button id="rdX">✕ Cerrar</button>';
  document.body.appendChild(pan);
  pan.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{draw('Calculando…');setTimeout(()=>{const r=run(+b.dataset.k);draw(r.before.toLocaleString('es')+' → '+r.after.toLocaleString('es'))},20)});
  $g('rdX').onclick=()=>toggle(false);
  addEventListener('pointerup',e=>{if(!pan.hidden&&e.target===$g('gl'))setTimeout(()=>draw(),60)});
  btn=document.createElement('button');btn.id='tRed';btn.textContent='🔻 Reducir';btn.onclick=()=>toggle(pan.hidden);$g('tbar').appendChild(btn)}
window.GRReduce={init,simplify,run,toggle,count};
})();
