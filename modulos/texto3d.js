/* Game Resources Creator: texto 3D con volumen, con las letras del sistema o las de la sección Fuentes. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),hint=t=>{$g('hint').textContent=t},f5=n=>+n.toFixed(5),EM=240,MINE='Mi letra';
let FONT=null;
/* la fuente activa de la sección Fuentes */
function readMine(){return new Promise(res=>{try{const r=indexedDB.open('gr-proyectos',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=()=>res(null);
  r.onsuccess=()=>{const db=r.result,get=k=>new Promise(ok=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)});
    get('fuentes:index').then(ix=>ix&&ix.active?get('fuentes:'+ix.active):null).then(s=>{db.close();let F=null;try{F=JSON.parse(s)}catch(_){}res(F&&F.glyphs?F:null)})}}catch(_){res(null)}})}
async function load(){FONT=await readMine();return FONT}
const glyphOf=ch=>{const g=FONT&&[ch,ch.toUpperCase(),ch.normalize('NFD')[0].toUpperCase()].map(c=>FONT.glyphs[c]).find(g=>g&&g.strokes.length);return g||null};
function trace(x,st){const n=st.n,k=n.length,cl=st.closed&&k>=3,gp=j=>cl?n[((j%k)+k)%k]:n[Math.max(0,Math.min(k-1,j))];x.beginPath();x.moveTo(n[0].x,n[0].y);
  for(let i=0;i<(cl?k:k-1);i++){const j=(i+1)%k,c=st.c[i];if(c)x.quadraticCurveTo(c.x,c.y,n[j].x,n[j].y);else if(st.s>0){const a=gp(i-1),b=n[i],d=gp(i+1),e=gp(i+2),t=st.s/6;
      x.bezierCurveTo(b.x+(d.x-a.x)*t,b.y+(d.y-a.y)*t,d.x-(e.x-b.x)*t,d.y-(e.y-b.y)*t,n[j].x,n[j].y)}else x.lineTo(n[j].x,n[j].y)}
  if(cl)x.closePath()}
/* dibuja una letra en blanco: devuelve la imagen, cuánto avanza y la altura de una mayúscula (en píxeles) */
function raster(ch,font){const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),pad=40;
  if(font===MINE){const g=glyphOf(ch);if(!g)return null;const k=EM/1000,w=(g.w+(g.l||0))*k;c.width=Math.ceil(w)+pad*2+EM*.4;c.height=EM+pad*2;
    x.translate(pad,pad);x.scale(k,k);const t=Math.tan((FONT.skew||0)*Math.PI/180);if(t)x.transform(1,0,-t,1,t*750,0);x.translate(g.l||0,0);
    x.lineWidth=Math.max(FONT.grosor||70,30);x.lineCap=FONT.caps||'round';x.lineJoin=x.lineCap==='round'?'round':'miter';x.miterLimit=4;x.strokeStyle=x.fillStyle='#fff';
    for(const st of g.strokes){if(st.n.length===1){x.beginPath();x.arc(st.n[0].x,st.n[0].y,x.lineWidth/2,0,7);x.fill();continue}trace(x,st);x.stroke()}
    return{c,adv:w,x0:pad,base:pad+750*k,cap:600*k}}
  const f='900 '+EM+'px "'+font+'", sans-serif';x.font=f;const w=x.measureText(ch).width;c.width=Math.ceil(w)+pad*2;c.height=Math.ceil(EM*1.5);x.font=f;x.fillStyle='#fff';x.textBaseline='alphabetic';x.fillText(ch,pad,EM*1.1);
  return{c,adv:w,x0:pad,base:EM*1.1,cap:EM*.72}}
