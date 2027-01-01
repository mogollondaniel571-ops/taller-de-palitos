/* Intro: logo y nombre; el monito se para, toma un lápiz, dibuja el símbolo de carga (4 s),
   agarra un bote de basura y se lleva todo como fantasmas. Una vez por sesión; se apaga en 🎉 Diversión. */
(()=>{
const lee=(s,k)=>{try{return s.getItem(k)}catch(_){return null}};
const en=(document.documentElement.lang||'es').startsWith('en');
const AN=420,AL=440,DIBUJA=1750,CARGA=4000,BOTE=DIBUJA+CARGA,BORRA=BOTE+700,ADIOS=BORRA+1150,FIN=ADIOS+750;
let viva=null;
function ver(){
  if(viva)return;
  const v=document.createElement('div');v.id='gr-intro';v.style.cssText='position:fixed;inset:0;z-index:2147483600;background:radial-gradient(circle at 50% 40%,#262233,#100e16 70%)';
  const c=document.createElement('canvas');c.setAttribute('aria-label','Game Resources Creator');c.style.cssText='position:absolute;inset:0;width:100%;height:100%';
  const salta=document.createElement('button');salta.type='button';salta.textContent='⏭ '+(en?'Skip':'Saltar');salta.style.cssText='position:absolute;right:22px;bottom:20px;padding:9px 16px;border-radius:10px;border:1px solid #5a5470;background:#2f2b38;color:#f3f1f8;font:700 13px Inter,system-ui,sans-serif;cursor:pointer';
  v.append(c,salta);document.body.appendChild(v);viva=v;
  const g=c.getContext('2d');let T=0,antes=null,raf=0,fijo=null,mx=null,my=null,k=1,ox=0,oy=0,polvo=[],fantasmas=null;
  const quitar=()=>{cancelAnimationFrame(raf);v.remove();viva=null;removeEventListener('keydown',tecla,true);window.GRIntro.ir=null};
  const tecla=e=>{e.stopImmediatePropagation();e.preventDefault();if(e.key==='Escape'||e.key==='Enter'||e.key===' ')quitar()};
  addEventListener('keydown',tecla,true);salta.onclick=quitar;
  v.addEventListener('pointermove',e=>{mx=(e.clientX-ox)/k;my=(e.clientY-oy)/k});

  const cl=t=>Math.max(0,Math.min(1,t)),tramo=(a,b)=>cl((T-a)/(b-a)),suave=t=>t*t*(3-2*t),rebote=t=>1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2);
  /* ---------- poses del monito: cada punto es [x,y] ---------- */
  const SENTADO={cad:[112,392],cue:[100,350],mi:[76,402],md:[132,384],ri:[142,368],pi:[168,404],rd:[152,378],pd:[180,400]},
    PARADO={cad:[140,346],cue:[140,296],mi:[114,340],md:[168,338],ri:[127,376],pi:[118,408],rd:[153,376],pd:[164,408]},
    AGACHA={cad:[142,362],cue:[170,320],mi:[136,366],md:[204,392],ri:[122,380],pi:[118,408],rd:[170,378],pd:[164,408]};
  const mezcla=(a,b,t)=>{const o={};for(const n in a)o[n]=[a[n][0]+(b[n][0]-a[n][0])*t,a[n][1]+(b[n][1]-a[n][1])*t];return o};
  const C={x:262,y:300,r:38},A0=-Math.PI/2;
  function pose(){
    if(T<450)return SENTADO;
    if(T<950)return mezcla(SENTADO,PARADO,suave(tramo(450,950)));
    if(T<1250)return mezcla(PARADO,AGACHA,suave(tramo(950,1250)));
    const dib=p=>{const a=A0+p*Math.PI*1.65,tx=C.x+Math.cos(a)*C.r,ty=C.y+Math.sin(a)*C.r,o=mezcla(PARADO,PARADO,0);o.md=[tx-32,ty+18];o.cue=[146+p*4,296+Math.sin(p*6.3)*4];return o};
    if(T<DIBUJA)return mezcla(AGACHA,dib(0),suave(tramo(1250,DIBUJA)));
    if(T<DIBUJA+900)return dib(suave(tramo(DIBUJA,DIBUJA+900)));
    const espera=mezcla(PARADO,PARADO,0),s=Math.abs(Math.sin(T/190));espera.md=[176,334];espera.pd=[166,408-s*7];
    if(T<BOTE-400)return mezcla(dib(1),espera,suave(tramo(DIBUJA+900,DIBUJA+1250)));
    const lado=mezcla(PARADO,PARADO,0);lado.cue=[128,304];lado.mi=[86,372];lado.md=[104,368];
    if(T<BOTE+250)return mezcla(espera,lado,suave(tramo(BOTE-400,BOTE+250)));
    const alza=mezcla(PARADO,PARADO,0);alza.cue=[146,292];alza.mi=[166,262];alza.md=[200,266];alza.ri=[122,374];alza.pi=[108,408];
    /* sube el bote pasando por delante del pecho, para no taparse la cara */
    const frente=mezcla(PARADO,PARADO,0);frente.cue=[140,298];frente.mi=[170,348];frente.md=[200,346];
    const u=tramo(BOTE+250,BORRA);return u<.5?mezcla(lado,frente,suave(u*2)):mezcla(frente,alza,rebote(u*2-1))}
  const linea=(...p)=>{g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.stroke()};
  const codo=(a,b,d)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[(a[0]+b[0])/2-dy/l*d,(a[1]+b[1])/2+dx/l*d]};
  function monito(p,color){
    g.strokeStyle=color;g.fillStyle=color;g.lineWidth=7;g.lineCap=g.lineJoin='round';
    const h=[p.cue[0]+(p.cue[0]-p.cad[0])*.42,p.cue[1]+(p.cue[1]-p.cad[1])*.42];
    linea(p.cue,p.cad);linea(p.cad,p.ri,p.pi);linea(p.cad,p.rd,p.pd);linea(p.cue,codo(p.cue,p.mi,9),p.mi);linea(p.cue,codo(p.cue,p.md,-9),p.md);
    g.beginPath();g.arc(h[0],h[1],19,0,7);g.fillStyle='#16131e';g.fill();g.stroke();
    /* mira al mouse; si no, a lo que está haciendo */
    let dx=(mx??(T<BOTE?262:200))-h[0],dy=(my??(T<BOTE?300:150))-h[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    g.fillStyle=color;for(const s of[-6,6]){g.beginPath();g.ellipse(h[0]+s+dx*4,h[1]-2+dy*4,2.4,T%2600<110?.6:3,0,0,7);g.fill()}}
  function lapiz(x,y,ang){
    g.save();g.translate(x,y);g.rotate(ang);g.lineJoin='round';
    g.fillStyle='#ffcf33';g.fillRect(-8,-5,34,10);g.fillStyle='#f2a6c4';g.fillRect(-15,-5,7,10);g.fillStyle='#c9c6d6';g.fillRect(-9,-5,3,10);
    g.beginPath();g.moveTo(26,-5);g.lineTo(38,0);g.lineTo(26,5);g.closePath();g.fillStyle='#e8b98a';g.fill();g.beginPath();g.moveTo(34,-1.7);g.lineTo(38,0);g.lineTo(34,1.7);g.closePath();g.fillStyle='#171a24';g.fill();g.restore()}
  function bote(x,y,giro,tapa){
    g.save();g.translate(x,y);g.rotate(giro);g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#0b0a0e';
    g.fillStyle='#8fdcc2';g.beginPath();g.moveTo(-22,-22);g.lineTo(22,-22);g.lineTo(17,28);g.lineTo(-17,28);g.closePath();g.fill();g.stroke();
    g.lineWidth=3;for(const s of[-9,0,9]){g.beginPath();g.moveTo(s,-13);g.lineTo(s*.85,19);g.stroke()}
    g.translate(-26,-27);g.rotate(-tapa*1.9);g.lineWidth=4;g.fillStyle='#b5ead9';g.beginPath();g.roundRect(0,-6,52,9,4);g.fill();g.stroke();g.beginPath();g.roundRect(18,-13,16,7,3);g.fill();g.stroke();g.restore()}

  /* ---------- logo, nombre y símbolo de carga ---------- */
  function logo(x){const e=Math.max(0,rebote(tramo(0,550)));x.save();x.translate(210,92);x.scale(e*3,e*3);x.translate(-16,-16);
    x.fillStyle='#ffcf33';x.beginPath();x.roundRect(0,0,32,32,9);x.fill();x.strokeStyle='#171a24';x.lineWidth=2;x.lineCap=x.lineJoin='round';
    x.beginPath();x.arc(16,9.5,3.6,0,7);x.stroke();x.beginPath();x.moveTo(16,13.5);x.lineTo(16,20.5);x.moveTo(10,17);x.lineTo(16,15.5);x.lineTo(22,17);x.moveTo(16,20.5);x.lineTo(12,26.5);x.moveTo(16,20.5);x.lineTo(20,26.5);x.stroke();x.restore()}
  function nombre(x){const a=tramo(300,800);x.save();x.globalAlpha=a;x.fillStyle='#f3f1f8';x.textAlign='center';x.font='800 27px Inter,system-ui,sans-serif';x.fillText('Game Resources Creator',210,180+(1-suave(a))*14);x.restore()}
  function carga(x){
    if(T<DIBUJA)return;const p=suave(tramo(DIBUJA,DIBUJA+900)),gira=T<DIBUJA+900?0:(T-DIBUJA-900)/1000*5.2,lleno=tramo(DIBUJA,BOTE);
    x.save();x.lineCap='round';x.translate(C.x,C.y);x.rotate(gira);
    const N=24;for(let i=0;i<N*p;i++){const a=A0+i/N*Math.PI*1.65,b=A0+Math.min((i+1)/N,p)*Math.PI*1.65;x.strokeStyle='hsl('+(255+i*5)+' 85% '+(52+i*1.2)+'%)';x.lineWidth=5+i/N*6;x.beginPath();x.arc(0,0,C.r,a,b+.02);x.stroke()}
    x.restore();
    if(T>DIBUJA+900){x.fillStyle='#f3f1f8';x.textAlign='center';x.textBaseline='middle';x.font='800 17px Inter,system-ui,sans-serif';x.fillText(Math.round(lleno*100)+'%',C.x,C.y+1)}}

  /* ---------- fantasmas: cada cosa se ondula, palidece y entra al bote ---------- */
  function hoja(pinta){const s=document.createElement('canvas');s.width=AN*2;s.height=AL*2;const x=s.getContext('2d');x.scale(2,2);pinta(x);return s}
  function palido(s){const o=document.createElement('canvas');o.width=s.width;o.height=s.height;const x=o.getContext('2d');x.drawImage(s,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(190,215,255,.78)';x.fillRect(0,0,o.width,o.height);return o}
  const BOCA={x:196,y:234};
  function fantasma(f,t){
    if(t<=0){g.drawImage(f.s,0,0,AN,AL);return}
    if(t>=1)return;const e=t*t*t,img=t<.18?f.s:f.p,escala=1-e*.96;
    g.save();g.globalAlpha=(1-e*.5)*(t<.18?1:.88);g.shadowColor='#a9c8ff';g.shadowBlur=18*Math.min(1,t*4);
    g.translate(f.x+(BOCA.x-f.x)*e,f.y+(BOCA.y-f.y)*e-Math.sin(t*Math.PI)*34);g.rotate(e*2.2*f.giro);g.scale(escala,escala*(1+e*.5));g.translate(-f.x,-f.y);
    const paso=6,amp=Math.sin(Math.min(1,t*2.2)*Math.PI/2)*13;
    for(let y=f.y0;y<f.y1;y+=paso)g.drawImage(img,0,y*2,AN*2,paso*2,Math.sin(y*.09+T/75)*amp,y,AN,paso+.6);
    g.restore();
    if(Math.random()<.5)polvo.push({x:f.x+(BOCA.x-f.x)*e+(Math.random()-.5)*90*escala,y:f.y+(BOCA.y-f.y)*e+(Math.random()-.5)*30,v:1})}
  function espiritu(x,y,a,e){g.save();g.globalAlpha=a;g.translate(x,y);g.scale(e,e);g.fillStyle='#dce8ff';g.shadowColor='#a9c8ff';g.shadowBlur=16;
    g.beginPath();g.arc(0,0,15,Math.PI,0);g.lineTo(15,18);for(let i=2;i>=-3;i--)g.quadraticCurveTo(i*5+2.5,18+(i&1?7:-1),i*5,18);g.closePath();g.fill();g.shadowBlur=0;g.fillStyle='#16131e';for(const s of[-5,5]){g.beginPath();g.ellipse(s,0,2.5,3.6,0,0,7);g.fill()}g.restore()}

  function cuadro(ahora){
    if(antes!==null)T+=Math.min(50,ahora-antes);antes=ahora;if(fijo!==null)T=fijo;
    const W=innerWidth,H=innerHeight,dpr=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
    k=Math.min(W/AN,H/AL,1.6);ox=(W-AN*k)/2;oy=(H-AL*k)/2;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.translate(ox,oy);g.scale(k,k);
    const p=pose(),ido=tramo(ADIOS-250,ADIOS+350);
    g.globalAlpha=tramo(150,500)*(1-ido);g.strokeStyle='#3b3647';g.lineWidth=3;g.lineCap='round';linea([60,414],[360,414]);
    if(T<BORRA){fantasmas=null;logo(g);nombre(g);carga(g)}
    else{fantasmas=fantasmas||[[logo,210,92,40,145,-1],[nombre,210,171,145,200,1],[carga,C.x,C.y,250,350,-1]].map(([d,x,y,y0,y1,giro],i)=>{const s=hoja(d);return{s,p:palido(s),x,y,y0,y1,giro,ini:BORRA+i*170}});
      for(const f of fantasmas)fantasma(f,tramo(f.ini,f.ini+760))}
    g.globalAlpha=1-ido;
    const figura=ido>0?'#cfe0ff':'#f3f1f8';
    g.save();if(ido>0){g.translate(Math.sin(T/80)*ido*9,-ido*ido*110);g.shadowColor='#a9c8ff';g.shadowBlur=20}
    monito(p,figura);
    /* el lápiz: tirado en el piso, en la mano o guardado */
    if(T<1250)lapiz(202,404,-.08);else if(T<BOTE-150){const q=T<DIBUJA?suave(tramo(1250,DIBUJA)):1;lapiz(p.md[0],p.md[1],-.08+(-.52+.08)*q)}else lapiz(206,404,-.08);
    if(T>BOTE-450){const cae=suave(tramo(BOTE-450,BOTE-100)),sube=tramo(BOTE+250,BORRA),sacude=T>BORRA&&T<ADIOS?Math.sin(T/45)*.09:0,
        x=T<BOTE+250?78:(p.mi[0]+p.md[0])/2,y=T<BOTE+250?382-(1-cae)*420:(p.mi[1]+p.md[1])/2-6;
      bote(x,y,suave(sube)*.35+sacude,T<ADIOS?suave(tramo(BOTE+450,BORRA)):1-suave(tramo(ADIOS,ADIOS+150)))}
    g.restore();g.globalAlpha=1;
    for(const a of polvo){a.x+=(BOCA.x-a.x)*.09;a.y+=(BOCA.y-a.y)*.09;a.v-=.03;g.globalAlpha=Math.max(0,a.v);g.fillStyle='#cfe0ff';g.beginPath();g.arc(a.x,a.y,2.2,0,7);g.fill()}
    polvo=polvo.filter(a=>a.v>0);g.globalAlpha=1;
    /* un fantasmita se despide y se ve la app */
    const u=tramo(ADIOS,FIN);if(u>0&&u<1)espiritu(200+Math.sin(u*9)*22,250-u*190,Math.sin(u*Math.PI),.8+u*.9);
    v.style.background=T<ADIOS+150?'radial-gradient(circle at 50% 40%,#262233,#100e16 70%)':'rgba(16,14,22,'+(1-tramo(ADIOS+150,FIN))+')';
    salta.style.opacity=String(1-u);if(T>ADIOS+300)v.style.pointerEvents='none';
    if(T>=FIN&&fijo===null)return quitar();
    raf=requestAnimationFrame(cuadro)}
  raf=requestAnimationFrame(cuadro);
  window.GRIntro.ir=ms=>{fijo=ms;if(ms!==null)T=ms}}
window.GRIntro={ver,ir:null};
if(lee(localStorage,'grc-fx-intro')!=='no'&&!lee(sessionStorage,'grc-intro')&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  try{sessionStorage.setItem('grc-intro','1')}catch(_){}ver()}
})();
