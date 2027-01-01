/* El juez de la batalla de dibujo: modelo DoodleNet (ver juez-LICENCIA.txt), 345 cosas, corre aquí mismo sin internet. */
(function(G){
'use strict';
const CLASES='flashlight belt mushroom pond strawberry pineapple sun cow ear bush pliers watermelon apple baseball feather shoe leaf lollipop crown ocean horse mountain mosquito mug hospital saw castle angel underwear traffic_light cruise_ship marker blueberry flamingo face hockey_stick bucket campfire asparagus skateboard door suitcase skull cloud paint_can hockey_puck steak house_plant sleeping_bag bench snowman arm crayon fan shovel leg washing_machine harp toothbrush tree bear rake megaphone knee guitar calculator hurricane grapes paintbrush couch nose square wristwatch penguin bridge octagon submarine screwdriver rollerskates ladder wine_bottle cake bracelet broom yoga finger fish line truck snake bus stitches snorkel shorts bowtie pickup_truck tooth snail foot crab school_bus train dresser sock tractor map hedgehog coffee_cup computer matches beard frog crocodile bathtub rain moon bee knife boomerang lighthouse chandelier jail pool stethoscope frying_pan cell_phone binoculars purse lantern birthday_cake clarinet palm_tree aircraft_carrier vase eraser shark skyscraper bicycle sink teapot circle tornado bird stereo mouth key hot_dog spoon laptop cup bottlecap The_Great_Wall_of_China The_Mona_Lisa smiley_face waterslide eyeglasses ceiling_fan lobster moustache carrot garden police_car postcard necklace helmet blackberry beach golf_club car panda alarm_clock t-shirt dog bread wine_glass lighter flower bandage drill butterfly swan owl raccoon squiggle calendar giraffe elephant trumpet rabbit trombone sheep onion church flip_flops spreadsheet pear clock roller_coaster parachute kangaroo duck remote_control compass monkey rainbow tennis_racquet lion pencil string_bean oven star cat pizza soccer_ball syringe flying_saucer eye cookie floor_lamp mouse toilet toaster The_Eiffel_Tower airplane stove cello stop_sign tent diving_board light_bulb hammer scorpion headphones basket spider paper_clip sweater ice_cream envelope sea_turtle donut hat hourglass broccoli jacket backpack book lightning drums snowflake radio banana camel canoe toothpaste chair picture_frame parrot sandwich lipstick pants violin brain power_outlet triangle hamburger dragon bulldozer cannon dolphin zebra animal_migration camouflage scissors basketball elbow umbrella windmill table rifle hexagon potato anvil sword peanut axe television rhinoceros baseball_bat speedboat sailboat zigzag garden_hose river house pillow ant tiger stairs cooler see_saw piano fireplace popsicle dumbbell mailbox barn hot_tub teddy-bear fork dishwasher peas hot_air_balloon keyboard microwave wheel fire_hydrant van camera whale candle octopus pig swing_set helicopter saxophone passport bat ambulance diamond goatee fence grass mermaid motorbike microphone toe cactus nail telephone hand squirrel streetlight bed firetruck'.split(' ');
let W=null,cargando=null;
const FORMAS=[[3,3,1,16],[16],[3,3,16,16],[16],[3,3,16,32],[32],[3,3,32,32],[32],[3,3,32,64],[64],[3,3,64,64],[64],[576,512],[512],[512,345],[345]];
function usar(buf){let o=0;W=FORMAS.map(f=>{const n=f.reduce((a,b)=>a*b);const a=new Float32Array(buf,o*4,n);o+=n;return a});if(o*4!==buf.byteLength)throw new Error('pesos dañados')}
function cargar(){return W?Promise.resolve():cargando||(cargando=fetch('juez-pesos-v1.bin').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(usar).catch(e=>{cargando=null;throw e}))}

function conv(e,lado,ci,k,b){const co=b.length,s=new Float32Array(lado*lado*co);
  for(let y=0;y<lado;y++)for(let x=0;x<lado;x++){const o=(y*lado+x)*co;s.set(b,o);
    for(let dy=0;dy<3;dy++){const yy=y+dy-1;if(yy<0||yy>=lado)continue;
      for(let dx=0;dx<3;dx++){const xx=x+dx-1;if(xx<0||xx>=lado)continue;
        const i=(yy*lado+xx)*ci,base=(dy*3+dx)*ci*co;
        for(let c=0;c<ci;c++){const v=e[i+c];if(!v)continue;const q=base+c*co;for(let f=0;f<co;f++)s[o+f]+=v*k[q+f]}}}
    for(let f=0;f<co;f++)if(s[o+f]<0)s[o+f]=0}
  return s}
function mitad(e,lado,c){const m=lado>>1,s=new Float32Array(m*m*c);
  for(let y=0;y<m;y++)for(let x=0;x<m;x++)for(let f=0;f<c;f++){const i=((2*y)*lado+2*x)*c+f;s[(y*m+x)*c+f]=Math.max(e[i],e[i+c],e[i+lado*c],e[i+lado*c+c])}
  return s}
function densa(e,k,b){const s=Float32Array.from(b),n=b.length;for(let i=0;i<e.length;i++){const v=e[i];if(!v)continue;for(let j=0;j<n;j++)s[j]+=v*k[i*n+j]}return s}
/* imagen 28×28 (0 = fondo, 1 = línea) -> 345 probabilidades */
function predecir(img){
  let a=conv(img,28,1,W[0],W[1]);a=conv(a,28,16,W[2],W[3]);a=mitad(a,28,16);
  a=conv(a,14,16,W[4],W[5]);a=conv(a,14,32,W[6],W[7]);a=mitad(a,14,32);
  a=conv(a,7,32,W[8],W[9]);a=conv(a,7,64,W[10],W[11]);a=mitad(a,7,64);
  const h=densa(a,W[12],W[13]).map(Math.tanh),z=densa(h,W[14],W[15]);
  let mx=-1e30;for(const v of z)if(v>mx)mx=v;let t=0;const p=z.map(v=>{const x=Math.exp(v-mx);t+=x;return x});return p.map(v=>v/t)}

/* Un dibujo es una lista de trazos: {c:color, g:grosor, b:1 si es borrador, p:[x,y,x,y…]} en un lienzo de 1000×1000 */
function cuadro(trazos){let a=1e9,b=1e9,c=-1e9,d=-1e9;
  for(const t of trazos){if(t.b)continue;for(let i=0;i<t.p.length;i+=2){const x=t.p[i],y=t.p[i+1];if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}}
  return c<a?null:[a,b,c,d]}
/* Igual que los dibujos con los que aprendió: recortado, centrado y con línea fina. Se calcula a mano para que dé lo mismo en todas las compus. */
function aImagen(trazos,linea){
  const q=cuadro(trazos);if(!q)return null;
  const lado=Math.max(q[2]-q[0],q[3]-q[1],40),esc=224/lado,ox=140-(q[0]+q[2])/2*esc,oy=140-(q[1]+q[3])/2*esc,N=112,paso=280/N,g=new Uint8Array(N*N);
  for(const t of trazos){const val=t.b?0:1,r=(t.b?Math.max(t.g*esc,linea):linea)/2,p=t.p;
    for(let i=0;i<p.length;i+=2){const j=i+2<p.length?i+2:i;if(j===i&&p.length>2)break;
      const x0=p[i]*esc+ox,y0=p[i+1]*esc+oy,dx=p[j]*esc+ox-x0,dy=p[j+1]*esc+oy-y0,l=dx*dx+dy*dy;
      const ax=Math.max(0,Math.floor((Math.min(x0,x0+dx)-r)/paso)),bx=Math.min(N-1,Math.ceil((Math.max(x0,x0+dx)+r)/paso)),ay=Math.max(0,Math.floor((Math.min(y0,y0+dy)-r)/paso)),by=Math.min(N-1,Math.ceil((Math.max(y0,y0+dy)+r)/paso));
      for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++){const px=(x+.5)*paso-x0,py=(y+.5)*paso-y0,u=l?Math.max(0,Math.min(1,(px*dx+py*dy)/l)):0,ex=px-u*dx,ey=py-u*dy;if(ex*ex+ey*ey<=r*r)g[y*N+x]=val}}}
  const s=new Float32Array(784);let tinta=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(g[y*N+x]){s[(y>>2)*28+(x>>2)]+=1/16;tinta++}
  return tinta?s:null}

/* Puntos: parecido (hasta 75) + detalle (hasta 15) + color (hasta 10). Detalle y color solo cuentan si se reconoce. */
function juzgar(trazos,clase){
  const cero={total:0,parecido:0,detalle:0,color:0,seguro:0,puesto:345,ve:null};
  const img=aImagen(trazos,16);if(!img)return cero;
  const a=predecir(img),b=predecir(aImagen(trazos,24)||img),p=a.map((v,i)=>(v+b[i])/2),k=CLASES.indexOf(clase);
  let puesto=1,top=0;for(let i=0;i<345;i++){if(p[i]>p[k])puesto++;if(p[i]>p[top])top=i}
  const seguro=p[k],porPuesto=Math.max(0,1-Math.log(puesto)/Math.log(60));
  const parecido=75*Math.min(1,.65*Math.pow(seguro,.35)+.35*porPuesto+(puesto===1?.08:0));
  let largo=0,n=0;const usos={};
  for(const t of trazos){if(t.b)continue;let l=0;for(let i=2;i<t.p.length;i+=2)l+=Math.hypot(t.p[i]-t.p[i-2],t.p[i+1]-t.p[i-1]);largo+=l;if(l>60)n++;usos[t.c]=(usos[t.c]||0)+l}
  const vale=Math.min(1,Math.max(0,(parecido-12)/30));
  const detalle=15*vale*(Math.min(1,n/10)*.5+Math.min(1,largo/6000)*.5);
  const colores=Object.values(usos).filter(l=>l>150).length;
  const color=10*vale*Math.min(1,Math.max(0,colores-1)/3);
  const r=v=>Math.round(v);
  return{total:r(parecido)+r(detalle)+r(color),parecido:r(parecido),detalle:r(detalle),color:r(color),seguro,puesto,ve:CLASES[top]}}

G.Juez={CLASES,cargar,usar,predecir,aImagen,juzgar};
if(typeof module!=='undefined')module.exports=G.Juez;
})(typeof window!=='undefined'?window:globalThis);
