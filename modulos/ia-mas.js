/* Game Resources Creator: órdenes extra para la IA en el Modelador (crear, organizar, rigs, animar, equipar, guardar). */
(function(){
'use strict';
const Q=a=>a?new THREE.Quaternion(...a):new THREE.Quaternion(),f5=n=>+n.toFixed(5),D=Math.PI/180;
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)?v:null;
const byId=id=>{const o=objs.find(q=>q.id===id);if(!o)throw new Error('No hay un objeto con id '+id+' (usa «estado»)');return o};
const list=ids=>{if(!Array.isArray(ids)||!ids.length)throw new Error('Faltan los ids');return[...new Set(ids)].map(byId)};
const bone=o=>!!(o.rig&&!o.rig.acc);
const choose=L=>{solo=null;marks=new Set(L.map(o=>o.id));sel=L.length?objs.indexOf(L[0]):-1;selFace=-1};
const done=extra=>{buildGizmo();refresh();commit();return{data:Object.assign({},extra)}};
/* copias con sus propios ids y grupos */
const copias=(L,mover)=>{const all=JSON.parse(snap()).objs,G={},K={};return L.map(o=>{const d=JSON.parse(JSON.stringify(all.find(q=>q.id===o.id)));d.id=0;if(d.g){if(!G[d.g]){G[d.g]=uid++;groups[G[d.g]]=(groups[d.g]||'Grupo')+' copia'}d.g=G[d.g]}if(d.rig)d.rig.k=K[d.rig.k]=K[d.rig.k]||uid++;mover(d);return addObj(d)})};
const LADO={arriba:[0,1,0],abajo:[0,-1,0],frente:[0,0,1],atras:[0,0,-1],derecha:[1,0,0],izquierda:[-1,0,0]};
/* el personaje: cualquiera de sus piezas, o el único que haya */
function skelOf(id){if(id!==undefined&&id!==null){const o=byId(id);if(!o.rig)throw new Error('Esa pieza no tiene huesos: usa «rig_auto» o «rig_agregar»');return o.rig.k}
  const K=[...new Set(objs.filter(o=>bone(o)&&!o.hidden).map(o=>o.rig.k))];if(!K.length)throw new Error('No hay ningún personaje con huesos: usa «rig_agregar»');if(K.length>1)throw new Error('Hay varios personajes: indica «personaje» con el id de una de sus piezas');return K[0]}
const rootOf=k=>GRRig.skeleton(k)[0];
const animsOf=r=>[r.anim,...(r.lib||[])].filter(Boolean);
function openRig(k){if(window.GRCrack&&GRCrack.isOn())GRCrack.off();const o=rootOf(k);GRRig.enter({o,i:objs.indexOf(o)})}
function select(k,name){const r=rootOf(k).rig;if(!name||r.anim&&r.anim.name===name)return r.anim;const a=(r.lib||[]).find(x=>x.name===name);if(!a)throw new Error('No existe la animación «'+name+'». Hay: '+(animsOf(r).map(x=>x.name).join(', ')||'ninguna'));openRig(k);GRAnim.useAnim(name);return rootOf(k).rig.anim}
const PART={mano_derecha:'rh',mano_izquierda:'lh',cabeza:'head',espalda:'back',cintura:'waist'};
const PARTNAMES={rh:['Right Arm','RightHand'],lh:['Left Arm','LeftHand'],head:['Head'],back:['Torso','UpperTorso'],waist:['Torso','LowerTorso']};

const run={
 modelo_generar:async a=>{const items=GRChat.parse(String(a.pedido||''));if(!items.length)throw new Error('No tengo eso hecho. Tengo: '+GRChat.keys.join(', ')+'. Para lo demás usa «modelo_agregar».');
   const v=Math.max(0,Math.min(2,(a.variante|0)-1)),made=[];for(const it of items.slice(0,6)){const all=GRChat.insert(GRChat.assemble(it,v,1+made.length),it.key[0].toUpperCase()+it.key.slice(1),Math.min(8,it.n));made.push(...all.map(o=>o.id))}return{data:{creados:made}}},
 modelo_organizar:async a=>{let L=list(a.ids);if(L.some(o=>o.lock))throw new Error('Hay piezas bloqueadas');
   if(a.duplicar){const G={},K={};L=L.map(o=>{const d=JSON.parse(JSON.stringify(JSON.parse(snap()).objs.find(q=>q.id===o.id)));d.id=0;if(d.g){if(!G[d.g]){G[d.g]=uid++;groups[G[d.g]]=(groups[d.g]||'Grupo')+' copia'}d.g=G[d.g]}if(d.rig)d.rig.k=K[d.rig.k]=K[d.rig.k]||uid++;d.pos=[d.pos[0]+2,d.pos[1],d.pos[2]];return addObj(d)})}
   const s=typeof a.escalar==='number'?[a.escalar,a.escalar,a.escalar]:vec(a.escalar),r=vec(a.girar),m=vec(a.mover);
   if(s||r){const c=V3(boxOf(L).c),R=r?new THREE.Quaternion().setFromEuler(new THREE.Euler(...r.map(g=>g*D))):null,f=s&&s.map(n=>Math.max(.02,Math.min(50,n)));
     for(const o of L){let p=V3(o.pos).sub(c);if(f)p.set(p.x*f[0],p.y*f[1],p.z*f[2]);if(R)p.applyQuaternion(R);o.pos=p.add(c).toArray().map(f5);
       o.verts=o.verts.map(x=>{const w=V3(x);if(f)w.set(w.x*f[0],w.y*f[1],w.z*f[2]);if(R)w.applyQuaternion(R);return w.toArray().map(f5)});delete o.pv;if(o.rig)GRRig.xform(o.rig,R,f)}}
   if(m)for(const o of L)o.pos=o.pos.map((n,i)=>f5(n+m[i]));
   if(a.agrupar){const g=uid++;groups[g]=String(a.agrupar).slice(0,30);for(const o of L)o.g=g;cleanGroups()}
   if(a.nombre&&L.length===1)L[0].nm=String(a.nombre).slice(0,30);
   for(const o of L)rebuild(o);choose(L);return done({ids:L.map(o=>o.id)})},
 rig_agregar:async a=>{const t=a.tipo==='R15'?'R15':'R6',all=GRRig.add(t);return{data:{tipo:t,huesos:all.map(o=>({id:o.id,nombre:o.rig.n}))}}},
 rig_auto:async a=>{const L=a.ids?list(a.ids):GRRig.chosen();if(!GRRig.autoRig(L))throw new Error('Necesito al menos 2 piezas');return done({huesos:L.map(o=>({id:o.id,nombre:o.rig.n,cuelga_de:o.rig.p}))})},
 rig_ver:async a=>{const k=skelOf(a.personaje),r=rootOf(k).rig;return{data:{huesos:GRRig.skeleton(k).filter(bone).map(o=>({id:o.id,nombre:o.rig.n,cuelga_de:o.rig.p,posicion:o.pos.map(f5)})),animaciones:animsOf(r).map(x=>({nombre:x.name,duracion:x.len,bucle:x.loop,claves:x.keys.map(y=>y.t)}))}}},
 animacion_crear:async a=>{const k=skelOf(a.personaje),bones=new Set(GRRig.skeleton(k).filter(bone).map(o=>o.rig.n)),nombre=String(a.nombre||'Animación IA').slice(0,30);
   if(!Array.isArray(a.claves)||!a.claves.length)throw new Error('Faltan las claves');
   const keys=a.claves.slice(0,120).map(c=>{const p={};for(const[n,e]of Object.entries(c.huesos||{})){if(!bones.has(n))throw new Error('No hay un hueso «'+n+'». Hay: '+[...bones].join(', '));
       const g=(vec(e.giro)||[0,0,0]).map(x=>x*D);p[n]={q:new THREE.Quaternion().setFromEuler(new THREE.Euler(...g)).toArray().map(x=>+x.toFixed(6)),t:(vec(e.mover)||[0,0,0]).map(f5)}}
     const key={t:Math.max(0,Math.min(30,+(Math.round((+c.segundo||0)/.05)*.05).toFixed(2))),p,s:true};
     if(c.flujo==='parejo'){key.s=false;key.o=key.i='lin'}else if(['rebote','elastico','se_pasa','de_golpe'].includes(c.flujo))key.i={rebote:'bounce',elastico:'elastic',se_pasa:'back',de_golpe:'step'}[c.flujo];return key}).sort((x,y)=>x.t-y.t).filter((x,i,L)=>!L[i+1]||L[i+1].t!==x.t);
   GRAnim.stop();const r=rootOf(k).rig,len=Math.max(.1,Math.min(30,+a.duracion||keys[keys.length-1].t||1)),anim={name:nombre,len,loop:a.bucle!==false,keys,aid:(animsOf(r).find(x=>x.name===nombre)||{}).aid};
   r.lib=(r.lib||[]).filter(x=>x.name!==nombre);if(r.anim&&r.anim.name!==nombre)r.lib.push(r.anim);r.anim=anim;
   openRig(k);GRAnim.go(0);commit();refresh();return{data:{guardada:nombre,duracion:len,claves:keys.map(x=>x.t)}}},
 animacion_ver:async a=>{const k=skelOf(a.personaje),A=select(k,a.nombre);if(!A||!A.keys.length)throw new Error('Ese personaje no tiene animaciones');openRig(k);GRAnim.go(+a.segundo||0);
   const r=await this_.modelo_foto({vista:a.vista||'3d'});r.data=A.name+' en el segundo '+(+a.segundo||0);return r},
 animacion_script:async a=>{const k=skelOf(a.personaje);select(k,a.nombre);openRig(k);const s=GRAnim.script();if(!s)throw new Error('Esa animación no tiene claves');return{data:s}},
 equipar:async a=>{const P=list(a.ids);if(P.some(bone))throw new Error('Esas piezas son parte de un personaje, no un objeto');const slot=PART[a.parte];
   const k=skelOf(a.personaje),B=GRRig.skeleton(k).filter(bone),b=slot?B.find(o=>PARTNAMES[slot].includes(o.rig.n)):B.find(o=>o.rig.n===a.parte);
   if(!b)throw new Error('No encuentro esa parte. Usa mano_derecha, mano_izquierda, cabeza, espalda, cintura o el nombre de un hueso');
   GREquip.attach(P,b,slot||'free');if(!P[0].rig||!P[0].rig.acc)throw new Error('No se pudo pegar (revisa Espejo o candado)');return{data:{pegado_a:b.rig.n}}},
 equipar_script:async a=>{const P=list(a.ids);choose(P);refresh();const s=GREquip.script();if(!s)throw new Error('Primero pégalo con «equipar»');return{data:s}},
 mochila_guardar:async a=>{const before=[marks,sel];choose(a.ids?list(a.ids):[]);const f=bagSave();marks=before[0];sel=before[1];refresh();if(!f)throw new Error('No hay nada que guardar');
   const name=String(a.nombre||f.name).slice(0,40);await GRMochila.save(f.canvas,name,f.extra);return{data:{guardado:name,tipo:f.extra.tipo,animaciones:f.extra.anims}}},
 exportar_glb:async a=>{const L=a.ids?list(a.ids):objs.filter(o=>!o.hidden);if(!L.length)throw new Error('No hay nada que exportar');
   const n=String(a.nombre||'modelo').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w ]+/g,'').trim().replace(/ +/g,'_')||'modelo';
   const keep=objs.map(o=>o.hidden);let data;try{objs.forEach(o=>{if(!L.includes(o))o.hidden=true});data=glb()}finally{objs.forEach((o,i)=>o.hidden=keep[i])}
   dlf(n+'.glb',new Blob([data],{type:'model/gltf-binary'}));return{data:'Descargado '+n+'.glb en la carpeta de Descargas'}},
 modelo_repetir:async a=>{const L=list(a.ids),n=Math.max(2,Math.min(30,Math.round(+a.cantidad||3))),B=boxOf(L),step=vec(a.paso)||[B.s[0]*1.25||1,0,0],R=+a.radio;if(L.length*n>200)throw new Error('Serían demasiadas piezas: baja la cantidad');
   const made=[...L];for(let i=1;i<n;i++){const ang=i*Math.PI*2/n,off=R?[Math.sin(ang)*R-0,0,Math.cos(ang)*R-R]:step.map(v=>v*i);made.push(...copias(L,d=>{d.pos=d.pos.map((v,k)=>f5(v+off[k]))}))}
   choose(made);return done({ids:made.map(o=>o.id)})},
 modelo_espejo:async a=>{const L=list(a.ids);if(L.some(bone))throw new Error('El espejo es para objetos, no para partes de un personaje');const B=boxOf(L),ax=a.eje==='z'?2:0,
     c=a.al_lado===false?B.c[ax]:Number.isFinite(+a.centro)?+a.centro:0;
   const made=copias(L,d=>{d.pos=d.pos.slice();d.pos[ax]=f5(2*c-d.pos[ax]);d.verts=d.verts.map(v=>{const w=v.slice();w[ax]=-w[ax];return w});for(const q of d.faces){q.v=q.v.slice().reverse();if(q.uv)q.uv=q.uv.slice().reverse()}delete d.pv});
   for(const o of made)rebuild(o);choose(made);return done({ids:made.map(o=>o.id)})},
 modelo_texto:async a=>{const t=String(a.texto||'').trim().slice(0,40);if(!t)throw new Error('Falta el «texto»');const before=new Set(objs.map(o=>o.id));
   const set=(id,v)=>{const e=document.getElementById(id);if(!e)return;if(e.type==='checkbox')e.checked=!!v;else e.value=v};
   set('txS',t);set('txT',Math.max(.2,Math.min(3,+a.tamano||1))/2);set('txD',Math.max(.1,Math.min(1,+a.grosor||.35)));set('txK',Math.max(-1,Math.min(1,+a.curva||0)));if(/^#[0-9a-f]{6}$/i.test(a.color||''))set('txC',a.color);set('txL',false);
   await GRText3D.create();const made=objs.filter(o=>!before.has(o.id));if(!made.length)throw new Error('No se pudo crear ese texto');
   if(vec(a.posicion)){const B=boxOf(made),d=[a.posicion[0]-B.c[0],a.posicion[1]-B.mn[1],a.posicion[2]-B.c[2]];for(const o of made){o.pos=o.pos.map((v,i)=>f5(v+d[i]));rebuild(o)}}
   return done({ids:made.map(o=>o.id)})},
 modelo_pintar_caras:async a=>{const o=byId(a.id);if(o.lock)throw new Error('Ese objeto está bloqueado');const d=LADO[a.lado];if(!d)throw new Error('lado: '+Object.keys(LADO).join(', '));
   const col=/^#[0-9a-f]{6}$/i.test(a.color||'')?hex2c(a.color):null,tex=a.textura!==undefined;if(!col&&!tex)throw new Error('Indica «color» o «textura»');
   const dot=o.faces.map(f=>{const n=normalOf(o.verts,f.v);return n[0]*d[0]+n[1]*d[1]+n[2]*d[2]}),top=Math.max(...dot);let n=0;
   o.faces.forEach((f,i)=>{if(dot[i]<Math.max(.7,top-.25))return;if(tex)putTex(f,GRTex.canvas(a.textura)?a.textura:null);if(col){f.c=col.slice();delete f.c0}n++});
   if(!n)throw new Error('Esa pieza no tiene caras mirando hacia ese lado');rebuild(o);choose([o]);return done({caras_pintadas:n})},
 modelo_vehiculo:async a=>{let L=list(a.ids);if(L.some(bone))throw new Error('Esas piezas son de un personaje');
   if(a.tipo==='ninguno'){for(const o of L){delete o.veh}return done({vehiculo:false})}
   const g=L.every(o=>o.g&&o.g===L[0].g)?L[0].g:uid++;if(g!==L[0].g){groups[g]='Vehículo';for(const o of L)o.g=g;cleanGroups()}L=objs.filter(o=>o.g===g);
   GRVeh.autoWheels(L);for(const o of L)o.veh=Object.assign({w:''},o.veh,{fly:a.tipo==='volador'});choose(L);
   return done({vehiculo:a.tipo==='volador'?'volador':'carro',ruedas:L.filter(o=>o.veh.w==='f'||o.veh.w==='b').length,probar:'usa «sala_probar»'})},
 modelo_reducir:async a=>{const L=a.ids?list(a.ids):objs.filter(o=>!o.hidden&&!o.txt),total=()=>L.reduce((s,o)=>s+GRReduce.count(o),0),antes=total();GRReduce.run(Math.max(.05,Math.min(.95,+a.conservar||.5)),L);
   for(const o of L)rebuild(o);return done({triangulos_antes:antes,triangulos_ahora:total()})},
 modelo_revisar:async a=>{let P=GRCheck.check();if(a.arreglar){for(const p of P)if(p.fix)p.fix();refresh();commit();P=GRCheck.check()}return{data:{problemas:P.map(p=>p.t),se_pueden_arreglar:P.filter(p=>p.fix).length}}},
 modelo_luz:async a=>{const K=Object.keys(GRLuz.KINDS),made=[];if(a.agregar!==undefined){if(!GRLuz.KINDS[a.agregar])throw new Error('agregar: '+K.join(', '));const o=GRLuz.add(a.agregar);made.push(o.id);if(vec(a.posicion)){o.pos=a.posicion.map(f5);rebuild(o)}}
   if(a.hora!==undefined){if(!luzData)luzData={on:true,h:18.8,sh:true,floor:true,cycle:false};luzData.on=true;luzData.h=Math.max(0,Math.min(24,+a.hora||0))}
   return done({luces:made,hora:luzData&&luzData.h})},
 exportar_obj:async a=>{if(!objs.some(o=>!o.hidden))throw new Error('No hay nada que exportar');const n=String(a.nombre||'modelo').replace(/[^\w ]+/g,'').trim().replace(/ +/g,'_')||'modelo';dlf(n+'.obj',new Blob([objText()],{type:'text/plain'}));return{data:'Descargado '+n+'.obj'}},
 sala_probar:async a=>{if(a.cerrar){GRSala.close();return{data:'Sala cerrada'}}GRSala.open();return{data:'Sala de pruebas abierta: se juega con WASD, Espacio y Shift'}}
};
let this_;
window.GRIAMas={init(){this_=GRIA.add(run)}};
})();
