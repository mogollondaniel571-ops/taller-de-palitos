/* Game Resources Creator: huesos para cualquier modelo, posar, y rigs R6/R15 de Roblox. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),I=()=>new THREE.Quaternion(),Q=a=>a?new THREE.Quaternion(...a):I(),qa=q=>q.normalize().toArray().map(n=>+n.toFixed(6)),f5=n=>+n.toFixed(5);
let on=false,tab='join',axis='view',manual=false,first=null,movej=false,cur=null,drag=null,pan,svg,btn,raf=0,last='';
const hint=t=>{$g('hint').textContent=t};
const byId=id=>objs.find(o=>o.id===id);
const parentOf=o=>o.rig&&o.rig.p?objs.find(q=>q.rig&&q.rig.k===o.rig.k&&q.rig.n===o.rig.p):null;
const kids=o=>o.rig?objs.filter(q=>q!==o&&q.rig&&q.rig.k===o.rig.k&&q.rig.p===o.rig.n):[];
function tree(o){const L=[o],seen=new Set(L);for(let i=0;i<L.length;i++)for(const c of kids(L[i]))if(!seen.has(c)){seen.add(c);L.push(c)}return L}
const depth=o=>{let n=0,s=new Set();while((o=parentOf(o))&&!s.has(o)){s.add(o);n++}return n};
const skeleton=k=>objs.filter(o=>o.rig&&o.rig.k===k).sort((a,b)=>depth(a)-depth(b));
const joint=o=>V3(o.pos).add(V3(o.rig.j));
/* los giros y cambios de tamaño de toda la pieza arrastran también sus huesos */
function xform(r,m,f){if(m){r.j=V3(r.j).applyQuaternion(m).toArray().map(f5);r.q=qa(m.clone().multiply(Q(r.q)));if(!r.p)r.base=qa(m.clone().multiply(Q(r.base)))}if(f)r.j=r.j.map((n,a)=>f5(n*f[a]));return r}
/* gira una pieza y todo lo que cuelga de ella alrededor de su articulación */
function rotate(list,J,m){for(const d of list){d.pos=V3(d.pos).sub(J).applyQuaternion(m).add(J).toArray().map(f5);d.verts=d.verts.map(v=>V3(v).applyQuaternion(m).toArray().map(f5));if(d.pv)d.pv=V3(d.pv).applyQuaternion(m).toArray().map(f5);
    d.rig.j=V3(d.rig.j).applyQuaternion(m).toArray().map(f5);d.rig.q=qa(m.clone().multiply(Q(d.rig.q)));rebuild(d)}}

/* ---------- crear huesos ---------- */
const bb=o=>boxOf([o]);
const gap=(a,b)=>Math.hypot(...[0,1,2].map(i=>Math.max(0,a.mn[i]-b.mx[i],b.mn[i]-a.mx[i])));
const vol=b=>b.s[0]*b.s[1]*b.s[2];
/* dónde va la articulación entre dos piezas: en la zona de contacto, y en la punta si la pieza es larga */
function contact(p,c){const A=bb(p),B=bb(c),over=[0,1,2].map(i=>Math.min(A.mx[i],B.mx[i])-Math.max(A.mn[i],B.mn[i])),J=[0,1,2].map(i=>(Math.max(A.mn[i],B.mn[i])+Math.min(A.mx[i],B.mx[i]))/2);
  const axisC=over.indexOf(Math.min(...over)),long=B.s.indexOf(Math.max(...B.s)),thin=Math.min(...B.s);
  if(long!==axisC&&B.s[long]>thin*1.6&&over[long]>B.s[long]*.6){const top=long===1||B.c[long]<A.c[long];J[long]=top?B.mx[long]-thin/2:B.mn[long]+thin/2}
  return J}
