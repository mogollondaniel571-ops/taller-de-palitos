/* Game Resources Creator: chat que arma modelos 3D con recetas y las herramientas del Modelador. */
(function(){
'use strict';
const PI=Math.PI,COL={rojo:'#e5423f',azul:'#3b82f6',verde:'#3fae52',amarillo:'#ffd23f',naranja:'#ff8c2b',morado:'#8e5cf7',violeta:'#8e5cf7',rosa:'#ff7eb6',rosado:'#ff7eb6',negro:'#26252b',blanco:'#f2f2f5',gris:'#8b90a0',cafe:'#8a5a2b',marron:'#8a5a2b',celeste:'#4fc3ff',cian:'#2fd6d0',turquesa:'#2fd6d0',dorado:'#ffc93c',plateado:'#cfd6e4'};
const MATW={madera:'madera',piedra:'piedra',ladrillo:'ladrillo',ladrillos:'ladrillo',metal:'metal',hierro:'metal',acero:'metalico',metalico:'metalico',oro:'oro',pasto:'pasto',tierra:'tierra',arena:'arena',agua:'agua',vidrio:'vidrio',cristalino:'vidrio',hielo:'vidrio',lava:'lava',tela:'tela',cuero:'cuero',camuflaje:'camo',militar:'camo',brillante:'brillante',rocoso:'rocoso',plastico:'plastico',granito:'granito',suave:'suave',gelatina:'gelatina',gelatinoso:'gelatina',neon:'neon'};
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

/* ---------- piezas ---------- */
let R=Math.random;
const rnd=(a,b)=>a+R()*(b-a),pick=L=>L[Math.floor(R()*L.length)];
function faceData(verts,faces,color){const c=hex2c(color);return{verts,faces:faces.map(v=>({v:v.v||v,c:c.slice()}))}}
/* coloca una pieza: s=tamaño, r=giro en grados, p=posición de su centro, t=textura */
function place(g,o){const s=o.s||[1,1,1],r=(o.r||[0,0,0]).map(a=>a*PI/180),p=o.p||[0,0,0];
  const q=new THREE.Quaternion(),ax=[[1,0,0],[0,1,0],[0,0,1]];for(let i=2;i>=0;i--)if(r[i])q.multiply(new THREE.Quaternion().setFromAxisAngle(V3(ax[i]),r[i]));
  g.verts=g.verts.map(v=>V3([v[0]*s[0],v[1]*s[1],v[2]*s[2]]).applyQuaternion(q).toArray().map(n=>+n.toFixed(5)));
  if(o.t)g.faces.forEach(f=>putTex(f,o.t));
  return{type:o.type||'cube',pos:p.slice(),verts:g.verts,faces:g.faces,accent:o.accent,keep:o.keep,hinge:o.hinge}}
function P(type,color,o){const g=prim(type);return place(faceData(g.verts,g.faces,color),Object.assign({type},o))}
/* torno: perfil de [radio, altura] de abajo hacia arriba (barriles, pociones, troncos) */
function lathe(prof,color,o={},n=24){const V=[],F=[],id=new Map(),add=v=>{const q=v.map(x=>+x.toFixed(5)),k=q.join();if(!id.has(k))id.set(k,V.push(q)-1);return id.get(k)};
  const at=(i,pr)=>[Math.cos(i/n*PI*2)*pr[0],pr[1],Math.sin(i/n*PI*2)*pr[0]];
  for(let j=0;j<prof.length-1;j++)for(let i=0;i<n;i++){const q=[...new Set([at(i,prof[j]),at(i,prof[j+1]),at(i+1,prof[j+1]),at(i+1,prof[j])].map(add))];if(q.length>2)F.push(q)}
  let vol=0;for(const f of F)for(let k=1;k<f.length-1;k++){const a=V[f[0]],b=V[f[k]],c=V[f[k+1]];vol+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])}
  if(vol<0)F.forEach(f=>f.reverse());return place(faceData(V,F,color),Object.assign({type:'cyl'},o))}
/* figura plana con grosor y orillas biseladas (hojas, escudos, hachas, coronas) */
function ears(P){const I=P.map((_,i)=>i),T=[],turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let guard=500;
  while(I.length>3&&guard--)for(let i=0;i<I.length;i++){const a=I[(i+I.length-1)%I.length],b=I[i],c=I[(i+1)%I.length];if(turn(P[a],P[b],P[c])<=1e-9)continue;
    if(I.some(p=>p!==a&&p!==b&&p!==c&&turn(P[a],P[b],P[p])>=0&&turn(P[b],P[c],P[p])>=0&&turn(P[c],P[a],P[p])>=0))continue;T.push([a,b,c]);I.splice(i,1);break}
  T.push(I.slice(0,3));return T}
function slab(pts,depth,bev,color,o){const area=pts.reduce((a,p,i)=>{const q=pts[(i+1)%pts.length];return a+p[0]*q[1]-q[0]*p[1]},0);if(area<0)pts=pts.slice().reverse();
  const n=pts.length,cx=pts.reduce((a,p)=>a+p[0],0)/n,cy=pts.reduce((a,p)=>a+p[1],0)/n;
  const inner=pts.map(p=>{const d=Math.hypot(p[0]-cx,p[1]-cy)||1,k=Math.max(.3,1-bev/d);return[cx+(p[0]-cx)*k,cy+(p[1]-cy)*k]});
  const h=depth/2,V=[...inner.map(p=>[...p,h]),...pts.map(p=>[...p,h*.3]),...pts.map(p=>[...p,-h*.3]),...inner.map(p=>[...p,-h])],F=[];
  for(const t of ears(inner)){F.push(t.slice());F.push([t[0],t[2],t[1]].map(i=>i+3*n))}
  for(let i=0;i<n;i++){const j=(i+1)%n;for(let l=0;l<3;l++){const a=l*n,b=(l+1)*n;F.push([b+i,b+j,a+j,a+i])}}
  return place(faceData(V,F,color),Object.assign({type:'cube'},o))}
const ring=(n,a,b=a,rot=PI/2)=>Array.from({length:n},(_,i)=>{const t=rot+i/n*PI*2,k=i%2?b:a;return[Math.cos(t)*k,Math.sin(t)*k]});
const blob=(r,color,o={},noise=.18)=>{const g=prim('sphere'),f=[rnd(3,6),rnd(3,6),rnd(3,6)];g.verts=g.verts.map(v=>{const k=1+noise*Math.sin(v[0]*f[0]*1.7+1)*Math.sin(v[1]*f[1]*1.7+2)*Math.sin(v[2]*f[2]*1.7+3)*1.6;return v.map(x=>x*k)});return place(faceData(g.verts,g.faces,color),Object.assign({type:'sphere',s:[r*2,r*2,r*2]},o))};
const box=(c,s,p,o={})=>P(o.hard?'cube':'rcube',c,Object.assign({s,p},o));
const cyl=(c,d,h,p,o={})=>P('cyl',c,Object.assign({s:[d,h,d],p},o));
const ball=(c,d,p,o={})=>P('sphere',c,Object.assign({s:[d,d,d],p},o));

