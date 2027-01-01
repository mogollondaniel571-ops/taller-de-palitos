/* Borrar explotando (Animador y Fuentes): lo borrado revienta en pedazos con fuego, humo y sonido.
   Con Atrás los pedazos regresan. Se apaga en 🎉 Diversión. */
(()=>{
/* ---------- sonido: se calcula muestra por muestra, sin archivos ---------- */
function sintetizar(sr,s,azar=Math.random){
  const dur=.9+1.9*s,N=Math.round(sr*dur),seco=new Float32Array(N),R=()=>azar()*2-1,
    paso=f=>1-Math.exp(-2*Math.PI*f/sr);
  /* 1. chasquido inicial, 2. estallido que se va apagando en agudos, 3. golpe grave, 4. retumbar */
  let hp=0,a=0,b=0,c=0,cafe=0,r1=0,r2=0,fase=0,mod=1,meta=1;
  for(let i=0;i<N;i++){const t=i/sr,w=R();
    hp+=paso(1800)*(w-hp);
    const chas=(w-hp)*Math.exp(-t/.006)*1.3+(t>.011&&t<.03?(w-hp)*Math.exp(-(t-.011)/.004)*.8:0);
    const f=paso(140+7500*Math.exp(-t/(.07+.07*s)));a+=f*(R()-a);b+=f*(a-b);
    const golpe=b*Math.min(1,t/.002)*(Math.exp(-t/(.07+.1*s))*3.2+Math.exp(-t/(.3+.35*s))*.9);
    fase+=2*Math.PI*(34+(75+35*(1-s))*Math.exp(-t/.075))/sr;
    const grave=Math.sin(fase)*Math.min(1,t/.004)*Math.exp(-t/(.13+.38*s))*(.35+.95*s);
    if(i%Math.round(sr*.028)===0)meta=.4+azar()*1.2;mod+=.002*(meta-mod);
    cafe=(cafe+.02*w)/1.02;r1+=paso(190)*(cafe*3.5-r1);r2+=paso(190)*(r1-r2);
    const retumbo=r2*mod*(1-Math.exp(-t/.04))*Math.exp(-t/(.3+.65*s))*(.8+2.2*s);
    c=chas+golpe*1.5+grave+retumbo*2;
    seco[i]=Math.tanh(c*1.7)}
  /* 5. escombros: piedritas y astillas que caen después */
  const granos=Math.round(25+150*s);
  for(let g=0;g<granos;g++){const ini=.04+Math.pow(azar(),1.7)*dur*.72,f=500+Math.pow(azar(),2)*5200,largo=.003+azar()*.018,amp=(.08+azar()*.3)*Math.exp(-ini/(.35+.5*s)),
      k=2*Math.cos(2*Math.PI*f/sr),q=Math.exp(-1/(sr*largo*.35));let y1=0,y2=0;
    for(let i=0,n=Math.round(sr*largo*2),o=Math.round(ini*sr);i<n&&o+i<N;i++){const y=(i<sr*.0015?R():0)+k*q*y1-q*q*y2;y2=y1;y1=y;seco[o+i]+=y*amp*.12}}
  /* 6. eco del lugar: distinto en cada oído para que suene amplio */
  const sala=(retardos,todo)=>{const out=new Float32Array(N);
    for(const ms of retardos){const d=Math.round(sr*ms/1000),buf=new Float32Array(d);let p=0,lp=0;for(let i=0;i<N;i++){const y=buf[p];lp+=.35*(y-lp);buf[p]=seco[i]+lp*(.72+.1*s);p=(p+1)%d;out[i]+=y/retardos.length}}
    for(const ms of todo){const d=Math.round(sr*ms/1000),buf=new Float32Array(d);let p=0;for(let i=0;i<N;i++){const y=buf[p],v=out[i]+y*.6;buf[p]=v;out[i]=y-v*.6;p=(p+1)%d}}
    return out};
  const canales=[sala([29.7,37.1,41.1,47.9],[5,1.7]),sala([31.3,35.3,43.7,50.3],[5.6,1.9])];
  let pico=0;for(const e of canales)for(let i=0;i<N;i++){e[i]=seco[i]*.85+e[i]*(.35+.25*s);pico=Math.max(pico,Math.abs(e[i]))}
  const vol=(.5+.42*s)/(pico||1),cola=Math.round(sr*.12);
  for(const e of canales){for(let i=0;i<N;i++)e[i]*=vol;for(let i=0;i<cola;i++)e[N-1-i]*=i/cola}
  return canales}
if(typeof window==='undefined'){module.exports={sintetizar};return}

const pref=k=>{try{return localStorage.getItem('grc-fx-'+k)!=='no'}catch(_){return true}};
const si=()=>pref('bomba')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
let AC=null,salida=null,ultimo=0;
function audio(){
  if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();salida=AC.createDynamicsCompressor();salida.threshold.value=-9;salida.ratio.value=5;salida.connect(AC.destination)}
  if(AC.state==='suspended')AC.resume();return AC}
function sonar(s,alReves){
  if(!pref('sonido'))return;const ac=audio();if(!ac)return;
  let canales=sintetizar(ac.sampleRate,alReves?Math.min(s,.4):s);
  if(alReves)canales=canales.map(c=>{const n=Math.min(c.length,Math.round(ac.sampleRate*.5)),o=c.slice(0,n).reverse();for(let i=0;i<n;i++)o[i]*=Math.pow(i/n,.5)*.55;return o});
  const buf=ac.createBuffer(2,canales[0].length,ac.sampleRate);canales.forEach((c,i)=>buf.getChannelData(i).set(c));
  const f=ac.createBufferSource();f.buffer=buf;f.connect(salida);f.start()}

/* ---------- dibujos de llama y humo ---------- */
let SP=null;
function sprites(){
  if(SP)return SP;
  const bola=paradas=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);paradas.forEach(([p,col])=>g.addColorStop(p,col));x.fillStyle=g;x.fillRect(0,0,64,64);return c};
  return SP={blanco:bola([[0,'rgba(255,255,245,1)'],[.45,'rgba(255,225,130,.75)'],[1,'rgba(255,140,0,0)']]),
    naranja:bola([[0,'rgba(255,190,40,.95)'],[.55,'rgba(250,95,10,.7)'],[1,'rgba(190,20,0,0)']]),
    rojo:bola([[0,'rgba(210,60,10,.85)'],[.6,'rgba(120,20,5,.5)'],[1,'rgba(60,0,0,0)']]),
    humo:bola([[0,'rgba(75,68,78,.7)'],[.6,'rgba(60,54,64,.4)'],[1,'rgba(40,36,44,0)']])}}

