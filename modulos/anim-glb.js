/* Game Resources Creator: descarga la animación como archivo .glb para importarla en el Animation Editor de Roblox. */
(function(){
'use strict';
/* igual que en el script: la app mira a +Z y Roblox a -Z (media vuelta en Y) */
const flipP=p=>[-p[0],p[1],-p[2]],flipQ=q=>[-q[0],q[1],-q[2],q[3]];
const lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
function build(k){
  const r=GRRig.rootOf(k).rig,A=r.anim;if(!A||!A.keys.length)return null;
  /* piezas en pose inicial, sin tocar la escena (los objetos equipados no van en la animación) */
  const S=GRRig.solve(GRRig.source(k),{}).filter(x=>!x.o.rig.acc),root=S[0],origin=flipP(root.J.toArray());
  /* si se giró el muñeco entero, se endereza: las poses van medidas desde él mismo */
  const U=new THREE.Quaternion(...root.s.base).invert(),straight=v=>v.clone().sub(root.J).applyQuaternion(U).add(root.J);
  const bin=[],views=[],acc=[];let off=0;
  const put=(arr,type,comp,size,extra)=>{const b=new Uint8Array(arr.buffer.slice(0));views.push({buffer:0,byteOffset:off,byteLength:b.length});bin.push(b);off+=b.length;const pad=(4-off%4)%4;if(pad){bin.push(new Uint8Array(pad));off+=pad}
    acc.push(Object.assign({bufferView:views.length-1,componentType:comp,count:arr.length/size,type},extra));return acc.length-1};
  const bounds=(a,n)=>{const mn=Array(n).fill(Infinity),mx=Array(n).fill(-Infinity);for(let i=0;i<a.length;i++){mn[i%n]=Math.min(mn[i%n],a[i]);mx[i%n]=Math.max(mx[i%n],a[i])}return{min:mn,max:mx}};
  /* nodos: 0 = HumanoidRootPart, después un hueso por pieza */
  const pos=S.map(x=>flipP(straight(x.J).toArray())),index=new Map(S.map((x,i)=>[x.o.rig.n,i]));
  const nodes=[{name:'HumanoidRootPart',translation:origin,children:[]}],rest=[];
  S.forEach((x,i)=>{const p=i?index.get(x.o.rig.p):undefined,base=p===undefined?origin:pos[p];rest[i]=pos[i].map((v,a)=>v-base[a]);nodes.push({name:x.o.rig.n,translation:rest[i]})});
  S.forEach((x,i)=>{const p=i?index.get(x.o.rig.p):undefined,parent=nodes[p===undefined?0:p+1];(parent.children=parent.children||[]).push(i+1)});
  /* malla pegada a los huesos */
  const V=[],C=[],J=[],W=[];
  S.forEach((x,i)=>{const verts=x.s.verts.map(v=>flipP(straight(V3(v).applyQuaternion(x.dq).add(x.pos)).toArray()));
    for(const f of x.o.faces){const c=f.c.map(lin);for(let n=1;n+1<f.v.length;n++)for(const q of[f.v[0],f.v[n],f.v[n+1]]){V.push(...verts[q]);C.push(c[0],c[1],c[2]);J.push(i+1,0,0,0);W.push(1,0,0,0)}}});
  const ibm=[];for(const p of[origin,...pos])ibm.push(1,0,0,0, 0,1,0,0, 0,0,1,0, -p[0],-p[1],-p[2],1);
  const prim={attributes:{POSITION:put(new Float32Array(V),'VEC3',5126,3,bounds(V,3)),COLOR_0:put(new Float32Array(C),'VEC3',5126,3),JOINTS_0:put(new Uint16Array(J),'VEC4',5123,4),WEIGHTS_0:put(new Float32Array(W),'VEC4',5126,4)},material:0};
  const skin={joints:nodes.map((n,i)=>i),skeleton:0,inverseBindMatrices:put(new Float32Array(ibm),'MAT4',5126,16)};
  /* la animación se muestrea a 30 cuadros por segundo para que los flujos se vean igual */
  const times=[];for(let i=0;i/30<A.len-.001;i++)times.push(i/30);times.push(A.len);
  const poses=times.map(t=>GRAnim.sample(A,t)),tAcc=put(new Float32Array(times),'SCALAR',5126,1,bounds(times,1)),samplers=[],channels=[];
  const track=(node,path,data,n)=>{samplers.push({input:tAcc,output:put(new Float32Array(data),n===4?'VEC4':'VEC3',5126,n),interpolation:'LINEAR'});channels.push({sampler:samplers.length-1,target:{node,path}})};
  S.forEach((x,i)=>{const R=[],T=[];let last=null;
    for(const P of poses){const e=GRRig.norm(P[x.o.rig.n]);let q=flipQ(new THREE.Quaternion(...e.q).normalize().toArray());
      if(last&&q.reduce((s,v,a)=>s+v*last[a],0)<0)q=q.map(v=>-v);last=q;R.push(...q);T.push(...flipP(e.t).map((v,a)=>v+rest[i][a]))}
    track(i+1,'rotation',R,4);track(i+1,'translation',T,3)});
  nodes.push({name:'Cuerpo',mesh:0,skin:0});
  const json={asset:{version:'2.0',generator:'Game Resources Creator'},scene:0,scenes:[{nodes:[0,nodes.length-1]}],nodes,
    meshes:[{name:'Cuerpo',primitives:[prim]}],skins:[skin],materials:[{pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.75},doubleSided:true}],
    animations:[{name:A.name||'Animacion',samplers,channels}],accessors:acc,bufferViews:views,buffers:[{byteLength:off}]};
  let text=new TextEncoder().encode(JSON.stringify(json));const tp=(4-text.length%4)%4;if(tp){const t=new Uint8Array(text.length+tp).fill(32);t.set(text);text=t}
  const out=new Uint8Array(12+8+text.length+8+off),dv=new DataView(out.buffer);
  dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);
  dv.setUint32(12,text.length,true);dv.setUint32(16,0x4E4F534A,true);out.set(text,20);
  let o=20+text.length;dv.setUint32(o,off,true);dv.setUint32(o+4,0x004E4942,true);o+=8;for(const b of bin){out.set(b,o);o+=b.length}
  return{data:out,name:A.name||'Animacion'}}
