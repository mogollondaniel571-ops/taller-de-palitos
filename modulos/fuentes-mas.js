/* Creador de fuentes: mano alzada, autocompletar, transformar, duplicar trazo, estrella y corazón, ver todas */
(()=>{
const S=(s,...p)=>{const closed=s<0;return{n:p.map(q=>({x:Math.round(q[0]),y:Math.round(q[1])})),c:p.map(()=>null),closed,s:Math.abs(s)===2?0:1}};
const L=(...p)=>S(2,...p),C=(...p)=>S(1,...p),O=(cx,cy,rx,ry)=>{const a=[];for(let i=0;i<8;i++){const t=i*Math.PI/4-Math.PI/2;a.push([cx+Math.cos(t)*rx,cy+Math.sin(t)*ry])}return S(-1,...a)};
const g=(w,...strokes)=>({w,strokes});
/* minúsculas (altura 330–750), números (150–750) y signos */
function base(){const panza=x=>O(x,540,170,210),dot=(x,y)=>L([x,y]);return{
a:g(520,panza(240),L([410,330],[410,750])),b:g(520,L([90,150],[90,750]),O(270,540,180,210)),c:g(480,C([400,390],[270,330],[90,450],[90,630],[270,750],[400,690])),
d:g(520,panza(240),L([410,150],[410,750])),e:g(500,L([90,540],[410,540]),C([410,540],[370,380],[240,330],[90,460],[90,620],[250,750],[400,690])),
f:g(360,C([290,170],[190,150],[150,250],[150,450]),L([150,440],[150,750]),L([70,370],[270,370])),
g:g(520,panza(240),C([410,330],[410,850],[320,940],[120,920])),h:g(500,L([90,150],[90,750]),C([90,460],[240,330],[390,400],[400,520]),L([400,520],[400,750])),
i:g(220,L([110,350],[110,750]),dot(110,220)),j:g(280,C([180,350],[180,860],[120,940],[40,920]),dot(180,220)),
k:g(460,L([90,150],[90,750]),L([380,340],[90,590]),L([190,510],[390,750])),l:g(220,L([110,150],[110,750])),
m:g(720,L([90,330],[90,750]),C([90,430],[210,330],[350,390],[360,500]),L([360,500],[360,750]),C([360,430],[480,330],[620,390],[630,500]),L([630,500],[630,750])),
n:g(500,L([90,330],[90,750]),C([90,460],[240,330],[390,400],[400,520]),L([400,520],[400,750])),o:g(520,O(260,540,180,210)),
p:g(520,L([90,330],[90,950]),O(270,540,180,210)),q:g(520,panza(240),L([410,330],[410,950])),r:g(380,L([90,330],[90,750]),C([90,470],[210,340],[340,370])),
s:g(440,C([360,380],[230,330],[90,420],[220,530],[360,640],[230,750],[80,690])),t:g(360,L([150,200],[150,640]),C([150,640],[190,740],[300,730]),L([70,360],[280,360])),
u:g(500,L([90,330],[90,560]),C([90,560],[120,700],[250,750],[400,650]),L([400,330],[400,750])),v:g(480,L([70,330],[240,750],[410,330])),
w:g(700,L([60,330],[190,750],[350,430],[510,750],[640,330])),x:g(460,L([80,330],[380,750]),L([380,330],[80,750])),
y:g(480,L([70,330],[250,750]),L([420,330],[180,950])),z:g(440,L([80,330],[360,330],[80,750],[360,750])),
0:g(580,O(290,450,200,300)),1:g(420,L([100,270],[250,150],[250,750]),L([110,750],[390,750])),
2:g(520,C([100,270],[260,150],[420,270],[370,430],[200,590]),L([200,590],[90,750],[440,750])),
3:g(520,C([100,230],[260,150],[420,270],[350,410],[220,450]),C([220,450],[400,480],[430,640],[280,750],[90,680])),
4:g(540,L([360,750],[360,150],[80,560],[470,560])),5:g(520,L([410,150],[130,150],[110,430]),C([110,430],[280,370],[430,480],[410,660],[260,750],[90,690])),
6:g(540,C([380,170],[200,260],[100,500],[120,650]),O(280,590,165,160)),7:g(500,L([80,150],[430,150],[190,750])),
8:g(540,O(270,290,140,140),O(270,590,170,160)),9:g(540,O(260,310,165,160),C([425,300],[420,500],[320,690],[160,740])),
'.':g(220,dot(110,740)),',':g(220,L([130,720],[90,840])),':':g(220,dot(110,430),dot(110,740)),';':g(220,dot(120,430),L([130,720],[90,840])),
'-':g(360,L([70,500],[290,500])),'!':g(240,L([120,150],[120,580]),dot(120,740)),'?':g(500,C([90,270],[250,150],[410,270],[350,420],[250,480],[250,580]),dot(250,740)),
'¡':g(240,dot(120,360),L([120,520],[120,940])),'¿':g(500,C([410,830],[250,950],[90,830],[150,680],[250,620],[250,520]),dot(250,360))}}
const copia=o=>JSON.parse(JSON.stringify(o));
const tilde=(x,y)=>L([x-45,y+75],[x+55,y-10]);
function autocompletar(){
  pushH();const B=base();let n=0;
  const pon=(ch,d)=>{if(!drawn(ch)&&d){F.glyphs[ch]=copia(d);n++}};
  const def=defaultGlyphs();for(const ch of UP)pon(ch,def[ch]);
  for(const ch in B)pon(ch,B[ch]);
  for(const[con,sin]of[['Á','A'],['É','E'],['Í','I'],['Ó','O'],['Ú','U'],['á','a'],['é','e'],['í','i'],['ó','o'],['ú','u']]){
    if(drawn(con))continue;const d=copia(F.glyphs[sin]),may=sin===sin.toUpperCase();
    if(sin==='i')d.strokes=d.strokes.filter(s=>s.n.length>1);d.strokes.push(tilde(d.w/2,may?20:195));pon(con,d)}
  for(const[con,sin]of[['Ñ','N'],['ñ','n']]){if(drawn(con))continue;const d=copia(F.glyphs[sin]),y=sin==='N'?60:230,m=d.w/2;d.strokes.push(C([m-110,y+20],[m-45,y-35],[m+45,y+20],[m+110,y-35]));pon(con,d)}
  for(const[id,k]of[['cNum','num'],['cLow','low'],['cExt','ext']]){$(id).checked=true;sets[k]=true}
  renderList();syncUI();changedAll();hint(n?'✨ '+n+' letras nuevas':'✨ Ya estaban todas')}
const hint=t=>{$('hint').textContent=t};
/* transformar el trazo elegido, o la letra entera */
function transformar(k){
  const gl=G(cur),L_=sel&&gl.strokes.includes(sel.st)?[sel.st]:gl.strokes;if(!L_.length)return hint('Esta letra está vacía');pushH();ps=null;
  const P=L_.flatMap(s=>s.n),xs=P.map(p=>p.x),ys=P.map(p=>p.y),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  const rot=a=>(x,y)=>{const c=Math.cos(a),s=Math.sin(a);return[cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c]},esc=(a,b)=>(x,y)=>[cx+(x-cx)*a,cy+(y-cy)*b];
  const fn={mas:esc(1.1,1.1),menos:esc(1/1.1,1/1.1),ancho:esc(1.1,1),angosto:esc(1/1.1,1),izq:rot(-Math.PI/12),der:rot(Math.PI/12),volteo:esc(1,-1),centro:(x,y)=>[x+gl.w/2-cx,y]}[k];
  const m=p=>{if(!p)return null;const[x,y]=fn(p.x,p.y);return{x:Math.round(x),y:Math.round(y)}};
  for(const s of L_){s.n=s.n.map(m);s.c=s.c.map(m)}changed()}
function duplicar(){const gl=G(cur),st=sel&&gl.strokes.includes(sel.st)?sel.st:gl.strokes[gl.strokes.length-1];if(!st)return hint('Esta letra está vacía');
  pushH();ps=null;const d=copia(st),m=p=>p&&{x:p.x+50,y:p.y+30};d.n=d.n.map(m);d.c=d.c.map(m);gl.strokes.push(d);setTool('move');sel={st:d,i:-1};changed()}
function figura(k){const gl=G(cur),cx=gl.w/2,r=Math.min(gl.w*.4,280);pushH();ps=null;let st;
  if(k==='estrella'){const p=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;p.push([cx+Math.cos(a)*q,450+Math.sin(a)*q])}st=S(-2,...p)}
  else{const p=[];for(let i=0;i<14;i++){const t=i/14*Math.PI*2,x=16*Math.sin(t)**3,y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);p.push([cx+x*r/16,430-y*r/16])}st=S(-1,...p)}
  gl.strokes.push(st);changed()}