const uniq=(k,base)=>{const used=new Set(objs.filter(o=>o.rig&&o.rig.k===k).map(o=>o.rig.n));let n=base,i=2;while(used.has(n))n=base+' '+i++;return n};
function setJoint(o,J){o.rig.j=J.map((v,a)=>f5(v-o.pos[a]))}
function solo_(o,k,name){o.rig={k,n:uniq(k,name),p:null,q:[0,0,0,1],base:[0,0,0,1],j:[0,0,0]};setJoint(o,bb(o).c)}
/* auto-rig: la pieza más grande es el centro y las demás cuelgan de la que toquen */
function autoRig(L){if(L.length<2)return false;const k=uid++,B=new Map(L.map(o=>[o,bb(o)]));
  const root=L.slice().sort((a,b)=>vol(B.get(b))-vol(B.get(a)))[0],done=[root],left=L.filter(o=>o!==root),dep=new Map([[root,0]]);
  for(const o of L)delete o.rig;solo_(root,k,'Centro');let n=1;
  while(left.length){let best=null;for(const c of left)for(const p of done){const cost=Math.round(gap(B.get(p),B.get(c))*50)*10+dep.get(p)+1/(1+vol(B.get(p)));if(!best||cost<best.cost)best={c,p,cost}}
    const{c,p}=best;solo_(c,k,'Hueso '+n++);c.rig.p=p.rig.n;setJoint(c,contact(p,c));dep.set(c,dep.get(p)+1);done.push(c);left.splice(left.indexOf(c),1)}
  return true}
function chosen(){const o=objs[sel],free=q=>!q.hidden&&!q.lock;
  if(marks.size>1)return objs.filter(q=>marks.has(q.id)&&free(q));
  if(o&&o.g)return objs.filter(q=>q.g===o.g&&free(q));
  return objs.filter(free)}
function auto(){const L=chosen();if(!autoRig(L))return hint('Necesito al menos 2 piezas. Un modelo de una sola pieza pártelo primero con ⚡ Grietas → Partir');
  cur=L.find(o=>!o.rig.p).id;commit();refresh();hint('✨ Listo: '+(L.length-1)+' huesos. Pasa a 🕺 Posar y arrastra una pieza')}
function link(p,c){if(p===c)return hint('Toca una pieza distinta');
  if(c.rig&&tree(c).includes(p))return hint('Eso haría un círculo: esa pieza ya cuelga de la otra');
  if(!p.rig)solo_(p,uid++,'Centro');
  const sub=c.rig?tree(c):[c],k=p.rig.k;
  if(!c.rig)solo_(c,k,'Hueso');else{const names=sub.map(o=>[o,o.rig.n,o.rig.p]),map={};for(const o of sub)o.rig.k=-1;
    for(const[o,nm]of names){map[nm]=uniq(k,nm);o.rig.n=map[nm];o.rig.k=k}for(const[o,,pn]of names)if(o!==c)o.rig.p=map[pn]}
  c.rig.p=p.rig.n;setJoint(c,contact(p,c));cur=c.id;commit();hint('🔗 Unidas. Toca otra pieza principal para seguir')}
function unlink(){const o=byId(cur);if(!o||!o.rig)return hint('Toca primero la pieza que quieres soltar');
  if(!o.rig.p){for(const q of skeleton(o.rig.k))delete q.rig;hint('Quité todo el esqueleto')}else{const sub=tree(o),k=uid++;delete o.rig.poses;o.rig.p=null;o.rig.base=o.rig.q.slice();for(const q of sub)q.rig.k=k;if(sub.length<2)delete o.rig;hint('✂ Pieza suelta')}
  commit();refresh()}

/* ---------- poses ---------- */
function applyPose(k,L){for(const o of skeleton(k)){const p=parentOf(o),target=(p?Q(p.rig.q):Q(o.rig.base)).multiply(Q(L[o.rig.n])),m=target.multiply(Q(o.rig.q).invert()).normalize();
    if(Math.abs(m.w)<.9999999)rotate(tree(o),joint(o),m)}}
