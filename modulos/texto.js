/* Game Resources Creator: texto pegado sobre los modelos (letreros, marcas, pantallas). */
(function(){
'use strict';
const $g=id=>document.getElementById(id),FONTS=['Inter','Impact','Arial Black','Georgia','Courier New','Comic Sans MS','Trebuchet MS'];
const hint=t=>{$g('hint').textContent=t},f5=n=>+n.toFixed(5);
let pan,btn,placing=false,editing=null;
/* dibuja las letras en una imagen con fondo transparente (o con placa) */
function draw(s){const lines=String(s.s).split('\n').slice(0,6),S=96,c=document.createElement('canvas'),x=c.getContext('2d'),font='900 '+S+'px "'+s.font+'", sans-serif';
  x.font=font;const w=Math.ceil(Math.max(20,...lines.map(l=>x.measureText(l).width))),W=w+56,H=Math.ceil(lines.length*S*1.15)+36,k=Math.min(1,1024/W);
  c.width=Math.ceil(W*k);c.height=Math.ceil(H*k);x.scale(k,k);if(s.back){x.fillStyle=s.backColor;x.fillRect(0,0,W,H)}
  x.font=font;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  lines.forEach((l,i)=>{const y=18+S*1.15*(i+.5);if(s.line){x.strokeStyle=s.lineColor;x.lineWidth=14;x.strokeText(l,W/2,y)}x.fillStyle=s.color;x.fillText(l,W/2,y)});
  return{url:c.toDataURL('image/png'),ratio:W/H,lines:lines.length}}
const newTex=img=>{const id='txt'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);custom[id]={url:img.url,txt:true};return id};
const title=s=>'Texto: '+s.replace(/\s+/g,' ').slice(0,18);
function read(){return{s:$g('txS').value.trim(),color:$g('txC').value,font:$g('txF').value,line:$g('txL').checked,lineColor:$g('txLC').value,back:$g('txB').checked,backColor:$g('txBC').value,size:+$g('txT').value}}
const quad=(R,U,w,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>R.clone().multiplyScalar(a*w/2).addScaledVector(U,b*h/2).toArray().map(f5));
/* deja lo pegado unido al modelo: al grupo, o a la pieza del personaje */
function stick(o,t,name){
  if(o.rig){/* sigue a la pieza del personaje o vehículo en las animaciones */
    const b=o.rig.acc?GRRig.skeleton(o.rig.k).find(q=>!q.rig.acc&&q.rig.n===o.rig.p):o;
    if(b){const used=new Set(GRRig.skeleton(b.rig.k).map(q=>q.rig.n));let i=1,nm;do nm='Pegado '+i++;while(used.has(nm));
      t.rig={k:b.rig.k,n:nm,p:b.rig.n,q:b.rig.q.slice(),base:[0,0,0,1],t:[0,0,0],j:[0,0,0],acc:{id:uid++,name:name,slot:'free'}};t.kind='obj'}}
  else{if(!o.g){const g=uid++;groups[g]=window.GRName?GRName.name(o):'Objeto';o.g=g}t.g=o.g;cleanGroups()}
}
function place(o,face,point,normal){const s=read(),img=draw(s),n=normal.clone().normalize(),up=Math.abs(n.y)>.9?V3([0,0,-1]):V3([0,1,0]),R=up.clone().cross(n).normalize(),U=n.clone().cross(R).normalize();
  let h=s.size*img.lines,w=h*img.ratio;const span=Math.max(...[0,1,2].map(a=>{const v=o.verts.map(p=>p[a]);return Math.max(...v)-Math.min(...v)}));if(w>span*.95){h*=span*.95/w;w=span*.95}
  const id=newTex(img),c=point.clone().addScaledVector(n,.012);
  const t=addObj({type:'text',pos:c.toArray().map(f5),verts:quad(R,U,w,h),faces:[{v:[0,1,2,3],c:[1,1,1],t:id}],txt:s,nm:title(s.s).slice(0,30)});
  stick(o,t,title(s.s));
  solo=null;marks=new Set([t.id]);sel=objs.indexOf(t);selFace=-1;setTool('move');refresh();commit();hint('🔤 Texto puesto');show(t)}
function update(){const t=editing;if(!t||!objs.includes(t))return;const s=read();if(!s.s)return hint('Escribe algo primero');const img=draw(s);
  /* se conserva el centro y hacia dónde mira; cambia el ancho según las letras */
  const v=t.verts.map(V3),R=v[1].clone().sub(v[0]),U=v[3].clone().sub(v[0]),c=v[0].clone().add(v[2]).multiplyScalar(.5),old=t.txt;
  const h=U.length()*(s.size*img.lines)/(old.size*old.s.split('\n').slice(0,6).length),w=h*img.ratio;R.normalize();U.normalize();
  t.verts=quad(R,U,w,h).map(p=>V3(p).add(c).toArray().map(f5));t.faces=[{v:[0,1,2,3],c:[1,1,1],t:newTex(img)}];t.txt=s;t.nm=title(s.s).slice(0,30);if(t.rig&&t.rig.acc)t.rig.acc.name=title(s.s);rebuild(t);refresh();commit();hint('🔤 Texto actualizado')}
function waiting(v){placing=v;const b=$g('txGo');if(b){b.textContent=v?'✕ Cancelar':'👆 Tocar dónde ponerlo';b.classList.toggle('on',v)}if(v)hint('Toca la cara del modelo donde quieres el texto')}
function down(e){if(!placing||e.target!==$g('gl'))return;e.preventDefault();e.stopImmediatePropagation();
  const r=$g('gl').getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);
  const h=ray.intersectObjects(objs.filter(o=>!o.hidden&&!o.txt).map(o=>o.mesh),false)[0];if(!h)return hint('Toca sobre un modelo');
  const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(n.dot(ray.ray.direction)>0)n.negate();waiting(false);place(h.object.userData.o,h.face,h.point,n)}