/* ---------- recetas: (v = opción 0,1,2 ; m = color o material pedido) ---------- */
const TINT=['brillante','metalico','plastico','suave','gelatina','neon'];
const M=(m,def,tx)=>({c:m.color||def,t:m.tex!==undefined?m.tex:m.color&&!TINT.includes(tx)?'suave':tx});
const WOOD='#8a5a2b',DARK='#5a3a1c',STEEL='#c9d2e0',GOLD='#ffc93c',STONE='#8b90a0',LEAF='#3fae52';
const RECIPES={
 espada:['⚔','Espada',['de caballero','mágica','pirata'],(v,m)=>{const b=M(m,[STEEL,'#57e6ff','#d9d9de'][v],['metalico','neon','metal'][v]),L=rnd(1.25,1.55),
   blade=v===2?[[-.1,0],[.1,0],[.14,L*.55],[.3,L],[.04,L*.86],[-.1,L*.5]]:v===1?[[-.09,0],[.09,0],[.16,L*.3],[.08,L*.45],[.17,L*.75],[0,L*1.08],[-.17,L*.75],[-.08,L*.45],[-.16,L*.3]]:[[-.11,0],[.11,0],[.11,L*.85],[0,L],[-.11,L*.85]];
   const g=[GOLD,'#8e5cf7','#8a5a2b'][v];return[slab(blade,.07,.05,b.c,{p:[0,.5,0],t:b.t}),
    box(g,[v===2?.36:.6,.1,.16],[0,.47,0],{t:v===1?'brillante':'oro'}),cyl(v===2?DARK:'#4a2f1a',.11,.36,[0,.24,0],{t:'cuero'}),ball(g,.16,[0,.02,0],{t:'oro'}),
    ball(['#e5423f','#57e6ff','#3fae52'][v],.09,[0,.47,.08],{t:v===1?'neon':'brillante'})]}],
 hacha:['🪓','Hacha',['de leñador','de guerra','mágica'],(v,m)=>{const h=M(m,[STEEL,'#9aa3b5','#b06bff'][v],['metal','metalico','neon'][v]),head=[[0,-.14],[.28,-.3],[.42,0],[.28,.3],[0,.14]];
   const L=[cyl(WOOD,.11,1.3,[0,.65,0],{t:'madera'}),slab(head,.1,.06,h.c,{p:[.03,1.12,0],t:h.t}),box('#4a4f5e',[.16,.3,.16],[0,1.12,0],{t:'metal'}),ball(DARK,.15,[0,.02,0])];
   if(v)L.push(slab(head.map(p=>[-p[0],p[1]]),.1,.06,h.c,{p:[-.03,1.12,0],t:h.t}));return L}],
 martillo:['🔨','Martillo',['de taller','de guerra','de juguete'],(v,m)=>{const h=M(m,['#9aa3b5','#c9d2e0','#e5423f'][v],['metal','metalico','plastico'][v]),w=[.6,.8,.7][v],t=[.26,.38,.34][v];
   return[cyl(v===2?'#ffd23f':WOOD,.11,1.1,[0,.55,0],{t:v===2?'plastico':'madera'}),box(h.c,[w,t,t],[0,1.15,0],{t:h.t}),box(GOLD,[.09,t+.04,t+.04],[-w/2+.12,1.15,0],{t:'oro'}),box(GOLD,[.09,t+.04,t+.04],[w/2-.12,1.15,0],{t:'oro'}),ball(DARK,.16,[0,.02,0])]}],
 pico:['⛏','Pico',['de minero','de diamante','de oro'],(v,m)=>{const h=M(m,['#9aa3b5','#4fe3ff','#ffc93c'][v],['metal','brillante','oro'][v]);
   return[cyl(WOOD,.11,1.2,[0,.6,0],{t:'madera'}),slab([[-.65,-.2],[-.35,.04],[0,.12],[.35,.04],[.65,-.2],[.38,-.1],[0,-.06],[-.38,-.1]],.11,.03,h.c,{p:[0,1.14,0],t:h.t}),box('#4a4f5e',[.17,.2,.17],[0,1.15,0],{t:'metal'})]}],
 escudo:['🛡','Escudo',['de caballero','redondo','de héroe'],(v,m)=>{const b=M(m,['#3b82f6','#8a5a2b','#e5423f'][v],['brillante','madera','plastico'][v]),sh=v===1?ring(20,.55):[[-.5,.55],[0,.45],[.5,.55],[.45,-.1],[0,-.65],[-.45,-.1]];
   const L=[slab(sh.map(p=>[p[0]*1.12,p[1]*1.12]),.09,.05,v===1?'#9aa3b5':GOLD,{p:[0,.75,-.03],t:v===1?'metal':'oro'}),slab(sh,.13,.07,b.c,{p:[0,.75,.02],t:b.t})];
   L.push(v===1?ball(STEEL,.28,[0,.75,.08],{t:'metalico'}):slab(v===2?ring(10,.24,.1):[[-.07,.3],[.07,.3],[.07,.08],[.22,.08],[.22,-.06],[.07,-.06],[.07,-.3],[-.07,-.3],[-.07,-.06],[-.22,-.06],[-.22,.08],[-.07,.08]],.08,.02,GOLD,{p:[0,.77,.1],t:'oro'}));return L}],
 pistola:['🔫','Pistola de juguete',['espacial','clásica','de agua'],(v,m)=>{const b=M(m,['#8e5cf7','#4a4f5e','#4fc3ff'][v],['brillante','metal','gelatina'][v]),a=['#57ff9a','#ff8c2b','#ffd23f'][v];
   const L=[box(b.c,[.8,.24,.18],[.05,.62,0],{t:b.t}),slab([[-.12,.18],[.12,.18],[.04,-.28],[-.2,-.28]],.15,.03,v===1?WOOD:b.c,{p:[-.2,.36,0],t:v===1?'madera':b.t}),cyl('#3a3f4d',.12,.32,[.6,.64,0],{r:[0,0,90],t:'metal'}),box('#26252b',[.04,.16,.05],[0,.44,0],{hard:1})];
   if(v===0){for(const x of[.5,.62,.74])L.push(P('torus',a,{s:[.24,.24,.24],r:[0,0,90],p:[x,.64,0],t:'neon'}));L.push(ball(a,.14,[.82,.64,0],{t:'neon'}))}else if(v===2)L.push(ball(a,.34,[-.1,.86,0],{t:'gelatina'}));else L.push(box(a,[.1,.07,.05],[.38,.78,0],{t:'plastico'}));return L}],
 cofre:['🧰','Cofre',['pirata','real','mágico'],(v,m)=>{const b=M(m,[WOOD,'#a32035','#4b3a8f'][v],['madera','suave','brillante'][v]),g=['#9aa3b5',GOLD,'#57e6ff'][v],gt=['metal','oro','neon'][v];
   const lid=[[-.36,0],[.36,0],[.33,.16],[.2,.27],[0,.31],[-.2,.27],[-.33,.16]];
   const L=[box(b.c,[1.1,.55,.72],[0,.3,0],{t:b.t}),slab(lid,1.1,.02,b.c,{r:[0,90,0],p:[0,.58,0],t:b.t,hinge:[0,.58,-.36]})];
   for(const x of[-.42,.42]){L.push(box(g,[.09,.58,.76],[x,.3,0],{t:gt}));L.push(slab(lid.map(p=>[p[0]*1.06,p[1]*1.06]),.09,.01,g,{r:[0,90,0],p:[x,.57,0],t:gt,hinge:[0,.58,-.36]}))}
   L.push(box(g,[.18,.22,.06],[0,.5,.38],{t:gt}),ball('#26252b',.06,[0,.49,.42]));return L}],
 puerta:['🚪','Puerta',['de madera','de castillo','futurista'],(v,m)=>{const b=M(m,[WOOD,DARK,'#4a5270'][v],['madera','madera','metalico'][v]),h=[-.45,1,0],L=[];
   const fr=['#6b4423','#8b90a0','#2b2f42'][v],ft=['madera','piedra','metal'][v];
   L.push(box(fr,[.18,2.1,.24],[-.56,1.05,0],{t:ft,keep:1}),box(fr,[.18,2.1,.24],[.56,1.05,0],{t:ft,keep:1}),box(fr,[1.3,.18,.26],[0,2.18,0],{t:ft,keep:1}));
   for(let i=0;i<4;i++)L.push(box(b.c,[.23,2,.1],[-.345+i*.23,1.02,0],{t:b.t,hinge:h}));
   for(const y of[.45,1.6])L.push(box(v===2?'#57e6ff':'#3a3f4d',[.86,.1,.14],[0,y,0],{t:v===2?'neon':'metal',hinge:h}));
   L.push(ball(v===2?'#57e6ff':GOLD,.12,[.3,1,.11],{t:v===2?'neon':'oro',hinge:h}));return L}],
 mesa:['🪑','Mesa',['de comedor','redonda','moderna'],(v,m)=>{const b=M(m,[WOOD,'#a8703a','#d9f2ff'][v],['madera','madera','vidrio'][v]),L=[];
   if(v===1){L.push(cyl(b.c,1.3,.1,[0,.8,0],{t:b.t}),lathe([[0,0],[.36,0],[.34,.07],[.1,.14],[.08,.65],[.2,.75],[0,.75]],DARK,{t:'madera'}))}
   else{L.push(box(b.c,[1.5,.1,.85],[0,.8,0],{t:b.t}));for(const x of[-.65,.65])for(const z of[-.33,.33])L.push(v?cyl('#c9d2e0',.08,.76,[x,.38,z],{t:'metalico'}):box(b.c,[.12,.76,.12],[x,.38,z],{t:b.t}));if(!v)L.push(box(DARK,[1.3,.1,.65],[0,.7,0],{t:'madera'}))}
   return L}],
 silla:['💺','Silla',['de madera','trono','de oficina'],(v,m)=>{const b=M(m,[WOOD,'#a32035','#3a3f4d'][v],['madera','suave','suave'][v]),L=[box(b.c,[.62,.12,.6],[0,.55,0],{t:b.t}),box(b.c,[.62,[.7,1.1,.6][v],.1],[0,[.98,1.15,1.05][v],-.26],{t:b.t})];
   if(v===2){L.push(cyl('#9aa3b5',.1,.4,[0,.3,0],{t:'metal'}));for(let i=0;i<5;i++){const a=i/5*360;L.push(box('#26252b',[.38,.07,.09],[Math.cos(a*PI/180)*.17,.11,-Math.sin(a*PI/180)*.17],{r:[0,a,0]}),ball('#111114',.12,[Math.cos(a*PI/180)*.35,.06,-Math.sin(a*PI/180)*.35]))}}
   else{for(const x of[-.25,.25])for(const z of[-.24,.24])L.push(box(v?GOLD:DARK,[.09,.5,.09],[x,.25,z],{t:v?'oro':'madera'}));if(v===1){for(const x of[-.34,.34])L.push(box(GOLD,[.1,.12,.56],[x,.8,0],{t:'oro'}),box(GOLD,[.09,.22,.09],[x,.68,.22],{t:'oro'}),ball(GOLD,.14,[x,1.72,-.26],{t:'oro'}));L.push(ball('#57e6ff',.14,[0,1.55,-.2],{t:'brillante'}))}else for(const x of[-.27,.27])L.push(cyl(b.c,.08,.2,[x,1.38,-.26],{t:b.t}))}return L}],
 cama:['🛏','Cama',['sencilla','real','de juguete'],(v,m)=>{const c=M(m,['#3b82f6','#a32035','#ff7eb6'][v],'suave'),w=v===1?GOLD:v===2?'#ffd23f':WOOD,wt=v===1?'oro':v===2?'plastico':'madera';
   const L=[box(w,[1.1,.22,1.9],[0,.3,0],{t:wt}),box('#f2f2f5',[1,.18,1.8],[0,.5,0],{t:'suave'}),box(c.c,[1.04,.1,1.2],[0,.6,.3],{t:c.t}),box('#ffffff',[.66,.16,.34],[0,.66,-.66],{t:'suave'}),box(w,[1.18,.9,.14],[0,.65,-.98],{t:wt}),box(w,[1.18,.5,.12],[0,.45,.98],{t:wt})];
   for(const x of[-.5,.5])for(const z of[-.9,.9])L.push(cyl(w,.14,.24,[x,.12,z],{t:wt}));return L}],
 lampara:['💡','Farola',['de calle','antigua','de neón'],(v,m)=>{const b=M(m,['#3a3f4d','#2b2b30','#8e5cf7'][v],['metal','metalico','brillante'][v]),l=['#ffe9a0','#ffb347','#57e6ff'][v];
   const L=[lathe([[0,0],[.28,0],[.24,.12],[.08,.2],[.07,1.9],[.11,1.98],[0,1.98]],b.c,{t:b.t})];
   if(v===2)L.push(P('torus',l,{s:[.6,.6,.6],r:[90,0,0],p:[0,2.25,0],t:'neon'}),ball(l,.2,[0,2.25,0],{t:'neon'}));
   else L.push(box(l,[.3,.34,.3],[0,2.18,0],{t:'neon'}),P('pyr',b.c,{s:[.52,.22,.52],p:[0,2.46,0],t:b.t}),ball(b.c,.09,[0,2.6,0],{t:b.t}));return L}],
 arbol:['🌳','Árbol',['frondoso','de otoño','de cerezo'],(v,m)=>{const c=M(m,[LEAF,'#e8772e','#ff9ec7'][v],undefined),h=rnd(.9,1.2);
   const L=[lathe([[0,0],[.32,0],[.2,.12],[.14,h*.5],[.12,h],[0,h]],'#6b4423',{t:'madera'},10),cyl('#6b4423',.09,.55,[.22,h*.85,0],{r:[0,0,-48],t:'madera'})];
   for(const[x,y,z,r]of[[0,h+.45,0,.55],[-.45,h+.2,.1,.36],[.46,h+.25,-.05,.38],[.05,h+.3,.4,.34],[0,h+.85,-.05,.36]])L.push(blob(r*rnd(.9,1.15),c.c,{p:[x,y,z],t:c.t},.1));return L}],
 pino:['🌲','Pino',['verde','nevado','de navidad'],(v,m)=>{const c=M(m,['#2f8f46','#3d7a6a','#1f7a35'][v],undefined),L=[cyl('#6b4423',.24,.5,[0,.25,0],{t:'madera'})];
   for(let i=0;i<4;i++){const d=1.3-i*.25,y=.65+i*.36;L.push(lathe([[0,0],[d/2,0],[d*.12,.36],[0,.55]],c.c,{p:[0,y-.2,0],t:c.t},14));if(v===1)L.push(lathe([[0,0],[d*.17,0],[0,.2]],'#ffffff',{p:[0,y+.1,0]},14))}
   if(v===2){L.push(slab(ring(10,.2,.09),.08,.02,GOLD,{p:[0,2.2,0],t:'neon'}));for(let i=0;i<9;i++){const a=i*2.4,y=.6+i*.14,r=.55-i*.042;L.push(ball(pick(['#e5423f','#ffd23f','#3b82f6','#ff7eb6']),.11,[Math.cos(a)*r,y,Math.sin(a)*r],{t:'brillante'}))}}return L}],
 roca:['🪨','Rocas',['grises','con musgo','de lava'],(v,m)=>{const c=M(m,['#8b90a0','#7d7f86','#4a3b3b'][v],['rocoso','piedra','rocoso'][v]),L=[];
   for(const[x,z,r]of[[0,0,.55],[.62,.18,.3],[-.55,.3,.24]])L.push(blob(r*rnd(.85,1.15),c.c,{s:[r*2.3,r*1.6,r*2],p:[x,r*.65,z],t:c.t,r:[0,rnd(0,360),0]},.14));
   if(v===1)L.push(blob(.3,LEAF,{s:[.7,.2,.6],p:[0,.86,0],t:'pasto'},.2));if(v===2)for(let i=0;i<4;i++)L.push(ball('#ff6a00',.13,[rnd(-.4,.4),rnd(.5,.82),rnd(.25,.4)],{t:'lava'}));return L}],
 cristal:['💎','Cristales',['azules','morados','verdes'],(v,m)=>{const c=M(m,['#57d6ff','#b06bff','#4dff9a'][v],pick(['gelatina','brillante'])),L=[blob(.4,'#5c5f6b',{s:[1.3,.35,1],p:[0,.12,0],t:'rocoso'},.15)];
   for(const[x,z,h,a,b]of[[0,0,1.3,0,0],[.3,.05,.8,-22,8],[-.3,.1,.7,24,-6],[.08,-.28,.6,6,-25],[-.1,.3,.45,10,28]]){const d=h*.3;L.push(lathe([[0,0],[d/2,0],[d/2,h*.75],[0,h]],c.c,{p:[x,.1,z],r:[b,0,a],t:c.t},6))}return L}],
 hongo:['🍄','Hongo',['rojo','mágico','marrón'],(v,m)=>{const c=M(m,['#e5423f','#8e5cf7','#a8703a'][v],['plastico','neon','suave'][v]),L=[lathe([[0,0],[.24,0],[.27,.12],[.17,.3],[.15,.62],[0,.62]],'#f4ead5',{t:'suave'}),lathe([[0,.55],[.62,.55],[.6,.68],[.45,.92],[.2,1.06],[0,1.1]],c.c,{t:c.t},28)];
   for(const[x,y,z]of[[0,1.08,0],[.3,.95,.2],[-.28,.93,.24],[.05,.82,.5],[-.45,.8,-.1],[.4,.85,-.25]])L.push(ball(v===1?'#57ffe0':'#ffffff',.13,[x,y,z],{t:v===1?'neon':undefined,s:[.15,.08,.15]}));return L}],
 casa:['🏠','Casa',['de campo','de ladrillo','moderna'],(v,m)=>{const w=M(m,['#e8d3a8','#b5523b','#eef2f7'][v],['madera','ladrillo','suave'][v]),roof=['#c0392b','#4a4f5e','#2b2f42'][v],L=[box('#8b90a0',[2.1,.14,1.7],[0,.07,0],{t:'piedra',hard:1}),box(w.c,[1.9,1.2,1.5],[0,.74,0],{t:w.t,hard:1})];
   if(v<2){L.push(slab([[-1.15,0],[1.15,0],[0,.85]],1.75,.02,roof,{p:[0,1.34,0],t:v?'piedra':'ladrillo'}),box('#8a4a3a',[.24,.6,.24],[.6,1.95,-.3],{t:'ladrillo',hard:1}))}else L.push(box(roof,[2.15,.16,1.75],[0,1.42,0],{t:'metal',hard:1}),box(w.c,[1,.7,.9],[.35,1.85,-.2],{t:w.t,hard:1}),box(roof,[1.15,.12,1.05],[.35,2.26,-.2],{t:'metal',hard:1}));
   L.push(box('#6b4423',[.4,.75,.08],[0,.52,.76],{t:'madera',hard:1}),ball(GOLD,.07,[.12,.52,.82],{t:'oro'}));
   for(const x of[-.58,.58])L.push(box('#f2f2f5',[.46,.42,.06],[x,.85,.76],{hard:1}),box('#9fdcff',[.38,.34,.08],[x,.85,.77],{t:'vidrio',hard:1}),box('#f2f2f5',[.04,.36,.1],[x,.85,.77],{hard:1}),box('#f2f2f5',[.4,.04,.1],[x,.85,.77],{hard:1}));return L}],
 torre:['🏰','Torre',['de castillo','de mago','de vigilancia'],(v,m)=>{const w=M(m,['#9aa0ad','#6a5a9f',WOOD][v],['piedra','suave','madera'][v]),L=[];
   if(v===2){for(const x of[-.55,.55])for(const z of[-.55,.55])L.push(box(w.c,[.16,2,.16],[x,1,z],{t:w.t}));L.push(box(w.c,[1.5,.14,1.5],[0,2,0],{t:w.t}));for(const z of[-.72,.72])L.push(box(w.c,[1.5,.3,.08],[0,2.3,z],{t:w.t}),box(w.c,[.08,.3,1.5],[z,2.3,0],{t:w.t}));for(const x of[-.65,.65])for(const z of[-.65,.65])L.push(box(w.c,[.09,1,.09],[x,2.5,z],{t:w.t}));L.push(P('pyr','#c0392b',{s:[1.8,.7,1.8],p:[0,3.35,0],t:'ladrillo'}));return L}
   L.push(lathe([[0,0],[.75,0],[.66,.25],[.6,2.2],[.75,2.35],[.75,2.55],[0,2.55]],w.c,{t:w.t},20));
   if(v){L.push(lathe([[0,0],[.85,0],[.3,.7],[0,1.5]],'#3b2f7a',{p:[0,2.55,0],t:'suave'},20),ball('#57e6ff',.2,[0,4.1,0],{t:'neon'}))}else{for(let i=0;i<8;i++){const a=i/8*360;L.push(box(w.c,[.26,.3,.2],[Math.cos(a*PI/180)*.65,2.7,-Math.sin(a*PI/180)*.65],{r:[0,a+90,0],t:w.t,hard:1}))}L.push(cyl('#6b4423',.07,1,[0,3,0],{t:'madera'}),slab([[0,0],[.6,-.15],[0,-.35]],.04,.01,'#e5423f',{p:[.03,3.5,0],t:'suave'}))}
   L.push(box('#4a2f1a',[.34,.62,.14],[0,.34,.66],{t:'madera'}));for(const y of[1.2,1.8])L.push(box('#26252b',[.16,.3,.1],[0,y,.6]));return L}],
 cerca:['🚧','Cerca',['de madera','blanca','de hierro'],(v,m)=>{const c=M(m,[WOOD,'#f2f2f5','#3a3f4d'][v],['madera','plastico','metal'][v]),L=[];
   for(let i=0;i<7;i++){const x=-.96+i*.32,h=v===0?rnd(.78,.95):.9;if(v===2)L.push(cyl(c.c,.07,h,[x,h/2,0],{t:c.t}),P('cone',c.c,{s:[.14,.2,.14],p:[x,h+.09,0],t:c.t}));else L.push(slab([[-.1,0],[.1,0],[.1,h-.12],[0,h],[-.1,h-.12]],.07,.02,c.c,{p:[x,0,0],t:c.t}))}
   for(const y of[.25,.62])L.push(box(c.c,[2.2,.09,.06],[0,y,-.07],{t:c.t}));return L}],
 pozo:['🪣','Pozo',['de piedra','de ladrillo','mágico'],(v,m)=>{const c=M(m,['#9aa0ad','#b5523b','#6a5a9f'][v],['piedra','ladrillo','rocoso'][v]),L=[lathe([[.5,0],[.68,0],[.68,.6],[.5,.6],[.5,0]],c.c,{t:c.t},22),cyl(v===2?'#57ffe0':'#3b82f6',1.02,.06,[0,.35,0],{t:v===2?'neon':'agua'})];
   for(const x of[-.6,.6])L.push(box(WOOD,[.12,1.2,.12],[x,1.1,0],{t:'madera'}));L.push(cyl(WOOD,.09,1.2,[0,1.45,0],{r:[0,0,90],t:'madera'}),slab([[-.85,0],[.85,0],[0,.5]],.9,.02,'#c0392b',{p:[0,1.68,0],t:'ladrillo'}),cyl('#d8c59a',.025,.5,[0,1.18,0],{t:'suave'}),lathe([[0,0],[.13,0],[.16,.22],[0,.22]],DARK,{p:[0,.74,0],t:'madera'},12));return L}],
 fogata:['🔥','Fogata',['normal','azul','mágica'],(v,m)=>{const f=[['#ff6a00','#ffd23f'],['#2b8cff','#8ff0ff'],['#8e5cf7','#57ffb0']][v],L=[];
   for(let i=0;i<8;i++){const a=i/8*PI*2;L.push(blob(.14,STONE,{p:[Math.cos(a)*.58,.1,Math.sin(a)*.58],t:'piedra'},.2))}
   for(let i=0;i<3;i++)L.push(cyl(WOOD,.16,.9,[0,.16+i*.02,0],{r:[0,i*60,90],t:'madera'}));
   for(const[x,z,h,d,k]of[[0,0,.9,.44,0],[.15,.1,.55,.26,1],[-.16,.05,.6,.24,1],[0,-.16,.5,.24,0],[0,.14,.4,.2,1]])L.push(lathe([[0,0],[d*.35,.02],[d/2,h*.25],[d*.22,h*.65],[0,h]],f[k],{p:[x,.2,z],t:'neon'},10));return L}],
 barril:['🛢','Barril',['de madera','de metal','tóxico'],(v,m)=>{const c=M(m,[WOOD,'#c0392b','#3a3f4d'][v],['madera','metal','metal'][v]),L=[lathe([[0,0],[.42,0],[.52,.3],[.55,.6],[.52,.9],[.42,1.2],[.36,1.2],[.36,1.13],[0,1.13]],c.c,{t:c.t})];
   for(const[y,r]of[[.18,.49],[.42,.545],[.78,.545],[1.02,.49]])L.push(lathe([[r-.02,0],[r+.025,0],[r+.025,.08],[r-.02,.08],[r-.02,0]],v===2?'#57ff5a':'#4a4f5e',{p:[0,y-.04,0],t:v===2?'neon':'metalico'}));
   if(v===2)L.push(cyl('#57ff5a',.7,.05,[0,1.16,0],{t:'neon'}));return L}],
 caja:['📦','Caja',['de madera','de metal','de regalo'],(v,m)=>{const c=M(m,['#b07a3e','#8b90a0','#e5423f'][v],['madera','metal','plastico'][v]),e=['#6b4423','#3a3f4d','#ffd23f'][v],et=['madera','metalico','brillante'][v],L=[box(c.c,[.9,.9,.9],[0,.47,0],{t:c.t})];
   if(v===2){L.push(box(e,[.18,.93,.93],[0,.47,0],{t:et}),box(e,[.93,.93,.18],[0,.47,0],{t:et}));for(const a of[-35,35])L.push(P('torus',e,{s:[.36,.36,.36],r:[90,0,a],p:[a>0?-.14:.14,1.04,0],t:et}));L.push(ball(e,.16,[0,.98,0],{t:et}))}
   else{for(const x of[-.43,.43])for(const z of[-.43,.43])L.push(box(e,[.13,.96,.13],[x,.47,z],{t:et}));for(const y of[.04,.9])for(const z of[-.43,.43])L.push(box(e,[.9,.13,.13],[0,y,z],{t:et}),box(e,[.13,.13,.9],[z,y,0],{t:et}));for(const z of[-.46,.46])L.push(box(e,[1.05,.1,.04],[0,.47,z],{r:[0,0,45],t:et}))}return L}],
 carro:['🚗','Carro',['deportivo','camioneta','de juguete'],(v,m)=>{const c=M(m,['#e5423f','#3b82f6','#ffd23f'][v],['brillante','metalico','plastico'][v]),L=[];
   const body=v===1?[[-1.1,0],[1.1,0],[1.1,.34],[.75,.4],[.45,.78],[-.1,.78],[-.15,.4],[-1.1,.4]]:v===2?[[-.9,0],[.9,0],[.95,.35],[.5,.45],[.3,.85],[-.5,.85],[-.7,.45],[-.95,.35]]:[[-1.1,0],[1.15,0],[1.15,.2],[.55,.36],[.15,.66],[-.45,.66],[-.85,.4],[-1.1,.38]];
   L.push(slab(body,.95,.04,c.c,{p:[0,.3,0],t:c.t}));const wx=v===1?[.02,.42]:v===2?[-.42,.22]:[-.4,.1];L.push(box('#9fdcff',[wx[1]-wx[0],v===2?.24:.2,.97],[(wx[0]+wx[1])/2,v===1?.92:v===2?.93:.8,0],{t:'vidrio'}));
   for(const x of[-.68,.7])for(const z of[-.5,.5])L.push(cyl('#1d1d22',.52,.22,[x,.27,z],{r:[90,0,0],t:'suave'}),cyl(STEEL,.24,.25,[x,.27,z],{r:[90,0,0],t:'metalico'}));
   for(const z of[-.28,.28])L.push(ball('#fff2a8',.14,[v===2?.93:1.13,.47,z],{t:'neon'}),ball('#ff3b3b',.1,[v===2?-.93:-1.11,.55,z],{t:'neon'}));return L}],
 cohete:['🚀','Cohete',['clásico','futurista','de juguete'],(v,m)=>{const c=M(m,['#f2f2f5','#8b90a0','#3b82f6'][v],['plastico','metalico','brillante'][v]),a=['#e5423f','#8e5cf7','#ffd23f'][v];
   const L=[lathe([[0,.3],[.26,.3],[.4,.6],[.42,1.1],[.36,1.6],[0,1.6]],c.c,{t:c.t}),lathe([[0,1.6],[.36,1.6],[.2,1.95],[0,2.2]],a,{t:'plastico'}),P('torus',a,{s:[.34,.34,.34],r:[90,0,0],p:[0,1.15,.4],t:'oro'}),ball('#9fdcff',.2,[0,1.15,.39],{t:'vidrio'})];
   for(let i=0;i<3;i++){const t=i*120+90;L.push(slab([[0,0],[.45,-.28],[.45,.08],[0,.55]],.09,.02,a,{r:[0,t,0],p:[Math.cos(t*PI/180)*.3,.35,-Math.sin(t*PI/180)*.3],t:'plastico'}))}
   L.push(lathe([[0,0],[.16,.14],[.2,.3],[0,.3]],'#ff8c2b',{t:'neon'}));return L}],
 moneda:['🪙','Moneda',['de estrella','de corazón','de rayo'],(v,m)=>{const c=M(m,[GOLD,'#ff7eb6','#57e6ff'][v],v?'brillante':'oro'),em=[ring(10,.3,.13),[[0,-.28],[.28,.04],[.26,.2],[.13,.27],[0,.14],[-.13,.27],[-.26,.2],[-.28,.04]],[[.02,.32],[-.2,-.04],[-.02,-.04],[-.08,-.32],[.2,.08],[.02,.08]]][v];
   const L=[cyl(c.c,1,.14,[0,.55,0],{r:[90,0,0],t:c.t}),P('torus',c.c,{s:[1.1,.55,1.1],r:[90,0,0],p:[0,.55,0],t:c.t})];for(const z of[.09,-.09])L.push(slab(em,.08,.03,'#fff1b0',{p:[0,.55,z],t:'brillante'}));return L}],
 corona:['👑','Corona',['de rey','de reina','mágica'],(v,m)=>{const c=M(m,[GOLD,'#dfe6f2','#8e5cf7'][v],['oro','metalico','neon'][v]),n=[5,7,6][v],L=[lathe([[.5,0],[.62,0],[.62,.26],[.5,.26],[.5,0]],c.c,{t:c.t},28)];
   for(let i=0;i<n;i++){const a=i/n*360+90,h=v===1&&i%2?.28:.45,x=Math.cos(a*PI/180)*.56,z=-Math.sin(a*PI/180)*.56;L.push(slab([[-.17,0],[.17,0],[0,h]],.09,.02,c.c,{r:[0,a-90,0],p:[x,.24,z],t:c.t}),ball(c.c,.1,[x,.24+h,z],{t:c.t}),ball(pick(['#e5423f','#3b82f6','#3fae52']),.13,[Math.cos(a*PI/180)*.62,.13,-Math.sin(a*PI/180)*.62],{t:'brillante'}))}return L}],
 pocion:['🧪','Poción',['de vida','de maná','de veneno'],(v,m)=>{const c=M(m,['#ff3b5c','#3b82f6','#57e05a'][v],'gelatina'),round=[[0,0],[.3,.01],[.46,.18],[.48,.42],[.36,.66],[.16,.76],[.14,1.02],[.19,1.04],[.19,1.1],[0,1.1]],flask=[[0,0],[.46,0],[.46,.08],[.16,.75],[.14,1.02],[.19,1.04],[.19,1.1],[0,1.1]];
   return[lathe(v===2?flask:round,c.c,{t:c.t},28),cyl('#a8703a',.24,.18,[0,1.18,0],{t:'madera'}),P('torus',GOLD,{s:[.38,.38,.38],p:[0,.94,0],t:'oro'}),ball('#ffffff',.08,[-.2,.5,.4],{t:'neon'})]}],
 llave:['🗝','Llave',['dorada','de hierro','de cristal'],(v,m)=>{const c=M(m,[GOLD,'#6b7080','#57e6ff'][v],['oro','metal','gelatina'][v]);
   return[P('torus',c.c,{s:[.66,.66,.66],r:[90,0,0],p:[0,1.25,0],t:c.t}),cyl(c.c,.12,.95,[0,.6,0],{t:c.t}),box(c.c,[.3,.11,.1],[.17,.16,0],{t:c.t}),box(c.c,[.22,.11,.1],[.13,.36,0],{t:c.t}),ball(c.c,.17,[0,.94,0],{t:c.t}),ball('#e5423f',.16,[0,1.25,0],{t:'brillante'})]}],
 bomba:['💣','Bomba',['clásica','dinamita','de plasma'],(v,m)=>{if(v===1){const L=[];for(const[x,z]of[[-.22,0],[.22,0],[0,.2]])L.push(cyl('#d9352f',.34,1,[x,.5,z],{t:'plastico'}),cyl('#d8c59a',.04,.25,[x,1.1,z],{t:'suave'}));L.push(box('#26252b',[.86,.16,.62],[0,.5,.08],{t:'suave'}),ball('#ffb020',.14,[0,1.28,.2],{t:'neon'}));return L}
   const c=M(m,v?'#3a2f6b':'#26252b',v?'brillante':'metalico'),L=[ball(c.c,1,[0,.5,0],{t:c.t}),cyl('#6b7080',.3,.18,[0,1.03,0],{t:'metal'}),cyl('#d8c59a',.06,.3,[.07,1.22,0],{r:[0,0,-30],t:'suave'}),slab(ring(12,.18,.08),.06,.02,v?'#57ffe0':'#ffb020',{p:[.17,1.4,0],t:'neon'})];if(v)L.push(P('torus','#57ffe0',{s:[1.5,.3,1.5],r:[20,0,15],p:[0,.5,0],t:'neon'}));return L}],
 antorcha:['🕯','Antorcha',['normal','azul','verde'],(v,m)=>{const f=[['#ff6a00','#ffd23f'],['#2b8cff','#8ff0ff'],['#1fbf52','#c8ff6a']][v];return[lathe([[0,0],[.07,0],[.1,1],[.17,1.08],[.17,1.2],[0,1.2]],M(m,WOOD).c,{t:'madera'},10),cyl('#3a3f4d',.36,.1,[0,1.2,0],{t:'metal'}),lathe([[0,0],[.14,.04],[.2,.2],[.09,.45],[0,.68]],f[0],{p:[0,1.22,0],t:'neon'},10),lathe([[0,0],[.08,.03],[.1,.14],[0,.36]],f[1],{p:[0,1.24,.14],t:'neon'},8)]}],
 muro:['🧱','Muro',['de ladrillo','de piedra','de hielo'],(v,m)=>{const c=M(m,['#b5523b','#9aa0ad','#bfe9ff'][v],['ladrillo','piedra','vidrio'][v]),L=[];
   for(let r=0;r<4;r++)for(let i=0;i<4;i++){const off=r%2?.25:0,x=-.75+i*.52+off-.12;L.push(box(c.c,[.5,.3,.36],[x,.16+r*.31,rnd(-.015,.015)],{t:c.t}))}return L}],
 pelota:['⚽','Pelota',['de playa','de fútbol','de energía'],(v,m)=>{const c=M(m,['#e5423f','#f2f2f5','#57e6ff'][v],['plastico','suave','neon'][v]),g=prim('sphere');const f=faceData(g.verts,g.faces,c.c);
   f.faces.forEach(fc=>{const p=cent(g.verts,fc.v),a=Math.floor((Math.atan2(p[2],p[0])+PI)/(PI/3));if(v===0)fc.c=hex2c(['#e5423f','#ffffff','#ffd23f','#ffffff','#3b82f6','#ffffff'][a%6]);else if(v===1&&Math.sin(p[0]*13)*Math.sin(p[1]*13)*Math.sin(p[2]*13)>.28)fc.c=hex2c('#26252b')});
   const L=[place(f,{type:'sphere',p:[0,.5,0],t:v===0?undefined:c.t})];if(v===2)L.push(P('torus','#ffffff',{s:[1.45,.3,1.45],r:[25,0,20],p:[0,.5,0],t:'neon'}));return L}]};
