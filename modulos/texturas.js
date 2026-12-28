/* Game Resources Creator: 22 texturas dibujadas por código (no pesan nada y se repiten sin cortes). */
(function(){
'use strict';
const S=128,HD=256; /* se dibuja en una cuadrícula de 128 y se muestrea al doble */
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
/* ruido suave que se repite: cells cuadros por lado */
function noise(cells,seed,cy){const ny=cy||cells,r=rng(seed),g=[];for(let i=0;i<cells*ny;i++)g.push(r());
  return(x,y)=>{const fx=x/S*cells,fy=y/S*ny,x0=Math.floor(fx),y0=Math.floor(fy);let tx=fx-x0,ty=fy-y0;tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty);
    const at=(i,j)=>g[(((j%ny)+ny)%ny)*cells+(((i%cells)+cells)%cells)];
    return (at(x0,y0)*(1-tx)+at(x0+1,y0)*tx)*(1-ty)+(at(x0,y0+1)*(1-tx)+at(x0+1,y0+1)*tx)*ty}}
/* puntos repartidos para piedras, grietas y lava: distancia al más cercano y al segundo */
function cells(n,seed){const r=rng(seed),p=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)p.push([(i+.15+r()*.7)*S/n,(j+.15+r()*.7)*S/n,r()]);
  return(x,y)=>{let a=1e9,b=1e9,v=0;for(const q of p){let dx=Math.abs(x-q[0]),dy=Math.abs(y-q[1]);dx=Math.min(dx,S-dx);dy=Math.min(dy,S-dy);const d=Math.hypot(dx,dy);if(d<a){b=a;a=d;v=q[2]}else if(d<b)b=d}return[a,b-a,v]}}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{t=Math.max(0,Math.min(1,t));return a.map((v,i)=>v+(b[i]-v)*t)};
const C=(a,b,t)=>mix(hex(a),hex(b),t);
function paint(fn,grain=10){const c=document.createElement('canvas');c.width=c.height=HD;const x=c.getContext('2d'),im=x.createImageData(HD,HD),d=im.data,r=rng(99);
  for(let y=0;y<HD;y++)for(let i=0;i<HD;i++){const col=fn(i/2,y/2),p=(y*HD+i)*4,g=(r()-.5)*grain;d[p]=col[0]+g;d[p+1]=col[1]+g;d[p+2]=col[2]+g;d[p+3]=255}x.putImageData(im,0,0);return c}
/* relieve: lo claro sobresale y lo oscuro se hunde */
function normalMap(src,k){const a=src.getContext('2d').getImageData(0,0,HD,HD).data,c=document.createElement('canvas');c.width=c.height=HD;const x=c.getContext('2d'),im=x.createImageData(HD,HD),d=im.data;
  const h=(i,j)=>{const p=(((j+HD)%HD)*HD+((i+HD)%HD))*4;return(a[p]*.3+a[p+1]*.6+a[p+2]*.1)/255};
  for(let y=0;y<HD;y++)for(let i=0;i<HD;i++){const nx=(h(i-1,y)-h(i+1,y))*k,ny=(h(i,y+1)-h(i,y-1))*k,l=Math.hypot(nx,ny,1),p=(y*HD+i)*4;d[p]=(nx/l+1)*127.5;d[p+1]=(ny/l+1)*127.5;d[p+2]=(1/l+1)*127.5;d[p+3]=255}
  x.putImageData(im,0,0);return c}
