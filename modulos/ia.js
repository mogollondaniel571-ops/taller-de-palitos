/* Game Resources Creator: botón «IA», conecta esta página con el conector MCP de tu PC.
   Uso: GRIA.init({tool, run:{orden:async args=>({data,image})}, snap:()=>x, restore:async x=>{}}) */
(function(){
'use strict';
const PORTS=[47800,47801,47802,47803],TAB=Math.random().toString(36).slice(2);
let O,btn,box,state,undo,on=false,links=new Map(),timer=0;
const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
const KEY=()=>'gr-ia-antes:'+O.tool+':'+window.GRProj.id();
const getB=()=>{try{return sessionStorage.getItem(KEY())}catch(_){return null}},setB=v=>{try{v===null?sessionStorage.removeItem(KEY()):sessionStorage.setItem(KEY(),v)}catch(_){}};
const READ=['estado','modelo_foto','sprite_ver','ir_a','rig_ver','animacion_ver','animacion_script','sala_probar','exportar_glb'];
function paint(){const n=links.size;btn.textContent=n?'🟢 IA':on?'🟡 IA':'🔌 IA';btn.title=n?'IA conectada':on?'Buscando el conector…':'Conectar con Codex o Claude';
  if(state){state.textContent=n?'🟢 Conectada. Ya puedes pedirle cosas a la IA y verlas aquí.':on?'🟡 Buscando el conector… Abre Claude o Codex. Si el navegador pregunta por la red local, dale «Permitir».':'Desconectada.';
    box.querySelector('#gia-go').textContent=on?'⏹ Desconectar':'▶ Conectar';undo.disabled=getB()===null}}
async function handle(port,m){
  let out;try{
    if(m.cmd==='ir_a'){await reply(port,{id:m.id,ok:true,data:'ok'});await window.GRProj.flush();location.href=(m.args.herramienta==='sprites'?'sprites':'modelador-3d')+'.html';return}
    const f=O.run[m.cmd];if(!f)throw new Error('Esa orden no va en esta herramienta.');
    if(!READ.includes(m.cmd)&&getB()===null){setB(O.snap());paint()}
    out=Object.assign({ok:true},await f(m.args||{}))}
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
  const st=el('style');st.textContent='#gia{position:fixed;inset:0;z-index:75;background:#000a;display:none;align-items:center;justify-content:center;font:13px Inter,system-ui,sans-serif;color:#ece9f4}#gia.show{display:flex}#gia>div{width:min(430px,92vw);max-height:90vh;overflow:auto;display:flex;flex-direction:column;gap:9px;padding:16px;background:#24212b;border:1px solid #3a3546;border-radius:14px;line-height:1.6}'+
  '#gia button,#gia a{font:700 13px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:8px;padding:9px;cursor:pointer;text-align:center;text-decoration:none;margin:0;width:auto;height:auto}#gia button:disabled{opacity:.4}#gia #gia-go,#gia #gia-add{background:#b9a6f2;color:#111}#gia small{color:#a49fb4}#gia ol{margin:0;padding-left:20px;color:#a49fb4}';
  document.head.appendChild(st);
  box=el('div');box.id='gia';const c=el('div');box.appendChild(c);
  c.appendChild(el('b','🔌 Conectar con Codex o Claude (PC)'));
  state=el('div');const go=el('button');go.id='gia-go';go.onclick=()=>set(!on);
  undo=el('button','↩ Deshacer lo que hizo la IA');undo.onclick=async()=>{const b=getB();if(b===null||!confirm('¿Volver a como estaba antes de que la IA hiciera cambios aquí?'))return;setB(null);await O.restore(b);paint()};
  const help=el('div','Solo la primera vez (Claude para PC):');const ol=el('ol');
  for(const t of['Pulsa «Instalar en Claude».','Abre el archivo que se descarga y dale a «Instalar» en Claude.','Vuelve aquí. Se conecta sola.'])ol.appendChild(el('li',t));
  const add=el('a','⚡ Instalar en Claude');add.id='gia-add';add.href='../mcp/game-resources.mcpb';add.download='game-resources.mcpb';add.onclick=()=>set(true);
  const help2=el('small','Si el archivo no abre solo: en Claude ve a Ajustes → Extensiones y arrástralo ahí. ¿Usas Codex? Baja el otro conector, descomprímelo y abre INSTALAR.bat (necesita Node.js).');
  const dl=el('a','⬇ Conector para Codex');dl.href='../mcp/conector-ia.zip';dl.download='conector-ia.zip';
  const x=el('button','✕ Cerrar');x.onclick=()=>box.classList.remove('show');
  c.append(state,go,undo,help,ol,add,help2,dl,x);document.body.appendChild(box);
  box.addEventListener('pointerdown',e=>{if(e.target===box)box.classList.remove('show')})}
function init(o){O=o;panel();btn=el('button','🔌 IA');btn.type='button';btn.id='gia-btn';
  btn.style.cssText='flex:none;height:35px;padding:0 10px;margin-right:4px;font:700 13px Inter,system-ui,sans-serif;color:#ece9f4;background:#2f2b38;border:1px solid #0b0a0e;border-radius:10px;cursor:pointer;white-space:nowrap';
  btn.onclick=()=>{box.classList.add('show');paint()};document.querySelector('.gr-brand').after(btn);
  let v='';try{v=localStorage.getItem('gr-ia')}catch(_){}
  /* esperar a que cargue el proyecto antes de aceptar órdenes */
  const w=setInterval(()=>{if(window.GRProj.ready){clearInterval(w);set(v==='1')}},100);paint()}
window.GRIA={init,add:run=>Object.assign(O.run,run)};
})();
