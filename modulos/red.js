/* Sala de la batalla: mensajes entre amigos por el tiempo real del servidor (no se guarda nada). */
(function(){
'use strict';
window.GRSala=function(codigo,alRecibir,alCaer){
  if(window.__salaPrueba)return window.__salaPrueba(codigo,alRecibir,alCaer);
  const N=window.GRC_NUBE,tema='realtime:duelo-'+codigo;
  let ws,n=0,latido,cerrado=false;
  const manda=(topic,event,payload)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({topic,event,payload,ref:String(++n),join_ref:'1'}))};
  const lista=new Promise((si,no)=>{
    const limite=setTimeout(()=>{no(new Error('tiempo'));cerrar()},9000);
    ws=new WebSocket(N.url.replace('https','wss')+'/realtime/v1/websocket?apikey='+encodeURIComponent(N.clave)+'&vsn=1.0.0');
    ws.onopen=()=>{manda(tema,'phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}});latido=setInterval(()=>manda('phoenix','heartbeat',{}),20000)};
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
      if(m.topic!==tema)return;
      if(m.event==='phx_reply'&&m.payload.response&&n){clearTimeout(limite);if(m.payload.status==='ok')si();else{no(new Error('rechazada'));cerrar()}}
      else if(m.event==='broadcast'&&m.payload&&m.payload.payload)alRecibir(m.payload.payload);
      else if(m.event==='phx_error'||m.event==='phx_close')caer()};
    ws.onerror=()=>{clearTimeout(limite);no(new Error('red'))};
    ws.onclose=()=>caer()});
  function caer(){if(cerrado)return;cerrar();alCaer()}
  function cerrar(){cerrado=true;clearInterval(latido);if(ws)ws.close()}
  return{lista,enviar:p=>manda(tema,'broadcast',{type:'broadcast',event:'m',payload:p}),cerrar}};
})();