function localPose(k){const L={};for(const o of skeleton(k)){const p=parentOf(o);L[o.rig.n]=qa((p?Q(p.rig.q):Q(o.rig.base)).invert().multiply(Q(o.rig.q)))}return L}
const curSkel=()=>{const o=byId(cur);if(o&&o.rig)return o.rig.k;const r=objs.find(q=>q.rig);return r?r.rig.k:null};
const rootOf=k=>skeleton(k)[0];
function resetPose(){const k=curSkel();if(k===null)return hint('Todavía no hay huesos');applyPose(k,{});commit();refresh();hint('↺ Pose inicial')}
function savePose(){const k=curSkel();if(k===null)return hint('Todavía no hay huesos');const r=rootOf(k).rig;r.poses=r.poses||[];if(r.poses.length>=12)r.poses.shift();r.poses.push(localPose(k));commit();ui();hint('💾 Pose guardada')}

/* ---------- ratón y dedo ---------- */
function down(e){if(tab==='pose'){ndc(e);const h=hitObj();if(!h||!h.o.rig)return false;const o=h.o,list=tree(o),J=joint(o),s=scr(J);cur=o.id;
    drag={o,list,J,sx:e.clientX,sy:e.clientY,s,a:Math.atan2(e.clientY-s.y,e.clientX-s.x),sum:0,done:0,moved:0,near:Math.hypot(e.clientX-s.x,e.clientY-s.y)<18};ui();return true}
  return false}
function move(e){const g=drag;if(!g)return;g.moved=Math.max(g.moved,Math.hypot(e.clientX-g.sx,e.clientY-g.sy));if(g.moved<5)return;
  const view=cam.position.clone().sub(g.J).normalize(),dir=axis==='view'?view:V3(axis==='x'?[1,0,0]:axis==='y'?[0,1,0]:[0,0,1]),facing=view.dot(dir);let ang;
  if(Math.abs(facing)>.5&&!g.near){const a=Math.atan2(e.clientY-g.s.y,e.clientX-g.s.x);let d=a-g.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;g.a=a;g.sum-=d*Math.sign(facing);ang=g.sum}
  else{const t=scr(g.J.clone().add(dir)).sub(scr(g.J));let px=-t.y,py=t.x;const l=Math.hypot(px,py);if(l<8){px=1;py=0}else{px/=l;py/=l}ang=((e.clientX-g.sx)*px+(e.clientY-g.sy)*py)*.012}
  const step=Math.PI/36,q=Math.round(ang/step)*step;if(Math.abs(q-g.done)<1e-6)return;
  rotate(g.list,g.J,new THREE.Quaternion().setFromAxisAngle(dir,q-g.done));g.done=q;last='';hint(g.o.rig.n+': '+Math.round(q*180/Math.PI)+'°')}
function end(){const g=drag;drag=null;if(!g)return;sel=objs.indexOf(g.o);marks=new Set([g.o.id]);if(g.done)commit();refresh();hint(g.done?'🕺 Sigue posando · 💾 Guardar pose para no perderla':'🦴 '+g.o.rig.n)}
function tap(h){const o=h.o;if(manual){if(!first||!byId(first)){first=o.id;cur=o.id;hint('Ahora toca la pieza que va a colgar de esa')}else{link(byId(first),o);first=null;refresh()}}else{cur=o.id;hint(o.rig?'🦴 '+o.rig.n+(o.rig.p?' (cuelga de '+o.rig.p+')':' (centro)'):'Esta pieza no tiene hueso todavía')}
  sel=objs.indexOf(o);marks=new Set([o.id]);refresh()}

