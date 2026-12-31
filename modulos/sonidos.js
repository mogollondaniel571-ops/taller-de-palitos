/* Game Resources Creator: sonidos en las animaciones. Los incluidos se sintetizan al momento (no pesan nada). */
(function(){
'use strict';
let ac=null,db=null,tap=null;const cache=new Map();let mine={};
const ctx=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac};
/* cada sonido: segundos y una función de muestra (t, ruido) */
const S=Math.sin,TAU=Math.PI*2,env=(t,d)=>Math.exp(-t/d);
const SYN={
  paso:['👣 Paso',.14,(t,n)=>n*env(t,.02)*.8+S(TAU*90*t)*env(t,.04)*.6],
  salto:['⤒ Salto',.28,t=>S(TAU*(220*t+900*t*t))*env(t,.14)*.6],
  caida:['⤓ Caída',.3,(t,n)=>S(TAU*(120*t-90*t*t))*env(t,.09)+n*env(t,.03)*.4],
  golpe:['👊 Golpe',.25,(t,n)=>n*env(t,.035)*.7+S(TAU*140*t*(1-t))*env(t,.08)*.8],
  espada:['⚔️ Espada',.32,(t,n)=>n*S(Math.PI*t/.32)**3*.55+S(TAU*(2400*t-2600*t*t))*S(Math.PI*t/.32)*.12],
  disparo:['🔫 Disparo',.3,(t,n)=>n*env(t,.05)+S(TAU*70*t)*env(t,.08)*.5],
  explosion:['💥 Explosión',.9,(t,n)=>n*env(t,.22)*.8+S(TAU*45*t)*env(t,.3)*.7],
  moneda:['🪙 Moneda',.4,t=>(S(TAU*(t<.08?988:1319)*t)>0?.3:-.3)*env(t,.18)],
  magia:['🪄 Magia',.8,t=>(S(TAU*880*t)+S(TAU*1320*t)+S(TAU*1760*t))*.18*env(t,.35)*(.6+.4*S(TAU*14*t))],
  puerta:['🚪 Puerta',.55,(t,n)=>S(TAU*(170+40*S(TAU*9*t))*t)*.3*S(Math.PI*Math.min(1,t/.55))+n*.05]};
function buffer(id){if(cache.has(id))return cache.get(id);const d=SYN[id];if(!d)return null;const A=ctx(),N=Math.round(d[1]*A.sampleRate),b=A.createBuffer(1,N,A.sampleRate),x=b.getChannelData(0);
  let seed=7,low=0;for(let i=0;i<N;i++){seed=(seed*16807)%2147483647;const w=seed/1073741824-1;low+=(w-low)*(id==='paso'||id==='explosion'?.15:.6);x[i]=Math.max(-1,Math.min(1,d[2](i/A.sampleRate,low)))*Math.min(1,(N-i)/200)}
  cache.set(id,b);return b}
function play(id){try{const A=ctx(),b=cache.get(id)||buffer(id);if(!b)return;const s=A.createBufferSource(),g=A.createGain();g.gain.value=.6;s.buffer=b;s.connect(g).connect(A.destination);if(tap)g.connect(tap);s.start()}catch(_){}}
/* los sonidos propios viven aparte, para no pesar en el proyecto ni en Atrás */
function open(){return new Promise(res=>{try{const r=indexedDB.open('gr-sonidos',1);r.onupgradeneeded=()=>r.result.createObjectStore('s',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(_){res(null)}})}
async function decode(r){try{cache.set(r.id,await ctx().decodeAudioData(r.data.slice(0)));mine[r.id]=r.name}catch(_){}}
async function load(){db=await open();if(!db)return;const L=await new Promise(res=>{const q=db.transaction('s').objectStore('s').getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>res([])});for(const r of L)await decode(r)}
async function add(file){if(file.size>2e6)throw new Error('Ese sonido pesa más de 2 MB');const r={id:'mio'+Date.now().toString(36),name:file.name.replace(/\.[^.]+$/,'').slice(0,24),data:await file.arrayBuffer()};
  await decode(r);if(!cache.has(r.id))throw new Error('No pude abrir ese sonido');if(db)db.transaction('s','readwrite').objectStore('s').put(r);return r.id}
const name=id=>SYN[id]?SYN[id][0]:mine[id]?'🎵 '+mine[id]:'🎵 Sonido';
const list=()=>[...Object.keys(SYN),...Object.keys(mine)];
/* toca lo que quedó entre el instante anterior y este (si dio la vuelta, empieza de 0) */
function fire(A,from,to){if(!A||!A.snd)return;if(to<from)from=-1;for(const q of A.snd)if(q.t>from&&q.t<=to)play(q.id)}
load();
/* salida aparte para que el sonido entre en los videos grabados */
const stream=()=>{try{const A=ctx();tap=tap||A.createMediaStreamDestination();return tap.stream.clone()}catch(_){return null}};
window.GRSnd={stream,play,add,name,list,fire,load};
})();
