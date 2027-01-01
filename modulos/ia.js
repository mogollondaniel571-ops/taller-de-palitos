/* Game Resources Creator: botón «IA», conecta esta página con el conector MCP de tu PC.
   Uso: GRIA.init({tool, run:{orden:async args=>({data,image})}, snap:()=>x, restore:async x=>{}})
   Si la herramienta no usa GRProj, pasa también ready(), flush() e id(). */
(function(){
'use strict';
const BASE=document.currentScript?document.currentScript.src.replace(/[^/]*([?#].*)?$/,''):'';
const PAGES={animador:'../index.html',modelador:'modelador-3d.html',sprites:'sprites.html',particulas:'particulas.html',fuentes:'fuentes.html'};
const ready=()=>O.ready?O.ready():!!(window.GRProj&&GRProj.ready),flush=async()=>{if(O.flush)await O.flush();else if(window.GRProj)await GRProj.flush()};
const pid=()=>{try{return O.id?O.id():GRProj.id()}catch(_){return''}};
function goTool(h){if(!PAGES[h])throw new Error('No conozco esa herramienta. Hay: '+Object.keys(PAGES).join(', '));if(h===O.tool){if(O.show)O.show();return}
  if(window.GRAsc)GRAsc.ir(h);else location.href=new URL(PAGES[h],BASE||location.href).href}
const PORTS=[47800,47801,47802,47803],TAB=Math.random().toString(36).slice(2);
let O,btn,btns=[],box,state,undo,on=false,links=new Map(),timer=0;
const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
const KEY=()=>'gr-ia-antes:'+O.tool+':'+pid();
/* la copia de «antes»: en memoria (puede ser grande) y, si cabe, también en la pestaña */
const mem=new Map();
const getB=()=>{const k=KEY();if(mem.has(k))return mem.get(k);try{return sessionStorage.getItem(k)}catch(_){return null}},
  setB=(v,k=KEY())=>{if(v===null){mem.delete(k);try{sessionStorage.removeItem(k)}catch(_){}return}mem.set(k,v);try{if(v.length<2e6)sessionStorage.setItem(k,v)}catch(_){}};
const READ=['estado','modelo_foto','sprite_ver','sprite_leer','ir_a','rig_ver','animacion_ver','animacion_script','sala_probar','exportar_glb','exportar_obj','modelo_revisar',
  'anim_ver','anim_tira','anim_reproducir','anim_gif','particulas_ver','particulas_exportar','fuente_leer','fuente_ver','fuente_exportar','sprite_exportar'];
/* corre una orden guardando cómo estaba todo antes del primer cambio */
async function exec(cmd,args){const f=O.run[cmd];if(!f)throw new Error('La orden «'+cmd+'» no va en esta herramienta.');
  const change=!READ.includes(cmd)&&cmd!=='deshacer';let k0=KEY();if(change&&getB()===null){setB(await O.snap());paint()}
  const r=await f(args||{});if(change&&KEY()!==k0){const v=mem.get(k0);if(v!==undefined){setB(null,k0);setB(v);paint()}}return r}
function paint(){const n=links.size;for(const b of btns){b.textContent=n?'🟢 IA':on?'🟡 IA':'🔌 IA';b.title=n?'IA conectada':on?'Buscando el conector…':'Conectar con Codex o Claude'}
  if(state){state.textContent=n?'🟢 Conectada. Ya puedes pedirle cosas a la IA y verlas aquí.':on?'🟡 Buscando el conector… Abre Claude o Codex. Si el navegador pregunta por la red local, dale «Permitir».':'Desconectada.';
    box.querySelector('#gia-go').textContent=on?'⏹ Desconectar':'▶ Conectar';undo.disabled=getB()===null}}
async function handle(port,m){
  let out;try{
    if(m.cmd==='ir_a'){await reply(port,{id:m.id,ok:true,data:'ok'});await flush();goTool(m.args.herramienta);return}
    out=Object.assign({ok:true},await exec(m.cmd,m.args))}
  catch(e){out={ok:false,error:String(e&&e.message||e)}}
  out.id=m.id;await reply(port,out)}
const reply=(port,o)=>fetch('http://127.0.0.1:'+port+'/result',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).catch(()=>{});
async function scan(){
  if(!on)return;
  await Promise.all(PORTS.map(async p=>{if(links.has(p))return;
    try{const r=await fetch('http://127.0.0.1:'+p+'/ping');if(await r.text()!=='grc'||!on||links.has(p))return;
      const s=new EventSource('http://127.0.0.1:'+p+'/events?tool='+O.tool+'&tab='+TAB);links.set(p,s);
      s.onmessage=e=>handle(p,JSON.parse(e.data));s.onerror=()=>{s.close();links.delete(p);paint()};paint()}catch(_){}}));
}
function set(v){on=v;try{localStorage.setItem('gr-ia',v?'1':'')}catch(_){}clearInterval(timer);
  if(v){scan();timer=setInterval(scan,3000)}else{links.forEach(s=>s.close());links.clear()}paint()}
function panel(){
  const st=el('style');st.textContent='#gia{position:fixed;inset:0;z-index:450;background:#000a;display:none;align-items:center;justify-content:center;font:13px Inter,system-ui,sans-serif;color:#ece9f4}#gia.show{display:flex}#gia>div{width:min(430px,92vw);max-height:90vh;overflow:auto;display:flex;flex-direction:column;gap:9px;padding:16px;background:#24212b;border:1px solid #3a3546;border-radius:14px;line-height:1.6}'+
  '#gia button,#gia a{font:700 13px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:9px;cursor:pointer;text-align:center;text-decoration:none;margin:0;width:auto;height:auto}#gia button:disabled{opacity:.4}#gia #gia-go,#gia #gia-add{background:#b9a6f2;color:#111}#gia small{color:#a49fb4}#gia ol{margin:0;padding-left:20px;color:#a49fb4}';
  document.head.appendChild(st);
  box=el('div');box.id='gia';const c=el('div');box.appendChild(c);
  c.appendChild(el('b','🔌 Conectar una IA'));
  state=el('div');const go=el('button');go.id='gia-go';go.onclick=()=>set(!on);
  undo=el('button','↩ Deshacer lo que hizo la IA');undo.onclick=async()=>{const b=getB();if(b===null||!confirm('¿Volver a como estaba antes de que la IA hiciera cambios aquí?'))return;setB(null);await O.restore(b);paint()};
  const help=el('div','Solo la primera vez (Claude para PC):');const ol=el('ol');
  for(const t of['Pulsa «Instalar en Claude».','Abre el archivo que se descarga y dale a «Instalar» en Claude.','Vuelve aquí. Se conecta sola.'])ol.appendChild(el('li',t));
  const add=el('a','⚡ Instalar en Claude');add.id='gia-add';add.href=BASE+'../mcp/game-resources.mcpb';add.download='game-resources.mcpb';add.onclick=()=>set(true);
  const help2=el('small','Si el archivo no abre solo: en Claude ve a Ajustes → Extensiones y arrástralo ahí. ¿Usas Codex? Baja el otro conector, descomprímelo y abre INSTALAR.bat (necesita Node.js).');
  const dl=el('a','⬇ Conector para Codex');dl.href=BASE+'../mcp/conector-ia.zip';dl.download='conector-ia.zip';
  const x=el('button','✕ Cerrar');x.onclick=()=>box.classList.remove('show');
  c.append(state,go,undo,help,ol,add,help2,dl,x);document.body.appendChild(box);
  box.addEventListener('pointerdown',e=>{if(e.target===box)box.classList.remove('show')})}
function init(o){O=o;panel();btn=el('button','🔌 IA');btn.type='button';btn.id='gia-btn';
  btn.style.cssText='flex:none;height:35px;padding:0 10px;margin-right:4px;font:700 13px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:10px;cursor:pointer;white-space:nowrap';
  btn.onclick=()=>{box.classList.add('show');paint()};
  const brand=document.querySelector('.gr-brand'),acts=document.querySelector('.top-actions');
  if(brand)brand.after(btn);else if(acts){btn.removeAttribute('style');btn.className='btn';acts.insertBefore(btn,acts.querySelector('#btnExport'))}else document.body.appendChild(btn);
  btns=[btn];
  /* el editor de video tiene su propia barra */
  const ed=!brand&&document.querySelector('.ed-acts');if(ed){const b=el('button','🔌 IA');b.type='button';b.id='gia-btn-ed';b.className='ed-btn';b.style.cssText=btn.style.cssText||'flex:none;height:30px;padding:0 10px;font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;cursor:pointer;white-space:nowrap';b.onclick=btn.onclick;ed.insertBefore(b,ed.firstChild);btns.push(b)}
  let v='';try{v=localStorage.getItem('gr-ia')}catch(_){}
  web();
  /* esperar a que cargue el proyecto antes de aceptar órdenes */
  const w=setInterval(()=>{if(ready()){clearInterval(w);set(v==='1')}},100);paint()}
/* ---------- IA del navegador (Claude, ChatGPT, Gemini): escribe órdenes en un cuadro y lee la respuesta ---------- */
let wbox,busy=false;
const docs=()=>new Promise(res=>{if(window.GRIA_DOC)return res(window.GRIA_DOC);const t=el('script');t.src=BASE+'ia-doc.js';t.onload=()=>res(window.GRIA_DOC);t.onerror=()=>res([]);document.head.appendChild(t)});
async function prompt_(){const D=await docs(),mine=D.filter(d=>(!d.page||d.page===O.tool)&&(O.run[d.n]||d.n==='ir_a'));
  return 'Vas a usar la app Game Resources Creator, abierta en esta pestaña (herramienta: '+O.tool+').\n1. Pulsa el botón «IA» de arriba y luego «IA del navegador».\n2. Escribe órdenes en el cuadro «Órdenes», una por línea: nombre seguido de sus datos en JSON. Ejemplo:\nestado\nrig_agregar {"tipo":"R15"}\n3. Pulsa «Ejecutar» y lee «Respuesta». Para ver el resultado mira la pantalla.\nSi puedes ejecutar JavaScript, también sirve: await GRIA.do("estado",{})\nPara deshacer usa la orden «deshacer».\n\nÓRDENES:\n'+mine.map(d=>'- '+d.n+(d.p?' {'+d.p+'}':'')+': '+d.d).join('\n')+'\n\nEmpieza con «estado» y pregunta qué quiero hacer.'}
async function run1(cmd,args){if(cmd==='ir_a'){await flush();goTool((args||{}).herramienta);return{ok:true}}
  const r=Object.assign({ok:true},await exec(cmd,args));if(r.image){delete r.image;r.imagen='mira la pantalla'}return r}
async function runText(text){const out=[],lines=[];
  /* una orden puede ocupar varias líneas: la siguiente empieza donde hay un nombre */
  for(const l of String(text).split('\n'))if(/^\s*[a-z_0-9]{3,}(\s*\{|\s*$)/.test(l))lines.push(l.trim());else if(lines.length)lines[lines.length-1]+=' '+l;else if(l.trim())lines.push(l.trim());
  for(const l of lines){if(!l.trim())continue;const m=l.match(/^([a-z_0-9]+)\s*([\s\S]*)$/);try{if(!m)throw new Error('No entendí: '+l.slice(0,60));const a=m[2].trim()?JSON.parse(m[2]):{};out.push(m[1]+': '+JSON.stringify(await run1(m[1],a)))}catch(e){out.push((m?m[1]:'orden')+': ERROR '+(e&&e.message||e));break}}
  return out.join('\n')}
function web(){const st=el('style');st.textContent='#giaw{position:fixed;left:84px;bottom:10px;z-index:449;width:min(360px,80vw);display:flex;flex-direction:column;gap:6px;padding:10px;background:#24212bf5;border:1px solid #3a3546;border-radius:12px;font:12px Inter,system-ui,sans-serif;color:#ece9f4}#giaw[hidden]{display:none}#giaw textarea{width:100%;box-sizing:border-box;background:#1b1922;color:#fff;border:1px solid #3a3546;border-radius:8px;padding:7px;font:12px monospace;resize:vertical}#giaw button{font:700 12px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:8px;cursor:pointer;margin:0;width:auto;height:auto}#giaw .r{display:flex;gap:5px}#giaw .r button{flex:1}';document.head.appendChild(st);
  wbox=el('div');wbox.id='giaw';wbox.hidden=true;
  wbox.innerHTML='<b>🌐 IA del navegador</b><button id="giaw-copy">📋 Copiar instrucciones para la IA</button><label for="giaw-in">Órdenes</label><textarea id="giaw-in" rows="4" spellcheck="false" aria-label="Órdenes"></textarea><div class="r"><button id="giaw-go">▶ Ejecutar</button><button id="giaw-x">✕ Cerrar</button></div><label for="giaw-out">Respuesta</label><textarea id="giaw-out" rows="4" readonly aria-label="Respuesta"></textarea>';
  document.body.appendChild(wbox);wbox.addEventListener('keydown',e=>e.stopPropagation());const q=id=>wbox.querySelector('#'+id),keep=v=>{try{sessionStorage.setItem('gr-ia-web',v?'1':'')}catch(_){}};
  q('giaw-copy').onclick=async e=>{const b=e.currentTarget,t=await prompt_();try{await navigator.clipboard.writeText(t);b.textContent='✓ Copiadas'}catch(_){q('giaw-out').value=t;q('giaw-out').select();b.textContent='Cópialas de «Respuesta»'}};
  q('giaw-go').onclick=async()=>{if(busy)return;busy=true;q('giaw-out').value='…';q('giaw-out').value=await runText(q('giaw-in').value);busy=false;paint()};
  q('giaw-x').onclick=()=>{wbox.hidden=true;keep(false)};
  const open_=el('button','🌐 IA del navegador');open_.id='giaw-open';open_.onclick=()=>{box.classList.remove('show');wbox.hidden=false;keep(true)};box.firstChild.insertBefore(open_,box.firstChild.children[1]);
  try{if(sessionStorage.getItem('gr-ia-web'))wbox.hidden=false}catch(_){}}
window.GRIA={init,do:(c,a)=>run1(c,a),raw:(c,a)=>exec(c,a),text:runText,add:run=>Object.assign(O.run,run)};
})();
