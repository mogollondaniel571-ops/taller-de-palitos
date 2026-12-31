/* Game Resources Creator: partículas 3D. Cada emisor es un piquito que se mueve, gira y agranda como cualquier pieza. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z),hint=t=>{$g('hint').textContent=t};
/* rate=por segundo, spread=apertura, g=gravedad (hacia abajo), s=tamaño inicial y final, r=ancho de donde salen */
const PRE={
 fuego:{n:'Fuego',i:'🔥',rate:45,life:.8,speed:1.5,spread:14,g:-1,s:[.5,.08],c:['#ffd23f','#ff3a00'],a:.9,add:1,shape:'soft',r:.16,turb:1},
 humo:{n:'Humo',i:'🌫',rate:14,life:2.6,speed:.8,spread:16,g:-.25,s:[.3,1.2],c:['#9aa3b5','#4a505c'],a:.55,shape:'soft',r:.08,turb:.6},
 chispas:{n:'Chispas',i:'✨',rate:40,life:.9,speed:3.4,spread:45,g:6,s:[.14,.03],c:['#fff3b0','#ff8a2a'],a:1,add:1,shape:'soft',r:.03},
 magia:{n:'Magia',i:'🪄',rate:26,life:1.6,speed:.7,spread:180,g:-.4,s:[.3,.04],c:['#ffffff','#b06bff'],a:1,add:1,shape:'star',r:.3,turb:1.2},
 brillos:{n:'Brillos',i:'⭐',rate:9,life:1.4,speed:.15,spread:180,g:0,s:[.32,.02],c:['#fffbe0','#ffd23f'],a:1,add:1,shape:'star',r:.6},
 lluvia:{n:'Lluvia',i:'🌧',rate:110,life:1,speed:6,spread:2,g:6,s:[.11,.1],c:['#cfe9ff','#6aaeea'],a:.85,shape:'drop',r:2.2,down:1},
 nieve:{n:'Nieve',i:'❄',rate:40,life:3.6,speed:.9,spread:18,g:.15,s:[.14,.12],c:['#ffffff','#dbeaff'],a:1,shape:'soft',r:2.2,turb:.8,down:1},
 confeti:{n:'Confeti',i:'🎉',rate:60,life:2.2,speed:4,spread:38,g:4,s:[.15,.13],c:['#ffffff','#ffffff'],a:1,shape:'square',r:.1,rainbow:1,drag:1.2},
 burbujas:{n:'Burbujas',i:'🫧',rate:10,life:2.4,speed:.6,spread:30,g:-.35,s:[.14,.3],c:['#bfeaff','#57e6ff'],a:.95,add:1,shape:'ring',r:.25,turb:.7},
 hojas:{n:'Hojas',i:'🍃',rate:9,life:3.5,speed:.5,spread:60,g:.5,s:[.18,.16],c:['#7ddc5a','#e8772e'],a:1,shape:'square',r:1.4,turb:1.6,down:1},
 fuente:{n:'Fuente',i:'⛲',rate:90,life:1.3,speed:3.6,spread:14,g:6,s:[.14,.1],c:['#dff6ff','#2a8be0'],a:.9,shape:'soft',r:.04},
 id:{n:'Mi efecto',i:'🔢',rate:0,life:1,speed:0,spread:0,g:0,s:[0,0],c:['#b9a6f2','#b9a6f2'],a:0,shape:'soft',r:0},
 luz:{n:'Lámpara',i:'💡',rate:0,life:1,speed:0,spread:0,g:0,s:[0,0],c:['#fff1c4','#ffd98a'],a:0,shape:'soft',r:0},
 escape:{n:'Escape',i:'💨',rate:22,life:.9,speed:1,spread:14,g:-.35,s:[.14,.55],c:['#c9d0dc','#6a707c'],a:.6,shape:'soft',r:.03,turb:.4,back:1,move:1}};
