/* Game Resources Creator: personajes y objetos. Pega un objeto a un hueso del personaje y lo sigue en las poses y animaciones. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),Q=a=>a?new THREE.Quaternion(...a):new THREE.Quaternion(),qa=q=>q.normalize().toArray().map(n=>+n.toFixed(6)),f5=n=>+n.toFixed(5);
let pan,btn,open=false,picking=false,last='';
const hint=t=>{$g('hint').textContent=t};
const acc=o=>!!(o.rig&&o.rig.acc),bone=o=>!!(o.rig&&!o.rig.acc);
const SLOTS={rh:['✋ Mano derecha',['Right Arm','RightHand']],lh:['🤚 Mano izquierda',['Left Arm','LeftHand']],head:['🎩 Cabeza',['Head']],back:['🎒 Espalda',['Torso','UpperTorso']],waist:['🧷 Cintura',['Torso','LowerTorso']]};
/* lo que lleva puesto un grupo de huesos */
const worn=L=>objs.filter(o=>acc(o)&&!L.includes(o)&&L.some(b=>bone(b)&&b.rig.k===o.rig.k&&b.rig.n===o.rig.p));
/* si borran el hueso, el objeto queda suelto */
const clean=()=>{for(const o of objs)if(acc(o)&&!objs.some(b=>bone(b)&&b.rig.k===o.rig.k&&b.rig.n===o.rig.p))delete o.rig};
const items=id=>objs.filter(o=>acc(o)&&o.rig.acc.id===id);
/* lo elegido: un objeto (con todas sus piezas) o un personaje */
function current(){const L=selected();if(!L.length)return null;const a=L.find(acc);if(a)return{type:'obj',L:items(a.rig.acc.id),worn:a.rig.acc};
  const b=L.find(bone);if(b&&L.every(bone))return{type:L.some(o=>o.kind==='obj')?'obj':'char',L:GRRig.skeleton(b.rig.k),rig:true};
  const P=L.filter(o=>!bone(o));return{type:P.some(o=>o.kind==='char')?'char':'obj',L:P}}
const nameOf=L=>{const o=L[0];if(acc(o))return o.rig.acc.name;if(o.g&&L.every(q=>q.g===o.g))return groups[o.g]||'Objeto';return L.length>1?'Objeto':GRName.name(o)};
const skels=()=>[...new Set(objs.filter(o=>bone(o)&&!o.hidden).map(o=>o.rig.k))];
function boneFor(slot,P){const c=boxOf(P).c,near=skels().filter(k=>!GRRig.skeleton(k).some(o=>bone(o)&&P.includes(o))).sort((a,b)=>{const d=k=>V3(boxOf(GRRig.skeleton(k).filter(bone)).c).distanceTo(V3(c));return d(a)-d(b)});
  for(const k of near)for(const n of SLOTS[slot][1]){const b=GRRig.skeleton(k).find(o=>bone(o)&&o.rig.n===n);if(b)return b}return null}
/* caja de un hueso medida en su propia orientación */
function localBox(b){const inv=Q(b.rig.q).invert(),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const v of b.verts){const p=V3(v).applyQuaternion(inv).toArray();for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],p[i]);mx[i]=Math.max(mx[i],p[i])}}
  return{mn,mx,c:mn.map((v,i)=>(v+mx[i])/2),s:mn.map((v,i)=>mx[i]-v)}}
