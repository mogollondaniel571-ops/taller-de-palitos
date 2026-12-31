/* Game Resources Creator: ventana para editar el video de la cinemática (zoom, flujos, parpadeo, temblor, sonidos) y grabarlo. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),EPS=.026,V=a=>new THREE.Vector3(...a);
const FLOWS=[['suave','Suave','slow','slow'],['lin','Parejo','lin','lin'],['acc','Acelera','slow','lin'],['dec','Frena','lin','slow'],['bounce','Rebote','lin','bounce'],['elastic','Elástico','lin','elastic'],['cut','Corte','lin','step']];
const MARK={blink:'👁',shake:'💥'};
let box=null,R=null,cam2=null,out=null,x2=null,pick=null,rec=null,last=0,sigT='';
const api=()=>GRCine.api,hint=t=>{$g('cvMsg').textContent=t};
const curveOf=f=>FLOWS.find(q=>q[0]===f)||FLOWS[0];
/* el ◆ de cámara que manda en este segundo */
const seg=()=>{const K=api().data().keys;return[...K].reverse().find(k=>k.t<=api().time()+EPS)||K[0]||null};

function frame(){const A=api(),D=A.data(),t=A.time(),s=A.camAt(t);if(!s||!R)return;
  const p=A.posOf(s);cam2.position.copy(p);cam2.zoom=s.z||1;
  for(const f of D.fx||[]){const d=t-f.t;if(f.k==='shake'&&d>=0&&d<.5){const a=(1-d/.5)*s.r*.018;cam2.position.x+=Math.sin(d*90)*a;cam2.position.y+=Math.cos(d*117)*a}}
  cam2.lookAt(V(s.c).add(cam2.position.clone().sub(p)));cam2.updateProjectionMatrix();
  /* en el video no salen las ayudas del editor */
  const off=[],hide=o=>{if(o&&o.visible){o.visible=false;off.push(o)}};
  [gz,hl,mline,pdot,A.model()].forEach(hide);sc.children.forEach(c=>{if(c.type==='GridHelper')hide(c)});objs.forEach(o=>{hide(o.lines);if(o.fx)hide(o.mesh)});
  R.render(sc,cam2);for(const o of off)o.visible=true;
  const W=out.width,H=out.height;x2.drawImage(R.domElement,0,0,W,H);x2.fillStyle='#000';
  if(D.bars){x2.fillRect(0,0,W,H*.11);x2.fillRect(0,H*.89,W,H*.11)}
  for(const f of D.fx||[]){const d=t-f.t;if(f.k==='blink'&&d>=0&&d<.4){const h=Math.sin(Math.PI*d/.4)*H*.52;x2.fillRect(0,0,W,h);x2.fillRect(0,H-h,W,h)}}}

function rows(){const A=api(),D=A.data(),pct=t=>(t/D.len*100).toFixed(2)+'%',T=$g('cvTrack');T.textContent='';
  const add=(t,cls,txt,sel)=>{if(t>D.len+1e-6)return;const b=document.createElement('b');b.className=cls+(pick&&pick.kind===cls&&Math.abs(pick.t-t)<EPS&&pick.id===sel?' on':'');b.style.left=pct(t);if(txt)b.textContent=txt;b.dataset.t=t;b.dataset.kind=cls;if(sel)b.dataset.id=sel;T.appendChild(b)};
  for(const k of D.keys)add(k.t,'key');for(const c of D.lights||[])add(c.t,'fx',A.LIGHT[c.l].n.split(' ')[0],'luz-'+c.l);for(const f of D.fx||[])add(f.t,'fx',MARK[f.k],f.k);for(const q of D.snd||[])add(q.t,'snd','🔊',q.id);
  const u=document.createElement('u');u.id='cvHead';u.style.left=pct(A.time());T.appendChild(u)}
function flows(){const k=seg();$g('cvFlows').querySelectorAll('button').forEach(b=>b.classList.toggle('on',!!k&&b.dataset.f===(k.f||'suave')));
  const c=$g('cvGraph'),x=c.getContext('2d'),q=curveOf(k&&k.f),N=60;x.clearRect(0,0,c.width,c.height);const v=[];for(let i=0;i<N;i++)v.push((GRAnim.curve(q[2],q[3],(i+1)/N)-GRAnim.curve(q[2],q[3],i/N))*N);
  const top=Math.max(2.2,...v.map(Math.abs));x.strokeStyle='#ffe14d';x.lineWidth=2;x.beginPath();v.forEach((s,i)=>{const px=c.width*(i+.5)/N,py=c.height-4-Math.abs(s)/top*(c.height-9);i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()}
function sounds(){const S=$g('cvSnd'),v=S.value;S.textContent='';for(const id of GRSnd.list()){const o=document.createElement('option');o.value=id;o.textContent=GRSnd.name(id);S.appendChild(o)}if(v&&GRSnd.list().includes(v))S.value=v}
function sync(){if(!box||box.hidden)return;const A=api(),D=A.data(),s=A.camAt(A.time())||{z:1};rows();flows();
  $g('cvPlay').textContent=A.playing()?'⏸':'▶';$g('cvTime').textContent=A.time().toFixed(2)+' / '+D.len+' s';if(document.activeElement!==$g('cvZoom'))$g('cvZoom').value=Math.round((s.z||1)*100);$g('cvZoomN').textContent=Math.round((s.z||1)*100)+'%';
  $g('cvBars').classList.toggle('on',!!D.bars);const l=A.lightNow();$g('cvLights').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.l===l));$g('cvRec').textContent=rec?'⏹ Parar':'⏺ Grabar video';frame()}
