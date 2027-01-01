/* Monito diseñador: sentado encima del chat. Al pedirle algo, en el 3D abre un plano y dibuja tu modelo;
   en Partículas ajusta una consola y prueba la chispa. Clic en él para saltar. Se apaga en 🎉 Diversión. */
(()=>{
if(window.GRDis)return;
const pref=()=>{try{return localStorage.getItem('grc-fx-disena')!=='no'}catch(_){return true}},si=()=>pref()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUR=4500,H=124,PISO=102;
const cl=t=>Math.max(0,Math.min(1,t)),suave=t=>t*t*(3-2*t);

/* los bordes del modelo vistos en isométrica, ordenados de abajo hacia arriba */
function plano(partes){
  const S=[],vistos=new Set();
  for(const p of partes){const P=p.verts.map(v=>{const x=v[0]+p.pos[0],y=v[1]+p.pos[1],z=v[2]+p.pos[2];return[x*.82-z*.57,-y+(x*.34+z*.5)*.55]});
    for(const f of p.faces)for(let i=0;i<f.v.length;i++){const a=P[f.v[i]],b=P[f.v[(i+1)%f.v.length]];if(!a||!b)continue;
      const k=[a,b].map(q=>q.map(n=>n.toFixed(2)).join()).sort().join('|');if(!vistos.has(k)){vistos.add(k);S.push([a[0],a[1],b[0],b[1]])}}}
  if(!S.length)return[];
  /* si hay demasiadas líneas se quedan las más largas, que son las que dan la forma */
  const L=S.length>700?S.map(s=>[s,Math.hypot(s[2]-s[0],s[3]-s[1])]).sort((a,b)=>b[1]-a[1]).slice(0,700).map(x=>x[0]):S;
  const xs=L.flatMap(s=>[s[0],s[2]]),ys=L.flatMap(s=>[s[1],s[3]]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0||1,h=Math.max(...ys)-y0||1;
  return L.sort((a,b)=>Math.max(b[1],b[3])-Math.max(a[1],a[3])).map(s=>[(s[0]-x0)/w,(s[1]-y0)/h,(s[2]-x0)/w,(s[3]-y0)/h,w/h])}

function montar(antesDe,tipo){
  const c=document.createElement('canvas');c.className='gr-dis';c.setAttribute('aria-hidden','true');
  c.style.cssText='display:block;width:100%;height:'+H+'px;flex:none;margin:0 0 -18px;position:relative;z-index:3;cursor:pointer';
  antesDe.parentElement.insertBefore(c,antesDe);const g=c.getContext('2d');
  let obra=null,reloj=0;
  const terminar=()=>{if(!obra)return;const o=obra;obra=null;o.fin()};
  c.onclick=terminar;

  const linea=(...p)=>{g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.stroke()};
  const codo=(a,b,d)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[(a[0]+b[0])/2-dy/l*d,(a[1]+b[1])/2+dx/l*d]};
  const mez=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  function monito(p,mira,ahora){
    g.strokeStyle=g.fillStyle='#f3f1f8';g.lineWidth=4;g.lineCap=g.lineJoin='round';g.shadowColor='#000c';g.shadowBlur=3;
    linea(p.cue,p.cad);linea(p.cad,p.ri,p.pi);linea(p.cad,p.rd,p.pd);linea(p.cue,codo(p.cue,p.mi,6),p.mi);linea(p.cue,codo(p.cue,p.md,-6),p.md);
    g.beginPath();g.arc(p.cab[0],p.cab[1],11,0,7);g.fillStyle='#24212b';g.fill();g.stroke();g.shadowBlur=0;
    let dx=mira[0]-p.cab[0],dy=mira[1]-p.cab[1];const l=Math.hypot(dx,dy)||1;g.fillStyle='#f3f1f8';
    for(const s of[-3.5,3.5]){g.beginPath();g.ellipse(p.cab[0]+s+dx/l*2.4,p.cab[1]-1+dy/l*2.4,1.5,ahora%3200<130?.4:1.9,0,0,7);g.fill()}}
  const sentado=t=>{const a=Math.sin(t/420)*5;return{cad:[34,PISO-3],cue:[31,PISO-33],cab:[31,PISO-47],mi:[16,PISO-2],md:[50,PISO-6],ri:[50,PISO-1],pi:[51+a,PISO+18],rd:[55,PISO+1],pd:[59-a,PISO+19]}};
  const parado=()=>({cad:[34,PISO-28],cue:[34,PISO-58],cab:[34,PISO-72],mi:[20,PISO-34],md:[50,PISO-36],ri:[28,PISO-13],pi:[24,PISO+3],rd:[40,PISO-13],pd:[44,PISO+3]});
  const lapiz=(x,y)=>{g.save();g.translate(x,y);g.rotate(.62);g.fillStyle='#ffcf33';g.fillRect(-15,-2.5,12,5);g.fillStyle='#f2a6c4';g.fillRect(-19,-2.5,4,5);g.fillStyle='#e8b98a';g.beginPath();g.moveTo(-3,-2.5);g.lineTo(3,0);g.lineTo(-3,2.5);g.fill();g.restore()};

  function hojaPlano(w,T,o){
    const abre=suave(cl((T-550)/450))*(1-suave(cl((T-4150)/350)));if(abre<=0)return null;
    const x=66,y=6,W=(w-x-8)*abre,Alt=PISO-y-4;
    g.fillStyle='#17458f';g.beginPath();g.roundRect(x,y,W,Alt,5);g.fill();
    g.save();g.beginPath();g.rect(x,y,W,Alt);g.clip();g.strokeStyle='#ffffff1f';g.lineWidth=1;g.beginPath();for(let i=x;i<w;i+=12){g.moveTo(i,y);g.lineTo(i,y+Alt)}for(let j=y;j<y+Alt;j+=12){g.moveTo(x,j);g.lineTo(w,j)}g.stroke();
    const S=o.plano,av=cl((T-1500)/2350);let punta=null;
    if(S.length){const rel=S[0][4],tw=w-x-8-18,th=Alt-16,aw=Math.min(tw,th*rel),ah=aw/rel,px=x+9+(tw-aw)/2,py=y+8+(th-ah)/2,n=av*S.length;
      g.strokeStyle='#eaf4ff';g.lineWidth=1;g.lineCap='round';g.beginPath();
      for(let i=0;i<n;i++){const s=S[i],f=Math.min(1,n-i),ax=px+s[0]*aw,ay=py+s[1]*ah,bx=ax+(px+s[2]*aw-ax)*f,by=ay+(py+s[3]*ah-ay)*f;g.moveTo(ax,ay);g.lineTo(bx,by);punta=[bx,by]}g.stroke()}
    g.restore();g.fillStyle='#d9e6ff';for(const ex of[x-3,x+W-3]){g.beginPath();g.roundRect(ex,y-3,6,Alt+6,3);g.fill()}
    return av>0&&av<1?punta:null}

  function consola(w,T,o,t){
    const sale=suave(cl((T-500)/450))*(1-suave(cl((T-4200)/300)));if(sale<=0)return null;
    const x=68,W=w-x-8,base=PISO-2+(1-sale)*80;
    g.globalAlpha=sale;
    g.fillStyle='#100e16';g.beginPath();g.roundRect(x,base-94,W,40,6);g.fill();g.strokeStyle='#4a4459';g.lineWidth=1.5;g.stroke();
    /* pantalla: la chispa de prueba crece con cada ajuste */
    const av=cl((T-1200)/2700),fin=cl((T-3850)/500);
    g.save();g.beginPath();g.rect(x+2,base-92,W-4,36);g.clip();g.globalCompositeOperation='lighter';
    const n=Math.round(6+av*30);for(let i=0;i<n;i++){const f=((t/700+i*.137)%1),a=i*2.4,r=f*(12+av*24)*(1+fin*1.6);g.globalAlpha=sale*(1-f);g.fillStyle=o.color||'hsl('+((i*13+t/12)%360)+' 90% 62%)';g.beginPath();g.arc(x+W/2+Math.cos(a)*r*2,base-74+Math.sin(a)*r*.8,1.4+(1-f)*2.4,0,7);g.fill()}
    g.restore();g.globalAlpha=sale;
    g.fillStyle='#35303f';g.beginPath();g.roundRect(x,base-50,W,50,8);g.fill();g.strokeStyle='#0b0a0e';g.lineWidth=2;g.stroke();
    const paso=Math.floor(av*6),mandos=[];
    for(let i=0;i<3;i++){const kx=x+16+i*22,ky=base-34,v=cl(av*6-i*2),ang=-2.3+v*(2.4+i*.7);mandos[i*2]=[kx,ky];
      g.fillStyle='#1b1922';g.beginPath();g.arc(kx,ky,8,0,7);g.fill();g.strokeStyle=['#8fdcc2','#f2a9c9','#ffcf33'][i];g.lineWidth=2.5;g.beginPath();g.moveTo(kx,ky);g.lineTo(kx+Math.sin(ang)*8,ky-Math.cos(ang)*8);g.stroke();
      const sx=x+W-52+i*18,s=cl(av*6-i*2-1),sy=base-10-s*(14+i*7);mandos[i*2+1]=[sx,sy];
      g.strokeStyle='#0b0a0e';g.lineWidth=3;g.beginPath();g.moveTo(sx,base-42);g.lineTo(sx,base-8);g.stroke();g.fillStyle='#b9a6f2';g.beginPath();g.roundRect(sx-6,sy-3,12,6,2);g.fill()}
    for(let i=0;i<Math.min(W/10-2,14);i++){g.fillStyle=(Math.sin(t/90+i*1.7)>.2&&av>0)?'#8fdcc2':'#4a4459';g.fillRect(x+10+i*10,base-14,6,4)}
    g.globalAlpha=1;return T>1200&&T<3900?mandos[Math.min(5,paso)]:null}

  function cuadro(){
    clearTimeout(reloj);
    if(!c.isConnected)return;
    if(!c.getClientRects().length){if(obra)terminar();reloj=setTimeout(cuadro,600);return}
    c.style.visibility=si()?'':'hidden';
    const w=c.clientWidth,dpr=Math.min(2,devicePixelRatio||1),t=performance.now();
    if(c.width!==Math.round(w*dpr)){c.width=Math.round(w*dpr);c.height=H*dpr}
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,H);
    if(!obra){monito(sentado(t),[200,20],t)}
    else{const o=obra,T=t-o.t0,sube=suave(cl(T/450))*(1-suave(cl((T-4150)/350))),
        p={},a=sentado(t),b=parado();for(const n in a)p[n]=mez(a[n],b[n],sube);
      const punto=tipo==='plano'?hojaPlano(w,T,o):consola(w,T,o,t);let mira=[w/2,50];
      if(T>900&&T<1500){p.md=mez(p.md,[p.cab[0]+5,p.cab[1]+13],suave(cl((T-900)/200)));g.fillStyle='#ffcf33';g.font='800 17px system-ui';g.fillText('?',46,PISO-82+Math.sin(T/90)*3)}
      if(punto){mira=punto;const hombro=[p.cue[0],p.cue[1]+2],dx=punto[0]-hombro[0],dy=punto[1]-hombro[1],l=Math.hypot(dx,dy)||1,largo=Math.min(l-(tipo==='plano'?12:0),46);p.md=[hombro[0]+dx/l*largo,hombro[1]+dy/l*largo];
        /* se estira e inclina hacia lo que está tocando */
        const inc=Math.min(14,Math.max(0,l-46)*.16);p.cue=[p.cue[0]+inc,p.cue[1]];p.cab=[p.cab[0]+inc*1.4,p.cab[1]];p.md[0]+=inc}
      const listo=T>3950&&T<4350;if(listo){p.md=[56,PISO-66];p.mi=[14,PISO-64];mira=[34,200]}
      monito(p,mira,t);
      if(punto&&tipo==='plano')lapiz(p.md[0]+9,p.md[1]+6);
      if(listo){g.font='18px system-ui';g.fillText('👍',56,PISO-66)}
      if(T>=DUR)terminar()}
    reloj=setTimeout(cuadro,obra?16:80)}
  cuadro();
  return{trabajar(datos){
    if(!si()||!c.getClientRects().length)return Promise.resolve();
    terminar();
    return new Promise(res=>{obra={t0:performance.now(),fin:res,plano:datos&&datos.plano||[],color:datos&&datos.color||null};cuadro()})}}}
window.GRDis={montar,plano,DUR};
})();
