/* Game Resources Creator: huesos para cualquier modelo, posar, y rigs R6/R15 de Roblox. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),I=()=>new THREE.Quaternion(),Q=a=>a?new THREE.Quaternion(...a):I(),qa=q=>q.normalize().toArray().map(n=>+n.toFixed(6)),f5=n=>+n.toFixed(5);
let on=false,tab='join',manual=false,first=null,cur=null,drag=null,pan,btn;
const hint=t=>{$g('hint').textContent=t};
const byId=id=>objs.find(o=>o.id===id);
const parentOf=o=>o.rig&&o.rig.p?objs.find(q=>q.rig&&q.rig.k===o.rig.k&&q.rig.n===o.rig.p):null;
const kids=o=>o.rig?objs.filter(q=>q!==o&&q.rig&&q.rig.k===o.rig.k&&q.rig.p===o.rig.n):[];
function tree(o){const L=[o],seen=new Set(L);for(let i=0;i<L.length;i++)for(const c of kids(L[i]))if(!seen.has(c)){seen.add(c);L.push(c)}return L}
const depth=o=>{let n=0,s=new Set();while((o=parentOf(o))&&!s.has(o)){s.add(o);n++}return n};
const skeleton=k=>objs.filter(o=>o.rig&&o.rig.k===k).sort((a,b)=>depth(a)-depth(b));
const joint=o=>V3(o.pos).add(V3(o.rig.j));
/* los giros y cambios de tamaño de toda la pieza arrastran también sus huesos */
function xform(r,m,f){const t=r.t||[0,0,0];if(m){r.j=V3(r.j).applyQuaternion(m).toArray().map(f5);r.t=V3(t).applyQuaternion(m).toArray().map(f5);r.q=qa(m.clone().multiply(Q(r.q)));if(!r.p)r.base=qa(m.clone().multiply(Q(r.base)))}if(f){r.j=r.j.map((n,a)=>f5(n*f[a]));r.t=t.map((n,a)=>f5(n*f[a]))}return r}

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
function solo_(o,k,name){o.rig={k,n:uniq(k,name),p:null,q:[0,0,0,1],base:[0,0,0,1],t:[0,0,0],j:[0,0,0]};setJoint(o,bb(o).c)}
/* auto-rig: la pieza más grande es el centro y las demás cuelgan de la que toquen */
function autoRig(L){if(L.length<2)return false;const k=uid++,B=new Map(L.map(o=>[o,bb(o)]));
  const root=L.slice().sort((a,b)=>vol(B.get(b))-vol(B.get(a)))[0],done=[root],left=L.filter(o=>o!==root),dep=new Map([[root,0]]);
  for(const o of L)delete o.rig;solo_(root,k,'Centro');let n=1;
  while(left.length){let best=null;for(const c of left)for(const p of done){const cost=Math.round(gap(B.get(p),B.get(c))*50)*10+dep.get(p)+1/(1+vol(B.get(p)));if(!best||cost<best.cost)best={c,p,cost}}
    const{c,p}=best;solo_(c,k,'Hueso '+n++);c.rig.p=p.rig.n;setJoint(c,contact(p,c));dep.set(c,dep.get(p)+1);done.push(c);left.splice(left.indexOf(c),1)}
  return true}
function chosen(){const o=objs[sel],free=q=>!q.hidden&&!q.lock&&!(q.rig&&q.rig.acc);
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
  c.rig.p=p.rig.n;c.rig.t=[0,0,0];setJoint(c,contact(p,c));cur=c.id;commit();hint('🔗 Unidas')}
function unlink(){const o=byId(cur);if(!o||!o.rig)return hint('Toca primero la pieza que quieres soltar');
  if(!o.rig.p){for(const q of skeleton(o.rig.k))delete q.rig;hint('Quité todo el esqueleto')}else{const sub=tree(o),k=uid++;delete o.rig.poses;delete o.rig.pnames;delete o.rig.anim;delete o.rig.lib;delete o.rig.slots;o.rig.t=[0,0,0];o.rig.p=null;o.rig.base=o.rig.q.slice();for(const q of sub)q.rig.k=k;if(sub.length<2)delete o.rig;hint('✂ Pieza suelta')}
  commit();refresh()}