/* contorno de lo pintado: bordes entre pixeles llenos y vacíos, unidos en vueltas cerradas */
function contours(c){const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>127;
  const next=new Map(),K=(x,y)=>y*(W+1)+x,add=(a,b,e,f)=>{const k=K(a,b);let l=next.get(k);if(!l)next.set(k,l=[]);l.push([e,f])};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(on(x,y)){if(!on(x,y-1))add(x+1,y,x,y);if(!on(x-1,y))add(x,y,x,y+1);if(!on(x,y+1))add(x,y+1,x+1,y+1);if(!on(x+1,y))add(x+1,y+1,x+1,y)}
  const loops=[];for(const[k,l]of next){while(l.length){const start=[k%(W+1),Math.floor(k/(W+1))],L=[start];let p=l.pop();
      while(p&&(p[0]!==start[0]||p[1]!==start[1])){L.push(p);const q=next.get(K(p[0],p[1]));p=q&&q.pop()}if(L.length>7)loops.push(L)}}
  return loops}
/* quita los escalones: Ramer–Douglas–Peucker en una vuelta cerrada */
function simplify(L,eps){const rdp=P=>{if(P.length<3)return P;const a=P[0],b=P[P.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;let m=0,at=0;
    for(let i=1;i<P.length-1;i++){const v=Math.abs((P[i][0]-a[0])*dy-(P[i][1]-a[1])*dx)/l;if(v>m){m=v;at=i}}return m>eps?rdp(P.slice(0,at+1)).slice(0,-1).concat(rdp(P.slice(at))):[a,b]};
  let far=0,best=0;L.forEach((p,i)=>{const v=(p[0]-L[0][0])**2+(p[1]-L[0][1])**2;if(v>best){best=v;far=i}});
  return rdp(L.slice(0,far+1)).slice(0,-1).concat(rdp(L.slice(far).concat([L[0]])).slice(0,-1))}
const area=L=>L.reduce((s,p,i)=>{const q=L[(i+1)%L.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2;
const inside=(p,L)=>{let c=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const a=L[i],b=L[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
/* una letra con volumen: caras de delante, de atrás y los costados */
function solid(loops,depth,front,side){const verts=[],faces=[],z=depth/2;
  const outers=loops.filter(l=>area(l)>0).map(l=>({o:l,h:[]})),holes=loops.filter(l=>area(l)<0);
  for(const h of holes){const m=[(h[0][0]+h[1][0])/2,(h[0][1]+h[1][1])/2],host=outers.filter(q=>inside(m,q.o)).sort((a,b)=>area(a.o)-area(b.o))[0];if(host)host.h.push(h)}
  for(const s of outers){const rings=[s.o,...s.h],base=verts.length,all=rings.flat(),n=all.length;
    for(const p of all)verts.push([f5(p[0]),f5(p[1]),f5(z)]);for(const p of all)verts.push([f5(p[0]),f5(p[1]),f5(-z)]);
    const V2=r=>r.map(p=>new THREE.Vector2(p[0],p[1]));
    for(let t of THREE.ShapeUtils.triangulateShape(V2(s.o),s.h.map(V2))){const[a,b,c]=t.map(i=>all[i]);if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0)t=[t[0],t[2],t[1]];
      faces.push({v:t.map(i=>base+i),c:front.slice()},{v:[t[0],t[2],t[1]].map(i=>base+n+i),c:side.slice()})}
    let k=0;for(const r of rings){for(let i=0;i<r.length;i++){const a=base+k+i,b=base+k+(i+1)%r.length;faces.push({v:[a+n,b+n,b,a],c:side.slice()})}k+=r.length}}
  return{verts,faces}}
/* arma las letras sin ponerlas: [{ch,x,y,a,verts,faces}] con x,y el centro y a el giro por la curva */
function build(text,o){const out=[];const lines=String(text).split('\n').slice(0,4);
  lines.forEach((line,li)=>{let pen=0;const row=[];let prev='';
    for(const ch of line.slice(0,30)){if(ch===' '){pen+=o.size*.5;prev='';continue}const r=raster(ch,o.font);if(!r){pen+=o.size*.6;continue}
      const k=o.size/r.cap,kern=o.font===MINE&&FONT.kern&&FONT.kern[prev+ch]||0;pen+=kern*EM/1000*k;
      const loops=contours(r.c).map(l=>simplify(l,1.7).map(p=>[pen+(p[0]-r.x0)*k,(r.base-p[1])*k])).filter(l=>l.length>2);
      /* al voltear el eje Y las vueltas cambian de sentido: fuera = positivo */
      const big=loops.slice().sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)))[0];if(big&&area(big)<0)loops.forEach(l=>l.reverse());
      if(loops.length){const all=loops.flat(),cx=(Math.min(...all.map(p=>p[0]))+Math.max(...all.map(p=>p[0])))/2,cy=(Math.min(...all.map(p=>p[1]))+Math.max(...all.map(p=>p[1])))/2;
        const s=solid(loops.map(l=>l.map(p=>[p[0]-cx,p[1]-cy])),o.depth,o.color,o.side);row.push({ch,x:cx,y:cy,...s})}
      pen+=r.adv*k+o.size*.04;prev=ch}
    const mid=pen/2,R=o.bend?pen/(Math.abs(o.bend)*Math.PI):0,dir=Math.sign(o.bend);
    for(const q of row){q.x-=mid;q.y+=(lines.length-1-li)*o.size*1.35;q.a=0;
      if(R){const t=q.x/R,dy=q.y;q.a=-t*dir;q.x=Math.sin(t)*(R+dy*dir);q.y=dir*((R+dy*dir)*Math.cos(t)-R)}out.push(q)}});
  return out}
async function create(){const s=$g('txS').value.trim();if(!s)return hint('Escribe algo primero');const font=$g('txF').value;
  if(font===MINE){if(!await load())return hint('Todavía no hay letras en Fuentes')}else if(document.fonts)await document.fonts.load('900 40px "'+font+'"').catch(()=>{});
  const size=+$g('txT').value*2,color=hex2c($g('txC').value),side=$g('txL').checked?hex2c($g('txLC').value):color.map(v=>v*.7);
  const L=build(s,{font,size,depth:size*+$g('txD').value,bend:+$g('txK').value,color,side});if(!L.length)return hint('Esas letras no están dibujadas');
  const host=objs[sel],low=Math.min(...L.map(q=>q.y+Math.min(...q.verts.map(v=>v[1]))));
  let at=[0,0,0];if(host){const B=boxOf(host.g&&!host.rig?objs.filter(o=>o.g===host.g):[host]);at=[B.c[0],B.mx[1]+.05,B.c[2]]}else if(objs.length){const B=boxOf(objs.filter(o=>!o.hidden));at=[B.c[0],0,B.mx[2]+size]}
  const g=uid++,title=s.replace(/\s+/g,' ').slice(0,24);
  const made=L.map(q=>{const c=Math.cos(q.a),n=Math.sin(q.a);return addObj({type:'cube',pos:[at[0]+q.x,at[1]+q.y-low,at[2]].map(f5),verts:q.verts.map(([x,y,z])=>[f5(x*c-y*n),f5(x*n+y*c),z]),faces:q.faces,nm:q.ch,g:L.length>1?g:undefined})});
  if(made.length>1)groups[g]=title;solo=null;marks=new Set(made.map(o=>o.id));sel=objs.indexOf(made[0]);selFace=-1;setTool('move');refresh();commit();hint('🧊 '+title)}
/* se añade al panel de Texto */
function init(){const pan=$g('txPan'),sel_=$g('txF'),up=$g('txUp');if(!pan)return;
  const op=document.createElement('option');op.textContent=MINE;sel_.appendChild(op);sel_.addEventListener('change',()=>{if(sel_.value===MINE)load()});
  const box=document.createElement('div');box.style.cssText='display:flex;flex-direction:column;gap:7px;border-top:1px solid #3a3546;padding-top:7px';
  box.innerHTML='<b>🧊 En 3D</b><label>Grosor<input id="txD" type="range" min="0.1" max="1" step="0.05" value="0.35"></label><label>Curva<input id="txK" type="range" min="-1" max="1" step="0.1" value="0"></label><button id="tx3d">🧊 Crear texto 3D</button>';
  pan.insertBefore(box,$g('txX'));$g('tx3d').onclick=create;load()}
window.GRText3D={init,build,create,load,MINE,glyph:ch=>glyphOf(ch),font:()=>FONT};
})();