/* mano alzada: se dibuja y el trazo queda con pocos puntos, listo para editar */
let libre=null;
function simplificar(p,e){if(p.length<3)return p;const a=p[0],b=p[p.length-1];let m=0,k=0;for(let i=1;i<p.length-1;i++){const d=distSeg(p[i],a,b);if(d>m){m=d;k=i}}
  return m>e?simplificar(p.slice(0,k+1),e).slice(0,-1).concat(simplificar(p.slice(k),e)):[a,b]}
function manoAlzada(){
  cv.addEventListener('pointerdown',e=>{if(tool!=='free'||e.button!==0||space)return;e.stopImmediatePropagation();cv.setPointerCapture(e.pointerId);pushH();const p=toG(e);libre={pts:[p],st:{n:[p],c:[null],closed:false,s:0}};G(cur).strokes.push(libre.st);changed()},true);
  cv.addEventListener('pointermove',e=>{if(!libre)return;e.stopImmediatePropagation();const p=toG(e),u=libre.pts[libre.pts.length-1];if(dist(p,u)<6)return;libre.pts.push(p);libre.st.n=libre.pts.slice();libre.st.c=libre.pts.map(()=>null);draw()},true);
  const fin=e=>{if(!libre)return;e.stopImmediatePropagation();const st=libre.st;let p=libre.pts;libre=null;
    const cerrado=p.length>6&&dist(p[0],p[p.length-1])<45;
    if(cerrado){const k=Math.floor(p.length/2);p=simplificar(p.slice(0,k+1),11).slice(0,-1).concat(simplificar(p.slice(k),11)).slice(0,-1)}else p=simplificar(p,11);
    st.n=p.map(q=>({x:Math.round(q.x),y:Math.round(q.y)}));st.c=st.n.map(()=>null);st.closed=cerrado&&st.n.length>=3;st.s=st.n.length>2?1:0;changed()};
  cv.addEventListener('pointerup',fin,true);cv.addEventListener('pointercancel',fin,true)}
