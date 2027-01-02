/* Explorar: lista, publicar, descargar, reportar, moderar y notificaciones */
(function(){
'use strict';
const N=window.GRNube,$=id=>document.getElementById(id);
const PAGINA=48,CAMPOS='id,autor,tipo,nombre,descripcion,licencia,preview,cuadros,archivos,oculta,creado,gustos,perfiles!publicaciones_autor_fkey(id,nombre,foto,seguidores)';
const TIPOS={modelo:'🧊 Modelo 3D',arte:'🎨 Arte',animacion:'🏃 Animación',fuente:'🔤 Fuente',efecto:'✨ Partículas'};
let yo=null,perfil=null,tipo='',autor=null,lista=[],desde=0,pedido=0;
let modo='',periodo=7,corona=null;const misG=new Set(),misF=new Set(),misS=new Set();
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
function abrir(...hijos){giros.forEach(clearInterval);giros=[];const c=$('caja');c.className='';c.textContent='';c.append(el('div',{class:'fila'},el('span',{class:'sp'}),el('button',{onclick:cerrar},'✕ Cerrar')),...hijos.flat().filter(Boolean));$('velo').hidden=false;c.scrollTop=0}
$('velo').addEventListener('pointerdown',e=>{if(e.target===$('velo'))cerrar()});
addEventListener('keydown',e=>{if(e.key==='Escape')cerrar()});
const necesita=()=>{if(yo)return false;abrir(el('h2',{},'Entra para continuar'),el('button',{class:'amarillo',onclick:()=>N.entrar()},'Entrar con Google'));return true};
const baneado=()=>{if(perfil&&perfil.baneado){aviso('Tu cuenta está baneada');return true}return false};

/* ---------- likes, favoritos y seguidores ---------- */
const DIB={cor:'M12 21S3 14.5 3 8.6A4.8 4.8 0 0112 6a4.8 4.8 0 019 2.6C21 14.5 12 21 12 21z',est:'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z',rey:'M4 18h16l1-11-5 4-4-7-4 7-5-4z'};
function dib(k){const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),c=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','dib');c.setAttribute('d',DIB[k]);s.append(c);return s}
const corto=n=>n<1000?String(n):(n/1000).toFixed(n<10000?1:0).replace('.0','')+'k';
/* la misma publicación puede verse en la lista y abierta: se pintan todas a la vez */
function pintarBotones(p){document.querySelectorAll('[data-g="'+p.id+'"]').forEach(b=>{b.classList.toggle('on',misG.has(p.id));b.querySelector('span').textContent=corto(p.gustos||0)});
  document.querySelectorAll('[data-f="'+p.id+'"]').forEach(b=>{const on=misF.has(p.id),t=b.querySelector('span');b.classList.toggle('on',on);if(t)t.textContent=on?'Guardado':'Guardar'})}
function lluvia(b){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=b.getBoundingClientRect();
  for(let i=0;i<9;i++){const h=dib('cor'),a=-Math.PI/2+(i-4)*.33,d=34+Math.random()*34;h.classList.add('vuela');h.style.left=r.left+r.width/2-7+'px';h.style.top=r.top+r.height/2-7+'px';document.body.append(h);
    h.animate([{transform:'scale(.3)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(${.7+Math.random()*.6}) rotate(${(i-4)*9}deg)`,opacity:1,offset:.55},{transform:`translate(${Math.cos(a)*d*1.15}px,${Math.sin(a)*d+22}px) scale(.2)`,opacity:0}],{duration:620+Math.random()*260,easing:'cubic-bezier(.16,1,.3,1)'}).onfinish=()=>h.remove()}}
const ocupado=new Set();
async function marcar(tabla,campo,conj,id,pinta){const k=tabla+id;if(ocupado.has(k))return;ocupado.add(k);const poner=!conj.has(id);poner?conj.add(id):conj.delete(id);pinta(poner);
  try{if(poner)await N.rest(tabla,{method:'POST',json:{[campo]:id}});else await N.rest(tabla+'?quien=eq.'+yo.id+'&'+campo+'=eq.'+id,{method:'DELETE'})}
  catch(e){if(!(poner&&e.status===409)){poner?conj.delete(id):conj.add(id);pinta(!poner);falla(e)}}finally{ocupado.delete(k)}}
function gustar(p,b){if(necesita()||baneado())return;if(p.autor===yo.id)return aviso('Es tuya');
  marcar('gustos','publicacion',misG,p.id,si=>{p.gustos=Math.max(0,(p.gustos||0)+(si?1:-1));pintarBotones(p);if(si&&b.isConnected)lluvia(b)})}
function guardar(p){if(necesita()||baneado())return;marcar('favoritos','publicacion',misF,p.id,si=>{pintarBotones(p);aviso(si?'En favoritos':'Fuera de favoritos')})}
const bGusto=p=>{const b=el('button',{class:'gus'+(misG.has(p.id)?' on':''),title:'Me gusta',onclick:e=>{e.stopPropagation();gustar(p,b)}},dib('cor'),el('span',{},corto(p.gustos||0)));b.dataset.g=p.id;return b};
const bFavor=p=>{const b=el('button',{class:'fav'+(misF.has(p.id)?' on':''),title:'Favorito',onclick:e=>{e.stopPropagation();guardar(p)}},dib('est'),el('span',{},misF.has(p.id)?'Guardado':'Guardar'));b.dataset.f=p.id;return b};
function bSeguir(p,al){if(yo&&p.id===yo.id)return null;const b=el('button',{onclick:()=>{if(necesita()||baneado())return;marcar('seguidos','a',misS,p.id,si=>{p.seguidores=Math.max(0,(p.seguidores||0)+(si?1:-1));pon();al&&al()})}});
  const pon=()=>{const s=misS.has(p.id);b.className=s?'':'amarillo';b.textContent=s?'✓ Siguiendo':'➕ Seguir'};pon();return b}
async function gente(p,cual){if(necesita())return;const mios=cual==='seguidores';let r;
  try{r=await N.rest('seguidos?select=perfiles!'+(mios?'seguidos_quien_fkey':'seguidos_a_fkey')+'(id,nombre,foto,seguidores)&'+(mios?'a':'quien')+'=eq.'+p.id+'&order=creado.desc&limit=200')}catch(e){return falla(e)}
  abrir(el('h2',{},(mios?'👥 Seguidores · ':'👥 Siguiendo · ')+p.nombre),r.length?r.map(x=>el('div',{class:'item persona'},el('button',{onclick:()=>verPerfil(x.perfiles)},cara(x.perfiles),' ',x.perfiles.nombre),el('span',{class:'sp'}),bSeguir(x.perfiles))):el('p',{class:'gris'},'Nadie todavía'))}
/* qué tengo marcado de lo que está en pantalla */
async function marcados(r){if(!yo||!r.length)return;const ids='publicacion=in.('+r.map(p=>p.id).join(',')+')&select=publicacion';
  try{const[g,f]=await Promise.all([N.rest('gustos?'+ids),N.rest('favoritos?'+ids)]);g.forEach(x=>misG.add(x.publicacion));f.forEach(x=>misF.add(x.publicacion));r.forEach(pintarBotones)}catch(_){}}

/* ---------- lista ---------- */
/* las imágenes se piden al acercarse a la pantalla: gasta menos internet del servidor */
const cerca=new IntersectionObserver(L=>L.forEach(x=>{if(x.isIntersecting){cerca.unobserve(x.target);x.target.style.backgroundImage=x.target.img;if(x.target.alVer)x.target.alVer()}}),{rootMargin:'300px'});
const ponCorona=w=>{if(corona&&w.dataset.id===corona&&!w.querySelector('.rey')){const c=dib('rey');c.classList.add('rey');w.append(c)}};
/* alturas distintas para el tablero (las imágenes de arte usan su forma real) */
const FORMAS=[1,1.28,.84,1.12,.94,1.4],azar=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return h};
async function compartir(p){const u=location.origin+location.pathname+'#p='+p.id;try{await navigator.clipboard.writeText(u);aviso('Enlace copiado')}catch(_){prompt('Enlace',u)}}
function carta(p,rango){const f=foto(N.vista(p.preview),p.cuadros);f.img=f.style.backgroundImage;f.style.backgroundImage='';let t=null;
  const entera=p.tipo==='arte'&&!(p.cuadros>1),r=entera?1:FORMAS[azar(p.id)%FORMAS.length],nombre=(p.perfiles&&p.perfiles.nombre)||'Creador';
  const m=el('div',{class:'marco t-'+p.tipo+(r<1?' ancha':'')+(entera?' entera':''),tabIndex:0,onclick:()=>ver(p),onkeydown:e=>{if(e.key==='Enter'&&e.target===m)ver(p)}},f);m.style.aspectRatio=String(1/r);
  if(entera)f.alVer=()=>{const i=new Image();i.onload=()=>{m.style.aspectRatio=String(1/Math.max(.6,Math.min(1.7,i.naturalHeight/i.naturalWidth)))};i.src=N.vista(p.preview)};
  cerca.observe(f);
  const a=(p.licencia==='libre'||(yo&&p.autor===yo.id))&&(p.archivos||[])[0];
  m.append(el('div',{class:'sobre',onclick:e=>{if(e.target.closest('button'))e.stopPropagation()}},bFavor(p),
    el('div',{class:'abajo'},el('button',{class:'mini',onclick:()=>compartir(p)},'🔗 Enlace'),a?el('button',{class:'mini verde',onclick:e=>descargar(p,a,e.currentTarget)},'⬇ '+a.ext.toUpperCase()):null)));
  if(p.oculta||p.licencia!=='libre')m.append(el('span',{class:'chip'},p.oculta?'🚫 Oculta':'🔒 Licencia'));
  if(f.paso){m.onmouseenter=()=>{clearInterval(t);t=setInterval(()=>f.isConnected?f.paso():clearInterval(t),110)};m.onmouseleave=()=>{clearInterval(t);f.poner(0)}}
  const pie=el('div',{class:'pie'},el('div',{class:'txt'},el('strong',{title:p.nombre},p.nombre),el('button',{class:'quien',onclick:()=>p.perfiles&&verPerfil(p.perfiles)},cara(p.perfiles),el('span',{},nombre))),bGusto(p));
  const w=el('div',{class:'cw'},m,pie,rango?el('span',{class:'puesto'},'#'+rango):null);w.dataset.id=p.id;ponCorona(w);return w}

/* ---------- tablero: cada tarjeta va a la columna más corta, así se leen en orden ---------- */
let cols=[],puestas=[];
const cuantasCols=()=>Math.max(2,Math.min(8,Math.floor((($('rejilla').clientWidth||innerWidth-28)+16)/(228+16))));
function armarCols(){const r=$('rejilla');r.textContent='';cols=[];for(let i=cuantasCols();i>0;i--){const d=el('div',{class:'col'});cols.push(d);r.append(d)}}
function alTablero(w){let c=cols[0];for(const x of cols)if(x.offsetHeight<c.offsetHeight)c=x;c.append(w)}
function huecos(){for(let i=0;i<cols.length*3;i++){const h=el('div',{class:'hueco'});h.style.aspectRatio=String(1/FORMAS[(i*5)%FORMAS.length]);cols[i%cols.length].append(h)}}
let tr=null;addEventListener('resize',()=>{clearTimeout(tr);tr=setTimeout(()=>{if(cols.length&&cols[0].isConnected&&cuantasCols()!==cols.length){armarCols();puestas.forEach(alTablero)}},150)});
const VACIO={'':'Todavía no hay publicaciones',top:'Sin likes todavía',fav:'Sin favoritos',sig:'Sin publicaciones de quienes sigues'};
async function pagina(q){const t=tipo?'tipo=eq.'+tipo:'',b=q?'nombre=ilike.'+encodeURIComponent('*'+q+'*'):'',fin='&limit='+PAGINA+'&offset='+desde,y=(...x)=>x.filter(Boolean).map(v=>'&'+v).join('');
  if(modo==='fav'){const r=await N.rest('favoritos?select=publicaciones!inner('+CAMPOS+')&quien=eq.'+yo.id+y(t&&'publicaciones.'+t,b&&'publicaciones.'+b)+'&order=creado.desc'+fin);return{n:r.length,r:r.map(x=>x.publicaciones)}}
  if(modo==='top'&&periodo){const o=await N.rpc('podio',{dias:periodo,clase:tipo,cuantos:100});if(!o.length)return{n:0,r:[]};
    const r=await N.rest('publicaciones?select='+CAMPOS+'&id=in.('+o.map(x=>x.id).join(',')+')'+y(b)),m=new Map(r.map(p=>[p.id,p]));
    return{n:0,r:o.map((x,i)=>{const p=m.get(x.id);if(p){p.rango=i+1;p.votos=x.n}return p}).filter(Boolean)}}
  let s='publicaciones?select='+(modo==='sig'?CAMPOS.replace('fkey(','fkey!inner(').replace(/\)$/,',s:seguidos!seguidos_a_fkey!inner(quien))')+'&perfiles.s.quien=eq.'+yo.id:CAMPOS)+y(t,b);
  s+=modo==='top'?'&gustos=gt.0&order=gustos.desc,creado.desc':'&order=creado.desc';
  if(autor)s+='&autor=eq.'+autor.id;if(!autor||!yo||autor.id!==yo.id)s+='&oculta=is.false';
  const r=await N.rest(s+fin);if(modo==='top')r.forEach((p,i)=>{p.rango=desde+i+1;p.votos=p.gustos});return{n:r.length,r}}
let cargando=false;
async function cargar(seguir){const mio=++pedido,rej=$('rejilla'),pod=$('podio');cargando=true;if(!seguir){desde=0;lista=[];puestas=[];$('mas').hidden=true;if(modo!=='top')GRPodio.quitar(pod);armarCols();huecos()}
  const q=$('q').value.replace(/[*(),%\\]/g,' ').trim();
  try{const{n,r}=await pagina(q);if(mio!==pedido)return;const primera=!lista.length;lista.push(...r);desde+=n;let resto=r;
    if(modo==='top'){if(q)GRPodio.quitar(pod);else if(primera){resto=r.slice(3);GRPodio.pintar(pod,r.slice(0,3).map(p=>{const f=foto(N.vista(p.preview),p.cuadros);if(f.paso){const g=setInterval(()=>f.isConnected?f.paso():clearInterval(g),130)}
      return{foto:f,nombre:p.nombre,autor:p.perfiles.nombre,n:corto(p.votos),abrir:()=>ver(p)}}),periodo,d=>{periodo=d;cargar()})}}
    rej.querySelectorAll('.hueco').forEach(h=>h.remove());resto.forEach(p=>{const w=carta(p,p.rango);puestas.push(w);alTablero(w)});marcados(r);
    $('mas').hidden=n<PAGINA;if(!lista.length&&!(modo==='top'&&!q)){rej.textContent='';cols=[];rej.append(el('div',{class:'vacio'},q?'Sin resultados':VACIO[modo]))}cargando=false}
  catch(e){if(mio===pedido){cargando=false;if(modo==='top')GRPodio.quitar(pod);$('mas').hidden=true;cols=[];rej.textContent='';rej.append(el('div',{class:'vacio'},el('div',{class:'caido'},navigator.onLine?'📡':'🔌'),navigator.onLine?'No se pudo cargar':'Sin internet',el('br'),el('button',{class:'si reint',onclick:()=>cargar()},'🔄 Reintentar')));falla(e)}}}
function ponModo(m){if((m==='fav'||m==='sig')&&necesita())return;modo=modo===m?'':m;if(autor){autor=null;$('perfil').hidden=true}pintarModo();cargar()}
const pintarModo=()=>document.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('si',b.dataset.m===modo));
addEventListener('online',()=>{if($('rejilla').querySelector('.reint'))cargar()});
function verPerfil(p){autor=p;modo='';pintarModo();cerrar();const h=$('perfil');h.textContent='';h.hidden=!p;
  if(p){const mio=yo&&p.id===yo.id;h.append(el('button',{onclick:()=>verPerfil(null)},'← Todos'),cara(p),el('b',{},p.nombre));
    const n=el('button',{onclick:()=>gente(p,'seguidores')}),pon=()=>{n.textContent='👥 '+(p.seguidores||0)+(p.seguidores===1?' seguidor':' seguidores')};pon();h.append(n,el('button',{onclick:()=>gente(p,'siguiendo')},'🔗 Sigue a'));const s=bSeguir(p,pon);if(s)h.append(s);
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
/* probar una fuente antes de bajarla */
let nf=0;function prueba(p,mia){const a=p.tipo==='fuente'&&(p.licencia==='libre'||mia)&&(p.archivos||[]).find(x=>x.ext==='ttf');if(!a)return null;
  const d=el('div',{class:'prueba',hidden:true}),i=el('input',{maxLength:60,placeholder:'✍ Pruébala'});let lista=null;
  i.oninput=async()=>{if(!yo)return necesita();d.hidden=!i.value;d.textContent=i.value;if(lista)return;const n='grx'+(++nf);lista=n;
    try{const f=new FontFace(n,await (await N.bajar(a.ruta)).arrayBuffer());await f.load();document.fonts.add(f);d.style.fontFamily=n}catch(e){lista=null;falla(e)}};
  return el('div',{},i,d)}
function ver(p,extra){const f=foto(N.vista(p.preview),p.cuadros),mio=yo&&p.autor===yo.id,admin=perfil&&perfil.rol==='admin';
  const botones=el('div',{class:'fila acciones'},bGusto(p),bFavor(p),el('button',{onclick:()=>compartir(p)},'🔗 Compartir'),el('span',{class:'sp'}));
  if(!mio)botones.append(el('button',{onclick:()=>reportar(p)},'🚩 Reportar'));
  if(mio||admin&&!extra)botones.append(el('button',{class:'rojo',onclick:async()=>{if(!confirm('¿Borrar «'+p.nombre+'»?'))return;
    try{await borrarTodo(p);if(admin&&!mio)await N.rpc('moderar',{pub:p.id,accion:'borrar'});else await N.rest('publicaciones?id=eq.'+p.id,{method:'DELETE'});cerrar();cargar();aviso('Borrado')}catch(e){falla(e)}}},'🗑 Borrar'));
  const bajar=el('div',{class:'fila'});
  if(p.licencia==='libre'||mio||admin)(p.archivos||[]).forEach(a=>bajar.append(el('button',{class:'verde grande',onclick:e=>descargar(p,a,e.currentTarget)},'⬇ Bajar '+a.ext.toUpperCase())));
  else bajar.append(el('span',{class:'gris'},'🔒 Con licencia: no se puede descargar'));
  const sg=el('span',{class:'gris'}),pon=()=>{const n=p.perfiles.seguidores||0;sg.textContent=corto(n)+(n===1?' seguidor':' seguidores')};pon();
  const izq=el('div',{class:'lado-foto t-'+p.tipo},f,f.paso?el('span',{class:'gira'},'↔ Arrastra para girar'):null);
  const der=el('div',{class:'lado-info'},botones,el('h2',{},p.nombre),
    el('div',{class:'fila autor'},cara(p.perfiles),el('div',{},el('button',{class:'nombre',onclick:()=>verPerfil(p.perfiles)},p.perfiles.nombre),sg),el('span',{class:'sp'}),bSeguir(p.perfiles,pon)),
    p.descripcion?el('p',{},p.descripcion):null,
    el('div',{class:'fila etiquetas'},el('span',{},TIPOS[p.tipo]),el('span',{},'🗓 '+new Date(p.creado).toLocaleDateString('es')),el('span',{},p.licencia==='libre'?'✅ Libre':'🔒 Licencia')),
    bajar,prueba(p,mio||admin),extra||null);
  const parec=el('div',{class:'parecidos'});
  abrir(el('div',{class:'detalle'},izq,der),parec);$('caja').className='pin';parecidas(p,parec);
  marcados([p]);
  if(f.paso){let x=null,i0=0,quieto=0;giros.push(setInterval(()=>{if(x===null&&Date.now()>quieto)f.paso()},140));
    f.onpointerdown=e=>{x=e.clientX;i0=f.i();f.setPointerCapture(e.pointerId)};f.onpointermove=e=>{if(x!==null)f.poner(i0+Math.round((e.clientX-x)/18))};f.onpointerup=f.onpointercancel=()=>{x=null;quieto=Date.now()+2500}}}
async function parecidas(p,caja){try{const r=await N.rest('publicaciones?select='+CAMPOS+'&tipo=eq.'+p.tipo+'&id=neq.'+p.id+'&oculta=is.false&order=gustos.desc,creado.desc&limit=12');
    if(!caja.isConnected||!r.length)return;const c=el('div',{class:'cols'});r.forEach(x=>c.append(carta(x)));caja.append(el('h3',{},'Más como esto'),c);marcados(r)}catch(_){}}
function reportar(p){if(necesita()||baneado())return;const i=el('textarea',{maxLength:300,placeholder:'¿Qué pasa con esta publicación?'});
  abrir(el('h2',{},'🚩 Reportar «'+p.nombre+'»'),i,el('button',{class:'rojo',onclick:async e=>{const m=i.value.trim();if(!m)return i.focus();e.currentTarget.disabled=true;
    try{await N.rest('reportes',{method:'POST',json:{publicacion:p.id,motivo:m}});cerrar();aviso('Reporte enviado')}catch(x){cerrar();aviso(x.status===409?'Ya la reportaste':x.message)}}},'Enviar reporte'))}
async function abrirPorId(id){try{const r=await N.rest('publicaciones?select='+CAMPOS+'&id=eq.'+encodeURIComponent(id));if(r.length)ver(r[0]);else aviso('Esa publicación ya no está')}catch(e){falla(e)}}

/* ---------- publicar ---------- */
async function menuPublicar(){if(necesita()||baneado())return;const c=await GRPub.leer();if(c)return formulario(c);
  const f=el('input',{type:'file',accept:'image/png',hidden:true});
  f.onchange=async()=>{const x=f.files[0];if(!x)return;try{const vista=await miniatura(x);formulario({tipo:'arte',nombre:x.name.replace(/\.[^.]+$/,''),vista,cuadros:1,archivos:[{ext:'png',blob:x}]})}catch(_){aviso('No pude leer esa imagen')}};
  const a=(t,id,cual)=>el('button',{onclick:()=>GRPub.busca(id,cual)},t);
  abrir(el('h2',{},'➕ Publicar'),el('div',{class:'cuales'},a('🧊 Modelo 3D','modelador'),a('🏃 Animación 3D','modelador','anim'),a('✏️ Animación 2D','animador'),a('👾 Sprite','sprites'),a('🔤 Fuente','fuentes'),a('✨ Partículas','particulas'),a('🖥 Interfaz','interfaces'),el('button',{onclick:()=>f.click()},'🎨 Imagen de tu compu')),f)}
async function miniatura(blob){const i=await createImageBitmap(blob),k=Math.min(1,512/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));
  c.getContext('2d').drawImage(i,0,0,c.width,c.height);return new Promise(ok=>c.toBlob(ok,'image/png'))}
async function formulario(c){c.vista=await liviana(c);const url=URL.createObjectURL(c.vista),n=el('input',{maxLength:60,value:(c.nombre||'').slice(0,60),placeholder:'Nombre'}),d=el('textarea',{maxLength:300,placeholder:'Descripción'});
  const l=el('select',{},el('option',{value:'libre'},'✅ Libre: cualquiera lo descarga'),el('option',{value:'licencia'},'🔒 Con licencia: solo se ve'));
  const mb=c.archivos.map(a=>a.ext.toUpperCase()+' '+Math.max(1,Math.round(a.blob.size/1024))+' KB').join(' · ');
  const grande=c.archivos.some(a=>a.blob.size>5242880)||c.vista.size>2097152;
  const b=el('button',{class:'verde',disabled:grande,onclick:()=>subir(c,n.value.trim(),d.value.trim(),l.value,b)},'🌍 Publicar');
  abrir(el('h2',{},TIPOS[c.tipo]),foto(url,c.cuadros),n,d,l,el('span',{class:'gris'},mb),grande?el('p',{},'⚠ Pesa más de 5 MB'):null,b,el('button',{onclick:async()=>{await GRPub.borrar();cerrar()}},'Descartar'))}
/* la vista previa se guarda liviana (WebP): es lo que más se descarga */
async function liviana(c){if(c.vista.size<60000)return c.vista;try{const i=await createImageBitmap(c.vista),q=c.cuadros||1,k=Math.min(1,(q>1?320:512)/Math.max(i.width/q,i.height)),t=document.createElement('canvas');
  t.width=q*Math.max(1,Math.round(i.width/q*k));t.height=Math.max(1,Math.round(i.height*k));t.getContext('2d').drawImage(i,0,0,t.width,t.height);
  const b=await new Promise(ok=>t.toBlob(ok,'image/webp',.82));return b&&b.type==='image/webp'&&b.size<c.vista.size?b:c.vista}catch(_){return c.vista}}
async function subir(c,nombre,desc,licencia,b){if(!nombre)return aviso('Ponle un nombre');b.disabled=true;b.textContent='Subiendo…';
  const mini=c.vista,raiz=yo.id+'/'+crypto.randomUUID(),vista=raiz+(mini.type==='image/webp'?'.webp':'.png'),archivos=c.archivos.map(a=>({ext:a.ext,ruta:raiz+'.'+a.ext}));
  try{await N.subir('vistas',vista,mini,mini.type);
    for(let i=0;i<archivos.length;i++)await N.subir('archivos',archivos[i].ruta,c.archivos[i].blob);
    await N.rest('publicaciones',{method:'POST',json:{tipo:c.tipo,nombre,descripcion:desc,licencia,preview:vista,cuadros:c.cuadros||1,archivos}});
    await GRPub.borrar();cerrar();aviso('Publicado');autor=null;modo='';pintarModo();$('perfil').hidden=true;cargar()}
  catch(e){try{await N.quitar('archivos',archivos.map(a=>a.ruta));await N.quitar('vistas',[vista])}catch(_){}
    b.disabled=false;b.textContent='🌍 Publicar';aviso(/row-level/.test(e.message)?'No se permite: revisa el nombre y la descripción (máximo 20 al día)':e.message)}}

/* ---------- campanita ---------- */
let notis=[],reloj=null;
function puntito(){const n=notis.filter(x=>!x.leida).length,i=$('camp').querySelector('i');i.hidden=!n;i.textContent=n>99?'99+':n}
async function mirar(){if(!yo||document.hidden)return;try{notis=await N.rest('notificaciones?para=eq.'+yo.id+'&order=creado.desc&limit=30');puntito()}catch(_){}}
async function campana(){await mirar();const caja=notis.length?notis.map(x=>el('button',{class:'item'+(x.leida?'':' nueva'),onclick:()=>{if(x.tipo==='reporte')reportes();else if(x.tipo==='seguidor')gente(perfil,'seguidores');else if(x.publicacion)abrirPorId(x.publicacion)}},el('span',{},x.texto),el('span',{class:'gris'},new Date(x.creado).toLocaleString('es')))):el('p',{class:'gris'},'Sin notificaciones');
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
  if(yo)try{(await N.rest('seguidos?select=a&quien=eq.'+yo.id+'&limit=1000')).forEach(x=>misS.add(x.a))}catch(_){}
  N.rpc('podio',{dias:7,clase:'',cuantos:1}).then(r=>{if(r&&r.length){corona=r[0].id;document.querySelectorAll('.cw').forEach(ponCorona)}}).catch(()=>{});
  cargar();
  if(yo&&/^Creador\d{4}$/.test(perfil.nombre)){let visto=null;try{visto=localStorage.getItem('grc-apodo')}catch(_){}if(!visto){try{localStorage.setItem('grc-apodo','1')}catch(_){}cambiarNombre();return}}
  if(enlace)abrirPorId(enlace);else if(yo&&!perfil.baneado){const c=await GRPub.leer();if(c)formulario(c)}
  else if(!yo&&await GRPub.leer())necesita()}
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tipo=b.dataset.t;document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('si',x===b));cargar()});
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>ponModo(b.dataset.m));
let tq=null;$('q').oninput=()=>{clearTimeout(tq);tq=setTimeout(cargar,350)};
$('mas').onclick=()=>cargar(true);
/* al llegar abajo se cargan más solas */
new IntersectionObserver(L=>{if(L.some(x=>x.isIntersecting)&&!cargando&&!$('mas').hidden)cargar(true)},{root:document.querySelector('main'),rootMargin:'500px'}).observe($('mas'));$('bPub').onclick=menuPublicar;
inicio();
})();
