/* Game Resources Creator: calcomanías pegadas sobre los modelos (dibujos listos o tu propia imagen). */
(function(){
'use strict';
const $g=id=>document.getElementById(id),f5=n=>+n.toFixed(5),hint=t=>{$g('hint').textContent=t};
const EMO=['⭐','❤️','🔥','💀','⚡','😀','👑','💎','☢️','🎯','🐾','🍀','🎮','➡️','❌'];
let pan,btn,placing=false,pick='⭐',mine=null;
/* franjas de peligro, placa de número y agujero de bala se dibujan aquí */
const DRAWN={franjas:['🚧 Franjas',x=>{x.fillStyle='#ffd23f';x.fillRect(0,48,256,160);x.fillStyle='#141414';for(let i=-2;i<8;i++){x.beginPath();x.moveTo(i*56,208);x.lineTo(i*56+28,208);x.lineTo(i*56+108,48);x.lineTo(i*56+80,48);x.fill()}x.clearRect(-200,0,200,256);x.clearRect(256,0,200,256)}],
  numero:['🔢 Número',(x,n)=>{x.fillStyle='#fff';x.strokeStyle='#141414';x.lineWidth=16;x.beginPath();x.arc(128,128,112,0,7);x.fill();x.stroke();x.fillStyle='#141414';x.font='900 130px Impact, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n||'7',128,136)}],
  hueco:['🕳️ Agujero',x=>{x.strokeStyle='#1a1512';x.fillStyle='#1a1512';x.lineWidth=5;for(let i=0;i<11;i++){const a=i*.571,r=70+(i*37)%50;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r);x.stroke()}x.beginPath();x.arc(128,128,34,0,7);x.fill();x.strokeStyle='#8d8578';x.lineWidth=9;x.stroke()}]};
function picture(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let ratio=1;
  if(pick==='mine'){if(!mine)return null;const k=Math.min(1,512/Math.max(mine.width,mine.height));c.width=Math.max(1,Math.round(mine.width*k));c.height=Math.max(1,Math.round(mine.height*k));ratio=c.width/c.height;x.drawImage(mine,0,0,c.width,c.height);
    if($g('cxBg').checked){/* quita el color de la esquina desde los bordes, sin tocar lo de adentro */
      const W=c.width,H=c.height,I=x.getImageData(0,0,W,H),D=I.data,ref=[D[0],D[1],D[2]],seen=new Uint8Array(W*H),st=[];
      const push=i=>{if(!seen[i]){seen[i]=1;const p=i*4;if(D[p+3]<10||Math.abs(D[p]-ref[0])+Math.abs(D[p+1]-ref[1])+Math.abs(D[p+2]-ref[2])<60){D[p+3]=0;st.push(i)}}};
      for(let i=0;i<W;i++){push(i);push((H-1)*W+i)}for(let j=0;j<H;j++){push(j*W);push(j*W+W-1)}
      while(st.length){const i=st.pop(),a=i%W,b=(i/W)|0;if(a)push(i-1);if(a<W-1)push(i+1);if(b)push(i-W);if(b<H-1)push(i+W)}x.putImageData(I,0,0)}}
  else if(DRAWN[pick])DRAWN[pick][1](x,$g('cxN').value);
  else{x.font='200px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(pick,128,142)}
  return{url:c.toDataURL('image/png'),ratio}}
function place(o,point,normal){const img=picture();if(!img)return hint('Primero elige tu imagen');const n=normal.clone().normalize(),up=Math.abs(n.y)>.9?V3([0,0,-1]):V3([0,1,0]),R=up.clone().cross(n).normalize(),U=n.clone().cross(R).normalize();
  const a=+$g('cxR').value*Math.PI/180,R2=R.clone().multiplyScalar(Math.cos(a)).addScaledVector(U,Math.sin(a)),U2=U.clone().multiplyScalar(Math.cos(a)).addScaledVector(R,-Math.sin(a));
  const h=+$g('cxT').value,w=h*img.ratio,id='cal'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);custom[id]={url:img.url,txt:true};
  const verts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>R2.clone().multiplyScalar(p*w/2).addScaledVector(U2,q*h/2).toArray().map(f5));
  const t=addObj({type:'text',pos:point.clone().addScaledVector(n,.011).toArray().map(f5),verts,faces:[{v:[0,1,2,3],c:[1,1,1],t:id}],txt:{dec:true},nm:'Calcomanía'});
  GRText.stick(o,t,'Calcomanía');solo=null;marks=new Set([t.id]);sel=objs.indexOf(t);selFace=-1;setTool('move');refresh();commit();hint('🏷️ Calcomanía pegada')}
function waiting(v){placing=v;const b=$g('cxGo');b.textContent=v?'✕ Cancelar':'👆 Tocar dónde pegar';b.classList.toggle('on',v);if(v)hint('Toca la cara del modelo')}
function down(e){if(!placing||e.target!==$g('gl'))return;e.preventDefault();e.stopImmediatePropagation();
  const r=$g('gl').getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);
  const h=ray.intersectObjects(objs.filter(o=>!o.hidden&&!o.txt).map(o=>o.mesh),false)[0];if(!h)return hint('Toca sobre un modelo');
  const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(n.dot(ray.ray.direction)>0)n.negate();waiting(false);place(h.object.userData.o,h.point,n)}
function choose(k){pick=k;pan.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c===k));$g('cxNl').hidden=k!=='numero';$g('cxBl').hidden=k!=='mine'}
function toggle(v){pan.hidden=!v;btn.classList.toggle('on',v);if(!v&&placing)waiting(false)}
function init(){const st=document.createElement('style');st.textContent='#cxPan{position:fixed;left:86px;top:62px;z-index:56;width:250px;max-height:calc(100vh - 80px);overflow:auto;display:flex;flex-direction:column;gap:7px;padding:12px;background:#24212b;border:1px solid #3a3546;border-radius:12px;color:#ece9f4;font:13px Inter,system-ui,sans-serif}#cxPan[hidden],#cxPan [hidden]{display:none}#cxPan .gr{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}#cxPan button{font:700 12.5px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:8px;padding:7px 2px;cursor:pointer;margin:0;width:auto;height:auto}#cxPan .gr button{font-size:18px}#cxPan .d{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px}#cxPan button.on{background:#b9a6f2;color:#111}#cxPan #cxGo{background:#8fdcc2;color:#111;padding:9px}#cxPan label{display:flex;align-items:center;justify-content:space-between;gap:8px}#cxPan input[type=range]{flex:1}#cxPan #cxN{width:64px;background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:8px;padding:6px}';document.head.appendChild(st);
  pan=document.createElement('div');pan.id='cxPan';pan.hidden=true;
  pan.innerHTML='<b>🏷️ Calcomanías</b><div class="gr">'+EMO.map(e=>'<button data-c="'+e+'">'+e+'</button>').join('')+'</div><div class="d">'+Object.entries(DRAWN).map(([k,v])=>'<button data-c="'+k+'">'+v[0]+'</button>').join('')+'</div><button data-c="mine">🖼️ Mi imagen</button><input id="cxF" type="file" accept="image/*" hidden><label id="cxBl" hidden>Quitar el fondo<input id="cxBg" type="checkbox"></label><label id="cxNl" hidden>Número<input id="cxN" maxlength="3" value="7"></label><label>Tamaño<input id="cxT" type="range" min="0.1" max="3" step="0.05" value="0.6"></label><label>Girar<input id="cxR" type="range" min="-180" max="180" step="5" value="0"></label><button id="cxGo">👆 Tocar dónde pegar</button><button id="cxX">✕ Cerrar</button>';
  document.body.appendChild(pan);
  pan.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(b.dataset.c==='mine')return $g('cxF').click();choose(b.dataset.c)});
  $g('cxF').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const url=URL.createObjectURL(f),im=new Image();im.onload=()=>{mine=im;choose('mine');URL.revokeObjectURL(url)};im.onerror=()=>hint('No pude abrir esa imagen');im.src=url};
  $g('cxGo').onclick=()=>{if(!placing&&!objs.some(o=>!o.txt&&!o.hidden))return hint('Primero crea un modelo');waiting(!placing)};
  $g('cxX').onclick=()=>toggle(false);pan.addEventListener('keydown',e=>e.stopPropagation());addEventListener('pointerdown',down,true);
  btn=document.createElement('button');btn.id='tCalco';btn.textContent='🏷️ Calcomanía';btn.onclick=()=>toggle(pan.hidden);$g('tbar').appendChild(btn);choose(pick)}
window.GRDecal={init,toggle,choose,place};
})();
