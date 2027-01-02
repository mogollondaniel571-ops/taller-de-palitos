/* Animaciones que avisan qué pasó: vuelo a la Mochila, fantasma al deshacer y ola al rellenar.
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
const cuando=(el,antes,hacer,ya,intentos=3)=>{const ver=()=>{const d=cambios(el,antes);if(d)hacer(d);else if(intentos)setTimeout(()=>cuando(el,antes,hacer,false,intentos-1),70)};
  /* ya: se mira antes de que la pantalla llegue a pintar el cambio */
  if(ya)setTimeout(ver,0);else requestAnimationFrame(()=>requestAnimationFrame(ver))};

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
  x.drawImage(t,0,0);
  /* tapa el cambio al instante y se deshace: el objeto aparece dentro del fantasma, no antes */
  dura(520,k=>{x.clearRect(0,0,c.width,c.height);x.globalAlpha=1-k;x.drawImage(img,0,0);x.globalAlpha=(1-k)*.8;x.drawImage(t,0,0);x.globalAlpha=1},()=>c.remove())},true)}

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
  fantasma(el,foto(el),redo)}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#btnUndo,#btnRedo,#bUndo,#bRedo');if(b&&!b.disabled)antesDeDeshacer(/redo/i.test(b.id))},true);
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='z'||k==='y')antesDeDeshacer(k==='y'||e.shiftKey)},true);
function rellenando(el){
  if(el.id==='gl')return typeof tool!=='undefined'&&tool==='paint'&&(!!brush||(window.GRPincel&&GRPincel.modo==='llenar'));
  if(el.id==='view'){const b=$g('toolFill');return!!b&&b.getAttribute('aria-pressed')==='true'}
  return el.id==='cv'&&!!$g('t_fill')&&typeof tool!=='undefined'&&tool==='fill'}
addEventListener('pointerdown',e=>{const el=e.target;if(e.button!==0||!el||!['gl','view','cv'].includes(el.id)||!si()||!rellenando(el))return;ola(el,foto(el),e.clientX,e.clientY)},true);

window.GRAnima={mochila,ola,fantasma,si};
})();