/* ---------- líneas y puntos ---------- */
function draw(){if(!on)return;const key=cam.position.toArray().join()+cam.quaternion.toArray().join()+innerWidth+innerHeight+cur+first+movej+objs.map(o=>o.rig?o.pos.join()+o.rig.j.join()+o.rig.p:'').join('|');
  if(key===last)return;last=key;let lines='',dots='';const P=v=>{const s=scr(v);return[s.x.toFixed(1),s.y.toFixed(1)]};
  for(const o of objs){if(!o.rig||o.hidden)continue;const j=P(joint(o)),p=parentOf(o),ch=kids(o),sel_=o.id===cur?' sel':'';
    if(p){const a=P(joint(p));lines+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+j[0]+'" y2="'+j[1]+'"/>'}
    if(!ch.length){const c=P(V3(bb(o).c));lines+='<line x1="'+j[0]+'" y1="'+j[1]+'" x2="'+c[0]+'" y2="'+c[1]+'"/>'}
    dots+='<circle class="'+(p?'':'root')+sel_+'" data-id="'+o.id+'" cx="'+j[0]+'" cy="'+j[1]+'" r="'+(o.id===cur?8:6)+'"/>'}
  svg.innerHTML=lines+dots}
function loop(){cancelAnimationFrame(raf);const f=()=>{if(!on)return;draw();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}

/* ---------- menú ---------- */
function ui(){if(!pan)return;pan.hidden=!on;svg.style.display=on?'':'none';btn.classList.toggle('on',on);$g('tbar').classList.toggle('bn',on);if(!on)return;
  pan.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));pan.querySelectorAll('[data-of]').forEach(e=>e.hidden=e.dataset.of!==tab);
  pan.querySelectorAll('[data-ax]').forEach(b=>b.classList.toggle('on',b.dataset.ax===axis));$g('hsManual').classList.toggle('on',manual);$g('hsMoveJ').classList.toggle('on',movej);svg.classList.toggle('edit',movej&&tab==='join');
  const k=curSkel(),poses=k===null?[]:rootOf(k).rig.poses||[];$g('hsPoses').innerHTML=poses.map((p,i)=>'<button data-pose="'+i+'">Pose '+(i+1)+'</button>').join('');
  $g('hsPoses').querySelectorAll('button').forEach(b=>b.onclick=()=>{applyPose(k,poses[+b.dataset.pose]);commit();refresh();hint('Pose '+(+b.dataset.pose+1))})}
function setTab(t){tab=t;manual=false;first=null;movej=false;last='';ui();hint(t==='join'?'✨ Auto-rig pone los huesos solo · o únelos a mano':'Arrastra una pieza para girarla desde su hueso · arrastra el fondo para mirar alrededor')}
function off(){if(!on)return;on=false;drag=null;manual=false;first=null;movej=false;cancelAnimationFrame(raf);svg.innerHTML='';ui()}
function start(){if(!objs.some(o=>!o.hidden&&!o.lock))return hint('Primero crea un modelo, o pulsa 🤖 Roblox Rigs');
  if(window.GRCrack&&GRCrack.isOn())GRCrack.off();on=true;pivotMode=false;last='';if(faceTool()||tool!=='move')setTool('move');else refresh();loop();setTab(objs.some(o=>o.rig)?'pose':'join')}
const toggle=()=>{if(on){off();refresh()}else start()};

