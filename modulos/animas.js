/* Animaciones que avisan qué pasó: vuelo a la Mochila, borrar quemando, fantasma al deshacer y ola al rellenar.
   Se apagan en 🎉 Diversión → Animaciones. */
(()=>{
const si=()=>{try{return localStorage.getItem('grc-fx-anim')!=='no'}catch(_){return true}};
const $g=id=>document.getElementById(id);
const modelador=()=>typeof rend!=='undefined'&&typeof objs!=='undefined'&&!!$g('gl');
const visible=e=>!!e&&e.getClientRects().length>0&&e.getBoundingClientRect().width>40&&!e.closest('[hidden]');
const lienzo=()=>['gl','view','cv'].map($g).find(visible);
const capa=(w,h,css)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.setAttribute('aria-hidden','true');c.style.cssText='position:fixed;pointer-events:none;z-index:40;'+(css||'');return c};
const dura=(ms,paso,fin)=>{const t0=performance.now(),f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/ms));paso(k);if(k<1)requestAnimationFrame(f);else if(fin)fin()};requestAnimationFrame(f)};

/* ---------- copiar el lienzo y comparar ---------- */
function foto(el){
  if(el.id==='gl'&&modelador())rend.render(sc,cam);
  const k=Math.min(1,900/el.width),c=document.createElement('canvas');c.width=Math.max(1,Math.round(el.width*k));c.height=Math.max(1,Math.round(el.height*k));
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(el,0,0,c.width,c.height);return c}
function fondo(el){for(let e=el;e;e=e.parentElement){const b=getComputedStyle(e).backgroundColor;const m=b.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>.5))return m.slice(0,3).map(Number)}return[19,17,23]}
/* devuelve solo los puntos de «antes» que ya no están igual */
function cambios(el,antes){
  const ahora=foto(el);if(ahora.width!==antes.width||ahora.height!==antes.height)return null;
  const w=ahora.width,h=ahora.height,caja=[1e9,1e9,-1e9,-1e9],A=antes.getContext('2d').getImageData(0,0,w,h),B=ahora.getContext('2d').getImageData(0,0,w,h).data,D=A.data,bg=fondo(el);let n=0;
  for(let i=0;i<D.length;i+=4){
    if(Math.abs(D[i]-B[i])+Math.abs(D[i+1]-B[i+1])+Math.abs(D[i+2]-B[i+2])+Math.abs(D[i+3]-B[i+3])>24){n++;const a=D[i+3]/255;for(let q=0;q<3;q++)D[i+q]=D[i+q]*a+bg[q]*(1-a);D[i+3]=255;const px=(i/4)%w,py=(i/4/w)|0;if(px<caja[0])caja[0]=px;if(py<caja[1])caja[1]=py;if(px>caja[2])caja[2]=px;if(py>caja[3])caja[3]=py}else D[i+3]=0}
  if(n<12)return null;const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(A,0,0);return{img:c,caja}}
function encima(el){const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();
  const c=capa(1,1,'left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px');
  c.style.clipPath='inset('+Math.max(0,p.top-r.top)+'px '+Math.max(0,r.right-p.right)+'px '+Math.max(0,r.bottom-p.bottom)+'px '+Math.max(0,p.left-r.left)+'px)';return{c,r}}
/* espera a que la herramienta termine de dibujar el cambio */
const cuando=(el,antes,hacer,intentos=3)=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const d=cambios(el,antes);if(d)hacer(d);else if(intentos)setTimeout(()=>cuando(el,antes,hacer,intentos-1),70)}));

/* 🌊 ola de color: lo nuevo se destapa desde el clic */
function ola(el,antes,px,py){cuando(el,antes,({img,caja})=>{
  const{c,r}=encima(el);c.width=img.width;c.height=img.height;c.className='gra-ola';const x=c.getContext('2d');
  const ox=(px-r.left)/r.width*c.width,oy=(py-r.top)/r.height*c.height,max=Math.hypot(Math.max(Math.abs(ox-caja[0]),Math.abs(ox-caja[2])),Math.max(Math.abs(oy-caja[1]),Math.abs(oy-caja[3])))+4;x.drawImage(img,0,0);document.body.appendChild(c);
  dura(560,k=>{const R=max*(k*.75+k*k*.25);x.globalCompositeOperation='source-over';x.clearRect(0,0,c.width,c.height);x.drawImage(img,0,0);
    x.globalCompositeOperation='destination-out';x.beginPath();x.arc(ox,oy,R,0,7);x.fill();
    x.globalCompositeOperation='source-atop';x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=14;x.beginPath();x.arc(ox,oy,R+7,0,7);x.stroke()},()=>c.remove())})}