/* ---------- poses: cada hueso guarda giro (q) y desplazamiento (t) respecto a su padre ---------- */
/* copia del estado actual; las poses se calculan siempre desde una copia para no acumular errores */
function source(k){return skeleton(k).map(o=>({o,p:parentOf(o),pos:o.pos.slice(),verts:o.verts.map(v=>v.slice()),pv:o.pv&&o.pv.slice(),j:o.rig.j.slice(),q:o.rig.q.slice(),t:(o.rig.t||[0,0,0]).slice(),base:o.rig.base}))}
const norm=e=>Array.isArray(e)?{q:e,t:[0,0,0]}:e||{q:[0,0,0,1],t:[0,0,0]};
function solve(src,L){const done=new Map(),out=[];
  for(const s of src){const o=s.o,up=s.p&&done.get(s.p),pq=up?up.q:Q(s.base);let e=norm(L[o.rig.n]);
    /* un objeto equipado no se posa: se queda igual respecto a su hueso */
    if(o.rig.acc){const ps=s.p&&src.find(x=>x.o===s.p),inv=Q(ps?ps.q:s.base).invert();e={q:qa(inv.clone().multiply(Q(s.q))),t:V3(s.t).applyQuaternion(inv).toArray()}}
    const q=pq.clone().multiply(Q(e.q)).normalize(),dq=q.clone().multiply(Q(s.q).invert()).normalize(),
      J0=V3(s.pos).add(V3(s.j)),t=V3(e.t).applyQuaternion(pq),J=J0.clone().sub(V3(s.t));
    if(up)J.sub(up.J0).applyQuaternion(up.dq).add(up.J);J.add(t);
    done.set(o,{q,dq,J,J0});out.push({s,o,q,dq,J,J0,t,pos:V3(s.pos).sub(J0).applyQuaternion(dq).add(J)})}return out}
function apply(src,L){for(const{s,o,q,dq,t,pos}of solve(src,L)){
    o.pos=pos.toArray().map(f5);o.verts=s.verts.map(v=>V3(v).applyQuaternion(dq).toArray().map(f5));if(s.pv)o.pv=V3(s.pv).applyQuaternion(dq).toArray().map(f5);
    o.rig.j=V3(s.j).applyQuaternion(dq).toArray().map(f5);o.rig.q=qa(q.clone());o.rig.t=t.toArray().map(f5);rebuild(o)}}
function localPose(k){const L={};for(const o of skeleton(k)){if(o.rig.acc)continue;const p=parentOf(o),inv=(p?Q(p.rig.q):Q(o.rig.base)).invert();L[o.rig.n]={q:qa(inv.clone().multiply(Q(o.rig.q))),t:V3(o.rig.t||[0,0,0]).applyQuaternion(inv).toArray().map(f5)}}return L}
const applyPose=(k,L)=>apply(source(k),L);
const curSkel=()=>{const o=byId(cur);if(o&&o.rig)return o.rig.k;const r=objs.find(q=>q.rig);return r?r.rig.k:null};
const rootOf=k=>skeleton(k)[0];
/* ---------- esqueletos sin piezas sueltas ---------- */
const OF_ROOT=['anim','lib','poses','pnames','slots'];
const bulk=o=>[0,1,2].reduce((n,a)=>{const v=o.verts.map(p=>p[a]);return n*(Math.max(...v)-Math.min(...v)+.01)},1);
/* si a algún hueso le falta el de arriba, se cuelga del principal (y las animaciones viajan con él) */
function mend(k,extra){const B=objs.filter(o=>o.rig&&o.rig.k===k&&!o.rig.acc);if(!B.length)return;
  const lost=B.filter(o=>!o.rig.p||!B.some(q=>q.rig.n===o.rig.p)),root=lost.find(o=>!o.rig.p&&OF_ROOT.some(f=>o.rig[f]))||lost.slice().sort((a,b)=>bulk(b)-bulk(a))[0];if(!root)return;
  if(root.rig.p){root.rig.p=null;root.rig.base=root.rig.q.slice()}
  for(const o of lost)if(o!==root)o.rig.p=root.rig.n;
  if(extra)for(const f of OF_ROOT)if(extra[f]&&!root.rig[f])root.rig[f]=extra[f];
  if(B.length<2&&!OF_ROOT.some(f=>root.rig[f]))delete root.rig}