/* ---------- Roblox Rigs ---------- */
let rb=null,skin='gris';
const NOOB={Head:'#f5cd30',Torso:'#0d69ac',UpperTorso:'#0d69ac',LowerTorso:'#0d69ac',Arm:'#f5cd30',Hand:'#f5cd30',Leg:'#4b974b',Foot:'#4b974b'};
const colorOf=n=>skin==='gris'?'#a3a2a5':NOOB[n]||NOOB[Object.keys(NOOB).find(k=>n.endsWith(k))]||'#a3a2a5';
function rigParts(key,k){return GRRigData[key].map(d=>{const c=hex2c(colorOf(d.n));return{type:'cube',pos:d.c.slice(),verts:d.v.map(v=>v.slice()),faces:d.f.map(v=>({v:v.slice(),c:c.slice()})),rig:{k,n:d.n,p:d.p,q:[0,0,0,1],base:[0,0,0,1],j:d.j.slice()}}})}
function add(key){off();const all=GRChat.insert(rigParts(key,uid++),'Rig '+key,1);cur=all[0].id;rb.hidden=true;start();setTab('pose');return all}
/* lee un .obj (tu avatar exportado de Studio) */
function readObj(text,mtl){const col={};let m='';for(const l of(mtl||'').split('\n')){const p=l.trim().split(/\s+/);if(p[0]==='newmtl')m=p[1];if(p[0]==='Kd')col[m]='#'+p.slice(1,4).map(x=>Math.round(Math.max(0,Math.min(1,+x))*255).toString(16).padStart(2,'0')).join('')}
  const V=[],G=[];let cur_=null,mt='';const part=n=>{cur_={n,idx:new Map(),v:[],f:[],mt:new Set()};G.push(cur_)};
  for(const l of text.split('\n')){const p=l.trim().split(/\s+/);if(p[0]==='v')V.push([+p[1],+p[2],+p[3]]);else if(p[0]==='o'||p[0]==='g')part(p.slice(1).join(' '));else if(p[0]==='usemtl')mt=p[1];
    else if(p[0]==='f'){if(!cur_)part('Pieza');const f=[];for(const t of p.slice(1)){let i=parseInt(t,10);i=i<0?V.length+i:i-1;const v=V[i];if(!v)continue;const key=v.map(x=>x.toFixed(4)).join();let j=cur_.idx.get(key);if(j===undefined){j=cur_.v.push(v)-1;cur_.idx.set(key,j)}if(!f.includes(j))f.push(j)}
      if(f.length>2){cur_.f.push({v:f,c:hex2c(col[mt]||'#a3a2a5')});cur_.mt.add(mt)}}}
  return G.filter(g=>g.f.length).map(g=>{const mn=[0,1,2].map(a=>g.v.reduce((s,v)=>Math.min(s,v[a]),Infinity)),mx=[0,1,2].map(a=>g.v.reduce((s,v)=>Math.max(s,v[a]),-Infinity));
    return{name:g.n,mt:[...g.mt].join(),mn,mx,s:mx.map((v,a)=>v-mn[a]),c:mx.map((v,a)=>(v+mn[a])/2),v:g.v,f:g.f}}).filter(g=>!/baseplate|spawn/i.test(g.name+g.mt)&&Math.max(...g.s)<40)}
function clusters(G){const L=[];for(const g of G){const near=L.filter(c=>c.some(q=>gap(q,g)<.3)),merged=[g,...near.flat()];for(const c of near)L.splice(L.indexOf(c),1);L.push(merged)}return L}
/* si las piezas coinciden con R6 o R15, usa sus nombres y articulaciones exactos */
function match(C){for(const key of['R6','R15']){const T=GRRigData[key];if(C.length!==T.length)continue;const root=C.slice().sort((a,b)=>b.s[0]*b.s[1]*b.s[2]-a.s[0]*a.s[1]*a.s[2]);
    const low=Math.min(...C.map(g=>g.mn[1])),torso=C.reduce((a,g)=>a+g.c[0],0)/C.length,tz=C.reduce((a,g)=>a+g.c[2],0)/C.length,used=new Set(),names=new Map();let ok=true;
    for(const t of T){let best=null;for(const g of root){if(used.has(g))continue;const d=Math.hypot(-(g.c[0]-torso)-t.c[0],g.c[1]-low-t.c[1],-(g.c[2]-tz)-t.c[2]);if(!best||d<best.d)best={g,d}}if(!best||best.d>.45){ok=false;break}used.add(best.g);names.set(best.g,t)}
    if(ok)return{key,names}}
  return null}
