/* Game Resources Creator: línea de tiempo para animar los huesos, y script para llevar la animación a Roblox. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),Q=a=>new THREE.Quaternion(...a),f5=n=>+n.toFixed(5),snapT=t=>+(Math.round(t/.05)*.05).toFixed(2);
let bar,track,time=0,playing=false,raf=0,src=null,srcK=null,clip=null,dragKey=null,scrub=false;
const hint=t=>{$g('hint').textContent=t};
const skel=()=>GRRig.curSkel();
const data=(k,make)=>{if(k===null)return null;const r=GRRig.rootOf(k).rig;if(!r.anim&&make)r.anim={len:2,loop:true,keys:[],name:freeName(r,'Animación')};return r.anim||null};
const EMPTY={len:2,loop:true,keys:[]};
/* la que se edita está en rig.anim y las demás guardadas en rig.lib: todo viaja con el personaje */
const everyAnim=r=>[r.anim,...(r.lib||[])].filter(Boolean);
function freeName(r,base){const used=new Set(everyAnim(r).map(a=>a.name));let n=base==='Animación'?base+' 1':base,i=2;while(used.has(n))n=base+' '+i++;return n}
const askName=(msg,def)=>{const n=prompt(msg,def);return n===null?null:n.trim().slice(0,30)||def};
function showCurrent(){const k=skel();time=0;src=null;if(data(k)&&data(k).keys.length)pose();else GRRig.apply(GRRig.source(k),{});commit();refresh();draw();drawAnims();drawSounds()}
function newAnim(copy){stop();const k=skel();if(k===null)return hint('Primero pon huesos al modelo');const r=GRRig.rootOf(k).rig;data(k,true);
  const n=askName(copy?'Nombre de la copia':'Nombre de la animación nueva (ej. Caminar, Correr, Saltar, Atacar)',freeName(r,copy?r.anim.name+' copia':'Animación'));if(n===null)return;
  const next=copy?Object.assign(JSON.parse(JSON.stringify(r.anim)),{name:freeName(r,n)}):{len:2,loop:true,keys:[],name:freeName(r,n)};delete next.aid;r.lib=[...(r.lib||[]),r.anim];r.anim=next;showCurrent();hint('🎞 «'+next.name+'» guardada con este personaje')}
function useAnim(name){stop();const r=GRRig.rootOf(skel()).rig,i=(r.lib||[]).findIndex(a=>a.name===name);if(i<0)return;const a=r.lib.splice(i,1)[0];if(r.anim)r.lib.push(r.anim);r.anim=a;showCurrent();hint('🎞 '+a.name)}
function renameAnim(){const k=skel();if(k===null)return;const r=GRRig.rootOf(k).rig;data(k,true);const n=askName('Nombre de esta animación',r.anim.name||'Animación 1');if(n===null||n===r.anim.name)return;r.anim.name=freeName(r,n);commit();draw();drawAnims()}
function deleteAnim(){stop();const k=skel(),r=k!==null&&GRRig.rootOf(k).rig;if(!r||!r.anim||!confirm('¿Borrar la animación «'+(r.anim.name||'')+'»? Puedes volver con Atrás.'))return;r.anim=(r.lib||[]).pop();if(!r.anim)delete r.anim;showCurrent()}
function drawAnims(){const L=$g('tlAnimPop');if(!L||L.hidden)return;const k=skel(),r=k===null?{}:GRRig.rootOf(k).rig,all=everyAnim(r).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  L.textContent='';const add=(t,fn,on)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;if(on)b.className='on';L.appendChild(b)};
  for(const a of all)add((a.name||'Animación 1')+' · '+a.len+' s',()=>{if(a!==r.anim)useAnim(a.name)},a===r.anim);
  add('➕ Nueva',()=>newAnim(false));if(r.anim){add('⧉ Copiar animación',()=>newAnim(true));add('✏ Nombre',renameAnim);add('🗑 Borrar animación',deleteAnim)}}