const ALIAS={espada:'espada espadas sable katana',hacha:'hacha hachas',martillo:'martillo mazo',pico:'pico picos',escudo:'escudo escudos',pistola:'pistola arma blaster',cofre:'cofre cofres tesoro baul',puerta:'puerta puertas porton',mesa:'mesa mesas escritorio',silla:'silla sillas trono',cama:'cama camas',lampara:'lampara farola farol poste luz',arbol:'arbol arboles planta',pino:'pino pinos navidad',roca:'roca rocas piedras mineral',cristal:'cristal cristales gema gemas diamante',hongo:'hongo hongos seta champinon',casa:'casa casas cabana',torre:'torre torres castillo',cerca:'cerca cercas valla reja',pozo:'pozo pozos',fogata:'fogata hoguera fuego campamento',barril:'barril barriles tonel',caja:'caja cajas regalo',carro:'carro carros auto coche camioneta',cohete:'cohete nave cohetes',moneda:'moneda monedas',corona:'corona coronas',pocion:'pocion pociones frasco',llave:'llave llaves',bomba:'bomba bombas dinamita',antorcha:'antorcha antorchas',muro:'muro pared paredes muros',pelota:'pelota balon bola'};
const NUM={un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6};

/* ---------- entender el pedido ---------- */
function parse(text){const t=norm(text),words=t.split(/[^a-z0-9]+/).filter(Boolean),items=[];let n=1,cur=null,carry={};
  for(const w of words){const num=NUM[w]||(/^\d+$/.test(w)?Math.min(8,+w):0);if(num){n=num;continue}
    const key=Object.keys(ALIAS).find(k=>ALIAS[k].split(' ').includes(w)&&!(cur&&w==='navidad'));
    if(key){cur=Object.assign({key,n,scale:1,broken:false},carry);items.push(cur);n=1;carry={};continue}
    const tgt=cur&&w!=='y'?cur:carry,color=COL[w]||COL[w.replace(/a$/,'o')]||COL[w.replace(/s$/,'')];
    if(w==='y'||w==='con'){if(w==='y')cur=null;continue}
    if(color)tgt.color=color;const mat=MATW[w];if(mat)tgt.tex=mat;
    if(/^(grande|gigante|enorme)s?$/.test(w))tgt.scale=w.startsWith('g')&&w!=='grande'?2.2:1.6;if(/^(pequen|chiqui|chic|mini)/.test(w))tgt.scale=.55;
    if(/^(rot[oa]|agrietad|viej|dañad|danad|destruid|abandonad)/.test(w))tgt.broken=true;if(/^(magic|legendari)/.test(w))tgt.style=1}
  return items}