/* se llama antes de borrar: lo que colgaba de una pieza borrada pasa a la de más arriba */
function removing(L){const gone=new Set(L);
  for(const k of new Set(L.filter(o=>o.rig&&!o.rig.acc).map(o=>o.rig.k))){const B=skeleton(k).filter(o=>!o.rig.acc),alive=B.filter(o=>!gone.has(o));if(!alive.length)continue;
    const root=B.find(o=>!o.rig.p),extra=root&&gone.has(root)?Object.fromEntries(OF_ROOT.map(f=>[f,root.rig[f]])):null;
    const up=o=>{let p=parentOf(o);const seen=new Set();while(p&&gone.has(p)&&!seen.has(p)){seen.add(p);p=parentOf(p)}return p};
    for(const[o,p]of alive.map(o=>[o,up(o)]))o.rig.p=p?p.rig.n:null;
    for(const o of L)if(o.rig&&o.rig.k===k&&!o.rig.acc)delete o.rig;
    mend(k,extra)}}
function posed(msg){const k=curSkel();if(window.GRCine&&GRCine.on())GRCine.posed(k);else if(window.GRAnim)GRAnim.posed(k);commit();refresh();hint(msg)}
function resetPose(){const k=curSkel();if(k===null)return hint('Todavía no hay huesos');if(window.GRAnim)GRAnim.stop();applyPose(k,{});posed('↺ Pose inicial')}
function savePose(){const k=curSkel();if(k===null)return hint('Todavía no hay huesos');const r=rootOf(k).rig;r.poses=r.poses||[];
  const nm=prompt('Nombre de la pose','Pose '+(r.poses.length+1));if(nm===null)return;r.pnames=r.poses.map((p,i)=>(r.pnames||[])[i]||'Pose '+(i+1));if(r.poses.length>=12){r.poses.shift();r.pnames.shift()}r.poses.push(localPose(k));r.pnames.push(nm.trim().slice(0,30)||'Pose '+r.poses.length);commit();ui();hint('💾 Pose guardada')}

/* ---------- flechas y aros (los mismos del Modelador) puestos en la articulación ---------- */
/* piezas sueltas: mover una no arrastra a las que cuelgan de ella; el torso mueve a todo el personaje */
let pegado=false;try{pegado=localStorage.getItem('grc-pegado')==='si'}catch(_){}
const eff=o=>{if(!pegado&&o&&o.rig&&o.rig.n==='UpperTorso'){const p=parentOf(o);if(p&&!p.rig.p)return p}return o};
function setPegado(v){pegado=!!v;try{localStorage.setItem('grc-pegado',v?'si':'no')}catch(_){}}
function quietas(g,o,L){if(pegado||!o.rig.p)return;const up=solve(g.src,L).find(x=>x.o===o);if(!up)return;const inv=up.q.clone().invert();
  for(const c of g.src){if(c.p!==o||c.o.rig.acc)continue;const J0=V3(c.pos).add(V3(c.j)),base=J0.clone().sub(V3(c.t)).sub(up.J0).applyQuaternion(up.dq).add(up.J);
    L[c.o.rig.n]={q:qa(inv.clone().multiply(Q(c.q))),t:J0.sub(base).applyQuaternion(inv).toArray().map(f5)}}}
function startDrag(axis,dir,e){const o=eff(byId(cur));if(!o||!o.rig||axis==='all'||!dir)return null;cur=o.id;if(window.GRAnim)GRAnim.stop();if(window.GRCine)GRCine.stop();
  const J=joint(o),a=scr(J),v=scr(J.clone().add(dir)).sub(a);
  drag={o,dir,J,a,v,l2:Math.max(400,v.lengthSq()),rot:tool==='rot'&&tab==='pose',sx:e.clientX,sy:e.clientY,last:Math.atan2(e.clientY-a.y,e.clientX-a.x),ang:0,done:0,j0:o.rig.j.slice(),
    src:tab==='pose'?source(o.rig.k):null,L:tab==='pose'?localPose(o.rig.k):null};return{kind:'mask'}}
