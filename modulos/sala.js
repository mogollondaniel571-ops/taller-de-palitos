/* Game Resources Creator: sala de pruebas. Maneja tu personaje con sus animaciones y lo que lleva puesto.
   Trabaja con copias de las piezas: no cambia nada de tu escena. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z),Qt=()=>new THREE.Quaternion();
const SLOTS={idle:['Quieto',/quiet|idle|esper|reposo|respir/i],walk:['Caminar',/camin|walk|andar|paso/i],run:['Correr',/corr|run|sprint/i],jump:['Saltar',/salt|jump|brinc/i]};
let box,cv,R,S,cam,on=false,raf=0,last=0,ch=null,keys={},joy=null,yaw=0,pitch=.25,dist=14,run=false,slow=false,action=null,state='idle',st=0,from=null,blend=1,shown=null,solids=[],mine=[];
const hint=t=>{$g('hint').textContent=t};
const skels=()=>[...new Set(objs.filter(o=>o.rig&&!o.rig.acc&&!o.hidden).map(o=>o.rig.k))];
const rootRig=()=>GRRig.rootOf(ch.k).rig;
const anims=()=>{const r=rootRig();return[r.anim,...(r.lib||[])].filter(a=>a&&a.keys&&a.keys.length)};
const named=(a,i)=>a.name||'Animación '+(i+1);
function slotAnim(s){const L=anims(),want=(rootRig().slots||{})[s];if(want==='-')return null;return L.find((a,i)=>want?named(a,i)===want:SLOTS[s][1].test(named(a,i)))||null}

/* ---------- la habitación ---------- */
function mesh(w,h,d,color,x,y,z,solid){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));m.position.set(x,y+h/2,z);S.add(m);mine.push(m);
  if(solid)solids.push({mn:[x-w/2,y,z-d/2],mx:[x+w/2,y+h,z+d/2]});return m}
function room(y,H,c){const u=H,W=u*9;mesh(W*2,.2,W*2,0x2a2735,c.x,y-.2,c.z,false);const g=new THREE.GridHelper(W*2,36,0x7a6fb0,0x45405c);g.position.set(c.x,y+.01,c.z);S.add(g);mine.push(g);
  for(const[x,z,w,d]of[[0,-W,W*2,u*.3],[0,W,W*2,u*.3],[-W,0,u*.3,W*2],[W,0,u*.3,W*2]])mesh(w,u*.7,d,0x3a3650,c.x+x,y,c.z+z,true);
  /* escalones, una plataforma y cajas para probar el salto */
  for(let i=1;i<=4;i++)mesh(u*.9,u*.14*i,u*1.4,i%2?0x8fdcc2:0x6fbfa6,c.x+u*(2.2+i*.9),y,c.z+u*1.5,true);
  mesh(u*2,u*.56,u*1.4,0xb9a6f2,c.x+u*7.2,y,c.z+u*1.5,true);mesh(u*.6,u*.45,u*.6,0xf7b98b,c.x-u*2.5,y,c.z+u*2,true);mesh(u*.6,u*.8,u*.6,0xf2a9c9,c.x-u*3.4,y,c.z+u*2.8,true)}
function copyMesh(o){const m=new THREE.Mesh(o.mesh.geometry,o.mesh.material);m.userData.shared=true;m.position.copy(o.mesh.position);S.add(m);return m}