function importObj(text,mtl){const G=readObj(text,mtl);if(!G.length)return hint('Ese archivo no trae ningún modelo');if(G.reduce((a,g)=>a+g.v.length,0)>60000)return hint('Ese modelo es demasiado pesado (más de 60.000 puntos)');
  off();const found=[];for(const C of clusters(G)){const k=uid++,hitT=match(C),low=Math.min(...C.map(g=>g.mn[1])),mid=C.reduce((a,g)=>a+g.c[0],0)/C.length,mz=C.reduce((a,g)=>a+g.c[2],0)/C.length;
    const parts=C.map(g=>{const t=hitT&&hitT.names.get(g),pos=[-(g.c[0]-mid),g.c[1]-low,-(g.c[2]-mz)].map(f5),o={type:'cube',pos,verts:g.v.map(v=>[-(v[0]-g.c[0]),v[1]-g.c[1],-(v[2]-g.c[2])].map(f5)),faces:g.f};
      if(t)o.rig={k,n:t.n,p:t.p,q:[0,0,0,1],base:[0,0,0,1],j:t.j.slice()};return o});
    const all=GRChat.insert(parts,hitT?'Rig '+hitT.key:'Avatar',1);if(!hitT)autoRig(all);cur=all[0].id;commit();found.push(hitT?hitT.key:'modelo de '+C.length+' piezas')}
  rb.hidden=true;refresh();start();hint('📥 Importado: '+found.join(' y '))}
async function files(list){const F=[...list],o=F.find(f=>/\.obj$/i.test(f.name)),m=F.find(f=>/\.mtl$/i.test(f.name));if(!o)return hint('Elige el archivo .obj (puedes elegir también el .mtl)');
  if(o.size>8e6)return hint('Ese .obj pesa demasiado');importObj(await o.text(),m?await m.text():'')}

