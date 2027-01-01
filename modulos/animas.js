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
  if(window.GRBoom&&GRBoom.reciente())return;
  const{c}=encima(el);c.width=img.width;c.height=img.height;c.className='gra-fantasma';const x=c.getContext('2d'),color=redo?'#8fdcc2':'#b9a6f2';
  const t=document.createElement('canvas');t.width=img.width;t.height=img.height;const y=t.getContext('2d');y.drawImage(img,0,0);y.globalCompositeOperation='source-atop';y.globalAlpha=.6;y.fillStyle=color;y.fillRect(0,0,t.width,t.height);
  c.style.filter='drop-shadow(0 0 9px '+color+')';document.body.appendChild(c);
  dura(650,k=>{const e=1-Math.pow(1-k,3);x.clearRect(0,0,c.width,c.height);x.globalAlpha=1-k*k;x.drawImage(t,0,0);c.style.transform='translate('+((redo?-1:1)*(1-e)*18)+'px,'+(-(1-e)*10)+'px) scale('+(1+(1-e)*.035)+')'},()=>c.remove())})}

/* 🔥 borrar quemando (Modelador 3D) */
const quemados=new Set();
function copia(o){o.mesh.updateMatrixWorld(true);return{id:o.id,geo:o.mesh.geometry.clone(),mats:[].concat(o.mesh.material).map(m=>m.clone()),varios:Array.isArray(o.mesh.material),pos:o.mesh.position.clone()}}
/* dibujos de llama, brillo y humo hechos una sola vez */
let SP=null;
function sprites(){
  if(SP)return SP;
  const lienzo=(w,h,dib)=>{const c=document.createElement('canvas');c.width=w;c.height=h;dib(c.getContext('2d'),w,h);return c};
  /* lengua de fuego: punta arriba, base redonda y difusa */
  const llama=(c1,c2,c3)=>lienzo(64,128,x=>{x.filter='blur(3px)';
    const g=x.createRadialGradient(32,92,2,32,80,60);g.addColorStop(0,c1);g.addColorStop(.42,c2);g.addColorStop(1,c3);x.fillStyle=g;
    x.beginPath();x.moveTo(32,6);x.bezierCurveTo(36,40,58,58,56,88);x.bezierCurveTo(54,126,10,126,8,88);x.bezierCurveTo(6,62,22,52,24,34);x.bezierCurveTo(26,44,32,46,34,42);x.bezierCurveTo(36,30,30,20,32,6);x.fill()});
  const bola=(a,b)=>lienzo(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,64,64)});
  return SP={fuera:llama('rgba(255,150,30,.95)','rgba(228,62,8,.75)','rgba(140,10,0,0)'),
    medio:llama('rgba(255,225,90,.95)','rgba(255,130,10,.8)','rgba(220,50,0,0)'),
    centro:llama('rgba(255,255,245,1)','rgba(255,220,110,.75)','rgba(255,140,0,0)'),
    brillo:bola('rgba(255,140,30,.55)','rgba(255,90,0,0)'),humo:bola('rgba(70,62,70,.55)','rgba(40,36,44,0)')}}
/* el material se deshace con un borde irregular que se carboniza y queda al rojo vivo */
function quemable(m,U){
  const k=m.clone();
  k.onBeforeCompile=s=>{s.uniforms.uH=U.uH;s.uniforms.uG=U.uG;s.uniforms.uT=U.uT;
    s.vertexShader='varying vec3 vQ;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vQ=(modelMatrix*vec4(transformed,1.0)).xyz;');
    s.fragmentShader='varying vec3 vQ;uniform float uH;uniform float uG;uniform float uT;\n'+
      'float hq(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+
      'float rq(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
      s.fragmentShader.replace(/}\s*$/,
       ' float nq=rq(vQ*7.0)*0.65+rq(vQ*19.0)*0.35;float dq=(vQ.y+(nq-0.5)*uG*2.6-uH)/uG;if(dq<0.0)discard;\n'+
       ' gl_FragColor.rgb=mix(vec3(0.035,0.012,0.006),gl_FragColor.rgb,smoothstep(0.35,1.7,dq));\n'+
       ' float br=1.0-smoothstep(0.0,0.55,dq);float par=0.8+0.2*sin(uT*22.0+nq*30.0);\n'+
       ' gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(0.95,0.2,0.01),vec3(1.0,0.62,0.08),br)*par,br);\n'+
       ' gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.0,0.96,0.72),1.0-smoothstep(0.0,0.14,dq));\n'+
       ' float cr=step(0.74,rq(vQ*34.0))*(1.0-smoothstep(0.55,1.5,dq));gl_FragColor.rgb+=vec3(0.9,0.3,0.02)*cr*par;\n}')};
  k.customProgramCacheKey=()=>'gra-quema';return k}