function verTodas(){const v=document.createElement('div');v.id='fmTodas';const chars=Object.keys(F.glyphs).filter(drawn),orden=[...UP,...LOW,...NUM,...EXT];chars.sort((a,b)=>orden.indexOf(a)-orden.indexOf(b));
  v.innerHTML='<div><header><b>🔠 '+chars.length+' letras</b><button type="button" data-x>✕ Cerrar</button></header><section></section></div>';const s=v.querySelector('section');
  for(const ch of chars){const gl=F.glyphs[ch],b=document.createElement('button'),c=document.createElement('canvas'),x=c.getContext('2d');b.type='button';c.width=110;c.height=120;const k=Math.min(110/gl.w,120/960)*.94;x.translate((110-gl.w*k)/2,-80*k);x.scale(k,k);strokeGlyph(x,gl);b.append(c,ch);
    b.onclick=()=>{cur=ch;sel=null;ps=null;if(LOW.includes(ch)){sets.low=$('cLow').checked=true}if(NUM.includes(ch)){sets.num=$('cNum').checked=true}if(EXT.includes(ch)){sets.ext=$('cExt').checked=true}renderList();syncUI();draw();v.remove()};s.appendChild(b)}
  v.querySelector('[data-x]').onclick=()=>v.remove();v.onpointerdown=e=>{if(e.target===v)v.remove()};document.body.appendChild(v)}
function paso(d){const l=curList(),i=l.indexOf(cur),t=tiles[l[(i+d+l.length)%l.length]];if(t)t.parentElement.click()}

const st=document.createElement('style');st.textContent='#fmBox{display:grid;grid-template-columns:1fr 1fr;gap:5px;flex:none}#fmBox button{font-weight:700}#fmBox .an{grid-column:1/3;background:var(--ac2);color:#111}#fmTodas{position:fixed;inset:0;z-index:2147481800;background:#0b0a0ecc;display:grid;place-items:center}#fmTodas>div{background:var(--p);border:1px solid var(--p3);border-radius:14px;padding:12px;width:min(900px,92vw);max-height:86vh;display:flex;flex-direction:column;gap:10px}#fmTodas header{display:flex;justify-content:space-between;align-items:center;font-size:16px}#fmTodas section{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:6px;background:var(--stage);border-radius:10px;padding:8px}#fmTodas section button{display:flex;flex-direction:column;align-items:center;padding:4px}#fmTodas canvas{width:70px;height:76px}';document.head.appendChild(st);
const box=(titulo,items)=>{const h=document.createElement('h4'),d=document.createElement('div');h.textContent=titulo;d.className='fmBox';d.id='fmBox';for(const[t,fn,cls]of items){const b=document.createElement('button');b.type='button';b.textContent=t;if(cls)b.className=cls;b.onclick=fn;d.appendChild(b)}return[h,d]};
const p=$('pLetra');
p.prepend(...box('Rápido',[['✨ Autocompletar',autocompletar,'an'],['◀ Anterior',()=>paso(-1)],['Siguiente ▶',()=>paso(1)],['🔠 Ver todas',verTodas],['⧉ Duplicar trazo',duplicar]]));
p.append(...box('Transformar',[['➕ Agrandar',()=>transformar('mas')],['➖ Achicar',()=>transformar('menos')],['↔ Ensanchar',()=>transformar('ancho')],['⇥ Estrechar',()=>transformar('angosto')],['↶ Girar',()=>transformar('izq')],['↷ Girar',()=>transformar('der')],['↕ Voltear',()=>transformar('volteo')],['◎ Centrar',()=>transformar('centro')]]),
  ...box('Figuras',[['⭐ Estrella',()=>figura('estrella')],['❤️ Corazón',()=>figura('corazon')]]));
const b=document.createElement('button');b.className='rb tool';b.dataset.t='free';b.dataset.nom='Mano';b.dataset.tip='Mano alzada';b.dataset.k='6';
b.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 17c3-9 6-9 7-4s3 6 5 1 4-7 6-6"/></svg>';b.setAttribute('aria-label','Mano alzada');b.onclick=()=>setTool('free');
document.querySelector('.rail .tool[data-t="pen"]').after(b);HINTS.free='';manoAlzada();
document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey)return;if(e.key==='6')setTool('free');if(e.key==='ArrowRight')paso(1);if(e.key==='ArrowLeft')paso(-1)});
})();
