/* Game Resources Creator: conexión de Explorar con Supabase (sin librerías) */
(function(){
'use strict';
const C=window.GRC_NUBE||{},K='grc-sesion';
const base=(C.url||'').trim().replace(/\/+$/,'');
let ses=null;try{ses=JSON.parse(localStorage.getItem(K))}catch(_){}
function guardar(s){ses=s;try{s?localStorage.setItem(K,JSON.stringify(s)):localStorage.removeItem(K)}catch(_){}}
/* al volver de Google la sesión llega en el # de la dirección */
function volver(){const h=new URLSearchParams(location.hash.slice(1));const t=h.get('access_token'),err=h.get('error_description');
  if(t)guardar({token:t,renovar:h.get('refresh_token'),vence:Date.now()+(+h.get('expires_in')||3600)*1000});
  if(t||err||h.get('error'))history.replaceState(null,'',location.pathname+location.search);
  return err||h.get('error')||''}
let renovando=null;
async function token(){if(!ses)return null;if(Date.now()<ses.vence-60000)return ses.token;
  renovando=renovando||(async()=>{try{const r=await fetch(base+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:C.clave,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:ses.renovar})});
    if(!r.ok){if(r.status>=400&&r.status<500)guardar(null);return null}const j=await r.json();guardar({token:j.access_token,renovar:j.refresh_token,vence:Date.now()+j.expires_in*1000});return j.access_token}
    finally{renovando=null}})();return renovando}
async function pedir(ruta,o={}){const h={apikey:C.clave,...o.headers},t=await token();if(t)h.Authorization='Bearer '+t;
  let body=o.body;if(o.json!==undefined){h['Content-Type']='application/json';body=JSON.stringify(o.json)}
  const r=await fetch(base+ruta,{method:o.method||'GET',headers:h,body});
  if(!r.ok){let m='';try{const j=await r.json();m=j.message||j.msg||j.error_description||j.error||''}catch(_){}const e=new Error(m||('Error '+r.status));e.status=r.status;throw e}
  if(o.blob)return r.blob();const x=await r.text();return x?JSON.parse(x):null}
const ruta=p=>p.split('/').map(encodeURIComponent).join('/');
window.GRNube={
  listo:!!(base&&C.clave),volver,pedir,
  conSesion:()=>!!ses,
  entrar(){location.href=base+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+location.pathname)},
  async salir(){try{await pedir('/auth/v1/logout?scope=local',{method:'POST'})}catch(_){}guardar(null)},
  async yo(){if(!await token())return null;try{return await pedir('/auth/v1/user')}catch(e){if(e.status===401||e.status===403)guardar(null);return null}},
  rest:(q,o)=>pedir('/rest/v1/'+q,o),
  rpc:(f,a)=>pedir('/rest/v1/rpc/'+f,{method:'POST',json:a}),
  /* las vistas quedan guardadas un año en el navegador de quien las mira */
  subir:(caja,p,blob,tipo)=>{if(caja==='vistas'){const f=new FormData();f.append('cacheControl','31536000');f.append('',blob);return pedir('/storage/v1/object/vistas/'+ruta(p),{method:'POST',body:f})}
    return pedir('/storage/v1/object/'+caja+'/'+ruta(p),{method:'POST',body:blob,headers:{'Content-Type':tipo||blob.type||'application/octet-stream'}})},
  bajar:p=>pedir('/storage/v1/object/authenticated/archivos/'+ruta(p),{blob:true}),
  quitar:(caja,rutas)=>rutas.length?pedir('/storage/v1/object/'+caja,{method:'DELETE',json:{prefixes:rutas}}):null,
  vista:p=>base+'/storage/v1/object/public/vistas/'+ruta(p)
};
})();
