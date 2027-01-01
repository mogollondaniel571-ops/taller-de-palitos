/* Explorar: lista, publicar, descargar, reportar, moderar y notificaciones */
(function(){
'use strict';
const N=window.GRNube,$=id=>document.getElementById(id);
const PAGINA=48,CAMPOS='id,autor,tipo,nombre,descripcion,licencia,preview,cuadros,archivos,oculta,creado,perfiles!publicaciones_autor_fkey(id,nombre,foto)';
const TIPOS={modelo:'🧊 Modelo 3D',arte:'🎨 Arte',animacion:'🏃 Animación',fuente:'🔤 Fuente',efecto:'✨ Efecto'};
let yo=null,perfil=null,tipo='',autor=null,lista=[],desde=0,pedido=0;
/* todo el texto de otras personas entra con textContent, nunca como HTML */
function el(tag,props,...hijos){const e=document.createElement(tag);for(const k in props||{}){const v=props[k];if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;else if(v!==false&&v!=null)e[k]=v}
  for(const h of hijos.flat())if(h!=null&&h!==false)e.append(h);return e}
let ta=null;function aviso(t){const a=$('aviso');a.textContent=t;a.hidden=false;clearTimeout(ta);ta=setTimeout(()=>a.hidden=true,4000)}
const falla=e=>aviso(e&&e.message&&!/fetch/i.test(e.message)?e.message:'Sin conexión con el servidor');
function cara(p){const inicial=el('span',{class:'cara'},((p&&p.nombre)||'?')[0].toUpperCase());
  if(p&&/^https:\/\//.test(p.foto||'')){const i=el('img',{class:'cara',src:p.foto,alt:'',referrerPolicy:'no-referrer'});i.onerror=()=>i.replaceWith(inicial);return i}return inicial}
let giros=[];
function foto(url,cuadros){const d=el('div',{class:'foto'});d.style.backgroundImage='url("'+url.replace(/"/g,'%22')+'")';
  if(cuadros>1){d.style.backgroundSize=cuadros*100+'% 100%';let i=0;d.poner=n=>{i=((n%cuadros)+cuadros)%cuadros;d.style.backgroundPosition=(i*100/(cuadros-1))+'% 0'};d.paso=()=>d.poner(i+1);d.i=()=>i;d.poner(0)}return d}
function cerrar(){$('velo').hidden=true;$('caja').textContent='';giros.forEach(clearInterval);giros=[]}
function abrir(...hijos){giros.forEach(clearInterval);giros=[];const c=$('caja');c.textContent='';c.append(el('div',{class:'fila'},el('span',{class:'sp'}),el('button',{onclick:cerrar},'✕ Cerrar')),...hijos.flat().filter(Boolean));$('velo').hidden=false;c.scrollTop=0}
$('velo').addEventListener('pointerdown',e=>{if(e.target===$('velo'))cerrar()});
addEventListener('keydown',e=>{if(e.key==='Escape')cerrar()});
const necesita=()=>{if(yo)return false;abrir(el('h2',{},'Entra para continuar'),el('button',{class:'amarillo',onclick:()=>N.entrar()},'Entrar con Google'));return true};
const baneado=()=>{if(perfil&&perfil.baneado){aviso('Tu cuenta está baneada');return true}return false};

/* ---------- lista ---------- */
function carta(p){const f=foto(N.vista(p.preview),p.cuadros);let t=null;
  const b=el('button',{class:'carta',onclick:()=>ver(p)},f,el('strong',{},p.nombre),
    el('span',{class:'pie'},el('span',{},(p.perfiles&&p.perfiles.nombre)||'Creador'),el('span',{},p.oculta?'🚫 Oculta':p.licencia==='libre'?'✅ Libre':'🔒 Licencia')));
  if(f.paso){b.onmouseenter=()=>{t=setInterval(f.paso,110)};b.onmouseleave=()=>{clearInterval(t);f.poner(0)}}return b}
async function cargar(seguir){const mio=++pedido;if(!seguir){desde=0;lista=[];$('rejilla').textContent='';$('mas').hidden=true}
  const q=$('q').value.replace(/[*(),%\\]/g,' ').trim();
  let s='publicaciones?select='+CAMPOS+'&order=creado.desc&limit='+PAGINA+'&offset='+desde;
  if(tipo)s+='&tipo=eq.'+tipo;if(q)s+='&nombre=ilike.'+encodeURIComponent('*'+q+'*');
  if(autor)s+='&autor=eq.'+autor.id;if(!autor||!yo||autor.id!==yo.id)s+='&oculta=is.false';
  try{const r=await N.rest(s);if(mio!==pedido)return;lista.push(...r);desde+=r.length;r.forEach(p=>$('rejilla').append(carta(p)));
    $('mas').hidden=r.length<PAGINA;if(!lista.length)$('rejilla').append(el('div',{class:'vacio'},q?'Sin resultados':'Todavía no hay publicaciones'))}
  catch(e){if(mio===pedido){$('rejilla').textContent='';$('rejilla').append(el('div',{class:'vacio'},el('div',{class:'caido'},navigator.onLine?'📡':'🔌'),navigator.onLine?'No se pudo cargar':'Sin internet',el('br'),el('button',{class:'si reint',onclick:()=>cargar()},'🔄 Reintentar')));falla(e)}}}
addEventListener('online',()=>{if($('rejilla').querySelector('.reint'))cargar()});
function verPerfil(p){autor=p;cerrar();const h=$('perfil');h.textContent='';h.hidden=!p;
  if(p){const mio=yo&&p.id===yo.id;h.append(el('button',{onclick:()=>verPerfil(null)},'← Todos'),cara(p),el('b',{},p.nombre));
    if(mio)h.append(el('button',{onclick:cambiarNombre},'✏️ Nombre'),el('button',{class:'rojo',onclick:async()=>{await N.salir();location.reload()}},'Cerrar sesión'))}
  cargar()}
function cambiarNombre(){const i=el('input',{value:perfil.nombre,maxLength:30});
  abrir(el('h2',{},'Tu apodo'),i,el('p',{class:'gris'},'Se ve en público: no uses tu nombre real.'),el('button',{class:'verde',onclick:async()=>{const n=i.value.trim();if(!n)return;
    try{const r=await N.rest('perfiles?id=eq.'+yo.id,{method:'PATCH',json:{nombre:n},headers:{Prefer:'return=representation'}});if(!r||!r.length)throw new Error('No se pudo');perfil=r[0];pintarYo();verPerfil(perfil)}
    catch(e){aviso(/row-level/.test(e.message)?'Ese nombre no está permitido':e.message)}}},'💾 Guardar'))}

/* ---------- una publicación ---------- */
const nombreArchivo=(p,ext)=>(p.nombre.replace(/[\\/:*?"<>|#&']+/g,'').trim()||'recurso')+'.'+ext;
async function descargar(p,a,b){if(necesita())return;b.disabled=true;try{const blob=await N.bajar(a.ruta),u=URL.createObjectURL(blob),l=el('a',{href:u,download:nombreArchivo(p,a.ext)});document.body.append(l);l.click();setTimeout(()=>{URL.revokeObjectURL(u);l.remove()},1500)}catch(e){falla(e)}b.disabled=false}
async function borrarTodo(p){await N.quitar('archivos',(p.archivos||[]).map(a=>a.ruta));await N.quitar('vistas',[p.preview])}
function ver(p,extra){const f=foto(N.vista(p.preview),p.cuadros),mio=yo&&p.autor===yo.id,admin=perfil&&perfil.rol==='admin';
  const quien=el('button',{onclick:()=>verPerfil(p.perfiles)},cara(p.perfiles),' ',p.perfiles.nombre);
  const botones=el('div',{class:'fila'});
  if(p.licencia==='libre'||mio||admin)(p.archivos||[]).forEach(a=>botones.append(el('button',{class:'verde',onclick:e=>descargar(p,a,e.currentTarget)},'⬇ '+a.ext.toUpperCase())));
  else botones.append(el('span',{class:'gris'},'🔒 Con licencia: no se puede descargar'));
  botones.append(el('span',{class:'sp'}),el('button',{onclick:async()=>{const u=location.origin+location.pathname+'#p='+p.id;try{await navigator.clipboard.writeText(u);aviso('Enlace copiado')}catch(_){prompt('Enlace',u)}}},'🔗 Compartir'));
  if(!mio)botones.append(el('button',{onclick:()=>reportar(p)},'🚩 Reportar'));
  if(mio||admin&&!extra)botones.append(el('button',{class:'rojo',onclick:async()=>{if(!confirm('¿Borrar «'+p.nombre+'»?'))return;
    try{await borrarTodo(p);if(admin&&!mio)await N.rpc('moderar',{pub:p.id,accion:'borrar'});else await N.rest('publicaciones?id=eq.'+p.id,{method:'DELETE'});cerrar();cargar();aviso('Borrado')}catch(e){falla(e)}}},'🗑 Borrar'));
  abrir(el('h2',{},p.nombre),f,el('div',{class:'fila'},quien,el('span',{class:'gris'},TIPOS[p.tipo]+' · '+new Date(p.creado).toLocaleDateString('es'))),p.descripcion?el('p',{},p.descripcion):null,botones,extra||null);
  if(f.paso){let x=null,i0=0,quieto=0;giros.push(setInterval(()=>{if(x===null&&Date.now()>quieto)f.paso()},140));
    f.onpointerdown=e=>{x=e.clientX;i0=f.i();f.setPointerCapture(e.pointerId)};f.onpointermove=e=>{if(x!==null)f.poner(i0+Math.round((e.clientX-x)/18))};f.onpointerup=f.onpointercancel=()=>{x=null;quieto=Date.now()+2500}}}
function reportar(p){if(necesita()||baneado())return;const i=el('textarea',{maxLength:300,placeholder:'¿Qué pasa con esta publicación?'});
  abrir(el('h2',{},'🚩 Reportar «'+p.nombre+'»'),i,el('button',{class:'rojo',onclick:async e=>{const m=i.value.trim();if(!m)return i.focus();e.currentTarget.disabled=true;
    try{await N.rest('reportes',{method:'POST',json:{publicacion:p.id,motivo:m}});cerrar();aviso('Reporte enviado')}catch(x){cerrar();aviso(x.status===409?'Ya la reportaste':x.message)}}},'Enviar reporte'))}
async function abrirPorId(id){try{const r=await N.rest('publicaciones?select='+CAMPOS+'&id=eq.'+encodeURIComponent(id));if(r.length)ver(r[0]);else aviso('Esa publicación ya no está')}catch(e){falla(e)}}

/* ---------- publicar ---------- */
async function menuPublicar(){if(necesita()||baneado())return;const c=await GRPub.leer();if(c)return formulario(c);
  const f=el('input',{type:'file',accept:'image/png',hidden:true});
  f.onchange=async()=>{const x=f.files[0];if(!x)return;try{const vista=await miniatura(x);formulario({tipo:'arte',nombre:x.name.replace(/\.[^.]+$/,''),vista,cuadros:1,archivos:[{ext:'png',blob:x}]})}catch(_){aviso('No pude leer esa imagen')}};
  abrir(el('h2',{},'➕ Publicar'),el('button',{onclick:()=>f.click()},'🎨 Imagen PNG de tu compu'),f,el('button',{onclick:()=>{GRAsc.ir('modelador')}},'🧊 Modelo: Modelador → Exportar → 🌍 Publicar'),el('button',{onclick:()=>{GRAsc.ir('sprites')}},'👾 Sprite: Sprites → Exportar → 🌍 Publicar'))}
async function miniatura(blob){const i=await createImageBitmap(blob),k=Math.min(1,512/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));
  c.getContext('2d').drawImage(i,0,0,c.width,c.height);return new Promise(ok=>c.toBlob(ok,'image/png'))}
function formulario(c){const url=URL.createObjectURL(c.vista),n=el('input',{maxLength:60,value:(c.nombre||'').slice(0,60),placeholder:'Nombre'}),d=el('textarea',{maxLength:300,placeholder:'Descripción'});
  const l=el('select',{},el('option',{value:'libre'},'✅ Libre: cualquiera lo descarga'),el('option',{value:'licencia'},'🔒 Con licencia: solo se ve'));
  const mb=c.archivos.map(a=>a.ext.toUpperCase()+' '+Math.max(1,Math.round(a.blob.size/1024))+' KB').join(' · ');
  const grande=c.archivos.some(a=>a.blob.size>5242880)||c.vista.size>2097152;
  const b=el('button',{class:'verde',disabled:grande,onclick:()=>subir(c,n.value.trim(),d.value.trim(),l.value,b)},'🌍 Publicar');
  abrir(el('h2',{},TIPOS[c.tipo]),foto(url,c.cuadros),n,d,l,el('span',{class:'gris'},mb),grande?el('p',{},'⚠ Pesa más de 5 MB'):null,b,el('button',{onclick:async()=>{await GRPub.borrar();cerrar()}},'Descartar'))}
async function subir(c,nombre,desc,licencia,b){if(!nombre)return aviso('Ponle un nombre');b.disabled=true;b.textContent='Subiendo…';
  const raiz=yo.id+'/'+crypto.randomUUID(),vista=raiz+'.png',archivos=c.archivos.map(a=>({ext:a.ext,ruta:raiz+'.'+a.ext}));
  try{await N.subir('vistas',vista,c.vista,'image/png');
    for(let i=0;i<archivos.length;i++)await N.subir('archivos',archivos[i].ruta,c.archivos[i].blob);
    await N.rest('publicaciones',{method:'POST',json:{tipo:c.tipo,nombre,descripcion:desc,licencia,preview:vista,cuadros:c.cuadros||1,archivos}});
    await GRPub.borrar();cerrar();aviso('Publicado');autor=null;$('perfil').hidden=true;cargar()}
  catch(e){try{await N.quitar('archivos',archivos.map(a=>a.ruta));await N.quitar('vistas',[vista])}catch(_){}
    b.disabled=false;b.textContent='🌍 Publicar';aviso(/row-level/.test(e.message)?'No se permite: revisa el nombre y la descripción (máximo 20 al día)':e.message)}}

/* ---------- campanita ---------- */
let notis=[],reloj=null;
function puntito(){const n=notis.filter(x=>!x.leida).length,i=$('camp').querySelector('i');i.hidden=!n;i.textContent=n>99?'99+':n}
async function mirar(){if(!yo||document.hidden)return;try{notis=await N.rest('notificaciones?para=eq.'+yo.id+'&order=creado.desc&limit=30');puntito()}catch(_){}}
async function campana(){await mirar();const caja=notis.length?notis.map(x=>el('button',{class:'item'+(x.leida?'':' nueva'),onclick:()=>{if(x.tipo==='reporte')reportes();else if(x.publicacion)abrirPorId(x.publicacion)}},el('span',{},x.texto),el('span',{class:'gris'},new Date(x.creado).toLocaleString('es')))):el('p',{class:'gris'},'Sin notificaciones');
  abrir(el('h2',{},'🔔 Notificaciones'),caja);
  if(notis.some(x=>!x.leida))try{await N.rest('notificaciones?para=eq.'+yo.id+'&leida=is.false',{method:'PATCH',json:{leida:true}});notis.forEach(x=>x.leida=true);puntito()}catch(_){}}

/* ---------- panel de moderación ---------- */
async function reportes(){let r;try{r=await N.rest('reportes?select=id,motivo,creado,perfiles!reportes_quien_fkey(nombre),publicaciones('+CAMPOS+')&order=creado.desc&limit=200')}catch(e){return falla(e)}
  const g=new Map();for(const x of r){if(!x.publicaciones)continue;const id=x.publicaciones.id;if(!g.has(id))g.set(id,{p:x.publicaciones,m:[]});g.get(id).m.push(x)}
  const filas=[...g.values()].map(({p,m})=>el('div',{class:'item'},el('strong',{},p.nombre+' · '+p.perfiles.nombre+(p.oculta?' · 🚫 Oculta':'')),...m.map(x=>el('span',{},((x.perfiles&&x.perfiles.nombre)||'Alguien')+': '+x.motivo)),el('button',{onclick:()=>ver(p,acciones(p))},'👁 Revisar')));
  abrir(el('h2',{},'🛡 Reportes'),filas.length?filas:el('p',{class:'gris'},'Sin reportes'))}
function acciones(p){const hacer=async(accion,pregunta,mensaje)=>{if(pregunta&&!confirm(pregunta))return;
    try{if(accion==='borrar')await borrarTodo(p);await N.rpc('moderar',{pub:p.id,accion,mensaje:mensaje||''});aviso('Hecho');cargar();reportes()}catch(e){falla(e)}};
  return el('div',{class:'fila'},el('button',{onclick:()=>hacer('ignorar')},'Ignorar'),el('button',{class:'amarillo',onclick:()=>{const m=prompt('Mensaje de la advertencia','');if(m!==null)hacer('advertir',null,m)}},'⚠ Advertir'),
    el('button',{class:'rojo',onclick:()=>hacer('borrar','¿Borrar «'+p.nombre+'»?')},'🗑 Borrar'),el('button',{class:'rojo',onclick:()=>hacer('banear','¿Banear a '+p.perfiles.nombre+'? Se ocultan todas sus publicaciones.')},'⛔ Banear'))}

/* ---------- reglas ---------- */
$('bReglas').onclick=()=>abrir(el('h2',{},'📜 Reglas'),...['Publica solo cosas tuyas o que tengas permiso de publicar.','Nada sexual, violento, de odio ni groserías.','No pongas datos personales (tuyos ni de otros).','Lo «Libre» lo puede usar cualquiera en sus juegos.','Con 3 reportes una publicación se oculta hasta revisarla.','Romper las reglas puede borrar tu publicación o banear tu cuenta.','Menores de 13 años: entren con permiso de un adulto.'].map(t=>el('p',{},'• '+t)),el('a',{href:'../privacidad.html',class:'gris'},'Privacidad'));

/* ---------- arranque ---------- */
function pintarYo(){const b=$('yo');b.textContent='';b.append(cara(perfil),perfil.nombre)}
async function inicio(){
  if(!N.listo){$('rejilla').append(el('div',{class:'vacio'},'Explorar todavía no está conectado al servidor'));$('bPub').disabled=true;$('q').disabled=true;return}
  const enlace=(location.hash.match(/^#p=([\w-]+)/)||[])[1];
  const error=N.volver();if(error)aviso('No se pudo entrar: '+error);
  const u=await N.yo();
  if(u){try{const r=await N.rest('perfiles?id=eq.'+u.id);if(r.length){yo=u;perfil=r[0]}else aviso('Falta tu perfil: vuelve a correr la base de datos')}catch(e){falla(e)}}
  if(yo){pintarYo();$('yo').hidden=false;$('camp').hidden=false;$('yo').onclick=()=>verPerfil(perfil);$('camp').onclick=campana;mirar();reloj=setInterval(mirar,60000);
    if(perfil.rol==='admin'){$('bRep').hidden=false;$('bRep').onclick=reportes}if(perfil.baneado)aviso('Tu cuenta está baneada')}
  else{$('bEntrar').hidden=false;$('bEntrar').onclick=()=>N.entrar()}
  cargar();
  if(yo&&/^Creador\d{4}$/.test(perfil.nombre)){let visto=null;try{visto=localStorage.getItem('grc-apodo')}catch(_){}if(!visto){try{localStorage.setItem('grc-apodo','1')}catch(_){}cambiarNombre();return}}
  if(enlace)abrirPorId(enlace);else if(yo&&!perfil.baneado){const c=await GRPub.leer();if(c)formulario(c)}
  else if(!yo&&await GRPub.leer())necesita()}
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tipo=b.dataset.t;document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('si',x===b));cargar()});
let tq=null;$('q').oninput=()=>{clearTimeout(tq);tq=setTimeout(cargar,350)};
$('mas').onclick=()=>cargar(true);$('bPub').onclick=menuPublicar;
inicio();
})();
