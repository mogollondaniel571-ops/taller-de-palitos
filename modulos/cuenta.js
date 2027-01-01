/* Game Resources Creator: cuenta callada de lo que haces en el año, para el resumen anual.
   Se queda solo en este equipo (localStorage 'grc-cuenta'). */
(function(){
'use strict';
if(window.GRCuenta)return;
const CLAVE='grc-cuenta',herr=()=>{const m=document.body.className.match(/gr-p-(\w+)/);return m?m[1]:'animador'};
const hoy=()=>{const d=new Date();return[String(d.getFullYear()),d.getMonth()+1+'-'+d.getDate()]};
const leer=()=>{try{return JSON.parse(localStorage.getItem(CLAVE))||{}}catch(_){return{}}};
function sumar(campo,clave,n){try{const T=leer(),[a,dia]=hoy(),A=T[a]||(T[a]={min:{},bajados:{},trazos:0,dias:[]});
  if(clave)A[campo][clave]=(A[campo][clave]||0)+(n||1);else A[campo]+=n||1;
  if(!A.dias.includes(dia))A.dias.push(dia);localStorage.setItem(CLAVE,JSON.stringify(T))}catch(_){}}
let actividad=0,abajo=null;
for(const e of['pointerdown','keydown','wheel'])addEventListener(e,()=>{actividad=Date.now()},{capture:true,passive:true});
addEventListener('pointerdown',e=>{abajo=e.button===0&&e.target.tagName==='CANVAS'?[e.clientX,e.clientY]:null},true);
addEventListener('pointerup',e=>{if(abajo&&Math.hypot(e.clientX-abajo[0],e.clientY-abajo[1])>4)sumar('trazos');abajo=null},true);
setInterval(()=>{if(!document.hidden&&Date.now()-actividad<90000)sumar('min',herr())},60000);
window.GRCuenta={bajado:n=>{const x=/\.(\w+)$/.exec(n||'');sumar('bajados',x?x[1].toLowerCase():'otro')},de:a=>leer()[a||hoy()[0]]||null};
})();
