/* Game Resources Creator: más órdenes de la IA en Sprites (pintar, frames, transformar, generar, animar, exportar). */
(function(){
'use strict';
const SIZES=[8,16,32,64,128],hexOk=h=>/^#[0-9a-f]{6}$/i.test(h);
const num=(v,d,a,b)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d};
const info=()=>({herramienta:'Sprites',lienzo:N+'x'+N,frames:frames.length,frameActual:cur+1,fps:+$('fps').value,vacio:!drawn(frames[cur])});
const empezar=()=>{if(playing)stop();drag=null;push()};
/* la velocidad es una lista: se elige la más cercana */
const setFps=v=>{const s=$('fps'),o=[...s.options].map(q=>+q.value);s.value=String(o.reduce((p,q)=>Math.abs(q-v)<Math.abs(p-v)?q:p));s.dispatchEvent(new Event('change'));s.dispatchEvent(new Event('input'))};
const fin=extra=>{all();return{data:Object.assign(info(),extra)}};
const cual=v=>{if(v===undefined)return cur;const i=Math.round(+v)-1;if(!(i>=0&&i<frames.length))throw new Error('No existe ese frame: hay '+frames.length);return i};
const px=(c,x,y,col)=>{const k=g(c);if(col===null)k.clearRect(x,y,1,1);else{k.fillStyle=col;k.fillRect(x,y,1,1)}};
const datos=c=>g(c).getImageData(0,0,N,N);
const rgba=(d,i)=>d[i+3]?'#'+[0,1,2].map(k=>d[i+k].toString(16).padStart(2,'0')).join(''):'';
function relleno(c,x,y,col){if(x<0||y<0||x>=N||y>=N)return;const d=datos(c).data,old=rgba(d,(y*N+x)*4);if(old===(col||'').toLowerCase())return;const seen=new Uint8Array(N*N),q=[y*N+x];
  while(q.length){const p=q.pop();if(seen[p]||rgba(d,p*4)!==old)continue;seen[p]=1;const X=p%N,Y=(p/N)|0;px(c,X,Y,col);if(X>0)q.push(p-1);if(X<N-1)q.push(p+1);if(Y>0)q.push(p-N);if(Y<N-1)q.push(p+N)}}
const OPS=['punto','linea','rect','circulo','rellenar','borrar'];
function pintar(c,o){const col=o.op==='borrar'?null:(hexOk(o.color)?o.color.toLowerCase():'#000000'),x=Math.round(+o.x||0),y=Math.round(+o.y||0),x2=o.x2===undefined?x:Math.round(+o.x2),y2=o.y2===undefined?y:Math.round(+o.y2),dot=(a,b)=>{if(a>=0&&b>=0&&a<N&&b<N)px(c,a,b,col)};
  if(o.op==='punto')dot(x,y);
  else if(o.op==='linea')line(x,y,x2,y2,dot);
  else if(o.op==='rect'||o.op==='borrar'){const[a,b]=[Math.min(x,x2),Math.max(x,x2)],[d,e]=[Math.min(y,y2),Math.max(y,y2)];for(let j=d;j<=e;j++)for(let i=a;i<=b;i++)if(o.op==='borrar'||o.lleno||i===a||i===b||j===d||j===e)dot(i,j)}
  else if(o.op==='circulo'){const r=num(o.radio,4,0,128);for(let j=Math.floor(-r-1);j<=r+1;j++)for(let i=Math.floor(-r-1);i<=r+1;i++){const d=Math.hypot(i,j);if(o.lleno?d<=r+.35:Math.abs(d-r)<.5)dot(x+i,y+j)}}
  else if(o.op==='rellenar')relleno(c,x,y,col);
  else throw new Error('op debe ser: '+OPS.join(', '))}
/* mueve, gira o voltea los píxeles de un frame */
function mapear(c,f){const s=datos(c),d=g(c).createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const[a,b]=f(x,y);if(a<0||b<0||a>=N||b>=N)continue;const i=(y*N+x)*4,j=(b*N+a)*4;for(let k=0;k<4;k++)d.data[j+k]=s.data[i+k]}g(c).putImageData(d,0,0)}
function caja(c){const d=datos(c).data;let x0=N,y0=N,x1=-1,y1=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return x1<0?null:[x0,y0,x1,y1]}
function transformar(c,a){const t=a.tipo;
  if(t==='espejo_h')mapear(c,(x,y)=>[N-1-x,y]);else if(t==='espejo_v')mapear(c,(x,y)=>[x,N-1-y]);else if(t==='girar')mapear(c,(x,y)=>[N-1-y,x]);
  else if(t==='mover'){const dx=Math.round(+a.dx||0),dy=Math.round(+a.dy||0);mapear(c,(x,y)=>[x+dx,y+dy])}
  else if(t==='centrar'){const B=caja(c);if(B){const dx=Math.round((N-1-B[2]-B[0])/2),dy=Math.round((N-1-B[3]-B[1])/2);mapear(c,(x,y)=>[x+dx,y+dy])}}
  else if(t==='contorno'){const col=hexOk(a.color)?a.color:'#000000',d=datos(c).data,on=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&d[(y*N+x)*4+3]>0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))px(c,x,y,col)}
  else if(t==='sombra'){const d=datos(c).data,n=Math.max(1,Math.round(N/16)),on=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&d[(y*N+x)*4+3]>0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!on(x,y)&&on(x-n,y-n))px(c,x,y,hexOk(a.color)?a.color:'#000000')}
  else if(t==='cambiar_color'){if(!hexOk(a.de)||!hexOk(a.a))throw new Error('Faltan «de» y «a» (#rrggbb)');const d=datos(c).data;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(rgba(d,(y*N+x)*4)===a.de.toLowerCase())px(c,x,y,a.a)}
  else throw new Error('tipo: espejo_h, espejo_v, girar, mover, centrar, contorno, sombra, cambiar_color')}
