/* Game Resources Creator: vehículos. Marca un modelo como vehículo y manéjalo en la sala de pruebas. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const hint=t=>{$g('hint').textContent=t},f5=n=>+n.toFixed(5);
/* un vehículo es un grupo (o un personaje con huesos) donde alguna pieza tiene la marca veh */
const keyOf=o=>o.rig?'r'+o.rig.k:o.g?'g'+o.g:'o'+o.id;
const members=k=>objs.filter(o=>keyOf(o)===k);
const list=()=>[...new Set(objs.filter(o=>o.veh&&!o.hidden).map(keyOf))];
const is=o=>!!o&&list().includes(keyOf(o));
function bounds(L){const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const o of L)if(!o.fx)for(const v of o.verts)for(let a=0;a<3;a++){const x=v[a]+o.pos[a];if(x<mn[a])mn[a]=x;if(x>mx[a])mx[a]=x}
  return{mn,mx,s:mx.map((x,a)=>x-mn[a]),c:mx.map((x,a)=>(x+mn[a])/2)}}
const nameOf=k=>{const L=members(k);return L[0]&&L[0].g&&groups[L[0].g]||'Vehículo'};
/* hacia dónde mira: de las ruedas de atrás a las de adelante; sin ruedas, el lado más largo */
function forward(L){const mean=w=>{const P=L.filter(o=>o.veh&&o.veh.w===w);if(!P.length)return null;const s=V(0,0,0);for(const o of P){const c=bounds([o]).c;s.add(V(c[0],0,c[2]))}return s.divideScalar(P.length)};
  const f=mean('f'),b=mean('b');if(f&&b&&f.distanceTo(b)>.05)return f.sub(b).normalize();
  const B=bounds(L),flip=L.some(o=>o.veh&&o.veh.flip)?-1:1;return B.s[0]>=B.s[2]?V(flip,0,0):V(0,0,flip)}
/* una rueda: redonda, delgada, abajo y mucho más chica que todo el vehículo */
function looksWheel(o,B){const b=bounds([o]),i=b.s.indexOf(Math.min(b.s[0],b.s[1],b.s[2]));if(i===1)return false;const r=b.s[1],w=b.s[i===0?2:0];
  return Math.abs(r-w)<Math.max(r,w)*.2&&b.s[i]<r*.85&&b.c[1]<B.c[1]&&r<Math.max(B.s[0],B.s[2])*.45}
function autoWheels(L){const B=bounds(L),ax=B.s[0]>=B.s[2]?0:2;let n=0;for(const o of L){const w=!o.txt&&looksWheel(o,B)?(bounds([o]).c[ax]>=B.c[ax]?'f':'b'):'';if(w)n++;o.veh=Object.assign({},o.veh,{w})}return n}

