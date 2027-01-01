/* Seguir camino (Animador): dibujas una línea y la capa (o su grupo) la recorre sola, un frame tras otro. */
(()=>{
const A=window.GRApp;if(!A)return;
const en=(document.documentElement.lang||'es').startsWith('en'),t=(es,i)=>en?i:es;
const st=document.createElement('style');st.textContent=`
#gr-cam-v{position:fixed;z-index:45;cursor:crosshair;touch-action:none}
#gr-cam{position:fixed;z-index:46;left:50%;top:92px;translate:-50% 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;padding:8px 10px;background:#24212b;border:2px solid #0b0a0e;border-radius:12px;color:#f3f1f8;font:700 13px Inter,system-ui,sans-serif;box-shadow:0 10px 30px #000a}
#gr-cam button,#gr-cam select{font:700 12px Inter,system-ui,sans-serif;color:#f3f1f8;background:#35303f;border:1px solid #0b0a0e;border-radius:8px;padding:7px 10px;cursor:pointer}
#gr-cam button[aria-pressed=true]{background:#b9a6f2;color:#111}#gr-cam .ok{background:#8fdcc2;color:#111}#gr-cam .ok:disabled{opacity:.45}`;document.head.appendChild(st);
let lienzo=null,barra=null,pts=[],gira=false,salta=false;
function cerrar(){if(lienzo)lienzo.remove();if(barra)barra.remove();lienzo=barra=null;pts=[];removeEventListener('keydown',esc,true)}
const esc=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();cerrar()}};
/* caja del dibujo (ya con sus poses) de las capas que se van a mover */
function caja(capas){const c=document.createElement('canvas');c.width=A.W;c.height=A.H;const x=c.getContext('2d',{willReadFrequently:true});
  for(const l of capas){const m=A.layerM(l,A.frame());x.setTransform(...m);x.drawImage(l.canvas,0,0)}
  const d=x.getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<c.height;y+=2)for(let i=0;i<c.width;i+=2)if(d[(y*c.width+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}
  return x1<0?null:{x:(x0+x1)/2,y:(y0+y1)/2}}
function objetivo(){const l=A.active();if(!l)return null;const g=A.groupOfKey(l.key),f=A.frame();return{l,g,capas:g?f.layers.filter(q=>g.keys.includes(q.key)):[l]}}
/* puntos repartidos a la misma distancia */
function repartir(p,n){const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y));const T=L[L.length-1],out=[];
  for(let k=0;k<n;k++){const d=n>1?T*k/(n-1):0;let i=1;while(i<p.length-1&&L[i]<d)i++;const s=(d-L[i-1])/(L[i]-L[i-1]||1);out.push({x:p[i-1].x+(p[i].x-p[i-1].x)*s,y:p[i-1].y+(p[i].y-p[i-1].y)*s,a:Math.atan2(p[i].y-p[i-1].y,p[i].x-p[i-1].x),d})}
  return out}
function aplicar(n){
  const o=objetivo();if(!o||pts.length<2)return;const c=caja(o.capas);if(!c){A.toast(t('Esa capa está vacía.','That layer is empty.'));return}
  if(!A.puedo())return;
  if(window.GRTiempo)GRTiempo.guardar(t('Antes de Camino','Before Path'));
  const ruta=repartir(pts,n);A.prepararFrames(n);
  const clave=o.l.key,piv=o.g?{px:o.g.px,py:o.g.py}:(A.rig.parts[clave]=A.rig.parts[clave]||{px:c.x,py:c.y});
  /* c ya incluye la pose de este frame: se busca dónde está el centro sin pose */
  const f0=A.frame(),actual=o.g?f0.gt[o.g.id]:o.l.t,libre=actual?A.mApply(A.mInv(A.poseM(actual,piv)),c):c;
  ruta.forEach((q,i)=>{const f=A.frames[A.fi+i];let r=0;if(gira){r=q.a-ruta[0].a;r=Math.atan2(Math.sin(r),Math.cos(r))}
    const hop=salta?-Math.abs(Math.sin(q.d/55))*34:0,co=Math.cos(r),si=Math.sin(r),dx=libre.x-piv.px,dy=libre.y-piv.py;
    const pose={x:q.x-piv.px-(co*dx-si*dy),y:q.y+hop-piv.py-(si*dx+co*dy),r};
    if(o.g)f.gt[o.g.id]=pose;else{const l=f.layers.find(l=>l.key===clave);if(l)l.t=pose}});
  cerrar();A.listo();A.toast(t('🛤️ Listo: '+n+' frames. Dale Reproducir.','🛤️ Done: '+n+' frames. Press Play.'))}