const EFECTOS={rebote:(k,s)=>({dy:-Math.round(Math.abs(Math.sin(k*Math.PI))*3*s),sy:k===0?.86:1,sx:k===0?1.12:1}),flotar:(k,s)=>({dy:Math.round(Math.sin(k*Math.PI*2)*1.6*s)}),temblar:(k,s)=>({dx:Math.round(Math.sin(k*Math.PI*8)*s)}),
  latido:k=>{const z=1+.16*Math.max(0,Math.sin(k*Math.PI*2));return{sx:z,sy:z}},girar:k=>({rot:k*Math.PI*2}),aparecer:k=>({a:Math.min(1,.15+k*1.1),sx:.5+.5*Math.min(1,k*1.3),sy:.5+.5*Math.min(1,k*1.3)}),parpadeo:k=>({a:k%.34<.17?1:0})};
function animar(a){const f=EFECTOS[a.tipo];if(!f)throw new Error('tipo: '+Object.keys(EFECTOS).join(', '));if(!drawn(frames[cur]))throw new Error('El frame está vacío');
  const n=Math.round(num(a.frames,8,2,24)),src=mk();g(src).drawImage(frames[cur],0,0);const B=caja(src),s=Math.max(1,N/32),cx=(B[0]+B[2]+1)/2,base=B[3]+1,mid=(B[1]+B[3]+1)/2;
  const out=Array.from({length:n},(_,i)=>{const e=Object.assign({dx:0,dy:0,sx:1,sy:1,rot:0,a:1},f(i/n,s)),c=mk(),k=g(c),pie=a.tipo==='rebote'?base:mid;k.imageSmoothingEnabled=false;k.globalAlpha=e.a>=.5?1:e.a>0?.6:0;k.translate(cx+e.dx,pie+e.dy);k.rotate(e.rot);k.scale(e.sx,e.sy);k.drawImage(src,-cx,-pie);k.setTransform(1,0,0,1,0,0);k.globalAlpha=1;return c});
  frames=out;cur=0}
