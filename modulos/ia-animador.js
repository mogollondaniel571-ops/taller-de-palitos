/* Game Resources Creator: órdenes de la IA en el Animador (muñeco de palitos armado, acciones, poses, dibujo, cuadros, efectos). */
(function(){
'use strict';
const A=()=>window.GRApp,D=Math.PI/180;
const num=(v,d,a,b)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d};
const hex=(h,d)=>/^#[0-9a-f]{6}$/i.test(h||'')?h:d;
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const cuadro=v=>{const n=A().frames.length,i=v===undefined?A().fi:Math.round(+v)-1;if(!(i>=0&&i<n))throw new Error('No existe ese cuadro: hay '+n);return i};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

/* ---------- el muñeco: medidas para un lienzo de 360 de alto, de lado y mirando a la derecha ---------- */
const NOMBRES=['Brazo izq','Antebrazo izq','Pierna izq','Pantorrilla izq','Torso','Cabeza','Pierna der','Pantorrilla der','Brazo der','Antebrazo der'];
const KEY=n=>'pal-'+n.toLowerCase().replace(/ /g,'-');
const L={torso:70,hombro:8,brazo:40,ante:38,muslo:46,pierna:46,cabeza:25,cuello:28};
const REPOSO={torso:0,cabeza:0,brazo_der:20,codo_der:10,brazo_izq:-20,codo_izq:-10,pierna_der:12,rodilla_der:0,pierna_izq:-12,rodilla_izq:0,salto:0,avance:0};
const ANG=Object.keys(REPOSO);
const dir=a=>[Math.sin(a*D),Math.cos(a*D)],mas=(p,v,k)=>[p[0]+v[0]*k,p[1]+v[1]*k];
function puntos(P,W,H){const s=H/360,h=[W/2,H*.86-90*s],up=a=>[Math.sin(a*D),-Math.cos(a*D)],n=mas(h,up(P.torso),L.torso*s),hombro=mas(n,up(P.torso),-L.hombro*s),o={s,cadera:h,cuello:n,hombro,
  cabeza:mas(n,up(P.torso+P.cabeza),L.cuello*s),ang:{'Torso':P.torso,'Cabeza':P.torso+P.cabeza},pies:[]};
  for(const l of['der','izq']){const ua=P['brazo_'+l],fa=ua+P['codo_'+l],th=P['pierna_'+l],sh=th-P['rodilla_'+l],codo=mas(hombro,dir(ua),L.brazo*s),rodilla=mas(h,dir(th),L.muslo*s),pie=mas(rodilla,dir(sh),L.pierna*s);
    o['codo_'+l]=codo;o['mano_'+l]=mas(codo,dir(fa),L.ante*s);o['rodilla_'+l]=rodilla;o['pie_'+l]=pie;o.pies.push(pie[1]);
    Object.assign(o.ang,{['Brazo '+l]:ua,['Antebrazo '+l]:fa,['Pierna '+l]:th,['Pantorrilla '+l]:sh})}
  return o}
const PIVOTE={'Torso':'cadera','Cabeza':'cuello','Brazo der':'hombro','Brazo izq':'hombro','Antebrazo der':'codo_der','Antebrazo izq':'codo_izq','Pierna der':'cadera','Pierna izq':'cadera','Pantorrilla der':'rodilla_der','Pantorrilla izq':'rodilla_izq'};
const FIN={'Brazo der':'codo_der','Brazo izq':'codo_izq','Antebrazo der':'mano_der','Antebrazo izq':'mano_izq','Pierna der':'rodilla_der','Pierna izq':'rodilla_izq','Pantorrilla der':'pie_der','Pantorrilla izq':'pie_izq','Torso':'cuello'};
const claro=h=>'#'+[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16);return Math.round(v+(255-v)*.38).toString(16).padStart(2,'0')}).join('');
function dibujos(W,H,color,grosor,fondo){const R=puntos(REPOSO,W,H),s=R.s,out={};
  for(const n of NOMBRES){const c=cv(W,H),x=c.getContext('2d');x.strokeStyle=/izq$/.test(n)?claro(color):color;x.lineWidth=grosor*s;x.lineCap='round';
    if(n==='Cabeza'){x.fillStyle='#ffffff';x.beginPath();x.arc(...R.cabeza,L.cabeza*s,0,7);x.fill();x.stroke();x.fillStyle=color;x.beginPath();x.ellipse(R.cabeza[0]+12*s,R.cabeza[1]-4*s,3.5*s,6*s,0,0,7);x.fill()}
    else{x.beginPath();x.moveTo(...R[PIVOTE[n]]);x.lineTo(...R[FIN[n]]);x.stroke()}
    out[n]=c.toDataURL('image/png')}
  const f=cv(W,H),x=f.getContext('2d');if(fondo){x.fillStyle=fondo;x.fillRect(0,0,W,H)}x.strokeStyle='#b9b2a8';x.lineWidth=3*s;x.lineCap='round';x.beginPath();x.moveTo(W*.08,H*.86+5*s);x.lineTo(W*.92,H*.86+5*s);x.stroke();
  out.Fondo=f.toDataURL('image/png');return out}