/* arma las piezas de un pedido para la opción v */
function assemble(it,v,seed){let s=seed*7919+v*131+1;R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<4;i++)R();
  const r=RECIPES[it.key],m={color:it.color,tex:it.tex};let parts=r[3](v,m);
  if(it.broken){const big=parts.map((p,i)=>[boxOf([p]).s.reduce((a,b)=>a*b,1),i]).sort((a,b)=>b[0]-a[0]).slice(0,3);
    for(const[,i]of big){const p=parts[i],b=boxOf([p]),n=[0,0,1],c=[b.c[0]-p.pos[0],b.c[1]-p.pos[1],b.mx[2]-p.pos[2]],w=Math.max(b.s[0],b.s[1]);
      const res=GRCrack.crack(p.verts,p.faces,{c,n,a:[1,0,0],b:[0,1,0]},{mode:'mark',closed:false,smooth:false,twigs:true,pts:[[-.04,.55],[.035,.22],[-.035,0],[.03,-.22],[-.02,-.55]].map(q=>[q[0]*w-(b.s[0]>1.2&&p.type!=='cyl'?.44:.14)*b.s[0]+(R()-.5)*.03*w,q[1]*w]),depth:.3,width:Math.min(.07,w*.06),inner:c=>c.map(x=>x*.4)});
      if(res.rest){p.verts=res.rest.verts;p.faces=res.rest.faces}}}
  if(it.scale!==1)for(const p of parts){p.pos=p.pos.map(x=>x*it.scale);p.verts=p.verts.map(q=>q.map(x=>x*it.scale));if(p.hinge)p.hinge=p.hinge.map(x=>x*it.scale)}
  return parts}