function abrir(){
  if(lienzo)return cerrar();
  A.asentar();const o=objetivo();if(!o)return;
  const r=A.view.getBoundingClientRect();lienzo=document.createElement('canvas');lienzo.id='gr-cam-v';lienzo.width=r.width;lienzo.height=r.height;lienzo.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
  barra=document.createElement('div');barra.id='gr-cam';
  const nombre=document.createElement('span');nombre.textContent='🛤️ '+(o.g?o.g.name:o.l.name);
  const sel=document.createElement('select');for(const n of[8,12,24,36,48]){const q=document.createElement('option');q.value=n;q.textContent=n+' frames';sel.appendChild(q)}sel.value='24';
  const alterna=(texto,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=texto;b.setAttribute('aria-pressed','false');b.onclick=()=>{b.setAttribute('aria-pressed',String(fn()))};return b};
  const ok=document.createElement('button');ok.type='button';ok.className='ok';ok.textContent=t('✔ Crear','✔ Create');ok.disabled=true;ok.onclick=()=>aplicar(+sel.value);
  const no=document.createElement('button');no.type='button';no.textContent=t('✕ Cerrar','✕ Close');no.onclick=cerrar;
  barra.append(nombre,sel,alterna(t('↻ Girar','↻ Rotate'),()=>gira=!gira),alterna(t('🦘 Saltitos','🦘 Hops'),()=>salta=!salta),ok,no);gira=salta=false;
  document.body.append(lienzo,barra);addEventListener('keydown',esc,true);
  const x=lienzo.getContext('2d');let on=false;const k=()=>A.W/lienzo.getBoundingClientRect().width;
  const pinta=()=>{x.clearRect(0,0,lienzo.width,lienzo.height);if(pts.length<2)return;const s=1/k();x.strokeStyle='#7c5cff';x.lineWidth=4;x.lineCap=x.lineJoin='round';x.setLineDash([10,9]);x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p.x*s,p.y*s));x.stroke();x.setLineDash([]);
    for(const[p,col]of[[pts[0],'#2fbf71'],[pts[pts.length-1],'#ff4d6d']]){x.fillStyle=col;x.beginPath();x.arc(p.x*s,p.y*s,8,0,7);x.fill()}};
  const pos=e=>{const b=lienzo.getBoundingClientRect();return{x:(e.clientX-b.left)*k(),y:(e.clientY-b.top)*k()}};
  lienzo.onpointerdown=e=>{on=true;pts=[pos(e)];lienzo.setPointerCapture(e.pointerId);pinta()};
  lienzo.onpointermove=e=>{if(!on)return;const p=pos(e),u=pts[pts.length-1];if(Math.hypot(p.x-u.x,p.y-u.y)>8){pts.push(p);pinta()}};
  lienzo.onpointerup=()=>{on=false;ok.disabled=pts.length<2}}
const ref=document.getElementById('toolImg');
if(ref){const b=ref.cloneNode(false);b.id='toolPath';b.removeAttribute('aria-pressed');b.title=t('Seguir camino','Follow path');b.innerHTML='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19c2-9 7 1 10-6s4-6 6-8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><circle cx="4" cy="19" r="2.4"/><circle cx="20" cy="5" r="2.4"/></svg><span class="t">'+t('Camino','Path')+'</span>';b.onclick=abrir;ref.before(b)}
window.GRCamino={abrir,cerrar,aplicar,poner:p=>{pts=p}};
})();
