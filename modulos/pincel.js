/* Pincel libre del Modelador 3D: cada cara recibe su casilla en una imagen propia del objeto
   y se pinta según la distancia en 3D, así el trazo pasa de una cara a otra sin cortes. */
(()=>{
const $g=id=>document.getElementById(id);
let modo='pincel',tam=.12,espejo=false,S=null,pan=null,aro=null,ultimoEv=null;
const hex=()=>$g('col').value;
const rgb=c=>'rgb('+c.map(v=>Math.round(v*255)).join()+')';
const esPintura=id=>!!(id&&custom[id]&&custom[id].pincel);
const area=uv=>{let a=0;for(let i=0;i<uv.length;i++){const p=uv[i],q=uv[(i+1)%uv.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2};
const buena=f=>esPintura(f.t)&&f.uv&&f.uv.length===f.v.length&&area(f.uv)>1e-6;
const lista=o=>o.faces.every(buena)&&o.faces.every(f=>f.t===o.faces[0].t);

/* la forma de la cara aplanada, de 0 a 1 */
function plano(o,f){const n=f.v.length;if(n===4)return[[0,0],[1,0],[1,1],[0,1]];if(n===3)return[[0,0],[1,0],[.5,1]];
  const N=V3(normalOf(o.verts,f.v)),P=f.v.map(i=>V3(o.verts[i])),c=P.reduce((a,p)=>a.add(p),new THREE.Vector3()).divideScalar(n),
    X=P[0].clone().sub(c).normalize(),Y=N.clone().cross(X),q=P.map(p=>{const d=p.clone().sub(c);return[d.dot(X),d.dot(Y)]}),
    m=Math.max(...q.map(p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))))||1;
  return q.map(p=>[p[0]/m/2+.5,p[1]/m/2+.5])}
const lienzo=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c};
function textura(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const imagenDe=id=>{const t=texOf(id);return t&&t.image&&(t.image.width||0)>0?t.image:null};

/* reparte las caras en casillas y copia lo que ya se veía */
function preparar(o){
  if(o.round>0){let V=o.verts,F=o.faces;for(let l=0;l<(o.det||2);l++)({V,F}=subdiv(V,F,o.round));o.verts=V;o.faces=F.map(f=>Object.assign({},f,{v:f.v.slice(),c:f.c.slice()}));o.round=0}
  const n=o.faces.length,col=Math.ceil(Math.sqrt(n)),lado=col*48>1024?2048:1024,cel=lado/col,m=Math.max(2,cel*.04),c=lienzo(lado),x=c.getContext('2d',{willReadFrequently:true});
  o.faces.forEach((f,i)=>{const cx=(i%col)*cel,cy=Math.floor(i/col)*cel,viejo=esPintura(f.t)&&f.uv?imagenDe(f.t):null;
    const base=viejo?(f.c0||[1,1,1]):(f.t?(f.c0||f.c):f.c);x.fillStyle=rgb(base);x.fillRect(cx,cy,cel+1,cel+1);
    if(viejo){const u=f.uv.map(p=>p[0]),v=f.uv.map(p=>p[1]),W=viejo.width,H=viejo.height,a=Math.min(...u)*W,b=(1-Math.max(...v))*H,w=Math.max(1,(Math.max(...u)-Math.min(...u))*W),h=Math.max(1,(Math.max(...v)-Math.min(...v))*H);
      x.drawImage(viejo,a,b,w,h,cx,cy,cel,cel)}
    else if(f.t){const im=imagenDe(f.t);if(im){x.drawImage(im,cx,cy,cel,cel);if(f.c.some(v=>v<.99)){x.globalCompositeOperation='multiply';x.fillStyle=rgb(f.c);x.fillRect(cx,cy,cel,cel);x.globalCompositeOperation='source-over'}}}
    f.uv=plano(o,f).map(p=>[(cx+m+p[0]*(cel-2*m))/lado,1-(cy+m+(1-p[1])*(cel-2*m))/lado]);
    if(!viejo){f.c0=base.slice()}f.c=[1,1,1];f._i=i});
  o.faces.forEach(f=>delete f._i);
  return{c,col,cel,m}}

/* cada trazo estrena imagen: así «Atrás» vuelve exactamente a la anterior */
function empezar(o){
  let c,info;const antes=o.faces[0].t,listo=lista(o);
  if(listo){const im=imagenDe(antes);if(!im)return null;c=lienzo(im.width);c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0);info={c,col:Math.ceil(Math.sqrt(o.faces.length))}}
  else{info=preparar(o);c=info.c}
  const id='pt'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36),viejos=new Set(o.faces.map(f=>f.t).filter(esPintura));
  custom[id]={url:'',pincel:true};TEX[id]=textura(c);o.faces.forEach(f=>f.t=id);rebuild(o);
  return{o,id,c,x:c.getContext('2d',{willReadFrequently:true}),viejos,ult:null}}

