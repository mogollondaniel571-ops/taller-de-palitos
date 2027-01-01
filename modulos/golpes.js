/* Zonas de golpe (Sprites): marcas dónde pega y dónde recibe daño cada frame, lo pruebas contra un muñeco y lo exportas. */
(()=>{
if(typeof frames==='undefined'||!document.getElementById('cv'))return;
const TIPOS={hit:['⚔️ Pega','#ff4d6d'],hurt:['🛡️ Recibe','#4aa8ff']};
const st=document.createElement('style');st.textContent=`
#gr-gz{position:fixed;z-index:30;touch-action:none;cursor:crosshair}
#gr-gp{position:fixed;z-index:31;width:170px;display:flex;flex-direction:column;gap:6px;padding:8px 10px;background:#24212b;border:2px solid #0b0a0e;border-radius:12px;box-shadow:0 10px 30px #000a;color:#f3f1f8;font:700 13px Inter,system-ui,sans-serif}
#gr-gp button{font:700 12px Inter,system-ui,sans-serif;color:#f3f1f8;background:#35303f;border:1px solid #0b0a0e;border-radius:8px;padding:7px 10px;cursor:pointer;width:auto;height:auto;margin:0}
#gr-gp button[aria-pressed=true]{background:#ffe14d;color:#111}`;document.head.appendChild(st);
const clave=()=>'grc-golpes:'+(window.GRProj&&GRProj.id()||'');
let datos=[],tipo='hit',capa=null,panel=null,raf=0,arr=null,prueba=false,tProy='';
const leer=()=>{tProy=clave();try{datos=JSON.parse(localStorage.getItem(tProy))||[]}catch(_){datos=[]}};
const guardar=()=>{try{localStorage.setItem(tProy,JSON.stringify(datos))}catch(_){}};
const de=i=>datos[i]||(datos[i]={hit:[],hurt:[]});
const muneco={x:.82,y:.55,golpes:0,flash:0,num:[]};
function cerrar(){cancelAnimationFrame(raf);if(capa)capa.remove();if(panel)panel.remove();capa=panel=null;prueba=false}
function boton(texto,fn){const b=document.createElement('button');b.type='button';b.textContent=texto;b.onclick=()=>fn(b);return b}
const cruza=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function exportar(){
  const F=frames.map((_,i)=>de(i)),j={ancho:N,alto:N,fps:+document.getElementById('fps').value,frames:F};
  const lua='-- Zonas de golpe (en pixeles del sprite de '+N+'x'+N+')\nlocal Golpes = {\n'+F.map(f=>'  { pega = {'+f.hit.map(r=>'{x='+r.x+',y='+r.y+',w='+r.w+',h='+r.h+'}').join(',')+'}, recibe = {'+f.hurt.map(r=>'{x='+r.x+',y='+r.y+',w='+r.w+',h='+r.h+'}').join(',')+'} },').join('\n')+'\n}\nreturn Golpes\n';
  for(const[n,t]of[['zonas.json',JSON.stringify(j,null,1)],['ZonasDeGolpe.lua',lua]]){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t]));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}}
