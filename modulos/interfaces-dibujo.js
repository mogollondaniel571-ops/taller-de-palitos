/* Interfaces: cómo se dibuja cada pieza (lo usan el lienzo, las plantillas y el PNG que se descarga). */
(()=>{
const R=(x,o)=>o&&x.roundRect;
const imgs=new Map();
function foto(src,avisar){
  if(!src)return null;let i=imgs.get(src);
  if(!i){i=new Image();i.onload=()=>avisar&&avisar();i.src=src;imgs.set(src,i)}
  return i.complete&&i.naturalWidth?i:null}
function caja(x,px,py,w,h,r){r=Math.max(0,Math.min(r||0,w/2,h/2));x.beginPath();
  if(x.roundRect)x.roundRect(px,py,w,h,r);else{x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()}}

/* iconos propios, en un cuadro de 100×100 */
const estrella=(x,cx,cy,a,b,n)=>{x.beginPath();for(let i=0;i<n*2;i++){const r=i%2?b:a,g=-Math.PI/2+i*Math.PI/n;x[i?'lineTo':'moveTo'](cx+Math.cos(g)*r,cy+Math.sin(g)*r)}x.closePath()};
const poli=(x,p)=>{x.beginPath();p.forEach((v,i)=>x[i?'lineTo':'moveTo'](v[0],v[1]));x.closePath()};
const ICONOS={
  moneda:x=>{x.beginPath();x.arc(50,50,44,0,7);x.fill();x.save();x.globalAlpha*=.35;x.fillStyle='#000';x.beginPath();x.arc(50,50,30,0,7);x.fill();x.restore();estrella(x,50,50,22,10,5);x.fill()},
  corazon:x=>{x.beginPath();x.moveTo(50,88);x.bezierCurveTo(8,60,2,40,10,25);x.bezierCurveTo(20,6,43,10,50,30);x.bezierCurveTo(57,10,80,6,90,25);x.bezierCurveTo(98,40,92,60,50,88);x.fill()},
  estrella:x=>{estrella(x,50,54,48,21,5);x.fill()},
  gema:x=>{poli(x,[[26,12],[74,12],[96,40],[50,92],[4,40]]);x.fill();x.save();x.globalAlpha*=.35;x.fillStyle='#fff';poli(x,[[26,12],[50,40],[4,40]]);x.fill();poli(x,[[74,12],[96,40],[50,40]]);x.fill();x.restore()},
  rayo:x=>{poli(x,[[58,4],[14,58],[45,58],[38,96],[86,38],[54,38]]);x.fill()},
  escudo:x=>{x.beginPath();x.moveTo(50,6);x.lineTo(88,20);x.bezierCurveTo(88,60,74,82,50,94);x.bezierCurveTo(26,82,12,60,12,20);x.closePath();x.fill()},
  play:x=>{poli(x,[[24,12],[88,50],[24,88]]);x.fill()},
  pausa:x=>{caja(x,22,14,20,72,6);x.fill();caja(x,58,14,20,72,6);x.fill()},
  x:x=>{x.lineWidth=18;x.lineCap='round';x.beginPath();x.moveTo(22,22);x.lineTo(78,78);x.moveTo(78,22);x.lineTo(22,78);x.stroke()},
  mas:x=>{x.lineWidth=20;x.lineCap='round';x.beginPath();x.moveTo(50,16);x.lineTo(50,84);x.moveTo(16,50);x.lineTo(84,50);x.stroke()},
  flecha:x=>{poli(x,[[8,36],[50,36],[50,14],[94,50],[50,86],[50,64],[8,64]]);x.fill()},
  casa:x=>{poli(x,[[6,50],[50,10],[94,50],[80,50],[80,90],[60,90],[60,64],[40,64],[40,90],[20,90],[20,50]]);x.fill()},
  engrane:x=>{x.beginPath();for(let i=0;i<32;i++){const r=i%4<2?46:34,g=i*Math.PI/16;x[i?'lineTo':'moveTo'](50+Math.cos(g)*r,50+Math.sin(g)*r)}x.closePath();x.moveTo(65,50);x.arc(50,50,15,0,7,true);x.fill('evenodd')},
  mochila:x=>{x.lineWidth=9;x.beginPath();x.arc(50,28,16,Math.PI,0);x.stroke();caja(x,18,28,64,64,20);x.fill();x.save();x.globalAlpha*=.35;x.fillStyle='#000';caja(x,30,58,40,24,8);x.fill();x.restore()},
  carrito:x=>{x.lineWidth=9;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(6,14);x.lineTo(22,14);x.lineTo(34,64);x.lineTo(78,64);x.stroke();poli(x,[[28,28],[92,28],[82,54],[34,54]]);x.fill();x.beginPath();x.arc(40,82,9,0,7);x.arc(74,82,9,0,7);x.fill()},
  calavera:x=>{x.beginPath();x.arc(50,44,38,0,7);x.fill();caja(x,32,60,36,30,8);x.fill();x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(35,46,10,0,7);x.arc(65,46,10,0,7);x.fill();poli(x,[[50,56],[44,68],[56,68]]);x.fill();x.restore()},
  reloj:x=>{x.lineWidth=11;x.beginPath();x.arc(50,50,40,0,7);x.stroke();x.lineCap='round';x.beginPath();x.moveTo(50,26);x.lineTo(50,50);x.lineTo(68,60);x.stroke()},
  candado:x=>{x.lineWidth=11;x.beginPath();x.arc(50,36,20,Math.PI,0);x.lineTo(70,48);x.moveTo(30,36);x.lineTo(30,48);x.stroke();caja(x,18,46,64,46,10);x.fill()},
  usuario:x=>{x.beginPath();x.arc(50,30,22,0,7);x.fill();x.beginPath();x.moveTo(10,92);x.bezierCurveTo(12,50,88,50,90,92);x.closePath();x.fill()}
};
function icono(x,nombre,px,py,w,h,color){
  const s=Math.min(w,h)/100;x.save();x.translate(px+(w-100*s)/2,py+(h-100*s)/2);x.scale(s,s);x.fillStyle=x.strokeStyle=color;
  (ICONOS[nombre]||ICONOS.estrella)(x);x.restore()}

const FUENTES={Gotham:'"Montserrat","Gotham",Inter,system-ui,sans-serif',Fredoka:'"Fredoka One","Fredoka",Inter,system-ui,sans-serif',Pixel:'"Press Start 2P",ui-monospace,monospace',Serif:'Merriweather,Georgia,serif',Codigo:'"Roboto Mono",ui-monospace,monospace'};
const letra=(e,tam)=>(e.fuente==='Pixel'?'':(e.peso==='normal'?'500 ':'800 '))+tam+'px '+(FUENTES[e.fuente]||FUENTES.Gotham);

/* el degradado de arriba hacia abajo */
function relleno(x,e,px,py,w,h){
  if(!e.c2||e.c2===e.c1)return e.c1;const g=x.createLinearGradient(0,py,0,py+h);g.addColorStop(0,e.c1);g.addColorStop(1,e.c2);return g}

function renglones(x,texto,ancho){
  const out=[];for(const linea of String(texto).split('\n')){let r='';for(const p of linea.split(' ')){const t=r?r+' '+p:p;if(r&&x.measureText(t).width>ancho){out.push(r);r=p}else r=t}out.push(r)}return out}
function texto(x,e,px,py,w,h){
  if(!e.texto)return;const tam=Math.max(6,Math.min(e.tam||28,100));x.font=letra(e,tam);x.textBaseline='middle';
  const al=e.alinear||'centro',m=Math.min(12,w*.05),tx=al==='izq'?px+m:al==='der'?px+w-m:px+w/2;x.textAlign=al==='izq'?'left':al==='der'?'right':'center';
  const L=renglones(x,e.texto,w-m*2),alto=tam*1.18;let ty=py+h/2-(L.length-1)*alto/2+tam*.04;
  for(const l of L){if(e.sombra){x.fillStyle='rgba(0,0,0,.45)';x.fillText(l,tx,ty+Math.max(2,tam*.09))}x.fillStyle=e.ct||'#ffffff';x.fillText(l,tx,ty);ty+=alto}}

/* una pieza, sin sus hijas. estado: {valor, avisar, sinVacios} */
function pieza(x,e,estado){
  estado=estado||{};
  const{x:px,y:py,w,h}=e,radio=e.radio||0;
  x.save();x.globalAlpha*=e.op==null?1:e.op;
  if(e.tipo==='marco'||e.tipo==='boton'){
    caja(x,px,py,w,h,radio);x.fillStyle=relleno(x,e,px,py,w,h);x.fill();
    if(e.borde>0){x.lineWidth=e.borde*2;x.strokeStyle=e.cb;x.save();x.beginPath();x.rect(px-e.borde*3,py-e.borde*3,w+e.borde*6,h+e.borde*6);
      if(x.roundRect)x.roundRect(px,py,w,h,Math.max(0,Math.min(radio,w/2,h/2)));else x.rect(px,py,w,h);x.clip('evenodd');caja(x,px,py,w,h,radio);x.stroke();x.restore()}
    if(e.tipo==='boton')texto(x,e,px,py,w,h);
  }else if(e.tipo==='texto'){texto(x,e,px,py,w,h)}
  else if(e.tipo==='barra'){
    caja(x,px,py,w,h,radio);x.fillStyle=e.fondo||'#14121a';x.fill();
    const v=Math.max(0,Math.min(100,estado.valor!=null?estado.valor:e.valor))/100;
    if(v>0){x.save();caja(x,px,py,w,h,radio);x.clip();caja(x,px,py,w*v,h,radio);x.fillStyle=relleno(x,e,px,py,w,h);x.fill();x.restore()}
    if(e.borde>0){x.lineWidth=e.borde;x.strokeStyle=e.cb;caja(x,px-e.borde/2,py-e.borde/2,w+e.borde,h+e.borde,radio?radio+e.borde/2:0);x.stroke()}
    texto(x,e,px,py,w,h);
  }else if(e.tipo==='icono'){
    if(e.sombra)icono(x,e.icono,px,py+Math.max(2,h*.07),w,h,'rgba(0,0,0,.4)');
    icono(x,e.icono,px,py,w,h,relleno(x,e,px,py,w,h));
  }else if(e.tipo==='imagen'){
    const i=foto(e.src,estado.avisar);
    if(i){x.save();caja(x,px,py,w,h,radio);x.clip();const k=Math.min(w/i.naturalWidth,h/i.naturalHeight);x.drawImage(i,px+(w-i.naturalWidth*k)/2,py+(h-i.naturalHeight*k)/2,i.naturalWidth*k,i.naturalHeight*k);x.restore()}
    else if(!estado.sinVacios){caja(x,px,py,w,h,radio);x.fillStyle='rgba(120,110,150,.35)';x.fill();x.setLineDash([10,8]);x.lineWidth=3;x.strokeStyle='#b9a6f2';x.stroke();x.setLineDash([]);
      icono(x,'mas',px+w/2-18,py+h/2-18,36,36,'#b9a6f2')}
  }
  x.restore()}
window.GRIU={pieza,icono,caja,foto,ICONOS:Object.keys(ICONOS),FUENTES:Object.keys(FUENTES)};
})();