/* ---------- personaje ---------- */
function load(k){for(const m of mine){S.remove(m);if(m.geometry&&!m.userData.shared)m.geometry.dispose()}S.clear();mine=[];solids=[];
  S.add(new THREE.HemisphereLight(0xffffff,0x55506a,1.7));const dl=new THREE.DirectionalLight(0xffffff,2);dl.position.set(3,6,4);S.add(dl);
  const src=GRRig.source(k),rest=GRRig.solve(src,{}),mn=V(1e9,1e9,1e9),mx=V(-1e9,-1e9,-1e9);
  for(const p of rest)for(const v of p.s.verts){const w=V(...v).applyQuaternion(p.dq).add(p.pos);mn.min(w);mx.max(w)}
  const origin=V((mn.x+mx.x)/2,mn.y,(mn.z+mx.z)/2),H=Math.max(1,mx.y-mn.y),group=new THREE.Group();S.add(group);
  const meshes=src.map(s=>{const m=copyMesh(s.o);S.remove(m);group.add(m);return m});
  ch={k,src,meshes,origin,H,group,pos:origin.clone(),vy:0,head:0,ground:true,floor:origin.y};
  room(origin.y,H,origin);
  /* lo demás de tu escena queda como decorado sólido */
  for(const o of objs){if(o.hidden||o.rig)continue;copyMesh(o);const b=boxOf([o]);if(b.mx[1]-origin.y>H*.04)solids.push({mn:b.mn.slice(),mx:b.mx.slice()})}
  /* si aparece metido dentro de algo, empieza encima */
  for(const b of solids)if(ch.pos.x>b.mn[0]&&ch.pos.x<b.mx[0]&&ch.pos.z>b.mn[2]&&ch.pos.z<b.mx[2])ch.pos.y=Math.max(ch.pos.y,b.mx[1]);
  dist=H*2.8;action=null;state='idle';st=0;from=shown=null;blend=1;buttons()}

/* ---------- poses ---------- */
const E=(x,y,z)=>({q:Qt().setFromEuler(new THREE.Euler(x,y||0,z||0)).toArray(),t:[0,0,0]});
/* movimientos de repuesto para R6 y R15 cuando todavía no hiciste esa animación */
function auto(s,t){const L={},put=(names,e)=>{for(const n of names)L[n]=e},RA=['Right Arm','RightUpperArm'],LA=['Left Arm','LeftUpperArm'],RL=['Right Leg','RightUpperLeg'],LL=['Left Leg','LeftUpperLeg'];
  if(s==='walk'||s==='run'){const a=Math.sin(t*(s==='run'?12:8))*(s==='run'?1.1:.65);put(RA,E(a));put(LA,E(-a));put(RL,E(-a));put(LL,E(a))}
  else if(s==='jump'){put(RA,E(-2.7));put(LA,E(-2.7));put(RL,E(.35));put(LL,E(-.35))}
  else{const a=Math.sin(t*2)*.035+.035;put(RA,E(0,0,-a));put(LA,E(0,0,a))}
  return L}
function mix(a,b,u){const out={};for(const n of new Set([...Object.keys(a),...Object.keys(b)])){const x=GRRig.norm(a[n]),y=GRRig.norm(b[n]);out[n]={q:new THREE.Quaternion(...x.q).slerp(new THREE.Quaternion(...y.q),u).toArray(),t:x.t.map((v,i)=>v+(y.t[i]-v)*u)}}return out}
function setState(s){if(s===state)return;from=shown;blend=0;state=s;st=0}
function pose(dt){st+=dt;let L;
  if(action){const t=st;L=GRAnim.sample(action,Math.min(t,action.len));if(t>=action.len){action=null;from=L;blend=0;state='idle';st=0}}
  else{const a=slotAnim(state)||(state==='run'?slotAnim('walk'):null),speed=state==='run'&&a&&a===slotAnim('walk')?1.7:1;
    L=a?GRAnim.sample(a,state==='jump'?Math.min(st,a.len):(st*speed)%a.len):auto(state,st)}
  if(blend<1&&from){blend=Math.min(1,blend+dt/.15);L=mix(from,L,blend)}shown=L;
  const P=GRRig.solve(ch.src,L);P.forEach((p,i)=>{const m=ch.meshes[i];m.quaternion.copy(p.dq);m.position.copy(p.pos).sub(ch.origin)})}