const title=(it,v)=>RECIPES[it.key][1]+' '+RECIPES[it.key][2][v];

/* ---------- miniaturas ---------- */
let tr=null;
function thumb(sets){const W=240,H=180;if(!tr){tr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(W,H);tr.outputColorSpace=rend.outputColorSpace;tr.toneMapping=rend.toneMapping}
  const scene=new THREE.Scene();sc.children.filter(c=>c.isLight).forEach(l=>scene.add(l.clone()));scene.environment=sc.environment;
  for(const p of sets){const m=new THREE.Mesh(new THREE.BufferGeometry(),mat);setGeo(m,triData({verts:p.verts,faces:p.faces,round:0,type:p.type}));m.position.set(...p.pos);scene.add(m)}
  const b=boxOf(sets),rad=Math.hypot(...b.s)/2,camT=cam.clone();camT.aspect=W/H;camT.updateProjectionMatrix();const d=rad/Math.sin(camT.fov*PI/360)*.92,c=V3(b.c);
  camT.position.set(c.x+d*.5,c.y+d*.32,c.z+d*.8);camT.lookAt(c);tr.render(scene,camT);const out=document.createElement('canvas');out.width=W;out.height=H;out.getContext('2d').drawImage(tr.domElement,0,0,W,H);
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});return out}
/* pone las piezas en la escena: agrupadas, sobre el piso y al lado de lo que ya hay */
function insert(parts,name,count){const b=boxOf(parts),old=objs.filter(o=>!o.hidden),O=old.length?boxOf(old):null;let x=O?O.mx[0]+.5-b.mn[0]:-b.c[0]-(count-1)*(b.s[0]+.3)/2;
  const all=[];for(let k=0;k<count;k++){const g=uid++;let nm=name,i=2;while(Object.values(groups).includes(nm))nm=name+' '+i++;groups[g]=nm;
    for(const p of parts){const d={type:p.type,verts:p.verts,faces:p.faces,pos:[p.pos[0]+x,p.pos[1]-b.mn[1],p.pos[2]-b.c[2]],g};
      if(p.rig)d.rig=p.rig;
      if(p.hinge)d.pv=[p.hinge[0]+x-d.pos[0],p.hinge[1]-b.mn[1]-d.pos[1],p.hinge[2]-b.c[2]-d.pos[2]];all.push(addObj(d))}x+=b.s[0]+.3}
  if(faceTool())setTool('move');solo=null;marks=new Set(all.filter(o=>o.g===all[all.length-1].g).map(o=>o.id));sel=objs.indexOf(all[all.length-1]);selFace=-1;
  const A=boxOf(all);orb.t.fromArray(A.c);orb.r=Math.max(3,Math.hypot(...A.s)*1.35);refresh();commit();return all}