function abrir(){
  if(capa)return cerrar();if(typeof playing!=='undefined'&&playing)stop();leer();
  capa=document.createElement('canvas');capa.id='gr-gz';panel=document.createElement('div');panel.id='gr-gp';
  const tipos=Object.entries(TIPOS).map(([k,[n]])=>{const b=boton(n,()=>{tipo=k;tipos.forEach(q=>q.setAttribute('aria-pressed',String(q===b)))});b.setAttribute('aria-pressed',String(k===tipo));return b});
  const pr=boton('▶ Probar',b=>{prueba=!prueba;b.textContent=prueba?'⏹ Parar':'▶ Probar';muneco.golpes=0});
  panel.append(...tipos,boton('↶ Quitar última',()=>{de(cur)[tipo].pop();guardar()}),boton('⧉ A todos los frames',()=>{const s=JSON.stringify(de(cur));frames.forEach((_,i)=>datos[i]=JSON.parse(s));guardar()}),boton('🗑 Limpiar frame',()=>{datos[cur]={hit:[],hurt:[]};guardar()}),pr,boton('⬇ Exportar',exportar),boton('✕ Cerrar',cerrar));
  document.body.append(capa,panel);
  const x=capa.getContext('2d');
  const pos=e=>{const r=capa.getBoundingClientRect();return{fx:(e.clientX-r.left)/r.width,fy:(e.clientY-r.top)/r.height}};
  capa.onpointerdown=e=>{const p=pos(e);if(prueba){muneco.x=p.fx;muneco.y=p.fy;arr='m'}else arr={x:Math.max(0,Math.min(N-1,Math.floor(p.fx*N))),y:Math.max(0,Math.min(N-1,Math.floor(p.fy*N))),r:null};capa.setPointerCapture(e.pointerId)};
  capa.onpointermove=e=>{if(!arr)return;const p=pos(e);if(arr==='m'){muneco.x=p.fx;muneco.y=p.fy;return}const ax=Math.max(0,Math.min(N-1,Math.floor(p.fx*N))),ay=Math.max(0,Math.min(N-1,Math.floor(p.fy*N)));arr.r={x:Math.min(arr.x,ax),y:Math.min(arr.y,ay),w:Math.abs(ax-arr.x)+1,h:Math.abs(ay-arr.y)+1}};
  capa.onpointerup=()=>{if(arr&&arr!=='m'&&arr.r){de(cur)[tipo].push(arr.r);guardar()}arr=null};
  let pi=0,acum=0,antes=performance.now(),tocaba=false;
  const paso=t=>{if(!capa)return;raf=requestAnimationFrame(paso);if(clave()!==tProy)leer();const dt=t-antes;antes=t;
    const r=document.getElementById('cv').getBoundingClientRect();capa.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
    panel.style.left=Math.max(6,r.left-panel.offsetWidth-12)+'px';panel.style.top=Math.max(52,Math.min(r.top,innerHeight-panel.offsetHeight-8))+'px';
    if(capa.width!==Math.round(r.width)){capa.width=Math.round(r.width);capa.height=Math.round(r.height)}
    const W=capa.width,k=W/N;x.clearRect(0,0,W,capa.height);let f=cur;
    if(prueba){acum+=dt;const d=1000/(+document.getElementById('fps').value||8);if(acum>d){acum=0;pi=(pi+1)%frames.length}f=pi%frames.length;
      x.fillStyle=getComputedStyle(document.getElementById('stage')).backgroundColor||'#1d1c26';x.fillRect(0,0,W,W);x.imageSmoothingEnabled=false;x.drawImage(frames[f],0,0,W,W);
      const mw=W*.12,mh=W*.26,m={x:muneco.x*W-mw/2,y:muneco.y*W-mh/2,w:mw,h:mh},toca=de(f).hit.some(h=>cruza({x:h.x*k,y:h.y*k,w:h.w*k,h:h.h*k},m));
      if(toca&&!tocaba){muneco.golpes++;muneco.flash=1;muneco.num.push({x:muneco.x*W,y:m.y,v:1})}tocaba=toca;muneco.flash*=.86;
      x.save();x.translate(Math.sin(t/25)*muneco.flash*8,0);x.strokeStyle=muneco.flash>.25?'#ff4d6d':'#f3f1f8';x.lineWidth=5;x.lineCap='round';const cx=muneco.x*W,y=m.y;
      x.beginPath();x.arc(cx,y+mw*.35,mw*.32,0,7);x.moveTo(cx,y+mw*.67);x.lineTo(cx,y+mh*.66);x.moveTo(cx-mw/2,y+mh*.4);x.lineTo(cx+mw/2,y+mh*.4);x.moveTo(cx,y+mh*.66);x.lineTo(cx-mw/2,y+mh);x.moveTo(cx,y+mh*.66);x.lineTo(cx+mw/2,y+mh);x.stroke();x.restore();
      x.font='800 20px system-ui';x.textAlign='center';for(const n of muneco.num){n.y-=1.4;n.v-=.022;x.globalAlpha=Math.max(0,n.v);x.fillStyle='#ffe14d';x.fillText('-10',n.x,n.y)}muneco.num=muneco.num.filter(n=>n.v>0);x.globalAlpha=1;x.fillStyle='#ffe14d';x.fillText('💥 '+muneco.golpes,W/2,24)}
    for(const k2 in TIPOS){const col=TIPOS[k2][1],L=de(f)[k2].slice();if(arr&&arr!=='m'&&arr.r&&k2===tipo)L.push(arr.r);x.fillStyle=col+'44';x.strokeStyle=col;x.lineWidth=2.5;for(const z of L){x.fillRect(z.x*k,z.y*k,z.w*k,z.h*k);x.strokeRect(z.x*k,z.y*k,z.w*k,z.h*k)}}};
  raf=requestAnimationFrame(paso)}
const b=document.createElement('button');b.id='bGolpes';b.type='button';b.textContent='🎯 Zonas de golpe';b.onclick=abrir;document.getElementById('bTo3d').after(b);
window.GRGolpes={abrir,get datos(){return datos}};
})();
