/* Caja: Máquina del tiempo, Paquete para mi juego, De papel a dibujo y Mis colores. Funciona en todas las herramientas. */
(()=>{
if(window.GRCaja)return;
const en=(document.documentElement.lang||'es').startsWith('en'),t=(es,i)=>en?i:es;
const $=s=>document.querySelector(s),el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const boton=(texto,fn,cls)=>{const b=el('button',texto,cls);b.type='button';b.onclick=fn;return b};
const bajar=(blob,nombre)=>{const a=el('a');a.href=URL.createObjectURL(blob);a.download=nombre;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000)};
const lienzo=(w,h)=>{const c=el('canvas');c.width=w;c.height=h;return c};
const carga=u=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=u});

const st=el('style');st.textContent=`
.gcj{position:fixed;inset:0;z-index:2147481700;background:#0b0a0ecc;display:grid;place-items:center;padding:14px;font:600 13px Inter,system-ui,sans-serif;color:#f3f1f8}
.gcj>div{background:#1d1c26;border:2px solid #0b0a0e;border-radius:16px;padding:14px;width:min(760px,95vw);max-height:92vh;display:flex;flex-direction:column;gap:10px;overflow:auto}
.gcj header{display:flex;gap:8px;align-items:center}.gcj header b{font-size:17px;margin-right:auto}
.gcj button,.gcj .bt,#gr-col button{font:700 12px Inter,system-ui,sans-serif;color:#f3f1f8;background:#35303f;border:1px solid #0b0a0e;border-radius:9px;padding:8px 11px;cursor:pointer;margin:0;width:auto;height:auto}
.gcj button.si{background:#8fdcc2;color:#111}.gcj button:disabled{opacity:.45}
.gcj .menu{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gcj .menu button{font-size:15px;padding:20px 10px}
.gcj .tira{display:flex;gap:8px;overflow-x:auto;padding-bottom:8px}.gcj .tira button{flex:none;width:170px;display:flex;flex-direction:column;gap:5px;align-items:center}
.gcj .tira img{width:150px;height:90px;object-fit:contain;background:#fff;border-radius:6px}
.gcj .fila{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.gcj label{display:flex;gap:6px;align-items:center}
.gcj canvas{max-width:100%;max-height:46vh;align-self:center;border-radius:8px;background:repeating-conic-gradient(#d9d7e0 0 25%,#fff 0 50%) 0 0/20px 20px}
#gr-col{position:fixed;right:14px;bottom:14px;z-index:2147481200;background:#24212b;border:2px solid #0b0a0e;border-radius:14px;padding:10px;width:216px;display:flex;flex-direction:column;gap:8px;color:#f3f1f8;font:700 12px Inter,system-ui,sans-serif;box-shadow:0 10px 30px #000a}
#gr-col .g{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}#gr-col .g button{aspect-ratio:1;padding:0;border-radius:7px}#gr-col .f{display:flex;gap:5px;flex-wrap:wrap}`;
document.head.appendChild(st);
function ventana(titulo){document.querySelectorAll('.gcj').forEach(v=>v.remove());const v=el('div','','gcj'),c=el('div'),h=el('header');h.append(el('b',titulo),boton('✕ '+t('Cerrar','Close'),()=>v.remove()));c.appendChild(h);v.appendChild(c);
  v.addEventListener('pointerdown',e=>{if(e.target===v)v.remove()});v.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')v.remove()});document.body.appendChild(v);return c}

/* ================= bases de datos ================= */
const pide=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
let tdb=null;
function base(){return tdb=tdb||new Promise((res,rej)=>{const r=indexedDB.open('gr-tiempo',1);r.onupgradeneeded=()=>r.result.createObjectStore('v',{keyPath:'id',autoIncrement:true}).createIndex('p','p');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
const almacen=async m=>(await base()).transaction('v',m).objectStore('v');
const dbName=()=>{let L=[],sid=null;try{L=JSON.parse(localStorage.getItem('tp-profiles')||'[]')||[];sid=localStorage.getItem('tp-session')}catch(_){}const c=L.find(x=>x&&x.id===sid);return c?(c.legacy?'taller-palitos':'taller-palitos-'+c.id):(L.some(x=>x&&x.legacy)?'taller-palitos-invitado':'taller-palitos')};
const abrirDB=n=>new Promise(res=>{const r=indexedDB.open(n);r.onupgradeneeded=()=>r.transaction.abort();r.onsuccess=()=>res(r.result);r.onerror=e=>{e.preventDefault();res(null)}});
async function todo(n,s){const d=await abrirDB(n);if(!d)return[];try{return d.objectStoreNames.contains(s)?await pide(d.transaction(s).objectStore(s).getAll()):[]}finally{d.close()}}
async function llaves(n,s){const d=await abrirDB(n);if(!d)return[];try{if(!d.objectStoreNames.contains(s))return[];const o=d.transaction(s).objectStore(s);const[k,v]=await Promise.all([pide(o.getAllKeys()),pide(o.getAll())]);return k.map((k,i)=>[k,v[i]])}finally{d.close()}}

/* ================= 1. máquina del tiempo ================= */
const esAnim=()=>!!window.GRApp;
function ahora(){
  if(esAnim()){const d=GRApp.datos();return{p:'anim:'+d.id,datos:d,huella:JSON.stringify(d.frames).length+':'+GRApp.ver,mini:d.thumb}}
  if(window.GRProj&&GRProj.ready&&GRProj.datos){const d=GRProj.datos();return{p:d.tool+':'+d.id,datos:d.texto,huella:d.texto.length+':'+d.texto.slice(-400),mini:miniatura()}}
  return null}
function miniatura(){try{let c=$('#pvc')||$('#prev')||$('#gl')||$('#cv');if(!c)return'';if(c.id==='gl'&&typeof rend!=='undefined')rend.render(sc,cam);
  const m=lienzo(150,90),x=m.getContext('2d'),k=Math.min(150/c.width,90/c.height);x.imageSmoothingEnabled=c.width>150;x.fillStyle=c.id==='prev'?'#fff':'#1d1c26';x.fillRect(0,0,150,90);x.drawImage(c,(150-c.width*k)/2,(90-c.height*k)/2,c.width*k,c.height*k);return m.toDataURL('image/jpeg',.75)}catch(_){return''}}
let ultima='';
async function guardar(nota,forzar){
  try{const a=ahora();if(!a||(!forzar&&!nota&&a.huella===ultima))return;ultima=a.huella;
    const peso=JSON.stringify(a.datos).length;await pide((await almacen('readwrite')).add({p:a.p,t:Date.now(),nota:nota||'',mini:a.mini,datos:a.datos,peso}));
    /* como mucho 30 versiones y unos 120 MB por proyecto: se van las más viejas */
    const L=(await pide((await almacen('readonly')).index('p').getAll(a.p))).sort((x,y)=>y.t-x.t);let suma=0;
    for(let i=0;i<L.length;i++){suma+=L[i].peso||0;if(i&&(i>=30||suma>12e7))await pide((await almacen('readwrite')).delete(L[i].id))}}catch(e){console.warn('tiempo',e)}}
const hace=ms=>{const m=Math.round((Date.now()-ms)/60000);if(m<1)return t('Ahora mismo','Just now');if(m<60)return t('Hace '+m+' min',m+' min ago');const h=Math.round(m/60);return h<24?t('Hace '+h+' h',h+' h ago'):new Date(ms).toLocaleDateString(en?'en':'es',{day:'numeric',month:'short'})};
async function tiempo(){
  const c=ventana('⏳ '+t('Máquina del tiempo','Time machine')),a=ahora();
  if(!a){c.append(el('div',t('Aquí no hay proyecto que guardar. Ábrela en una herramienta.','Open this inside a tool.')));return}
  const tira=el('div','','tira'),pinta=async()=>{tira.textContent='';const L=(await pide((await almacen('readonly')).index('p').getAll(ahora().p))).sort((x,y)=>y.t-x.t);
    if(!L.length)tira.append(el('div',t('Todavía no hay versiones','No versions yet')));
    for(const v of L){const b=boton('',async()=>{if(!confirm(t('¿Volver a esta versión? La actual también se guarda.','Go back to this version? The current one is saved too.')))return;await guardar(t('Antes de volver','Before going back'),true);
        if(window.GRCamino)GRCamino.cerrar();if(esAnim())await GRApp.poner(v.datos);else await GRProj.poner(v.datos);ultima='';document.querySelectorAll('.gcj').forEach(q=>q.remove())});
      const i=el('img');i.src=v.mini||'';i.alt='';b.append(i,el('span',hace(v.t)),el('small',v.nota||new Date(v.t).toLocaleTimeString(en?'en':'es',{hour:'2-digit',minute:'2-digit'})));tira.appendChild(b)}};
  c.append(tira,boton('📌 '+t('Guardar versión ahora','Save version now'),async()=>{await guardar(t('📌 Guardada por ti','📌 Saved by you'),true);pinta()},'si'));pinta()}
setTimeout(()=>guardar(),9000);setInterval(()=>{if(!document.hidden)guardar()},180000);

/* ================= zip sin compresión ================= */
const CRC=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function zip(archivos){const enc=new TextEncoder(),partes=[],dir=[];let pos=0;
  for(const[nombre,data]of archivos){const n=enc.encode(nombre),d=typeof data==='string'?enc.encode(data):data;let c=~0;for(let i=0;i<d.length;i++)c=CRC[(c^d[i])&255]^(c>>>8);c=(~c)>>>0;
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
    const k=new DataView(new ArrayBuffer(46));k.setUint32(0,0x02014b50,true);k.setUint16(4,20,true);k.setUint16(6,20,true);k.setUint16(8,0x800,true);k.setUint16(14,0x21,true);k.setUint32(16,c,true);k.setUint32(20,d.length,true);k.setUint32(24,d.length,true);k.setUint16(28,n.length,true);k.setUint32(42,pos,true);
    partes.push(h.buffer,n,d);dir.push(k.buffer,n);pos+=30+n.length+d.length}
  const tam=dir.reduce((a,b)=>a+b.byteLength,0),f=new DataView(new ArrayBuffer(22));f.setUint32(0,0x06054b50,true);f.setUint16(8,archivos.length,true);f.setUint16(10,archivos.length,true);f.setUint32(12,tam,true);f.setUint32(16,pos,true);
  return new Blob([...partes,...dir,f.buffer],{type:'application/zip'})}

/* ================= 2. paquete para mi juego ================= */
const deData=u=>{const b=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
const limpio=(s,usados,carpeta='')=>{let n=String(s||'sin nombre').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,40)||'sin nombre',f=n,i=2;while(usados.has(carpeta+f.toLowerCase()))f=n+' '+i++;usados.add(carpeta+f.toLowerCase());return f};
async function juntar(){
  if(window.GRGuardar)await GRGuardar();if(window.GRProj&&GRProj.ready)await GRProj.flush();
  const db=dbName(),[tpl,lib,sfx,kv]=await Promise.all([todo(db,'templates'),todo(db,'library'),todo(db,'sfx'),llaves('gr-proyectos','kv')]);
  const G={objetos:[],personajes:[],sonidos:[],sprites:[],fuentes:[],particulas:[],modelos:[],interfaces:[]},u=new Set();
  for(const r of lib){if(r.png)G.objetos.push(['Objetos/'+limpio(r.name,u,'Objetos')+'.png',deData(r.png)]);if(r.m3d)G.modelos.push(['Modelos3D/'+limpio(r.name,u,'Modelos3D')+'.json',typeof r.m3d==='string'?r.m3d:JSON.stringify(r.m3d)])}
  for(const r of tpl){const n=limpio(r.name,u,'P'),c=lienzo(1280,720),x=c.getContext('2d');let hay=false;for(const l of r.layers||[])if(l.png&&l.visible!==false){x.drawImage(await carga(l.png),0,0,1280,720);hay=true}
    if(hay)G.personajes.push(['Personajes/'+n+'.png',deData(c.toDataURL())]);for(const[i,l]of(r.layers||[]).entries())if(l.png)G.personajes.push(['Personajes/'+n+' partes/'+(i+1)+' '+limpio(l.name,new Set())+'.png',deData(l.png)])}
  for(const r of sfx)if(r.blob){const ext=(r.type||r.blob.type||'').includes('wav')?'wav':(r.type||'').includes('ogg')?'ogg':'mp3';G.sonidos.push(['Sonidos/'+limpio(r.name,u,'S')+'.'+ext,new Uint8Array(await r.blob.arrayBuffer())])}
  const nombres={};for(const[k,v]of kv)if(String(k).endsWith(':index'))for(const p of v.list||[])nombres[String(k).split(':')[0]+':'+p.id]=p.name;
  for(const[k,v]of kv){const[h,id]=String(k).split(':');if(id==='index'||typeof v!=='string'||!nombres[k])continue;
    try{if(h==='sprites'){const j=JSON.parse(v),imgs=await Promise.all(j.frames.map(carga)),col=Math.ceil(Math.sqrt(imgs.length)),c=lienzo(j.n*col,j.n*Math.ceil(imgs.length/col)),x=c.getContext('2d');imgs.forEach((i,q)=>x.drawImage(i,(q%col)*j.n,Math.floor(q/col)*j.n));
          if(c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((a,i)=>i%4===3&&a)){const n=limpio(nombres[k],u,'Sp');G.sprites.push(['Sprites/'+n+' hoja '+j.n+'px.png',deData(c.toDataURL())])}}
        else if(h==='fuentes')G.fuentes.push(['Fuentes/'+limpio(nombres[k],u,'Fuentes')+'.json',v]);
        else if(h==='interfaces'){if(v.includes('"tipo"'))G.interfaces.push(['Interfaces/'+limpio(nombres[k],u,'Interfaces')+'.json',v])}
        else if(h==='particulas')G.particulas.push(['Particulas/'+limpio(nombres[k],u,'Particulas')+'.json',v]);
        else if(h==='modelador'&&v.includes('"verts"'))G.modelos.push(['Modelos3D/'+limpio(nombres[k],u,'Modelos3D')+'.json',v])}catch(_){}}
  return G}
const LEEME=`PAQUETE PARA TU JUEGO - Game Resources Creator

ROBLOX STUDIO
- Imágenes (.png): View > Asset Manager > Bulk Import. Luego pega el ID en una ImageLabel, Decal o ParticleEmitter.
- Sonidos: sube cada audio en create.roblox.com > Development Items > Audio.
- Hojas de sprites: usa ImageRectSize (el tamaño de un cuadro va en el nombre) y cambia ImageRectOffset.

UNITY
- Arrastra las carpetas a Assets.
- Hojas de sprites: Sprite Mode = Multiple, Sprite Editor > Slice > Grid By Cell Size, Filter Mode = Point.

LOS .json (modelos, fuentes, partículas)
- Son los proyectos editables: ábrelos en su herramienta para exportar .obj, .glb, .ttf o GIF.
`;
const NOMBRES={objetos:['🖼 Objetos y fondos','🖼 Objects'],personajes:['🧍 Personajes','🧍 Characters'],sprites:['👾 Sprites','👾 Sprites'],sonidos:['🔊 Sonidos','🔊 Sounds'],modelos:['🧊 Modelos 3D','🧊 3D models'],fuentes:['🔤 Fuentes','🔤 Fonts'],particulas:['✨ Partículas','✨ Particles'],interfaces:['🖥 Interfaces','🖥 Interfaces']};
async function paquete(){
  const c=ventana('📦 '+t('Paquete para mi juego','Game package')),espera=el('div',t('Juntando…','Collecting…'));c.appendChild(espera);
  let G;try{G=await juntar()}catch(e){espera.textContent=t('No pude leer tus cosas en este navegador.','Could not read your stuff.');return}espera.remove();
  const usa={};let total=0;for(const k in NOMBRES){const l=el('label'),i=el('input');i.type='checkbox';i.checked=G[k].length>0;i.disabled=!G[k].length;usa[k]=i;total+=G[k].length;l.append(i,el('span',t(...NOMBRES[k])+' ('+G[k].length+')'));c.appendChild(l)}
  const b=boton('⬇ '+t('Descargar ZIP','Download ZIP'),()=>{const A=[['LEEME.txt',LEEME]];for(const k in usa)if(usa[k].checked)A.push(...G[k]);bajar(zip(A),t('paquete-para-mi-juego','game-package')+'.zip')},'si');b.disabled=!total;c.appendChild(b)}

/* ================= 3. de papel a dibujo ================= */
/* separa la tinta del papel comparando cada punto con el promedio de su alrededor, así las sombras no molestan */
function limpiar(img,sens,grosor,color,sinCuadros){
  const k=Math.min(1,1600/Math.max(img.width,img.height)),W=Math.round(img.width*k),H=Math.round(img.height*k),c=lienzo(W,H),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,W,H);
  const d=x.getImageData(0,0,W,H),p=d.data,g=new Float32Array(W*H),S=new Float64Array((W+1)*(H+1));
  for(let i=0;i<W*H;i++)g[i]=p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11;
  for(let y=0;y<H;y++){let f=0;for(let i=0;i<W;i++){f+=g[y*W+i];S[(y+1)*(W+1)+i+1]=S[y*(W+1)+i+1]+f}}
  const r=Math.max(8,Math.round(W/36)),a=new Float32Array(W*H),um=34-sens*.3;
  for(let y=0;y<H;y++)for(let i=0;i<W;i++){const x0=Math.max(0,i-r),x1=Math.min(W,i+r+1),y0=Math.max(0,y-r),y1=Math.min(H,y+r+1),m=(S[y1*(W+1)+x1]-S[y0*(W+1)+x1]-S[y1*(W+1)+x0]+S[y0*(W+1)+x0])/((x1-x0)*(y1-y0)),q=y*W+i;
    let dif=m-g[q];if(sinCuadros){const R=p[q*4],Gc=p[q*4+1],B=p[q*4+2];if(B-R>18&&g[q]>95)dif=0}
    a[q]=Math.max(0,Math.min(1,(dif-um)/14+.5))}
  /* fuera las motas sueltas */
  const vis=new Uint8Array(W*H),min=Math.max(10,W*H/60000),pila=[];
  for(let s=0;s<W*H;s++){if(vis[s]||a[s]<.5)continue;const grupo=[s];vis[s]=1;pila.push(s);while(pila.length){const q=pila.pop(),qx=q%W;for(const n of[q-1,q+1,q-W,q+W]){if(n<0||n>=W*H||vis[n]||a[n]<.5||(n===q-1&&!qx)||(n===q+1&&qx===W-1))continue;vis[n]=1;pila.push(n);grupo.push(n)}}
    if(grupo.length<min)for(const q of grupo)a[q]=0}
  let F=a;for(let v=0;v<grosor;v++){const n=new Float32Array(F);for(let y=1;y<H-1;y++)for(let i=1;i<W-1;i++){const q=y*W+i;n[q]=Math.max(F[q],F[q-1],F[q+1],F[q-W],F[q+W])}F=n}
  for(let q=0;q<W*H;q++){const al=F[q]<.15?0:F[q];if(!color){p[q*4]=p[q*4+1]=25;p[q*4+2]=30}p[q*4+3]=Math.round(al*255)}
  x.putImageData(d,0,0);return c}
function recorte(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let i=0;i<c.width;i++)if(d[(y*c.width+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;const o=lienzo(x1-x0+9,y1-y0+9);o.getContext('2d').drawImage(c,4-x0,4-y0);return o}
async function aMochila(c,nombre){
  const big=lienzo(1280,720),x=big.getContext('2d'),k=Math.min(560/c.height,1000/c.width),w=c.width*k,h=c.height*k;x.drawImage(c,(1280-w)/2,(720-h)/2,w,h);
  const th=lienzo(144,81),y=th.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,144,81);y.drawImage(big,0,0,144,81);
  let d=await new Promise(res=>{const r=indexedDB.open(dbName(),4);r.onupgradeneeded=()=>{for(const n of['projects','templates','library','audio','sfx'])if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n,{keyPath:'id'})};r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)});
  if(!d)throw 0;try{await pide(d.transaction('library','readwrite').objectStore('library').put({id:'m'+Date.now().toString(36),name:nombre,kind:'obj',updated:Date.now(),thumb:th.toDataURL('image/jpeg',.8),png:big.toDataURL()}))}finally{d.close()}}
function papel(){
  const c=ventana('📷 '+t('De papel a dibujo','Paper to drawing'));let img=null,res=null,espera=0;
  const f=el('input');f.type='file';f.accept='image/*';f.hidden=true;const vista=lienzo(480,270),msg=el('div'),
    rango=(texto,min,max,v)=>{const l=el('label'),i=el('input');i.type='range';i.min=min;i.max=max;i.value=v;i.oninput=()=>rehacer();l.append(el('span',texto),i);return[l,i]},
    marca=(texto,v)=>{const l=el('label'),i=el('input');i.type='checkbox';i.checked=v;i.onchange=()=>rehacer();l.append(i,el('span',texto));return[l,i]};
  const[ls,sens]=rango(t('Detalle','Detail'),0,100,50),[lg,gro]=rango(t('Grosor','Thickness'),0,4,0),[lc,col]=marca(t('Conservar colores','Keep colors'),false),[lq,cua]=marca(t('Quitar líneas azules','Remove blue lines'),true);
  const rehacer=()=>{clearTimeout(espera);espera=setTimeout(()=>{if(!img)return;res=recorte(limpiar(img,+sens.value,+gro.value,col.checked,cua.checked));const k=res||lienzo(480,270);vista.width=k.width;vista.height=k.height;vista.getContext('2d').drawImage(k,0,0);
      msg.textContent=res?'':t('No veo líneas: sube «Detalle».','No lines found: raise Detail.');for(const b of salidas.children)b.disabled=!res},120)};
  const salidas=el('div','','fila');
  if(window.GRApp)salidas.append(boton('✏️ '+t('Poner en el frame','Put in frame'),()=>res.toBlob(b=>{GRApp.imagen(new File([b],'dibujo.png',{type:'image/png'}));document.querySelectorAll('.gcj').forEach(q=>q.remove())}),'si'));
  salidas.append(boton('🎒 '+t('Guardar en Mochila','Save to Backpack'),async()=>{const n=(prompt(t('Nombre','Name'),t('Mi dibujo','My drawing'))||'').trim().slice(0,40);if(!n)return;try{await aMochila(res,n);msg.textContent=t('Guardado en tu Mochila ✔','Saved ✔')}catch(_){msg.textContent=t('No se pudo guardar.','Could not save.')}},'si'),
    boton('⬇ PNG',()=>res.toBlob(b=>bajar(b,'dibujo.png'))));
  for(const b of salidas.children)b.disabled=true;
  f.onchange=async()=>{const a=f.files[0];if(!a)return;const u=URL.createObjectURL(a);try{img=await carga(u);msg.textContent=t('Limpiando…','Cleaning…');rehacer()}catch(_){msg.textContent=t('No pude abrir esa foto.','Could not open that photo.')}URL.revokeObjectURL(u)};
  const controles=el('div','','fila');controles.append(ls,lg,lc,lq);c.append(boton('📷 '+t('Elegir foto','Choose photo'),()=>f.click(),'si'),f,controles,vista,msg,salidas)}

/* ================= 5. mis colores (la misma paleta en todas las herramientas) ================= */
const leerC=()=>{try{const a=JSON.parse(localStorage.getItem('grc-colores'));if(Array.isArray(a))return a}catch(_){}return['#1d1b1a','#ffffff','#ff4d6d','#ffc93c','#2fbf71','#2f6fe4']},ponerC=a=>{try{localStorage.setItem('grc-colores',JSON.stringify(a.slice(0,36)))}catch(_){}};
const entrada=()=>$('#customColor')||$('#col')||$('#k1')||$('#R input[type=color]');
function usar(color){const i=entrada();if(!i){if(navigator.clipboard)navigator.clipboard.writeText(color).catch(()=>{});return t('Copiado ','Copied ')+color}
  i.value=color;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return t('En tu pincel ','On your brush ')+color}
function colores(){
  const ya=$('#gr-col');if(ya){ya.remove();return}
  const p=el('div');p.id='gr-col';const cab=el('div','','f'),g=el('div','','g'),pie=el('div','','f'),msg=el('small');
  cab.append(el('span','🎨 '+t('Mis colores','My colors')));const x=boton('✕',()=>p.remove());x.style.marginLeft='auto';cab.appendChild(x);
  const pinta=()=>{g.textContent='';leerC().forEach((c,i)=>{const b=boton('',()=>{msg.textContent=usar(c)});b.style.background=c;b.title=c+' · '+t('clic derecho: quitar','right click: remove');b.oncontextmenu=e=>{e.preventDefault();const a=leerC();a.splice(i,1);ponerC(a);pinta()};g.appendChild(b)})};
  const suma=c=>{ponerC([c,...leerC().filter(q=>q!==c)]);pinta()};
  pie.append(boton('＋ '+t('El actual','Current'),()=>{const i=entrada();if(i)suma(i.value);else msg.textContent=t('Aquí no hay color elegido','No color here')}));
  if(window.EyeDropper)pie.append(boton('💧 '+t('Gotero','Pick'),async()=>{try{const r=await new EyeDropper().open();suma(r.sRGBHex);msg.textContent=usar(r.sRGBHex)}catch(_){}}));
  p.append(cab,g,pie,msg);document.body.appendChild(p);pinta()}

function abrir(){
  const c=ventana('🧰 '+t('Caja','Toolbox')),m=el('div','','menu');
  const pon=(texto,fn)=>m.appendChild(boton(texto,()=>{document.querySelectorAll('.gcj').forEach(v=>v.remove());fn()}));
  pon('⏳ '+t('Máquina del tiempo','Time machine'),tiempo);pon('📦 '+t('Paquete para mi juego','Game package'),paquete);pon('📷 '+t('De papel a dibujo','Paper to drawing'),papel);pon('🎨 '+t('Mis colores','My colors'),colores);
  pon('❄️ '+t('Nevada','Snow'),()=>window.GRNieve&&GRNieve.cambiar());pon('🐠 '+t('Paseo de dibujos','Drawing parade'),()=>window.GRPaseo&&GRPaseo.ya());
  c.appendChild(m)}
window.GRCaja={abrir,tiempo,paquete,papel,colores,limpiar,zip,juntar};
window.GRTiempo={guardar:n=>guardar(n,true)};
})();
