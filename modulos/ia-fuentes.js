/* Game Resources Creator: órdenes de la IA en el creador de fuentes. */
(function(){
'use strict';
const num=(v,a,b)=>{v=+v;if(!Number.isFinite(v))throw new Error('Ese dato debe ser un número');return Math.max(a,Math.min(b,v))};
const hexOk=h=>/^#[0-9a-f]{6}$/i.test(h);
const una=l=>{const c=[...String(l||'')];if(c.length!==1||c[0]===' ')throw new Error('«letra» debe ser un solo carácter');return c[0]};
const lista=v=>{const L=Array.isArray(v)?v:[...String(v||'')];const out=L.filter(c=>String(c).trim());if(!out.length)throw new Error('Faltan las letras');return out.map(una)};
const estado=()=>({herramienta:'Fuentes',letra_abierta:cur,letras_dibujadas:Object.keys(F.glyphs).filter(drawn).join(''),estilo:{grosor:F.grosor,puntas:F.caps==='round'?'redondas':'cuadradas',color1:F.c1,color2:F.c2,degradado:F.grad,inclinacion:F.skew,borde:F.borde.on?{ancho:F.borde.w,color:F.borde.c}:null,sombra:F.sombra.on?{distancia:F.sombra.x,color:F.sombra.c}:null},
  guias:{mayusculas_y:CAP,minusculas_y:XH,base_y:BASE,cola_y:DESC}});
/* el conjunto que hace falta para que la letra salga en la lista */
function mostrar(ch){const need=NUM.includes(ch)?['num','cNum']:LOW.includes(ch)?['low','cLow']:EXT.includes(ch)?['ext','cExt']:null;if(need&&!sets[need[0]]){sets[need[0]]=true;$(need[1]).checked=true}}
function pintar(){ps=null;sel=null;drag=null;syncUI();renderList();draw();drawPreview()}
const cambiar=(f,extra)=>{pushH();f();pintar();return{data:Object.assign(estado(),extra)}};
function trazo(t){const P=(t&&t.puntos||[]).filter(p=>Array.isArray(p)&&p.length>=2&&p.every(Number.isFinite)).slice(0,200);if(!P.length)throw new Error('Cada trazo necesita «puntos»: [[x,y],...]');
  return{n:P.map(p=>({x:Math.max(-200,Math.min(1600,p[0])),y:Math.max(0,Math.min(1100,p[1]))})),c:P.map(()=>null),closed:!!t.cerrado&&P.length>=3,s:t.suave===true?1:Math.max(0,Math.min(1,+t.suave||0))}}
const glifo=ch=>{const g=F.glyphs[ch]||F.glyphs[ch.toUpperCase()];return g&&g.strokes.length?g:null};
function imagen(texto,tam){const size=num(tam||160,40,300),k=size/600,adv=ch=>ch===' '?350:((glifo(ch)||{w:500}).w+((glifo(ch)||{}).l||0)),T=[...texto].slice(0,60),W=Math.min(2400,Math.max(200,Math.ceil(T.reduce((s,ch,i)=>s+adv(ch)+((F.kern||{})[ch+T[i+1]]||0),0)*k+60))),H=Math.ceil(1000*k+30);
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#131117';x.fillRect(0,0,W,H);let xx=30;const faltan=new Set();
  T.forEach((ch,i)=>{const g=glifo(ch);if(g){x.save();x.translate(xx,15);x.scale(k,k);strokeGlyph(x,g);x.restore()}else if(ch!==' ')faltan.add(ch);xx+=(adv(ch)+((F.kern||{})[ch+T[i+1]]||0))*k});
  return{url:c.toDataURL('image/png'),faltan:[...faltan].join('')}}
const run={
 estado:async()=>({data:estado()}),
 fuente_letra:async a=>{const L=(Array.isArray(a.letras)?a.letras:[]).slice(0,80);if(!L.length)throw new Error('Faltan las «letras»');
   const hechas=L.map(q=>{const ch=una(q.letra);return{ch,strokes:(q.trazos||[]).slice(0,40).map(trazo),w:q.ancho}});
   return cambiar(()=>{for(const q of hechas){const g=G(q.ch);if(!a.agregar)g.strokes=[];g.strokes.push(...q.strokes);if(q.w!==undefined)g.w=Math.round(num(q.w,120,1400));else if(!a.agregar&&q.strokes.length){const xs=q.strokes.flatMap(s=>s.n.map(n=>n.x));g.w=Math.round(Math.max(200,Math.min(1400,Math.max(...xs)+Math.max(70,Math.min(...xs)))))}mostrar(q.ch)}cur=hechas[0].ch},{hechas:hechas.map(q=>q.ch).join('')})},
 fuente_leer:async a=>{const ch=una(a.letra),g=F.glyphs[ch];return{data:{letra:ch,ancho:g?g.w:null,margen:g&&g.l||0,trazos:g?g.strokes.map(s=>({puntos:s.n.map(n=>[Math.round(n.x),Math.round(n.y)]),cerrado:!!s.closed,suave:s.s})):[]}}},
 fuente_estilo:async a=>cambiar(()=>{
   if(a.plantilla!==undefined){const t=TPL[a.plantilla];if(!t)throw new Error('plantilla: '+Object.keys(TPL).join(', '));F.grosor=t.grosor;F.caps=t.caps;F.licuado=t.licuado;F.skew=t.skew;F.borde.on=!!t.borde;if(t.borde){F.borde.w=16;F.borde.c='#000000'}if(a.plantilla==='pixel')for(const ch in F.glyphs)for(const s of F.glyphs[ch].strokes)s.s=0}
   if(a.grosor!==undefined)F.grosor=Math.round(num(a.grosor,16,160));if(a.puntas!==undefined)F.caps=a.puntas==='cuadradas'?'butt':'round';
   for(const[k,f]of[['color1','c1'],['color2','c2']])if(a[k]!==undefined){if(!hexOk(a[k]))throw new Error(k+' debe ser #rrggbb');F[f]=a[k]}
   if(a.degradado!==undefined)F.grad=!!a.degradado;if(a.inclinacion!==undefined)F.skew=Math.round(num(a.inclinacion,-25,25));
   if(a.borde!==undefined){const b=a.borde;if(!b)F.borde.on=false;else F.borde={on:true,w:num(b.ancho===undefined?14:b.ancho,2,60),c:hexOk(b.color)?b.color:F.borde.c}}
   if(a.sombra!==undefined){const b=a.sombra;if(!b)F.sombra.on=false;else{const d=num(b.distancia===undefined?18:b.distancia,2,80);F.sombra={on:true,x:d,y:d,c:hexOk(b.color)?b.color:F.sombra.c}}}}),
 fuente_espaciado:async a=>cambiar(()=>{if(a.par!==undefined){const p=[...String(a.par)];if(p.length!==2)throw new Error('«par» son 2 letras, como "AV"');const k=p.join('');if(a.ajuste)F.kern[k]=Math.round(num(a.ajuste,-300,300));else delete F.kern[k]}
   if(a.letras!==undefined)for(const ch of lista(a.letras)){const g=G(ch);if(a.ancho!==undefined)g.w=Math.round(num(a.ancho,120,1400));if(a.margen!==undefined)g.l=Math.round(num(a.margen,-150,300))}}),
 fuente_limpiar:async a=>{const L=lista(a.letras),def=a.restaurar?defaultGlyphs():null;return cambiar(()=>{for(const ch of L){const g=G(ch);g.strokes=def&&def[ch]?def[ch].strokes:[];if(def&&def[ch])g.w=def[ch].w}})},
 fuente_ver:async a=>{const t=String(a.texto||'').trim()||'ABCDEFGHIJKLM',r=imagen(t,a.tamano);if($('tx')){$('tx').value=t;drawPreview()}return{data:r.faltan?'Faltan por dibujar: '+r.faltan:'«'+t+'»',image:r.url}},
 fuente_exportar:async a=>{const T=a.tipo||'ttf';if(!Object.keys(F.glyphs).filter(drawn).length)throw new Error('No hay letras dibujadas');
   if(T==='ttf'){const n=String(a.nombre||'MiFuente').normalize('NFD').replace(/[^A-Za-z0-9 ]/g,'').trim()||'MiFuente';if(typeof opentype==='undefined')throw new Error('No se cargó la librería del .ttf');exportTtf(n);return{data:'Descargado '+n.replace(/ /g,'-')+'.ttf'}}
   if(T==='atlas'){$('bAtlas').click();return{data:'Descargado atlas-fuente.png'}}
   if(T==='json'){$('bSave').click();return{data:'Descargado mi-fuente.json'}}
   throw new Error('tipo: ttf, atlas o json')},
 deshacer:async()=>{undo();return{data:estado()}}
};
GRIA.init({tool:'fuentes',run,snap:()=>JSON.stringify(F),restore:async s=>{pushH();setF(s)}});
})();