function move(e){const g=drag;if(!g)return;const o=g.o;let val;
  if(g.rot){const a=Math.atan2(e.clientY-g.a.y,e.clientX-g.a.x);let da=a-g.last;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;g.last=a;g.ang+=da;
    const toCam=cam.position.clone().sub(g.J).dot(g.dir)>0?-1:1,step=Math.PI/36;val=Math.round(g.ang*toCam/step)*step}
  else val=Math.round(((e.clientX-g.sx)*g.v.x+(e.clientY-g.sy)*g.v.y)/g.l2/.05)*.05;
  if(Math.abs(val-g.done)<1e-6)return;g.done=val;const d=g.dir.clone().multiplyScalar(val);
  if(tab==='join'){o.rig.j=V3(g.j0).add(d).toArray().map(f5);gz.position.copy(joint(o));hint('📍 Moviendo la articulación de '+GRName.name(o));return}
  const s=g.src.find(x=>x.o===o),inv=(s.p?Q(g.src.find(x=>x.o===s.p).q):Q(s.base)).invert(),L=Object.assign({},g.L),e0=norm(g.L[o.rig.n]);
  if(g.rot){const R=new THREE.Quaternion().setFromAxisAngle(g.dir,val);L[o.rig.n]={q:qa(inv.clone().multiply(R).multiply(Q(s.q))),t:e0.t};hint(GRName.name(o)+': '+Math.round(val*180/Math.PI)+'°')}
  else{L[o.rig.n]={q:e0.q,t:V3(s.t).add(d).applyQuaternion(inv).toArray().map(f5)};hint(GRName.name(o)+': '+val.toFixed(2))}
  quietas(g,o,L);apply(g.src,L);gz.position.copy(joint(o))}
function end(h){const g=drag;drag=null;if(!g)return;sel=objs.indexOf(g.o);marks=new Set([g.o.id]);if(!g.done)return h?tap(h):refresh();/* un toque encima de un aro sigue eligiendo la pieza */
  if(tab==='pose')posed('🕺 Guardado en la línea de tiempo');else{commit();refresh();hint('📍 Articulación movida')}}
function tap(h){const o=h.o;if(tab==='pose'&&(!o.rig||o.rig.acc)){off();solo=null;only(h.i);buildGizmo();return refresh()}if(manual){if(!first||!byId(first)){first=o.id;cur=o.id;hint('Ahora toca la pieza que va a colgar de esa')}else{link(byId(first),o);first=null}}else{cur=o.id;const up=o.rig&&parentOf(o);hint(o.rig?'🦴 '+GRName.name(o)+(up?' (cuelga de '+GRName.name(up)+')':' (centro)'):'Esta pieza no tiene hueso todavía')}
  sel=objs.indexOf(o);marks=new Set([o.id]);const msg=$g('hint').textContent;refresh();hint(msg)}

/* ---------- menú ---------- */
function ui(){if(!pan)return;pan.hidden=!on||tab!=='join';btn.classList.toggle('on',on&&tab==='join');$g('tbar').classList.toggle('bn',on&&tab==='join');document.body.classList.toggle('tl',on&&tab==='pose');if(window.GRAnim)GRAnim.show(on&&tab==='pose');if(!on)return;
  $g('hsManual').classList.toggle('on',manual);
  const o=byId(cur);$g('hsName').textContent=o?(o.rig?'🦴 '+GRName.name(o):'Pieza sin hueso'):'Toca una pieza'}
function setTab(t){tab=t;manual=false;first=null;const want=t==='join'?'move':'rot';if(tool!==want)setTool(want);else refresh();
  hint(t==='join'?'':'')}
function off(){if(!on)return;on=false;drag=null;manual=false;first=null;if(window.GRAnim)GRAnim.stop();ui()}
/* tocar un muñeco abre la animación; tocar el fondo la cierra */
function enter(h){const o=h.o;if(!o.rig||o.rig.acc||(window.GRCrack&&GRCrack.isOn()))return false;on=true;tab='pose';manual=false;first=null;selFace=-1;cur=eff(o).id;sel=objs.indexOf(o);marks=new Set([o.id]);refresh();
  hint('🕺 '+GRName.name(o));return true}