const MAX=240;
/* ---------- dibujos de cada partícula ---------- */
const TX={};
function tex(shape){if(TX[shape])return TX[shape];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=x.strokeStyle='#fff';x.translate(32,32);
  if(shape==='star'){x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?8:31;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill()}
  else if(shape==='square'){x.rotate(.5);x.fillRect(-20,-14,40,28)}
  else if(shape==='ring'){x.lineWidth=6;x.beginPath();x.arc(0,0,27,0,7);x.stroke();x.beginPath();x.arc(-10,-11,6,0,7);x.fill()}
  else if(shape==='drop'){x.beginPath();x.ellipse(0,0,7,30,0,0,7);x.fill()}
  else{const g=x.createRadialGradient(0,0,0,0,0,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-32,-32,64,64)}
  return TX[shape]=new THREE.CanvasTexture(c)}
const VS='attribute float size;attribute vec4 tint;uniform float scale;varying vec4 vT;void main(){vT=tint;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*scale/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}';
const FS='uniform sampler2D map;varying vec4 vT;void main(){vec4 t=texture2D(map,gl_PointCoord);float a=t.a*vT.a;if(a<.01)discard;gl_FragColor=vec4(vT.rgb,a);}';
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
/* ---------- sistema ---------- */
function system(scene){const E=new Map(),scale={value:600};
  function emitter(o){const g=new THREE.BufferGeometry(),n=MAX,P=new Float32Array(n*3),S=new Float32Array(n),C=new Float32Array(n*4);
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('size',new THREE.BufferAttribute(S,1));g.setAttribute('tint',new THREE.BufferAttribute(C,4));
    const m=new THREE.ShaderMaterial({uniforms:{map:{value:null},scale},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false});
    const pts=new THREE.Points(g,m);pts.frustumCulled=false;scene.add(pts);return{o,pts,g,m,P,S,C,L:[],acc:0,last:null,mesh:null}}
  function drop(e){if(e.ext)e.ext.dispose();scene.remove(e.pts);e.g.dispose();e.m.dispose()}
  return{
    /* list = [[objeto, malla]] */
    sync(list){const keep=new Set(list.map(q=>q[0].id));for(const[id,e]of E)if(!keep.has(id)){drop(e);E.delete(id)}
      for(const[o,mesh]of list){let e=E.get(o.id);if(!e){e=emitter(o);E.set(o.id,e)}e.o=o;e.mesh=mesh}},
    update(dt,camera,renderer){const h=renderer.domElement.height;scale.value=h/(2*Math.tan(camera.fov*Math.PI/360));
      for(const e of E.values()){const f=e.o.fx;
        /* un efecto 2D traído con su ID tiene sus propias capas */
        if(f.k==='id'){if(!window.GRFx3D||!f.def)continue;e.mesh.updateWorldMatrix(true,false);const at=e.mesh.localToWorld(e.o.verts.slice(0,4).reduce((s,p)=>s.add(V(...p)),V(0,0,0)).divideScalar(4));
          if(!e.ext||e.def!==f.def){if(e.ext)e.ext.dispose();e.def=f.def;e.ext=GRFx3D.create(scene,f.def)}
          const sp=e.last?at.distanceTo(e.last)/Math.max(dt,.001):0;e.last=at.clone();e.ext.update(dt,e.mesh,at,camera,renderer,f,!(e.o.hidden||(f.move&&sp<.25)));continue}
        const D=PRE[f.k]||PRE.fuego,v=e.o.verts,five=v.length===5;
        const mean=L=>L.reduce((s,p)=>s.add(V(...p)),V(0,0,0)).divideScalar(L.length);
        e.mesh.updateWorldMatrix(true,false);const base=e.mesh.localToWorld(mean(five?v.slice(0,4):v)),tip=five?e.mesh.localToWorld(V(...v[4])):base.clone().add(V(0,.35,0));
        const dir=tip.sub(base),k=Math.max(.15,dir.length()/.35);dir.normalize();
        const speed=e.last?base.distanceTo(e.last)/Math.max(dt,.001):0;e.last=base.clone();
        const col=[rgb(f.c0),rgb(f.c1)],on=!(e.o.hidden||(f.move&&speed<.25));
        e.acc+=on?D.rate*f.amount*dt:0;if(!on)e.acc=0;
        const side=(Math.abs(dir.y)<.9?V(0,1,0):V(1,0,0)).cross(dir).normalize(),up=dir.clone().cross(side);
        while(e.acc>=1){e.acc-=1;if(e.L.length>=MAX)continue;const a=Math.random()*Math.PI*2,t=Math.random()*D.spread*Math.PI/180,
            d=dir.clone().multiplyScalar(Math.cos(t)).addScaledVector(side,Math.sin(t)*Math.cos(a)).addScaledVector(up,Math.sin(t)*Math.sin(a)),ra=Math.sqrt(Math.random())*D.r*k,aa=Math.random()*Math.PI*2;
          const p=base.clone().addScaledVector(side,Math.cos(aa)*ra).addScaledVector(up,Math.sin(aa)*ra);
          const hue=D.rainbow?new THREE.Color().setHSL(Math.random(),.9,.6):null;
          e.L.push({p,v:d.multiplyScalar(D.speed*f.speed*k*(.7+Math.random()*.6)),age:0,life:D.life*(.7+Math.random()*.5),hue,ph:Math.random()*9})}
        let n=0;e.L=e.L.filter(q=>(q.age+=dt)<q.life);
        for(const q of e.L){q.v.y-=D.g*k*dt;if(D.drag)q.v.multiplyScalar(Math.exp(-D.drag*dt));if(D.turb){q.v.x+=Math.sin(q.age*5+q.ph)*D.turb*k*dt;q.v.z+=Math.cos(q.age*4+q.ph*2)*D.turb*k*dt}q.p.addScaledVector(q.v,dt);
          const u=q.age/q.life,i=n*3;e.P[i]=q.p.x;e.P[i+1]=q.p.y;e.P[i+2]=q.p.z;e.S[n]=(D.s[0]+(D.s[1]-D.s[0])*u)*f.size*k;
          const c=q.hue?[q.hue.r,q.hue.g,q.hue.b]:[0,1,2].map(j=>col[0][j]+(col[1][j]-col[0][j])*u);e.C.set([c[0],c[1],c[2],D.a*Math.min(1,u*10)*Math.min(1,(1-u)*2.2)],n*4);n++}
        e.g.setDrawRange(0,n);for(const a of['position','size','tint'])e.g.attributes[a].needsUpdate=true;
        e.m.uniforms.map.value=tex(D.shape);const blend=D.add?THREE.AdditiveBlending:THREE.NormalBlending;if(e.m.blending!==blend){e.m.blending=blend;e.m.needsUpdate=true}}},
    count:()=>[...E.values()].reduce((a,e)=>a+(e.ext?e.ext.count():e.L.length),0),
    dispose(){for(const e of E.values())drop(e);E.clear()}}}

