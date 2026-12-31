/* Game Resources Creator: exportar .obj con sus colores y texturas (ZIP: modelo.obj + modelo.mtl + imágenes). */
(function(){
'use strict';
const enc=new TextEncoder(),crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=crcT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
/* ZIP sin comprimir: los PNG ya vienen comprimidos */
function zip(files){const parts=[],dir=[];let off=0;
  const head=(sig,len,f)=>{const b=new Uint8Array(len),d=new DataView(b.buffer);d.setUint32(0,sig,true);f(d);return b};
  for(const[name,data]of files){const n=enc.encode(name),c=crc(data),s=data.length;
    const l=head(0x04034b50,30,d=>{d.setUint16(4,20,true);d.setUint16(12,0x21,true);d.setUint32(14,c,true);d.setUint32(18,s,true);d.setUint32(22,s,true);d.setUint16(26,n.length,true)});
    const e=head(0x02014b50,46,d=>{d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(14,0x21,true);d.setUint32(16,c,true);d.setUint32(20,s,true);d.setUint32(24,s,true);d.setUint16(28,n.length,true);d.setUint32(42,off,true)});
    parts.push(l,n,data);dir.push(e,n);off+=30+n.length+s}
  const size=dir.reduce((a,b)=>a+b.length,0),end=head(0x06054b50,22,d=>{d.setUint16(8,files.length,true);d.setUint16(10,files.length,true);d.setUint32(12,size,true);d.setUint32(16,off,true)});
  return new Blob([...parts,...dir,end],{type:'application/zip'})}
/* nombres sin espacios ni tildes: así ningún programa pierde las imágenes */
const safe=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9_-]+/g,'_').replace(/^_+|_+$/g,'')||'modelo';
const png=cv=>Uint8Array.from(atob(cv.toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0));
const f=v=>+v.toFixed(5);
function files(base){const out=[],mats=new Map(),used=new Set(),reliefs=new Map();
  const uniq=n=>{let k=n,i=2;while(used.has(k))k=n+'_'+i++;used.add(k);return k};
  /* los colores lisos vienen en lineal: el .mtl los quiere como se ven */
  const srgb=v=>v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055;
  const color=l=>{const c=l.map(srgb),hex=c2hex(c).slice(1),key='c'+hex;if(!mats.has(key))mats.set(key,{name:'color_'+hex,mtl:'Kd '+c.map(f).join(' ')+'\nKa 0 0 0\nKs 0 0 0\nillum 1\n'});return mats.get(key).name};
  const textured=(t,c)=>{const key=t+'|'+c.join();if(mats.has(key))return mats.get(key).name;
    const src=texOf(t).image,k=document.createElement('canvas');k.width=src.width;k.height=src.height;const x=k.getContext('2d');x.drawImage(src,0,0);
    if(c.some(v=>v<.999)){x.globalCompositeOperation='multiply';x.fillStyle=c2hex(c);x.fillRect(0,0,k.width,k.height);x.globalCompositeOperation='destination-in';x.drawImage(src,0,0)}
    const name=uniq(safe(GRTex.name(t))),p=PROPS[t]||{};out.push([name+'.png',png(k)]);
    let m='Kd 1 1 1\nKa 0 0 0\nKs 0 0 0\nillum 1\nmap_Kd '+name+'.png\n';
    if(p.glow||p.emissive)m+='Ke 1 1 1\nmap_Ke '+name+'.png\n';
    if(custom[t]&&custom[t].txt)m+='map_d '+name+'.png\n';
    if(p.glass)m+='d '+p.glass+'\n';
    if(normOf(t)){let r=reliefs.get(t);if(!r){r=uniq(safe(GRTex.name(t))+'_relieve');reliefs.set(t,r);out.push([r+'.png',png(GRTex.normal(t))])}m+='map_Bump '+r+'.png\n'}
    mats.set(key,{name,mtl:m});return name};
  let obj='# Game Resources Creator\nmtllib '+base+'.mtl\n',v=1,vt=1,vn=1;
  for(const p of parts()){const d=p.d,P=d.P,N=d.N;obj+='o '+safe(p.name)+'\n';
    for(const g of d.G){const s=g.start,n=g.count,byMat=new Map();
      for(let i=s;i<s+n;i++){obj+='v '+[0,1,2].map(k=>f(P[i*3+k]+p.pos[k])).join(' ')+'\n';obj+='vn '+[0,1,2].map(k=>f(N[i*3+k])).join(' ')+'\n';if(g.t)obj+='vt '+f(d.U[i*2])+' '+f(d.U[i*2+1])+'\n'}
      for(let i=0;i<n;i+=3){const m=g.t?textured(g.t,g.c):color([0,1,2].map(k=>d.C[(s+i)*3+k]));
        const face=[0,1,2].map(j=>g.t?(v+i+j)+'/'+(vt+i+j)+'/'+(vn+i+j):(v+i+j)+'//'+(vn+i+j)).join(' ');
        if(!byMat.has(m))byMat.set(m,[]);byMat.get(m).push('f '+face)}
      for(const[m,list]of byMat)obj+='usemtl '+m+'\n'+list.join('\n')+'\n';
      v+=n;vn+=n;if(g.t)vt+=n}}
  const mtl='# Game Resources Creator\n'+[...mats.values()].map(m=>'newmtl '+m.name+'\n'+m.mtl).join('\n');
  return[[base+'.obj',enc.encode(obj)],[base+'.mtl',enc.encode(mtl)],...out]}
function save(){if(!objs.some(o=>!o.hidden&&!o.fx))return $('hint').textContent='No hay nada que exportar';const n=prompt('Nombre del archivo','modelo');if(n===null)return;const base=safe(n);dlf(base+'.zip',zip(files(base)))}
$('bObj').onclick=save;$('bObj').querySelector('small').textContent='Unity · ZIP con colores y texturas';
window.GRObj={files,zip,save};
})();