const info=()=>data(skel())||EMPTY;
const keyAt=(A,t)=>A.keys.find(x=>Math.abs(x.t-t)<.026);
function setKey(A,t,p,smooth){let key=keyAt(A,t);if(key){key.p=p}else{A.keys.push(key={t:snapT(t),p,s:smooth!==false});A.keys.sort((a,b)=>a.t-b.t)}return key}
/* ---------- flujos: cómo se sale de una clave y cómo se llega a la siguiente ---------- */
const OUT={lin:[1/3,1/3],slow:[.6,0],fast:[.15,.6]},IN={lin:[2/3,2/3],slow:[.4,1],fast:[.85,.4]};
const outOf=a=>a.o||(a.s===false?'lin':'slow'),inOf=(a,b)=>b.i||(a.s===false?'lin':'slow');
const bounce=u=>{const n=7.5625,d=2.75;if(u<1/d)return n*u*u;if(u<2/d)return n*(u-=1.5/d)*u+.75;if(u<2.5/d)return n*(u-=2.25/d)*u+.9375;return n*(u-=2.625/d)*u+.984375};
const SPECIAL={bounce,elastic:u=>u<=0?0:u>=1?1:Math.pow(2,-10*u)*Math.sin((u*10-.75)*Math.PI*2/3)+1,back:u=>1+2.70158*Math.pow(u-1,3)+1.70158*Math.pow(u-1,2),step:u=>u>=1?1:0};
function curve(o,i,u){if(u<=0)return 0;if(u>=1)return 1;if(SPECIAL[i])return SPECIAL[i](u);const[x1,y1]=OUT[o],[x2,y2]=IN[i],bz=(t,p,q)=>3*(1-t)*(1-t)*t*p+3*(1-t)*t*t*q+t*t*t;
  let lo=0,hi=1;for(let k=0;k<24;k++){const m=(lo+hi)/2;if(bz(m,x1,x2)<u)lo=m;else hi=m}return bz((lo+hi)/2,y1,y2)}
