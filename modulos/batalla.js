/* Batalla de dibujo: sale un tema, todos dibujan y el juez (juez.js) pone los puntos. El creador de la sala manda el reloj. */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const leer=k=>{try{return localStorage.getItem(k)}catch(_){return null}},guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const L={es:0,en:1,pt:2}[leer('tp-lang')]||0;
const t=(es,en,pt)=>[es,en,pt][L];
const nodo=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const conIcono=(el,i,txt)=>{el.textContent='';if(window.GRIco)el.append(GRIco.icono(i));el.append(nodo('span',null,txt))};

/* ---------- temas: clase del juez : español / inglés / portugués ---------- */
const TEMAS=`sun:sol:sun:sol|star:estrella:star:estrela|moon:luna:moon:lua|cloud:nube:cloud:nuvem|lightning:rayo:lightning:raio|rainbow:arcoíris:rainbow:arco-íris|snowflake:copo de nieve:snowflake:floco de neve|
house:casa:house:casa|tree:árbol:tree:árvore|flower:flor:flower:flor|mountain:montaña:mountain:montanha|apple:manzana:apple:maçã|banana:banana:banana:banana|strawberry:fresa:strawberry:morango|pizza:pizza:pizza:pizza|
ice_cream:helado:ice cream:sorvete|donut:dona:donut:rosquinha|birthday_cake:pastel de cumpleaños:birthday cake:bolo de aniversário|cat:gato:cat:gato|dog:perro:dog:cachorro|fish:pez:fish:peixe|butterfly:mariposa:butterfly:borboleta|
spider:araña:spider:aranha|snail:caracol:snail:caracol|octopus:pulpo:octopus:polvo|rabbit:conejo:rabbit:coelho|giraffe:jirafa:giraffe:girafa|elephant:elefante:elephant:elefante|penguin:pingüino:penguin:pinguim|snake:serpiente:snake:cobra|
car:carro:car:carro|bicycle:bicicleta:bicycle:bicicleta|airplane:avión:airplane:avião|sailboat:velero:sailboat:veleiro|helicopter:helicóptero:helicopter:helicóptero|hot_air_balloon:globo aerostático:hot air balloon:balão|
smiley_face:carita feliz:smiley face:carinha feliz|eye:ojo:eye:olho|hand:mano:hand:mão|tooth:diente:tooth:dente|crown:corona:crown:coroa|eyeglasses:lentes:eyeglasses:óculos|hat:sombrero:hat:chapéu|t-shirt:camiseta:t-shirt:camiseta|pants:pantalón:pants:calça|
clock:reloj:clock:relógio|envelope:sobre:envelope:envelope|key:llave:key:chave|scissors:tijeras:scissors:tesoura|hammer:martillo:hammer:martelo|sword:espada:sword:espada|axe:hacha:axe:machado|umbrella:paraguas:umbrella:guarda-chuva|
candle:vela:candle:vela|light_bulb:foco:light bulb:lâmpada|book:libro:book:livro|cup:taza:cup:xícara|chair:silla:chair:cadeira|ladder:escalera:ladder:escada|guitar:guitarra:guitar:violão|headphones:audífonos:headphones:fones|
camera:cámara:camera:câmera|television:televisor:television:televisão|skull:calavera:skull:caveira|windmill:molino:windmill:moinho|tent:carpa:tent:barraca|anvil:yunque:anvil:bigorna|diamond:diamante:diamond:diamante|bowtie:corbatín:bowtie:gravata-borboleta|mushroom:hongo:mushroom:cogumelo|cactus:cactus:cactus:cacto`
 .split('|').map(s=>s.trim().split(':'));
const NOMBRE=Object.fromEntries(TEMAS.map(([c,...n])=>[c,n[L]]));

