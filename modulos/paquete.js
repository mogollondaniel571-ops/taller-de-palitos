/* Game Resources Creator: paquete del juego. Todo lo que bajas (modelos, sprites, fuentes, partículas…)
   queda anotado aquí y se descarga junto en un solo ZIP. */
(function(){
'use strict';
if(window.GRPaquete)return;
const en=(document.documentElement.lang||'es').slice(0,2)==='en',t=(a,b)=>en?b:a;
const MAX=30*1048576,FUERA=/\.(mp4|webm|mov|mkv)$|respaldo|backup|^paquete-del-juego|^game-pack/i;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const carpeta=()=>{const m=document.body.className.match(/gr-p-(\w+)/),p=m?m[1]:'animador';
  return({animador:t('animaciones','animations'),modelador:t('modelos','models'),sprites:'sprites',particulas:t('particulas','particles'),fuentes:t('fuentes','fonts'),batalla:t('dibujos','drawings'),interfaces:'interfaces'})[p]||t('otros','other')};
const abre=()=>new Promise((res,rej)=>{const r=indexedDB.open('gr-paquete',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function con(modo,fn){const db=await abre();try{return await new Promise((res,rej)=>{const x=db.transaction('f',modo),q=fn(x.objectStore('f'));x.oncomplete=()=>res(q&&q.result);x.onerror=x.onabort=()=>rej(x.error)})}finally{db.close()}}
const todos=()=>con('readonly',s=>s.getAll()).catch(()=>[]);
/* se llama con cada enlace de descarga, antes de que la dirección se borre */
function anotar(a){
  const nombre=(a.getAttribute('download')||'').trim();if(!nombre||FUERA.test(nombre)||!/^(blob|data):/.test(a.href))return;
  const dir=carpeta();
  fetch(a.href).then(r=>r.blob()).then(async b=>{if(!b.size||b.size>MAX)return;
    await con('readwrite',s=>s.put({id:dir+'/'+nombre,dir,nombre,blob:b,t:Date.now()}));
    const L=(await todos()).sort((x,y)=>y.t-x.t);for(const v of L.slice(80))await con('readwrite',s=>s.delete(v.id))}).catch(()=>{})}
/* ZIP sin comprimir (los archivos de juego ya vienen apretados) */
const crcT=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=crcT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
async function zip(L){const enc=new TextEncoder(),partes=[],dir=[];let pos=0;
  for(const f of L){const n=enc.encode(f.id),d=new Uint8Array(await f.blob.arrayBuffer()),c=crc(d);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
    partes.push(h.buffer,n,d);
    const k=new DataView(new ArrayBuffer(46));k.setUint32(0,0x02014b50,true);k.setUint16(4,20,true);k.setUint16(6,20,true);k.setUint16(8,0x800,true);k.setUint16(14,0x21,true);k.setUint32(16,c,true);k.setUint32(20,d.length,true);k.setUint32(24,d.length,true);k.setUint16(28,n.length,true);k.setUint32(42,pos,true);
    dir.push(k.buffer,n);pos+=30+n.length+d.length}
  const largo=dir.reduce((a,b)=>a+b.byteLength,0),fin=new DataView(new ArrayBuffer(22));fin.setUint32(0,0x06054b50,true);fin.setUint16(8,L.length,true);fin.setUint16(10,L.length,true);fin.setUint32(12,largo,true);fin.setUint32(16,pos,true);
  return new Blob([...partes,...dir,fin.buffer],{type:'application/zip'})}

let caja=null;
const peso=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const cerrar=()=>{if(caja){caja.remove();caja=null}};
function estilo(){if(document.getElementById('grk-css'))return;const s=el('style');s.id='grk-css';s.textContent=
'#grk{position:fixed;inset:0;z-index:460;background:#000a;display:flex;align-items:center;justify-content:center;font:13px Inter,system-ui,sans-serif;color:#ece9f4}'+
'#grk .c{width:min(520px,94vw);max-height:84vh;display:flex;flex-direction:column;gap:10px;padding:14px;background:#24212b;border:1px solid #3a3546;border-radius:14px}'+
'#grk h3{margin:0;font-size:16px}#grk .l{overflow-y:auto;min-height:60px;display:flex;flex-direction:column;gap:4px}'+
'#grk .d{margin:8px 0 2px;font-weight:700;color:#b9a6f2;text-transform:capitalize}'+
'#grk .f{display:flex;align-items:center;gap:8px;padding:5px 8px;background:#2f2b38;border-radius:8px;cursor:pointer}#grk .f span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#grk .f small{color:#a49fb4}'+
'#grk .p{display:flex;gap:6px;justify-content:flex-end}#grk button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:8px 11px;cursor:pointer;margin:0;width:auto;height:auto}#grk button:hover{filter:brightness(1.2)}#grk button.si{background:#8fdcc2;color:#111}#grk button:disabled{opacity:.45;cursor:default}';
  document.head.appendChild(s)}
async function abrir(){
  cerrar();estilo();caja=el('div');caja.id='grk';const c=el('div','','c'),l=el('div','','l'),p=el('div','','p');
  caja.setAttribute('role','dialog');c.append(el('h3','📦 '+t('Paquete del juego','Game pack')),l,p);caja.append(c);document.body.append(caja);
  caja.addEventListener('pointerdown',e=>{if(e.target===caja)cerrar()});
  const marcados=new Map();let L=[];
  const zb=el('button','','si'),vac=el('button','🗑 '+t('Vaciar','Empty')),x=el('button','✕ '+t('Cerrar','Close'));x.onclick=cerrar;p.append(vac,x,zb);
  const cuenta=()=>{const n=L.filter(f=>marcados.get(f.id)).length;zb.textContent='⬇ '+t('Descargar ZIP','Download ZIP')+(n?' ('+n+')':'');zb.disabled=!n};
  const pinta=async()=>{L=(await todos()).sort((a,b)=>a.dir.localeCompare(b.dir)||b.t-a.t);l.textContent='';let d='';
    if(!L.length)l.append(el('div','📂 '+t('Sin archivos','No files')));
    for(const f of L){if(f.dir!==d){d=f.dir;l.append(el('div',d,'d'))}
      if(!marcados.has(f.id))marcados.set(f.id,true);
      const r=el('label','','f'),ch=el('input');ch.type='checkbox';ch.checked=marcados.get(f.id);ch.onchange=()=>{marcados.set(f.id,ch.checked);cuenta()};
      r.append(ch,el('span',f.nombre),el('small',peso(f.blob.size)));l.append(r)}
    vac.disabled=!L.length;cuenta()};
  vac.onclick=async()=>{if(!confirm(t('¿Vaciar el paquete? Tus proyectos no se borran.','Empty the pack? Your projects are kept.')))return;await con('readwrite',s=>s.clear());marcados.clear();pinta()};
  zb.onclick=async()=>{zb.disabled=true;try{const b=await zip(L.filter(f=>marcados.get(f.id))),a=el('a');a.href=URL.createObjectURL(b);a.download=t('paquete-del-juego.zip','game-pack.zip');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}finally{cuenta()}};
  await pinta()}
addEventListener('keydown',e=>{if(caja&&e.key==='Escape'){e.stopImmediatePropagation();cerrar()}},true);
/* los enlaces creados al vuelo y los que se pulsan a mano */
const clic=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){if(this.hasAttribute('download')){try{anotar(this);window.GRCuenta&&GRCuenta.bajado(this.getAttribute('download'))}catch(_){}}return clic.apply(this,arguments)};
addEventListener('click',e=>{const a=e.isTrusted&&e.target&&e.target.closest&&e.target.closest('a[download]');if(a){anotar(a);window.GRCuenta&&GRCuenta.bajado(a.getAttribute('download'))}},true);
window.GRPaquete={abrir,cerrar,todos};
})();