const ease=(a,b,u)=>curve(outOf(a),inOf(a,b),u);
const straight=(a,b)=>outOf(a)==='lin'&&inOf(a,b)==='lin';
/* dibuja la velocidad de un tramo dentro de un rectángulo */
function speed(x,o,i,X,W,H,color){const N=48,v=[];for(let k=0;k<N;k++)v.push((curve(o,i,(k+1)/N)-curve(o,i,k/N))*N);const top=Math.max(2.2,...v.map(Math.abs));
  x.strokeStyle=color;x.lineWidth=2;x.beginPath();v.forEach((s,k)=>{const px=X+W*(k+.5)/N,py=H-4-Math.abs(s)/top*(H-9);k?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()}
let menu=null,mKey=null;
function closeMenu(){if(menu)menu.hidden=true;mKey=null}
function openMenu(key){const A=data(skel());if(!A||!key)return hint('Toca primero un ◆');mKey=key;menu.hidden=false;drawMenu()}
function drawMenu(){const A=data(skel());if(!A||!mKey)return closeMenu();const n=A.keys.indexOf(mKey);if(n<0)return closeMenu();const prev=A.keys[n-1],next=A.keys[n+1],
    o=outOf(mKey),i=prev?inOf(prev,mKey):mKey.i||(mKey.s===false?'lin':'slow');
  const btn=(what,v,label,co,ci)=>'<button data-w="'+what+'" data-v="'+v+'" class="'+((what==='o'?o:what==='i'?i:'')===v?'on':'')+'"><canvas width="44" height="24" data-co="'+co+'" data-ci="'+ci+'"></canvas>'+label+'</button>';
  menu.innerHTML='<div class="h"><b>Flujo del ◆ '+mKey.t.toFixed(2)+' s</b><button data-x>✕</button></div><canvas id="tlGraph" width="260" height="78"></canvas><small>Velocidad: <span style="color:#57e6ff">llegando</span> · <span style="color:#ffe14d">saliendo</span></small>'+
    '<div class="g">'+btn('both','slow','Suave','slow','slow')+btn('both','lin','Parejo','lin','lin')+'</div>'+
    '<span>Salida (hacia el siguiente)</span><div class="g">'+btn('o','slow','Lenta','slow','lin')+btn('o','fast','Rápida','fast','lin')+btn('o','lin','Pareja','lin','lin')+'</div>'+
    '<span>Entrada (al llegar aquí)</span><div class="g">'+btn('i','slow','Lenta','lin','slow')+btn('i','fast','Rápida','lin','fast')+btn('i','lin','Pareja','lin','lin')+btn('i','bounce','Rebote','lin','bounce')+btn('i','elastic','Elástico','lin','elastic')+btn('i','back','Se pasa','lin','back')+btn('i','step','De golpe','lin','step')+'</div>'+
    '<button data-all>Usar este flujo en todos los ◆</button>';
  const g=menu.querySelector('#tlGraph').getContext('2d');g.fillStyle='#4a4458';g.fillRect(129,0,2,78);
  if(prev)speed(g,outOf(prev),i,0,128,78,'#57e6ff');if(next)speed(g,o,inOf(mKey,next),132,128,78,'#ffe14d');
  menu.querySelectorAll('canvas[data-co]').forEach(c=>speed(c.getContext('2d'),c.dataset.co,c.dataset.ci,0,44,24,'#8fdcc2'));
  menu.querySelector('[data-x]').onclick=closeMenu;
  menu.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{stop();const w=b.dataset.w,v=b.dataset.v,oo=o,ii=i;if(next&&!next.i)next.i=inOf(mKey,next);mKey.o=w==='i'?oo:v;mKey.i=w==='o'?ii:v;mKey.s=!(mKey.o==='lin'&&mKey.i==='lin');pose();commit();draw();drawMenu();
    hint(!prev&&w==='i'?'La entrada se nota cuando hay un ◆ antes de este':!next&&w==='o'?'La salida se nota cuando hay un ◆ después de este':'Flujo cambiado · pulsa ▶ para verlo')});
  menu.querySelector('[data-all]').onclick=()=>{stop();for(const k of A.keys){k.o=o;k.i=i;k.s=mKey.s}commit();draw();drawMenu();hint('Mismo flujo en los '+A.keys.length+' ◆')}}
/* pose intermedia entre las dos claves que rodean el instante t */
function sample(A,t){return window.GRSpin?GRSpin.mix(A,keyed(A,t),t):keyed(A,t)}
function keyed(A,t){const K=A.keys;let i=0;while(i<K.length&&K[i].t<=t)i++;const a=K[Math.max(0,i-1)],b=K[Math.min(K.length-1,i)];if(a===b||t<=a.t)return a.p;if(t>=b.t)return b.p;
  const u=ease(a,b,(t-a.t)/(b.t-a.t)),out={};
  for(const n of new Set([...Object.keys(a.p),...Object.keys(b.p)])){const x=GRRig.norm(a.p[n]),y=GRRig.norm(b.p[n]);out[n]={q:Q(x.q).slerp(Q(y.q),u).toArray(),t:x.t.map((v,c)=>f5(v+(y.t[c]-v)*u))}}
  return out}
function pose(){const k=skel(),A=data(k);if(!A||!A.keys.length)return;if(!src||srcK!==k||src.some(s=>!objs.includes(s.o))){src=GRRig.source(k);srcK=k}GRRig.apply(src,sample(A,time));
  const c=objs.find(o=>o.id===GRRig.cur());if(c&&c.rig&&gz.visible)gz.position.copy(GRRig.joint(c))}
function go(t){time=Math.max(0,Math.min(info().len,t));pose();draw()}
function stop(){if(playing){playing=false;cancelAnimationFrame(raf);draw()}src=null}
/* ▶ empieza desde el inicio; solo sigue a medias si tú lo habías pausado ahí */
let pausa=-1;
function play(){if(playing){pausa=time;stop();refresh();return}const A=data(skel());if(!A||A.keys.length<2&&!A.spin)return hint('Para reproducir necesitas al menos 2 claves ◆: mueve la línea blanca a otro segundo y cambia la pose');
  if(!(Math.abs(time-pausa)<.01&&time<A.len-.01))time=0;pausa=-1;
  playing=true;src=null;let prev=-1,t0=performance.now()-time*1000;
  const step=now=>{if(!playing)return;let t=(now-t0)/1000;if(t>A.len){if(A.loop){t0=now;t=0}else{if(window.GRSnd)GRSnd.fire(A,prev,A.len);time=A.len;pose();stop();refresh();return}}if(window.GRSnd){GRSnd.fire(A,prev,t);prev=t}time=t;pose();draw();raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);draw()}
/* se llama después de cambiar una pose a mano: la guarda en el instante actual */
function posed(k){src=null;if(k===null)return;const A=data(k,true),now=GRRig.localPose(k);time=snapT(time);
  if(!A.keys.length&&time>0){const rest={};for(const n in now)rest[n]={q:[0,0,0,1],t:[0,0,0]};setKey(A,0,rest)}
  setKey(A,time,window.GRSpin?GRSpin.mix(A,now,time,true):now);draw()}
function edit(fn){stop();const k=skel();if(k===null)return hint('Primero pon huesos al modelo');fn(data(k,true),k);commit();refresh()}

/* ---------- barra ---------- */
function draw(){if(!bar||bar.hidden)return;const A=info(),pct=t=>(t/A.len*100).toFixed(2)+'%';
  $g('tlPlay').textContent=playing?'⏸':'▶';$g('tlTime').textContent=time.toFixed(2)+' s';$g('tlAnims').textContent='🎞 '+(A.name||'Animación 1')+' ▾';if(document.activeElement!==$g('tlLen'))$g('tlLen').value=A.len;$g('tlLoop').classList.toggle('on',!!A.loop);
  const key=keyAt(A,time);
  const marks_=[],gap=A.len>6?1:A.len>2.5?.5:A.len>1?.25:.1;for(let t=0;t<=A.len+1e-6;t+=gap)marks_.push('<i style="left:'+pct(t)+'">'+(+t.toFixed(2))+'</i>');
  track.innerHTML=marks_.join('')+A.keys.map((x,i)=>x.t>A.len+1e-6?'':'<b data-i="'+i+'" class="'+(x===key?'on':'')+(x.s!==false?' s':'')+'" style="left:'+pct(x.t)+'"></b>').join('')+(A.snd||[]).map(q=>q.t>A.len+1e-6?'':'<s style="left:'+pct(q.t)+'">🔊</s>').join('')+'<u style="left:'+pct(time)+'"></u>';
  if(window.GRRef)GRRef.sync(time,playing)}
const tAt=x=>{const r=track.getBoundingClientRect();return snapT(Math.max(0,Math.min(1,(x-r.left)/r.width))*info().len)};
/* el ◆ más cercano al puntero (no hace falta atinarle justo) */
function nearKey(e){const A=data(skel());if(!A)return null;const r=track.getBoundingClientRect();let best=null,d=16;
  if(e.clientY<r.top+10)return null;/* arriba de la línea solo se mueve el tiempo */
  A.keys.forEach((x,i)=>{if(x.t>A.len+1e-6)return;const q=Math.abs(e.clientX-(r.left+x.t/A.len*r.width));if(q<d){d=q;best=i}});return best}
/* cambiar la duración solo corta o alarga el final: los ◆ no se mueven ni se borran */
function setLen(v){v=Math.max(.1,Math.min(30,+(+v).toFixed(2)||2));edit(A=>{A.len=v;time=Math.min(time,v);const out=A.keys.filter(x=>x.t>v+1e-6).length;
  hint('Ahora dura '+v+' s'+(out?' · '+out+' ◆ quedan guardados fuera: alarga la duración y vuelven':''))})}
function stretch(){edit(A=>{const last=A.keys.length?A.keys[A.keys.length-1].t:0;if(!last)return hint('Necesito al menos un ◆ después del segundo 0');const f=A.len/last,m=new Map();
  for(const x of A.keys){x.t=snapT(x.t*f);m.set(x.t,x)}A.keys=[...m.values()];hint('⤢ Los ◆ ahora llenan los '+A.len+' s')})}
function drawPoses(){const L=$g('tlPosePop'),n=GRRig.poseCount();L.innerHTML='<button data-save>💾 Guardar esta pose</button>'+Array.from({length:n},(_,i)=>'<button data-p="'+i+'"></button>').join('');L.querySelectorAll('[data-p]').forEach(b=>b.textContent=GRRig.poseName(+b.dataset.p));
  L.querySelector('[data-save]').onclick=()=>{GRRig.savePose();drawPoses()};L.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{GRRig.usePose(+b.dataset.p);L.hidden=true})}