/* ---------- moverse ---------- */
const hits=(x,z,y,r,h,step)=>solids.some(b=>x+r>b.mn[0]&&x-r<b.mx[0]&&z+r>b.mn[2]&&z-r<b.mx[2]&&b.mx[1]>y+step&&b.mn[1]<y+h);
function update(dt){const H=ch.H,r=H*.16;let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),iz=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
  if(joy){ix+=joy.x;iz-=joy.y}const len=Math.hypot(ix,iz),moving=len>.15,fast=run||keys.shift||(joy&&len>.95&&run);
  if(moving){const k=Math.min(1,len)/len,fx=-Math.sin(yaw),fz=-Math.cos(yaw),dx=(fx*iz-fz*ix)*k,dz=(fz*iz+fx*ix)*k,v=H*(fast?2.2:1.1)*dt,step=ch.ground?H*.16:.05;
    const nx=ch.pos.x+dx*v;if(!hits(nx,ch.pos.z,ch.pos.y,r,H,step))ch.pos.x=nx;const nz=ch.pos.z+dz*v;if(!hits(ch.pos.x,nz,ch.pos.y,r,H,step))ch.pos.z=nz;
    const want=Math.atan2(dx,dz);let d=want-ch.head;d=Math.atan2(Math.sin(d),Math.cos(d));ch.head+=d*Math.min(1,dt*14);if(action&&action.loop)action=null}
  if((keys[' ']||keys.jump)&&ch.ground){ch.vy=H*2.7;ch.ground=false;action=null;keys.jump=false}
  ch.vy-=H*7*dt;let y=ch.pos.y+ch.vy*dt;
  let floor=ch.floor;for(const b of solids)if(ch.pos.x+r>b.mn[0]&&ch.pos.x-r<b.mx[0]&&ch.pos.z+r>b.mn[2]&&ch.pos.z-r<b.mx[2]&&b.mx[1]<=ch.pos.y+H*.17)floor=Math.max(floor,b.mx[1]);
  if(y<=floor){y=floor;ch.vy=0;ch.ground=true}else ch.ground=y-floor<H*.03;ch.pos.y=y;
  if(!action)setState(!ch.ground&&Math.abs(ch.vy)>H*.3?'jump':moving?(fast?'run':'walk'):'idle');
  ch.group.position.copy(ch.pos);ch.group.rotation.y=ch.head}
