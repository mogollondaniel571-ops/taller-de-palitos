/* Game Resources Creator: órdenes de la IA en el editor de partículas. */
(function(){
'use strict';
const num=(v,a,b)=>{v=+v;if(!Number.isFinite(v))throw new Error('Ese dato debe ser un número');return Math.max(a,Math.min(b,v))};
const hexOk=h=>/^#[0-9a-f]{6}$/i.test(h);
/* nombre en español -> [campo, mínimo, máximo] o [campo, opciones] */
const AJ={cantidad:['count',1,300],duracion:['dur',0,6],retraso:['delay',0,6],vida:['life',.05,6],velocidad:['speed',0,1500],variacion_velocidad:['spd',0,1],angulo:['angle',-360,360],apertura:['spread',0,360],gravedad:['gravity',-900,1500],freno:['drag',0,5],
  tamano_inicial:['s0',0,600],tamano_final:['s1',0,700],opacidad:['alpha',0,1],turbulencia:['turb',0,900],ruido:['noise',0,1],disolver:['dissolve',0,1],parpadeo:['flick',0,1],giro:['spin',-720,720],rebote:['bounce',0,1],area:['area',0,300],x:['ox',-400,400],y:['oy',-400,400]};
const FORMA={suave:'soft',nube:'blob',chispa:'spark',anillo:'ring',estrella:'star',cuadrado:'square'};
const name_=(o,v)=>Object.keys(o).find(k=>o[k]===v)||v;
function ajustar(l,a){for(const[k,v]of Object.entries(a||{})){
  if(AJ[k]){const[f,min,max]=AJ[k];l[f]=num(v,min,max)}
  else if(k==='nombre')l.name=String(v).slice(0,24);
  else if(k==='forma'){if(!FORMA[v])throw new Error('forma: '+Object.keys(FORMA).join(', '));l.shape=FORMA[v];delete l.tex}
  else if(k==='modo'){l.mode=v==='continuo'?'stream':'burst';if(l.mode==='stream'&&a.duracion===undefined)l.dur=0}
  else if(k==='color1'||k==='color2'){if(!hexOk(v))throw new Error(k+' debe ser #rrggbb');l[k==='color1'?'c0':'c1']=v;l.rainbow=false}
  else if(k==='mezcla')l.blend=v==='normal'?'normal':'add';
  else if(k==='arcoiris')l.rainbow=!!v;
  else if(k==='visible')l.vis=!!v;
  else throw new Error('No conozco el ajuste «'+k+'». Hay: nombre, forma, modo, color1, color2, mezcla, arcoiris, visible, '+Object.keys(AJ).join(', '))}
  if(l.mode==='burst'&&l.dur===0)l.dur=1}
const estado=()=>({herramienta:'Partículas',efecto:curName,duracion:G.cy,destello:G.fl,temblor:G.sh,capas:layers.map(l=>({id:l.id,nombre:l.name,forma:name_(FORMA,l.shape),modo:l.mode==='stream'?'continuo':'explosion',cantidad:l.count,vida:l.life,velocidad:l.speed,angulo:l.angle,apertura:l.spread,gravedad:l.gravity,tamano_inicial:l.s0,tamano_final:l.s1,color1:l.c0,color2:l.c1}))});
const capa=id=>{const l=layers.find(q=>q.id===id);if(!l)throw new Error('No hay una capa con id '+id+' (usa «estado»)');return l};
const nuevoId=()=>Math.max(0,...layers.map(l=>l.id))+1;
/* deja ver el cambio y lo guarda como un paso que se puede deshacer */
async function cambiar(f){await enqueue(()=>{pushUndo();f();syncG();build();fire(true)});return{data:estado()}}
async function poner(o){await enqueue(()=>applyFx(o));return{data:estado()}}
async function tira(n){if(!layers.length)throw new Error('No hay capas');const S=220,fps=30,total=Math.max(8,Math.min(180,Math.round(G.cy*fps))),cols=4,rows=Math.ceil(n/cols),c=document.createElement('canvas');c.width=cols*S;c.height=rows*S;
  const x=c.getContext('2d'),pick=Array.from({length:n},(_,k)=>Math.min(total-1,Math.max(0,Math.round((k+.6)*total/(n+.4)))));x.font='700 13px Inter,system-ui,sans-serif';
  await enqueue(()=>renderSeq({lays:layers,g:G,S,fps,n:total,bgc:'#131117',frameMode:'auto',pre:isCont(layers),onFrame:(f,f2,i)=>{pick.forEach((q,k)=>{if(q!==i)return;const X=(k%cols)*S,Y=((k/cols)|0)*S;x.drawImage(f,X,Y);x.strokeStyle='#3a3546';x.strokeRect(X+.5,Y+.5,S-1,S-1);x.fillStyle='#a49fb4';x.fillText((i/fps).toFixed(1)+' s',X+8,Y+18)})}}));
  return c.toDataURL('image/png')}
const run={
 estado:async()=>({data:estado()}),
 particulas_crear:async a=>{if(a.preset){if(!PRE[a.preset])throw new Error('Presets: '+Object.keys(PRE).join(', '));const o=presetClone(a.preset);if(a.pedido)mods(o,norm(a.pedido));return poner(o)}
   if(!String(a.pedido||'').trim())throw new Error('Escribe un «pedido» (ej. "fuego azul grande") o un «preset»: '+Object.keys(PRE).join(', '));
   const r=fromText(String(a.pedido)),o=r.opts[Math.max(0,Math.min(2,(a.variante|0)-1))];if(a.nombre)o.name=String(a.nombre).slice(0,30);return poner(o)},
 particulas_capa:async a=>{const op=a.op||'editar';
   if(op==='agregar'){const l=L(nuevoId(),{name:'Capa '+(layers.length+1)});ajustar(l,a.ajustes);return cambiar(()=>{layers.push(l);selId=l.id})}
   const l=capa(a.id);
   if(op==='borrar')return cambiar(()=>{layers=layers.filter(q=>q!==l);for(const q of layers)if(q.death===l.id)q.death=0;selId=layers[0]?layers[0].id:0});
   const t=clone(l);if(op==='duplicar'){t.id=nuevoId();t.name=(l.name+' copia').slice(0,24)}ajustar(t,a.ajustes);
   return cambiar(()=>{if(op==='duplicar')layers.push(t);else layers[layers.findIndex(q=>q.id===l.id)]=t;selId=t.id})},
 particulas_global:async a=>cambiar(()=>{if(a.duracion!==undefined)G.cy=num(a.duracion,.3,8);if(a.destello!==undefined)G.fl=num(a.destello,0,1);if(a.temblor!==undefined)G.sh=num(a.temblor,0,30);if(a.altura!==undefined)G.oy=num(a.altura,0,1);
   if(a.color!==undefined){if(!hexOk(a.color))throw new Error('color debe ser #rrggbb');recolor(layers,toHSL(a.color)[0])}if(a.nombre)curName=String(a.nombre).slice(0,30)}),
 particulas_mutar:async a=>{const m=mutate({layers,G,name:curName},a.cuanto===undefined?.6:num(a.cuanto,.1,1.5),!!a.mantener_color);return poner(m)},
 particulas_ver:async()=>({data:'«'+curName+'» en 8 momentos',image:await tira(8)}),
 particulas_exportar:async a=>{const T=a.tipo||'gif';if(a.nombre)curName=String(a.nombre).slice(0,30);
   if(T==='json'){$('xJson').click();return{data:'Descargado el .json del efecto'}}
   const kind={gif:'gif',hoja:'sheet',cuadros:'seq'}[T];if(!kind)throw new Error('tipo: gif, hoja, cuadros o json');
   const near=(id,v)=>{const s=$(id),o=[...s.options].map(q=>+q.value).filter(Number.isFinite);if(o.length)s.value=String(o.reduce((p,q)=>Math.abs(q-v)<Math.abs(p-v)?q:p))};
   if(a.tamano!==undefined)near('xSize',+a.tamano);if(a.fps!==undefined)near('xFps',+a.fps);if(a.transparente!==undefined)$('xBg').value=a.transparente?'t':[...$('xBg').options].map(o=>o.value).find(v=>v!=='t')||'t';
   /* las miniaturas del generador se dibujan en segundo plano: esperar a que terminen */
   for(let i=0;i<300&&busy;i++){await enqueue(()=>{});if(busy)await new Promise(r=>setTimeout(r,100))}
   $('xInfo').textContent='';await runExport(kind);const msg=$('xInfo').textContent;if(!/^Listo/.test(msg))throw new Error(msg||'No se pudo exportar: intenta otra vez');return{data:msg}},
 deshacer:async()=>{await enqueue(()=>undoFx());return{data:estado()}}
};
GRIA.init({tool:'particulas',run,snap:()=>JSON.stringify({layers,G,name:curName}),restore:async s=>{await poner(JSON.parse(s))}});
})();
