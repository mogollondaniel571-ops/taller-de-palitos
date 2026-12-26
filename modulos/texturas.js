/* Game Resources Creator: 14 texturas dibujadas por código (no pesan nada y se repiten sin cortes). */
(function(){
'use strict';
const S=128;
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
function paint(fn){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),im=x.createImageData(S,S),d=im.data;
  for(let y=0;y<S;y++)for(let i=0;i<S;i++){const col=fn(i,y),p=(y*S+i)*4;d[p]=col[0];d[p+1]=col[1];d[p+2]=col[2];d[p+3]=255}x.putImageData(im,0,0);return c}
const LIST=[
 ['madera','Madera',()=>{const a=noise(4,3),b=noise(32,4,4);return paint((x,y)=>{const plank=Math.floor(x/32),v=(Math.sin((x+a(x,y)*22+plank*13)*.55)+1)/2;let c=C('#8a5a2b','#c08a4c',v*.7+b(x,y)*.3);if(x%32<2)c=C('#4a2f1b','#4a2f1b',0);return c})}],
 ['piedra','Piedra',()=>{const v=cells(4,11),n=noise(24,5);return paint((x,y)=>{const[,e,k]=v(x,y);return e<3?hex('#4a4d55'):C('#7d818a','#adb1b9',k*.6+n(x,y)*.5-.1)})}],
 ['ladrillo','Ladrillo',()=>{const n=noise(32,7),r=rng(8),k=[];for(let i=0;i<8;i++)k.push(r());return paint((x,y)=>{const row=Math.floor(y/32),xx=(x+(row%2)*32)%S,col=Math.floor(xx/64);if(y%32<4||xx%64<4)return C('#c9c2b8','#e0dad0',n(x,y));return C('#9c3b2a','#c8603f',k[row*2+col]*.6+n(x,y)*.4)})}],
 ['metal','Metal',()=>{const n=noise(2,9,64),m=noise(3,10);return paint((x,y)=>{let c=C('#8d949e','#cfd5dc',n(x,y)*.7+m(x,y)*.3);for(const[px,py]of[[10,10],[118,10],[10,118],[118,118]]){const d=Math.hypot(x-px,y-py);if(d<5)c=d<3?hex('#e6eaef'):hex('#5c626b')}if(x<2||y<2)c=hex('#6b717b');return c})}],
 ['oro','Oro',()=>{const n=noise(3,12),f=noise(48,13);return paint((x,y)=>{const s=(Math.sin((x+y)/S*Math.PI*4+n(x,y)*4)+1)/2;let c=C('#b8860b','#ffd84d',s);if(f(x,y)>.82)c=C('#ffd84d','#fff6c0',(f(x,y)-.82)*8);return c})}],
 ['pasto','Pasto',()=>{const a=noise(8,14),b=noise(64,15,32);return paint((x,y)=>C('#2f7a2c','#7ccf4a',a(x,y)*.5+b(x,y)*.8-.2))}],
 ['tierra','Tierra',()=>{const a=noise(6,16),b=noise(48,17),v=cells(7,18);return paint((x,y)=>{const[d,,k]=v(x,y);return d<4&&k>.55?C('#8d8177','#a99c90',k):C('#5a3a22','#8b6038',a(x,y)*.6+b(x,y)*.5-.05)})}],
 ['arena','Arena',()=>{const a=noise(4,19),b=noise(64,20);return paint((x,y)=>{const w=(Math.sin(y/S*Math.PI*10+a(x,y)*5)+1)/2;return C('#d3b274','#f3dca6',w*.45+b(x,y)*.55)})}],
 ['agua','Agua',()=>{const a=noise(5,21),b=noise(9,22);return paint((x,y)=>{const v=Math.abs(a(x,y)-b(x,y));return v<.06?C('#9fe4ff','#3aa8e8',v/.06):C('#2f95dc','#1b5fb0',a(x,y))})}],
 ['hielo','Hielo',()=>{const v=cells(3,23),n=noise(8,24);return paint((x,y)=>{const[,e]=v(x+n(x,y)*8,y);return e<1.6?hex('#ffffff'):C('#a9dcf2','#dff4ff',n(x,y))})}],
 ['lava','Lava',()=>{const v=cells(4,25),n=noise(10,26);return paint((x,y)=>{const[,e]=v(x+n(x,y)*12,y+n(y,x)*12);return e<10?C('#ffe45c','#e2450f',e/10):C('#3a1c17','#1c0f0f',n(x,y))})}],
 ['tela','Tela',()=>{const n=noise(64,27);return paint((x,y)=>{const u=(x>>2)%2,v=(y>>2)%2,t=u^v?(x%4===0||x%4===3?0:1):(y%4===0||y%4===3?.15:.75);return C('#b9b3c4','#f1eef7',t*.8+n(x,y)*.2)})}],
 ['cuero','Cuero',()=>{const v=cells(10,28),n=noise(6,29);return paint((x,y)=>{const[,e]=v(x,y);return e<1.5?hex('#3d2314'):C('#6e4023','#96603a',n(x,y)*.7+Math.min(e,8)/25)})}],
 ['camo','Camuflaje',()=>{const a=noise(5,30),b=noise(5,31),c=noise(6,32);return paint((x,y)=>a(x,y)>.6?hex('#232b1c'):b(x,y)>.58?hex('#6b5a37'):c(x,y)>.55?hex('#8a9156'):hex('#48592f'))}]
];
const made={};
window.GRTex={list:LIST.map(([id,name])=>({id,name})),name:id=>(LIST.find(t=>t[0]===id)||[0,'Mi textura'])[1],
  canvas:id=>{const t=LIST.find(t=>t[0]===id);return t?made[id]||(made[id]=t[2]()):null}};
})();
