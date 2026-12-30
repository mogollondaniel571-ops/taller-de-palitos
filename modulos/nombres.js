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
function base(o){if(o.nm)return o.nm;const r=o.rig&&ES[o.rig.n];if(r)return r;const L=peers(o);if(L.length<2)return (NAMES[o.type]||'Pieza')+' '+COUNT(o);return guess(o,L)}
function name(o){const n=base(o);if(o.nm||o.rig&&ES[o.rig.n])return n;const same=peers(o).filter(q=>!q.nm&&base(q)===n);return same.length>1?n+' '+(same.indexOf(o)+1):n}
function rename(o){const n=prompt('Nombre de la pieza (déjalo vacío para que lo adivine)',name(o));if(n===null)return;if(n.trim())o.nm=n.trim().slice(0,30);else delete o.nm;refresh();commit()}

/* ---------- pantalla despejada: una sola fila y el resto en menús ---------- */
function init(){const $g=id=>document.getElementById(id),bar=$g('tbar'),views=$g('views');
  const st=document.createElement('style');st.textContent=
  '#tbar{top:62px!important;flex-wrap:nowrap!important;max-width:calc(100% - 250px)}#tbar.gr{display:none}#tbar.bn #tView,#tbar.bn #tMore{display:none}#tbar button[hidden]{display:none!important}#tbar button{white-space:nowrap}.it .rn{display:none!important}.it.sel .rn,.it:hover .rn{display:inline-block!important}.it span{white-space:normal!important;line-height:1.2;min-width:0;overflow-wrap:anywhere}'+
  '#views,#tmore{display:none!important}#views.show,#tmore.show{display:grid!important}'+
  '#views.show,#tmore{position:fixed;z-index:57;top:108px;left:calc(50% - 81px);transform:translateX(-50%);grid-template-columns:1fr 1fr;gap:5px;background:#24212b;border:1px solid #3a3546;border-radius:12px;padding:8px;width:260px;right:auto}'+
  '#tmore button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:8px;cursor:pointer;margin:0;width:auto;height:auto;text-align:left}#tmore button.on{background:#b9a6f2;color:#111}#tmore button[hidden]{display:none}'+
  '#tbar #tMore.has{background:#b9a6f2;color:#111}#tpan{top:110px}'+
  '@media(max-width:820px){#tbar{left:82px!important;right:auto;transform:none!important;flex-wrap:wrap!important;max-width:calc(100% - 262px)}#tbar button{padding:6px 8px}.it{flex-wrap:wrap;justify-content:flex-end}.it span{flex:1 1 calc(100% - 30px)!important;overflow-wrap:normal!important}.it.in{margin-left:6px}#views.show,#tmore{left:50%;top:106px}}';
  document.head.appendChild(st);
  const pop=document.createElement('div');pop.id='tmore';document.body.appendChild(pop);
  const mk=(id,t,title)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.title=title;return b};
  const vb=mk('tView','👁 Vista ▾','Cambiar la vista de la cámara'),mb=mk('tMore','🧰 Más ▾','Varios, agrupar, punto de giro, imán, repetir, portada, bloquear y grietas');
  const stay=['tChat','tRigs','tBones'];for(const b of[...bar.children])if(!stay.includes(b.id))pop.appendChild(b);
  bar.prepend(vb);bar.appendChild(mb);
  /* en el celular todo va dentro de «Más» para no tapar el dibujo ni las pestañas */
  const narrow=matchMedia('(max-width:820px)'),place=()=>{if(narrow.matches)stay.slice().reverse().forEach(id=>pop.prepend($g(id)));else stay.forEach(id=>bar.insertBefore($g(id),mb))};
  narrow.addEventListener('change',place);place();
  const extras=[...pop.children].map(b=>b.id).filter(id=>!stay.includes(id)),order=['tPiv','tCrack',...extras.filter(id=>id!=='tPiv'&&id!=='tCrack')].filter(id=>$g(id));
  let pend=0;const fit=()=>{pend=0;for(const id of extras)pop.appendChild($g(id));mb.hidden=false;if(narrow.matches||bar.classList.contains('bn')||bar.classList.contains('gr'))return;
    const room=innerWidth-78-248-24;for(const id of order){const b=$g(id);bar.insertBefore(b,mb);if(bar.scrollWidth>room){pop.appendChild(b);break}}
    mb.hidden=![...pop.children].some(b=>!b.hidden)};
  const later=()=>{if(!pend)pend=requestAnimationFrame(fit)};
  addEventListener('resize',later);narrow.addEventListener('change',later);
  const ob=new MutationObserver(later);for(const id of extras)ob.observe($g(id),{attributes:true,attributeFilter:['hidden'],childList:true,characterData:true,subtree:true});
  ob.observe(bar,{attributes:true,attributeFilter:['class']});later();
  const closeAll=()=>{pop.classList.remove('show');views.classList.remove('show')};
  const flip=el=>{const v=!el.classList.contains('show');closeAll();el.classList.toggle('show',v)};
  vb.onclick=()=>flip(views);mb.onclick=()=>flip(pop);
  addEventListener('click',e=>{if(e.target===vb||e.target===mb)return;if(e.target.closest('#tmore button,#views button')||!e.target.closest('#tmore,#views'))closeAll();
    setTimeout(()=>mb.classList.toggle('has',!!pop.querySelector('button.on')),0)});
  addEventListener('pointerdown',e=>{if(!e.target.closest('#tmore,#views,#tView,#tMore'))closeAll()},true);
}
window.GRName={name,rename,init};
})();