/* ⏪ fantasma: lo que se deshizo brilla y vuelve a su sitio */
function fantasma(el,antes,redo){cuando(el,antes,({img})=>{
  const{c}=encima(el);c.width=img.width;c.height=img.height;c.className='gra-fantasma';const x=c.getContext('2d'),color=redo?'#8fdcc2':'#b9a6f2';
  const t=document.createElement('canvas');t.width=img.width;t.height=img.height;const y=t.getContext('2d');y.drawImage(img,0,0);y.globalCompositeOperation='source-atop';y.globalAlpha=.6;y.fillStyle=color;y.fillRect(0,0,t.width,t.height);
  c.style.filter='drop-shadow(0 0 9px '+color+')';document.body.appendChild(c);
  dura(650,k=>{const e=1-Math.pow(1-k,3);x.clearRect(0,0,c.width,c.height);x.globalAlpha=1-k*k;x.drawImage(t,0,0);c.style.transform='translate('+((redo?-1:1)*(1-e)*18)+'px,'+(-(1-e)*10)+'px) scale('+(1+(1-e)*.035)+')'},()=>c.remove())})}

/* 🔥 borrar quemando (Modelador 3D) */
const quemados=new Set();
function copia(o){o.mesh.updateMatrixWorld(true);return{id:o.id,geo:o.mesh.geometry.clone(),mats:[].concat(o.mesh.material).map(m=>m.clone()),varios:Array.isArray(o.mesh.material),pos:o.mesh.position.clone()}}
function fuego(piezas,alReves,fin){
  rend.localClippingEnabled=true;const chispas=[],c=capa(innerWidth,innerHeight,'left:0;top:0');c.className='gra-fuego';document.body.appendChild(c);const x=c.getContext('2d');
  const L=piezas.map(p=>{p.geo.computeBoundingBox();const bb=p.geo.boundingBox,lo=bb.min.y+p.pos.y,hi=bb.max.y+p.pos.y;
    const sobre=new THREE.Plane(new THREE.Vector3(0,1,0),-lo),bajo=new THREE.Plane(new THREE.Vector3(0,-1,0),lo);
    p.mats.forEach(m=>{m.clippingPlanes=[sobre]});const a=new THREE.Mesh(p.geo,p.varios?p.mats:p.mats[0]);
    const borde=new THREE.MeshBasicMaterial({color:0xff8a1f,side:THREE.DoubleSide,clippingPlanes:[sobre,bajo]}),b=new THREE.Mesh(p.geo,borde);
    a.position.copy(p.pos);b.position.copy(p.pos);sc.add(a,b);
    const at=p.geo.getAttribute('position'),pts=[];for(let i=0;i<at.count;i+=Math.max(1,Math.floor(at.count/300)))pts.push(new THREE.Vector3(at.getX(i),at.getY(i),at.getZ(i)).add(p.pos));
    for(const q of bb?[bb.min.x,(bb.min.x+bb.max.x)/2,bb.max.x]:[])for(const z of[bb.min.z,bb.max.z])pts.push(new THREE.Vector3(q+p.pos.x,lo,z+p.pos.z));
    return{a,b,borde,sobre,bajo,lo,hi,pts,geo:p.geo,mats:p.mats}});
  const DUR=850;let antes=0;
  const t0=performance.now(),cuadro=t=>{const k=Math.max(0,(t-t0)/DUR),q=Math.min(1,k),h=alReves?1-q:q,r=$g('gl').getBoundingClientRect();
    for(const p of L){const y=p.lo+(p.hi-p.lo+.02)*h,grosor=Math.max(.05,(p.hi-p.lo)*.09);p.sobre.constant=-y;p.bajo.constant=y+grosor;
      if(k<1&&t-antes>14)for(let n=0;n<7;n++){const v=p.pts[Math.floor(Math.random()*p.pts.length)].clone();v.y=y+Math.random()*grosor;v.x+=(Math.random()-.5)*.12;const s=v.project(cam);if(s.z>1)continue;
        chispas.push({x:r.left+(s.x+1)/2*r.width,y:r.top+(1-s.y)/2*r.height,vx:(Math.random()-.5)*1.4,vy:-1-Math.random()*2.2,v:1,s:5+Math.random()*11})}}
    antes=t;wake();x.clearRect(0,0,c.width,c.height);x.globalCompositeOperation='lighter';
    for(let i=chispas.length-1;i>=0;i--){const s=chispas[i];s.x+=s.vx;s.y+=s.vy;s.v-=.035;if(s.v<=0){chispas.splice(i,1);continue}
      x.fillStyle='hsla('+(8+s.v*42)+',100%,'+(45+s.v*22)+'%,'+s.v*.75+')';x.beginPath();x.arc(s.x,s.y,s.s*s.v,0,7);x.fill()}
    if(k<1||chispas.length)return requestAnimationFrame(cuadro);
    for(const p of L){sc.remove(p.a,p.b);p.geo.dispose();p.borde.dispose();p.mats.forEach(m=>m.dispose())}c.remove();wake();if(fin)fin()};
  requestAnimationFrame(cuadro)}