/* pose -> lo que se mueve cada capa y el grupo en ese cuadro */
function aplicar(P,W,H){const R=puntos(REPOSO,W,H),M=puntos(P,W,H),t={};
  for(const n of NOMBRES){const a=PIVOTE[n],d=M.ang[n]-R.ang[n],brazo=n!=='Torso'&&n!=='Cabeza';t[n]={x:+(M[a][0]-R[a][0]).toFixed(2),y:+(M[a][1]-R[a][1]).toFixed(2),r:+((brazo?-d:d)*D).toFixed(4)}}
  return{t,gt:{x:+(P.avance*M.s).toFixed(2),y:+(H*.86-Math.max(...M.pies)-P.salto*M.s).toFixed(2),r:0}}}

/* ---------- acciones ---------- */
const P=o=>Object.assign({},REPOSO,o),sin=u=>Math.sin(u*Math.PI*2),cos=u=>Math.cos(u*Math.PI*2),suave=u=>u*u*(3-2*u);
function entre(claves,u){let a=claves[0],b=claves[claves.length-1];for(let i=0;i<claves.length-1;i++)if(u>=claves[i][0]&&u<=claves[i+1][0]){a=claves[i];b=claves[i+1];break}
  const k=b[0]===a[0]?0:suave(Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0])))),o={};for(const n of ANG)o[n]=a[1][n]+(b[1][n]-a[1][n])*k;return o}
const GUARDIA=P({torso:5,brazo_der:35,codo_der:110,brazo_izq:55,codo_izq:100,pierna_der:22,rodilla_der:18,pierna_izq:-22,rodilla_izq:12});
const ACC={
 quieto:{s:2,bucle:true,f:u=>P({torso:1.5*sin(u),cabeza:-1.5*sin(u),brazo_der:18+3*sin(u),brazo_izq:-18-3*sin(u)})},
 caminar:{s:1,bucle:true,f:u=>P({torso:4,brazo_der:-24*sin(u),codo_der:18,brazo_izq:24*sin(u),codo_izq:18,pierna_der:26*sin(u),rodilla_der:6+42*Math.max(0,cos(u)),pierna_izq:-26*sin(u),rodilla_izq:6+42*Math.max(0,-cos(u))})},
 correr:{s:.67,bucle:true,f:u=>P({torso:15,cabeza:-6,brazo_der:-55*sin(u),codo_der:80,brazo_izq:55*sin(u),codo_izq:80,pierna_der:46*sin(u),rodilla_der:18+85*Math.max(0,cos(u)),pierna_izq:-46*sin(u),rodilla_izq:18+85*Math.max(0,-cos(u)),salto:9*Math.abs(cos(u))})},
 saludar:{s:1.5,bucle:true,f:u=>P({cabeza:-7,brazo_der:112,codo_der:50+32*sin(u*2),brazo_izq:-16})},
 bailar:{s:2,bucle:true,f:u=>P({torso:9*sin(u),cabeza:-12*sin(u),brazo_der:105+55*sin(u),codo_der:40+40*cos(u*2),brazo_izq:-105+55*sin(u),codo_izq:-40+40*cos(u*2),pierna_der:18+9*sin(u),rodilla_der:24*Math.max(0,sin(u*2)),pierna_izq:-18+9*sin(u),rodilla_izq:24*Math.max(0,-sin(u*2)),salto:7*Math.abs(sin(u*2)),avance:16*sin(u)})},
 celebrar:{s:1.2,bucle:true,f:u=>P({cabeza:-8,brazo_der:128+12*sin(u*2),codo_der:16,brazo_izq:-128-12*sin(u*2),codo_izq:-16,pierna_der:14+14*(1-Math.abs(sin(u))),rodilla_der:34*(1-Math.abs(sin(u))),pierna_izq:-14-6*(1-Math.abs(sin(u))),rodilla_izq:34*(1-Math.abs(sin(u))),salto:34*Math.abs(sin(u))})},
 saltar:{s:1.4,f:u=>entre([[0,P({})],[.18,P({torso:24,brazo_der:-45,brazo_izq:-55,pierna_der:48,rodilla_der:85,pierna_izq:38,rodilla_izq:85})],[.32,P({torso:4,brazo_der:150,brazo_izq:130,pierna_der:6,pierna_izq:-6,salto:22})],
   [.52,P({brazo_der:165,brazo_izq:150,pierna_der:42,rodilla_der:70,pierna_izq:16,rodilla_izq:62,salto:85})],[.72,P({brazo_der:105,brazo_izq:-105,pierna_der:16,rodilla_der:12,salto:25})],[.84,P({torso:18,brazo_der:40,brazo_izq:-40,pierna_der:40,rodilla_der:70,pierna_izq:26,rodilla_izq:68})],[1,P({})]],u)},
 golpe:{s:1,f:u=>entre([[0,GUARDIA],[.3,P(Object.assign({},GUARDIA,{torso:-8,brazo_der:-55,codo_der:125}))],[.46,P(Object.assign({},GUARDIA,{torso:18,brazo_der:92,codo_der:0,brazo_izq:-20,codo_izq:95,pierna_der:34,rodilla_der:30,avance:18}))],[.64,P(Object.assign({},GUARDIA,{torso:17,brazo_der:88,codo_der:4,brazo_izq:-18,pierna_der:34,rodilla_der:30,avance:18}))],[1,GUARDIA]],u)},
 patada:{s:1.1,f:u=>entre([[0,GUARDIA],[.3,P(Object.assign({},GUARDIA,{torso:-6,pierna_der:62,rodilla_der:112,pierna_izq:-6,rodilla_izq:6}))],[.46,P(Object.assign({},GUARDIA,{torso:-22,brazo_der:-30,codo_der:40,pierna_der:104,rodilla_der:0,pierna_izq:-8,rodilla_izq:4,avance:8}))],[.64,P(Object.assign({},GUARDIA,{torso:-20,brazo_der:-28,codo_der:40,pierna_der:100,rodilla_der:4,pierna_izq:-8,rodilla_izq:4,avance:8}))],[1,GUARDIA]],u)}
};