/* ---------- ventana del chat ---------- */
let box_=null,log,input,seed=1,last=[];
function say(html,me){const d=document.createElement('div');d.className='msg'+(me?' me':'');d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
const esc=t=>t.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
function hello(){log.innerHTML='';say('¡Hola! Dime qué quieres y te doy <b>3 opciones</b>. Puedes añadir color, material, tamaño o «roto».<br><small>Ej: «cofre», «espada de oro», «casa vieja», «3 árboles», «una mesa y dos sillas»</small>');
  say('<div class="chips">'+Object.entries(RECIPES).map(([k,r])=>'<button data-ask="'+k+'">'+r[0]+' '+r[1]+'</button>').join('')+'</div>')}
function options(it){const d=say('<b>'+(it.n>1?it.n+' × ':'')+RECIPES[it.key][1]+'</b> · toca la que te guste<div class="opts"></div><button data-more>🔁 Otras 3</button>'),wrap=d.querySelector('.opts');let mine=seed;
  const fill=()=>{wrap.innerHTML='';for(let v=0;v<3;v++){const parts=assemble(it,v,mine),b=document.createElement('button');b.className='opt';b.dataset.v=v;b.appendChild(thumb(parts));const s=document.createElement('span');s.textContent=title(it,v);b.appendChild(s);
      b.onclick=()=>{insert(parts.map(p=>Object.assign({},p)),title(it,v),it.n);say('Listo, ya está en tu escena como el grupo 📁 <b>'+title(it,v)+'</b>.'+(parts.some(p=>p.hinge)?' Ya le puse el 📍 punto de giro en la bisagra.':''));if(innerWidth<=820)close()};wrap.appendChild(b)}log.scrollTop=log.scrollHeight};
  d.querySelector('[data-more]').onclick=()=>{mine=++seed*31+7;fill()};fill()}
function ask(text){text=text.trim();if(!text)return;say(esc(text),true);const items=parse(text);
  if(!items.length)return say('Todavía no sé hacer eso. Toca uno de la lista o escribe, por ejemplo, «escudo rojo».');
  seed++;items.slice(0,4).forEach(options)}
function close(){box_.classList.remove('show')}
function build(){const st=document.createElement('style');st.textContent=
'#chat3{position:fixed;z-index:55;right:0;top:0;bottom:0;width:340px;background:#24212bfa;border-left:1px solid #3a3546;display:none;flex-direction:column;font:13px Inter,system-ui,sans-serif;color:#ece9f4}#chat3.show{display:flex}'+
'#chat3 header{display:flex;gap:6px;align-items:center;padding:10px;border-bottom:1px solid #3a3546}#chat3 header b{flex:1;font-size:15px}#chat3 .log{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}#chat3 .msg{background:#2f2b38;border-radius:12px;padding:9px;line-height:1.5;flex:none}#chat3 .me{background:#b9a6f2;color:#111;align-self:flex-end}#chat3 small{color:#a49fb4}'+
'#chat3 button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#35303f;border:1px solid #0b0a0e;border-radius:8px;padding:6px 8px;cursor:pointer;margin:0;width:auto;height:auto}#chat3 .chips{display:flex;flex-wrap:wrap;gap:5px}#chat3 .opts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin:8px 0}#chat3 .opt{padding:4px;display:flex;flex-direction:column;gap:3px;font-size:10px;line-height:1.25}#chat3 .opt:hover{outline:2px solid #ffe14d}#chat3 .opt canvas{width:100%;height:auto;background:#1b1922;border-radius:6px}'+
'#chat3 form{display:flex;gap:6px;padding:10px;border-top:1px solid #3a3546;margin:0}#chat3 input{flex:1;min-width:0;background:#1b1922;border:1px solid #3a3546;border-radius:8px;color:#fff;padding:9px;font:13px Inter,system-ui,sans-serif}#chat3 [type=submit]{background:#8fdcc2;color:#111}'+
'@media(max-width:820px){#chat3{width:100%;top:22%;border-left:0;border-top:1px solid #3a3546}}';
  document.head.appendChild(st);box_=document.createElement('div');box_.id='chat3';
  box_.innerHTML='<header><b>💬 Crear con el chat</b><button data-new>↺ Reiniciar</button><button data-x>✕</button></header><div class="log"></div><form><input placeholder="¿Qué quieres crear?" maxlength="80" autocomplete="off"><button type="submit">Enviar</button></form>';
  document.body.appendChild(box_);log=box_.querySelector('.log');input=box_.querySelector('input');
  box_.querySelector('[data-x]').onclick=close;box_.querySelector('[data-new]').onclick=()=>{seed=1;hello()};
  box_.querySelector('form').onsubmit=e=>{e.preventDefault();ask(input.value);input.value=''};
  log.addEventListener('click',e=>{const k=e.target.dataset.ask;if(k){say(RECIPES[k][1],true);seed++;options({key:k,n:1,scale:1})}});
  addEventListener('keydown',e=>{if(!box_.classList.contains('show')||!box_.contains(e.target))return;e.stopImmediatePropagation();if(e.key==='Escape')close()},true);
  hello()}
function open(){if(!box_)build();if(window.GRCrack&&GRCrack.isOn()){GRCrack.off();refresh()}box_.classList.add('show');if(innerWidth>820)input.focus()}
const b=document.createElement('button');b.id='tChat';b.textContent='💬 Crear';b.title='Pide un modelo y elige entre 3 opciones';b.style.cssText='background:#8fdcc2;color:#111';b.onclick=()=>box_&&box_.classList.contains('show')?close():open();document.getElementById('tbar').prepend(b);
window.GRChat={open,parse,assemble,insert,keys:Object.keys(RECIPES),ask:t=>{open();ask(t)}};
})();
