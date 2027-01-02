/* Game Resources Creator: elegir varios, grupos, punto de giro, imán, repetir y portada del Modelador 3D.
   Se carga antes del programa principal y usa sus variables cuando ya existen. */
'use strict';
let marks=new Set(),solo=null,pivotTap='center',many=false,pivotMode=false,magnet=false,groups={};
const r5=n=>+n.toFixed(5),byId=id=>objs.find(o=>o.id===id);
/* un objeto agrupado arrastra a todo su grupo, salvo que se haya entrado a editarlo solo */
const family=o=>o.g&&o.id!==solo?objs.filter(q=>q.g===o.g):[o];
const selected=()=>objs.filter(o=>marks.has(o.id));
/* lo elegido que se puede cambiar (sin lo bloqueado) */
const free=()=>selected().filter(o=>!o.lock);
function lockSel(){let L=selected();if(!L.length){L=objs.filter(o=>o.lock);if(!L.length){$('hint').textContent='Primero elige un objeto';return}for(const o of L)delete o.lock;$('hint').textContent='🔓 Todo desbloqueado'}
  else{const on=!L.every(o=>o.lock);for(const o of L){if(on)o.lock=true;else delete o.lock}$('hint').textContent=on?'🔒 Bloqueado':'🔓 Desbloqueado'}
  buildGizmo();refresh();commit()}
function syncSel(){const o=objs[sel];if(!o){marks.clear();solo=null;pivotMode=false;return}
  if(!marks.has(o.id))marks=new Set(family(o).map(q=>q.id));else marks=new Set(selected().map(q=>q.id))}
function only(i){const o=objs[i];sel=i;selFace=-1;if(o.id!==solo)solo=null;marks=new Set(family(o).map(q=>q.id))}
function toggle(o){const ids=family(o).map(q=>q.id);selFace=-1;
  if(ids.every(id=>marks.has(id))){ids.forEach(id=>marks.delete(id));const rest=selected();sel=rest.length?objs.indexOf(rest[rest.length-1]):-1}
  else{ids.forEach(id=>marks.add(id));sel=objs.indexOf(o)}
  if(faceTool())setTool('move')}
function selectAll(){const v=objs.filter(o=>!o.hidden&&!o.lock);if(!v.length)return;marks=new Set(v.map(o=>o.id));sel=objs.indexOf(v[v.length-1]);selFace=-1;if(faceTool())setTool('move');else refresh()}
/* caja que envuelve a varios objetos, en el mundo */
function boxOf(L){const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const o of L)for(const v of o.verts)for(let k=0;k<3;k++){const a=v[k]+o.pos[k];if(a<mn[k])mn[k]=a;if(a>mx[k])mx[k]=a}
  return{mn,mx,c:mn.map((a,k)=>(a+mx[k])/2),s:mn.map((a,k)=>mx[k]-a)}}
function pivot(){const o=objs[sel];return o.pv?o.pos.map((v,k)=>v+o.pv[k]):boxOf(selected()).c}
function setPivot(p){for(const o of selected())o.pv=p?p.map((v,k)=>r5(v-o.pos[k])):undefined}
const gizmoPos=()=>selFace>=0?center(objs[sel]):V3(pivot());

/* ---------- imán ---------- */
function snapMove(g,u){if(!magnet)return u;const i=g.i,b=g.box,T=.12,mine=[b.mn[i]+u,b.c[i]+u,b.mx[i]+u];
  const others=objs.filter(o=>!o.hidden&&!marks.has(o.id));let best=null;
  const test=(t,mi)=>{const d=t-mine[mi];if(Math.abs(d)<T&&(best===null||Math.abs(d)<Math.abs(best)))best=d};
  for(const o of others){const q=boxOf([o]);for(const t of[q.mn[i],q.mx[i]]){test(t,0);test(t,2)}test(q.c[i],1)}
  if(i===1){test(0,0)}
  if(best!==null){$('hint').textContent='🧲 Pegado';return u+best}
  return u+Math.round(mine[0]/.25)*.25-mine[0]}

/* ---------- mover, girar y escalar todo lo elegido alrededor del punto de giro ---------- */
function startDrag(axis,dir,e){if(window.GRRig&&GRRig.isOn())return GRRig.startDrag(axis,dir,e);let L=pivotMode?selected():free();if(!pivotMode&&window.GREquip)L=L.concat(GREquip.worn(L));const P=V3(pivot()),a=scr(P.clone()),v=dir?scr(P.clone().add(dir)).sub(a):null;
  return{kind:pivotMode?'move':tool,pvOnly:pivotMode,group:1,o:objs[sel],axis,dir,i:{x:0,y:1,z:2}[axis],v,a,l2:v?Math.max(400,v.lengthSq()):1,sx:e.clientX,sy:e.clientY,
    last:Math.atan2(e.clientY-a.y,e.clientX-a.x),ang:0,P:P.toArray(),box:boxOf(L),
    items:L.map(o=>({o,pos:o.pos.slice(),verts:o.verts.map(v=>v.slice()),pv:o.pv&&o.pv.slice(),rig:o.rig&&clone(o.rig)}))}}