/* ---------- el vehículo dentro de la sala ---------- */
function create(S,k){const L=members(k).filter(o=>!o.hidden),B=bounds(L),fw=forward(L),origin=V(B.c[0],B.mn[1],B.c[2]),lat=V(0,1,0).cross(fw).normalize();
  const along=Math.abs(fw.x)*B.s[0]+Math.abs(fw.z)*B.s[2],wide=Math.abs(lat.x)*B.s[0]+Math.abs(lat.z)*B.s[2],fly=L.some(o=>o.veh&&o.veh.fly);
  const group=new THREE.Group(),wheels=[];group.position.copy(origin);S.add(group);let radius=0;
  const fx=[];for(const o of L){const m=new THREE.Mesh(o.mesh.geometry,o.mesh.material);m.userData.shared=true;const w=o.veh&&o.veh.w;
    if(o.fx){m.visible=false;m.position.copy(o.mesh.position).sub(origin);group.add(m);fx.push([o,m]);continue}
    if(!w){m.position.copy(o.mesh.position).sub(origin);group.add(m);continue}
    const b=bounds([o]),c=V(...b.c),pivot=new THREE.Group(),spin=new THREE.Group();pivot.position.copy(c).sub(origin);m.position.copy(o.mesh.position).sub(c);spin.add(m);pivot.add(spin);group.add(pivot);
    if(w!=='p')radius=Math.max(radius,b.s[1]/2);wheels.push({w,pivot,spin,r:Math.max(.02,w==='p'?1:b.s[1]/2),ang:0})}
  const h0=Math.atan2(fw.x,fw.z),base=Math.max(.2,along*.62);
  const car={fx,k,name:nameOf(k),group,len:along,wide,h:Math.max(.1,B.s[1]),fly,radius,head:h0,h0,pos:origin.clone(),v:0,vy:0,steer:0,floor:origin.y,
    solid:{mn:[0,0,0],mx:[0,0,0],car:k},
    box(){const s=Math.abs(Math.sin(this.head)),c=Math.abs(Math.cos(this.head)),wx=(this.len*s+this.wide*c)/2,wz=(this.len*c+this.wide*s)/2;
      this.solid.mn=[this.pos.x-wx,this.pos.y,this.pos.z-wz];this.solid.mx=[this.pos.x+wx,this.pos.y+this.h,this.pos.z+wz]},
    /* in: gas (-1..1), turn (-1..1), brake, turbo, up (-1..1); solids = paredes y cajas */
    update(dt,i,solids){const Lv=this.len,max=Lv*(i.turbo?4.5:2.8),acc=Lv*2.2;
      if(i.gas>0)this.v+=acc*(this.v<0?2.5:1)*i.gas*dt;else if(i.gas<0)this.v+=acc*(this.v>0?2.5:.7)*i.gas*dt;else this.v-=Math.sign(this.v)*Math.min(Math.abs(this.v),Lv*.9*dt);
      if(i.brake)this.v-=Math.sign(this.v)*Math.min(Math.abs(this.v),Lv*6*dt);
      this.v=Math.max(-max*.4,Math.min(max,this.v));
      this.steer+=(i.turn*-.52-this.steer)*Math.min(1,dt*7);
      const grip=this.fly?Math.max(.35,Math.min(1,Math.abs(this.v)/(Lv*.8))):Math.max(-1,Math.min(1,this.v/(Lv*.6)));
      let head=this.head+(this.fly?this.steer*2.6*dt*(this.v<-.01?-1:1):this.v*Math.tan(this.steer)/base*dt/(1+Math.abs(this.v)/(Lv*2.5)));
      const nx=this.pos.x+Math.sin(head)*this.v*dt,nz=this.pos.z+Math.cos(head)*this.v*dt;
      const step=this.fly?.01:Math.max(this.radius*1.1,Lv*.07),r=this.wide*.42,reach=Math.max(0,Lv/2-r);
      const hit=(x,z,h)=>[-reach,0,reach].some(d=>{const px=x+Math.sin(h)*d,pz=z+Math.cos(h)*d;return solids.some(b=>b.car!==this.k&&px+r>b.mn[0]&&px-r<b.mx[0]&&pz+r>b.mn[2]&&pz-r<b.mx[2]&&b.mx[1]>this.pos.y+step&&b.mn[1]<this.pos.y+this.h)});
      /* si ya estaba pegado a algo, se le deja salir */
      if(!hit(nx,nz,head)||hit(this.pos.x,this.pos.z,this.head)){this.pos.x=nx;this.pos.z=nz;this.head=head}else this.v*=-.25;
      let floor=this.floor;for(const b of solids)if(b.car!==this.k&&this.pos.x+r>b.mn[0]&&this.pos.x-r<b.mx[0]&&this.pos.z+r>b.mn[2]&&this.pos.z-r<b.mx[2]&&b.mx[1]<=this.pos.y+step+.001)floor=Math.max(floor,b.mx[1]);
      if(this.fly){this.vy+=((i.up||0)*Lv*1.6-this.vy)*Math.min(1,dt*4);this.pos.y=Math.max(floor,Math.min(this.floor+Lv*8,this.pos.y+this.vy*dt))}
      else{this.vy-=Lv*9*dt;let y=this.pos.y+this.vy*dt;if(y<=floor){y=floor;this.vy=0}this.pos.y=y}
      this.apply(dt,grip)},
    apply(dt){this.group.position.copy(this.pos);this.group.rotation.y=this.head-this.h0;
      const air=this.fly&&this.pos.y>this.floor+this.len*.05;this.group.rotation.x=0;
      for(const q of wheels){if(q.w==='p'){q.ang+=dt*(this.driven?28:0);q.spin.rotation.y=q.ang;continue}
        q.ang+=(air?0:this.v)*dt/q.r;q.spin.quaternion.setFromAxisAngle(lat,q.ang);if(q.w==='f')q.pivot.rotation.y=this.steer}
      this.box()}};
  car.box();return car}

