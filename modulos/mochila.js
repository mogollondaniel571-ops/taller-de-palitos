/* Game Resources Creator: "Mi Mochila", la biblioteca del animador dentro de las demás herramientas.
   Uso: GRMochila.init({use:(lienzo,nombre,info)=>{}, useText:'Usar', save:()=>({canvas,name})|null}) */
(function(){
'use strict';
/* mismo nombre de base de datos que usa el animador según el perfil */
function dbName(){let list=[],sid=null;try{const a=JSON.parse(localStorage.getItem('tp-profiles')||'[]');if(Array.isArray(a))list=a;sid=localStorage.getItem('tp-session')}catch(_){}
  const cur=list.find(x=>x&&x.id===sid);return cur?(cur.legacy?'taller-palitos':'taller-palitos-'+cur.id):(list.some(x=>x&&x.legacy)?'taller-palitos-invitado':'taller-palitos')}
const STORES=['projects','templates','library','audio','sfx'];
function open(create){return new Promise(res=>{try{
  const r=create?indexedDB.open(dbName(),4):indexedDB.open(dbName());
  r.onupgradeneeded=()=>{if(!create){r.transaction.abort();return}for(const n of STORES)if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n,{keyPath:'id'})};
  r.onsuccess=()=>res(r.result);r.onerror=e=>{e.preventDefault();res(null)};r.onblocked=()=>res(null)}catch(_){res(null)}})}
async function all(store){const db=await open(false);if(!db)return[];
  try{if(!db.objectStoreNames.contains(store))return[];
    return await new Promise((res,rej)=>{const q=db.transaction(store,'readonly').objectStore(store).getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
  finally{db.close()}}
async function put(store,rec){let db=await open(false);if(!db||!db.objectStoreNames.contains(store)){if(db)db.close();db=await open(true)}if(!db)throw 0;
  try{await new Promise((res,rej)=>{const t=db.transaction(store,'readwrite');t.objectStore(store).put(rec);t.oncomplete=res;t.onerror=t.onabort=()=>rej(t.error)})}finally{db.close()}}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const loadImg=u=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=u});
/* quita los bordes vacíos */
function trim(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;const t=canvas(x1-x0+1,y1-y0+1);t.getContext('2d').drawImage(c,-x0,-y0);return t}
async function toCanvas(rec,type){
  const urls=type==='templates'?(rec.layers||[]).filter(l=>l.visible!==false).map(l=>l.png):[rec.png];
  const imgs=await Promise.all(urls.filter(u=>typeof u==='string'&&u.startsWith('data:image/')).map(loadImg));
  if(!imgs.length)return null;const c=canvas(imgs[0].width,imgs[0].height),x=c.getContext('2d');for(const i of imgs)x.drawImage(i,0,0,c.width,c.height);return trim(c)}
/* guarda como objeto del animador: lienzo 16:9 con el dibujo al centro */
async function save(src,name,extra){const t=trim(src);if(!t)throw new Error('vacío');
  const big=canvas(1280,720),x=big.getContext('2d'),k=Math.min(360/t.height,640/t.width),w=Math.round(t.width*k),h=Math.round(t.height*k);
  x.imageSmoothingEnabled=k<1;x.drawImage(t,(1280-w)>>1,(720-h)>>1,w,h);
  const th=canvas(144,81),y=th.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,144,81);y.drawImage(big,0,0,144,81);
  await put('library',{...extra,id:(extra&&extra.rid)||'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,kind:'obj',updated:Date.now(),thumb:th.toDataURL('image/jpeg',.8),png:big.toDataURL('image/png')});
  if(window.GRAnima)GRAnima.mochila(t)}

let O=null,box=null,tab='library',once=null,busca='',porNombre=false,turno=0;
const liso=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const use=()=>once||O;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const hide=()=>box&&box.classList.remove('show');
function style(){if(document.getElementById('gm-css'))return;const s=el('style');s.id='gm-css';s.textContent=
'#gm-btn{flex:none;height:35px;padding:0 10px;margin-right:4px;font:700 13px Inter,system-ui,sans-serif;color:#111;background:#f7b98b;border:1px solid #0b0a0e;border-radius:10px;cursor:pointer;white-space:nowrap}#gm-btn:hover{filter:brightness(1.1);background:#f7b98b}'+
'#gm{position:fixed;inset:0;z-index:70;background:#000a;display:none;align-items:center;justify-content:center;font:13px Inter,system-ui,sans-serif;color:#ece9f4}#gm.show{display:flex}'+
'#gm .gm-card{width:min(720px,94vw);height:min(520px,88vh);display:flex;flex-direction:column;gap:10px;padding:14px;background:#24212b;border:1px solid #3a3546;border-radius:14px}'+
'#gm button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:8px 10px;cursor:pointer;margin:0;width:auto;height:auto}#gm button:hover{filter:brightness(1.2)}#gm button.on{background:#b9a6f2;color:#111}#gm button.gm-save{background:#8fdcc2;color:#111}'+
'#gm .gm-head{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#gm .gm-head b{font-size:16px;margin-right:6px}#gm .gm-head span{flex:1}'+
'#gm .gm-grid{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));grid-auto-rows:max-content;gap:8px}'+
'#gm .gm-grid button{display:flex;flex-direction:column;gap:5px;align-items:stretch;padding:6px}#gm .gm-grid img{width:100%;aspect-ratio:16/9;object-fit:contain;background:#fff;border-radius:5px}#gm .gm-grid strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'#gm .gm-id{background:#ffe14d;color:#111;border-radius:6px;padding:4px}'+
'#gm input[type=search]{width:130px;height:32px;padding:0 9px;border-radius:8px;border:1px solid #3a3546;background:#131117;color:#ece9f4;font:600 12px Inter,system-ui,sans-serif}'+
'#gm p{grid-column:1/-1;color:#a49fb4;line-height:1.6;margin:8px 0}#gm .gm-msg{color:#8fdcc2;min-height:16px}';
  document.head.appendChild(s)}
async function render(){
  const grid=box.querySelector('.gm-grid'),msg=box.querySelector('.gm-msg');grid.textContent='';
  box.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',!busca&&b.dataset.tab===tab));
  /* al buscar, se mira en todo lo guardado: objetos, fondos y personajes */
  const yo=++turno,q=liso(busca);let recs=[];
  try{for(const s of(q?['library','templates']:[tab]))for(const r of await all(s))if(!q||liso(r.name||'').includes(q))recs.push([r,s])}catch(_){msg.textContent='No pude leer tu Mochila en este navegador.'}
  if(yo!==turno)return;grid.textContent='';
  if(!recs.length){grid.appendChild(el('p',q?'🔍 Nada con ese nombre':tab==='library'?'🎒 Sin objetos':'🧍 Sin personajes'));return}
  recs.sort(porNombre?(a,b)=>String(a[0].name||'').localeCompare(String(b[0].name||''),'es',{numeric:true}):(a,b)=>(b[0].updated||0)-(a[0].updated||0));
  for(const[r,origen]of recs){const b=el('button');b.title=use().useText+': '+r.name;const i=el('img');i.src=r.thumb||'';i.alt='';
    b.append(i,el('strong',(r.name||'Sin nombre')+(r.anims?' · 🎞 '+r.anims:'')),el('small',r.m3d&&use().model3d?(r.tipo==='char'?'🧍 Traer personaje 3D':r.tipo==='obj'?'🎒 Traer objeto 3D':'🧊 Traer el modelo 3D'):'＋ '+use().useText));
    b.onclick=async()=>{try{const c=await toCanvas(r,origen);if(!c){msg.textContent='Ese dibujo está vacío.';return}hide();await use().use(c,r.name||'Dibujo',r)}catch(_){msg.textContent='No pude abrir ese dibujo.'}};
    if(r.aid){const c=el('small','📋 Copiar ID '+r.aid,'gm-id');c.onclick=async e=>{e.stopPropagation();try{await navigator.clipboard.writeText(r.aid);msg.textContent='ID '+r.aid+' copiado'}catch(_){prompt('Copia el ID',r.aid)}};b.appendChild(c)}
    grid.appendChild(b)}}
function show(t){once=t&&t.use?t:null;busca='';if(!box){box=el('div');box.id='gm';const card=el('div','','gm-card'),head=el('div','','gm-head');
    head.appendChild(el('b','🎒 Mi Mochila'));
    for(const[k,t]of[['library','🖼 Objetos y fondos'],['templates','🧍 Personajes']]){const b=el('button',t);b.dataset.tab=k;b.onclick=()=>{tab=k;box.querySelector('.gm-msg').textContent='';render()};head.appendChild(b)}
    const bi=el('input');bi.type='search';bi.placeholder='🔍 Buscar';bi.setAttribute('aria-label','Buscar');bi.oninput=()=>{busca=bi.value.trim();render()};head.appendChild(bi);
    const or=el('button','🕒 Recientes');or.title='Ordenar';or.onclick=()=>{porNombre=!porNombre;or.textContent=porNombre?'🔤 A–Z':'🕒 Recientes';render()};head.appendChild(or);
    const mu=el('button','🏛 Museo');mu.title='Mis modelos en un museo';mu.onclick=()=>{hide();if(window.GRMuseo)GRMuseo.abrir();else location.href='modelador-3d.html#museo'};head.appendChild(mu);
    head.appendChild(el('span'));const x=el('button','✕ Cerrar');x.onclick=hide;head.appendChild(x);
    card.append(head,el('div','','gm-grid'));
    const foot=el('div','','gm-head');
    if(O.save){const s=el('button','⬆ Guardar lo que tengo aquí','gm-save');s.onclick=async()=>{const m=box.querySelector('.gm-msg');try{const v=O.save();if(!v){m.textContent='No hay nada que guardar';return}
        const name=(prompt('Nombre para tu Mochila',v.name)||'').trim().slice(0,40);if(!name)return;await save(v.canvas,name,v.extra);tab='library';await render();if(window.GRAnima&&GRAnima.si())hide();m.textContent='Guardado. También aparece en la Biblioteca del Animador.'}
      catch(e){m.textContent=e&&e.message==='vacío'?'No hay nada que guardar':'No se pudo guardar en este navegador.'}};foot.appendChild(s)}
    foot.appendChild(el('div','','gm-msg'));card.appendChild(foot);box.appendChild(card);document.body.appendChild(box);
    box.addEventListener('pointerdown',e=>{if(e.target===box)hide()});
    addEventListener('keydown',e=>{if(e.key==='Escape')hide()})}
  box.querySelector('.gm-msg').textContent='';box.querySelector('input[type=search]').value='';box.classList.add('show');render()}
function init(o){O=Object.assign({useText:'Usar'},o);style();const b=el('button','🎒 Mochila');b.id='gm-btn';b.type='button';b.title='Mi Mochila: la biblioteca del animador';b.onclick=show;
  document.querySelector('.gr-brand').after(b);
  /* los atajos de teclado de la herramienta no deben actuar con la Mochila abierta */
  addEventListener('keydown',e=>{if(box&&box.classList.contains('show')&&e.key!=='Escape')e.stopImmediatePropagation()},true)}
window.GRMochila={init,show,trim,save,all};
})();