function frame(n){if(!on)return;const dt=Math.min(.05,(n-last)/1000||0)*(slow?.3:1);last=n;
  try{update(dt);pose(dt)}catch(e){return fail(e)}
  const w=box.clientWidth,h=box.clientHeight;if(cv.width!==Math.round(w*R.getPixelRatio())||cv.height!==Math.round(h*R.getPixelRatio())){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const t=ch.pos.clone().add(V(0,ch.H*.7,0));cam.position.set(t.x+Math.sin(yaw)*Math.cos(pitch)*dist,t.y+Math.sin(pitch)*dist,t.z+Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(t);
  R.render(S,cam);$g('slState').textContent=action?'▶ '+(action.name||'animación'):SLOTS[state][0]+(slotAnim(state)?' (tuya)':' (automática)');raf=requestAnimationFrame(frame)}

/* ---------- controles ---------- */
function play(a){action=a;from=shown;blend=0;st=0}
function buttons(){const L=anims(),B=$g('slActs');B.textContent='';L.forEach((a,i)=>{const b=document.createElement('button');b.textContent='▶ '+named(a,i)+(i<9?' ('+(i+1)+')':'');b.onclick=()=>{play(a);b.blur()};B.appendChild(b)});
  if(!L.length){const s=document.createElement('small');s.textContent='Este personaje aún no tiene animaciones: se mueve con las automáticas.';B.appendChild(s)}
  const cfg=$g('slCfg'),names=anims().map(named),sl=rootRig().slots||{};cfg.textContent='';
  for(const[k,[label]]of Object.entries(SLOTS)){const l=document.createElement('label'),s=document.createElement('select');l.textContent=label+' ';
    for(const[v,t]of[['','Por nombre'],['-','Automática'],...names.map(n=>[n,n])]){const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o)}
    s.value=sl[k]||'';s.onchange=()=>{const r=rootRig();r.slots=Object.assign({},r.slots,{[k]:s.value});commit();s.blur()};l.appendChild(s);cfg.appendChild(l)}
  $g('slNext').hidden=skels().length<2}
function open(){const L=skels();if(!L.length)return hint('Primero agrega un personaje (🤖 Roblox Rigs) o ponle huesos al tuyo');
  if(!box)build();GRRig.off();if(window.GRCrack&&GRCrack.isOn())GRCrack.off();if(window.GREquip)GREquip.toggle(false);
  const s=objs[sel];on=true;keys={};joy=null;box.hidden=false;$g('slErr').hidden=true;try{load(s&&s.rig&&L.includes(s.rig.k)?s.rig.k:L[0])}catch(e){return fail(e)}yaw=Math.PI*.85;last=performance.now();raf=requestAnimationFrame(frame)}
/* si algo falla, se dice en pantalla en vez de dejar la sala vacía */
function fail(e){console.error(e);const m=$g('slErr');m.textContent='No pude abrir la sala. Recarga la página con Ctrl + F5. Si sigue igual, manda una captura de esto: '+(e&&e.message||e);m.hidden=false;cancelAnimationFrame(raf)}
function close(){on=false;cancelAnimationFrame(raf);box.hidden=true;$g('slCfg').hidden=true;keys={};joy=null;refresh()}

function build(){box=document.createElement('div');box.id='sala';box.hidden=true;
  box.innerHTML='<canvas></canvas><div class="top"><button id="slNo">✕ Salir</button><button id="slNext">🔄 Personaje</button><button id="slSlow">🐢 Cámara lenta</button><button id="slSet">⚙ Animaciones</button><span id="slState"></span></div>'+
    '<div id="slErr" hidden></div><div id="slCfg" hidden></div><div id="slActs"></div><div id="slJoy"><i></i></div><div class="pad"><button id="slRun">💨 Correr</button><button id="slJump">⤒ Saltar</button></div><div class="help">WASD o flechas para caminar · Espacio salta · Shift corre · arrastra para mirar</div>';
  document.body.appendChild(box);cv=box.querySelector('canvas');R=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.outputColorSpace=THREE.SRGBColorSpace;
  S=new THREE.Scene();S.background=new THREE.Color(0x17151d);cam=new THREE.PerspectiveCamera(50,1,.1,2000);
  $g('slNo').onclick=close;$g('slNext').onclick=e=>{const L=skels();load(L[(L.indexOf(ch.k)+1)%L.length]);e.target.blur()};
  $g('slSlow').onclick=e=>{slow=!slow;e.target.classList.toggle('on',slow);e.target.blur()};$g('slRun').onclick=e=>{run=!run;e.target.classList.toggle('on',run);e.target.blur()};
  $g('slSet').onclick=e=>{const c=$g('slCfg');c.hidden=!c.hidden;e.target.blur()};$g('slJump').addEventListener('pointerdown',e=>{e.preventDefault();keys.jump=true});
  /* mirar alrededor */
  let d=null;cv.addEventListener('pointerdown',e=>{d=[e.pointerId,e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!d||d[0]!==e.pointerId)return;yaw-=(e.clientX-d[1])*.008;pitch=Math.max(-.05,Math.min(1.3,pitch+(e.clientY-d[2])*.006));d=[d[0],e.clientX,e.clientY]});
  cv.addEventListener('pointerup',()=>d=null);cv.addEventListener('pointercancel',()=>d=null);
  cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(ch.H*1.2,Math.min(ch.H*7,dist*(1+Math.sign(e.deltaY)*.1)))},{passive:false});
  const J=$g('slJoy'),nub=J.firstChild;let jid=null;
  const move=e=>{const r=J.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy={x,y};nub.style.transform='translate('+x*34+'px,'+y*34+'px)'};
  J.addEventListener('pointerdown',e=>{jid=e.pointerId;J.setPointerCapture(jid);move(e)});J.addEventListener('pointermove',e=>{if(e.pointerId===jid)move(e)});
  const up=()=>{jid=null;joy=null;nub.style.transform=''};J.addEventListener('pointerup',up);J.addEventListener('pointercancel',up)}