/* ---------- ventana para marcar vehículos ---------- */
let pan=null,btn=null,picking=false,arrow=null,cur=null;
function selectedKey(){const o=objs[sel];if(!o)return null;
  if(!o.rig&&!o.g&&marks.size>1){const L=objs.filter(q=>marks.has(q.id)&&!q.rig),g=uid++;groups[g]='Vehículo';for(const q of L)q.g=g}
  return keyOf(o)}
function mark(fly){const k=selectedKey();if(!k)return hint('Primero toca tu carro, avión o barco');const L=members(k);
  /* una pieza suelta también vale: se vuelve su propio grupo */
  if(k[0]==='o'){const g=uid++;groups[g]='Vehículo';L[0].g=g;return mark(fly)}
  const had=L.some(o=>o.veh&&o.veh.w);if(!had)autoWheels(L);for(const o of L)o.veh=Object.assign({w:''},o.veh,{fly:!!fly});
  cur=k;refresh();commit();draw();const n=L.filter(o=>o.veh.w&&o.veh.w!=='p').length,p=L.filter(o=>o.veh.w==='p').length;
  hint((fly?'🚁 Vehículo que vuela':'🚗 Vehículo')+' listo · '+n+' rueda'+(n===1?'':'s')+(p?' y '+p+' hélice'+(p===1?'':'s'):'')+' · pruébalo con 🎮')}
function unmark(){const k=cur||selectedKey();if(!k)return;for(const o of members(k))delete o.veh;cur=null;refresh();commit();draw();hint('Ya no es un vehículo')}
function flip(){const k=cur;if(!k)return;const L=members(k);for(const o of L){const v=Object.assign({},o.veh);v.w=v.w==='f'?'b':v.w==='b'?'f':v.w;v.flip=!v.flip;o.veh=v}commit();draw();hint('🔁 Cambié cuál es el frente')}
/* que sea de un tamaño creíble junto al personaje */
function fit(){const k=cur;if(!k)return;const L=members(k),B=bounds(L),len=Math.max(B.s[0],B.s[2]),man=objs.filter(o=>o.rig&&keyOf(o)!==k&&!o.rig.acc&&!o.hidden&&!list().includes(keyOf(o)));
  const tall=man.length?bounds(man.filter(o=>o.rig.k===man[0].rig.k)).s[1]:5,s=tall*2.2/len,p=[B.c[0],B.mn[1],B.c[2]];
  for(const o of L){o.pos=o.pos.map((x,a)=>f5(p[a]+(x-p[a])*s));o.verts=o.verts.map(v=>v.map(x=>f5(x*s)));if(o.pv)o.pv=o.pv.map(x=>x*s);if(o.rig&&o.rig.j)o.rig.j=o.rig.j.map(x=>f5(x*s));rebuild(o)}
  /* si quedó encima del personaje, se corre a un lado */
  if(man.length){const M=bounds(man),N=bounds(L);if(N.mn[0]<M.mx[0]&&N.mx[0]>M.mn[0]&&N.mn[2]<M.mx[2]&&N.mx[2]>M.mn[2]){const d=M.mx[0]+1-N.mn[0];for(const o of L){o.pos=[f5(o.pos[0]+d),o.pos[1],o.pos[2]];rebuild(o)}}}
  refresh();commit();draw();hint('📏 Ahora es del tamaño justo para un personaje')}
function draw(){if(arrow){sc.remove(arrow);arrow=null}if(!pan||pan.hidden){wake();return}
  const o=objs[sel];cur=o&&is(o)?keyOf(o):cur&&list().includes(cur)?cur:null;
  const L=cur?members(cur):[],w=L.filter(o=>o.veh&&o.veh.w&&o.veh.w!=='p').length,p=L.filter(o=>o.veh&&o.veh.w==='p').length;
  $g('vhInfo').textContent=cur?nameOf(cur)+' · '+w+' ruedas'+(p?' · '+p+' hélices':'')+(L.some(o=>o.veh&&o.veh.fly)?' · vuela':''):'Toca tu modelo y elige cómo se mueve.';
  for(const id of['vhWheel','vhProp','vhFlip','vhFit','vhNo'])$g(id).hidden=!cur;
  if(cur){const B=bounds(L),d=forward(L),len=Math.max(B.s[0],B.s[2]);arrow=new THREE.ArrowHelper(d,V(B.c[0],B.mx[1]+len*.12,B.c[2]),len*.6,0xffe14d,len*.18,len*.1);sc.add(arrow)}wake()}