const LIST=[
 ['madera','Madera',()=>{const a=noise(4,3),b=noise(32,4,4),f=noise(64,33,6),knot=[[17,30],[50,96],[79,58],[113,12]];return paint((x,y)=>{const plank=Math.floor(x/32),k=knot[plank%4],dx=x-k[0],dy=(y-k[1])*.45,d=Math.hypot(dx,dy),bend=d<14?(14-d)*.9:0;
  const v=(Math.sin((x+a(x,y)*22+plank*13+bend*Math.sign(dx))*.55)+1)/2;let c=C('#8a5a2b','#c8945a',v*.55+b(x,y)*.25+f(x,y)*.25);if(d<5)c=C('#3f2614','#7a4c26',d/5);if(x%32<1.6||(y+plank*47)%128<1.4)c=hex('#3b2414');return c})}],
 ['piedra','Piedra',()=>{const v=cells(4,11),n=noise(24,5);return paint((x,y)=>{const[,e,k]=v(x,y);return e<3?hex('#4a4d55'):C('#7d818a','#adb1b9',k*.6+n(x,y)*.5-.1)})}],
 ['ladrillo','Ladrillo',()=>{const n=noise(32,7),m=noise(12,34),r=rng(8),k=[];for(let i=0;i<8;i++)k.push(r());return paint((x,y)=>{const row=Math.floor(y/32),xx=(x+(row%2)*32)%S,col=Math.floor(xx/64),w=m(x,y)*2.4;if(y%32<3+w||xx%64<3+w)return C('#8f877d','#b7afa4',n(x,y));
  const edge=Math.min(y%32-3,32-y%32,xx%64-3,64-xx%64);return mix(hex('#7a2c20'),C('#a64330','#d46a45',k[row*2+col]*.6+n(x,y)*.4),Math.min(1,.45+edge/6)-(m(y,x)>.75?.3:0))},18)}],
 ['metal','Metal',()=>{const n=noise(2,9,64),m=noise(3,10);return paint((x,y)=>{let c=C('#8d949e','#cfd5dc',n(x,y)*.7+m(x,y)*.3);for(const[px,py]of[[10,10],[118,10],[10,118],[118,118]]){const d=Math.hypot(x-px,y-py);if(d<5)c=d<3?hex('#e6eaef'):hex('#5c626b')}if(x<2||y<2)c=hex('#6b717b');return c})}],
 ['oro','Oro',()=>{const n=noise(3,12),f=noise(48,13);return paint((x,y)=>{const s=(Math.sin((x+y)/S*Math.PI*4+n(x,y)*4)+1)/2;let c=C('#b8860b','#ffd84d',s);if(f(x,y)>.82)c=C('#ffd84d','#fff6c0',(f(x,y)-.82)*8);return c})}],
 ['pasto','Pasto',()=>{const a=noise(8,14),b=noise(64,15,32);return paint((x,y)=>C('#2f7a2c','#7ccf4a',a(x,y)*.5+b(x,y)*.8-.2))}],
 ['tierra','Tierra',()=>{const a=noise(6,16),b=noise(48,17),v=cells(7,18);return paint((x,y)=>{const[d,,k]=v(x,y);return d<4&&k>.55?C('#8d8177','#a99c90',k):C('#5a3a22','#8b6038',a(x,y)*.6+b(x,y)*.5-.05)})}],
 ['arena','Arena',()=>{const a=noise(4,19),b=noise(64,20);return paint((x,y)=>{const w=(Math.sin(y/S*Math.PI*10+a(x,y)*5)+1)/2;return C('#d3b274','#f3dca6',w*.45+b(x,y)*.55)})}],
 ['agua','Agua',()=>{const a=noise(5,21),b=noise(9,22);return paint((x,y)=>{const v=Math.abs(a(x,y)-b(x,y));return v<.06?C('#9fe4ff','#3aa8e8',v/.06):C('#2f95dc','#1b5fb0',a(x,y))})}],
 ['vidrio','Vidrio',()=>{const n=noise(4,24);return paint((x,y)=>{const d=(x+y)%128,shine=(d>18&&d<34)?1:(d>40&&d<46)?.7:0;let c=C('#8fd6f2','#cdefff',n(x,y));return mix(c,hex('#ffffff'),shine)},0)}],
 ['lava','Lava',()=>{const v=cells(4,25),n=noise(10,26);return paint((x,y)=>{const[,e]=v(x+n(x,y)*12,y+n(y,x)*12);return e<10?C('#ffe45c','#e2450f',e/10):C('#3a1c17','#1c0f0f',n(x,y))})}],
 ['tela','Tela',()=>{const n=noise(64,27);return paint((x,y)=>{const u=(x>>2)%2,v=(y>>2)%2,t=u^v?(x%4===0||x%4===3?0:1):(y%4===0||y%4===3?.15:.75);return C('#b9b3c4','#f1eef7',t*.8+n(x,y)*.2)})}],
 ['cuero','Cuero',()=>{const v=cells(10,28),n=noise(6,29);return paint((x,y)=>{const[,e]=v(x,y);return e<1.5?hex('#3d2314'):C('#6e4023','#96603a',n(x,y)*.7+Math.min(e,8)/25)})}],
 ['camo','Camuflaje',()=>{const a=noise(5,30),b=noise(5,31),c=noise(6,32);return paint((x,y)=>a(x,y)>.6?hex('#232b1c'):b(x,y)>.58?hex('#6b5a37'):c(x,y)>.55?hex('#8a9156'):hex('#48592f'))}],
 /* las claras toman el color que le pongas al objeto */
 ['brillante','Brillante',()=>{const n=noise(3,40),stars=[[22,26,11],[88,54,7],[46,98,9],[112,112,6],[70,14,5]];return paint((x,y)=>{let c=C('#d6d8de','#f4f5f8',n(x,y));const s=(Math.sin((x+y)/S*Math.PI*2)+1)/2;c=mix(c,hex('#ffffff'),Math.pow(s,6));
  for(const[px,py,r]of stars){const dx=Math.abs(x-px),dy=Math.abs(y-py),t=1-(Math.sqrt(dx)+Math.sqrt(dy))/Math.sqrt(r);if(t>0)c=mix(c,hex('#ffffff'),t*3)}return c},0)}],
 ['metalico','Metálico',()=>{const a=noise(2,41,96),b=noise(4,42,48),m=noise(3,43);return paint((x,y)=>C('#aab0ba','#f2f4f8',a(x,y)*.5+b(x,y)*.25+m(x,y)*.25),6)}],
 ['rocoso','Rocoso',()=>{const v=cells(3,44),w=cells(7,45),n=noise(9,46),f=noise(32,47);return paint((x,y)=>{const q=x+n(x,y)*20,r=y+n(y,x)*20,[d,e,k]=v(q,r),[,e2,k2]=w(q,r);
  let c=C('#4c4037','#a4937f',k*.45+k2*.25+f(x,y)*.45-d/90);if(e2<2.5)c=mix(c,hex('#3a3029'),.55);if(e<5)c=mix(hex('#1f1a16'),c,e/5);return c},22)}],
 ['plastico','Plástico',()=>{const n=noise(64,48);return paint((x,y)=>C('#e8e9ec','#f6f7f9',n(x,y)),4)}],
 ['granito','Granito',()=>{const v=cells(20,49),w=cells(31,50),n=noise(8,51);return paint((x,y)=>{const[,,k]=v(x,y),[d,,j]=w(x,y);let c=C('#8f8a88','#cbc4c0',k*.7+n(x,y)*.4);if(k>.8)c=hex('#b98d80');if(j>.78&&d<3.4)c=hex('#2e2b2c');if(j<.14&&d<2.6)c=hex('#f2efec');return c},14)}],
 ['suave','Suave',()=>{const a=noise(4,52),b=noise(10,53);return paint((x,y)=>C('#d9d6dc','#fbfafc',a(x,y)*.65+b(x,y)*.35),3)}],
 ['gelatina','Gelatinoso',()=>{const n=noise(4,54),v=cells(4,55);return paint((x,y)=>{let c=C('#d2d8dc','#f6fbfd',n(x,y));const[d,,k]=v(x,y),r=4+k*7;if(k>.35&&d<r){c=mix(c,hex('#ffffff'),Math.pow(d/r,3));if(d<r*.3)c=mix(c,hex('#ffffff'),.5)}return c},0)}],
 ['neon','Neón',()=>{const n=noise(4,56);return paint((x,y)=>C('#ececec','#ffffff',n(x,y)),0)}]
];
const made={},norm={};
const DEPTH={ladrillo:3,piedra:3,cuero:2.5,tela:1.8,madera:1.6,tierra:2,pasto:2,arena:1.2,metal:1,oro:.8,agua:1.5,lava:2,camo:.5,rocoso:6,granito:.4,metalico:.5,brillante:.15,plastico:.15,suave:.6,gelatina:.3,neon:.05};
window.GRTex={list:LIST.map(([id,name])=>({id,name})),name:id=>(LIST.find(t=>t[0]===id)||[0,'Mi textura'])[1],
  canvas:id=>{const t=LIST.find(t=>t[0]===id);return t?made[id]||(made[id]=t[2]()):null},
  normal:id=>norm[id]||(norm[id]=normalMap(window.GRTex.canvas(id),DEPTH[id]||1))};
})();