function show(v){if(!bar)return;if(window.GRCine&&GRCine.on())v=false;bar.hidden=!v;if(v)draw();else{stop();closeMenu();if(window.GRSpin)GRSpin.close();$g('tlPosePop').hidden=true;$g('tlAnimPop').hidden=true}if(window.GRRef)GRRef.show(v)}

/* ---------- sonidos ---------- */
function drawSounds(){const L=$g('tlSndPop');if(!L||L.hidden)return;const A=info();L.textContent='';
  const add=(t,fn,on)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;if(on)b.className='on';L.appendChild(b);return b};
  for(const id of GRSnd.list())add(GRSnd.name(id),()=>{GRSnd.play(id);edit(a=>{a.snd=[...(a.snd||[]).filter(q=>!(q.id===id&&Math.abs(q.t-time)<.026)),{t:snapT(time),id}].sort((x,y)=>x.t-y.t);hint('🔊 '+GRSnd.name(id)+' en '+time.toFixed(2)+' s')});drawSounds()});
  add('📂 Mi sonido',()=>$g('tlSndF').click());
  add('👣 Pasos solos',()=>{edit(a=>{const keep=(a.snd||[]).filter(q=>q.id!=='paso');a.snd=[...keep,{t:snapT(a.len*.25),id:'paso'},{t:snapT(a.len*.75),id:'paso'}].sort((x,y)=>x.t-y.t);hint('👣 Dos pasos puestos')});drawSounds()});
  for(const q of A.snd||[])add('✕ '+GRSnd.name(q.id)+' · '+q.t.toFixed(2)+' s',()=>{edit(a=>{a.snd=(a.snd||[]).filter(x=>!(x.id===q.id&&x.t===q.t))});drawSounds()},true)}