function dragMove(g,e){const X=e.clientX-g.sx,Y=e.clientY-g.sy,P=g.P;
  if(g.kind==='move'){let u=(X*g.v.x+Y*g.v.y)/g.l2;u=Math.round(u/.05)*.05;
    if(g.pvOnly){setPivot(P.map((v,k)=>k===g.i?v+u:v))}
    else{u=snapMove(g,u);for(const it of g.items)it.o.pos[g.i]=r5(it.pos[g.i]+u)}}
  else if(g.kind==='rot'){const a=Math.atan2(e.clientY-g.a.y,e.clientX-g.a.x);let da=a-g.last;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;g.last=a;g.ang+=da;
    const toCam=cam.position.clone().sub(V3(P)).dot(g.dir)>0?-1:1,step=Math.PI/(magnet?12:36),q=Math.round(g.ang*toCam/step)*step,m=new THREE.Quaternion().setFromAxisAngle(g.dir,q),C=V3(P);
    for(const it of g.items){it.o.pos=V3(it.pos).sub(C).applyQuaternion(m).add(C).toArray().map(r5);it.o.verts=it.verts.map(v=>V3(v).applyQuaternion(m).toArray().map(r5));if(it.pv)it.o.pv=V3(it.pv).applyQuaternion(m).toArray().map(r5);if(it.rig)it.o.rig=GRRig.xform(clone(it.rig),m)}}
  else{const t=g.axis==='all'?(X-Y)/120:(X*g.v.x+Y*g.v.y)/g.l2,k=Math.max(.05,1+Math.round(t/.05)*.05),f=[0,1,2].map(a=>g.axis==='all'||a===g.i?k:1);
    for(const it of g.items){it.o.pos=it.pos.map((v,a)=>r5(P[a]+(v-P[a])*f[a]));it.o.verts=it.verts.map(v=>v.map((n,a)=>r5(n*f[a])));if(it.pv)it.o.pv=it.pv.map((n,a)=>r5(n*f[a]));if(it.rig)it.o.rig=GRRig.xform(clone(it.rig),null,f)}}
  if(!g.pvOnly)for(const it of g.items){if(g.kind==='move'){it.o.mesh.position.set(...it.o.pos);if(it.o.twin)it.o.twin.position.set(-it.o.pos[0],it.o.pos[1],it.o.pos[2])}else rebuild(it.o)}}

/* ---------- elegir con un recuadro (Shift + arrastrar) ---------- */
let rect=null;
function rectStart(e){rect={x:e.clientX,y:e.clientY,el:document.createElement('div')};rect.el.id='selRect';document.body.appendChild(rect.el)}
function rectMove(e){const s=rect.el.style;s.left=Math.min(e.clientX,rect.x)+'px';s.top=Math.min(e.clientY,rect.y)+'px';s.width=Math.abs(e.clientX-rect.x)+'px';s.height=Math.abs(e.clientY-rect.y)+'px'}
function rectEnd(e){const x0=Math.min(e.clientX,rect.x),x1=Math.max(e.clientX,rect.x),y0=Math.min(e.clientY,rect.y),y1=Math.max(e.clientY,rect.y);rect.el.remove();rect=null;
  const r=$('gl').getBoundingClientRect();let last=-1;
  objs.forEach((o,i)=>{if(o.hidden||o.lock)return;const p=V3(boxOf([o]).c).project(cam);if(p.z>1)return;const x=(p.x+1)/2*r.width+r.left,y=(1-p.y)/2*r.height+r.top;
    if(x>=x0&&x<=x1&&y>=y0&&y<=y1){for(const q of family(o))marks.add(q.id);last=i}});
  if(last>=0){sel=last;selFace=-1;if(faceTool())setTool('move');else refresh()}}

/* ---------- grupos ---------- */
function groupSel(){const L=selected();if(L.length<2){$('hint').textContent='Elige 2 o más objetos (Shift + clic, o el botón «Varios»)';return}
  const g=uid++;let n=1;while(Object.values(groups).includes('Grupo '+n))n++;groups[g]='Grupo '+n;solo=null;
  for(const o of L){o.g=g;o.pv=undefined}refresh();commit();$('hint').textContent='📁 '+groups[g]+' creado'}
function ungroupSel(){const L=selected().filter(o=>o.g);if(!L.length){$('hint').textContent='Lo elegido no está agrupado';return}
  for(const o of L){delete o.g;o.pv=undefined}solo=null;cleanGroups();refresh();commit();$('hint').textContent='Grupo separado'}
