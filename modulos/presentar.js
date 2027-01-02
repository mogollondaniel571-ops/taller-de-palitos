/* Game Resources Creator: «Presentación». Tu modelo se arma solo sobre un pedestal, la cámara le da
   la vuelta y sale un video listo para compartir. Usa las mismas piezas del modelador, sin tocarlas. */
(function(){
'use strict';
const LEN=8,LAND=3.5,FOV=34;
const SIZE={v:[720,1280],h:[1280,720]};
const lang=()=>{try{return localStorage.getItem('tp-lang')}catch(_){return'es'}};
const say=(es,en,pt)=>lang()==='pt'?pt:(document.documentElement.lang||'es').startsWith('en')?en:es;
let box=null,out=null,x2=null,R=null,S=null,cam=null,W=720,H=1280,fmt='v',raf=0,t0=0,last=0,rec=null,F=null,title='';
const $p=id=>document.getElementById(id),clamp=v=>Math.max(0,Math.min(1,v)),lerp=(a,b,u)=>a+(b-a)*u;
const inOut=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,back=u=>1+2.4*Math.pow(u-1,3)+1.4*Math.pow(u-1,2),outC=u=>1-Math.pow(1-u,3);
function seeded(n){let s=n*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280}}

/* ---------- sonidos (se sintetizan; también entran en el video) ---------- */
let ac=null,tap=null;
function audio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();tap=tap||ac.createMediaStreamDestination()}catch(_){}return ac}
function tone(f,dur,vol,type,to){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+dur);
  g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.008);g.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(g);g.connect(ac.destination);g.connect(tap);o.start(n);o.stop(n+dur+.02)}
function noise(dur,vol,f0,f1){if(!ac)return;const N=Math.round(ac.sampleRate*dur),b=ac.createBuffer(1,N,ac.sampleRate),d=b.getChannelData(0),r=seeded(11);for(let i=0;i<N;i++)d[i]=r()*2-1;
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime;s.buffer=b;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(f1,n+dur);
  g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+dur*.4);g.gain.exponentialRampToValueAtTime(.0001,n+dur);s.connect(f);f.connect(g);g.connect(ac.destination);g.connect(tap);s.start(n)}
const SCALE=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51,1567.98,1760];
const pop=i=>{tone(SCALE[i%SCALE.length],.22,.16,'triangle');tone(SCALE[i%SCALE.length]*2,.09,.05)};
const boom=()=>{tone(130,.9,.5,'sine',34);noise(.55,.3,1800,120);[523.25,659.25,783.99,1046.5].forEach((f,i)=>setTimeout(()=>tone(f,1.4,.07,'sine'),40+i*55))};

