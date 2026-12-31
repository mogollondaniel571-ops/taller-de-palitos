/* Game Resources Creator: «Girar sin parar» (ruedas, hélices, ventiladores). Cada animación guarda qué piezas giran. */
(function(){
'use strict';
const $g=id=>document.getElementById(id),AXIS={x:[1,0,0],y:[0,1,0],z:[0,0,1]};
const hint=t=>{$g('hint').textContent=t};
/* vueltas enteras por cada repetición, para que el bucle no dé tirones */
const turns=(A,s)=>Math.sign(s.rps)*Math.max(1,Math.round(Math.abs(s.rps)*A.len));
const quat=(A,s,t)=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...AXIS[s.axis]),Math.PI*2*turns(A,s)*t/A.len);
/* suma (o quita) el giro a las poses en el instante t */
function mix(A,P,t,back){if(!A||!A.spin)return P;const out=Object.assign({},P);for(const n in A.spin){const e=GRRig.norm(P[n]),r=quat(A,A.spin[n],t);if(back)r.invert();
  if(back&&!P[n])continue;out[n]={q:r.multiply(new THREE.Quaternion(...e.q)).normalize().toArray(),t:e.t.slice()}}return out}
const size=o=>{const s=[0,1,2].map(a=>{const v=o.verts.map(p=>p[a]);return Math.max(...v)-Math.min(...v)});return s};
/* una rueda es delgada en el sentido de su eje */
const thin=o=>{const s=size(o);return'xyz'[s.indexOf(Math.min(...s))]};
/* la pieza debe girar sobre su propio centro, no sobre el punto donde está unida */
function center(o){const c=[0,1,2].map(a=>{const v=o.verts.map(p=>p[a]);return(Math.max(...v)+Math.min(...v))/2});o.rig.j=c.map(n=>+n.toFixed(5))}
const alike=(a,b)=>{const x=size(a).sort(),y=size(b).sort();return x.every((v,i)=>Math.abs(v-y[i])<=Math.max(.05,v*.15))};
let pan=null;
function close(){if(pan)pan.hidden=true}
function open(){GRAnim.stop();const o=objs.find(q=>q.id===GRRig.cur());if(!o||!o.rig||o.rig.acc)return hint('Primero toca la pieza que va a girar (una rueda, una hélice…)');
  if(!o.rig.p)return hint('Esa es la pieza principal. Toca una que cuelgue de ella (por ejemplo una rueda)');
  const k=o.rig.k,r=GRRig.rootOf(k).rig;if(!r.anim)r.anim={len:2,loop:true,keys:[],name:'Animación 1'};const A=r.anim,now=A.spin&&A.spin[o.rig.n];
  if(!pan){pan=document.createElement('div');pan.id='grSpin';document.body.appendChild(pan);const st=document.createElement('style');st.textContent=
    '#grSpin{position:fixed;left:150px;bottom:150px;z-index:58;width:250px;display:flex;flex-direction:column;gap:7px;padding:12px;background:#24212b;border:1px solid #3a3546;border-radius:12px;color:#ece9f4;font:13px Inter,system-ui,sans-serif}#grSpin[hidden]{display:none}#grSpin label{display:flex;justify-content:space-between;align-items:center;gap:8px}#grSpin input[type=number],#grSpin select{width:110px;background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:6px;padding:5px}#grSpin button{font:700 12.5px Inter,system-ui,sans-serif;background:#2f2b38;color:#ece9f4;border:1px solid #0b0a0e;border-radius:8px;padding:8px;cursor:pointer;margin:0;width:auto;height:auto}#grSpin button.ok{background:#8fdcc2;color:#111}@media(max-width:820px){#grSpin{left:84px}}';document.head.appendChild(st)}
  pan.hidden=false;pan.innerHTML='<b></b><label>Vueltas por segundo<input id="spV" type="number" min="0.25" max="8" step="0.25"></label><label>Eje<select id="spA"><option value="">Automático</option><option value="x">X (de lado)</option><option value="y">Y (hélice acostada)</option><option value="z">Z (de frente)</option></select></label><label>Al revés<input id="spR" type="checkbox"></label><button class="ok" id="spOk">🔄 Girar sin parar</button><button id="spAll">⧉ También las piezas iguales</button><button id="spNo">🗑 Quitar giro</button><button id="spX">✕ Cerrar</button>';
  pan.querySelector('b').textContent='Pieza: '+GRName.name(o);$g('spV').value=now?Math.abs(now.rps):1;$g('spA').value=now?now.axis:'';$g('spR').checked=!!now&&now.rps<0;
  const put=list=>{GRAnim.stop();const root=GRRig.rootOf(k).rig,B=root.anim,v=Math.max(.25,Math.min(8,+$g('spV').value||1))*($g('spR').checked?-1:1),axis=$g('spA').value||thin(o);B.spin=Object.assign({},B.spin);
    for(const q of list){center(q);B.spin[q.rig.n]={axis,rps:v}}if(!B.keys.length)B.keys.push({t:0,p:{},s:true});commit();refresh();GRAnim.go(0);GRAnim.play();hint('🔄 Girando '+list.length+(list.length>1?' piezas':' pieza')+' · en la sala de pruebas sale con ▶ o con su ID')};
  $g('spOk').onclick=()=>put([o]);
  $g('spAll').onclick=()=>put(GRRig.skeleton(k).filter(q=>!q.rig.acc&&q.rig.p===o.rig.p&&alike(q,o)));
  $g('spNo').onclick=()=>{GRAnim.stop();const B=GRRig.rootOf(k).rig.anim;if(B.spin){const src=GRRig.source(k),P=GRAnim.sample(B,0);delete B.spin[o.rig.n];if(!Object.keys(B.spin).length)delete B.spin;const Q=Object.assign({},P);delete Q[o.rig.n];GRRig.apply(src,Object.assign(Q,GRAnim.sample(B,0)));GRAnim.go(0)}commit();refresh();close();hint('Giro quitado de esta pieza')};
  $g('spX').onclick=close}
window.GRSpin={mix,open,close};
})();