const world=(b,p)=>V3(p).applyQuaternion(Q(b.rig.q)).add(V3(b.pos));
function turn(L,R,from,to){for(const o of L){o.pos=V3(o.pos).sub(from).applyQuaternion(R).add(to).toArray().map(f5);o.verts=o.verts.map(v=>V3(v).applyQuaternion(R).toArray().map(f5));delete o.pv}}
function attach(P,b,slot){if(P.some(o=>o.mirror))return hint('Ese objeto tiene Espejo: apágalo primero');if(P.some(o=>o.lock))return hint('Está bloqueado: desbloquéalo primero');if(P.includes(b))return hint('Toca una parte del personaje, no del objeto');
  GRRig.off();const name=nameOf(P),id=acc(P[0])?P[0].rig.acc.id:uid++;
  /* primero se endereza (por si ya estaba puesto en otro lado) */
  if(acc(P[0])){const c=V3(boxOf(P).c);turn(P,Q(P[0].rig.q).invert(),c,c)}for(const o of P)delete o.rig;
  const B=boxOf(P),L=localBox(b),H=B.s[1],R=Q(b.rig.q),grip=B.c.slice(),at=L.c.slice(),r=new THREE.Quaternion();
  if(slot==='rh'||slot==='lh'){at[1]=L.mn[1]+Math.min(.2,L.s[1]*.15);grip[1]=B.mn[1]+H*.15;if(H>B.s[2]*1.4&&H>B.s[0]*.8)r.setFromAxisAngle(V3([1,0,0]),Math.PI/2)}
  else if(slot==='head'){at[1]=L.mx[1]-Math.min(.2,L.s[1]*.15);grip[1]=B.mn[1]}
  else if(slot==='back'){at[2]=L.mn[2];grip[2]=B.mx[2]}
  else if(slot==='waist'){at[1]=L.mn[1]+L.s[1]*.1;at[2]=L.mx[2];grip[2]=B.mn[2]}
  const A=world(b,at),rot=R.clone().multiply(r);turn(P,rot,V3(grip),A);
  if(P.length>1&&!P.every(o=>o.g&&o.g===P[0].g)){const g=uid++;groups[g]=name;for(const o of P)o.g=g;cleanGroups()}
  const used=new Set(objs.filter(o=>o.rig&&o.rig.k===b.rig.k).map(o=>o.rig.n));let i=1;
  for(const o of P){let n;do n='Objeto '+i++;while(used.has(n));o.kind='obj';o.rig={k:b.rig.k,n,p:b.rig.n,q:qa(rot.clone()),base:[0,0,0,1],t:[0,0,0],j:A.toArray().map((v,a)=>f5(v-o.pos[a])),acc:{id,name,slot}};rebuild(o)}
  solo=null;marks=new Set(P.map(o=>o.id));sel=objs.indexOf(P[0]);if(tool!=='move'&&tool!=='rot')setTool('move');else{buildGizmo();refresh()}commit();ui();
  hint('🤝 Listo: '+name+' ya está puesto · ajústalo con Mover, Girar o Tamaño')}
function detach(){const c=current();if(!c||!c.worn)return;const P=c.L,at=V3(boxOf(P).c),to=at.clone();to.x+=2;turn(P,Q(P[0].rig.q).invert(),at,to);for(const o of P){delete o.rig;rebuild(o)}refresh();commit();ui();hint('✂ Objeto suelto')}
function setKind(k){const c=current();if(!c)return;for(const o of c.L)o.kind=k;commit();ui();hint(k==='char'?'🧍 Guardado como personaje':'🎒 Guardado como objeto')}

