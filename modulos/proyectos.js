/* Game Resources Creator: varios proyectos por herramienta, con autoguardado.
   Uso: GRProj.init({tool, get:()=>texto, set:async texto=>{}, blank:()=>texto}) */
(function(){
'use strict';
let db=null;const mem=new Map();
function open(){return new Promise(res=>{try{const r=indexedDB.open('gr-proyectos',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(_){res(null)}})}
function idb(mode,fn){return new Promise((res,rej)=>{const t=db.transaction('kv',mode),q=fn(t.objectStore('kv'));
  t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>rej(t.error)})}
const getK=async k=>db?idb('readonly',s=>s.get(k)):mem.get(k);
const putK=async(k,v)=>{if(db)await idb('readwrite',s=>s.put(v,k));else mem.set(k,v)};
const delK=async k=>{if(db)await idb('readwrite',s=>s.delete(k));else mem.delete(k)};

let O,active=null,last=null,tOk=0,toco=true,visto=0,busy=true,chain=Promise.resolve(),btn,panel,failed=false;
const q=fn=>{const p=chain.then(fn);chain=p.catch(()=>{});return p};
const IK=()=>O.tool+':index',DK=id=>O.tool+':'+id;
const index=async()=>(await getK(IK()))||{active:null,list:[]};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

async function write(){
  if(busy||!active)return;
  const s=O.get();if(s===last)return;
  try{await putK(DK(active),s);const ix=await index(),p=ix.list.find(p=>p.id===active);
    if(p){p.t=Date.now();await putK(IK(),ix)}last=s;if(failed){failed=false;label(ix)}
    /* un destello verde: ya quedó guardado */
    btn.classList.add('grp-ok');clearTimeout(tOk);tOk=setTimeout(()=>btn.classList.remove('grp-ok'),700)}
  catch(_){failed=true;btn.textContent='⚠ No se pudo guardar';btn.title='El navegador no dejó guardar. Usa «Guardar» para bajar una copia.'}
}
const flush=()=>q(write);

function label(ix){const p=ix.list.find(p=>p.id===active);if(!p)return;btn.textContent='📁 '+p.name+' ▾';btn.title='Proyecto: '+p.name}
/* cambia de proyecto: guarda el actual y carga el otro */
async function show(id){
  await write();busy=true;
  try{const s=await getK(DK(id));const data=s===undefined?O.blank():s;await O.set(data);active=id;last=O.get();await putK(DK(id),last);
    const ix=await index();ix.active=id;await putK(IK(),ix);label(ix)}
  finally{busy=false}
}
async function create(data,name){
  await write();
  const ix=await index();let n=ix.list.length+1;while(ix.list.some(p=>p.name==='Proyecto '+n))n++;
  const id=newId();await putK(DK(id),data);ix.list.push({id,name:name||'Proyecto '+n,t:Date.now()});await putK(IK(),ix);
  await show(id);
}
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const hide=()=>panel.classList.remove('show');
async function render(){
  const ix=await index();panel.innerHTML='';
  const add=el('button','＋ Nuevo proyecto','grp-new');add.onclick=()=>{hide();q(()=>create(O.blank()))};panel.appendChild(add);
  const L=el('div','','grp-list');panel.appendChild(L);
  for(const p of ix.list){
    const row=el('div','','grp-row'+(p.id===active?' cur':''));
    const o=el('button',p.name,'grp-name');o.appendChild(el('small',p.id===active?'Abierto ahora':new Date(p.t).toLocaleDateString('es',{day:'numeric',month:'short'})));
    o.onclick=()=>{hide();if(p.id!==active)q(()=>show(p.id))};
    const mini=(t,title,fn)=>{const b=el('button',t,'grp-mini');b.title=title;b.setAttribute('aria-label',title+' '+p.name);b.onclick=fn;return b};
    row.append(o,
      mini('✎','Cambiar nombre',async()=>{const n=(prompt('Nombre del proyecto',p.name)||'').trim().slice(0,40);if(!n)return;
        await q(async()=>{const x=await index(),it=x.list.find(i=>i.id===p.id);it.name=n;await putK(IK(),x);label(x)});render()}),
      mini('⧉','Duplicar',()=>{hide();q(async()=>{await write();await create(await getK(DK(p.id)),(p.name+' copia').slice(0,40))})}),
      mini('🗑','Borrar',async()=>{if(!confirm('¿Borrar «'+p.name+'»? No se puede recuperar.'))return;hide();
        await q(async()=>{const x=await index();x.list=x.list.filter(i=>i.id!==p.id);
          if(p.id===active){active=null;await putK(IK(),x);await delK(DK(p.id));if(x.list.length)await show(x.list[x.list.length-1].id);else await create(O.blank(),'Proyecto 1')}
          else{await putK(IK(),x);await delK(DK(p.id))}})}));
    L.appendChild(row);
  }
}
function ui(){
  const st=document.createElement('style');st.textContent=
  '@media(max-width:1520px){.gr-brand span{display:none!important}}#grp-btn{flex:none;max-width:190px;height:35px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 10px;margin-right:4px;font:700 13px Inter,system-ui,sans-serif;color:#111;background:#8fdcc2;border:1px solid #0b0a0e;border-radius:10px;cursor:pointer}#grp-btn:hover{filter:brightness(1.1);background:#8fdcc2}'+
  '#grp{position:fixed;z-index:60;width:300px;max-height:70vh;display:none;flex-direction:column;gap:8px;padding:10px;background:#24212b;border:1px solid #3a3546;border-radius:12px;box-shadow:0 12px 34px #000a}#grp.show{display:flex}'+
  '#grp button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;cursor:pointer;padding:8px;margin:0;width:auto;height:auto}#grp button:hover{background:#3a3546}#grp .grp-new{background:#b9a6f2;color:#111}'+
  '.grp-list{display:flex;flex-direction:column;gap:5px;overflow-y:auto;min-height:0}.grp-row{display:flex;gap:4px;flex:none}#grp .grp-name{flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.grp-name small{display:block;color:#a49fb4;font-weight:500}.grp-row.cur .grp-name{box-shadow:inset 0 0 0 2px #8fdcc2}#grp .grp-mini{flex:none;width:34px;padding:0}';
  document.head.appendChild(st);
  btn=el('button','📁 Proyectos ▾');btn.id='grp-btn';btn.type='button';
  panel=el('div');panel.id='grp';document.body.appendChild(panel);
  document.querySelector('.gr-brand').after(btn);
  btn.onclick=async()=>{if(panel.classList.contains('show'))return hide();await flush();await render();const r=btn.getBoundingClientRect();
    panel.style.top=r.bottom+6+'px';panel.style.left=Math.max(8,Math.min(r.left,innerWidth-308))+'px';panel.classList.add('show')};
  addEventListener('pointerdown',e=>{if(!e.target.closest('#grp,#grp-btn'))hide()},true);
  addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  /* antes de ir a otra herramienta, guardar */
  document.querySelectorAll('a.mod').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();flush().finally(()=>location.href=a.href)}));
  addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
}
async function init(o){
  O=o;ui();
  await q(async()=>{
    db=await open();
    let ix;try{ix=await index()}catch(_){db=null;ix=await index()}
    if(ix.list.length){const id=ix.list.some(p=>p.id===ix.active)?ix.active:ix.list[0].id;await show(id)}
    else{ /* lo que ya tenías hecho pasa a ser tu primer proyecto */
      const id=newId(),s=O.get();await putK(DK(id),s);await putK(IK(),{active:id,list:[{id,name:'Proyecto 1',t:Date.now()}]});active=id;last=s;busy=false;label(await index())}
  });
  /* solo se arma la copia del proyecto si tocaste algo (y cada 10 s por si la IA cambió algo) */
  for(const e of ['pointerup','pointercancel','keyup','input','change','drop','paste','wheel','click'])addEventListener(e,()=>{toco=true},{capture:true,passive:true});
  setInterval(()=>{const t=Date.now();if(document.hidden&&!toco)return;if(toco||t-visto>9000){toco=false;visto=t;flush()}},1200);
  window.GRProj.ready=true;
}
window.GRProj={init,flush,ready:false,id:()=>active,
  /* para la Máquina del tiempo */
  datos:()=>({tool:O.tool,id:active,texto:O.get()}),
  poner:async s=>{await O.set(s);await flush()}};
})();