/* pinta todos los puntos de la imagen que en 3D quedan cerca del trazo A→B */
function trazo(A,B,N){
  const{o,x,c}=S,L=c.width,r=tam,rr=r*r,AB=B.clone().sub(A),l2=AB.lengthSq();
  const min=[0,1,2].map(k=>Math.min(A.getComponent(k),B.getComponent(k))-r),max=[0,1,2].map(k=>Math.max(A.getComponent(k),B.getComponent(k))+r);
  const col=hex(),tinta=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));
  for(const f of o.faces){
    let fuera=false;for(let k=0;k<3&&!fuera;k++){let a=1e9,b=-1e9;for(const i of f.v){const v=o.verts[i][k];if(v<a)a=v;if(v>b)b=v}fuera=b<min[k]||a>max[k]}
    if(fuera)continue;
    if(N){const n=normalOf(o.verts,f.v);if(n[0]*N.x+n[1]*N.y+n[2]*N.z<-.25)continue}
    const nuevo=modo==='goma'?(f.c0||[1,1,1]).map(v=>v*255):tinta;
    for(let k=1;k<f.v.length-1;k++){
      const I=[0,k,k+1],P=I.map(i=>o.verts[f.v[i]]),T=I.map(i=>[f.uv[i][0]*L,(1-f.uv[i][1])*L]);
      const d=(T[1][1]-T[2][1])*(T[0][0]-T[2][0])+(T[2][0]-T[1][0])*(T[0][1]-T[2][1]);if(Math.abs(d)<1e-6)continue;
      /* un borde de 2 px de sobra para que no se vean rayas entre caras */
      const h=[0,1,2].map(i=>{const a=T[(i+1)%3],b=T[(i+2)%3];return 2*Math.hypot(b[0]-a[0],b[1]-a[1])/Math.abs(d)});
      const x0=Math.max(0,Math.floor(Math.min(T[0][0],T[1][0],T[2][0])-2)),x1=Math.min(L,Math.ceil(Math.max(T[0][0],T[1][0],T[2][0])+2)),
            y0=Math.max(0,Math.floor(Math.min(T[0][1],T[1][1],T[2][1])-2)),y1=Math.min(L,Math.ceil(Math.max(T[0][1],T[1][1],T[2][1])+2));
      if(x1<=x0||y1<=y0)continue;
      let img=null;
      for(let py=y0;py<y1;py++)for(let px=x0;px<x1;px++){
        const X=px+.5-T[2][0],Y=py+.5-T[2][1],a=((T[1][1]-T[2][1])*X+(T[2][0]-T[1][0])*Y)/d,b=((T[2][1]-T[0][1])*X+(T[0][0]-T[2][0])*Y)/d,g=1-a-b;
        if(a<-h[0]||b<-h[1]||g<-h[2])continue;
        const wx=a*P[0][0]+b*P[1][0]+g*P[2][0]-A.x,wy=a*P[0][1]+b*P[1][1]+g*P[2][1]-A.y,wz=a*P[0][2]+b*P[1][2]+g*P[2][2]-A.z;
        let t=l2?(wx*AB.x+wy*AB.y+wz*AB.z)/l2:0;t=t<0?0:t>1?1:t;
        const dx=wx-AB.x*t,dy=wy-AB.y*t,dz=wz-AB.z*t,q=dx*dx+dy*dy+dz*dz;
        if(q>rr)continue;
        let alfa=1;
        if(modo==='spray'){if(Math.random()>.16*(1-q/rr))continue;alfa=.85}
        else{const u=Math.sqrt(q)/r;if(u>.82)alfa=(1-u)/.18}
        if(!img)img=x.getImageData(x0,y0,x1-x0,y1-y0);
        const j=((py-y0)*(x1-x0)+(px-x0))*4,D=img.data;
        for(let n=0;n<3;n++)D[j+n]+=(nuevo[n]-D[j+n])*alfa;D[j+3]=255}
      if(img)x.putImageData(img,x0,y0)}}}