function init(){const st=document.createElement('style');st.textContent=
  '#sala{position:fixed;inset:0;z-index:90;background:#17151d;font:12px Inter,system-ui,sans-serif;color:#ece9f4;user-select:none;touch-action:none}#sala[hidden],#sala [hidden]{display:none!important}#sala canvas{width:100%;height:100%;display:block}'+
  '#sala button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:9px;padding:9px 11px;cursor:pointer;margin:0;width:auto;height:auto}#sala button.on{background:#b9a6f2;color:#111}#sala #slNo{background:#f2a9c9;color:#111}'+
  '#sala .top{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:5px;flex-wrap:wrap;align-items:center}#slState{margin-left:auto;background:#0b0a0ecc;border-radius:8px;padding:7px 10px;font-weight:700;color:#ffe14d}'+
  '#slErr{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);width:min(440px,90vw);background:#24212b;border:1px solid #f2a9c9;border-radius:12px;padding:14px;line-height:1.6;user-select:text}'+
  '#slCfg{position:absolute;left:8px;top:52px;background:#24212bf5;border:1px solid #3a3546;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:7px}#slCfg label{display:flex;justify-content:space-between;gap:10px;align-items:center;font-weight:700}#slCfg select{background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:6px;padding:5px;max-width:170px}'+
  '#slActs{position:absolute;left:160px;right:200px;bottom:34px;display:flex;gap:5px;flex-wrap:wrap;justify-content:center}#slActs small{background:#0b0a0ecc;padding:7px 10px;border-radius:8px;color:#a49fb4}'+
  '#slJoy{position:absolute;left:22px;bottom:30px;width:112px;height:112px;border-radius:50%;background:#ffffff14;border:2px solid #ffffff33;touch-action:none}#slJoy i{position:absolute;left:33px;top:33px;width:42px;height:42px;border-radius:50%;background:#b9a6f2}'+
  '#sala .pad{position:absolute;right:16px;bottom:40px;display:flex;gap:8px}#sala #slJump{background:#8fdcc2;color:#111;padding:18px 16px}#sala .help{position:absolute;left:0;right:0;bottom:8px;text-align:center;color:#8d889d;font-size:11px;pointer-events:none}'+
  '@media(max-width:820px){#slActs{left:10px;right:10px;bottom:160px}#sala .help{display:none}#slState{margin-left:0}}';
  document.head.appendChild(st);
  const b=document.createElement('button');b.id='tPlay';b.textContent='🎮 Sala prueba';b.title='Sala de pruebas: maneja tu personaje';b.onclick=open;$g('tbar').appendChild(b);
  /* mientras juegas, los atajos del editor no actúan (para no borrar nada sin querer) */
  addEventListener('keydown',e=>{if(!on)return;const k=e.key.toLowerCase();e.stopImmediatePropagation();if(e.target.tagName==='SELECT')return;e.preventDefault();
    if(k==='escape')return close();if(/^[1-9]$/.test(k)){const a=anims()[+k-1];if(a)play(a);return}keys[k]=true},true);
  addEventListener('keyup',e=>{if(on)keys[e.key.toLowerCase()]=false},true);addEventListener('blur',()=>keys={})}
window.GRSala={init,open,close,get on(){return on},debug:()=>({pos:ch.pos.toArray(),state,H:ch.H,origin:ch.origin.toArray(),action:action&&action.name})};
})();