function show(t){editing=t&&t.txt&&!t.txt.dec?t:null;const s=editing&&editing.txt;if(s){$g('txS').value=s.s;$g('txC').value=s.color;$g('txF').value=s.font;$g('txL').checked=s.line;$g('txLC').value=s.lineColor;$g('txB').checked=s.back;$g('txBC').value=s.backColor;$g('txT').value=s.size}
  $g('txUp').hidden=!editing}
function toggle(v){pan.hidden=!v;btn.classList.toggle('on',v);if(v)show(objs[sel]);else waiting(false)}
function init(){const st=document.createElement('style');st.textContent=
  '#txPan{position:fixed;left:150px;top:62px;z-index:56;width:250px;max-height:calc(100vh - 80px);overflow:auto;display:flex;flex-direction:column;gap:7px;padding:12px;background:#24212b;border:1px solid #3a3546;border-radius:12px;color:#ece9f4;font:13px Inter,system-ui,sans-serif}#txPan[hidden],#txPan [hidden]{display:none}'+
  '#txPan textarea,#txPan select{background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:8px;padding:7px;font:14px Inter,system-ui,sans-serif;width:100%;box-sizing:border-box}#txPan label{display:flex;align-items:center;justify-content:space-between;gap:8px}#txPan input[type=color]{width:44px;height:28px;padding:0;border:0;background:none}#txPan input[type=range]{flex:1}'+
  '#txPan button{font:700 12.5px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:8px;padding:9px;cursor:pointer;margin:0;width:auto;height:auto}#txPan #txGo{background:#8fdcc2;color:#111}#txPan #txGo.on{background:#ffe14d}@media(max-width:820px){#txPan{left:84px}}';document.head.appendChild(st);
  pan=document.createElement('div');pan.id='txPan';pan.hidden=true;
  pan.innerHTML='<b>🔤 Texto</b><textarea id="txS" rows="2" maxlength="120" placeholder="Escribe aquí (ej. TIENDA)"></textarea><label>Letra<select id="txF" style="width:150px">'+FONTS.map(f=>'<option>'+f+'</option>').join('')+'</select></label><label>Tamaño<input id="txT" type="range" min="0.1" max="1.5" step="0.05" value="0.4"></label><label>Color<input id="txC" type="color" value="#ffffff"></label><label><span><input id="txL" type="checkbox" checked> Borde</span><input id="txLC" type="color" value="#111111"></label><label><span><input id="txB" type="checkbox"> Placa de fondo</span><input id="txBC" type="color" value="#d6453d"></label><button id="txGo">👆 Tocar dónde ponerlo</button><button id="txUp" hidden>✔ Cambiar el texto elegido</button><button id="txX">✕ Cerrar</button>';
  document.body.appendChild(pan);
  $g('txGo').onclick=()=>{if(!placing&&!$g('txS').value.trim())return hint('Escribe algo primero');if(!placing&&!objs.some(o=>!o.txt&&!o.hidden))return hint('Primero crea un modelo');waiting(!placing)};
  $g('txUp').onclick=update;$g('txX').onclick=()=>toggle(false);addEventListener('pointerdown',down,true);
  addEventListener('pointerup',e=>{if(!pan.hidden&&!placing&&e.target===$g('gl'))setTimeout(()=>show(objs[sel]),60)});
  /* al escribir no se activan los atajos del modelador */
  pan.addEventListener('keydown',e=>e.stopPropagation());
  btn=document.createElement('button');btn.id='tText';btn.textContent='🔤 Texto';btn.onclick=()=>toggle(pan.hidden);$g('tbar').appendChild(btn)}
window.GRText={init,toggle,stick};
})();