function change(){api().changed();sync()}

function mark(k){const A=api(),D=A.data(),t=+(Math.round(A.time()/.05)*.05).toFixed(2);D.fx=(D.fx||[]).filter(f=>!(f.k===k&&Math.abs(f.t-t)<EPS));D.fx.push({t,k});pick={kind:'fx',t,id:k};change();hint(MARK[k]+' en '+t.toFixed(2)+' s')}
function putSound(id){const A=api(),D=A.data(),t=+(Math.round(A.time()/.05)*.05).toFixed(2);D.snd=(D.snd||[]).filter(q=>!(q.id===id&&Math.abs(q.t-t)<EPS));D.snd.push({t,id});D.snd.sort((a,b)=>a.t-b.t);pick={kind:'snd',t,id};GRSnd.play(id);change()}
function del(){const D=api().data();if(!pick)return hint('Toca primero una marca de la línea');const keep=q=>Math.abs(q.t-pick.t)>=EPS;
  if(pick.kind==='key')D.keys=D.keys.filter(keep);else if(pick.kind==='fx'&&String(pick.id).startsWith('luz-'))D.lights=(D.lights||[]).filter(keep);else if(pick.kind==='fx')D.fx=D.fx.filter(q=>keep(q)||q.k!==pick.id);else D.snd=D.snd.filter(q=>keep(q)||q.id!==pick.id);pick=null;change()}
function flow(f){const k=seg();if(!k)return hint('Primero guarda un ◆ de cámara');k.f=f;change();hint(curveOf(f)[1]+': desde el ◆ '+k.t.toFixed(2)+' s hasta el siguiente')}

