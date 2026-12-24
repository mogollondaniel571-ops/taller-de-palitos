/* Game Resources Creator: convierte pixel art en un modelo 3D con capas de grosor.
   px = {w, h, p:[color 0xRRGGBB o -1]} */
(function(){
'use strict';
/* lienzo -> px: recorta, y si es muy grande lo reduce a "max" cuadritos */
function fromCanvas(src,max,smooth){
  const t=window.GRMochila.trim(src);if(!t)return null;
  const k=Math.min(1,max/Math.max(t.width,t.height)),w=Math.max(1,Math.round(t.width*k)),h=Math.max(1,Math.round(t.height*k));
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=!!smooth;x.imageSmoothingQuality='high';x.drawImage(t,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data,cut=smooth?50:128,p=[];
  for(let i=0;i<w*h;i++)p.push(d[i*4+3]<cut?-1:(d[i*4]<<16|d[i*4+1]<<8|d[i*4+2]));
  return p.some(v=>v>=0)?{w,h,p}:null}
/* grosor de cada cuadrito: plano = todas las capas; inflado = más grueso hacia el centro */
function depths(px,layers,style){
  const{w,h,p}=px,t=p.map(v=>v<0?0:layers);
  if(style!=='puff')return t;
  const dist=p.map(v=>v<0?0:1e6),at=(x,y)=>x<0||y<0||x>=w||y>=h?0:dist[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(dist[i])dist[i]=Math.min(dist[i],at(x-1,y)+1,at(x,y-1)+1)}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(dist[i])dist[i]=Math.min(dist[i],at(x+1,y)+1,at(x,y+1)+1)}
  return dist.map(d=>Math.min(layers,d))}
/* crea la malla uniendo cuadritos iguales para que pese poco */
function build(px,layers,style){
  const{w,h,p}=px,T=depths(px,layers,style),s=2/Math.max(w,h),V=[],F=[],ids=new Map();
  const r=n=>+n.toFixed(5);
  const vert=(x,y,z)=>{const key=x+','+y+','+z;let i=ids.get(key);if(i===undefined){i=V.push([r((x-w/2)*s),r((h/2-y)*s),r(z*s)])-1;ids.set(key,i)}return i};
  const quad=(pts,c)=>F.push({v:pts.map(q=>vert(...q)),c:[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]});
  const th=(x,y)=>x<0||y<0||x>=w||y>=h?0:T[y*w+x];
  /* frente y atrás: rectángulos del mismo color y grosor */
  const used=new Uint8Array(w*h),same=(i,j)=>!used[j]&&p[j]===p[i]&&T[j]===T[i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(used[i]||!T[i])continue;
    let a=1;while(x+a<w&&same(i,i+a))a++;
    let b=1;grow:while(y+b<h){for(let k=0;k<a;k++)if(!same(i,i+b*w+k))break grow;b++}
    for(let j=0;j<b;j++)for(let k=0;k<a;k++)used[i+j*w+k]=1;
    const z=T[i]/2;
    quad([[x,y+b,z],[x+a,y+b,z],[x+a,y,z],[x,y,z]],p[i]);
    quad([[x,y,-z],[x+a,y,-z],[x+a,y+b,-z],[x,y+b,-z]],p[i])}
  /* costados: tiras donde un cuadrito sobresale de su vecino */
  for(const[dx,dy]of[[1,0],[-1,0],[0,-1],[0,1]]){
    const along=dx?h:w,across=dx?w:h;
    for(let a=0;a<across;a++){let b=0;
      while(b<along){
        const info=n=>{const x=dx?a:n,y=dx?n:a,t=th(x,y),u=th(x+dx,y+dy);return t>u?{c:p[y*w+x],t,u}:null};
        const f=info(b);if(!f){b++;continue}
        let e=b+1;while(e<along){const g=info(e);if(!g||g.c!==f.c||g.t!==f.t||g.u!==f.u)break;e++}
        const spans=f.u?[[f.u/2,f.t/2],[-f.t/2,-f.u/2]]:[[-f.t/2,f.t/2]];
        for(const[zb,zf]of spans){
          if(dx>0){const X=a+1;quad([[X,e,zf],[X,e,zb],[X,b,zb],[X,b,zf]],f.c)}
          else if(dx<0){quad([[a,e,zb],[a,e,zf],[a,b,zf],[a,b,zb]],f.c)}
          else if(dy<0){quad([[b,a,zf],[e,a,zf],[e,a,zb],[b,a,zb]],f.c)}
          else{const Y=a+1;quad([[b,Y,zb],[e,Y,zb],[e,Y,zf],[b,Y,zf]],f.c)}}
        b=e}}}
  return{verts:V,faces:F,height:h*s}}
window.GRPixel3D={fromCanvas,build};
})();