function golpe(e){ndc(e);const h=ray.intersectObjects(objs.filter(o=>!o.hidden&&!o.lock).flatMap(o=>o.twin?[o.mesh,o.twin]:[o.mesh]),false)[0];if(!h)return null;
  const m=h.object,o=m.userData.o,p=m.worldToLocal(h.point.clone()),n=h.face.normal.clone();if(n.dot(ray.ray.direction)>0)n.negate();
  if(m===o.twin){p.x=-p.x;n.x=-n.x}return{o,p,n,i:objs.indexOf(o),f:m.userData.T[h.faceIndex],uv:h.uv,mi:h.face.materialIndex,mesh:m}}
function estampar(h){
  const p=h.p,a=S.ult&&S.ult.distanceTo(p)<Math.max(tam*6,.5)?S.ult:p;trazo(a,p,h.n);
  if(espejo){const xs=S.o.verts.map(v=>v[0]),cx=(Math.min(...xs)+Math.max(...xs))/2,m=v=>v.clone().setX(2*cx-v.x),n=h.n.clone();n.x=-n.x;trazo(m(a),m(p),n)}
  S.ult=p.clone();TEX[S.id].needsUpdate=true;wake()}
function gotero(h){let c=null;const f=h.o.faces[h.f];
  if(f.t&&h.uv){const im=imagenDe(f.t);if(im){const t=lienzo(1),x=t.getContext('2d');x.drawImage(im,Math.floor(((h.uv.x%1)+1)%1*(im.width-1)),Math.floor((1-((h.uv.y%1)+1)%1)*(im.height-1)),1,1,0,0,1,1);c=[...x.getImageData(0,0,1,1).data].slice(0,3)}}
  if(!c)c=f.c.map(v=>Math.round(v*255));
  const v='#'+c.map(n=>n.toString(16).padStart(2,'0')).join('');$g('col').value=v;$g('pnC').value=v;hint('💧 '+v)}
/* rellenar una cara de un objeto que ya está pintado a mano */
function llenar(h){if(!esPintura(h.o.faces[h.f].t))return false;if(!S||S.o!==h.o)S=empezar(h.o);if(!S)return false;
  const f=h.o.faces[h.f],L=S.c.width,x=S.x,u=f.uv.map(p=>p[0]*L),v=f.uv.map(p=>(1-p[1])*L),cel=L/Math.ceil(Math.sqrt(h.o.faces.length)),m=Math.max(2,cel*.04);
  x.fillStyle=hex();x.fillRect(Math.min(...u)-m,Math.min(...v)-m,Math.max(...u)-Math.min(...u)+2*m,Math.max(...v)-Math.min(...v)+2*m);TEX[S.id].needsUpdate=true;wake();return true}

/* lo llama el modelador; devuelve true si el pincel se encarga del clic */
function down(e){
  if(e.button!==0)return false;const h=golpe(e);
  if(e.altKey||modo==='gota'){if(h){gotero(h);if(modo==='gota')poner('pincel')}return true}
  if(!h)return false;
  if(h.o.txt)return false;
  sel=h.i;solo=h.o.id;marks=new Set([h.o.id]);
  if(modo==='llenar')return llenar(h);
  S=empezar(h.o);if(!S)return false;estampar(h);refresh();return true}
function move(e){if(!S)return false;const h=golpe(e);if(!h){S.ult=null;return true}
  if(h.o!==S.o){S.ult=null;return true}
  if(modo==='llenar')llenar(h);else estampar(h);return true}
function up(){if(!S)return;const s=S;S=null;custom[s.id].url=s.c.toDataURL();
  /* las imágenes anteriores que ya nadie usa se sueltan (Atrás las recupera) */
  for(const id of s.viejos)if(!objs.some(o=>o.faces.some(f=>f.t===id))){if(TEX[id])TEX[id].dispose();if(MATS[id])MATS[id].dispose();delete TEX[id];delete MATS[id];delete custom[id]}
  refresh()}

