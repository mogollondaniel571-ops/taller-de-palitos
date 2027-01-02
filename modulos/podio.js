/* Explorar: el podio de «Más gustados». Los tres primeros suben, tres palitos celebran y cae confeti. */
(function(){
'use strict';
if(window.GRPodio)return;
const poco=matchMedia('(prefers-reduced-motion: reduce)');
const css=document.createElement('style');css.dataset.fijo='1';css.textContent=
'#podio{position:relative;height:372px;margin-bottom:12px;border-radius:16px;overflow:hidden;background:radial-gradient(90% 90% at 50% 108%,#6b4bb5 0,#3a2a66 42%,#17131f 100%);border:1px solid #0b0a0e;color:#fff}'+
'#podio canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#podio .delante{z-index:3}'+
'#podio .gradas{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;align-items:flex-end;gap:8px;padding:0 10px;z-index:2}'+
'#podio .grada{width:min(250px,31%);display:flex;flex-direction:column;align-items:center;min-width:0;transform:translateY(110%);animation:pd-sube .75s cubic-bezier(.2,1.25,.35,1) forwards}'+
'#podio .g3{animation-delay:.1s}#podio .g2{animation-delay:.5s}#podio .g1{animation-delay:.95s}@keyframes pd-sube{to{transform:none}}'+
'#podio .premio{position:relative;width:118px;height:118px;padding:0;margin:0 0 2px 46px;border:0;background:none;box-shadow:none;cursor:pointer;border-radius:14px;opacity:0;animation:pd-cae .6s cubic-bezier(.3,1.4,.5,1) forwards}'+
'#podio .g1 .premio{width:142px;height:142px}#podio .g3 .premio{animation-delay:.6s}#podio .g2 .premio{animation-delay:1s}#podio .g1 .premio{animation-delay:1.5s}'+
'@keyframes pd-cae{0%{opacity:0;transform:translateY(-90px) rotate(-8deg)}60%{opacity:1}100%{opacity:1;transform:none}}'+
'#podio .premio .foto{width:100%;height:100%;background-color:transparent;filter:drop-shadow(0 8px 10px #0009)}#podio .premio:hover .foto{scale:1.06}#podio .foto{transition:scale .16s ease}'+
'#podio .vale{width:118px;height:60px;margin-left:46px}'+
'#podio .bloque{width:100%;border-radius:12px 12px 0 0;padding:8px 10px 0;text-align:center;color:#1a1420;font-weight:800;box-shadow:inset 0 3px 0 #fff8,inset 0 -40px 50px #0003;min-width:0}'+
'#podio .g1 .bloque{height:128px;background:linear-gradient(#ffd95a,#e8a91c)}#podio .g2 .bloque{height:98px;background:linear-gradient(#eef1f7,#a9b2c4)}#podio .g3 .bloque{height:80px;background:linear-gradient(#f0b27e,#b5713d)}'+
'#podio .bloque b{display:block;font-size:14px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#podio .bloque small{display:block;font-size:12px;opacity:.78;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'#podio .bloque .tot{display:inline-flex;gap:4px;align-items:center;margin-top:3px;font-size:14px}#podio .bloque .tot svg{width:15px;height:15px;fill:#d3263f}#podio .bloque i{font:900 24px/1 Inter,system-ui,sans-serif;display:block;opacity:.45}#podio .g2 .bloque i,#podio .g3 .bloque i{display:none}'+
'#podio .periodo{position:absolute;top:10px;right:10px;z-index:4;display:flex;gap:4px;padding:4px;background:#0b0a0ea8;border-radius:12px}#podio .periodo button{background:none;border-color:transparent;color:#fff;padding:6px 11px;border-radius:9px}#podio .periodo button.si{background:#ffcf33;color:#111}'+
'#podio h2{position:absolute;left:16px;top:14px;margin:0;font:900 20px Inter,system-ui,sans-serif;color:#fff;z-index:4}'+
'#podio.solo .grada{animation:none;transform:none}'+
'@media(max-width:700px){#podio .premio,#podio .vale{margin-left:0}#podio h2{display:none}}'+
'@media(prefers-reduced-motion:reduce){#podio .grada,#podio .premio{animation:none;transform:none;opacity:1}}';
document.head.appendChild(css);

/* ---- palito: medidas fijas, las articulaciones se calculan para que nada se estire ---- */
const PI=11.5,BR=12,TO=21,CA=6.4;
function codo(ax,ay,bx,by,l,lado){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01;const m=2*l*.995;if(d>m){dx*=m/d;dy*=m/d;d=m}
  const h=Math.sqrt(Math.max(0,l*l-d*d/4));return[ax+dx/2-dy/d*h*lado,ay+dy/2+dx/d*h*lado,ax+dx,ay+dy]}
function palito(g,x,y,s,p,color,mira){g.save();g.translate(x,y);g.scale(s*mira,s);g.lineWidth=3.3;g.lineCap=g.lineJoin='round';g.strokeStyle=color;
  const cx=p.x||0,cy=-p.cad,hx=cx+Math.sin(p.inc)*TO,hy=cy-Math.cos(p.inc)*TO,nx=hx+Math.sin(p.inc*1.3)*(CA+1),ny=hy-Math.cos(p.inc*1.3)*(CA+1);
  const tr=(ax,ay,b,l,lado)=>{const c=codo(ax,ay,b[0],b[1],l,lado);g.beginPath();g.moveTo(ax,ay);g.lineTo(c[0],c[1]);g.lineTo(c[2],c[3]);g.stroke()};
  tr(cx,cy,p.pi,PI,-1);tr(cx,cy,p.pd,PI,-1);
  g.beginPath();g.moveTo(cx,cy);g.lineTo(hx,hy);g.stroke();
  const ho=[hx-Math.sin(p.inc)*3,hy+3];tr(ho[0],ho[1],[ho[0]+p.mi[0],ho[1]+p.mi[1]],BR,1);tr(ho[0],ho[1],[ho[0]+p.md[0],ho[1]+p.md[1]],BR,-1);
  g.beginPath();g.arc(nx,ny,CA,0,7);g.fillStyle=color;g.fill();
  if(p.corona){g.translate(nx,ny-CA+1.5);g.rotate(p.inc*1.3-.1);g.beginPath();g.moveTo(-6,0);g.lineTo(-7,-8);g.lineTo(-3,-4.5);g.lineTo(0,-10);g.lineTo(3,-4.5);g.lineTo(7,-8);g.lineTo(6,0);g.closePath();g.fillStyle='#ffd23d';g.fill();g.lineWidth=1.1;g.strokeStyle='#8a5a00';g.stroke()}
  g.restore()}
/* posturas clave: [momento, cadera, pies, manoIzq x,y, manoDer x,y, inclinación] */
const FESTEJO=[[0,21,0,-8,13,9,13,0],[.2,13.5,0,-12,11,-3,15,.3],[.36,24,1,-13,-19,13,-19,-.05],[.52,37,15,-15,-18,16,-17,-.1],[.68,23,0,-13,-8,14,-8,0],[.77,14.5,0,-15,2,16,2,.2],[.9,21.5,0,-10,11,11,11,0],[1,21,0,-8,13,9,13,0]];
const APLAUSO=[[0,21.5,0,3,2,14,1,.06],[.25,20.4,0,11,-1,12,-1,.1],[.5,21.5,0,2,3,15,0,.05],[.75,20.4,0,11,-2,12,-2,.1],[1,21.5,0,3,2,14,1,.06]];
const SALUDO=[[0,21.6,0,-9,13,10,-20,-.05],[.25,21,0,-9,14,18,-14,.04],[.5,21.6,0,-10,13,7,-21,-.05],[.75,21,0,-9,14,18,-14,.04],[1,21.6,0,-9,13,10,-20,-.05]];
function clave(L,u){u=((u%1)+1)%1;let i=0;while(i<L.length-2&&u>L[i+1][0])i++;
  const a=L[i],b=L[i+1],z=L[i?i-1:L.length-2],c=L[i+2<L.length?i+2:1],k=(u-a[0])/(b[0]-a[0]),r=[];
  for(let j=1;j<8;j++){const m0=(b[j]-z[j])/2,m1=(c[j]-a[j])/2,k2=k*k,k3=k2*k;r[j]=(2*k3-3*k2+1)*a[j]+(k3-2*k2+k)*m0+(-2*k3+3*k2)*b[j]+(k3-k2)*m1}return r}
const postura=(L,u)=>{const r=clave(L,u),y=-Math.max(0,r[2]);return{cad:r[1],pi:[-5.5,y],pd:[5.5,y],mi:[r[3],r[4]],md:[r[5],r[6]],inc:r[7]}};
const DORMIDO=t=>{const r=Math.sin(t*1.5);return{cad:2.5,pi:[18,-1],pd:[21,-1],mi:[9,13],md:[12,13],inc:.28+r*.025,x:-5}};

let fin=null;
function pintar(casa,items,periodo,alCambiar){
  if(fin)fin();casa.hidden=false;casa.textContent='';casa.classList.toggle('solo',!items.length);
  const nuevo=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const tras=nuevo('canvas'),del=nuevo('canvas','delante'),gradas=nuevo('div','gradas'),per=nuevo('div','periodo');
  for(const[d,n]of[[7,'Semana'],[30,'Mes'],[0,'Siempre']]){const b=nuevo('button',d===periodo?'si':'',n);b.onclick=()=>alCambiar(d);per.append(b)}
  const G=[];
  for(const q of[2,1,3]){const it=items[q-1],g=nuevo('div','grada g'+q),bl=nuevo('div','bloque');
    if(it){const b=nuevo('button','premio');b.title=it.nombre;b.append(it.foto);b.onclick=it.abrir;g.append(b);
      const tot=nuevo('span','tot');tot.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 21S3 14.5 3 8.6A4.8 4.8 0 0112 6a4.8 4.8 0 019 2.6C21 14.5 12 21 12 21z"/></svg>';tot.append(String(it.n));
      bl.append(nuevo('b','',it.nombre),nuevo('small','',it.autor),tot,nuevo('i','',q))}
    else{g.append(nuevo('div','vale'));bl.append(nuevo('b','',q===1&&!items.length?'Puesto libre':'—'),nuevo('i','',q))}
    g.append(bl);gradas.append(g);G[q]={g,bl,hay:!!it}}
  casa.append(tras,nuevo('h2','','Más gustados'),gradas,del,per);
  const a=tras.getContext('2d'),f=del.getContext('2d');let W=0,H=0,vivo=true,ini=performance.now(),estallo=false,raf=0;const P=[];
  const medir=()=>{const k=Math.min(2,devicePixelRatio||1);W=casa.clientWidth;H=casa.clientHeight;for(const c of[tras,del]){c.width=W*k;c.height=H*k;c.getContext('2d').setTransform(k,0,0,k,0,0)}};
  medir();const ojo=new ResizeObserver(()=>{medir();if(poco.matches)cuadro(ini+9000)});ojo.observe(casa);
  const COL=['#ffcf33','#8fdcc2','#b9a5f5','#ff7d9c','#8ecbff','#fff'];
  function estalla(){for(let i=0;i<130;i++){const l=i%2?1:-1;P.push({x:l>0?-6:W+6,y:H*.72,vx:l*(140+Math.random()*420),vy:-(260+Math.random()*380),r:Math.random()*6,w:4+Math.random()*5,g:4+Math.random()*9,c:COL[i%6]})}}
  let ult=ini;
  function cuadro(t){const s=(t-ini)/1000,dt=Math.min(.05,(t-ult)/1000);ult=t;a.clearRect(0,0,W,H);f.clearRect(0,0,W,H);
    const caja=casa.getBoundingClientRect(),pos=q=>{const r=G[q].bl.getBoundingClientRect();return{x:r.left-caja.left,y:r.top-caja.top,w:r.width}};
    /* focos */
    a.globalCompositeOperation='lighter';
    for(const[q,ox,c]of[[1,.5,'255,214,90'],[2,.16,'170,190,255'],[3,.84,'255,160,120']]){const p=pos(q),mx=p.x+p.w/2+Math.sin(s*.7+q*2)*Math.max(8,140*Math.exp(-s*1.1)),x0=W*ox,g=a.createLinearGradient(x0,0,mx,H);
      g.addColorStop(0,`rgba(${c},.34)`);g.addColorStop(1,`rgba(${c},0)`);a.fillStyle=g;a.beginPath();a.moveTo(x0-8,-4);a.lineTo(x0+8,-4);a.lineTo(mx+p.w*.5,H);a.lineTo(mx-p.w*.5,H);a.fill()}
    a.globalCompositeOperation='source-over';
    /* palitos */
    const lado=W>700;
    if(items.length){const llega={1:2.05,2:1.35,3:.95};
      for(const q of[3,2,1]){if(!G[q].hay)continue;const k=s-llega[q];if(k<0)continue;const p=pos(q),x1=p.x+(lado?30:16),y1=p.y+1;
        const e=Math.min(1,k/.55),x0=x1+(q===2?-90:q===3?90:-70),alto=90,x=x0+(x1-x0)*e,y=(H+70)+(y1-H-70)*e-Math.sin(e*Math.PI)*alto;
        let m=q===1?postura(FESTEJO,(k-.55)/1.15):q===2?postura(APLAUSO,(k-.55)/.62):postura(SALUDO,(k-.55)/1.05);
        if(e<1)m={cad:23,pi:[-7,-5],pd:[6,-9],mi:[-12,-10],md:[13,-9],inc:.1};
        if(q===1)m.corona=k>.55;palito(f,x,y,q===1?1.32:1.12,m,'#fff',1)}
      if(s>2.1&&!estallo){estallo=true;if(!poco.matches)estalla()}}
    else{const p=pos(1),x=p.x+p.w/2;palito(f,x-8,p.y-1,1.5,DORMIDO(s),'#fff',1);f.fillStyle='#ffd95a';for(let i=0;i<3;i++){const u=(s*.42+i/3)%1;f.globalAlpha=Math.sin(u*Math.PI);f.font='900 '+(11+u*12)+'px Inter,system-ui,sans-serif';f.fillText('z',x+14+u*24+Math.sin(u*6)*4,p.y-50-u*46)}f.globalAlpha=1}
    for(let i=P.length-1;i>=0;i--){const c=P[i];c.vx*=1-1.3*dt;c.vy=Math.min(c.vy+520*dt,95+c.w*6);c.x+=c.vx*dt+Math.sin(t/240+c.r)*.7;c.y+=c.vy*dt;c.r+=dt*5;if(c.y>H+12){P.splice(i,1);continue}
      f.save();f.translate(c.x,c.y);f.rotate(c.r*.6);f.scale(1,Math.cos(c.r*1.7));f.fillStyle=c.c;f.fillRect(-c.w/2,-c.g/2,c.w,c.g);f.restore()}}
  function ciclo(t){if(!vivo)return;if(!casa.isConnected||casa.hidden)return fin();cuadro(t);raf=requestAnimationFrame(ciclo)}
  fin=()=>{vivo=false;cancelAnimationFrame(raf);ojo.disconnect();fin=null};
  if(poco.matches){vivo=false;requestAnimationFrame(()=>cuadro(ini+9000))}else raf=requestAnimationFrame(ciclo)}
window.GRPodio={pintar,quitar(casa){if(fin)fin();casa.hidden=true;casa.textContent=''}};
})();
