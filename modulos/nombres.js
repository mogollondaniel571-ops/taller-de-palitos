/* Game Resources Creator: nombres de las piezas en la lista, y menús para despejar la pantalla. */
(function(){
'use strict';
const ES={Torso:'Torso',Head:'Cabeza',LowerTorso:'Cadera',UpperTorso:'Pecho',HumanoidRootPart:'Raíz'};
for(const[side,f,m]of[['Right','derecha','derecho'],['Left','izquierda','izquierdo']]){
  ES[side+' Arm']='Brazo '+m;ES[side+' Leg']='Pierna '+f;ES[side+'UpperArm']='Brazo '+m;ES[side+'LowerArm']='Antebrazo '+m;ES[side+'Hand']='Mano '+f;
  ES[side+'UpperLeg']='Muslo '+m;ES[side+'LowerLeg']='Pierna '+f;ES[side+'Foot']='Pie '+m}
const vol=b=>b.s[0]*b.s[1]*b.s[2];
const peers=o=>o.rig?objs.filter(q=>q.rig&&q.rig.k===o.rig.k):o.g?objs.filter(q=>q.g===o.g):[o];
/* adivina qué es una pieza por su sitio respecto a la más grande (el personaje mira hacia +Z) */
function guess(o,L){const B=new Map(L.map(q=>[q,boxOf([q])])),main=L.reduce((a,q)=>vol(B.get(q))>vol(B.get(a))?q:a),M=B.get(main),b=B.get(o);
  const rel=q=>[0,1,2].map(i=>(B.get(q).c[i]-M.c[i])/Math.max(.05,M.s[i]));const[x,y,z]=rel(o);
  const low=L.filter(q=>q!==main&&rel(q)[1]<-.45),sides=L.filter(q=>q!==main&&Math.abs(rel(q)[0])>.5&&rel(q)[1]>-.4),top=L.filter(q=>q!==main&&rel(q)[1]>.45&&Math.abs(rel(q)[0])<.45);
  const creature=!!o.rig||(low.length>=2&&sides.length>=2&&top.length>=1);
  const side=(m)=>x<-.12?' derech'+m:x>.12?' izquierd'+m:'';
  if(creature){if(o===main)return'Cuerpo';
    if(low.includes(o))return low.length>=4?'Pata '+(z>.05?'delantera':'trasera')+side('a'):'Pierna'+side('a');
    if(y>.3&&vol(b)>vol(M)*.04&&(top.includes(o)||Math.abs(z)>.35||Math.abs(x)>.35))return'Cabeza';
    if(Math.max(...b.s)>Math.min(...b.s)*2.2&&(Math.abs(z)>.5||Math.abs(x)>.5)&&y>=-.2&&Math.min(...b.s)<M.s[1]*.35&&(low.length>=4))return'Cola';
    if(Math.abs(x)>.4)return'Brazo'+side('o')}
  /* muebles y objetos: patas delgadas debajo y respaldo detrás y arriba */
  const thin=Math.min(b.s[0],b.s[2]);
  if(o!==main&&low.length>=3&&low.includes(o)&&b.s[1]>thin*2)return'Pata '+(z>.05?'delantera':'trasera')+side('a');
  if(o!==main&&low.length>=3&&y>.45&&z<-.2&&b.s[0]>b.s[2]*2)return'Respaldo';
  const what=NAMES[o.type]||'Pieza';if(o===main)return what+' principal';
  const where=[y>.3?'arriba':y<-.3?'abajo':'',x<-.3?'izquierda':x>.3?'derecha':'',z>.3?'al frente':z<-.3?'atrás':''].filter(Boolean).join(' ');
  return what+(where?' '+where:' del medio')}
function base(o){if(o.nm)return o.nm;if(o.rig&&o.rig.acc)return o.rig.acc.name;const r=o.rig&&ES[o.rig.n];if(r)return r;const L=peers(o);if(L.length<2)return (NAMES[o.type]||'Pieza')+' '+COUNT(o);return guess(o,L)}
function name(o){const n=base(o);if(o.nm||o.rig&&(o.rig.acc||ES[o.rig.n]))return n;const same=peers(o).filter(q=>!q.nm&&base(q)===n);return same.length>1?n+' '+(same.indexOf(o)+1):n}
function rename(o){const n=prompt('Nombre de la pieza (déjalo vacío para que lo adivine)',name(o));if(n===null)return;if(n.trim())o.nm=n.trim().slice(0,30);else delete o.nm;refresh();commit()}

/* ---------- pantalla despejada: una sola fila y el resto en menús ---------- */
function init(){const $g=id=>document.getElementById(id),bar=$g('tbar'),views=$g('views'),rail=document.querySelector('.rail');
  const st=document.createElement('style');st.textContent=
  /* arriba no queda nada flotando: todo vive en la barra de colores de la izquierda */
  '#tbar{display:none!important}#views,#tmore{display:none!important}#views.show,#tmore.show{display:grid!important}'+
  '#views.show,#tmore{position:fixed;z-index:57;left:150px;top:62px;right:auto;transform:none;grid-template-columns:1fr 1fr;gap:5px;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:8px;width:220px;overflow:visible}'+
  '.rail [hidden]{display:none!important}.rb i{font-style:normal;font-size:15px;line-height:1.1;color:#111}.rb small{white-space:nowrap}#tpan{top:64px}'+
  '#tmore .rb{width:100%}.rail .rb.more.on{background:#d9ccff!important}'+
  /* mientras se hacen grietas o huesos, lo que no toca queda apagado */
  'body.mgr .rail .rb.top:not(#tCrack):not(#tView),body.mbn .rail .rb.top:not(#tBones):not(#tView){opacity:.35;pointer-events:none}'+
  '@media(min-width:821px){.rail{width:144px;display:grid;grid-template-columns:66px 66px;grid-auto-flow:row dense;grid-auto-rows:max-content;justify-content:center;align-content:start;gap:2px}.rail .rcap,.rail .rsep{display:none}'+
  '.rail .rb{grid-column:1;height:clamp(29px,calc((100vh - 62px)/18 - 2px),48px);gap:1px}.rail .rb.top{grid-column:2}'+
  '#tlBar,#grPan,#hsPan,#rbPan,#mkPanel,#tpan{left:150px!important}}'+
  '@media(max-width:820px){.it{flex-wrap:wrap;justify-content:flex-end}.it span{flex:1 1 calc(100% - 30px)!important;overflow-wrap:normal!important}.it.in{margin-left:6px}#views.show,#tmore{left:84px}}'+
  '.it .rn{display:none!important}.it.sel .rn,.it:hover .rn{display:inline-block!important}.it span{white-space:normal!important;line-height:1.2;min-width:0;overflow-wrap:anywhere}';
  document.head.appendChild(st);
  const pop=document.createElement('div');pop.id='tmore';document.body.appendChild(pop);
  const mk=(id,t,title)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.title=title;return b};
  const vb=mk('tView','👁 Vista','Cambiar la vista de la cámara'),mb=mk('tMore','🧰 Más','Crear, rigs, huesos, grietas y más herramientas');mb.classList.add('rb','more');
  const color={tChat:'gr',tRigs:'or',tBones:'or',tEquip:'or',tPlay:'gr',tText:'or',tFx:'gr',tCar:'or',tPiv:'pk',tCrack:'pk',tMag:'gr',tRep:'gr'},short={'Punto de giro':'Punto giro','Desbloquear todo':'Desbloq.'};
  const first=['tChat','tText','tFx','tRigs','tBones','tEquip','tCar','tPlay','tPiv','tCrack'],have=[...bar.children].map(b=>b.id);
  const ids=['tView',...first.filter(id=>have.includes(id)),...have.filter(id=>!first.includes(id))],el={tView:vb};for(const id of have)el[id]=$g(id);
  /* «📍 Punto de giro» → icono arriba y nombre abajo, como los demás botones */
  const dress=b=>{if(b.querySelector('small'))return;const t=b.textContent.replace('▾','').trim(),n=t.indexOf(' '),name=t.slice(n+1);
    const i=document.createElement('i'),sm=document.createElement('small');i.textContent=t.slice(0,n);sm.textContent=short[name]||name;b.textContent='';b.append(i,sm);b.setAttribute('aria-label',name)};
  dress(mb);
  for(const id of ids){const b=el[id];b.classList.add('rb','top');if(color[id])b.classList.add(color[id]);b.style.cssText='';dress(b);new MutationObserver(()=>dress(b)).observe(b,{childList:true})}
  /* en el celular la barra es de una sola columna: Vista a la vista y lo demás en «Más» */
  const narrow=matchMedia('(max-width:820px)'),place=()=>{closeAll();if(narrow.matches){rail.prepend(vb,mb);for(const id of ids)if(id!=='tView')pop.appendChild(el[id])}else{mb.remove();for(const id of ids)rail.appendChild(el[id])}};
  const closeAll=()=>{pop.classList.remove('show');views.classList.remove('show');vb.classList.remove('on');mb.classList.remove('on')};
  const flip=(box,b)=>{const v=!box.classList.contains('show');closeAll();if(!v)return;box.classList.add('show');b.classList.add('on');
    box.style.top=Math.max(56,Math.min(b.getBoundingClientRect().top,innerHeight-box.offsetHeight-8))+'px'};
  vb.onclick=()=>flip(views,vb);mb.onclick=()=>flip(pop,mb);
  narrow.addEventListener('change',place);place();
  const mode=()=>{document.body.classList.toggle('mgr',bar.classList.contains('gr'));document.body.classList.toggle('mbn',bar.classList.contains('bn'))};
  new MutationObserver(mode).observe(bar,{attributes:true,attributeFilter:['class']});
  addEventListener('click',e=>{const b=e.target.closest('button');if(b===vb||b===mb)return;if(e.target.closest('#tmore button,#views button')||!e.target.closest('#tmore,#views'))closeAll()});
  addEventListener('pointerdown',e=>{if(!e.target.closest('#tmore,#views,#tView,#tMore'))closeAll()},true);
}
window.GRName={name,rename,init};
})();