/* ---------- panel y círculo del pincel ---------- */
function hint(t){$g('hint').textContent=t}
function poner(m){modo=m;pan.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===m));dibujarAro()}
function dibujarAro(){
  const e=ultimoEv,ok=tool==='paint'&&e&&e.target===$g('gl')&&modo!=='llenar'&&modo!=='gota';
  if(!ok){aro.hidden=true;return}
  const h=golpe(e);let r=14;
  if(h){const p=h.mesh.localToWorld((h.mesh===h.o.twin?h.p.clone().setX(-h.p.x):h.p.clone())),d=cam.position.distanceTo(p);r=tam/(d*Math.tan(cam.fov*Math.PI/360))*($g('gl').clientHeight/2)}
  aro.hidden=false;aro.style.cssText+=';left:'+(e.clientX-r)+'px;top:'+(e.clientY-r)+'px;width:'+2*r+'px;height:'+2*r+'px;border-color:'+hex()}
function ver(){if(!pan)return;const v=tool==='paint';if(pan.hidden===v){pan.hidden=!v;if(v){$g('pnC').value=hex();const cx=$g('cxPan');if(cx&&!cx.hidden&&window.GRDecal)GRDecal.toggle(false)}else aro.hidden=true}}
function init(){
  const st=document.createElement('style');st.textContent='#pnPan{position:fixed;left:86px;top:62px;z-index:55;width:212px;display:flex;flex-direction:column;gap:8px;padding:12px;background:#24212b;border:1px solid #3a3546;border-radius:12px;color:#ece9f4;font:13px Inter,system-ui,sans-serif}#pnPan[hidden],#pnAro[hidden]{display:none}#pnPan .g{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px}#pnPan button{font:700 12px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:8px;padding:7px 2px;cursor:pointer;margin:0;width:auto;height:auto}#pnPan button.on{background:#b9a6f2;color:#111}#pnPan label{display:flex;align-items:center;gap:8px}#pnPan input[type=range]{flex:1;min-width:0}#pnC{width:100%;height:34px;border:1px solid #0b0a0e;border-radius:8px;background:#2f2b38;padding:2px;cursor:pointer}#pnAro{position:fixed;z-index:54;border:2px solid;border-radius:50%;pointer-events:none;box-shadow:0 0 0 1px #000a}';document.head.appendChild(st);
  pan=document.createElement('div');pan.id='pnPan';pan.hidden=true;
  pan.innerHTML='<b>🖌️ Pintar</b><div class="g">'+[['pincel','🖌️ Pincel'],['spray','💨 Aerosol'],['goma','🧽 Borrar'],['llenar','🪣 Rellenar'],['gota','💧 Gotero']].map(([k,t])=>'<button type="button" data-m="'+k+'">'+t+'</button>').join('')+'<button type="button" id="pnE">🪞 Espejo</button></div><input type="color" id="pnC" aria-label="Color"><label>Grosor<input id="pnT" type="range" min="0.02" max="0.6" step="0.01" value="0.12"></label>';
  document.body.appendChild(pan);aro=document.createElement('div');aro.id='pnAro';aro.hidden=true;document.body.appendChild(aro);
  pan.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>poner(b.dataset.m));
  $g('pnE').onclick=e=>{espejo=!espejo;e.currentTarget.classList.toggle('on',espejo)};
  $g('pnC').oninput=e=>{$g('col').value=e.target.value;brush=null;texUI()};
  $g('col').addEventListener('input',e=>$g('pnC').value=e.target.value);
  $g('pnT').oninput=e=>{tam=+e.target.value;dibujarAro()};
  addEventListener('pointermove',e=>{ultimoEv=e;if(tool==='paint')dibujarAro()});
  addEventListener('keydown',e=>{if(tool!=='paint'||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
    if(e.key==='['||e.key===']'){tam=Math.max(.02,Math.min(.6,tam*(e.key===']'?1.25:.8)));$g('pnT').value=tam;dibujarAro()}});
  poner('pincel');ver()}
window.GRPincel={init,down,move,up,ver,llenar,esPintura,get modo(){return modo}};
})();