/* ---------- en el modelador ---------- */
let SYS=null,pan=null,btn=null,paused=false,last=0;
function tick(){const L=objs.filter(o=>o.fx&&!o.hidden);if(!L.length){if(SYS){SYS.dispose();SYS=null;wake()}return}
  if(document.hidden||paused||(window.GRSala&&GRSala.on))return;const n=performance.now(),dt=Math.min(.08,(n-last)/1000||.033);last=n;
  if(!SYS)SYS=system(sc);SYS.sync(L.map(o=>[o,o.mesh]));SYS.update(window.ECO?dt*.9:dt,cam,rend);wake()}
const selFx=()=>{const o=objs[sel];return o&&o.fx?o:null};
function add(kind,extra){const D=Object.assign({},PRE[kind],extra&&{n:extra.name}),host=objs[sel]&&!objs[sel].fx?objs[sel]:null;
  /* dónde ponerlo: encima de lo elegido, arriba si es lluvia, atrás si es el escape */
  let at=V(0,.2,0),dir=V(0,1,0);
  if(host){const group=host.g&&!host.rig?objs.filter(o=>o.g===host.g&&!o.fx):[host],B=boxOf(group);at=V(B.c[0],B.mx[1]+.05,B.c[2]);
    if(D.back){let f=V(1,0,0);if(window.GRVeh&&GRVeh.is(host))f=GRVeh.forward(GRVeh.members(GRVeh.keyOf(host)).filter(o=>!o.fx));
      const along=Math.abs(f.x)*B.s[0]+Math.abs(f.z)*B.s[2],side=V(0,1,0).cross(f);at=V(B.c[0],B.mn[1]+B.s[1]*.2,B.c[2]).addScaledVector(f,-along/2-.05).addScaledVector(side,(Math.abs(side.x)*B.s[0]+Math.abs(side.z)*B.s[2])*.22);dir=f.clone().negate()}}
  if(D.down){at.y+=host?2.5:4;dir=V(0,-1,0)}
  const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir),g=prim('pyr'),col=hex2c(extra?extra.color:D.c[0]===D.c[1]?'#b9a6f2':D.c[1]);
  const verts=g.verts.map(v=>V(v[0]*.22,(v[1]+.5)*.35,v[2]*.22).applyQuaternion(q).toArray().map(n=>+n.toFixed(5)));
  const o=addObj({type:'pyr',pos:at.toArray().map(n=>+n.toFixed(5)),verts,faces:g.faces.map(f=>({v:f.v,c:col.slice()})),nm:'✨ '+D.n,fx:Object.assign({k:kind,c0:D.c[0],c1:D.c[1],amount:1,size:1,speed:1,move:!!D.move},extra&&{def:extra.def,id:extra.id,c0:extra.color,c1:extra.color})});
  /* queda pegado al objeto para que se mueva con él */
  if(host){if(host.rig){const b=host.rig.acc?GRRig.skeleton(host.rig.k).find(x=>!x.rig.acc&&x.rig.n===host.rig.p):host;if(b){const used=new Set(GRRig.skeleton(b.rig.k).map(x=>x.rig.n));let i=1,nm;do nm='Efecto '+i++;while(used.has(nm));
        o.rig={k:b.rig.k,n:nm,p:b.rig.n,q:b.rig.q.slice(),base:[0,0,0,1],t:[0,0,0],j:[0,0,0],acc:{id:uid++,name:D.n,slot:'free'}};o.kind='obj'}}
    else{if(!host.g){const g2=uid++;groups[g2]=window.GRName?GRName.name(host):'Objeto';host.g=g2}o.g=host.g;if(host.veh)o.veh={w:'',fly:host.veh.fly}}}
  solo=null;marks=new Set([o.id]);sel=objs.indexOf(o);selFace=-1;setTool('move');refresh();commit();draw();
  hint(D.i+' '+D.n+' puesto')}