/* ---------- llevarlo a Roblox ---------- */
function glbOf(L){const keep=objs.map(o=>o.hidden);objs.forEach(o=>{if(!L.includes(o))o.hidden=true});try{return glb()}finally{objs.forEach((o,i)=>o.hidden=keep[i])}}
const file=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w ]+/g,'').trim().replace(/ +/g,'_')||'modelo';
function download(){const c=current();if(!c||!c.L.length)return;const ask=prompt('Nombre del archivo',(c.type==='char'?'personaje_':'objeto_')+file(nameOf(c.L)));if(ask===null)return;const n=file(ask)+'.glb';dlf(n,new Blob([glbOf(c.L)],{type:'model/gltf-binary'}));hint('⬇ '+n+' · en Studio usa Import 3D')}
function script(){const c=current();if(!c||!c.worn)return null;const P=c.L,b=objs.find(o=>bone(o)&&o.rig.k===P[0].rig.k&&o.rig.n===P[0].rig.p);if(!b)return null;
  const inv=Q(b.rig.q).invert(),H=world(b,localBox(b).c),B=boxOf(P),off=V3(B.c).sub(H).applyQuaternion(inv),rot=new THREE.Quaternion(0,1,0,0).multiply(inv),n=v=>+v.toFixed(5),str=s=>String(s).replace(/["\\\n]/g,'');
  return `-- Game Resources Creator: poner "${str(c.worn.name)}" en tu personaje.
-- 1) Importa el .glb del objeto (Import 3D)  2) Con Ctrl elige tu Rig y el objeto  3) Pega esto en la Command Bar
local PARTE = "${str(b.rig.n)}"
local NOMBRE = "${str(c.worn.name)}"
local TAM = ${n(Math.max(...B.s))}
local GIRO = 0 -- si sale mirando al revés, cambia a 180
local rig, obj
for _, x in game.Selection:Get() do
	if x:FindFirstChild(PARTE, true) then rig = x else obj = x end
end
assert(rig and obj, "Elige con Ctrl tu Rig y el objeto importado")
local hueso = rig:FindFirstChild(PARTE, true)
if obj:IsA("BasePart") then
	local m = Instance.new("Model"); m.Name = obj.Name; m.Parent = obj.Parent; obj.Parent = m; obj = m
end
local _, size = obj:GetBoundingBox()
obj:ScaleTo(obj:GetScale() * TAM / math.max(size.X, size.Y, size.Z))
local caja = obj:GetBoundingBox()
local meta = hueso.CFrame * CFrame.new(${[-off.x,off.y,-off.z].map(n).join(', ')}) * CFrame.new(0, 0, 0, ${rot.toArray().map(n).join(', ')}) * CFrame.Angles(0, math.rad(GIRO), 0)
local mover = meta * CFrame.new(caja.Position):Inverse()
for _, p in obj:GetDescendants() do
	if p:IsA("BasePart") then
		p.CFrame = mover * p.CFrame
		p.Anchored = false; p.CanCollide = false; p.Massless = true
		local w = Instance.new("WeldConstraint"); w.Part0 = hueso; w.Part1 = p; w.Parent = p
	end
end
obj.Name = NOMBRE
obj.Parent = rig
rig:SetAttribute("GRC_Tipo", "Personaje")
obj:SetAttribute("GRC_Tipo", "Objeto")
obj:SetAttribute("GRC_Parte", PARTE)
print("Listo: " .. NOMBRE .. " quedó pegado a " .. PARTE)
`}
async function copy(){const s=script();if(!s)return;try{await navigator.clipboard.writeText(s);hint('📋 Copiado. En Studio elige tu Rig y el objeto, y pégalo en la Command Bar')}catch(_){prompt('Copia este script',s)}}

/* ---------- panel ---------- */
function ui(){btn.classList.toggle('on',open);pan.hidden=!open;if(!open)return;const c=current();
  let h='<b>🤝 Equipar</b>';
  if(picking)h+='<small>Toca la parte del personaje donde va.</small><button data-a="nopick">Cancelar</button>';
  else if(!c||!c.L.length)h+='<small>Toca un objeto o tu personaje. Si el objeto tiene varias piezas sin agrupar, elígelas con Varios.</small>';
  else{h+='<div id="eqName"></div><small>Esto es:</small><div class="r"><button data-k="char" class="'+(c.type==='char'?'on':'')+'">🧍 Personaje</button><button data-k="obj" class="'+(c.type==='obj'?'on':'')+'">🎒 Objeto</button></div>';
    if(c.type==='obj'&&!c.rig){h+='<small>'+(c.worn?'Puesto en: '+SLOTS[c.worn.slot]?.[0]:'Pegar a:')+'</small>';
      if(!skels().length)h+='<small>Primero agrega un personaje con 🤖 Roblox Rigs o ponle huesos al tuyo.</small>';
      else h+='<div class="g">'+Object.entries(SLOTS).filter(([k])=>k!=='free').map(([k,v])=>'<button data-s="'+k+'" class="'+(c.worn&&c.worn.slot===k?'on':'')+'">'+v[0]+'</button>').join('')+'<button data-a="pick">👆 Tocar parte</button></div>';
      if(c.worn)h+='<button data-a="drop">✂ Soltar</button><small>Para Roblox:</small><button data-a="glb">1. ⬇ Objeto (.glb)</button><button data-a="rbx">2. 📋 Script para pegarlo</button>';
      else h+='<button data-a="glb">⬇ Objeto (.glb)</button>'}
    else if(c.type==='char'){const W=[...new Map(worn(c.L).map(o=>[o.rig.acc.id,o])).values()];
      h+='<button data-a="glb">⬇ Personaje (.glb)</button>'+(W.length?'<small>Lleva puesto (toca para ajustar):</small>'+W.map(o=>'<button data-w="'+o.rig.acc.id+'"></button>').join(''):'')}
    else h+='<button data-a="glb">⬇ Objeto (.glb)</button>'}
  h+='<button data-a="close">✕ Cerrar</button>';
  if(h!==last){pan.innerHTML=last=h;pan.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>setKind(b.dataset.k));
    pan.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const c=current(),t=boneFor(b.dataset.s,c.L);if(!t)return hint('Ese personaje no tiene esa parte: usa 👆 Tocar parte');attach(c.L,t,b.dataset.s)});
    pan.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const P=items(+b.dataset.w);GRRig.off();solo=null;marks=new Set(P.map(o=>o.id));sel=objs.indexOf(P[0]);buildGizmo();refresh()});
    const A={drop:detach,glb:download,rbx:copy,close:()=>toggle(false),pick:()=>{const c=current();picking=c.L.map(o=>o.id);ui();hint('👆 Toca la parte del personaje donde va')},nopick:()=>{picking=false;ui()}};
    pan.querySelectorAll('[data-a]').forEach(b=>b.onclick=A[b.dataset.a])}
  const nm=$g('eqName');if(nm&&c&&c.L.length)nm.textContent=c.type==='char'?'Personaje':nameOf(c.L);
  pan.querySelectorAll('[data-w]').forEach(b=>{const P=items(+b.dataset.w);if(P[0])b.textContent='🎒 '+P[0].rig.acc.name})}
