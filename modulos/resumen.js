/* Game Resources Creator: «Tu año». Pantallas animadas con lo que hiciste, dibujadas en un
   lienzo vertical (1080 × 1920) que se puede bajar como imagen o como video. Todo sale de este equipo. */
(function(){
'use strict';
if(window.GRResumen)return;
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const L=()=>leer('tp-lang')||'es';
const t=(es,en,pt)=>L()==='en'?en:L()==='pt'?pt:es;
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
const HERR={animador:[()=>t('Animador','Animator','Animador'),'#b9a6f2',()=>t('Animador de palitos','Stickman animator','Animador de palitos')],
 video:[()=>t('Video','Video','Vídeo'),'#f2a6c4',()=>t('Director de cine','Film director','Diretor de cinema')],
 sprites:[()=>'Sprites','#8fdcc2',()=>t('Artista de píxeles','Pixel artist','Artista de píxeis')],
 modelador:[()=>'3D','#9fd8a8',()=>t('Escultor 3D','3D sculptor','Escultor 3D')],
 interfaces:[()=>t('Interfaces','Interfaces','Interfaces'),'#8ecbff',()=>t('Diseñador de juegos','Game designer','Designer de jogos')],
 particulas:[()=>t('Partículas','Particles','Partículas'),'#ffe27a',()=>t('Mago de los efectos','Effects wizard','Mago dos efeitos')],
 fuentes:[()=>t('Fuentes','Fonts','Fontes'),'#f5c98a',()=>t('Inventor de letras','Letter inventor','Inventor de letras')],
 explorar:[()=>t('Explorar','Explore','Explorar'),'#9cc4f5',()=>t('Explorador','Explorer','Explorador')],
 batalla:[()=>t('Batalla','Battle','Batalha'),'#ff9d7a',()=>t('Gladiador del dibujo','Drawing gladiator','Gladiador do desenho')]};

/* ---------- juntar los datos ---------- */
function dbName(){let list=[],sid=null;try{const a=JSON.parse(leer('tp-profiles')||'[]');if(Array.isArray(a))list=a;sid=leer('tp-session')}catch(_){}
  const cur=list.find(x=>x&&x.id===sid);return cur?(cur.legacy?'taller-palitos':'taller-palitos-'+cur.id):(list.some(x=>x&&x.legacy)?'taller-palitos-invitado':'taller-palitos')}
function todo(){return new Promise(res=>{const out={projects:[],library:[],templates:[]};try{
  const r=indexedDB.open(dbName());r.onupgradeneeded=()=>r.transaction.abort();r.onerror=e=>{e.preventDefault();res(out)};
  r.onsuccess=()=>{const db=r.result,nombres=Object.keys(out).filter(n=>db.objectStoreNames.contains(n));if(!nombres.length){db.close();return res(out)}
    const tx=db.transaction(nombres,'readonly');
    for(const n of nombres){const q=tx.objectStore(n).openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return;const v=c.value;
      out[n].push({name:v.name,updated:v.updated||v.created||0,thumb:v.thumb||'',d3:!!v.m3d});c.continue()}}
    tx.oncomplete=()=>{db.close();res(out)};tx.onerror=tx.onabort=()=>{db.close();res(out)}}}catch(_){res(out)}})}
const cuenta=()=>{try{return JSON.parse(leer('grc-cuenta'))||{}}catch(_){return{}}};
async function datos(ano){
  const C=cuenta()[ano],db=await todo(),de=a=>a.filter(x=>x.updated&&new Date(x.updated).getFullYear()===+ano);
  const pro=de(db.projects),lib=de(db.library),per=de(db.templates);
  const min=C&&C.min||{},tools=Object.entries(min).filter(([k,v])=>HERR[k]&&v>0).sort((a,b)=>b[1]-a[1]);
  const ext=Object.entries(C&&C.bajados||{}).sort((a,b)=>b[1]-a[1]);
  return{ano,min:tools.reduce((a,x)=>a+x[1],0),tools,trazos:C&&C.trazos||0,dias:C&&C.dias?C.dias.length:0,
    archivos:ext.reduce((a,x)=>a+x[1],0),ext,proyectos:pro.length,modelos:lib.filter(x=>x.d3).length,dibujos:lib.filter(x=>!x.d3).length,personajes:per.length,
    minis:[...pro,...lib,...per].filter(x=>x.thumb.startsWith('data:image/')).sort((a,b)=>b.updated-a.updated).slice(0,12).map(x=>x.thumb)}}
async function anos(){const s=new Set(Object.keys(cuenta()));const db=await todo();for(const a of Object.values(db))for(const x of a)if(x.updated)s.add(String(new Date(x.updated).getFullYear()));
  s.add(String(new Date().getFullYear()));return[...s].sort().reverse()}

/* ---------- dibujar ---------- */
const W=1080,H=1920;
const suave=k=>{k=Math.max(0,Math.min(1,k));return 1-Math.pow(1-k,3)};
const num=(v,k)=>Math.round(v*suave(k)).toLocaleString(L()==='en'?'en-US':'es-ES');
function texto(g,s,x,y,px,color,peso,max){g.font=(peso||800)+' '+px+'px Inter,system-ui,sans-serif';g.fillStyle=color||'#fff';g.textAlign='center';g.textBaseline='middle';
  while(max&&px>20&&g.measureText(s).width>max){px-=4;g.font=(peso||800)+' '+px+'px Inter,system-ui,sans-serif'}g.fillText(s,x,y)}
function fondo(g,c,T){const d=g.createLinearGradient(0,0,W,H);d.addColorStop(0,'#171520');d.addColorStop(1,'#2a2440');g.fillStyle=d;g.fillRect(0,0,W,H);
  for(let i=0;i<5;i++){const x=W*(.15+.18*i)+Math.sin(T*.6+i*2)*90,y=H*(.12+.19*i)+Math.cos(T*.5+i)*80,r=g.createRadialGradient(x,y,0,x,y,300);r.addColorStop(0,c+'33');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(x-300,y-300,600,600)}
  for(let i=0;i<70;i++){const x=(i*397)%W,y=(i*911+T*(20+i%5*14))%H;g.globalAlpha=.15+.35*((i%7)/7);g.fillStyle=i%3?'#fff':c;g.fillRect(x,y,4,4)}g.globalAlpha=1}
function palito(g,x,y,e,T,salta){g.save();g.translate(x,y-(salta?Math.abs(Math.sin(T*5))*30:0));g.scale(e,e);g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.lineJoin='round';
  const s=Math.sin(T*6);g.beginPath();g.arc(0,-120,34,0,7);g.moveTo(0,-86);g.lineTo(0,0);
  g.moveTo(0,-65);g.lineTo(-48,-30);g.moveTo(0,-65);g.lineTo(45,-105-s*14);g.lineTo(62,-150-s*22);
  g.moveTo(0,0);g.lineTo(-38,70);g.moveTo(0,0);g.lineTo(38,70);g.stroke();
  g.fillStyle='#fff';for(const k of[-12,12]){g.beginPath();g.arc(k,-126,5,0,7);g.fill()}g.restore()}
const horas=m=>m<60?[m,t('minutos','minutes','minutos')]:[Math.round(m/60*10)/10,t('horas','hours','horas')];
function tipo(D){return D.tools.length?HERR[D.tools[0][0]][2]():t('Creador','Creator','Criador')}

function pantallas(D){
  const P=[];
  P.push({c:'#b9a6f2',f:(g,k,T)=>{texto(g,t('Tu año','Your year','Seu ano'),W/2,520,110,'#b9a6f2');texto(g,D.ano,W/2,760,300*(.7+.3*suave(k*2)),'#fff',900);texto(g,'Game Resources Creator',W/2,990,52,'#c9c4da',600);palito(g,W/2,1500,2,T,true)}});
  if(D.min)P.push({c:'#8fdcc2',f:(g,k,T)=>{const[v,u]=horas(D.min);texto(g,t('Estuviste creando','You spent creating','Você passou criando'),W/2,520,62,'#c9c4da',600,960);
    texto(g,String(Math.round(v*suave(k*1.4)*10)/10),W/2,800,340,'#8fdcc2',900,960);texto(g,u,W/2,1040,90);
    texto(g,t('en ','on ','em ')+D.dias+' '+(D.dias===1?t('día','day','dia'):t('días','days','dias')),W/2,1220,58,'#c9c4da',600);palito(g,W/2,1600,1.5,T)}});
  if(D.tools.length)P.push({c:HERR[D.tools[0][0]][1],f:(g,k)=>{const[id]=D.tools[0];texto(g,t('Tu herramienta favorita','Your favorite tool','Sua ferramenta favorita'),W/2,330,58,'#c9c4da',600,960);
    texto(g,HERR[id][0](),W/2,480,150,HERR[id][1],900,960);
    const max=D.tools[0][1];D.tools.slice(0,6).forEach(([n,v],i)=>{const y=720+i*170,w=820*(v/max)*suave(k*1.6-i*.12);
      g.fillStyle='#ffffff14';g.beginPath();g.roundRect(130,y,820,90,45);g.fill();g.fillStyle=HERR[n][1];g.beginPath();g.roundRect(130,y,Math.max(90,w),90,45);g.fill();
      g.textAlign='left';g.textBaseline='middle';g.font='800 40px Inter,system-ui,sans-serif';g.fillStyle='#fff';g.fillText(HERR[n][0](),140,y-34);
      g.textAlign='right';const[a,u]=horas(v);g.fillText(a+' '+u,950,y-34)})}});
  if(D.trazos||D.archivos)P.push({c:'#ffe27a',f:(g,k,T)=>{texto(g,num(D.trazos,k*1.4),W/2,560,260,'#ffe27a',900,960);texto(g,t('trazos','strokes','traços'),W/2,760,90);
    texto(g,num(D.archivos,k*1.4-.2),W/2,1120,260,'#f2a6c4',900,960);texto(g,t('archivos exportados','files exported','arquivos exportados'),W/2,1320,70,'#fff',800,960);
    if(D.ext.length)texto(g,D.ext.slice(0,4).map(([e,v])=>'.'+e+' × '+v).join('   '),W/2,1470,46,'#c9c4da',600,960);palito(g,W/2,1770,1,T)}});
  P.push({c:'#f5c98a',f:(g,k)=>{texto(g,t('Lo que creaste','What you made','O que você criou'),W/2,290,80,'#f5c98a',900,960);
    const filas=[[D.proyectos,t('proyectos','projects','projetos')],[D.modelos,t('modelos 3D','3D models','modelos 3D')],[D.dibujos,t('dibujos y sprites','drawings and sprites','desenhos e sprites')],[D.personajes,t('personajes','characters','personagens')]];
    filas.forEach(([v,n],i)=>{const x=i%2?800:280,y=480+Math.floor(i/2)*270;texto(g,num(v,k*1.6-i*.12),x,y,150,'#fff',900,440);texto(g,n,x,y+110,42,'#c9c4da',600,440)});
    D.imgs.slice(0,9).forEach((im,i)=>{const e=suave(k*2-.3-i*.07);if(!e)return;const x=90+(i%3)*310,y=1070+Math.floor(i/3)*220;g.save();g.translate(x+140,y+95);g.scale(e,e);g.rotate(Math.sin(i*7)*.05);
      g.fillStyle='#fff';g.beginPath();g.roundRect(-140,-95,280,190,18);g.fill();const r=Math.min(260/im.width,170/im.height);g.drawImage(im,-im.width*r/2,-im.height*r/2,im.width*r,im.height*r);g.restore()})}});
  /* la tarjeta final, la que se baja como imagen */
  P.push({c:'#9fd8a8',fin:true,f:(g,k,T)=>{texto(g,t('Mi año ','My year ','Meu ano ')+D.ano,W/2,200,76,'#c9c4da',700,960);
    texto(g,tipo(D),W/2,370,110,D.tools.length?HERR[D.tools[0][0]][1]:'#b9a6f2',900,980);palito(g,W/2,720,1.6,T,true);
    const[v,u]=horas(D.min);const celdas=[[D.min?v+'':'—',u],[D.dias||'—',t('días creando','days creating','dias criando')],[D.trazos,t('trazos','strokes','traços')],[D.archivos,t('exportados','exported','exportados')],
      [D.proyectos,t('proyectos','projects','projetos')],[D.modelos,t('modelos 3D','3D models','modelos 3D')]];
    celdas.forEach(([a,n],i)=>{const x=80+(i%2)*470,y=900+Math.floor(i/2)*270,e=suave(k*2-i*.1);g.globalAlpha=e;g.fillStyle='#ffffff14';g.beginPath();g.roundRect(x,y+(1-e)*60,450,240,40);g.fill();
      texto(g,String(a),x+225,y+95+(1-e)*60,104,'#fff',900,410);texto(g,n,x+225,y+190+(1-e)*60,40,'#c9c4da',600,410);g.globalAlpha=1});
    texto(g,'Game Resources Creator',W/2,1810,44,'#c9c4da',700)}});
  return P}

/* ---------- la ventana ---------- */
let caja=null,vivo=0,grabando=null;
function cerrar(){if(!caja)return;cancelAnimationFrame(vivo);if(grabando){grabando.cancelado=true;try{grabando.rec.stop()}catch(_){}grabando=null}caja.remove();caja=null;removeEventListener('keydown',tecla,true)}
let tecla=()=>{};
const imagen=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
function bajar(blob,nombre){const a=el('a');a.href=URL.createObjectURL(blob);a.download=nombre;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function estilos(){if(document.getElementById('grz-css'))return;const s=el('style');s.id='grz-css';s.dataset.fijo='1';s.textContent=
'#grz{position:fixed;inset:0;z-index:465;background:#08070cf2;display:flex;align-items:center;justify-content:center;gap:22px;font:13px Inter,system-ui,sans-serif;color:#ece9f4}'+
'#grz canvas{height:min(92vh,calc(92vw*16/9));aspect-ratio:9/16;border-radius:18px;box-shadow:0 20px 60px #000c;cursor:pointer}'+
'#grz .l{display:flex;flex-direction:column;gap:9px;width:190px}#grz .l b{font-size:18px}'+
'#grz button,#grz select{font:700 13px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:10px;padding:11px;cursor:pointer;width:100%;height:auto;margin:0}#grz button:hover{filter:brightness(1.2)}#grz button:disabled{opacity:.5;cursor:default}'+
'#grz button.p{background:#b9a6f2;color:#111}#grz .d{color:#a49fb4;line-height:1.5;min-height:18px}#grz .f{display:flex;gap:6px}'+
'@media(max-width:700px){#grz{flex-direction:column}#grz canvas{height:62vh}#grz .l{width:80vw}}';
  document.head.appendChild(s)}
async function abrir(ano){
  cerrar();estilos();
  const lista=await anos(),hoy=new Date();
  if(!ano){ano=String(hoy.getFullYear());
    /* en enero, lo natural es ver el año que acaba de terminar */
    const antes=String(hoy.getFullYear()-1);if(hoy.getMonth()===0&&lista.includes(antes))ano=antes}
  const D=await datos(ano);D.imgs=(await Promise.all(D.minis.map(imagen))).filter(Boolean);
  if(document.getElementById('grz'))return;
  const P=pantallas(D),DUR=3400;
  caja=el('div');caja.id='grz';caja.setAttribute('role','dialog');caja.setAttribute('aria-label',t('Resumen del año','Year in review','Resumo do ano'));
  const cv=el('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),lado=el('div','','l');caja.append(cv,lado);
  let i=0,desde=performance.now(),quieto=false;
  const pinta=(n,k,T)=>{fondo(g,P[n].c,T);P[n].f(g,k,T);
    const w=(W-80-(P.length-1)*12)/P.length;for(let j=0;j<P.length;j++){g.fillStyle='#ffffff33';g.fillRect(40+j*(w+12),40,w,10);g.fillStyle='#fff';g.fillRect(40+j*(w+12),40,w*(j<n?1:j>n?0:Math.min(1,k*1.35)),10)}};
  const ir=n=>{i=Math.max(0,Math.min(P.length-1,n));desde=performance.now()};
  const bucle=ahora=>{vivo=requestAnimationFrame(bucle);
    if(grabando){const T=(ahora-grabando.t0)/1000,n=Math.max(0,Math.floor((ahora-grabando.t0)/DUR));
      if(n>=P.length){pinta(P.length-1,1,T);try{grabando.rec.stop()}catch(_){}return}
      pinta(n,(ahora-grabando.t0-n*DUR)/2000,T);nota.textContent=t('Grabando… ','Recording… ','Gravando… ')+Math.round(100*(ahora-grabando.t0)/(DUR*P.length))+' %';return}
    if(!quieto&&ahora-desde>DUR&&i<P.length-1)ir(i+1);
    pinta(i,(ahora-desde)/2000,ahora/1000)};
  lado.append(el('b','🏆 '+t('Tu año','Your year','Seu ano')));
  const sel=el('select');for(const a of lista){const o=el('option',a);o.value=a;sel.append(o)}sel.value=ano;sel.onchange=()=>abrir(sel.value);sel.setAttribute('aria-label',t('Año','Year','Ano'));lado.append(sel);
  const boton=(txt,fn,cls)=>{const b=el('button',txt,cls);b.type='button';b.onclick=fn;lado.append(b);return b};
  const fila=el('div','','f'),ant=el('button','◀'),sig=el('button','▶');ant.type=sig.type='button';ant.title=t('Anterior','Previous','Anterior');sig.title=t('Siguiente','Next','Próximo');
  ant.onclick=()=>{quieto=true;ir(i-1)};sig.onclick=()=>{quieto=true;ir(i+1)};fila.append(ant,sig);lado.append(fila);
  cv.onclick=()=>{if(!grabando)ir(i<P.length-1?i+1:0)};
  boton('🖼 '+t('Bajar tarjeta (PNG)','Download card (PNG)','Baixar cartão (PNG)'),()=>{if(grabando)return;const c=el('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),f=P[P.length-1];fondo(x,f.c,2);f.f(x,1,0);
    c.toBlob(b=>b&&bajar(b,'mi-ano-'+ano+'.png'),'image/png')},'p');
  const puede=!!(window.MediaRecorder&&cv.captureStream);
  const bv=boton('🎬 '+t('Bajar video vertical','Download vertical video','Baixar vídeo vertical'),()=>{
    if(grabando||!puede)return;
    const mime=['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
    const rec=new MediaRecorder(cv.captureStream(30),mime?{mimeType:mime,videoBitsPerSecond:8e6}:{}),trozos=[],este={rec,t0:performance.now(),cancelado:false};
    rec.ondataavailable=e=>e.data.size&&trozos.push(e.data);
    rec.onstop=()=>{if(este.cancelado)return;grabando=null;bv.disabled=false;const tipoV=rec.mimeType||mime||'video/webm';
      bajar(new Blob(trozos,{type:tipoV}),'mi-ano-'+ano+(tipoV.includes('mp4')?'.mp4':'.webm'));nota.textContent=t('Video descargado ✔','Video downloaded ✔','Vídeo baixado ✔');quieto=true;i=P.length-1;desde=performance.now()};
    grabando=este;bv.disabled=true;rec.start()});
  if(!puede)bv.disabled=true;
  boton('✕ '+t('Cerrar','Close','Fechar'),cerrar);
  const nota=el('div','','d');lado.append(nota);
  const primero=Object.keys(cuenta()).length?'':t('El tiempo y los trazos se empiezan a contar desde ahora.','Time and strokes are counted from now on.','O tempo e os traços começam a contar agora.');
  if(!D.min)nota.textContent=cuenta()[ano]?'':primero||t('De este año no hay tiempo contado, solo lo que guardaste.','No time was counted this year, only what you saved.','Não há tempo contado neste ano, só o que você salvou.');
  tecla=e=>{e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();cerrar()}else if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();quieto=true;ir(i+1)}else if(e.key==='ArrowLeft'){e.preventDefault();quieto=true;ir(i-1)}};
  addEventListener('keydown',tecla,true);
  document.body.append(caja);vivo=requestAnimationFrame(bucle)}
window.GRResumen={abrir,cerrar,datos};
})();