function alBorrar(){
  const b=$g('bDel');if(!b||!modelador())return;const borrar=b.onclick;
  b.onclick=function(e){if(!si())return borrar.call(this,e);
    const antes=objs.filter(o=>!o.hidden).map(copia);borrar.call(this,e);
    const idos=antes.filter(p=>!objs.some(o=>o.id===p.id));antes.filter(p=>!idos.includes(p)).forEach(p=>{p.geo.dispose();p.mats.forEach(m=>m.dispose())});
    if(idos.length){idos.forEach(p=>quemados.add(p.id));fuego(idos,false)}}}
/* al deshacer un borrado, las llamas regresan y lo reconstruyen */
function reconstruir(vueltos){
  const piezas=vueltos.map(copia);vueltos.forEach(o=>{o.mesh.visible=false;quemados.delete(o.id)});
  fuego(piezas,true,()=>{for(const p of piezas){const o=objs.find(q=>q.id===p.id);if(o)o.mesh.visible=!o.hidden}wake()})}

/* 🎒 vuelo a la Mochila */
function mochila(img){
  if(!si())return;const destino=[$g('gm-btn'),$g('btnTpl')].find(e=>e&&e.getClientRects().length);if(!destino)return;
  const k=Math.min(1,260/Math.max(img.width,img.height)),w=Math.max(24,img.width*k),h=Math.max(24,img.height*k),c=capa(img.width,img.height,'z-index:2147482000;left:0;top:0;width:'+w+'px;height:'+h+'px;filter:drop-shadow(0 0 14px #f7b98b)');
  c.className='gra-vuelo';c.getContext('2d').drawImage(img,0,0);document.body.appendChild(c);
  const d=destino.getBoundingClientRect(),x0=innerWidth/2,y0=innerHeight/2,x1=d.left+d.width/2,y1=d.top+d.height/2;
  destino.animate([{transform:'scale(1)'},{transform:'scale(1.25) rotate(-6deg)'}],{duration:250,delay:500,fill:'forwards'});
  dura(780,t=>{const e=t<.25?0:Math.pow((t-.25)/.75,2),s=t<.25?.6+Math.sin(t/.25*Math.PI/2)*.45:1.05-e*.97;
      const x=x0+(x1-x0)*e,y=y0+(y1-y0)*e-Math.sin(e*Math.PI)*140;c.style.transform='translate('+(x-w/2)+'px,'+(y-h/2)+'px) scale('+s+') rotate('+e*220+'deg)'},
    ()=>{c.remove();destino.getAnimations().forEach(a=>a.cancel());
      destino.animate([{transform:'scale(1.3,.8)'},{transform:'scale(.9,1.15)'},{transform:'scale(1)'}],{duration:380,easing:'ease-out'});
      if(window.GRChispa&&GRChispa.lanzar)GRChispa.lanzar(x1,y1+8,26,'#f7b98b',1.2)})}

/* ---------- escuchar deshacer y rellenar ---------- */
function antesDeDeshacer(redo){
  if(!si())return;const el=lienzo(),ed=$g('ed');if(!el||(ed&&visible(ed)))return;
  const ids=modelador()?new Set(objs.map(o=>o.id)):null,antes=foto(el);
  if(ids){setTimeout(()=>{const v=objs.filter(o=>!ids.has(o.id)&&quemados.has(o.id));if(v.length)reconstruir(v);else fantasma(el,antes,redo)},0)}
  else fantasma(el,antes,redo)}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#btnUndo,#btnRedo,#bUndo,#bRedo');if(b&&!b.disabled)antesDeDeshacer(/redo/i.test(b.id))},true);
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='z'||k==='y')antesDeDeshacer(k==='y'||e.shiftKey)},true);
function rellenando(el){
  if(el.id==='gl')return typeof tool!=='undefined'&&tool==='paint'&&(!!brush||(window.GRPincel&&GRPincel.modo==='llenar'));
  if(el.id==='view'){const b=$g('toolFill');return!!b&&b.getAttribute('aria-pressed')==='true'}
  return el.id==='cv'&&!!$g('t_fill')&&typeof tool!=='undefined'&&tool==='fill'}
addEventListener('pointerdown',e=>{const el=e.target;if(e.button!==0||!el||!['gl','view','cv'].includes(el.id)||!si()||!rellenando(el))return;ola(el,foto(el),e.clientX,e.clientY)},true);

if(document.readyState==='complete')alBorrar();else addEventListener('load',alBorrar);
window.GRAnima={mochila,ola,fantasma,si};
})();