/* ---------- proyecto ---------- */
/* capas del muñeco tal como las tiene el proyecto abierto (conserva lo que la persona haya retocado) */
function base(){const d=A().datos(),f=d.frames[0],ok=NOMBRES.every(n=>f.layers.some(l=>l.name===n&&d.rig.parts[l.key]));
  if(!ok||!d.rig.groups.length)throw new Error('Este proyecto no es un muñeco de palitos de la IA: créalo primero con «anim_palito»');return d}
async function montar(d,poses,fps){const src=d.frames[0],g=d.rig.groups[0];d.frames=poses.map(q=>{const m=aplicar(q,d.w,d.h);return{active:src.active,gt:{[g.id]:m.gt},hold:1,layers:src.layers.map(l=>Object.assign({},l,{t:m.t[l.name]||l.t}))}});
  d.fps=fps;d.fi=0;await A().poner(d)}
function cuadrosDe(acc,a,fps){const q=ACC[acc];if(!q)throw new Error('No conozco esa acción. Hay: '+Object.keys(ACC).join(', '));
  const seg=num(a.segundos,q.s,.25,6),n=Math.max(2,Math.min(36,Math.round(seg*fps))),veces=q.bucle?1:Math.max(1,Math.min(4,Math.round(+a.repeticiones||1))),out=[];
  for(let v=0;v<veces;v++)for(let i=0;i<n;i++)out.push(q.f(q.bucle?i/n:i/(n-1)));return out.slice(0,48)}
const estado=()=>{const a=A(),d=a.frames[a.fi];return{herramienta:'Animador',lienzo:a.W+'x'+a.H,cuadros:a.frames.length,cuadro_actual:a.fi+1,fps:a.datos().fps,capas:d.layers.map(l=>l.name),
  muñeco_de_palitos:NOMBRES.every(n=>d.layers.some(l=>l.name===n)),grupos:a.rig.groups.map(g=>g.name)}};
const listo=extra=>{A().listo();return{data:Object.assign(estado(),extra)}};
const foto=(i,w)=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>no(new Error('No pude dibujar ese cuadro'));m.src=A().foto(i,w)});