function record(){const A=api();if(rec){A.stop();return}
  if(!window.MediaRecorder||!out.captureStream)return hint('Este navegador no puede grabar video');A.stop();A.go(0);frame();
  const stream=out.captureStream(30),audio=GRSnd.stream();if(audio)for(const t of audio.getAudioTracks())stream.addTrack(t);
  const type=['video/mp4;codecs=avc1','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'',parts=[];
  const r=new MediaRecorder(stream,type?{mimeType:type,videoBitsPerSecond:8e6}:{});r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  r.onstop=()=>{if(r.cancel)return;const blob=new Blob(parts,{type:r.mimeType}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='cinematica.'+(/mp4/.test(r.mimeType)?'mp4':'webm');document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);window.GRCineV.lastSize=blob.size;hint('🎬 Video descargado')};
  rec=r;r.start(200);A.play();hint('⏺ Grabando… deja esta ventana abierta');sync()}
function endRecord(cancel){if(!rec)return;const r=rec;rec=null;r.cancel=cancel;if(r.state!=='inactive')r.stop()}

/* lo llama la cinemática en cada cuadro */
function tick(){if(!box||box.hidden)return;const A=api(),n=performance.now();
  if(A.playing()){sync();return}
  if(rec){sync();endRecord(false);sync();return}
  const s=A.time()+'|'+A.data().len;if(s!==sigT||n-last>400){sigT=s;last=n;sync()}}
function open(){if(!GRCine.on())return;if(!box)build();const A=api(),D=A.data();A.stop();if(!D.keys.length){A.camKey();A.changed()}
  if(!R){R=new THREE.WebGLRenderer({antialias:!window.ECO});R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setSize(out.width,out.height,false);R.outputColorSpace=rend.outputColorSpace;cam2=new THREE.PerspectiveCamera(A.fov,out.width/out.height,.05,500)}
  box.hidden=false;pick=null;sounds();hint('');sync()}
function close(){if(!box||box.hidden)return;endRecord(true);api().stop();box.hidden=true;if(R){R.dispose();R.forceContextLoss();R=null}}
function key(e,k){if(k===' '){if(!e.repeat)api().play()}else if(k==='t'||k==='escape')close();else if(k==='delete'||k==='backspace')del();sync()}

function build(){const st=document.createElement('style');st.textContent=
  '#cnEd{position:fixed;z-index:60;left:50%;top:50%;transform:translate(-50%,-50%);width:min(900px,86vw,calc(86vh * 1.35));max-height:94vh;overflow:auto;box-sizing:border-box;background:#24212b;border:2px solid #ff6b6b;border-radius:14px;box-shadow:0 20px 60px #000c;padding:10px;display:flex;flex-direction:column;gap:7px;font:12px Inter,system-ui,sans-serif;color:#ece9f4;user-select:none}#cnEd[hidden]{display:none}'+
  '#cnEd button,#cnEd select{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:6px 10px;cursor:pointer;margin:0;width:auto;height:auto}#cnEd button.on{background:#b9a6f2;color:#111}#cnEd .r{display:flex;gap:5px;align-items:center;flex-wrap:wrap}#cnEd .h b{margin-right:auto;font-size:14px}'+
  '#cvOut{width:100%;aspect-ratio:16/9;max-height:45vh;object-fit:contain;background:#000;border-radius:8px}#cnEd #cvPlay{background:#8fdcc2;color:#111;min-width:42px}#cnEd #cvRec{background:#ff6b6b;color:#111;margin-left:auto}#cvZoom{width:150px}'+
  '#cvTrack{position:relative;height:30px;flex:none;background:#1b1922;border-radius:6px;margin:0 8px;cursor:pointer;touch-action:none}#cvTrack b{position:absolute;transform:translateX(-50%);font-size:11px;line-height:12px}#cvTrack b.key{top:9px;width:11px;height:11px;background:#ff6b6b;border:2px solid #111;border-radius:3px;transform:translateX(-50%) rotate(45deg);box-sizing:border-box}#cvTrack b.fx{top:1px}#cvTrack b.snd{bottom:1px}#cvTrack b.on{outline:2px solid #ffe14d;border-radius:4px}#cvTrack u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#fff;pointer-events:none}'+
  '#cvGraph{background:#1b1922;border-radius:6px}#cvMsg{color:#8fdcc2;min-height:15px}';
  document.head.appendChild(st);box=document.createElement('div');box.id='cnEd';box.hidden=true;
  box.innerHTML='<div class="r h"><b>✎ Editar video</b><button id="cvX">✕ Cerrar (T)</button></div><canvas id="cvOut" width="1280" height="720"></canvas>'+
    '<div class="r"><button id="cvStart">⏮</button><button id="cvPlay">▶</button><span id="cvTime"></span><button id="cvRec"></button></div><div id="cvTrack"></div>'+
    '<div class="r">🔍 <input id="cvZoom" type="range" min="100" max="300" step="5"><b id="cvZoomN"></b><button id="cvBlink">👁 Parpadeo</button><button id="cvShake">💥 Temblor</button><button id="cvBars">▬ Barras de cine</button><button id="cvDel">🗑 Borrar</button></div>'+
    '<div class="r" id="cvFlows"><span>Flujo</span>'+FLOWS.map(f=>'<button data-f="'+f[0]+'">'+f[1]+'</button>').join('')+'<canvas id="cvGraph" width="110" height="30"></canvas></div>'+
    '<div class="r" id="cvLights"><span>Luz</span></div>'+
    '<div class="r">🔊 <select id="cvSnd"></select><button id="cvAdd">➕ Poner aquí</button><button id="cvImp">📂 Importar sonido</button><input id="cvFile" type="file" accept="audio/*" hidden></div><div id="cvMsg"></div>';
  document.body.appendChild(box);out=$g('cvOut');x2=out.getContext('2d');
  for(const[id,l]of Object.entries(api().LIGHT)){const b=document.createElement('button');b.textContent=l.n;b.dataset.l=id;b.onclick=()=>{b.blur();api().setLight(id);sync();hint(l.n+(api().time()<.025?'':' desde '+api().time().toFixed(2)+' s'))};$g('cvLights').appendChild(b)}
  const on=(id,f)=>$g(id).onclick=e=>{e.currentTarget.blur();f()};
  on('cvX',close);on('cvStart',()=>{api().stop();api().go(0);sync()});on('cvPlay',()=>{api().play();sync()});on('cvRec',record);on('cvBlink',()=>mark('blink'));on('cvShake',()=>mark('shake'));on('cvDel',del);
  on('cvBars',()=>{const D=api().data();D.bars=!D.bars;change()});on('cvAdd',()=>putSound($g('cvSnd').value));on('cvImp',()=>$g('cvFile').click());
  $g('cvFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const id=await GRSnd.add(f);sounds();$g('cvSnd').value=id;putSound(id);hint('🎵 '+f.name+' puesto en la línea')}catch(err){hint(err.message)}};
  $g('cvFlows').querySelectorAll('button').forEach(b=>b.onclick=()=>{b.blur();flow(b.dataset.f)});
  $g('cvZoom').oninput=e=>{api().stop();api().zoomKey(+e.target.value/100);sync()};$g('cvZoom').onchange=e=>{e.target.blur();change()};
  const T=$g('cvTrack');let drag=false;const at=e=>{const r=T.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*api().data().len};
  T.onpointerdown=e=>{e.preventDefault();api().stop();const b=e.target.closest('b');if(b){pick={kind:b.dataset.kind,t:+b.dataset.t,id:b.dataset.id};api().go(+b.dataset.t)}else{pick=null;drag=true;T.setPointerCapture(e.pointerId);api().go(at(e))}sync()};
  T.onpointermove=e=>{if(drag){api().go(at(e));sync()}};T.onpointerup=T.onpointercancel=()=>drag=false}
window.GRCineV={open,close,tick,key,get on(){return!!box&&!box.hidden}};
})();
