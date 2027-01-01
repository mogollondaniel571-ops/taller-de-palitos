/* Game Resources Creator: buscador en las listas del animador (proyectos, personajes, objetos y fondos). */
(function(){
'use strict';
if(window.GRFiltro)return;window.GRFiltro=1;
const en=(document.documentElement.lang||'es').slice(0,2)==='en';
const liso=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
for(const id of['projList','tplList','libList']){
  const ul=document.getElementById(id);if(!ul)continue;
  const i=document.createElement('input');i.type='search';i.className='gr-filtro';i.placeholder='🔍 '+(en?'Search':'Buscar');i.setAttribute('aria-label',en?'Search':'Buscar');
  i.style.cssText='margin:.6rem .6rem 0;min-height:2.2rem;padding:0 .7rem;border-radius:8px;border:1px solid #3a3546;background:#131117;color:#ece9f4;font:600 .85rem Inter,system-ui,sans-serif';
  ul.before(i);
  const aplicar=()=>{const q=liso(i.value.trim());for(const li of ul.children){const n=li.querySelector('strong');li.style.display=!q||(n&&liso(n.textContent).includes(q))?'':'none'}};
  i.addEventListener('input',aplicar);i.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()});
  new MutationObserver(aplicar).observe(ul,{childList:true});
  const dlg=ul.closest('#projDlg,#tplDlg,#libDlg');if(dlg)new MutationObserver(()=>{if(!dlg.hidden){i.value='';aplicar()}}).observe(dlg,{attributes:true,attributeFilter:['hidden']})}
})();
