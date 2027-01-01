/* Nevada: cae nieve, se acumula encima de los botones y el monito sale a barrerla. */
(()=>{
if(window.GRNieve)return;
const si=()=>{try{return localStorage.getItem('grc-fx-nieve')==='si'}catch(_){return false}};
let c=null,g=null,raf=0,copos=[],pilas=[],barre=null,tMide=0,tBarre=0;
const al=(a,b)=>a+Math.random()*(b-a);
function medir(){
  const antes=new Map(pilas.map(p=>[p.b,p]));
  pilas=[...document.querySelectorAll('button,a.mod')].map(b=>({b,r:b.getBoundingClientRect()})).filter(({b,r})=>r.width>40&&r.height>18&&r.top>6&&r.bottom<innerHeight&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button,a.mod')===b).slice(0,90)
    .map(({b,r})=>{const v=antes.get(b),n=Math.max(4,Math.floor(r.width/6));return{b,r,h:v&&v.h.length===n?v.h:new Array(n).fill(0)}})}
function paso(t){
  raf=requestAnimationFrame(paso);
  if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
  if(t-tMide>900){tMide=t;medir()}
  g.clearRect(0,0,c.width,c.height);g.fillStyle='#fff';
  if(copos.length<170&&Math.random()<.7)copos.push({x:al(0,c.width),y:-6,r:al(1,3),v:al(.5,1.5),f:al(0,6)});
  for(let i=copos.length-1;i>=0;i--){const f=copos[i];f.y+=f.v;f.f+=.02;f.x+=Math.sin(f.f)*.5;
    let quedo=false;for(const p of pilas){const r=p.r;if(f.x>r.left+3&&f.x<r.right-3){const j=Math.min(p.h.length-1,Math.floor((f.x-r.left)/r.width*p.h.length)),tope=r.top-p.h[j];
        if(f.y>=tope&&f.y<tope+3){if(p.h[j]<11){p.h[j]+=f.r*.7;for(const k of[j-1,j+1])if(k>=0&&k<p.h.length)p.h[k]+=f.r*.25}quedo=true;break}}}
    if(quedo||f.y>c.height+5){copos.splice(i,1);continue}
    g.globalAlpha=.85;g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()}
  g.globalAlpha=.96;
  for(const p of pilas){const r=p.r,n=p.h.length,w=r.width/n;if(!p.h.some(h=>h>.5))continue;g.beginPath();g.moveTo(r.left+2,r.top+2);p.h.forEach((h,j)=>g.lineTo(r.left+w*(j+.5),r.top-h+1));g.lineTo(r.right-2,r.top+2);g.closePath();g.fill()}
  /* cuando un botón se llena, llega el monito con su escoba */
  if(!barre&&t-tBarre>4000){const llenas=pilas.filter(p=>p.h.reduce((a,b)=>a+b,0)/p.h.length>3.5);if(llenas.length)barre={p:llenas[llenas.length*Math.random()|0],t0:t}}
  if(barre){const{p,t0}=barre,k=(t-t0)/2600,r=p.r;if(k>=1||!p.b.isConnected){barre=null;tBarre=t}else{
      const x=r.left+k*(r.width+10)-10,y=r.top,bal=Math.sin(t/90);
      for(let j=0;j<p.h.length;j++)if(r.left+(j+.5)*r.width/p.h.length<x+16&&p.h[j]>0){if(p.h[j]>1&&Math.random()<.5)copos.push({x:x+al(20,40),y:y-al(6,18),r:al(1,2.4),v:al(1,2),f:0});p.h[j]=0}
      g.globalAlpha=1;g.strokeStyle='#ffd84d';g.lineWidth=2.6;g.lineCap=g.lineJoin='round';g.shadowColor='#000';g.shadowBlur=3;
      g.beginPath();g.arc(x,y-31,5,0,7);g.moveTo(x,y-26);g.lineTo(x+2,y-13);g.lineTo(x-4+bal*3,y);g.moveTo(x+2,y-13);g.lineTo(x+7-bal*3,y);g.moveTo(x,y-23);g.lineTo(x+10,y-18+bal*2);g.stroke();
      g.strokeStyle='#c98b4a';g.beginPath();g.moveTo(x+8,y-24);g.lineTo(x+17+bal*3,y-4);g.stroke();g.strokeStyle='#ffcf33';g.beginPath();for(const s of[-3,0,3]){g.moveTo(x+17+bal*3,y-5);g.lineTo(x+18+bal*3+s,y+1)}g.stroke();g.shadowBlur=0}}
  g.globalAlpha=1}
function aplicar(){
  if(si()&&!c){c=document.createElement('canvas');c.id='gr-nieve';c.setAttribute('aria-hidden','true');c.style.cssText='position:fixed;left:0;top:0;pointer-events:none;z-index:2147481100';document.body.appendChild(c);g=c.getContext('2d');copos=[];pilas=[];tMide=0;raf=requestAnimationFrame(paso)}
  else if(!si()&&c){cancelAnimationFrame(raf);c.remove();c=null;barre=null}}
window.GRNieve={aplicar,cambiar(){try{localStorage.setItem('grc-fx-nieve',si()?'no':'si')}catch(_){}aplicar()}};
aplicar();
})();