function cleanGroups(){for(const g in groups)if(!objs.some(o=>o.g===+g))delete groups[g]}
/* copia objetos; cada grupo copiado queda como grupo nuevo */
function copyObjs(L,change){const G={},K={};const N=L.map(o=>{const d={type:o.type,nm:o.nm,kind:o.kind,pos:o.pos.slice(),verts:o.verts.map(v=>v.slice()),faces:o.faces,round:o.round,det:o.det,mirror:o.mirror,hidden:o.hidden,px:o.px,tx:o.tx,txt:o.txt,veh:o.veh,fx:o.fx,lt:o.lt,pv:o.pv&&o.pv.slice()};
  if(o.g){if(!G[o.g]){G[o.g]=uid++;let n=1;while(Object.values(groups).includes('Grupo '+n))n++;groups[G[o.g]]=groups[o.g]&&!/^Grupo \d+$/.test(groups[o.g])?groups[o.g]+' (copia)':'Grupo '+n}d.g=G[o.g]}
  if(o.rig&&!(o.rig.acc&&!L.some(b=>b.rig&&!b.rig.acc&&b.rig.k===o.rig.k&&b.rig.n===o.rig.p)))d.rig=Object.assign(clone(o.rig),{k:K[o.rig.k]=K[o.rig.k]||uid++});
  if(change)change(d);return addObj(d)});if(window.GRRig&&GRRig.mend)Object.values(K).forEach(GRRig.mend);return N}
function duplicate(){let L=selected();if(window.GREquip)L=L.concat(GREquip.worn(L));if(!L.length)return;const was=solo;const N=copyObjs(L,d=>{d.pos[0]=r5(d.pos[0]+.3);d.pos[2]=r5(d.pos[2]+.3);if(was)delete d.g});
  solo=null;marks=new Set(N.map(o=>o.id));sel=objs.indexOf(N[N.length-1]);selFace=-1;refresh();commit()}
function removeSel(){const L=free();if(!L.length){if(selected().length)$('hint').textContent='Está bloqueado: desbloquéalo para borrarlo';return}if(window.GRRig&&GRRig.removing)GRRig.removing(L);for(const o of L){dropMeshes(o);objs.splice(objs.indexOf(o),1)}if(window.GREquip)GREquip.clean();sel=selFace=-1;cleanGroups();refresh();commit()}
/* acciones de color, textura, etc. sobre todo lo elegido */
const eachSel=fn=>free().forEach(o=>{fn(o);rebuild(o)});

/* ---------- lista de la pestaña Escena ---------- */
const closed=new Set();
function listInto(L){const done=new Set();
  const item=(o,i,inner)=>{const d=document.createElement('div');d.className='it'+(marks.has(o.id)?' sel':'')+(inner?' in':'');d.innerHTML='<i></i><span></span><button class="rn" title="Cambiar nombre">✏</button><button title="Mostrar u ocultar">'+(o.hidden?'—':'👁')+'</button><button title="Bloquear o desbloquear">'+(o.lock?'🔒':'🔓')+'</button>';
    const t0=o.faces[0].t,im=t0&&texOf(t0);d.children[0].style.background=im?'url('+(custom[t0]?custom[t0].url:GRTex.mini(t0))+') center/cover':c2hex(o.faces[0].c);d.children[1].textContent=window.GRName?GRName.name(o):NAMES[o.type]+' '+COUNT(o);
    d.onclick=e=>{if(e.shiftKey||e.ctrlKey||many){solo=inner?o.id:solo;toggle(o)}else{solo=inner?o.id:null;only(i)}refresh()};
    d.children[2].onclick=e=>{e.stopPropagation();GRName.rename(o)};
    d.children[3].onclick=e=>{e.stopPropagation();o.hidden=!o.hidden;rebuild(o);refresh();commit()};d.children[4].onclick=e=>{e.stopPropagation();if(o.lock)delete o.lock;else o.lock=true;buildGizmo();refresh();commit()};L.appendChild(d)};
  objs.forEach((o,i)=>{if(!o.g)return item(o,i);if(done.has(o.g))return;done.add(o.g);const g=o.g,M=objs.filter(q=>q.g===g),d=document.createElement('div');
    d.className='it grp'+(M.every(q=>marks.has(q.id))?' sel':'');d.innerHTML='<i></i><span></span><button title="Cambiar nombre">✏</button><button title="Mostrar u ocultar">'+(M.every(q=>q.hidden)?'—':'👁')+'</button>';
    d.children[0].textContent=closed.has(g)?'▸📁':'▾📁';d.children[1].textContent=(groups[g]||'Grupo')+' ('+M.length+')';
    d.children[0].onclick=e=>{e.stopPropagation();closed.has(g)?closed.delete(g):closed.add(g);refresh()};
    d.onclick=e=>{solo=null;if(e.shiftKey||e.ctrlKey||many)toggle(M[0]);else only(objs.indexOf(M[0]));refresh()};
    d.children[2].onclick=e=>{e.stopPropagation();const n=(prompt('Nombre del grupo',groups[g]||'Grupo')||'').trim().slice(0,30);if(n){groups[g]=n;refresh();commit()}};
    d.children[3].onclick=e=>{e.stopPropagation();const h=!M.every(q=>q.hidden);M.forEach(q=>{q.hidden=h;rebuild(q)});refresh();commit()};
    L.appendChild(d);if(!closed.has(g))M.forEach(q=>item(q,objs.indexOf(q),true))})}