function init(){const st=document.createElement('style');st.textContent=
  '#hsPan,#rbPan{position:fixed;z-index:6;left:78px;top:64px;width:216px;max-height:calc(100% - 130px);overflow:auto;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}#rbPan{z-index:56}#hsPan[hidden],#rbPan[hidden],#hsPan [hidden]{display:none}'+
  '#hsPan button,#rbPan button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:8px;cursor:pointer;margin:0;width:auto;height:auto}#hsPan button.on,#rbPan button.on{background:#b9a6f2;color:#111}'+
  '#hsPan .r,#rbPan .r{display:flex;gap:4px}#hsPan .r button,#rbPan .r button{flex:1;padding:8px 4px}#hsPan .col{display:flex;flex-direction:column;gap:6px}#hsPoses{display:flex;flex-wrap:wrap;gap:4px}#rbPan small{color:#a49fb4;line-height:1.4}'+
  '#tbar.bn button:not(#tBones){display:none}'+
  '#hsSvg{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:4}#hsSvg line{stroke:#fff;stroke-width:3;opacity:.75}#hsSvg circle{fill:#57e6ff;stroke:#111;stroke-width:2}#hsSvg circle.root{fill:#ff8c2b}#hsSvg circle.sel{fill:#ffe14d}#hsSvg.edit circle{pointer-events:auto;cursor:move;touch-action:none}'+
  '@media(max-width:820px){#hsPan,#rbPan{left:84px;right:6px;width:auto;top:auto;bottom:56px;max-height:38%}}';
  document.head.appendChild(st);
  const mk=(id,html)=>{const d=document.createElement('div');d.id=id;d.hidden=true;d.innerHTML=html;document.body.appendChild(d);return d};
  svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='hsSvg';document.body.appendChild(svg);
  pan=mk('hsPan','<div class="r"><button data-tab="join">1. 🦴 Huesos</button><button data-tab="pose">2. 🕺 Posar</button></div>'+
    '<div class="col" data-of="join"><button id="hsAuto">✨ Auto-rig</button><button id="hsManual">🔗 Unir a mano</button><button id="hsMoveJ">📍 Mover articulación</button><button id="hsCut">✂ Quitar unión</button></div>'+
    '<div class="col" data-of="pose"><span>Girar según</span><div class="r"><button data-ax="view">Vista</button><button data-ax="x">X</button><button data-ax="y">Y</button><button data-ax="z">Z</button></div><button id="hsReset">↺ Pose inicial</button><button id="hsSave">💾 Guardar pose</button><div id="hsPoses"></div></div>'+
    '<button id="hsNo">✕ Salir</button>');
  rb=mk('rbPan','<b>🤖 Roblox Rigs</b><button id="rbR6">➕ R6</button><button id="rbR15">➕ R15</button><div class="r"><button data-skin="gris" class="on">Gris</button><button data-skin="noob">🎨 Clásico</button></div><button id="rbImp">📥 Importar .obj</button><small>Para tu avatar: en Studio, Export Selection, y elige aquí el .obj (y el .mtl). Trae formas y colores, no las imágenes.</small><button id="rbNo">✕ Cerrar</button><input type="file" id="rbFile" accept=".obj,.mtl" multiple hidden>');
  pan.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));pan.querySelectorAll('[data-ax]').forEach(b=>b.onclick=()=>{axis=b.dataset.ax;ui()});
  $g('hsAuto').onclick=auto;$g('hsManual').onclick=()=>{manual=!manual;movej=false;first=null;ui();hint(manual?'Toca primero la pieza principal (ej. el cuerpo)':'')};
  $g('hsMoveJ').onclick=()=>{movej=!movej;manual=false;last='';ui();hint(movej?'Arrastra un punto para acomodar la articulación':'')};
  $g('hsCut').onclick=unlink;$g('hsReset').onclick=resetPose;$g('hsSave').onclick=savePose;$g('hsNo').onclick=toggle;
  rb.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{skin=b.dataset.skin;rb.querySelectorAll('[data-skin]').forEach(x=>x.classList.toggle('on',x===b))});
  $g('rbR6').onclick=()=>add('R6');$g('rbR15').onclick=()=>add('R15');$g('rbNo').onclick=()=>rb.hidden=true;$g('rbImp').onclick=()=>$g('rbFile').click();$g('rbFile').onchange=e=>{files(e.target.files);e.target.value=''};
  /* arrastrar un punto: mueve la articulación en el plano de la vista */
  let dj=null;svg.addEventListener('pointerdown',e=>{const id=+e.target.dataset.id;if(!id)return;e.preventDefault();dj=byId(id);cur=id;last=''});
  addEventListener('pointermove',e=>{if(!dj||!dj.rig)return;ndc(e);const J=joint(dj),n=cam.getWorldDirection(new THREE.Vector3()),den=ray.ray.direction.dot(n),t=J.sub(ray.ray.origin).dot(n)/den;setJoint(dj,ray.ray.origin.clone().addScaledVector(ray.ray.direction,t).toArray());dj.moved_=true;last=''});
  addEventListener('pointerup',()=>{if(dj&&dj.moved_){delete dj.moved_;commit()}dj=null});
  const bar=$g('tbar'),mkb=(id,t,title,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.title=title;b.onclick=fn;return b};
  btn=mkb('tBones','🦴 Huesos','Poner huesos y posar cualquier modelo',toggle);
  const r=mkb('tRigs','🤖 Roblox Rigs','Agregar un muñeco R6 o R15',()=>{rb.hidden=!rb.hidden;if(!rb.hidden){off();if(window.GRCrack&&GRCrack.isOn())GRCrack.off();const c=$g('chat3');if(c)c.classList.remove('show');refresh()}});
  bar.insertBefore(r,$g('tChat').nextSibling);bar.insertBefore(btn,r.nextSibling);
  for(const id of['tCrack','tChat'])$g(id).addEventListener('click',()=>{off();rb.hidden=true},true);
  const m=MASK;MASK={on:()=>on||m.on(),down:e=>on?down(e):m.down(e),move:e=>on?move(e):m.move(e),up:h=>on?end():m.up(h),tap:h=>on?tap(h):m.tap(h),
    sync:()=>{m.sync();if(on&&(faceTool()||tool!=='move'))off();if(on){gz.visible=false;pdot.visible=false;if(cur&&!byId(cur))cur=null;last='';ui()}else btn.classList.remove('on')}};
}
window.GRRig={init,xform,add,importObj,autoRig,chosen,isOn:()=>on,off,tree,joint,parentOf};
})();