const run={
 sprite_pintar:async a=>{const L=(a.ops||[]).slice(0,2000),i=cual(a.frame);if(!L.length)throw new Error('Faltan las «ops»');if(L.some(o=>!OPS.includes(o.op)))throw new Error('op debe ser: '+OPS.join(', '));empezar();cur=i;for(const o of L)pintar(frames[cur],o);return fin()},
 sprite_leer:async a=>{const c=frames[cual(a.frame)],d=datos(c).data,abc='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',pal={},rev={},filas=[];let n=0;
   for(let y=0;y<N;y++){let s='';for(let x=0;x<N;x++){const col=rgba(d,(y*N+x)*4);if(!col){s+='.';continue}if(!rev[col]){if(n>=abc.length){s+='#';continue}rev[col]=abc[n];pal[abc[n]]=col;n++}s+=rev[col]}filas.push(s)}return{data:{filas,paleta:pal}}},
 sprite_frames:async a=>{const op=a.op||'ir',i=cual(a.frame);if(a.fps!==undefined)setFps(num(a.fps,8,1,24));
   if(op==='ir'){if(playing)stop();cur=i;return fin()}
   empezar();if(op==='agregar'){frames.splice(i+1,0,mk());cur=i+1}else if(op==='duplicar'){const c=mk();g(c).drawImage(frames[i],0,0);frames.splice(i+1,0,c);cur=i+1}
   else if(op==='borrar'){if(frames.length<2)g(frames[0]).clearRect(0,0,N,N);else frames.splice(i,1);cur=Math.min(i,frames.length-1)}else throw new Error('op: ir, agregar, duplicar, borrar');return fin()},
 sprite_transformar:async a=>{const idx=a.todos?frames.map((_,i)=>i):[cual(a.frame)];empezar();for(const i of idx)transformar(frames[i],a);return fin()},
 sprite_lienzo:async a=>{empezar();if(a.tamano!==undefined){const n=SIZES.find(v=>v>=+a.tamano)||128,off=Math.floor((n-N)/2);frames=frames.map(f=>{const c=mk(n);g(c).drawImage(f,off,off);return c});N=n;$('size').value=n;fit()}if(a.vaciar){frames=[mk()];cur=0}return fin()},
 sprite_generar:async a=>{const p=String(a.pedido||'').trim();if(!p)throw new Error('Falta el «pedido»');const spec=GRDraw.parse(p);if(!spec)throw new Error('No tengo eso hecho. Dibújalo con «sprite_dibujar».');
   const v=Math.max(1,Math.min(3,a.variante|0||1)),S=a.tamano?(SIZES.find(x=>x>=+a.tamano)||64):N<16?32:N,r=GRDraw.render({...spec,ci:v-1},v*31+7,a.animado===undefined?!!spec.anim:!!a.animado,S);
   empezar();N=S;$('size').value=N;frames=r.frames.map(f=>{const c=mk();g(c).drawImage(f,0,0);return c});cur=0;if(r.fps)setFps(r.fps);fit();return fin()},
 sprite_animar:async a=>{if(a.fps!==undefined)setFps(num(a.fps,8,1,24));if(!EFECTOS[a.tipo])throw new Error('tipo: '+Object.keys(EFECTOS).join(', '));empezar();animar(a);return fin()},
 sprite_exportar:async a=>{const T=a.tipo||'png',S=Math.round(num(a.escala,Math.max(1,Math.floor(512/N)),1,32)),n=String(a.nombre||'sprite').replace(/[^\w áéíóúñÁÉÍÓÚÑ-]/g,'').trim()||'sprite';
   if(T==='png'){const c=scaled(frames[cur],S);const b=await new Promise(r=>c.toBlob(r,'image/png'));dl(b,n+'.png')}
   else if(T==='hoja'){const c=document.createElement('canvas');c.width=N*S*frames.length;c.height=N*S;const k=c.getContext('2d');frames.forEach((f,i)=>k.drawImage(scaled(f,S),i*N*S,0));dl(await new Promise(r=>c.toBlob(r,'image/png')),n+'-hoja.png')}
   else if(T==='gif'){const Z=Math.min(N*S,512),data=frames.map(f=>scaled(f,Z/N).getContext('2d').getImageData(0,0,Z,Z).data),by=gifBytes(data,Z,num($('fps').value,8,1,24),true,[0,0,0]);dl(new Blob([by],{type:'image/gif'}),n+'.gif')}
   else throw new Error('tipo: png, gif o hoja');return{data:'Descargado '+n+(T==='hoja'?'-hoja.png':'.'+T)}}
};
GRIA.add(run);
})();