/* ---------- dibujar ---------- */
function forma(x,f){const pts=(f.puntos||[]).filter(p=>Array.isArray(p)&&p.every(Number.isFinite)),t=f.tipo;x.strokeStyle=hex(f.color,'#1d1b1a');x.fillStyle=hex(f.relleno,hex(f.color,'#1d1b1a'));x.lineWidth=num(f.grosor,8,.5,300);x.lineCap=x.lineJoin='round';
  if(t==='linea'||t==='curva'||t==='poligono'){if(pts.length<2)throw new Error('«'+t+'» necesita al menos 2 puntos');x.beginPath();x.moveTo(...pts[0]);
    if(t==='curva'&&pts.length>2){for(let i=1;i<pts.length-1;i++)x.quadraticCurveTo(pts[i][0],pts[i][1],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);x.lineTo(...pts[pts.length-1])}else for(let i=1;i<pts.length;i++)x.lineTo(...pts[i]);
    if(t==='poligono'){x.closePath();if(f.relleno)x.fill()}x.stroke()}
  else if(t==='circulo'||t==='elipse'){const rx=num(t==='elipse'?f.ancho/2:f.radio,40,.5,4000),ry=num(t==='elipse'?f.alto/2:f.radio,rx,.5,4000);x.beginPath();x.ellipse(+f.x||0,+f.y||0,rx,ry,0,0,7);if(f.relleno)x.fill();x.stroke()}
  else if(t==='rect'){x.beginPath();x.rect(+f.x||0,+f.y||0,num(f.ancho,80,1,4096),num(f.alto,80,1,4096));if(f.relleno)x.fill();x.stroke()}
  else if(t==='texto'){x.font='800 '+num(f.tamano,48,6,600)+'px Inter,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=hex(f.color,'#1d1b1a');x.fillText(String(f.texto||'').slice(0,80),+f.x||0,+f.y||0)}
  else throw new Error('Forma desconocida: '+t+'. Hay: linea, curva, poligono, circulo, elipse, rect, texto')}

const run={
 estado:async()=>({data:estado()}),
 anim_palito:async a=>{await window.GRGuardar();const W=640,H=360,color=hex(a.color,'#1d1b1a'),D0=dibujos(W,H,color,num(a.grosor,10,3,24),hex(a.fondo,null)),
     names=['Fondo',...NOMBRES],R=puntos(REPOSO,W,H),parts={};for(const n of NOMBRES){const p=R[PIVOTE[n]];parts[KEY(n)]={px:+p[0].toFixed(2),py:+p[1].toFixed(2)}}
   const rec={id:rid(),name:String(a.nombre||'Muñeco de palitos').slice(0,60),w:W,h:H,mode:'anim',fps:12,fi:0,audio:[],rig:{parts,groups:[{id:rid(),name:'Personaje',keys:NOMBRES.map(KEY),px:+R.cadera[0].toFixed(2),py:+R.cadera[1].toFixed(2)}]},
     frames:[{active:names.indexOf('Brazo der'),gt:{},hold:1,layers:names.map(n=>({key:n==='Fondo'?'pal-fondo':KEY(n),name:n,visible:true,png:D0[n]}))}]};
   const fps=Math.round(num(a.fps,12,4,24));await montar(rec,a.accion?cuadrosDe(a.accion,a,fps):[REPOSO],fps);return{data:estado()}},
 anim_accion:async a=>{const d=base(),fps=Math.round(num(a.fps,d.fps||12,4,24)),poses=cuadrosDe(a.accion,a,fps);await montar(d,poses,fps);return{data:Object.assign(estado(),{accion:a.accion})}},
 anim_poses:async a=>{const d=base(),fps=Math.round(num(a.fps,d.fps||12,4,24)),K=(a.claves||[]).slice(0,60).map(k=>[num(k.segundo,0,0,12),k]).sort((x,y)=>x[0]-y[0]);if(!K.length)throw new Error('Faltan las claves');
   let prev=REPOSO;const C=K.map(([t,k])=>{const o={};for(const n of ANG)o[n]=num(k[n],prev[n],-720,720);prev=o;return[t,o]});const dur=C[C.length-1][0],n=Math.max(1,Math.min(48,Math.round(dur*fps)+1)),poses=[];
   for(let i=0;i<n;i++)poses.push(entre(C,n===1?0:i/(n-1)*dur));await montar(d,poses,fps);return{data:estado()}},
 anim_posar:async a=>{const app=A(),K=(a.claves||[]).slice(0,60).filter(Boolean).map(k=>Object.assign({},k,{i:Math.max(0,Math.min(239,Math.round(+k.cuadro||1)-1))})).sort((x,y)=>x.i-y.i);if(!K.length)throw new Error('Faltan las claves');
   const last=K[K.length-1].i;if(last>=app.frames.length)app.cuadros('duplicar',app.frames.length-1,last-app.frames.length+1);
   const nombres=[...new Set(K.flatMap(k=>Object.keys(k.capas||{})))],G=K.some(k=>k.grupo)?app.rig.groups[0]:null;
   if(K.some(k=>k.grupo)&&!G)throw new Error('Este proyecto no tiene grupos: mueve las capas una por una');
   const interp=(keys,i)=>{let p=keys[0],q=keys[keys.length-1];for(let n=0;n<keys.length-1;n++)if(i>=keys[n][0]&&i<=keys[n+1][0]){p=keys[n];q=keys[n+1];break}const u=q[0]===p[0]?0:Math.max(0,Math.min(1,(i-p[0])/(q[0]-p[0]))),k=a.interpolar===false?(u<1?0:1):suave(u);
     return{x:p[1].x+(q[1].x-p[1].x)*k,y:p[1].y+(q[1].y-p[1].y)*k,r:p[1].r+(q[1].r-p[1].r)*k}};
   const pose=v=>({x:num(v.x,0,-4000,4000),y:num(v.y,0,-4000,4000),r:num(v.giro,0,-2000,2000)*D});
   for(const n of nombres){const keys=K.filter(k=>k.capas&&k.capas[n]).map(k=>[k.i,pose(k.capas[n]),k.capas[n].pivote]),first=app.frames[0].layers.find(l=>l.name===n);
     if(!first)throw new Error('No hay una capa «'+n+'». Hay: '+app.frames[0].layers.map(l=>l.name).join(', '));
     const piv=keys.map(k=>k[2]).find(Array.isArray);if(piv||!app.rig.parts[first.key]){let p=piv;if(!p){const c=first.canvas.getContext('2d').getImageData(0,0,app.W,app.H).data;let x0=app.W,x1=0,y0=app.H,y1=0;for(let y=0;y<app.H;y+=2)for(let x=0;x<app.W;x+=2)if(c[(y*app.W+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}p=x1>=x0?[(x0+x1)/2,(y0+y1)/2]:[app.W/2,app.H/2]}
       app.rig.parts[first.key]={px:+p[0]||0,py:+p[1]||0}}
     for(let i=keys[0][0];i<=last;i++){const l=app.frames[i].layers.find(q=>q.name===n);if(l)l.t=interp(keys,i)}}
   if(G){const keys=K.filter(k=>k.grupo).map(k=>[k.i,pose(k.grupo)]);for(let i=keys[0][0];i<=last;i++)app.frames[i].gt=Object.assign({},app.frames[i].gt,{[G.id]:interp(keys,i)})}
   return listo({posados:nombres})},
 anim_dibujar:async a=>{const app=A(),name=String(a.capa||'Dibujo IA').slice(0,40),F=Array.isArray(a.formas)?a.formas.slice(0,200):[];if(!F.length&&!a.borrar)throw new Error('Faltan las formas');
   const idx=a.todos?app.frames.map((_,i)=>i):[cuadro(a.cuadro)],had=app.frames.map(f=>f.layers.find(l=>l.name===name)).find(Boolean),key=had?had.key:'ia-'+rid();
   for(const i of idx){const l=app.capa(app.frames[i],name,key),x=l.ctx;if(a.borrar)x.clearRect(0,0,app.W,app.H);x.save();for(const f of F)forma(x,f);x.restore();app.frames[i].activeId=l.id}
   return listo({capa:name,en_cuadros:idx.length})},
 anim_cuadros:async a=>{const app=A(),i=cuadro(a.cuadro),n=Math.round(num(a.cantidad,1,1,120));
   if(a.op==='ir'){app.ir(i);return{data:estado()}}
   if(!['agregar','duplicar','borrar'].includes(a.op))throw new Error('op debe ser agregar, duplicar, borrar o ir');
   if(a.op!=='borrar'&&app.frames.length+n>240)throw new Error('Máximo 240 cuadros');app.cuadros(a.op,i,n);return{data:estado()}},
 anim_efectos:async a=>{const app=A(),idx=(Array.isArray(a.cuadros)&&a.cuadros.length?a.cuadros:[a.cuadro]).map(cuadro),TR=['fundido','izq','der','arriba','abajo','negro','blanco','iris','diag','persianas','zoom','pixelar','desenfoque','girar','rebote','reloj','cuadros','puertas','zoomout','lineas','rombo','cortina','cruz','abanico','zigzag','voltear','glitchtr','remolino'];
   if(a.transicion&&a.transicion!=='ninguna'&&!TR.includes(a.transicion))throw new Error('Esa transición no existe. Hay: ninguna, '+TR.join(', '));
   for(const i of idx){const f=app.frames[i],x=Object.assign({imp:0,shk:0,fl:0},f.fx);
     if(a.temblor!==undefined)x.shk=Math.round(num(a.temblor,0,0,2));if(a.destello!==undefined)x.fl=a.destello?1:0;if(a.impacto!==undefined)x.imp=Math.round(num(a.impacto,0,0,3));f.fx=x.imp||x.shk||x.fl?x:null;
     if(a.transicion!==undefined)f.tr=a.transicion==='ninguna'?null:{k:a.transicion,d:num(a.duracion_transicion,.6,.2,1.3),jala:null};
     if(a.sostener!==undefined)f.hold=Math.round(num(a.sostener,1,1,48));if(a.velocidad!==undefined)f.spd=num(a.velocidad,1,.25,3);
     if(a.camara!==undefined){const c=a.camara;if(c===null||c.quitar)f.cam=null;else{const z=num(c.zoom,1.5,1,5),hw=app.W/(2*z),hh=app.H/(2*z);f.cam={x:num(c.x,app.W/2,hw,app.W-hw),y:num(c.y,app.H/2,hh,app.H-hh),z}}}}
   if(a.fps!==undefined)app.fps(Math.round(num(a.fps,12,1,30)));return listo({cambiados:idx.length})},
 anim_ver:async a=>{const i=cuadro(a.cuadro);return{data:'Cuadro '+(i+1)+' de '+A().frames.length,image:A().foto(i,Math.min(960,A().W))}},
 anim_tira:async()=>{const app=A(),n=app.frames.length,m=Math.min(12,n),cols=Math.min(4,m),rows=Math.ceil(m/cols),w=240,h=Math.round(w*app.H/app.W),c=cv(cols*w,rows*h),x=c.getContext('2d');x.font='700 14px Inter,system-ui,sans-serif';
   for(let k=0;k<m;k++){const i=m===1?0:Math.round(k*(n-1)/(m-1)),X=(k%cols)*w,Y=((k/cols)|0)*h;x.drawImage(await foto(i,w),X,Y,w,h);x.strokeStyle='#8d889d';x.strokeRect(X+.5,Y+.5,w-1,h-1);x.fillStyle='#24212b';x.fillRect(X+4,Y+4,30,20);x.fillStyle='#fff';x.fillText(String(i+1),X+10,Y+19)}
   return{data:m+' de '+n+' cuadros',image:c.toDataURL('image/png')}},
 anim_reproducir:async a=>({data:A().tocar(!a.parar)?'Reproduciendo':'Detenido'}),
 anim_gif:async a=>{const n=String(a.nombre||A().datos().name||'animacion').slice(0,50);return{data:await A().gif(n)}},
};
/* si el editor de video está encima, se pasa al animador para que la persona vea lo que se hace */
const ver=()=>{const ed=document.querySelector('#ed'),b=document.querySelector('#edAnim');if(ed&&b&&ed.getClientRects().length)b.click()};
for(const n of Object.keys(run)){const f=run[n];run[n]=async a=>{if(n!=='estado')ver();return f(a)}}
const pila=[];
const conCopia=f=>async a=>{const antes=JSON.stringify(A().datos());const r=await f(a);pila.push(antes);if(pila.length>4)pila.shift();return r};
for(const n of['anim_palito','anim_accion','anim_poses','anim_posar','anim_dibujar','anim_cuadros','anim_efectos'])run[n]=conCopia(run[n]);
run.deshacer=async()=>{const s=pila.pop();if(!s)throw new Error('No hay nada que deshacer');await A().poner(JSON.parse(s));return{data:estado()}};
GRIA.init({tool:'animador',run,show:ver,ready:()=>!!(window.GRApp&&GRApp.id&&GRApp.frames.length),flush:()=>window.GRGuardar(),id:()=>window.GRApp?GRApp.id:'',
  snap:()=>JSON.stringify(A().datos()),restore:async s=>{pila.length=0;await A().poner(JSON.parse(s))}});
})();