/* ---------- recortar lo borrado y partirlo en astillas ---------- */
function recortar(lienzo,el){
  const k=Math.min(1,900/lienzo.width),W=Math.max(1,Math.round(lienzo.width*k)),H=Math.max(1,Math.round(lienzo.height*k)),c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(lienzo,0,0,W,H);const d=x.getImageData(0,0,W,H).data;
  let x0=W,y0=H,x1=-1,y1=-1,n=0;for(let y=0;y<H;y++)for(let i=0;i<W;i++)if(d[(y*W+i)*4+3]>50){n++;if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}
  if(n<14)return null;
  const w=x1-x0+1,h=y1-y0+1,img=document.createElement('canvas');img.width=w;img.height=h;img.getContext('2d').drawImage(c,x0,y0,w,h,0,0,w,h);
  /* rejilla torcida: cada celda da dos triángulos */
  const lado=Math.max(5,Math.sqrt(w*h/90)),nx=Math.max(1,Math.round(w/lado)),ny=Math.max(1,Math.round(h/lado)),V=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)V.push([i/nx*w+(i&&i<nx?(Math.random()-.5)*w/nx*.7:0),j/ny*h+(j&&j<ny?(Math.random()-.5)*h/ny*.7:0)]);
  const astillas=[],puntos=[];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=V[j*(nx+1)+i],b=V[j*(nx+1)+i+1],cc=V[(j+1)*(nx+1)+i+1],dd=V[(j+1)*(nx+1)+i];
    for(const t of[[a,b,cc],[a,cc,dd]]){const mx=Math.floor(Math.min(t[0][0],t[1][0],t[2][0])),my=Math.floor(Math.min(t[0][1],t[1][1],t[2][1])),
        tw=Math.ceil(Math.max(t[0][0],t[1][0],t[2][0]))-mx,th=Math.ceil(Math.max(t[0][1],t[1][1],t[2][1]))-my;if(tw<1||th<1)continue;
      const s=document.createElement('canvas');s.width=tw;s.height=th;const y=s.getContext('2d',{willReadFrequently:true});y.beginPath();t.forEach((p,q)=>y[q?'lineTo':'moveTo'](p[0]-mx,p[1]-my));y.closePath();y.clip();y.drawImage(img,-mx,-my);
      const px=y.getImageData(0,0,tw,th).data;let hay=0,sx=0,sy=0;for(let q=3;q<px.length;q+=4)if(px[q]>50){hay++;sx+=(q>>2)%tw;sy+=(q>>2)/tw|0}
      if(hay<4)continue;
      const quemado=document.createElement('canvas');quemado.width=tw;quemado.height=th;const z=quemado.getContext('2d');z.drawImage(s,0,0);z.globalCompositeOperation='source-atop';z.fillStyle='#1a0b06';z.fillRect(0,0,tw,th);
      astillas.push({s,quemado,x:mx+tw/2,y:my+th/2,w:tw,h:th});puntos.push([mx+sx/hay,my+sy/hay])}}
  return{img,astillas,puntos,el,fx:x0/W,fy:y0/H,fw:w/W,fh:h/H,parte:n/(W*H)}}