function picking_(v){picking=v;for(const[id,w,t]of[['vhWheel','w','👆 Marcar ruedas'],['vhProp','p','🌀 Marcar hélices']]){const b=$g(id),on=v===w;b.textContent=on?'✔ Listo':t;b.classList.toggle('on',on)}
  if(v)hint(v==='p'?'Toca cada hélice (otra vez para quitarla)':'Toca cada rueda (otra vez para quitarla)')}
function down(e){if(!picking||!pan||pan.hidden||e.target!==$g('gl'))return;e.preventDefault();e.stopImmediatePropagation();
  const r=$g('gl').getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);
  const h=ray.intersectObjects(members(cur).filter(o=>!o.hidden).map(o=>o.mesh),false)[0];if(!h)return hint('Toca una pieza de tu vehículo');
  const o=h.object.userData.o,v=Object.assign({w:''},o.veh),B=bounds(members(cur)),d=forward(members(cur)),c=bounds([o]).c;
  v.w=v.w?'':picking==='p'?'p':((c[0]-B.c[0])*d.x+(c[2]-B.c[2])*d.z>=0?'f':'b');o.veh=v;commit();draw()}
function toggle(v){pan.hidden=!v;btn.classList.toggle('on',v);picking_(false);draw()}
function init(){const st=document.createElement('style');st.textContent=
  '#vhPan{position:fixed;left:150px;top:62px;z-index:56;width:240px;max-height:calc(100vh - 80px);overflow:auto;display:flex;flex-direction:column;gap:7px;padding:12px;background:#24212b;border:1px solid #3a3546;border-radius:12px;color:#ece9f4;font:13px Inter,system-ui,sans-serif}#vhPan[hidden],#vhPan [hidden]{display:none}'+
  '#vhPan button{font:700 12.5px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:8px;padding:9px;cursor:pointer;margin:0;width:auto;height:auto}#vhPan button.ok{background:#8fdcc2;color:#111}#vhPan button.on{background:#ffe14d;color:#111}#vhPan small{color:#a49fb4;line-height:1.5}@media(max-width:820px){#vhPan{left:84px}}';document.head.appendChild(st);
  pan=document.createElement('div');pan.id='vhPan';pan.hidden=true;
  pan.innerHTML='<b>🚗 Vehículo</b><small id="vhInfo"></small><button class="ok" id="vhLand">🚗 Va por el suelo</button><button class="ok" id="vhFly">🚁 Vuela (dron, avión)</button><button id="vhWheel">👆 Marcar ruedas</button><button id="vhProp">🌀 Marcar hélices</button><button id="vhFlip">🔁 Cambiar el frente</button><button id="vhFit">📏 Tamaño para personaje</button><button id="vhGo">🎮 Manejarlo</button><button id="vhNo">🗑 Ya no es vehículo</button><button id="vhX">✕ Cerrar</button><small>La flecha amarilla marca el frente. Los carros del chat 💬 ya vienen listos.</small>';
  document.body.appendChild(pan);
  $g('vhLand').onclick=()=>mark(false);$g('vhFly').onclick=()=>mark(true);$g('vhWheel').onclick=()=>picking_(picking==='w'?false:'w');$g('vhProp').onclick=()=>picking_(picking==='p'?false:'p');
  $g('vhFlip').onclick=flip;$g('vhFit').onclick=fit;$g('vhNo').onclick=unmark;$g('vhX').onclick=()=>toggle(false);
  $g('vhGo').onclick=()=>{if(!cur)return hint('Primero márcalo como vehículo');toggle(false);GRSala.open(cur)};
  addEventListener('pointerdown',down,true);addEventListener('pointerup',e=>{if(!pan.hidden&&!picking&&e.target===$g('gl'))setTimeout(()=>{cur=null;draw()},60)});
  btn=document.createElement('button');btn.id='tCar';btn.textContent='🚗 Vehículo';btn.title='Convierte un modelo en un vehículo que se maneja';btn.onclick=()=>toggle(pan.hidden);$g('tbar').appendChild(btn)}
window.GRVeh={init,create,list,is,keyOf,members,forward,autoWheels,toggle};
})();