/* poner un efecto 2D con su ID */
async function addId(id){id=String(id||'').replace(/\D/g,'');if(!id)return hint('Escribe el ID del efecto');let r=null;try{r=await GRFxID.get(id)}catch(_){}
  if(!r)return hint('No encontré ese ID en este navegador');const def=JSON.parse(r.body),first=def.layers.find(l=>l.vis!==false)||def.layers[0];add('id',{name:r.name,def,id:r.id,color:first.c0})}
async function drawIds(){const box=$g('fxIds');if(!box||!window.GRFxID)return;let L=[];try{L=await GRFxID.all()}catch(_){}box.textContent='';for(const r of L.slice(0,6)){const b=document.createElement('button');b.textContent=r.name+' · '+r.id;b.onclick=()=>addId(r.id);box.appendChild(b)}}
/* para Roblox cada capa del efecto se vuelve un emisor parecido */
function idLayers(o){const f=o.fx,dyn={soft:'fire_main',blob:'smoke_main'};return f.def.layers.filter(l=>l.vis!==false).map(l=>{const a=l.angle*Math.PI/180,d=V(Math.cos(a),-Math.sin(a),0),k=f.size,cy=f.def.G.cy,rate=l.mode==='stream'?l.count:l.count/cy;
  return{name:l.name,off:[(l.ox||0)/100*k,-(l.oy||0)/100*k,0],dir:d,tex:dyn[l.shape]||'sparkles_main',rate:rate*f.amount,life:l.life,speed:l.speed/100*f.speed*k,spread:Math.min(180,l.spread/2),s0:l.s0/50*k,s1:l.s1/50*k,c0:l.c0,c1:l.c1,a:l.alpha,add:l.blend==='add',g:(l.gravity||0)/100*k,drag:l.drag||0}})}