/* ---------- script para Roblox Studio ---------- */
function script(){const k=skel(),A=data(k);if(!A||!A.keys.length)return null;const n=v=>+v.toFixed(5);
  /* la app mira al frente de su cámara; en Roblox el personaje mira al revés (media vuelta en Y) */
  const frames=[],end=A.len+1e-6;if(A.spin){for(let t=0;t<A.len-.01;t+=1/30)frames.push({t,p:sample(A,t)});frames.push({t:A.len,p:sample(A,A.len)})}else A.keys.forEach((x,i)=>{if(x.t>end)return;frames.push({t:x.t,p:x.p});const y=A.keys[i+1];if(!y)return;
    if(!straight(x,y))for(let t=x.t+1/30;t<Math.min(y.t,A.len)-.01;t+=1/30)frames.push({t,p:sample(A,t)});
    if(y.t>end&&x.t<A.len-.01)frames.push({t:A.len,p:sample(A,A.len)})});
  const keys=frames.map(x=>'  {t='+n(x.t)+', p={'+Object.entries(x.p).map(([name,e])=>{e=GRRig.norm(e);const q=Q(e.q).normalize().toArray();return'["'+name.replace(/["\\]/g,'')+'"]={'+[-q[0],q[1],-q[2],q[3],-e.t[0],e.t[1],-e.t[2]].map(n).join(',')+'}'}).join(', ')+'}},').join('\n');
  return `-- Animación de Game Resources Creator. Selecciona tu Rig en el Explorer y pega esto en la Command Bar.
local K = {
${keys}
}
local LOOP = ${A.loop?'true':'false'}
local rig = game.Selection:Get()[1]
assert(rig, "Primero selecciona el Rig en el Explorer")
local links, child = {}, {}
for _, d in rig:GetDescendants() do
	if d:IsA("Motor6D") and d.Part0 and d.Part1 then
		table.insert(links, {a = d.Part0, b = d.Part1, c = d.C0}); child[d.Part1] = true
	elseif d.ClassName == "AnimationConstraint" and d.Attachment0 and d.Attachment1 then
		table.insert(links, {a = d.Attachment0.Parent, b = d.Attachment1.Parent, c = d.Attachment0.CFrame}); child[d.Attachment1.Parent] = true
	end
end
local root
for _, l in links do if not child[l.a] then root = l.a end end
assert(root, "Ese modelo no tiene articulaciones (Motor6D)")
local ks = Instance.new("KeyframeSequence")
ks.Name = "${String(A.name||'AnimacionGRC').replace(/["\\\n]/g,'')}"
ks.Loop = LOOP
ks.Priority = Enum.AnimationPriority.Action
local function build(part, parentPose, key)
	for _, l in links do
		if l.a == part then
			local pose = Instance.new("Pose")
			pose.Name = l.b.Name
			local v = key.p[l.b.Name]
			if v then
				local r = l.c.Rotation
				pose.CFrame = r:Inverse() * (CFrame.new(v[5], v[6], v[7]) * CFrame.new(0, 0, 0, v[1], v[2], v[3], v[4])) * r
			end
			parentPose:AddSubPose(pose)
			build(l.b, pose, key)
		end
	end
end
for _, key in K do
	local kf = Instance.new("Keyframe")
	kf.Time = key.t
	local rootPose = Instance.new("Pose")
	rootPose.Name = root.Name
	rootPose.Weight = 0
	build(root, rootPose, key)
	kf:AddPose(rootPose)
	ks:AddKeyframe(kf)
end
local saves = rig:FindFirstChild("AnimSaves")
if not saves then
	saves = Instance.new("Model"); saves.Name = "AnimSaves"; saves.Parent = rig
end
ks.Parent = saves
game.Selection:Set({ks})
print("Listo: " .. ks.Name .. " creada dentro de " .. rig.Name .. " > AnimSaves")
`}
async function copyScript(){const s=script();if(!s)return hint('Todavía no hay claves ◆ que exportar');try{await navigator.clipboard.writeText(s);hint('📋 Script copiado')}catch(_){prompt('Copia este script',s)}}

function init(){const st=document.createElement('style');st.textContent=
  '#tlBar{position:fixed;z-index:7;left:78px;right:248px;bottom:8px;background:#24212bf5;border:1px solid #3a3546;border-radius:12px;padding:8px;font:12px Inter,system-ui,sans-serif;color:#ece9f4;display:flex;flex-direction:column;gap:6px}#tlTrack s{position:absolute;top:30px;transform:translateX(-50%);text-decoration:none;font-size:11px;pointer-events:none}#tlSndPop{max-height:110px;overflow:auto}#tlBar[hidden],#tlSndPop[hidden],#tlPosePop[hidden],#tlAnimPop[hidden]{display:none!important}'+
  '#tlBar .g{display:flex;gap:4px;align-items:center;flex-wrap:wrap;padding:0 8px 0 0;border-right:1px solid #3a3546}#tlBar .g:last-of-type{border-right:0}#tlBar #tlClose{margin-left:auto}#tlBar .r{display:flex;gap:4px;align-items:center;flex-wrap:wrap}#tlBar button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:7px 8px;cursor:pointer;margin:0;width:auto;height:auto}#tlBar button.on{background:#b9a6f2;color:#111}#tlBar #tlPlay{background:#8fdcc2;color:#111;min-width:42px}#tlBar #tlRbx{background:#ffe14d;color:#111}'+
  '#tlTime{min-width:52px;font-weight:700}#tlLen{width:48px;background:#1b1922;border:1px solid #3a3546;border-radius:6px;color:#fff;padding:5px;font:12px Inter,system-ui,sans-serif}'+
  '#tlTrack{position:relative;height:44px;margin:0 10px;border-top:2px solid #4a4458;touch-action:none;cursor:pointer}#tlTrack i{position:absolute;top:2px;transform:translateX(-50%);font-style:normal;font-size:10px;color:#8d889d;pointer-events:none}'+
  '#tlTrack b{position:absolute;top:21px;width:14px;height:14px;margin-left:-7px;background:#57e6ff;border:2px solid #111;transform:rotate(45deg);box-sizing:border-box;cursor:grab}#tlTrack b.s{border-radius:5px}#tlTrack b.on{background:#ffe14d}#tlTrack u{position:absolute;top:-6px;bottom:0;width:2px;margin-left:-1px;background:#fff;pointer-events:none}'+
  '#tlMenu{position:fixed;z-index:58;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,96vw);box-sizing:border-box;max-height:calc(100% - 12px);overflow:auto;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}#tlMenu[hidden]{display:none}#tlMenu .h{display:flex;justify-content:space-between;align-items:center}#tlMenu .g{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}'+
  '#tlMenu button{font:700 11px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:4px;cursor:pointer;margin:0;width:auto;height:auto;display:flex;flex-direction:column;align-items:center;gap:2px}#tlMenu button.on{background:#b9a6f2;color:#111}#tlGraph{background:#1b1922;border-radius:8px;width:100%;height:78px;flex:none}'+
  '#tlBar #tlId{background:#f7b98b;color:#111}'+
  'body.tl #hint{bottom:156px}body.tl #cp{bottom:162px}body.tl #chat3{bottom:0}'+
  '@media(max-width:820px){#tlBar{left:4px;right:4px;bottom:4px}body.tl #hint{display:none}#tlBar button{padding:6px}}';
  document.head.appendChild(st);bar=document.createElement('div');bar.id='tlBar';bar.hidden=true;
  bar.innerHTML='<div class="r"><span class="g"><button id="tlStart" title="Ir al inicio">⏮</button><button id="tlPlay" title="Reproducir">▶</button><span id="tlTime"></span></span><span class="g"><button id="tlAdd" title="Guardar la pose aquí">◆ Clave</button><button id="tlDel" title="Borrar la clave elegida">🗑</button><button id="tlCopy" title="Copiar el ◆ (Ctrl+C)">📋 Copiar</button><button id="tlPaste" title="Pegar aquí (Ctrl+V)">📌 Pegar</button><button id="tlSmooth">〰 Flujo</button></span><span class="g"><button id="tlLoop" title="Repetir sin parar">🔁 Bucle</button><label>Dura <input id="tlLen" type="number" min="0.1" max="30" step="0.1"> s</label><button id="tlFit">⤢ Estirar</button></span><button id="tlClose" title="Cerrar">✕</button></div><div class="r"><span class="g"><button id="tlAnims">🎞</button><button id="tlPoses">💾 Poses</button><button id="tlRest">↺ Inicial</button><button id="tlPeg" title="Si está activo, mover una pieza arrastra las que cuelgan de ella">🔗 Unir piezas</button></span><span class="g"><button id="tlSnd">🔊 Sonido</button><button id="tlRef">🎬 Video</button><button id="tlSpin">🔄 Girar sin parar</button></span><span class="g"><button id="tlGlb">⬇ Animación</button><button id="tlId">🔢 Crear ID</button><button id="tlSala">🎮 Sala de pruebas</button><button id="tlRbx">🟨 Para Roblox</button><button id="tlPub">🌍 Publicar</button></span></div><div id="tlPosePop" class="r" hidden></div><div id="tlAnimPop" class="r" hidden></div><div id="tlTrack"></div>';
  document.body.appendChild(bar);track=$g('tlTrack');
  $g('tlStart').onclick=()=>{stop();go(0);refresh()};$g('tlPlay').onclick=play;
  $g('tlAdd').onclick=()=>edit((A,k)=>{setKey(A,time,GRRig.localPose(k));hint('◆ Clave guardada en '+time.toFixed(2)+' s')});
  $g('tlDel').onclick=()=>borrar();
  const copiar=()=>{const k=skel();if(k===null)return;stop();const A=data(k),x=A&&keyAt(A,time);clip=JSON.parse(JSON.stringify(x?{p:x.p,o:x.o,i:x.i,s:x.s}:{p:GRRig.localPose(k)}));hint(x?'📋 ◆ copiado':'📋 Pose copiada')};
  const pegar=()=>{if(!clip)return hint('Primero copia un ◆ con Ctrl+C');edit((A,k)=>{GRRig.apply(GRRig.source(k),clip.p);const x=setKey(A,time,GRRig.localPose(k),clip.s);for(const f of['o','i','s'])if(clip[f]!==undefined)x[f]=clip[f];hint('📌 Pegado en '+time.toFixed(2)+' s')})};
  const borrar=()=>edit(A=>{const x=keyAt(A,time);if(!x)return hint('Toca primero un ◆');A.keys.splice(A.keys.indexOf(x),1);hint('Clave borrada')});
  $g('tlCopy').onclick=copiar;$g('tlPaste').onclick=pegar;
  addEventListener('keydown',e=>{if(bar.hidden||!(e.ctrlKey||e.metaKey)||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;const k=e.key.toLowerCase();
    if(k==='c'){e.preventDefault();copiar()}else if(k==='v'){e.preventDefault();pegar()}else if(k==='x'){e.preventDefault();const A=data(skel());if(A&&keyAt(A,time)){copiar();borrar();hint('✂ ◆ cortado')}}});
  const peg=()=>$g('tlPeg').classList.toggle('on',GRRig.pegado());$g('tlPeg').onclick=()=>{GRRig.setPegado(!GRRig.pegado());peg();hint(GRRig.pegado()?'🔗 Unidas: mover una pieza arrastra las que cuelgan':'Sueltas: cada pieza se mueve sola, el torso mueve todo')};peg();
  $g('tlSmooth').onclick=()=>{const A=data(skel());openMenu(A&&(keyAt(A,time)||[...A.keys].reverse().find(k=>k.t<=time)||A.keys[0]))};
  menu=document.createElement('div');menu.id='tlMenu';menu.hidden=true;document.body.appendChild(menu);
  let hold=0;const unhold=()=>clearTimeout(hold);
  track.addEventListener('contextmenu',e=>{e.preventDefault();const i=nearKey(e),A=data(skel());if(i!==null){stop();go(A.keys[i].t);openMenu(A.keys[i])}});
  const sp=document.createElement('div');sp.id='tlSndPop';sp.className='r';sp.hidden=true;bar.insertBefore(sp,bar.firstChild);
  const sf=document.createElement('input');sf.type='file';sf.id='tlSndF';sf.accept='audio/*';sf.hidden=true;bar.appendChild(sf);
  sf.onchange=async()=>{const f=sf.files[0];sf.value='';if(!f)return;try{await GRSnd.add(f);drawSounds();hint('🎵 Sonido agregado')}catch(e){hint(e.message)}};
  $g('tlSnd').onclick=()=>{$g('tlAnimPop').hidden=$g('tlPosePop').hidden=true;sp.hidden=!sp.hidden;drawSounds()};
  $g('tlLoop').onclick=()=>edit(A=>{A.loop=!A.loop});
  $g('tlLen').onchange=e=>setLen(e.target.value);$g('tlFit').onclick=stretch;
  $g('tlRef').onclick=()=>GRRef.pick();$g('tlRest').onclick=()=>GRRig.resetPose();$g('tlClose').onclick=()=>GRRig.leave();
  $g('tlAnims').onclick=()=>{const L=$g('tlAnimPop');L.hidden=!L.hidden;$g('tlPosePop').hidden=true;drawAnims()};
  $g('tlPoses').onclick=()=>{$g('tlAnimPop').hidden=true;const L=$g('tlPosePop');L.hidden=!L.hidden;if(!L.hidden)drawPoses()};
  $g('tlRbx').onclick=copyScript;$g('tlPub').onclick=()=>GRAnimGLB.publicar();$g('tlGlb').onclick=()=>{stop();GRAnimGLB.download()};$g('tlSpin').onclick=()=>GRSpin.open();$g('tlId').onclick=()=>{stop();GRAnimID.create()};$g('tlSala').onclick=()=>{stop();GRSala.open()};
  track.addEventListener('pointerdown',e=>{if(e.button)return;track.setPointerCapture(e.pointerId);closeMenu();stop();const i=nearKey(e);
    if(i!==null){dragKey={x:data(skel()).keys[i],sx:e.clientX,moved:false};go(dragKey.x.t);const k=dragKey.x;unhold();if(e.pointerType==='touch')hold=setTimeout(()=>{if(dragKey&&!dragKey.moved){dragKey=null;openMenu(k)}},600)}else{scrub=true;go(tAt(e.clientX))}});
  track.addEventListener('pointermove',e=>{if(dragKey){if(!dragKey.moved&&Math.abs(e.clientX-dragKey.sx)<5)return;dragKey.moved=true;unhold();const A=data(skel()),t=tAt(e.clientX),other=keyAt(A,t);if(!other||other===dragKey.x){dragKey.x.t=t;A.keys.sort((a,b)=>a.t-b.t);time=t;draw();hint('◆ movido a '+t.toFixed(2)+' s')}}else if(scrub)go(tAt(e.clientX))});
  const up=()=>{unhold();if(!dragKey&&!scrub)return;const moved=dragKey&&dragKey.moved;dragKey=null;scrub=false;src=null;if(moved)pose();commit();refresh()};track.addEventListener('pointerup',up);track.addEventListener('pointercancel',up);
}
window.GRAnim={init,sample,newAnim,useAnim,show,stop,setLen,posed,play,go,script,curve,time:()=>time,playing:()=>playing};
})();