function toggle(v){open=v===undefined?!open:v;picking=false;last='';if(open){GRRig.off();if(window.GRCrack&&GRCrack.isOn())GRCrack.off();$g('rbPan').hidden=true;const c=$g('chat3');if(c)c.classList.remove('show');refresh()}ui()}
function init(){const st=document.createElement('style');st.textContent=
  '#eqPan{position:fixed;z-index:56;left:78px;top:64px;width:216px;max-height:calc(100% - 100px);overflow:auto;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:5px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}#eqPan[hidden]{display:none}'+
  '#eqPan button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:7px 5px;cursor:pointer;margin:0;width:auto;height:auto;flex:none}#eqPan button.on{background:#b9a6f2;color:#111}'+
  '#eqPan .r{display:flex;gap:4px}#eqPan .r button{flex:1}#eqPan .g{display:grid;grid-template-columns:1fr 1fr;gap:4px}#eqPan small{color:#a49fb4;line-height:1.35}#eqName{font-weight:700;color:#ffe14d;text-align:center}'+
  '@media(min-width:821px){#eqPan{left:150px}}@media(max-width:820px){#eqPan{left:84px;right:6px;width:auto;top:auto;bottom:56px;max-height:42%}}';
  document.head.appendChild(st);pan=document.createElement('div');pan.id='eqPan';pan.hidden=true;document.body.appendChild(pan);
  btn=document.createElement('button');btn.id='tEquip';btn.textContent='🤝 Equipar';btn.title='Decir qué es cada cosa y pegar objetos al personaje';btn.onclick=()=>toggle();$g('tbar').appendChild(btn);
  for(const id of['tRigs','tBones','tCrack','tChat'])$g(id).addEventListener('click',()=>{if(open)toggle(false)},true);
  const m=MASK;MASK=Object.assign({},m,{on:()=>!!picking||m.on(),down:e=>picking?false:m.down(e),
    tap:h=>{if(!picking)return m.tap(h);const P=objs.filter(o=>picking.includes(o.id)),b=h.o;if(!bone(b))return hint('Toca una parte de un personaje con huesos');if(P.includes(b))return hint('Toca una parte del personaje, no del objeto');
      picking=false;const slot=Object.keys(SLOTS).find(k=>SLOTS[k][1].includes(b.rig.n))||'free';attach(P,b,slot)},
    miss:()=>{if(!picking&&m.miss)m.miss()},sync:()=>{m.sync();if(open)ui()}});
}
SLOTS.free=['📌 Otra parte',[]];
window.GREquip={init,worn,clean,attach,current,script,toggle};
})();