/* ---------- textos fijos ---------- */
const TX={titulo:t('Batalla de dibujo','Drawing battle','Batalha de desenho'),sala:t('Sala','Room','Sala'),jugadores:t('Jugadores','Players','Jogadores'),tiempo:t('Tiempo por ronda','Time per round','Tempo por rodada')};
for(const e of document.querySelectorAll('[data-t]'))e.textContent=TX[e.dataset.t];
$('#nombre').placeholder=t('Tu nombre','Your name','Seu nome');$('#cod').placeholder=t('CÓDIGO','CODE','CÓDIGO');
const botones=[['#bCrear','plus',t('Crear sala','Create room','Criar sala')],['#bEntrar','arrowr',t('Entrar','Join','Entrar')],['#bSolo','pencil',t('Practicar solo','Practice alone','Treinar sozinho')],['#bCopiar','copy',t('Copiar código','Copy code','Copiar código')],['#bRonda','play',t('Empezar ronda','Start round','Começar rodada')],['#bSalir','close',t('Salir','Leave','Sair')],['#bGoma','eraser',t('Borrador','Eraser','Borracha')],['#bAtras','undo',t('Deshacer','Undo','Desfazer')],['#bLimpiar','trash',t('Limpiar','Clear','Limpar')],['#bRepetir','loop',t('Ver cómo dibujaron','Replay drawings','Ver como desenharam')],['#bGuardar','save',t('Guardar mi dibujo','Save my drawing','Salvar meu desenho')]];
for(const b of botones)conIcono($(b[0]),b[1],b[2]);

let aviso_t;function aviso(s){const a=$('#aviso');a.textContent=s;a.hidden=false;clearTimeout(aviso_t);aviso_t=setTimeout(()=>a.hidden=true,3200)}