function leave(){if(!on)return;off();sel=-1;solo=null;marks=new Set();buildGizmo();refresh();hint('')}
const posesOf=()=>{const k=curSkel();return k===null?[]:rootOf(k).rig.poses||[]};
function usePose(i){const p=posesOf()[i];if(!p)return;if(window.GRAnim)GRAnim.stop();applyPose(curSkel(),p);posed('Pose '+(i+1))}
function start(){if(!objs.some(o=>!o.hidden&&!o.lock))return hint('Primero crea un modelo, o pulsa 🤖 Roblox Rigs');
  if(window.GRCrack&&GRCrack.isOn())GRCrack.off();on=true;pivotMode=false;selFace=-1;if(!byId(cur)){const r=objs.find(q=>q.rig);cur=r?r.id:null}setTab('join')}
const toggle=()=>{if(on&&tab==='join'){off();setTool('move')}else start()};

/* ---------- Roblox Rigs ---------- */
let rb=null,skin='gris';
const NOOB={Head:'#f5cd30',Torso:'#0d69ac',UpperTorso:'#0d69ac',LowerTorso:'#0d69ac',Arm:'#f5cd30',Hand:'#f5cd30',Leg:'#4b974b',Foot:'#4b974b'};
const colorOf=n=>skin==='gris'?'#a3a2a5':NOOB[n]||NOOB[Object.keys(NOOB).find(k=>n.endsWith(k))]||'#a3a2a5';
function rigParts(key,k){return GRRigData[key].map(d=>{const c=hex2c(colorOf(d.n));return{type:'cube',pos:d.c.slice(),verts:d.v.map(v=>v.slice()),faces:d.f.map(v=>({v:v.slice(),c:c.slice()})),rig:{k,n:d.n,p:d.p,q:[0,0,0,1],base:[0,0,0,1],t:[0,0,0],j:d.j.slice()}}})}
function add(key){off();const all=GRChat.insert(rigParts(key,uid++),'Rig '+key,1);cur=all[0].id;rb.hidden=true;setTool('move');hint('🤖 '+key+' listo');return all}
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
      if(t)o.rig={k,n:t.n,p:t.p,q:[0,0,0,1],base:[0,0,0,1],t:[0,0,0],j:t.j.slice()};return o});
    const all=GRChat.insert(parts,hitT?'Rig '+hitT.key:'Avatar',1);if(!hitT)autoRig(all);cur=all[0].id;commit();found.push(hitT?hitT.key:'modelo de '+C.length+' piezas')}
  rb.hidden=true;setTool('move');hint('📥 Importado: '+found.join(' y '))}
async function files(list){const F=[...list],o=F.find(f=>/\.obj$/i.test(f.name)),m=F.find(f=>/\.mtl$/i.test(f.name));if(!o)return hint('Elige el archivo .obj (puedes elegir también el .mtl)');
  if(o.size>8e6)return hint('Ese .obj pesa demasiado');importObj(await o.text(),m?await m.text():'')}

