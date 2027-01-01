/* Paseo de dibujos: si no tocas nada en 3 minutos, tus dibujos de la Mochila salen a caminar. Cualquier toque lo quita. */
(()=>{
if(window.GRPaseo)return;
const si=()=>{try{return localStorage.getItem('grc-fx-paseo')!=='no'}catch(_){return true}},ESPERA=180000;
let c=null,raf=0,ultimo=Date.now(),vivos=[];
const dbName=()=>{let L=[],sid=null;try{L=JSON.parse(localStorage.getItem('tp-profiles')||'[]')||[];sid=localStorage.getItem('tp-session')}catch(_){}const q=L.find(x=>x&&x.id===sid);return q?(q.legacy?'taller-palitos':'taller-palitos-'+q.id):(L.some(x=>x&&x.legacy)?'taller-palitos-invitado':'taller-palitos')};
const carga=u=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u});
/* recorta los bordes vacíos del dibujo */
function recorte(img){const k=Math.min(1,480/img.width),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let i=0;i<c.width;i++)if(d[(y*c.width+i)*4+3]>30){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);return o}
async function misDibujos(){
  const d=await new Promise(res=>{const r=indexedDB.open(dbName());r.onupgradeneeded=()=>r.transaction.abort();r.onsuccess=()=>res(r.result);r.onerror=e=>{e.preventDefault();res(null)}});
  const out=[];if(d){try{for(const s of['library','templates']){if(!d.objectStoreNames.contains(s))continue;const L=await new Promise(res=>{const q=d.transaction(s).objectStore(s).getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>res([])});
        for(const r of L.sort(()=>Math.random()-.5).slice(0,8)){const u=r.png||(r.layers||[]).map(l=>l.png).find(Boolean);if(!u)continue;const i=await carga(u),k=i&&recorte(i);if(k)out.push(k)}}}finally{d.close()}}
  if(!out.length)for(const e of['🐙','🦖','🚀','👾','🐸','⭐']){const k=document.createElement('canvas');k.width=k.height=120;const x=k.getContext('2d');x.font='96px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(e,60,66);out.push(k)}
  return out.slice(0,10)}
function fin(){if(!c)return;cancelAnimationFrame(raf);c.remove();c=null}
async function ya(){
  if(c)return;c=document.createElement('canvas');c.id='gr-paseo';c.setAttribute('aria-hidden','true');c.style.cssText='position:fixed;left:0;top:0;pointer-events:none;z-index:2147481400';const yo=c,M=await misDibujos();if(c!==yo)return;const L=Array.from({length:Math.max(6,M.length)},(_,i)=>M[i%M.length]);
  c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);const g=c.getContext('2d'),t0=performance.now();
  vivos=L.map((img,i)=>{const h=70+Math.random()*60,w=Math.min(190,h*img.width/img.height),alto=w*img.height/img.width,dir=i%2?-1:1;return{img,w,h:alto,dir,x:dir>0?-w-i*130:innerWidth+i*130,v:45+Math.random()*45,f:Math.random()*6,piso:innerHeight-18-Math.random()*50}});
  const paso=t=>{if(c!==yo)return;const T=(t-t0)/1000;g.clearRect(0,0,c.width,c.height);g.fillStyle='rgba(12,11,18,'+Math.min(.35,T*.3)+')';g.fillRect(0,0,c.width,c.height);
    for(const a of vivos){a.x+=a.v*a.dir/60;if(a.dir>0&&a.x>innerWidth+20)a.x=-a.w-40;if(a.dir<0&&a.x<-a.w-20)a.x=innerWidth+40;
      const paso=T*7+a.f,salto=Math.abs(Math.sin(paso))*9,y=a.piso-salto,cx=a.x+a.w/2;
      g.fillStyle='#0006';g.beginPath();g.ellipse(cx,a.piso+6,a.w*.32*(1-salto/40),5,0,0,7);g.fill();
      g.strokeStyle='#f3f1f8';g.lineWidth=4;g.lineCap='round';for(const s of[-1,1]){const m=Math.sin(paso+(s>0?Math.PI:0));g.beginPath();g.moveTo(cx+s*a.w*.14,y-12);g.lineTo(cx+s*a.w*.14+m*9*a.dir,a.piso+4-Math.max(0,m)*8);g.stroke()}
      g.save();g.translate(cx,y-10);g.rotate(Math.sin(paso)*.07);g.scale(a.dir,1);g.shadowColor='#fff';g.shadowBlur=10;g.drawImage(a.img,-a.w/2,-a.h,a.w,a.h);g.restore()}
    raf=requestAnimationFrame(paso)};
  raf=requestAnimationFrame(paso)}
for(const e of['pointermove','pointerdown','keydown','wheel','touchstart'])addEventListener(e,()=>{ultimo=Date.now();if(c&&c.isConnected&&performance.now()>quieto)fin()},{capture:true,passive:true});
let quieto=0;
const llamar=()=>{quieto=performance.now()+700;ya()};
setInterval(()=>{if(si()&&!document.hidden&&Date.now()-ultimo>ESPERA&&!document.getElementById('gr-intro')&&![...document.querySelectorAll('video,audio')].some(m=>!m.paused))llamar()},5000);
window.GRPaseo={ya:llamar,fin};
})();