/* ---------- lienzo ---------- */
const COLORES=['#17151c','#e5484d','#f7931e','#ffd21f','#2fbf71','#2f80ed','#8e5bd9','#8a5a3c'];
const cv=$('#lienzo'),cx=cv.getContext('2d');
let trazos=[],actual=null,color=COLORES[0],grueso=12,goma=false,puede=false;
for(const c of COLORES){const b=nodo('button','color');b.type='button';b.style.background=c;b.title='Color';b.onclick=()=>{color=c;goma=false;marca()};b.dataset.c=c;$('#colores').append(b)}
for(const g of[12,28,60]){const b=nodo('button','grueso');b.type='button';b.title=t('Grosor','Thickness','Espessura')+' '+g;const i=nodo('i');i.style.width=i.style.height=(4+g/5)+'px';b.append(i);b.onclick=()=>{grueso=g;marca()};b.dataset.g=g;$('#gruesos').append(b)}
function marca(){for(const b of document.querySelectorAll('.color'))b.classList.toggle('on',!goma&&b.dataset.c===color);for(const b of document.querySelectorAll('.grueso'))b.classList.toggle('on',+b.dataset.g===grueso);$('#bGoma').classList.toggle('si',goma)}
function trazo(g,tr,hasta){const p=tr.p,n=Math.min(p.length,hasta==null?p.length:hasta*2);if(n<2)return;
  g.lineCap=g.lineJoin='round';g.lineWidth=tr.g;g.strokeStyle=tr.b?'#fff':tr.c;g.beginPath();g.moveTo(p[0],p[1]);if(n===2)g.lineTo(p[0]+.1,p[1]);for(let i=2;i<n;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function pinta(c,lista){const g=c.getContext('2d');g.setTransform(c.width/1000,0,0,c.width/1000,0,0);g.fillStyle='#fff';g.fillRect(0,0,1000,1000);for(const tr of lista)trazo(g,tr)}
const punto=e=>{const r=cv.getBoundingClientRect();return[Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*1000),Math.round(Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*1000)]};
let puntos=0;
cv.onpointerdown=e=>{if(!puede||e.button||trazos.length>=400||puntos>=5000)return;cv.setPointerCapture(e.pointerId);actual={c:color,g:goma?grueso*2.5:grueso,b:goma?1:0,p:punto(e)};trazos.push(actual);puntos++;trazo(cx,actual)};
cv.onpointermove=e=>{if(!actual||puntos>=5000)return;const[x,y]=punto(e),p=actual.p;if(Math.hypot(x-p[p.length-2],y-p[p.length-1])<6)return;p.push(x,y);puntos++;
  cx.lineCap=cx.lineJoin='round';cx.lineWidth=actual.g;cx.strokeStyle=actual.b?'#fff':actual.c;cx.beginPath();cx.moveTo(p[p.length-4],p[p.length-3]);cx.lineTo(x,y);cx.stroke()};
cv.onpointerup=cv.onpointercancel=()=>{if(actual){actual=null;if(solo)mirar()}};
const rehacer=()=>{puntos=trazos.reduce((n,x)=>n+x.p.length/2,0);pinta(cv,trazos);if(solo)mirar()};
$('#bGoma').onclick=()=>{goma=!goma;marca()};
$('#bAtras').onclick=()=>{if(puede){trazos.pop();rehacer()}};
$('#bLimpiar').onclick=()=>{if(puede){trazos=[];rehacer()}};
addEventListener('keydown',e=>{if($('#mesa').hidden||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();$('#bAtras').click()}else if(k==='e')$('#bGoma').click();else if(k==='b'){goma=false;marca()}});

/* ---------- estado ---------- */
const yo=Math.random().toString(36).slice(2,9);
let sala=null,codigo='',jefe=false,solo=false,jugadores=new Map(),ronda=null,reloj=0,ultimoDelJefe=0,latido=0;
const miNombre=()=>($('#nombre').value.trim()||t('Jugador','Player','Jogador')).slice(0,14);
$('#nombre').value=leer('grc-duelo-nombre')||'';
const limpioNombre=s=>String(s||'').replace(/[<>]/g,'').slice(0,14)||'?';
/* lo que llega de otros se revisa antes de usarlo */
function limpios(l){if(!Array.isArray(l))return[];let total=0;const out=[];
  for(const x of l.slice(0,400)){if(!x||!Array.isArray(x.p))continue;const p=x.p.slice(0,(5000-total)*2).map(v=>Math.max(0,Math.min(1000,+v||0)));if(p.length%2)p.pop();total+=p.length/2;
    if(p.length)out.push({c:COLORES.includes(x.c)?x.c:COLORES[0],g:Math.max(4,Math.min(160,+x.g||12)),b:x.b?1:0,p})}
  return out}

function vista(v){ /* lobby | sala | mesa */
  $('#lobby').hidden=v!=='lobby';$('#gente').hidden=v==='lobby'||solo;$('#mesa').hidden=v==='lobby';
  $('#manda').hidden=$('#bRonda').hidden=!jefe;dispatchEvent(new Event('resize'))}
function lista(){const L_=$('#lista');L_.textContent='';
  for(const[id,j]of[...jugadores].sort((a,b)=>b[1].puntos-a[1].puntos)){const f=nodo('div','jug');f.append(nodo('span',null,j.nombre+(id===yo?' ('+t('tú','you','você')+')':'')),nodo('small',null,t('Victorias: ','Wins: ','Vitórias: ')+j.puntos));L_.append(f)}
  $('#bRonda').disabled=jugadores.size<2||!!ronda}
const difundirSala=()=>{if(jefe&&sala)sala.enviar({k:'sala',j:[...jugadores].map(([id,j])=>[id,j.nombre,j.puntos]),libre:!ronda})};

function espera(){puede=false;cv.classList.add('quieto');$('#util').style.visibility='hidden';
  $('#tema').textContent=jefe?(jugadores.size<2?t('Comparte el código','Share the code','Compartilhe o código'):t('Todo listo','All set','Tudo pronto')):t('Esperando ronda','Waiting for the round','Esperando a rodada');$('#reloj').textContent='';$('#ojo').textContent=''}

/* ---------- una ronda ---------- */
function empezar(n,tema,seg){
  clearInterval(reloj);$('#fin').hidden=true;
  ronda={n,tema,fin:Date.now()+seg*1000,dibujos:new Map(),enviado:false};
  trazos=[];puntos=0;actual=null;goma=false;puede=true;pinta(cv,[]);marca();
  cv.classList.remove('quieto');$('#util').style.visibility='';$('#bListo').disabled=false;
  conIcono($('#bListo'),'check',solo?t('Juzgar','Judge','Julgar'):t('Listo','Done','Pronto'));
  $('#tema').textContent=t('Dibuja: ','Draw: ','Desenhe: ')+NOMBRE[tema];$('#ojo').textContent='';
  const tic=()=>{const s=Math.max(0,Math.ceil((ronda.fin-Date.now())/1000));$('#reloj').textContent=s+' s';$('#reloj').classList.toggle('poco',s<=10);if(!s){clearInterval(reloj);entregar()}};
  if(solo){$('#reloj').textContent='';$('#reloj').classList.remove('poco')}else{tic();reloj=setInterval(tic,250)}
  if(!solo)lista()}
function entregar(){
  if(!ronda||ronda.enviado)return;
  ronda.enviado=true;puede=false;actual=null;cv.classList.add('quieto');$('#bListo').disabled=true;
  const mio=trazos.map(x=>({c:x.c,g:x.g,b:x.b,p:x.p.slice()}));
  ronda.dibujos.set(yo,mio);
  if(solo)return resultados([yo]);
  sala.enviar({k:'dibujo',n:ronda.n,id:yo,d:mio});
  $('#ojo').textContent=t('Esperando a los demás…','Waiting for the others…','Esperando os outros…');revisar()}
$('#bListo').onclick=entregar;
/* el jefe cierra la ronda cuando llegan todos, o 6 s después de que acaba el tiempo */
function revisar(){
  if(!jefe||!ronda||ronda.cerrada)return;
  if([...jugadores.keys()].every(id=>ronda.dibujos.has(id))||Date.now()>ronda.fin+6000){
    ronda.cerrada=true;const ids=[...ronda.dibujos.keys()].filter(id=>jugadores.has(id));
    sala.enviar({k:'fin',n:ronda.n,ids});resultados(ids)}}

/* en práctica: el juez va diciendo qué ve */
let mirando=0;
function mirar(){clearTimeout(mirando);mirando=setTimeout(async()=>{
  if(!solo||!ronda||ronda.enviado)return;try{await Juez.cargar()}catch(_){return}
  const r=Juez.juzgar(trazos,ronda.tema);
  $('#ojo').textContent=!r.ve?'':r.puesto===1?t('El juez ya lo reconoce','The judge recognizes it','O juiz já reconhece'):t('El juez todavía no lo ve claro','The judge is not sure yet','O juiz ainda não tem certeza')},350)}

/* ---------- resultados ---------- */
let mostrado=[],repite=0;
async function resultados(ids){
  clearInterval(reloj);const R=ronda;if(!R)return;
  try{await Juez.cargar()}catch(_){aviso(t('No se pudo cargar el juez. Revisa tu internet.','Could not load the judge. Check your connection.','Não foi possível carregar o juiz.'));$('#bListo').disabled=false;R.enviado=false;puede=true;return}
  const r=ids.filter(id=>R.dibujos.has(id)).map(id=>({id,d:R.dibujos.get(id),p:Juez.juzgar(R.dibujos.get(id),R.tema)})).sort((a,b)=>b.p.total-a.p.total||b.p.seguro-a.p.seguro);
  const max=r.length?r[0].p.total:0,ganan=r.filter(x=>!solo&&max>0&&x.p.total===max);
  for(const g of ganan){const j=jugadores.get(g.id);if(j)j.puntos++}
  ronda=null;mostrado=r;
  const quien=id=>id===yo?miNombre():(jugadores.get(id)||{}).nombre||'?';
  $('#finT').textContent=solo?NOMBRE[R.tema].toUpperCase()+' · '+max+' / 100':!ganan.length?t('Nadie ganó esta ronda','Nobody won this round','Ninguém venceu a rodada'):ganan.length>1?t('¡Empate!','It’s a tie!','Empate!'):t('¡Gana ','Winner: ','Vence ')+quien(ganan[0].id)+(L===1?'!':'!');
  const C=$('#cuadros');C.textContent='';
  for(const x of r){const f=nodo('div','res'+(ganan.includes(x)?' gana':'')),c=document.createElement('canvas');c.width=c.height=432;pinta(c,x.d);x.cv=c;
    const dice=x.p.puesto===1?t('Reconocido','Recognized','Reconhecido'):x.p.puesto<=5?t('Casi','Almost','Quase'):NOMBRE[x.p.ve]?t('Parece: ','Looks like: ','Parece: ')+NOMBRE[x.p.ve]:t('No se reconoce','Not recognized','Não reconhecido');
    f.append(c,nodo('span',null,quien(x.id)),nodo('b',null,x.p.total+' pts'),nodo('small',null,dice),nodo('small',null,t('Parecido ','Likeness ','Semelhança ')+x.p.parecido+' · '+t('Detalle ','Detail ','Detalhe ')+x.p.detalle+' · '+t('Color ','Color ','Cor ')+x.p.color));C.append(f)}
  conIcono($('#bSeguir'),'play',solo?t('Otro tema','Another theme','Outro tema'):t('Seguir','Continue','Continuar'));
  $('#bGuardar').hidden=!r.some(x=>x.id===yo&&x.d.length);
  $('#fin').hidden=false;
  if(!solo){lista();difundirSala();espera()}}
/* extra: repetir cómo se hizo cada dibujo, trazo por trazo */
$('#bRepetir').onclick=()=>{
  cancelAnimationFrame(repite);const ini=performance.now(),dur=4000,total=mostrado.map(x=>x.d.reduce((n,s)=>n+s.p.length/2,0));
  const paso=ahora=>{const k=Math.min(1,(ahora-ini)/dur);
    mostrado.forEach((x,i)=>{pinta(x.cv,[]);const g=x.cv.getContext('2d');let quedan=Math.ceil(total[i]*k);for(const s of x.d){if(quedan<=0)break;trazo(g,s,quedan);quedan-=s.p.length/2}});
    if(k<1)repite=requestAnimationFrame(paso)};
  repite=requestAnimationFrame(paso)};
$('#bGuardar').onclick=()=>{const m=mostrado.find(x=>x.id===yo);if(!m)return;const c=document.createElement('canvas');c.width=c.height=1000;pinta(c,m.d);const a=document.createElement('a');a.download='mi-dibujo.png';a.href=c.toDataURL('image/png');a.click()};
$('#bSeguir').onclick=()=>{cancelAnimationFrame(repite);$('#fin').hidden=true;if(solo)otroTema()};

let anterior='';
const alAzar=()=>{let c;do c=TEMAS[Math.random()*TEMAS.length|0][0];while(c===anterior);return anterior=c};
const otroTema=()=>empezar(Date.now(),alAzar(),0);

/* ---------- la sala ---------- */
function recibir(m){
  if(!m||typeof m!=='object'||typeof m.k!=='string')return;
  const id=String(m.id||'').slice(0,12);
  if(jefe){
    if(m.k==='hola'&&id){
      if(!jugadores.has(id)){if(jugadores.size>=8){sala.enviar({k:'llena',para:id});return}jugadores.set(id,{nombre:limpioNombre(m.nombre),puntos:0,visto:Date.now()});aviso(jugadores.get(id).nombre+' '+t('entró','joined','entrou'));lista();if(!ronda&&$('#fin').hidden)espera()}
      else jugadores.get(id).visto=Date.now();
      difundirSala()}
    else if(m.k==='adios'&&jugadores.delete(id)){lista();difundirSala();if(ronda)revisar();else espera()}
    else if(m.k==='dibujo'&&ronda&&m.n===ronda.n&&jugadores.has(id)){ronda.dibujos.set(id,limpios(m.d));revisar()}
    return}
  if(m.k==='sala'&&Array.isArray(m.j)){
    ultimoDelJefe=Date.now();
    jugadores=new Map(m.j.slice(0,8).map(([i,n,p])=>[String(i),{nombre:limpioNombre(n),puntos:+p||0}]));
    if(jugadores.has(yo)){if($('#mesa').hidden){vista('mesa');espera();$('#codigo').textContent=codigo}lista()}}
  else if(m.k==='llena'&&m.para===yo){salir();aviso(t('La sala está llena','The room is full','A sala está cheia'))}
  else if(m.k==='ronda'&&NOMBRE[m.tema]&&jugadores.has(yo)){ultimoDelJefe=Date.now();empezar(+m.n,m.tema,Math.max(10,Math.min(90,+m.seg||60)))}
  else if(m.k==='dibujo'&&ronda&&m.n===ronda.n&&id){ronda.dibujos.set(id,limpios(m.d))}
  else if(m.k==='fin'&&ronda&&m.n===ronda.n&&Array.isArray(m.ids)){ultimoDelJefe=Date.now();const ids=m.ids.slice(0,8).map(String);if(!ronda.enviado)entregar();resultados(ids)}
  else if(m.k==='cierra'){salir();aviso(t('El creador cerró la sala','The host closed the room','O criador fechou a sala'))}}

async function abrir(cod,esJefe){
  if(sala)return;
  guardar('grc-duelo-nombre',miNombre());
  codigo=cod;jefe=esJefe;solo=false;ronda=null;jugadores=new Map();
  $('#bCrear').disabled=$('#bEntrar').disabled=true;
  const s=GRSala(cod,recibir,()=>{if(sala===s){salir();aviso(t('Se cortó la conexión','Connection lost','A conexão caiu'))}});sala=s;
  try{await s.lista}catch(_){if(sala===s){sala=null;aviso(t('No se pudo conectar. Revisa tu internet.','Could not connect. Check your internet.','Não foi possível conectar.'))}return}finally{$('#bCrear').disabled=$('#bEntrar').disabled=false}
  Juez.cargar().catch(()=>{});
  ultimoDelJefe=Date.now();
  if(jefe){jugadores.set(yo,{nombre:miNombre(),puntos:0,visto:Date.now()});$('#codigo').textContent=codigo;vista('mesa');lista();espera()}
  else{s.enviar({k:'hola',id:yo,nombre:miNombre()});aviso(t('Buscando la sala…','Looking for the room…','Procurando a sala…'))}
  let tics=0;
  latido=setInterval(()=>{
    if(jefe){for(const[id,j]of jugadores)if(id!==yo&&Date.now()-j.visto>100000){jugadores.delete(id);lista()}
      if(++tics%3===0)difundirSala();revisar()}
    else{if(++tics%4===0)s.enviar({k:'hola',id:yo,nombre:miNombre()});
      if(!jugadores.has(yo)){if(tics>8){salir();aviso(t('No hay ninguna sala con ese código','No room with that code','Não há sala com esse código'))}else s.enviar({k:'hola',id:yo,nombre:miNombre()})}
      else if(Date.now()-ultimoDelJefe>100000){salir();aviso(t('La sala se cerró','The room closed','A sala fechou'))}}},1000)}
function salir(){
  if(sala){try{sala.enviar(jefe?{k:'cierra'}:{k:'adios',id:yo})}catch(_){}const s=sala;sala=null;s.cerrar()}
  clearInterval(latido);clearInterval(reloj);ronda=null;solo=false;jefe=false;puede=false;$('#fin').hidden=true;$('#bCrear').disabled=$('#bEntrar').disabled=false;vista('lobby')}
const LETRAS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
$('#bCrear').onclick=()=>abrir([...crypto.getRandomValues(new Uint32Array(6))].map(n=>LETRAS[n%LETRAS.length]).join(''),true);
$('#bEntrar').onclick=()=>{const c=$('#cod').value.trim().toUpperCase();if(c.length!==6)return aviso(t('El código tiene 6 letras o números','The code has 6 characters','O código tem 6 caracteres'));abrir(c,false)};
$('#cod').onkeydown=e=>{if(e.key==='Enter')$('#bEntrar').click()};
$('#bCopiar').onclick=()=>navigator.clipboard.writeText(codigo).then(()=>aviso(t('Código copiado','Code copied','Código copiado')),()=>aviso(codigo));
$('#bRonda').onclick=()=>{if(!jefe||ronda||jugadores.size<2)return;const n=Date.now(),tema=alAzar(),seg=+$('#seg').value;sala.enviar({k:'ronda',n,tema,seg});empezar(n,tema,seg)};
$('#bSalir').onclick=salir;
$('#bSolo').onclick=()=>{solo=true;jefe=false;vista('mesa');conIcono($('#bListo'),'check',t('Juzgar','Judge','Julgar'));otroTema();
  Juez.cargar().catch(()=>{});let v=$('#bVolver');if(!v){v=nodo('button','rojo');v.id='bVolver';v.type='button';conIcono(v,'close',t('Salir','Leave','Sair'));v.onclick=()=>{v.remove();salir()};$('#util').append(v)}};
addEventListener('pagehide',()=>{if(sala)salir()});
marca();vista('lobby');
})();