function init(){const st=document.createElement('style');st.textContent=
  '#hsPan,#rbPan{position:fixed;z-index:6;left:78px;top:64px;width:216px;max-height:calc(100% - 130px);overflow:auto;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}#rbPan{z-index:56}#hsPan[hidden],#rbPan[hidden],#hsPan [hidden]{display:none!important}'+
  '#hsPan button,#rbPan button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:8px;cursor:pointer;margin:0;width:auto;height:auto}#hsPan button.on,#rbPan button.on{background:#b9a6f2;color:#111}'+
  '#hsPan .r,#rbPan .r{display:flex;gap:4px}#hsPan .r button,#rbPan .r button{flex:1;padding:8px 4px}#hsName{font-weight:700;color:#ffe14d;text-align:center}body.tl #hsPan{max-height:calc(100% - 210px)}#hsPan .col{display:flex;flex-direction:column;gap:6px}#hsPoses{display:flex;flex-wrap:wrap;gap:4px}#rbPan small{color:#a49fb4;line-height:1.4}'+
  '#tbar.bn button:not(#tBones){display:none}'+
  '@media(max-width:820px){#hsPan,#rbPan{left:84px;right:6px;width:auto;top:auto;bottom:56px;max-height:38%}body.tl #hsPan{bottom:170px;max-height:24%}body.tl #hsPan .col{flex-direction:row;flex-wrap:wrap}body.tl #hsPan .col>*{flex:1 1 40%}}';
  document.head.appendChild(st);
  const mk=(id,html)=>{const d=document.createElement('div');d.id=id;d.hidden=true;d.innerHTML=html;document.body.appendChild(d);return d};
  pan=mk('hsPan','<b>🦴 Huesos</b><div id="hsName"></div><div class="col"><button id="hsAuto">✨ Auto-rig</button><button id="hsManual">🔗 Unir a mano</button><button id="hsCut">✂ Quitar unión</button><button id="hsDone">✓ Listo, a animar</button></div><button id="hsNo">✕ Salir</button>');
  rb=mk('rbPan','<b>🤖 Roblox Rigs</b><button id="rbR6">➕ R6</button><button id="rbR15">➕ R15</button><div class="r"><button data-skin="gris" class="on">Gris</button><button data-skin="noob">🎨 Clásico</button></div><button id="rbImp">📥 Importar .obj</button><small>Studio → Export Selection → .obj y .mtl</small><button id="rbNo">✕ Cerrar</button><input type="file" id="rbFile" accept=".obj,.mtl" multiple hidden>');
  $g('hsAuto').onclick=auto;$g('hsManual').onclick=()=>{manual=!manual;first=null;ui();hint(manual?'Toca primero la pieza principal (ej. el cuerpo)':'')};
  $g('hsCut').onclick=unlink;$g('hsNo').onclick=()=>{off();setTool('move')};
  $g('hsDone').onclick=()=>{const o=byId(cur)&&byId(cur).rig?byId(cur):objs.find(q=>q.rig);if(!o)return hint('Primero pon los huesos con ✨ Auto-rig');off();setTool('rot');enter({o})};
  addEventListener('click',e=>{if(on&&tab==='pose'&&e.target.closest('.it.grp')&&!e.target.closest('button')){off();buildGizmo()}},true);
  rb.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{skin=b.dataset.skin;rb.querySelectorAll('[data-skin]').forEach(x=>x.classList.toggle('on',x===b))});
  $g('rbR6').onclick=()=>add('R6');$g('rbR15').onclick=()=>add('R15');$g('rbNo').onclick=()=>rb.hidden=true;$g('rbImp').onclick=()=>$g('rbFile').click();$g('rbFile').onchange=e=>{files(e.target.files);e.target.value=''};
  const bar=$g('tbar'),mkb=(id,t,title,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.title=title;b.onclick=fn;return b};
  btn=mkb('tBones','🦴 Huesos','',toggle);
  const r=mkb('tRigs','🤖 Roblox Rigs','',()=>{rb.hidden=!rb.hidden;if(!rb.hidden){off();if(window.GRCrack&&GRCrack.isOn())GRCrack.off();const c=$g('chat3');if(c)c.classList.remove('show');refresh()}});
  bar.insertBefore(r,$g('tChat').nextSibling);bar.insertBefore(btn,r.nextSibling);
  for(const id of['tCrack','tChat'])$g(id).addEventListener('click',()=>{off();rb.hidden=true},true);
  const m=MASK;MASK={on:()=>on||m.on(),down:e=>on?false:m.down(e),move:e=>on?move(e):m.move(e),up:h=>on?end(h):m.up(h),tap:h=>on?tap(h):m.tap(h),
    miss:()=>{if(on&&tab==='pose')leave()},
    sync:()=>{m.sync();if(on&&(faceTool()||(tab==='pose'&&tool==='scale')))off();if(on){const s=objs[sel];if(tab==='pose'&&s&&s.rig&&marks.size===1&&marks.has(s.id))cur=eff(s).id;const o=byId(cur);if(!o)cur=null;pdot.visible=false;gz.visible=!!(o&&o.rig)&&tool!=='scale';if(gz.visible){gz.position.copy(joint(o));gizScale()}ui()}else btn.classList.remove('on')}};
}
window.GRRig={setPegado,pegado:()=>pegado,init,mend,removing,solve,poseName:i=>{const k=curSkel();return k===null?'':(rootOf(k).rig.pnames||[])[i]||'Pose '+(i+1)},enter,leave,resetPose,savePose,usePose,poseCount:()=>posesOf().length,xform,add,importObj,autoRig,chosen,isOn:()=>on,off,tree,joint,parentOf,startDrag,source,apply,localPose,curSkel,rootOf,skeleton,norm,cur:()=>cur};
})();