/* ---------- escena ---------- */
let capa=null,g=null,escenas=[],andando=false;
function lienzo(){
  if(!capa){capa=document.createElement('canvas');capa.id='gr-boom';capa.setAttribute('aria-hidden','true');capa.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483003';document.body.appendChild(capa);g=capa.getContext('2d')}
  if(capa.width!==innerWidth||capa.height!==innerHeight){capa.width=innerWidth;capa.height=innerHeight}}
function lugar(p){const r=p.el.getBoundingClientRect(),w=p.fw*r.width,h=p.fh*r.height;return{r,x:r.left+p.fx*r.width,y:r.top+p.fy*r.height,w,h,k:w/p.img.width,q:h/p.img.height}}
const medida=(p,L)=>Math.max(.06,Math.min(1,Math.sqrt(L.w*L.h)/Math.sqrt(L.r.width*L.r.height)*.85+p.parte*1.6));
const al=(a,b)=>a+Math.random()*(b-a);
function estallar(p){
  const L=lugar(p);if(!L.r.width)return;lienzo();const s=medida(p,L),D=Math.max(45,Math.min(420,Math.max(L.w,L.h))),cx=L.x+L.w/2,cy=L.y+L.h/2,part=[];
  const punto=()=>{const q=p.puntos[Math.random()*p.puntos.length|0]||[p.img.width/2,p.img.height/2];return[L.x+q[0]*L.k,L.y+q[1]*L.q]};
  for(const a of p.astillas){const x=L.x+a.x*L.k,y=L.y+a.y*L.q,an=Math.atan2(y-cy,x-cx)+al(-.5,.5),v=al(3,9)+s*al(2,11);
    part.push({t:'astilla',a,x,y,vx:Math.cos(an)*v,vy:Math.sin(a.x+a.y)*1.5+Math.sin(an)*v-al(1,6),g:0,vg:al(-.35,.35),v:1,m:al(.012,.022)})}
  for(let i=0,n=Math.round(22+50*s);i<n;i++){const[x,y]=punto(),an=al(0,6.283),v=al(.3,1)*D*.022;part.push({t:'fuego',x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-al(0,1.5),s:D*al(.08,.2),v:al(.75,1.1),m:al(.025,.05)})}
  for(let i=0,n=Math.round(25+70*s);i<n;i++){const[x,y]=punto(),an=al(0,6.283),v=al(4,10)+s*al(0,10);part.push({t:'chispa',x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-2,s:al(1,2.8),v:1,m:al(.018,.04)})}
  for(let i=0,n=Math.round(10+18*s);i<n;i++){const[x,y]=punto();part.push({t:'humo',x,y,vx:al(-1.4,1.4),vy:al(-2,.2),s:D*al(.1,.22),v:al(.9,1.2),m:al(.009,.016),espera:al(3,14)})}
  escenas.push({tipo:'boom',part,cx,cy,D,s,t0:performance.now()});
  if(p.el.animate){const m=3+s*13;p.el.animate([0,1,2,3,4,5,6].map(i=>({translate:i===6?'0px 0px':al(-m,m)*(1-i/6)+'px '+al(-m,m)*(1-i/6)+'px'})),{duration:220+s*280})}
  sonar(s,false);arrancar()}
function regresar(p){
  const L=lugar(p);if(!L.r.width)return;lienzo();const s=medida(p,L),D=Math.max(45,Math.min(420,Math.max(L.w,L.h))),cx=L.x+L.w/2,cy=L.y+L.h/2;
  /* tapa del color del fondo para que el dibujo aparezca cuando llegan los pedazos */
  let color=null;try{const o=document.createElement('canvas');o.width=o.height=1;const x=o.getContext('2d',{willReadFrequently:true}),q=p.puntos[0];
    x.drawImage(p.el,(p.fx+q[0]/p.img.width*p.fw)*p.el.width,(p.fy+q[1]/p.img.height*p.fh)*p.el.height,1,1,0,0,1,1);const d=x.getImageData(0,0,1,1).data;if(d[3]>200)color='rgb('+d[0]+','+d[1]+','+d[2]+')'}catch(_){}
  let tapa=null;if(color){tapa=document.createElement('canvas');tapa.width=p.img.width;tapa.height=p.img.height;const x=tapa.getContext('2d');x.drawImage(p.img,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,tapa.width,tapa.height)}
  const part=p.astillas.map(a=>{const x=L.x+a.x*L.k,y=L.y+a.y*L.q,an=Math.atan2(y-cy,x-cx)+al(-.6,.6),d=D*al(.35,1.1);return{a,x,y,dx:Math.cos(an)*d,dy:Math.sin(an)*d-al(0,40),g:al(-3,3)}});
  escenas.push({tipo:'regreso',part,L,tapa,cx,cy,D,s,t0:performance.now()});
  sonar(s,true);arrancar()}
const astilla=(a,img,x,y,giro,L,alfa)=>{g.save();g.globalAlpha=alfa;g.translate(x,y);g.rotate(giro);g.drawImage(img,-a.w*L.k/2,-a.h*L.q/2,a.w*L.k,a.h*L.q);g.restore()};
function arrancar(){
  if(andando)return;andando=true;let antes=performance.now();const img=sprites();
  const cuadro=t=>{const dt=Math.min(2.5,Math.max(0,(t-antes)/16.7));antes=t;g.clearRect(0,0,capa.width,capa.height);
    for(const e of escenas){const edad=Math.max(0,(t-e.t0)/1000);g.globalCompositeOperation='source-over';
      if(e.tipo==='regreso'){const k=Math.min(1,edad/.48),q=1-k*k*(3-2*k),L=e.L;
        if(e.tapa&&k<1){g.globalAlpha=1;g.drawImage(e.tapa,L.x,L.y,L.w,L.h)}
        for(const a of e.part)astilla(a.a,a.a.s,a.x+a.dx*q,a.y+a.dy*q,a.g*q,L,Math.min(1,.25+k*1.5));
        if(k>.8){g.globalCompositeOperation='lighter';g.globalAlpha=(1-k)*5;const R=e.D*.6;g.drawImage(img.blanco,e.cx-R,e.cy-R,R*2,R*2)}
        e.fin=k>=1;continue}
      const L=e.escala||(e.escala={k:1,q:1});
      for(const a of e.part){if(a.espera>0){a.espera-=dt;continue}a.v-=a.m*dt;if(a.v<=0)continue;
        if(a.t==='astilla'){a.vy+=.5*dt;a.vx*=1-.012*dt;a.g+=a.vg*dt}
        else if(a.t==='fuego'){a.vx*=1-.09*dt;a.vy=a.vy*(1-.09*dt)-.22*dt}
        else if(a.t==='chispa'){a.vy+=.35*dt;a.vx*=1-.025*dt}
        else{a.vx*=1-.02*dt;a.vy=a.vy*(1-.02*dt)-.03*dt}
        a.x+=a.vx*dt;a.y+=a.vy*dt}
      const vivos=e.part.filter(a=>a.v>0);
      for(const a of vivos)if(a.t==='humo'&&!(a.espera>0)){const r=a.s*(2.4-a.v*1.4);g.globalAlpha=Math.min(1,a.v)*Math.min(1,(1.2-a.v)*3)*.75;g.drawImage(img.humo,a.x-r,a.y-r,r*2,r*2)}
      for(const a of vivos)if(a.t==='fuego'){const r=a.s*(1.5-a.v*.55);g.globalCompositeOperation=a.v>.7?'lighter':'source-over';g.globalAlpha=Math.min(1,a.v*1.7);g.drawImage(a.v>.7?img.blanco:a.v>.35?img.naranja:img.rojo,a.x-r,a.y-r,r*2,r*2)}
      g.globalCompositeOperation='source-over';
      /* las astillas salen con su color, se encienden y terminan carbonizadas */
      const esc=e.tam;for(const a of vivos)if(a.t==='astilla'){const al1=Math.min(1,a.v*2.2);astilla(a.a,a.a.s,a.x,a.y,a.g,esc,al1);astilla(a.a,a.a.quemado,a.x,a.y,a.g,esc,al1*Math.max(0,Math.min(.9,(.85-a.v)*2)))}
      g.globalCompositeOperation='lighter';g.lineCap='round';
      for(const a of vivos)if(a.t==='chispa'){g.globalAlpha=Math.min(1,a.v*1.8);g.strokeStyle=a.v>.6?'#fff3b8':a.v>.3?'#ffa02e':'#e23b0c';g.lineWidth=a.s;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.x-a.vx*1.8,a.y-a.vy*1.8);g.stroke()}
      /* destello y onda expansiva */
      if(edad<.18){const R=e.D*(.45+edad*4);g.globalAlpha=1-edad/.18;g.drawImage(img.blanco,e.cx-R,e.cy-R,R*2,R*2)}
      if(edad<.42){const k=edad/.42,R=e.D*(.2+(1-Math.pow(1-k,3))*(.7+e.s));g.globalAlpha=(1-k)*.8;g.strokeStyle='#ffe2b0';g.lineWidth=2+(1-k)*(5+14*e.s);g.beginPath();g.arc(e.cx,e.cy,R,0,6.283);g.stroke()}
      e.fin=!vivos.length}
    escenas=escenas.filter(e=>!e.fin);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    if(escenas.length)requestAnimationFrame(cuadro);else{andando=false;g.clearRect(0,0,capa.width,capa.height)}};
  requestAnimationFrame(cuadro)}

/* ---------- lo que usan las herramientas ---------- */
/* borrado: dibujo de solo lo que desapareció, con la misma forma que el lienzo «el» */
function borrado(dibujo,el){
  if(!si()||!el||!el.getClientRects().length)return null;
  const p=recortar(dibujo,el);if(!p)return null;
  explotar(p);return p}
function explotar(p){if(!si())return;ultimo=performance.now();dispatchEvent(new Event('gr-boom'));estallar(p);const e=escenas[escenas.length-1];if(e){const L=lugar(p);e.tam={k:L.k,q:L.q}}}
function volver(p){if(!si())return;ultimo=performance.now();regresar(p)}
/* el sonido del navegador solo arranca después de un toque */
addEventListener('pointerdown',()=>{if(pref('sonido')&&pref('bomba'))audio()},{once:true,capture:true});
window.GRBoom={borrado,explotar,volver,si,reciente:()=>performance.now()-ultimo<400,sintetizar};
})();