/* script para Roblox Studio con todos los emisores de la escena */
function script(){const L=objs.filter(o=>o.fx&&!o.hidden);if(!L.length)return null;const lamp=o=>o.fx.k==='luz';const n=x=>+x.toFixed(3),hex=h=>'Color3.fromHex("'+h+'")';
  const out=['-- Partículas de Game Resources Creator','-- Pégalo en la Barra de comandos de Roblox Studio y pulsa Enter','local carpeta = Instance.new("Folder")','carpeta.Name = "ParticulasGRC"','carpeta.Parent = workspace'];
  L.forEach((o,i)=>{if(o.fx.k==='id'){const v=o.verts,base=[0,1,2].map(a=>o.pos[a]+(v[0][a]+v[1][a]+v[2][a]+v[3][a])/4);
      for(const q of idLayers(o))out.push('','do','\tlocal p = Instance.new("Part")','\tp.Name = '+JSON.stringify(q.name+' '+(i+1)),'\tp.Anchored, p.CanCollide, p.Transparency = true, false, 1','\tp.Size = Vector3.new(0.2, 0.2, 0.05)',
        '\tlocal pos = Vector3.new('+base.map((x,j)=>n(x+q.off[j])).join(', ')+')','\tp.CFrame = CFrame.lookAt(pos, pos + Vector3.new('+[q.dir.x,q.dir.y,q.dir.z].map(n).join(', ')+'))','\tlocal e = Instance.new("ParticleEmitter")','\te.Texture = "rbxasset://textures/particles/'+q.tex+'.dds"','\te.EmissionDirection = Enum.NormalId.Front',
        '\te.Rate = '+n(q.rate),'\te.Lifetime = NumberRange.new('+n(q.life*.7)+', '+n(q.life)+')','\te.Speed = NumberRange.new('+n(q.speed*.6)+', '+n(q.speed)+')','\te.SpreadAngle = Vector2.new('+n(q.spread)+', '+n(q.spread)+')','\te.Size = NumberSequence.new('+n(q.s0)+', '+n(q.s1)+')',
        '\te.Color = ColorSequence.new('+hex(q.c0)+', '+hex(q.c1)+')','\te.Transparency = NumberSequence.new('+n(1-q.a)+', 1)','\te.LightEmission = '+(q.add?1:0),'\te.Acceleration = Vector3.new(0, '+n(-q.g)+', 0)','\te.Drag = '+n(q.drag),'\te.Parent = p','\tp.Parent = carpeta','end');return}
    if(lamp(o)){const v=o.verts,p=[0,1,2].map(a=>o.pos[a]+(v[0][a]+v[1][a]+v[2][a]+v[3][a])/4);
      out.push('','do -- Lámpara','\tlocal p = Instance.new("Part")','\tp.Name = "Lampara '+(i+1)+'"','\tp.Anchored, p.CanCollide, p.Transparency = true, false, 1','\tp.Size = Vector3.new(0.2, 0.2, 0.2)','\tp.Position = Vector3.new('+p.map(n).join(', ')+')',
        '\tlocal l = Instance.new("PointLight")','\tl.Color = '+hex(o.fx.c0),'\tl.Brightness = '+n(2*o.fx.amount),'\tl.Range = '+n(Math.min(60,12*o.fx.size)),'\tl.Parent = p','\tp.Parent = carpeta','end');return}
    const f=o.fx,D=PRE[f.k]||PRE.fuego,v=o.verts,base=[0,1,2].map(a=>o.pos[a]+(v[0][a]+v[1][a]+v[2][a]+v[3][a])/4),d=V(o.pos[0]+v[4][0]-base[0],o.pos[1]+v[4][1]-base[1],o.pos[2]+v[4][2]-base[2]),k=Math.max(.15,d.length()/.35);d.normalize();
    const W=Math.max(.05,D.r*2*k),dyn=D.shape==='soft'?(D.add?'fire_main':'smoke_main'):'sparkles_main';
    out.push('','do -- '+D.n,'\tlocal p = Instance.new("Part")','\tp.Name = "'+D.n+' '+(i+1)+'"','\tp.Anchored, p.CanCollide, p.Transparency = true, false, 1','\tp.Size = Vector3.new('+n(W)+', '+n(W)+', 0.05)',
      '\tlocal pos = Vector3.new('+base.map(n).join(', ')+')','\tp.CFrame = CFrame.lookAt(pos, pos + Vector3.new('+[d.x,d.y,d.z].map(n).join(', ')+'))',
      '\tlocal e = Instance.new("ParticleEmitter")','\te.Texture = "rbxasset://textures/particles/'+dyn+'.dds"','\te.EmissionDirection = Enum.NormalId.Front',
      '\te.Rate = '+n(D.rate*f.amount),'\te.Lifetime = NumberRange.new('+n(D.life*.7)+', '+n(D.life*1.2)+')','\te.Speed = NumberRange.new('+n(D.speed*f.speed*k*.7)+', '+n(D.speed*f.speed*k*1.3)+')',
      '\te.SpreadAngle = Vector2.new('+D.spread+', '+D.spread+')','\te.Size = NumberSequence.new('+n(D.s[0]*f.size*k)+', '+n(D.s[1]*f.size*k)+')',
      D.rainbow?'\te.Color = ColorSequence.new({ColorSequenceKeypoint.new(0, '+hex('#ff4d6d')+'), ColorSequenceKeypoint.new(0.5, '+hex('#ffd23f')+'), ColorSequenceKeypoint.new(1, '+hex('#4d9de0')+')})':'\te.Color = ColorSequence.new('+hex(f.c0)+', '+hex(f.c1)+')',
      '\te.Transparency = NumberSequence.new('+n(1-D.a)+', 1)','\te.LightEmission = '+(D.add?1:0),'\te.Acceleration = Vector3.new(0, '+n(-D.g*k)+', 0)','\te.Drag = '+(D.drag||0),'\te.Parent = p','\tp.Parent = carpeta','end')});
  return out.join('\n')}