/* puntos repartidos por toda la superficie, para que las llamas salgan justo del borde */
function superficie(geo,pos,n){
  const at=geo.getAttribute('position'),ix=geo.index,T=(ix?ix.count:at.count)/3,V=i=>new THREE.Vector3().fromBufferAttribute(at,ix?ix.getX(i):i).add(pos),tris=[];let total=0;
  for(let t=0;t<T;t++){const a=V(t*3),b=V(t*3+1),c=V(t*3+2),area=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;total+=area;tris.push([a,b,c,total])}
  const out=[];for(let i=0;i<n&&total>0;i++){const r=Math.random()*total;let lo=0,hi=tris.length-1;while(lo<hi){const m=(lo+hi)>>1;if(tris[m][3]<r)lo=m+1;else hi=m}
    const[a,b,c]=tris[lo];let u=Math.random(),v=Math.random();if(u+v>1){u=1-u;v=1-v}out.push(a.clone().addScaledVector(b.clone().sub(a),u).addScaledVector(c.clone().sub(a),v))}
  return out}
function fuego(piezas,alReves,fin){
  const img=sprites(),part=[],c=capa(innerWidth,innerHeight,'left:0;top:0');c.className='gra-fuego';document.body.appendChild(c);const x=c.getContext('2d');
  const L=piezas.map(p=>{p.geo.computeBoundingBox();const bb=p.geo.boundingBox,lo=bb.min.y+p.pos.y,hi=bb.max.y+p.pos.y,alto=Math.max(.15,hi-lo),
      U={uH:{value:lo-alto},uG:{value:Math.max(.045,alto*.11)},uT:{value:0}},mats=p.mats.map(m=>quemable(m,U)),a=new THREE.Mesh(p.geo,p.varios?mats:mats[0]);
    a.position.copy(p.pos);sc.add(a);const pts=superficie(p.geo,p.pos,2400),centro=new THREE.Vector3((bb.min.x+bb.max.x)/2,(lo+hi)/2,(bb.min.z+bb.max.z)/2).add(new THREE.Vector3(p.pos.x,0,p.pos.z));
    return{a,U,mats,viejos:p.mats,lo,hi,pts,centro,radio:Math.max(alto,bb.max.x-bb.min.x,bb.max.z-bb.min.z)/2,geo:p.geo}});
  /* que la tarjeta de escena vacía no tape el incendio */
  const vacia=$g('empty');if(vacia)vacia.style.visibility='hidden';
  const DUR=1500,t0=performance.now();let antes=t0,listo=false;
  const cuadro=t=>{const dt=Math.min(2.5,Math.max(0,(t-antes)/16.7));antes=t;
    const k=Math.max(0,(t-t0)/DUR),q=Math.min(1,k),av=q*q*(3-2*q),h=alReves?1-av:av,r=$g('gl').getBoundingClientRect();
    const pant=v=>{const s=v.clone().project(cam);return{x:r.left+(s.x+1)/2*r.width,y:r.top+(1-s.y)/2*r.height,z:s.z}};
    x.clearRect(0,0,c.width,c.height);
    for(const p of listo?[]:L){const G=p.U.uG.value,y=p.lo-G*1.4+(p.hi-p.lo+G*2.8)*h;p.U.uH.value=y;p.U.uT.value=t/1000;
      const o=pant(p.centro),px=Math.max(18,Math.abs(pant(p.centro.clone().add(new THREE.Vector3(0,p.radio,0))).y-o.y)),
        fuerza=k<1?Math.min(1,k*6)*Math.min(1,(1-k)*5+.15):0;
      if(fuerza>0){
        const borde=p.pts.filter(v=>Math.abs(v.y-y)<G*1.2),cuantas=Math.round(8*dt*fuerza);
        for(let n=0;n<cuantas&&borde.length;n++){const v=pant(borde[Math.random()*borde.length|0]);if(v.z>1)continue;const azar=Math.random();
          if(azar<.68)part.push({t:'llama',x:v.x,y:v.y,vx:(Math.random()-.5)*px*.012,vy:-px*(.006+Math.random()*.016),v:1,m:.03+Math.random()*.028,s:px*(.15+Math.random()*.27),f:Math.random()*6});
          else if(azar<.88)part.push({t:'chispa',x:v.x,y:v.y,vx:(Math.random()-.5)*px*.07,vy:-px*(.02+Math.random()*.05),v:1,m:.014+Math.random()*.02,s:1.2+Math.random()*2.2,f:Math.random()*6});
          else part.push({t:'humo',x:v.x,y:v.y-px*.3,vx:(Math.random()-.5)*px*.008,vy:-px*(.01+Math.random()*.012),v:1,m:.013+Math.random()*.01,s:px*(.18+Math.random()*.2),f:Math.random()*6})}
        const yb=pant(new THREE.Vector3(p.centro.x,Math.min(p.hi,Math.max(p.lo,y)),p.centro.z)).y,R=px*(2+Math.random()*.15)*fuerza;
        x.globalCompositeOperation='lighter';x.globalAlpha=.4*fuerza;x.drawImage(img.brillo,o.x-R,yb-R*.7,R*2,R*1.4)}}
    wake();
    for(let i=part.length-1;i>=0;i--){const a=part[i];a.v-=a.m*dt;if(a.v<=0){part.splice(i,1);continue}
      a.f+=.22*dt;a.x+=(a.vx+Math.sin(a.f)*(a.t==='llama'?.5:.9))*dt;a.y+=a.vy*dt;if(a.t==='llama')a.vy*=1+.012*dt;if(a.t==='chispa'){a.vy+=.06*dt;a.vx*=1-.012*dt}}
    /* primero el humo, encima el fuego y al final las chispas */
    x.globalCompositeOperation='source-over';
    for(const a of part)if(a.t==='humo'){const s=a.s*(2.2-a.v*1.4);x.globalAlpha=Math.sin(a.v*Math.PI)*.7;x.drawImage(img.humo,a.x-s,a.y-s,s*2,s*2)}
    /* tres capas: lengua roja, cuerpo naranja y un corazón claro pequeño, así cada llama conserva su forma */
    for(const[im,mezcla,ancho,alfa,desde]of[[img.fuera,'source-over',1,.7,0],[img.medio,'source-over',.68,.85,.3],[img.centro,'lighter',.34,.45,.6]]){
      x.globalCompositeOperation=mezcla;
      for(const a of part)if(a.t==='llama'&&a.v>desde){const w=a.s*(.3+a.v*.7)*ancho,al=w*3.1*(1+Math.sin(a.f*3)*.2);
        x.save();x.translate(a.x,a.y);x.rotate(Math.atan2(a.vx+Math.sin(a.f)*.8,-a.vy)*.6+Math.sin(a.f*1.7)*.14);x.globalAlpha=Math.min(1,(a.v-desde)*2.2)*alfa;x.drawImage(im,-w/2,-al*.86,w,al);x.restore()}}
    x.globalCompositeOperation='lighter';
    x.lineCap='round';
    for(const a of part)if(a.t==='chispa'){x.globalAlpha=Math.min(1,a.v*1.8)*(.7+Math.sin(a.f*5)*.3);x.strokeStyle=a.v>.55?'#fff1b0':a.v>.25?'#ff9d2e':'#e0380c';x.lineWidth=a.s;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(a.x-a.vx*2.4,a.y-a.vy*2.4);x.stroke()}
    x.globalAlpha=1;
    /* el objeto queda listo en cuanto termina el fuego; las últimas chispas se apagan solas */
    if(k>=1&&!listo){listo=true;for(const p of L){sc.remove(p.a);p.geo.dispose();p.mats.forEach(m=>m.dispose());p.viejos.forEach(m=>m.dispose())}if(vacia)vacia.style.visibility='';wake();if(fin)fin()}
    if(!listo||part.length)return requestAnimationFrame(cuadro);
    c.remove()};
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
