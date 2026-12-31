/* Game Resources Creator: NPCs en la sala de pruebas. Un muñeco para probar golpes y un enemigo que te persigue. */
(function(){
'use strict';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),MAXHP=100,NAMES=/atac|ataq|golp|pega|espada|punch|attack|slash|hit/i;
let api=null,npcs=[],fx=[],swing=null,life=MAXHP,hurt=0,combo=0,comboT=0;
const $g=id=>document.getElementById(id);
function label(text,color,size){const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.font='900 72px Inter, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.strokeStyle='#141414';x.strokeText(text,128,50);x.fillStyle=color;x.fillText(text,128,50);
  const t=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(size*2.67,size,1);s.renderOrder=9;return s}
const free=s=>{api.S().remove(s);if(s.isMesh)s.geometry.dispose();if(s.material.map)s.material.map.dispose();s.material.dispose()};
function bar(){const c=document.createElement('canvas');c.width=128;c.height=16;const t=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.renderOrder=9;s.userData.draw=f=>{const x=c.getContext('2d');x.fillStyle='#141414';x.fillRect(0,0,128,16);x.fillStyle=f>.5?'#5ee08a':f>.25?'#ffd23f':'#ff5a5a';x.fillRect(2,2,124*f,12);t.needsUpdate=true};s.userData.draw(1);return s}
/* otro personaje de tu escena hace de NPC; si solo hay uno, es una copia teñida */
function body(enemy){const ch=api.ch(),others=api.skels().filter(k=>k!==ch.k),k=others.length?others[npcs.length%others.length]:ch.k,src=GRRig.source(k);
  const rest=GRRig.solve(src,{}),mn=V(1e9,1e9,1e9),mx=V(-1e9,-1e9,-1e9);for(const p of rest)for(const v of p.s.verts){const w=V(...v).applyQuaternion(p.dq).add(p.pos);mn.min(w);mx.max(w)}
  const group=new THREE.Group(),mats=[],tint=new THREE.Color(enemy?0xff6b6b:0x8fb8ff);
  const meshes=src.map(s=>{const own=m=>{const q=m.clone();if(k===ch.k&&q.color)q.color.multiply(tint);mats.push(q);return q},src_=s.o.mesh.material,m=new THREE.Mesh(s.o.mesh.geometry,Array.isArray(src_)?src_.map(own):own(src_));m.userData.shared=true;if(s.o.fx)m.visible=false;group.add(m);return m});
  api.S().add(group);return{k,src,meshes,mats,group,origin:V((mn.x+mx.x)/2,mn.y,(mn.z+mx.z)/2),H:Math.max(1,mx.y-mn.y)}}
function add(enemy){const ch=api.ch();if(!ch||api.driving()||npcs.length>=6)return;const n=body(enemy),a=ch.head+(npcs.length?(npcs.length%2?.6:-.6)*Math.ceil(npcs.length/2):0),d=ch.H*(enemy?3:.9);
  Object.assign(n,{act:null,next:null,enemy,hp:MAXHP,pos:V(ch.pos.x+Math.sin(a)*d,api.floor(),ch.pos.z+Math.cos(a)*d),head:a+Math.PI,vx:0,vz:0,flash:0,down:0,cool:1,walk:0,lunge:0});
  n.bar=bar();n.bar.scale.set(n.H*.5,n.H*.065,1);api.S().add(n.bar);npcs.push(n);pose(n,0)}
function drop(n){api.S().remove(n.group);for(const m of n.mats)m.dispose();free(n.bar)}
function reset(){if(api&&api.S()){npcs.forEach(drop);fx.forEach(q=>free(q.s))}npcs=[];fx=[];swing=null;life=MAXHP;hurt=combo=0;hud()}
function hud(){const b=$g('slLife');if(!b)return;b.hidden=!npcs.some(n=>n.enemy);b.firstChild.style.width=life+'%';$g('slHurt').style.opacity=Math.max(0,hurt);$g('slCombo').textContent=combo>1?'Combo x'+combo:''}
/* cuándo pega una animación: en su sonido de golpe o espada; si no tiene, a la mitad */
const hitTime=a=>{const q=a.snd&&a.snd.find(q=>q.id==='golpe'||q.id==='espada'||q.id==='disparo');return q?q.t:a.len*.5};
function onPlay(a,m){swing={t:0,at:hitTime(a),len:a.len,done:false,auto:false,pow:!!(m&&m.pow),dmg:!m||m.dmg}}
function attack(){const ch=api.ch();if(!ch||api.driving()||swing&&swing.t<swing.len||api.useMove('atk1'))return;const a=api.anims().find(a=>NAMES.test(a.name||''));if(a)api.play(a);else swing={t:0,at:.18,len:.42,done:false,auto:true,dmg:true}}
/* sin animación de ataque propia, el brazo derecho da el golpe solo */
function arm(L){if(!swing||!swing.auto||swing.t>=swing.len)return L;const u=swing.t/swing.len,name=['RightUpperArm','Right Arm'].find(n=>api.ch().src.some(s=>s.o.rig&&s.o.rig.n===n));if(!name)return L;
  return Object.assign({},L,{[name]:{q:new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.sin(Math.PI*u)*2.1,0,0)).toArray(),t:[0,0,0]}})}