function copy(){const s=script();if(!s)return;const done=()=>hint('📜 Script copiado'),show=()=>{const t=$g('fxLua');t.hidden=false;t.value=s;t.focus();t.select();hint('Copia el texto con Ctrl + C')};
  if(navigator.clipboard)navigator.clipboard.writeText(s).then(done,show);else show()}
function draw(){if(!pan||pan.hidden)return;const o=selFx(),f=o&&o.fx;$g('fxEdit').hidden=!f;
  if(f){$g('fxName').textContent=(PRE[f.k]||PRE.fuego).i+' '+(PRE[f.k]||PRE.fuego).n;$g('fxAm').value=f.amount;$g('fxSz').value=f.size;$g('fxSp').value=f.speed;$g('fxC0').value=f.c0;$g('fxC1').value=f.c1;$g('fxMv').checked=!!f.move;$g('fxC0').closest('label').hidden=$g('fxC1').closest('label').hidden=f.k==='id';if(f.k==='id')$g('fxName').textContent='🔢 '+o.nm.replace('✨ ','')+' · '+f.id}
  $g('fxLuaB').hidden=$g('fxPause').hidden=!objs.some(q=>q.fx)}
function toggle(v){pan.hidden=!v;btn.classList.toggle('on',v);draw()}
function set(key,val){const o=selFx();if(!o)return;o.fx=Object.assign({},o.fx,{[key]:val});if(key==='c1'){const c=hex2c(val);o.faces.forEach(f=>f.c=c.slice());rebuild(o)}wake()}
function init(){const st=document.createElement('style');st.textContent=
  '#fxPan{position:fixed;left:150px;top:62px;z-index:56;width:256px;max-height:calc(100vh - 80px);overflow:auto;display:flex;flex-direction:column;gap:7px;padding:12px;background:#24212b;border:1px solid #3a3546;border-radius:12px;color:#ece9f4;font:13px Inter,system-ui,sans-serif}#fxPan[hidden],#fxPan [hidden]{display:none}'+
  '#fxPan .idr{display:flex;gap:5px}#fxPan #fxId{flex:1;min-width:0;background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:8px;padding:7px}#fxPan #fxIds{display:flex;flex-direction:column;gap:4px}#fxPan .gr{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}#fxPan button{font:700 11.5px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:8px;padding:7px 4px;cursor:pointer;margin:0;width:auto;height:auto}#fxPan button:hover{outline:2px solid #ffe14d}#fxPan button i{display:block;font-style:normal;font-size:18px}'+
  '#fxPan #fxEdit{display:flex;flex-direction:column;gap:6px;border-top:1px solid #3a3546;padding-top:7px}#fxPan #fxEdit[hidden]{display:none}#fxPan label{display:flex;align-items:center;justify-content:space-between;gap:8px}#fxPan input[type=range]{flex:1;min-width:0}#fxPan input[type=color]{width:44px;height:26px;padding:0;border:0;background:none}#fxPan textarea{width:100%;height:80px;box-sizing:border-box;background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:8px;font:11px monospace}#fxPan small{color:#a49fb4;line-height:1.5}@media(max-width:820px){#fxPan{left:84px}}';document.head.appendChild(st);
  pan=document.createElement('div');pan.id='fxPan';pan.hidden=true;
  const rg=(id,t)=>'<label>'+t+'<input id="'+id+'" type="range" min="0.25" max="3" step="0.05"></label>';
  pan.innerHTML='<b>✨ Partículas 3D</b><div class="gr">'+Object.entries(PRE).filter(([k])=>k!=='id').map(([k,p])=>'<button data-fx="'+k+'"><i>'+p.i+'</i>'+p.n+'</button>').join('')+'</div>'+
    '<div class="idr"><input id="fxId" inputmode="numeric" maxlength="12" placeholder="ID de tu efecto 2D"><button id="fxIdGo">🔢 Poner ID</button></div><div id="fxIds"></div>'+
    '<div id="fxEdit" hidden><b id="fxName"></b>'+rg('fxAm','Cantidad / brillo')+rg('fxSz','Tamaño')+rg('fxSp','Velocidad')+'<label>Color al salir<input id="fxC0" type="color"></label><label>Color al final<input id="fxC1" type="color"></label><label>Solo cuando se mueve<input id="fxMv" type="checkbox"></label></div>'+
    '<button id="fxPause">⏸ Pausar partículas</button><button id="fxLuaB">📜 Copiar script para Roblox</button><textarea id="fxLua" hidden readonly></textarea><button id="fxX">✕ Cerrar</button>';
  document.body.appendChild(pan);
  $g('fxIdGo').onclick=()=>addId($g('fxId').value);$g('fxId').onkeydown=e=>{if(e.key==='Enter')addId(e.target.value)};drawIds();addEventListener('focus',drawIds);
  pan.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>add(b.dataset.fx));
  for(const[id,key]of[['fxAm','amount'],['fxSz','size'],['fxSp','speed'],['fxC0','c0'],['fxC1','c1']]){const i=$g(id);i.oninput=()=>set(key,i.type==='range'?+i.value:i.value);i.onchange=()=>commit()}
  $g('fxMv').onchange=e=>{set('move',e.target.checked);commit()};
  $g('fxPause').onclick=()=>{paused=!paused;$g('fxPause').textContent=paused?'▶ Seguir partículas':'⏸ Pausar partículas'};
  $g('fxLuaB').onclick=copy;$g('fxX').onclick=()=>toggle(false);pan.addEventListener('keydown',e=>e.stopPropagation());
  addEventListener('pointerup',e=>{if(!pan.hidden&&e.target===$g('gl'))setTimeout(draw,60)});
  btn=document.createElement('button');btn.id='tFx';btn.textContent='✨ Efectos';btn.onclick=()=>toggle(pan.hidden);$g('tbar').appendChild(btn);
  setInterval(tick,33)}
window.GRFx={init,system,add,addId,drawIds,script,PRE,toggle,draw,embed(box){box.appendChild(pan);pan.hidden=false;$g('fxX').remove();toggle=()=>{};draw()},count:()=>SYS?SYS.count():0};
})();