/* ---------- escena ---------- */
function glowTex(color){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,color);g.addColorStop(.45,color.replace(/[\d.]+\)$/,'.28)'));g.addColorStop(1,color.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const add=(g,m)=>{g.add(m);return m};
const glow=(color,opacity)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const pieces=()=>objs.filter(o=>!o.hidden&&!o.fx&&o.mesh);
function makeScene(){const L=pieces(),sc2=new THREE.Scene(),box3=new THREE.Box3(),parts=[];
  for(const o of L)for(const[src,x]of o.twin&&o.twin.visible?[[o.mesh,o.pos[0]],[o.twin,-o.pos[0]]]:[[o.mesh,o.pos[0]]]){
    const mm=Array.isArray(src.material)?src.material.map(m=>m.clone()):src.material.clone(),m=new THREE.Mesh(src.geometry,mm);m.position.set(x,o.pos[1],o.pos[2]);m.updateMatrixWorld(true);
    const b=new THREE.Box3().setFromObject(m);box3.union(b);parts.push({m,home:m.position.clone(),low:b.min.y,mid:b.getCenter(new THREE.Vector3()),mats:[].concat(mm)});sc2.add(m)}
  const c=box3.getCenter(new THREE.Vector3()),size=box3.getSize(new THREE.Vector3()),floor=box3.min.y,radXZ=Math.max(.35,Math.hypot(size.x,size.z)/2),halfH=Math.max(.35,size.y/2),rad=Math.max(radXZ,halfH);
  sc2.add(new THREE.HemisphereLight(0xffffff,0x3a3460,1.5));
  const key=add(sc2,new THREE.DirectionalLight(0xffffff,2.1));key.position.set(3,6,4);
  const rim=add(sc2,new THREE.DirectionalLight(0x8f6bff,2.4));rim.position.set(-5,2,-4);
  const rim2=add(sc2,new THREE.DirectionalLight(0x57e6ff,1.3));rim2.position.set(5,1,-5);
  /* pedestal */
  const pr=radXZ*1.22+.12,ph=Math.max(.14,rad*.16),base=add(sc2,new THREE.Group());base.position.set(c.x,floor,c.z);
  const cyl=add(base,new THREE.Mesh(new THREE.CylinderGeometry(pr,pr*1.08,ph,64),new THREE.MeshStandardMaterial({color:0x2b2740,roughness:.42,metalness:.55})));cyl.position.y=-ph/2-.005;
  const rim3=add(base,new THREE.Mesh(new THREE.TorusGeometry(pr*.985,Math.max(.012,rad*.016),10,96),new THREE.MeshBasicMaterial({color:0xffcf33})));rim3.rotation.x=Math.PI/2;rim3.position.y=.004;
  const halo=add(base,new THREE.Mesh(new THREE.PlaneGeometry(pr*5.4,pr*5.4),new THREE.MeshBasicMaterial({map:glowTex('rgba(143,107,255,.75)'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));halo.rotation.x=-Math.PI/2;halo.position.y=-ph-.01;
  const wave=add(base,new THREE.Mesh(new THREE.RingGeometry(.9,1,96),glow(0xffe58a,0)));wave.rotation.x=-Math.PI/2;wave.position.y=.012;
  const scan=add(base,new THREE.Mesh(new THREE.RingGeometry(pr*.965,pr*1.015,96),glow(0x57e6ff,0)));scan.rotation.x=-Math.PI/2;
  const veil=add(scan,new THREE.Mesh(new THREE.CircleGeometry(pr*.965,64),glow(0x57e6ff,0)));
  /* polvo que sube y chispas */
  const dot=glowTex('rgba(255,255,255,1)'),r=seeded(5),N=110,dp=new Float32Array(N*3);
  for(let i=0;i<N;i++){const a=r()*Math.PI*2,d=pr*(.5+r()*2.4);dp.set([c.x+Math.cos(a)*d,floor+r()*(size.y+rad*2.2),c.z+Math.sin(a)*d],i*3)}
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
  const dust=add(sc2,new THREE.Points(dg,new THREE.PointsMaterial({map:dot,color:0xb9a6f2,size:rad*.06,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false})));
  const SP=420,sg=new THREE.BufferGeometry(),pos=new Float32Array(SP*3).fill(1e5),col=new Float32Array(SP*3);sg.setAttribute('position',new THREE.BufferAttribute(pos,3));sg.setAttribute('color',new THREE.BufferAttribute(col,3));
  const sparks=add(sc2,new THREE.Points(sg,new THREE.PointsMaterial({map:dot,size:rad*.11,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));sparks.frustumCulled=false;
  /* con pocas piezas no hay qué armar: se va formando de abajo hacia arriba */
  const scanMode=parts.length<3,clip=new THREE.Plane(new THREE.Vector3(0,-1,0),floor);
  if(scanMode){for(const p of parts)for(const m of p.mats)m.clippingPlanes=[clip];
    for(const p of parts){const e=add(sc2,new THREE.LineSegments(new THREE.EdgesGeometry(p.m.geometry,20),new THREE.LineBasicMaterial({color:0x57e6ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})));e.position.copy(p.home);p.edges=e}}
  else{parts.sort((a,b)=>a.low-b.low||a.mid.x-b.mid.x);const q=seeded(parts.length),span=2.35,fl=.72;
    parts.forEach((p,i)=>{const out_=new THREE.Vector3(p.mid.x-c.x,0,p.mid.z-c.z);if(out_.lengthSq()<1e-4){const a=q()*Math.PI*2;out_.set(Math.cos(a),0,Math.sin(a))}out_.normalize();
      p.from=p.home.clone().addScaledVector(out_,rad*(1.6+q())).add(new THREE.Vector3((q()-.5)*rad,rad*(.5+q()*1.6),(q()-.5)*rad));
      p.spin=new THREE.Euler((q()-.5)*5,(q()-.5)*6,(q()-.5)*5);p.start=.75+span*i/Math.max(1,parts.length-1)*.86;p.end=Math.min(LAND-.05,p.start+fl);p.m.visible=false})}
  return{sc:sc2,parts,c,size,floor,radXZ,halfH,rad,pr,rim3,halo,wave,scan,dust,sparks,pos,col,live:[],next:0,scanMode,clip}}

function burst(at,n,speed,colors){const r=seeded(F.next+n);for(let i=0;i<n;i++){const j=F.next++%420,a=r()*Math.PI*2,u=r()*2-1,k=speed*(.35+r()),s=Math.sqrt(1-u*u),col=colors[i%colors.length];
  F.live[j]={p:[at.x,at.y,at.z],v:[Math.cos(a)*s*k,Math.abs(u)*k*1.15,Math.sin(a)*s*k],t:0,d:.5+r()*.7,c:col}}}
const GOLD=[[1,.82,.25],[1,.95,.7],[.75,.62,1]],CYAN=[[.35,.9,1],[.85,1,1]];
function sparksStep(dt){const{pos,col,live,rad}=F;for(let j=0;j<420;j++){const s=live[j];if(!s){pos[j*3]=1e5;continue}s.t+=dt;if(s.t>=s.d){live[j]=null;pos[j*3]=1e5;continue}
  s.v[1]-=rad*3.2*dt;for(let k=0;k<3;k++){s.p[k]+=s.v[k]*dt;pos[j*3+k]=s.p[k]}const f=1-s.t/s.d;col[j*3]=s.c[0]*f;col[j*3+1]=s.c[1]*f;col[j*3+2]=s.c[2]*f}
  F.sparks.geometry.attributes.position.needsUpdate=true;F.sparks.geometry.attributes.color.needsUpdate=true}

/* ---------- un instante de la presentación ---------- */
function pose(t,prev){const{parts,c,size,floor,rad,radXZ,halfH}=F,crossed=at=>prev<at&&t>=at,dt=Math.max(0,Math.min(.06,t-prev));
  if(crossed(.12))noise(.7,.16,300,2600);
  if(F.scanMode){const u=clamp((t-.8)/(LAND-.9)),h=floor+inOut(u)*(size.y+.05)+.001;F.clip.constant=u>=1?floor+size.y+10:h;
    F.scan.position.y=h-floor;F.scan.material.opacity=u>0&&u<1?.9:0;F.scan.children[0].material.opacity=u>0&&u<1?.09:0;for(const p of parts)p.edges.material.opacity=clamp((t-.3)/.5)*.8*(1-clamp((t-LAND)/.5));
    for(let k=0;k<6;k++)if(crossed(.9+k*.42)){pop(k+2);burst(new THREE.Vector3(c.x,h,c.z),10,rad*.8,CYAN)}}
  else parts.forEach((p,i)=>{const u=clamp((t-p.start)/(p.end-p.start));p.m.visible=t>=p.start;const e=back(u),k=1-outC(u);
    p.m.position.lerpVectors(p.from,p.home,e);p.m.rotation.set(p.spin.x*k,p.spin.y*k,p.spin.z*k);p.m.scale.setScalar(.15+.85*outC(clamp(u*1.5)));
    if(crossed(p.end)){const every=Math.max(1,Math.ceil(parts.length/14));if(i%every===0)pop(Math.floor(i/every));burst(p.mid,Math.max(4,Math.round(90/parts.length)),rad*.85,GOLD)}});
  if(crossed(LAND)){boom();burst(new THREE.Vector3(c.x,floor+.02,c.z),90,rad*2.1,GOLD);burst(new THREE.Vector3(c.x,c.y,c.z),40,rad*1.5,CYAN)}
  const w=clamp((t-LAND)/.85);F.wave.scale.setScalar(F.pr*(.3+outC(w)*2.9));F.wave.material.opacity=t<LAND?0:(1-w)*.9;
  const intro=clamp(t/.7);F.rim3.scale.setScalar(.2+.8*back(intro));F.halo.material.opacity=intro*(.75+(t>=LAND?Math.max(0,1-(t-LAND))*.25:0));
  F.dust.rotation.y=t*.07;F.dust.position.y=(t*.06*rad)%(rad*.5);sparksStep(dt);
  /* cámara: se acerca mientras se arma y luego da una vuelta completa */
  const vf=FOV*Math.PI/360,hf=Math.atan(Math.tan(vf)*W/H),need=Math.max(halfH*(fmt==='v'?1.6:2.05)/Math.tan(vf),(F.pr*1.08)/Math.tan(hf))+radXZ*.6;
  const near=outC(clamp(t/LAND)),dist=need*(1.3-.3*near)*(t>LAND?1-.05*inOut(clamp((t-LAND)/(LEN-LAND))):1),
    th=-.55+.4*near+Math.PI*2*inOut(clamp((t-LAND-.25)/(LEN-LAND-.55))),ph=1.28-.14*near+Math.sin(clamp((t-LAND)/(LEN-LAND))*Math.PI)*-.07;
  const sh=t>=LAND&&t<LAND+.4?(1-(t-LAND)/.4)*rad*.045:0,tgt=new THREE.Vector3(c.x,c.y+(fmt==='v'?-size.y*.02:halfH*.2),c.z);
  cam.position.set(tgt.x+dist*Math.sin(ph)*Math.sin(th)+Math.sin(t*93)*sh,tgt.y+dist*Math.cos(ph)+Math.cos(t*117)*sh,tgt.z+dist*Math.sin(ph)*Math.cos(th));cam.lookAt(tgt)}

/* ---------- lo plano: fondo, nombre y firma ---------- */
function backdrop(t){const g=x2.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141127');g.addColorStop(.55,'#241d42');g.addColorStop(1,'#0c0a16');x2.fillStyle=g;x2.fillRect(0,0,W,H);
  const cx=W/2,cy=H*.5,R0=Math.hypot(W,H);x2.save();x2.translate(cx,cy);x2.rotate(t*.09);x2.fillStyle='#b9a6f2';x2.globalAlpha=.045+(t>=LAND?Math.max(0,.07-(t-LAND)*.06):0);
  for(let i=0;i<14;i++){x2.rotate(Math.PI*2/14);x2.beginPath();x2.moveTo(0,0);x2.lineTo(R0,-R0*.075);x2.lineTo(R0,R0*.075);x2.closePath();x2.fill()}x2.restore();
  const l=x2.createRadialGradient(cx,cy,0,cx,cy,Math.min(W,H)*.7);l.addColorStop(0,'rgba(150,120,255,.28)');l.addColorStop(1,'rgba(150,120,255,0)');x2.fillStyle=l;x2.fillRect(0,0,W,H)}
function logo(x,y,s){x2.save();x2.translate(x,y);x2.scale(s/32,s/32);x2.fillStyle='#ffcf33';x2.beginPath();x2.roundRect?x2.roundRect(0,0,32,32,9):x2.rect(0,0,32,32);x2.fill();x2.strokeStyle='#171a24';x2.lineWidth=2;x2.lineCap=x2.lineJoin='round';
  x2.beginPath();x2.arc(16,9.5,3.6,0,Math.PI*2);x2.stroke();x2.beginPath();x2.moveTo(16,13.5);x2.lineTo(16,20.5);x2.moveTo(10,17);x2.lineTo(16,15.5);x2.lineTo(22,17);x2.moveTo(12,26.5);x2.lineTo(16,20.5);x2.lineTo(20,26.5);x2.stroke();x2.restore()}
function front(t){if(t>=LAND&&t<LAND+.35){x2.fillStyle='rgba(255,248,225,'+(1-(t-LAND)/.35)*.75+')';x2.fillRect(0,0,W,H)}
  const u=Math.min(W,H)/720,v=fmt==='v';
  /* el nombre entra de golpe cuando la pieza queda armada */
  const a=clamp((t-LAND-.15)/.45);if(a>0&&title){const e=back(a);let fs=(v?76:62)*u;x2.font='900 '+fs+'px Inter,system-ui,sans-serif';const max=W*.86,m=x2.measureText(title).width;if(m>max){fs*=max/m;x2.font='900 '+fs+'px Inter,system-ui,sans-serif'}
    x2.save();x2.translate(W/2,v?H*.165:H*.105);x2.scale(e,e);x2.globalAlpha=Math.min(1,a*2);x2.textAlign='center';x2.textBaseline='middle';x2.lineJoin='round';x2.lineWidth=fs*.17;x2.strokeStyle='#17122c';x2.strokeText(title,0,0);x2.fillStyle='#fff';x2.fillText(title,0,0);
    const lw=Math.min(max,x2.measureText(title).width)*outC(clamp((t-LAND-.45)/.5));x2.fillStyle='#ffcf33';x2.fillRect(-lw/2,fs*.68,lw,7*u);x2.restore()}
  const b=clamp((t-LAND-.9)/.5);if(b>0){const s=40*u,txt=say('Hecho con Game Resources Creator','Made with Game Resources Creator','Feito com Game Resources Creator');x2.save();x2.globalAlpha=b;x2.font='700 '+24*u+'px Inter,system-ui,sans-serif';
    const tw=x2.measureText(txt).width,total=s+14*u+tw,x=v?(W-total)/2:W-total-42*u,y=H-(v?150:66)*u+(1-outC(b))*30*u;x2.fillStyle='rgba(15,12,30,.72)';x2.beginPath();x2.roundRect?x2.roundRect(x-16*u,y-12*u,total+32*u,s+24*u,18*u):x2.rect(x-16*u,y-12*u,total+32*u,s+24*u);x2.fill();
    logo(x,y,s);x2.fillStyle='#ece9f4';x2.textBaseline='middle';x2.textAlign='left';x2.fillText(txt,x+s+14*u,y+s/2+1);x2.restore()}
  if(t<.3){x2.fillStyle='rgba(8,6,16,'+(1-t/.3)+')';x2.fillRect(0,0,W,H)}}
function frame(t,prev){if(!R||!F)return;pose(t,prev);R.render(F.sc,cam);backdrop(t);x2.drawImage(R.domElement,0,0,W,H);front(t)}

/* ---------- reproducir y grabar ---------- */
function restart(){if(!F)return;F.live.length=0;F.next=0;t0=performance.now();last=-.001}
function loop(){raf=requestAnimationFrame(loop);const t=Math.max(0,(performance.now()-t0)/1000),now=Math.min(LEN,t);
  frame(now,last);last=now;
  if(rec){$p('prRec').textContent='⏹ '+say('Cancelar','Cancel','Cancelar')+' · '+Math.round(now/LEN*100)+'%';if(t>=LEN+.35)endRecord(false)}else if(t>LEN+1.6)restart()}
const note=t=>{$p('prMsg').textContent=t};
function labels(){$p('prRec').textContent='⬇ '+say('Guardar video','Save video','Salvar vídeo');$p('prRec').classList.remove('on')}
function record(){if(rec){endRecord(true);return}
  if(!window.MediaRecorder||!out.captureStream)return note(say('Este navegador no puede grabar video','This browser cannot record video','Este navegador não grava vídeo'));
  audio();const stream=out.captureStream(30);if(tap)for(const a of tap.stream.clone().getAudioTracks())stream.addTrack(a);
  const type=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'',parts=[];
  const r=new MediaRecorder(stream,type?{mimeType:type,videoBitsPerSecond:8e6}:{});r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  r.onstop=()=>{if(r.cancel)return;const blob=new Blob(parts,{type:r.mimeType}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(title.replace(/[\\/:*?"<>|]+/g,'').trim()||'presentacion')+'.'+(/mp4/.test(r.mimeType)?'mp4':'webm');document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    window.GRPresentar.lastSize=blob.size;note('🎬 '+say('Video guardado en Descargas','Video saved to Downloads','Vídeo salvo em Downloads'))};
  rec=r;restart();r.start(200);note('⏺ '+say('Grabando: deja esta ventana abierta','Recording: keep this window open','Gravando: deixe esta janela aberta'))}
function endRecord(cancel){if(!rec)return;const r=rec;rec=null;r.cancel=cancel;if(r.state!=='inactive')r.stop();if(box){labels();if(cancel)note('')}}
function format(v){endRecord(true);fmt=v;[W,H]=SIZE[v];out.width=W;out.height=H;box.dataset.f=v;R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
  $p('prV').classList.toggle('on',v==='v');$p('prH').classList.toggle('on',v==='h');restart()}

function build(){const st=document.createElement('style');st.textContent=
  '#grpr{position:fixed;inset:0;z-index:465;background:#0a0812f2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:13px Inter,system-ui,sans-serif;color:#ece9f4;padding:10px;box-sizing:border-box}#grpr[hidden]{display:none}'+
  '#grpr canvas{min-height:0;max-width:96vw;max-height:calc(100vh - 150px);border:2px solid #3a3546;border-radius:16px;box-shadow:0 24px 70px #000d;background:#141127}#grpr[data-f="v"] canvas{height:calc(100vh - 150px);aspect-ratio:9/16}#grpr[data-f="h"] canvas{width:min(96vw,calc((100vh - 150px)*16/9));aspect-ratio:16/9}'+
  '#grpr .r{display:flex;gap:7px;align-items:center;flex-wrap:wrap;justify-content:center}#grpr button{font:700 13px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:10px;padding:9px 13px;cursor:pointer;margin:0;width:auto;height:auto}#grpr button.on{background:#b9a6f2;color:#111}#grpr #prRec{background:#8fdcc2;color:#111;min-width:178px;font-variant-numeric:tabular-nums}'+
  '#grpr input{width:200px;background:#1b1922;border:1px solid #3a3546;border-radius:10px;color:#fff;padding:9px 11px;font:600 13px Inter,system-ui,sans-serif}#prMsg{min-height:16px;color:#8fdcc2}';
  document.head.appendChild(st);box=document.createElement('div');box.id='grpr';box.hidden=true;box.setAttribute('role','dialog');
  box.innerHTML='<canvas id="prOut"></canvas><div class="r"><input id="prName" maxlength="28"><button id="prV">📱 Vertical</button><button id="prH">🖥 Horizontal</button><button id="prAgain">↻ '+say('Otra vez','Replay','De novo')+'</button><button id="prRec"></button><button id="prX">✕ '+say('Cerrar','Close','Fechar')+'</button></div><div id="prMsg"></div>';
  document.body.appendChild(box);out=$p('prOut');x2=out.getContext('2d');
  $p('prName').title=say('Nombre que sale en el video','Name shown in the video','Nome que aparece no vídeo');
  $p('prV').onclick=()=>format('v');$p('prH').onclick=()=>format('h');$p('prAgain').onclick=()=>{endRecord(true);audio();restart()};$p('prRec').onclick=record;$p('prX').onclick=close;
  $p('prName').oninput=e=>{title=e.target.value.trim()};
  /* mientras está abierta, los atajos del modelador no tocan nada por detrás */
  for(const type of['keydown','keyup'])window.addEventListener(type,e=>{if(box.hidden)return;e.stopImmediatePropagation();if(type!=='keydown')return;
    if(e.key==='Escape'){e.preventDefault();close()}else if(e.ctrlKey||e.metaKey){if(/^[szyd]$/i.test(e.key))e.preventDefault()}},true)}
/* nombre sugerido: el del grupo si todo es un grupo, o el de la única pieza con nombre propio */
function guess(L){const g=L[0]&&L[0].g;if(g&&L.every(o=>o.g===g)&&typeof groups!=='undefined'&&groups[g])return groups[g];const n=L.find(o=>o.nm);return L.length===1&&n?n.nm:say('Mi creación','My creation','Minha criação')}
function open(){const L=pieces();if(!L.length){const h=$p('hint');if(h)h.textContent=say('Primero pon algo en la escena','Add something to the scene first','Primeiro coloque algo na cena');return}
  if(!box)build();if(R)return;audio();
  try{R=new THREE.WebGLRenderer({antialias:!window.ECO,alpha:true,preserveDrawingBuffer:true})}catch(_){R=null;const h=$p('hint');if(h)h.textContent=say('No se pudo abrir la vista 3D','Could not open the 3D view','Não foi possível abrir a vista 3D');return}
  R.setPixelRatio(1);R.outputColorSpace=THREE.SRGBColorSpace;R.localClippingEnabled=true;cam=new THREE.PerspectiveCamera(FOV,9/16,.05,500);
  F=makeScene();title=guess(L);$p('prName').value=title;box.hidden=false;document.activeElement&&document.activeElement.blur();labels();note('');format(fmt);loop()}
function close(){if(!box||box.hidden)return;endRecord(true);cancelAnimationFrame(raf);box.hidden=true;
  if(F){F.sc.traverse(o=>{if(o.material)for(const m of[].concat(o.material)){if(m.map&&!(o.isMesh&&F.parts.some(p=>p.m===o)))m.map.dispose();m.dispose()}if(o.geometry&&!F.parts.some(p=>p.m===o))o.geometry.dispose()});F=null}
  if(R){R.dispose();R.forceContextLoss();R=null}if(window.wake)wake()}
window.GRPresentar={open,close,get on(){return!!box&&!box.hidden},seek:t=>{cancelAnimationFrame(raf);let p=-.001;for(let s=0;s<=t+1e-6;s+=1/30){frame(Math.min(LEN,s),p);p=s}},LEN,lastSize:0};
})();