function download(){const hint=t=>{document.getElementById('hint').textContent=t},k=GRRig.curSkel(),g=k!==null&&build(k);if(!g)return hint('Todavía no hay claves ◆ que exportar');
  const n=g.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w ]+/g,'').trim().replace(/ +/g,'_')||'animacion';
  dlf('animacion_'+n+'.glb',new Blob([g.data],{type:'model/gltf-binary'}));hint('⬇ animacion_'+n+'.glb · en Studio: elige tu Rig, abre Animation Editor y usa Importar')}
/* publicar: la animación en .glb, el script para Roblox y una vista previa en movimiento */
async function publicar(){const hint=t=>{document.getElementById('hint').textContent=t};GRAnim.stop();const k=GRRig.curSkel(),g=k!==null&&build(k);if(!g)return hint('Todavía no hay claves ◆ que publicar');
  const A=GRRig.rootOf(k).rig.anim,ids=new Set(GRRig.skeleton(k).map(o=>o.id)),mios=objs.filter(o=>ids.has(o.id)&&!o.hidden),otros=objs.filter(o=>!ids.has(o.id)&&o.mesh.visible),t0=GRAnim.time(),N=Math.max(6,Math.min(24,Math.round(A.len/.13))),T=Array.from({length:N},(_,i)=>A.len*i/N);
  const gem=otros.map(o=>o.twin&&o.twin.visible);otros.forEach(o=>{o.mesh.visible=false;if(o.twin)o.twin.visible=false});
  const L=320,tira=document.createElement('canvas');tira.width=L*N;tira.height=L;const x=tira.getContext('2d'),antes={r:orb.r,t:orb.t.clone()};let vista=null;
  try{const bx=new THREE.Box3();for(const t of T){GRAnim.go(t);sc.updateMatrixWorld(true);mios.forEach(o=>bx.expandByObject(o.mesh))}
    const medio=cam.fov*Math.PI/360,asp=cam.aspect;orb.t.copy(bx.getCenter(new THREE.Vector3()));orb.r=Math.max(.3,bx.getSize(new THREE.Vector3()).length()/2)/Math.sin(Math.atan(Math.tan(medio)*Math.min(1,asp)));camUpd();
    for(let i=0;i<N;i++){GRAnim.go(T[i]);sc.updateMatrixWorld(true);const f=shot();if(!f)break;const c=f.canvas,l=Math.min(c.width,c.height);x.drawImage(c,(c.width-l)/2,(c.height-l)/2,l,l,i*L,0,L,L)}
    vista=await new Promise(ok=>tira.toBlob(ok,'image/png'))}
  finally{otros.forEach((o,i)=>{o.mesh.visible=true;if(o.twin)o.twin.visible=gem[i]});orb.r=antes.r;orb.t.copy(antes.t);camUpd();GRAnim.go(t0);GRAnim.stop();wake()}
  try{await GRPub.ir({tipo:'animacion',nombre:(A.name||'').slice(0,60),vista,cuadros:N,archivos:[{ext:'glb',blob:new Blob([g.data],{type:'model/gltf-binary'})},{ext:'roblox.lua',blob:new Blob([GRAnim.script()],{type:'text/plain'})}]})}catch(_){hint('No se pudo preparar la publicación')}}
window.GRAnimGLB={build,download,publicar};
})();