/* onda de un poder en el suelo */
function ring(p,H,color){const s=new THREE.Mesh(new THREE.RingGeometry(.82,1,40),new THREE.MeshBasicMaterial({color,transparent:true,side:THREE.DoubleSide,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.set(p.x,p.y+H*.04,p.z);api.S().add(s);fx.push({s,t:.5,r:H*2.6})}
/* el enemigo usa tus ataques y poderes; sin ninguno, da su golpe simple */
function pick(){const M=api.moves();return M.length?M[Math.floor(Math.random()*M.length)]:{simple:true,dmg:true}}
const reach=(m,H)=>H*(m.pow?2.2:.8);
function enemyHit(n,m){const ch=api.ch();if(m.pow)ring(n.pos,n.H,0xff6b6b);if(Math.hypot(ch.pos.x-n.pos.x,ch.pos.z-n.pos.z)>ch.H*(m.pow?2.6:1.3)||Math.abs(ch.pos.y-n.pos.y)>ch.H||!m.dmg)return;
  life-=m.pow?18:10;hurt=.6;if(window.GRSnd)GRSnd.play('golpe');if(life<=0){life=MAXHP;hurt=1;const s=label('¡Te ganó!','#ff6b6b',ch.H*.3);s.position.set(ch.pos.x,ch.pos.y+ch.H*1.4,ch.pos.z);api.S().add(s);fx.push({s,t:1.5})}}
function pose(n,dt){const moving=n.walk>0,A=api.walkAnim(n.k,moving?'walk':'idle');let L={};
  if(n.act)L=GRAnim.sample(n.act.a,Math.min(n.act.t,n.act.a.len));else if(A)L=GRAnim.sample(A,(n.clock=(n.clock||0)+dt)%A.len);
  GRRig.solve(n.src,L).forEach((p,i)=>{const m=n.meshes[i];m.quaternion.copy(p.dq);m.position.copy(p.pos).sub(n.origin)});
  n.group.position.copy(n.pos);if(moving&&!A)n.group.position.y+=Math.abs(Math.sin(n.walk*9))*n.H*.04;
  n.group.rotation.set(0,0,0);n.group.rotateY(n.head);
  if(n.down>0)n.group.rotateX(-Math.min(1,(3-n.down)*5)*Math.PI/2);else if(n.lunge>0)n.group.rotateX(Math.sin(n.lunge/.3*Math.PI)*.4);
  n.bar.position.set(n.pos.x,n.pos.y+n.H*1.18,n.pos.z)}
function strike(w){const ch=api.ch(),f=V(Math.sin(ch.head),0,Math.cos(ch.head));let hitAny=false;if(w.pow)ring(ch.pos,ch.H,w.dmg?0xffd23f:0x8fdcc2);if(!w.dmg)return;
  for(const n of npcs){if(n.down>0)continue;const d=V(n.pos.x-ch.pos.x,0,n.pos.z-ch.pos.z),l=d.length();if(l>ch.H*(w.pow?2.6:1.6)||Math.abs(n.pos.y-ch.pos.y)>ch.H)continue;const dir=l>.01?d.normalize():f;if(!w.pow&&l>.01&&dir.dot(f)<-.1)continue;
    const dmg=(w.pow?30:18)+Math.floor(Math.random()*9);hitAny=true;n.hp-=dmg;n.flash=.18;n.act=null;const push=w.pow?dir:f;n.vx=push.x*ch.H*1.1;n.vz=push.z*ch.H*1.1;if(n.hp<=0){n.hp=0;n.down=3}n.bar.userData.draw(n.hp/MAXHP);
    const s=label('-'+dmg,'#ffd23f',ch.H*.2);s.position.set(n.pos.x,n.pos.y+n.H*1.3,n.pos.z);api.S().add(s);fx.push({s,t:.8})}
  if(hitAny){combo++;comboT=2.5;if(window.GRSnd)GRSnd.play('golpe')}}
function update(dt){const ch=api.ch();if(!ch)return;
  if(swing){swing.t+=dt;if(!swing.done&&swing.t>=swing.at){swing.done=true;strike(swing)}if(swing.t>=swing.len)swing=null}
  if((comboT-=dt)<=0)combo=0;hurt-=dt*1.8;
  for(const n of npcs){n.walk=0;n.cool-=dt;n.lunge=Math.max(0,n.lunge-dt);
    if(n.down>0){n.act=null;if((n.down-=dt)<=0){n.down=0;n.hp=MAXHP;n.bar.userData.draw(1)}}
    else if(n.enemy&&!api.driving()){const dx=ch.pos.x-n.pos.x,dz=ch.pos.z-n.pos.z,l=Math.hypot(dx,dz);n.head=Math.atan2(dx,dz);
      const w=n.act;if(!n.next)n.next=pick();
      if(w){w.t+=dt;if(!w.done&&w.t>=w.at){w.done=true;enemyHit(n,w.m)}if(w.t>=w.a.len)n.act=null}
      else if(l>reach(n.next,ch.H)){const v=ch.H*.65*dt,x=n.pos.x+dx/l*v,z=n.pos.z+dz/l*v;if(!api.hits(x,n.pos.z,n.pos.y,n.H*.16,n.H,n.H*.16))n.pos.x=x;if(!api.hits(n.pos.x,z,n.pos.y,n.H*.16,n.H,n.H*.16))n.pos.z=z;n.walk=(n.clock||0)+dt;n.clock=n.walk}
      else if(n.cool<=0){const m=n.next;n.next=null;n.cool=1.4;if(m.simple){n.lunge=.3;enemyHit(n,m)}else{n.act={a:m.a,m,t:0,at:hitTime(m.a),done:false};n.cool+=m.a.len}}}
    if(n.vx||n.vz){const x=n.pos.x+n.vx*dt,z=n.pos.z+n.vz*dt;if(!api.hits(x,z,n.pos.y,n.H*.16,n.H,n.H*.16)){n.pos.x=x;n.pos.z=z}const k=Math.exp(-9*dt);n.vx*=k;n.vz*=k;if(Math.hypot(n.vx,n.vz)<.05)n.vx=n.vz=0}
    n.flash=Math.max(0,n.flash-dt);for(const m of n.mats)if(m.emissive)m.emissive.setHex(n.flash>0?0x991111:0);
    pose(n,n.walk?0:dt)}
  for(const q of fx){q.t-=dt;if(q.r)q.s.scale.setScalar(q.r*(1-Math.max(0,q.t)*1.8));else q.s.position.y+=dt*ch.H*.5;q.s.material.opacity=Math.min(1,q.t*2)}fx=fx.filter(q=>q.t>0||(free(q.s),false));hud()}
function build(box,a){api=a;const bar_=box.querySelector('#slPin');
  bar_.insertAdjacentHTML('afterend','<button id="slDummy">🧍 Muñeco</button><button id="slEnemy">🧟 Enemigo</button><button id="slNoNpc">🧹 Quitar NPCs</button><button id="slHit">⚔️ Atacar (F)</button>');
  box.insertAdjacentHTML('beforeend','<div id="slHurt" style="position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(transparent 45%,#ff0000aa)"></div><div id="slLife" hidden style="position:absolute;left:50%;top:58px;transform:translateX(-50%);width:220px;height:12px;background:#141414;border:2px solid #141414;border-radius:8px;overflow:hidden"><i style="display:block;height:100%;width:100%;background:#5ee08a"></i></div><div id="slCombo" style="position:absolute;right:16px;top:60px;font:900 22px Inter,system-ui,sans-serif;color:#ffd23f;text-shadow:0 2px 0 #000;pointer-events:none"></div>');
  const on=(id,f)=>$g(id).onclick=e=>{f();e.currentTarget.blur()};on('slDummy',()=>add(false));on('slEnemy',()=>add(true));on('slNoNpc',reset);on('slHit',attack)}
window.GRNpc={build,reset,update,onPlay,attack,arm,add,state:()=>({life,combo,npcs:npcs.map(n=>({hp:n.hp,down:n.down>0,enemy:n.enemy,pos:n.pos.toArray()}))})};
})();
