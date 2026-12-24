/* Generador de pixel art: dibuja objetos con formas, les pone luces, sombras y contorno.
   Todo se diseña en una cuadrícula de 32×32 y se pasa al tamaño pedido. */
(function(){
'use strict';
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const tone=(h,k)=>'#'+hex(h).map(v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k)))).toString(16).padStart(2,'0')).join('');
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const OUT='#1b1522',WOOD='#8a5a2b',METAL='#c9d2e3',GOLD='#ffcf33',WHITE='#ffffff',SKIN='#f1c9a0';

/* cada objeto: [categoría, id, nombre, palabras, colores, animación, dibujo] */
const T=[];
const add=(cat,id,name,words,cols,anim,draw)=>T.push({cat,id,name,re:new RegExp('\\b('+words+')'),cols:cols.split(' '),anim,draw});

add('Armas','espada','Espada','espada|sable|katana','#c9d2e3 #6aaeea #ff6a4d #b06bff #ffcf33','shine',(k)=>{const{L,P,E,c,v}=k,w=3+v(3),g=v(3);
 L(24,8,12,20,w,c);P([[22,4],[28,3],[27,10],[23,9]],c);L(23,8,13,18,1,tone(c,.5));
 if(g===0)L(7,17,15,25,3,GOLD);else if(g===1){L(8,16,16,24,2,GOLD);E(8,16,2,2,GOLD);E(16,24,2,2,GOLD)}else P([[7,16],[12,19],[16,25],[9,23]],GOLD);
 L(11,21,6,26,3,WOOD);E(5,27,2.2,2.2,GOLD)});
add('Armas','daga','Daga','daga|cuchillo|puñal|punal','#c9d2e3 #8fdcc2 #ff6a4d','shine',k=>{const{L,P,E,c,v}=k,l=v(3);
 P([[24-l,7+l],[25-l,13+l],[17,20],[13,17],[19-l,9+l]],c);L(21-l,11+l,15,18,1,tone(c,.5));L(10,16,18,24,2.6,GOLD);L(12,21,8,25,3,'#5b2a8c');E(7,26,2,2,GOLD)});
add('Armas','hacha','Hacha','hacha','#c9d2e3 #ff6a4d #6aaeea','shine',k=>{const{L,P,c,v}=k;
 L(9,27,21,8,3,WOOD);P([[18,5],[24,3],[29,9],[28,17],[23,13],[18,12]],c);if(v(2))P([[19,7],[12,6],[9,12],[13,17],[17,12]],c);L(27,9,26,15,1,tone(c,.6))});
add('Armas','martillo','Martillo','martillo|mazo','#9aa0ab #ffcf33 #b06bff','shine',k=>{const{L,P,c,v}=k,w=v(3);
 L(8,27,19,14,3,WOOD);P([[13-w,8],[20,2+w/2],[30,13],[23+w/2,19+w]],c);L(17,7,25,16,2,tone(c,.35))});
add('Armas','pico','Pico','pico|piqueta','#c9d2e3 #4fc3ff #ffcf33','shine',k=>{const{L,c}=k;
 L(8,27,22,10,3,WOOD);L(11,6,20,8,3,c);L(20,8,26,14,3,c);L(26,14,28,23,3,c);L(5,8,11,6,2,c)});
add('Armas','arco','Arco y flecha','arco|flecha','#8a5a2b #a32638 #ffcf33','float',k=>{const{L,P,c}=k;
 L(7,5,17,7,2.6,c);L(17,7,24,14,2.6,c);L(24,14,27,25,2.6,c);L(7,5,27,25,1,'#e8e4f0');L(7,25,23,9,2,WOOD);P([[27,5],[25,13],[19,7]],METAL);L(5,23,8,26,2,'#ff4d4d');L(8,26,10,28,2,'#ff4d4d')});
add('Armas','varita','Varita mágica','varita|baculo|báculo|cetro|bastón|baston','#ffcf33 #4fc3ff #f2a9c9 #4dd964','shine',k=>{const{L,star,E,c,t}=k;
 L(6,27,19,14,3,'#5b2a8c');star(21,11,8,3.6,c);E(21,11,2,2,WHITE);const s=t<.5?1:2;E(9,7,s,s,c);E(27,23,3-s,3-s,c)});
add('Armas','escudo','Escudo','escudo','#2a5ccc #a32638 #1f8a4c #5b2a8c','shine',k=>{const{P,E,L,c,v,star}=k;
 P([[5,5],[27,5],[27,16],[22,25],[16,29],[10,25],[5,16]],METAL);P([[8,8],[24,8],[24,16],[20,22],[16,25],[12,22],[8,16]],c);
 const m=v(3);if(m===0)star(16,15,6,2.6,GOLD);else if(m===1){L(16,9,16,23,3,GOLD);L(10,14,22,14,3,GOLD)}else E(16,15,4,4,GOLD)});

add('Cosas','taza','Taza de café','taza|cafe|café|chocolate caliente','#f2a9c9 #4fc3ff #ffffff #ff4d4d','steam',k=>{const{R,E,L,c,v,t,face}=k,w=v(3);
 E(23+w,20,5,5,c);E(22+w,20,2.4,2.4,null);R(7,13,16+w,14,c);E(15+w/2,27,8+w/2,2.5,c);E(15+w/2,13,8+w/2,2.6,tone(c,.3));E(15+w/2,13,6.4+w/2,1.6,'#6b3f22');
 for(const x of[11,18]){const o=Math.sin(t*6.283+x)*1.6;L(x+o,9,x-o,6,1.4,'#e8e4f0');L(x-o,6,x+o,3,1.4,'#e8e4f0')}face(15,20)});
add('Cosas','pocion','Poción','pocion|poción|frasco|botella','#ff4d4d #4dd964 #b06bff #4fc3ff','bubble',k=>{const{R,E,c,v,t}=k,s=v(2);
 R(13,4,6,4,WOOD);R(12,8,8,6,'#bfe4f5');if(s)E(16,21,9,8,'#bfe4f5');else k.P([[12,13],[20,13],[27,27],[5,27]],'#bfe4f5');
 if(s)E(16,22,7,6,c);else k.P([[11,19],[21,19],[25,26],[7,26]],c);
 E(14,24-t*5,1.2,1.2,tone(c,.6));E(19,25-((t+.5)%1)*5,1,1,tone(c,.6));R(11,17,2,4,WHITE)});
add('Cosas','moneda','Moneda','moneda|dinero|coin|oro','#ffcf33 #c9d2e3 #c68642','spin',k=>{const{E,R,star,c,t,v}=k,w=Math.max(.16,Math.abs(Math.cos(t*3.1416)));
 E(16,16,12*w,12,tone(c,-.25));E(16,16,9.5*w,9.5,c);if(w>.5){if(v(2))star(16,16,6*w,2.6*w,tone(c,.55));else R(16-2*w,10,4*w,12,tone(c,.55))}});
add('Cosas','gema','Gema','gema|diamante|cristal|joya|rubi|rubí|esmeralda|zafiro','#4fc3ff #ff4d4d #4dd964 #b06bff','shine',k=>{const{P,c,v}=k,w=v(3);
 P([[9-w,6],[23+w,6],[29,13],[16,28],[3,13]],c);P([[9-w,6],[23+w,6],[20,13],[12,13]],tone(c,.45));P([[12,13],[20,13],[16,28]],tone(c,.2));P([[20,13],[29,13],[16,28]],tone(c,-.25))});
add('Cosas','corazon','Corazón','corazon|corazón|vida|amor','#ff4d4d #f2a9c9 #b06bff #4fc3ff','pulse',k=>{const{E,P,c,face}=k;
 E(10.5,12,7,7,c);E(21.5,12,7,7,c);P([[4,14],[28,14],[16,28]],c);E(9,10,2,2,tone(c,.6));face(16,15)});
add('Cosas','llave','Llave','llave','#ffcf33 #c9d2e3 #c68642','shine',k=>{const{E,L,c,v}=k;
 E(10,10,7,7,c);E(10,10,3,3,null);L(14,14,26,26,3,c);L(22,22,26,18,2.6,c);if(v(2))L(25,25,29,21,2.6,c);else L(19,19,22,16,2.6,c)});
add('Cosas','cofre','Cofre del tesoro','cofre|baul|baúl|tesoro|chest','#8a5a2b #a32638 #2a5ccc','shine',k=>{const{R,E,c}=k;
 E(16,13,13,8,tone(c,.12));R(3,13,26,14,c);R(3,13,26,2,GOLD);R(7,6,3,21,GOLD);R(22,6,3,21,GOLD);R(3,25,26,2,tone(c,-.35));R(13,13,6,7,GOLD);R(15,15,2,3,OUT)});
add('Cosas','bomba','Bomba','bomba|tnt|explosivo','#3a3546 #a32638 #2a5ccc','flicker',k=>{const{E,R,L,star,c,t,face}=k;
 E(15,19,10,10,c);R(17,6,7,6,METAL);L(21,7,26,4,1.6,WOOD);star(27,4,t<.5?4:3,1.5,t<.5?GOLD:'#ff9a3c');E(11,15,2.2,2.2,tone(c,.45));face(15,20)});
add('Cosas','libro','Libro','libro|grimorio','#a32638 #2a5ccc #1f8a4c #5b2a8c','float',k=>{const{R,star,E,c,v}=k;
 R(7,4,20,24,c);R(9,26,19,3,WHITE);R(5,4,3,24,tone(c,-.3));R(10,7,14,1,GOLD);R(10,22,14,1,GOLD);if(v(2))star(17,15,6,2.6,GOLD);else E(17,15,4,4,GOLD)});
add('Cosas','corona','Corona','corona|rey|reina','#ffcf33 #c9d2e3 #c68642','shine',k=>{const{P,R,E,c,v}=k,h=v(3);
 P([[4,10-h],[10,16],[16,7-h],[22,16],[28,10-h],[26,25],[6,25]],c);R(6,22,20,4,tone(c,-.2));E(16,19,2.4,2.4,'#ff4d4d');E(10,20,1.6,1.6,'#4fc3ff');E(22,20,1.6,1.6,'#4fc3ff')});

add('Comida','manzana','Manzana','manzana|fruta','#ff4d4d #4dd964 #ffcf33','float',k=>{const{E,L,P,c,face}=k;
 E(12,18,8,10,c);E(20,18,8,10,c);L(16,10,18,4,1.6,WOOD);P([[18,7],[24,3],[25,7],[20,9]],'#1f8a4c');E(9,15,1.8,2.6,tone(c,.55));face(16,18)});
add('Comida','pizza','Pizza','pizza','#ffcf33 #fff3a0 #ff9a3c','float',k=>{const{P,L,E,c,r,face}=k;
 P([[4,8],[28,8],[16,29]],c);L(4,7,28,7,4,'#c68642');for(const[x,y]of[[11,13],[20,14],[16,21]])E(x+r()*2-1,y+r()*2-1,2.4,2.4,'#c0392b');face(16,16)});
add('Comida','helado','Helado','helado|nieve de|cono','#f2a9c9 #8fdcc2 #fff3a0 #b06bff','float',k=>{const{P,E,L,c,v,face}=k;
 P([[9,17],[23,17],[16,30]],'#d99a4e');L(11,18,19,26,1,'#a56b2b');L(21,18,13,26,1,'#a56b2b');E(16,14,8,7,c);if(v(2))E(16,8,5,5,tone(c,.4));E(16,4,2,2,'#ff4d4d');face(16,14)});
add('Comida','hamburguesa','Hamburguesa','hamburguesa|burger','#d99a4e #c68642 #ffcf7a','float',k=>{const{E,R,P,c,face}=k;
 E(16,13,12,8,c);R(3,13,26,8,null);R(4,14,24,3,'#4dd964');P([[5,16],[27,16],[20,19],[16,22],[12,19]],GOLD);R(4,19,24,4,'#6b3f22');R(5,23,22,5,c);for(const[x,y]of[[11,9],[17,7],[22,10]])R(x,y,2,1,WHITE);face(16,11)});

add('Naturaleza','flor','Flor','flor|rosa|girasol|tulipan|tulipán','#f2a9c9 #ffcf33 #ff4d4d #b06bff #4fc3ff','sway',k=>{const{E,L,P,c,v,face}=k,n=5+v(3),a0=v(10)/10;
 L(16,14,16,30,2,'#1f8a4c');P([[16,25],[8,21],[10,26]],'#4dd964');P([[16,23],[24,19],[22,24]],'#4dd964');
 for(let i=0;i<n;i++){const a=a0+i*6.283/n;E(16+Math.cos(a)*6.5,11+Math.sin(a)*6.5,4.2,4.2,c)}E(16,11,4,4,c===GOLD?'#8a5a2b':GOLD);face(16,11)});
add('Naturaleza','arbol','Árbol','arbol|árbol|pino|bosque','#1f8a4c #4dd964 #f2a9c9 #ff9a3c','sway',k=>{const{R,E,P,c,v,r,face}=k;
 R(14,19,4,11,WOOD);if(v(3)===2){P([[16,2],[25,13],[7,13]],c);P([[16,7],[27,20],[5,20]],c);P([[16,13],[28,25],[4,25]],c)}else{E(16,11,10,9,c);E(9,16,6,5,c);E(23,16,6,5,c);for(let i=0;i<5;i++)E(8+r()*16,6+r()*12,1.2,1.2,tone(c,.35))}face(16,13)});
add('Naturaleza','cactus','Cactus','cactus','#1f8a4c #4dd964 #8fdcc2','sway',k=>{const{R,E,c,v,face}=k;
 R(12,7,8,21,c);E(16,7,4,4,c);const y=12+v(5);R(5,y,3,8,c);E(6.5,y,1.5,2,c);R(5,y+6,8,3,c);R(24,y-3,3,8,c);E(25.5,y-3,1.5,2,c);R(19,y+3,8,3,c);R(8,27,16,3,'#c0663a');E(16,4,2,2,'#f2a9c9');face(16,15)});
add('Naturaleza','hongo','Hongo','hongo|seta|champiñon|champiñón','#ff4d4d #b06bff #ff9a3c #4fc3ff','pulse',k=>{const{E,R,c,r,face}=k;
 E(16,15,13,11,c);R(2,16,28,12,null);R(11,16,10,12,'#f3e3c3');E(16,27,5,2.5,'#f3e3c3');for(const[x,y]of[[10,10],[20,8],[24,13]])E(x+r()*2-1,y+r()-.5,2,2,WHITE);face(16,22)});
add('Naturaleza','nube','Nube','nube','#e8f1ff #c9d2e3 #f2d9ea','float',k=>{const{E,R,c,v,face}=k,w=v(3);
 E(10,19,7,6,c);E(17,14,8+w/2,8,c);E(24,19,6,6,c);R(10,19,14,6,c);face(17,19)});
add('Naturaleza','sol','Sol','sol\\b|solecito|verano','#ffcf33 #ff9a3c #fff3a0','spinray',k=>{const{E,L,c,t,face}=k;
 for(let i=0;i<8;i++){const a=(i+t)*.7854;L(16+Math.cos(a)*10,16+Math.sin(a)*10,16+Math.cos(a)*14,16+Math.sin(a)*14,2,'#ff9a3c')}E(16,16,8,8,c);face(16,16)});
add('Naturaleza','luna','Luna','luna|noche','#fff3a0 #c9d2e3 #f2a9c9','float',k=>{const{E,c,face}=k;E(15,16,12,12,c);E(22,12,10,10,null);E(8,19,1.6,1.6,tone(c,-.2));E(13,25,1.2,1.2,tone(c,-.2));face(10,15)});
add('Naturaleza','estrella','Estrella','estrella|star','#ffcf33 #4fc3ff #f2a9c9 #8fdcc2','pulse',k=>{const{star,E,c,v,face}=k;star(16,17,14,6+v(3),c);E(13,13,1.4,1.4,WHITE);face(16,17)});
add('Naturaleza','fuego','Fuego','fuego|llama|fogata|antorcha','#ff9a3c #4fc3ff #4dd964 #b06bff','flicker',k=>{const{P,E,c,t,face}=k,f=n=>Math.sin((t+n)*6.283)*2;
 E(16,22,9,8,tone(c,-.2));P([[7,21],[8+f(.1),9],[13,16],[16+f(0),2],[20,13],[25+f(.6),7],[25,21]],tone(c,-.2));E(16,23,6,6,c);P([[10,22],[16+f(.3),9],[22,22]],c);E(16,25,3.5,3.5,tone(c,.65));P([[13,24],[16+f(.7)/2,17],[19,24]],tone(c,.65));face(16,23)});
add('Naturaleza','gota','Gota de agua','gota|agua|lluvia|lagrima','#4fc3ff #8fdcc2 #6aaeea','float',k=>{const{E,P,c,face}=k;E(16,20,9,9,c);P([[16,2],[24.5,17],[7.5,17]],c);E(12,19,1.8,3,WHITE);face(17,21)});
add('Naturaleza','roca','Roca','roca|piedra|mineral','#8d8a99 #a07a5a #6a7a8c','shine',k=>{const{P,E,c,r}=k;
 P([[3,26],[5,16+r()*4],[11,9+r()*3],[20,7+r()*4],[27,15],[29,26],[22,28],[9,28]],c);P([[11,12],[19,10],[17,18],[10,19]],tone(c,.25));const o=['#4fc3ff','#ffcf33','#b06bff'][Math.floor(r()*3)];E(21,19,2,2,o);E(10,23,1.6,1.6,o)});

add('Personajes','persona','Personaje','persona|personaje|heroe|héroe|niño|niña|chico|chica|muñeco|mono\\b|guerrero','#2a5ccc #a32638 #1f8a4c #5b2a8c #ff9a3c','walk',k=>{const{R,E,c,v,t,r}=k,h=['#4a2f1b','#2f2b38','#ffcf33','#a32638'][v(4)],s=[0,1,0,-1][Math.floor(t*4)%4];
 E(16,9,7,7,SKIN);E(16,6,7.5,4.5,h);R(9,6,2,7,h);R(21,6,2,5,h);R(13,9,2,2,OUT);R(18,9,2,2,OUT);R(14,13,4,1,'#c0663a');
 R(11,16,10,8,c);R(8,16+s,3,7,c);R(21,16-s,3,7,c);R(8,23+s,3,2,SKIN);R(21,23-s,3,2,SKIN);R(11,24,4,5-Math.max(0,s),'#3a3546');R(17,24,4,5+Math.min(0,s),'#3a3546');R(10,29-Math.max(0,s),5,2,WOOD);R(17,29+Math.min(0,s),5,2,WOOD)});
add('Personajes','fantasma','Fantasma','fantasma|ghost|espiritu','#e8f1ff #8fdcc2 #f2a9c9 #b06bff','float',k=>{const{E,R,c,t}=k,o=t<.5?0:1;
 E(16,13,10,10,c);R(6,13,20,13,c);for(let i=0;i<4;i++)E(8.5+i*5+o,26,2.6,3,i%2?null:c);E(12,13,2.2,3,OUT);E(20,13,2.2,3,OUT);E(16,20,2,2.4,OUT)});
add('Personajes','slime','Slime','slime|baba|gelatina|limo','#4dd964 #4fc3ff #f2a9c9 #b06bff','squash',k=>{const{E,R,c,t}=k,s=Math.sin(t*6.283)*2;
 E(16,27,13+s,13-s,c);R(0,28,32,4,null);E(10,20+s,2.4,2.4,tone(c,.6));R(11,21+s/2,3,4,OUT);R(19,21+s/2,3,4,OUT);R(11,21+s/2,1,1,WHITE);R(19,21+s/2,1,1,WHITE)});
add('Personajes','gato','Gato','gato|gatito|michi|cat\\b','#ff9a3c #9aa0ab #3a3546 #f3e3c3','float',k=>{const{E,P,L,R,c}=k;
 P([[6,14],[6,2],[15,8]],c);P([[26,14],[26,2],[17,8]],c);P([[8,10],[8,5],[12,8]],'#f2a9c9');P([[24,10],[24,5],[20,8]],'#f2a9c9');E(16,16,11,10,c);E(16,28,8,5,c);
 R(10,13,3,4,OUT);R(19,13,3,4,OUT);R(10,13,1,1,WHITE);R(19,13,1,1,WHITE);R(15,19,2,2,'#e0559a');L(3,19,10,20,.8,OUT);L(29,19,22,20,.8,OUT)});
add('Personajes','perro','Perro','perro|perrito|cachorro|dog','#c68642 #8a5a2b #f3e3c3 #9aa0ab','float',k=>{const{E,R,c}=k;
 E(16,15,10,10,c);E(6,15,4,8,tone(c,-.35));E(26,15,4,8,tone(c,-.35));E(16,28,8,5,c);E(16,20,6,5,tone(c,.45));R(10,12,3,3,OUT);R(19,12,3,3,OUT);E(16,18,2.5,2,OUT);R(14,22,4,3,'#ff6a8a')});
add('Personajes','pez','Pez','pez|pescado|fish','#ff9a3c #4fc3ff #f2a9c9 #4dd964','sway',k=>{const{E,P,R,L,c}=k;
 P([[22,16],[30,8],[30,24]],tone(c,-.2));P([[11,11],[17,4],[21,11]],tone(c,-.2));E(14,16,12,8,c);L(17,10,17,22,2,tone(c,.4));R(6,13,3,3,WHITE);R(7,14,2,2,OUT);R(3,19,4,1,OUT)});
add('Personajes','calavera','Calavera','calavera|craneo|cráneo|esqueleto|skull','#e8e4d8 #c9d2e3 #8fdcc2','float',k=>{const{E,R,P,c}=k;
 E(16,14,12,11,c);R(9,20,14,8,c);E(11,15,3.4,4,OUT);E(21,15,3.4,4,OUT);P([[16,18],[18,22],[14,22]],OUT);for(const x of[12,15.5,19])R(x,25,1.2,3,OUT)});

add('Vehículos y lugares','cohete','Cohete','cohete|nave|rocket','#e8f1ff #ff6a4d #8fdcc2','flicker',k=>{const{E,P,c,t}=k,f=t<.5?0:2;
 P([[10,15],[3,24],[10,23]],'#ff4d4d');P([[22,15],[29,24],[22,23]],'#ff4d4d');P([[12,23],[20,23],[16,31-f]],'#ff9a3c');P([[14,23],[18,23],[16,27+f/2]],GOLD);E(16,14,7,12,c);P([[10,9],[16,1],[22,9]],'#ff4d4d');E(16,13,3.6,3.6,METAL);E(16,13,2.4,2.4,'#4fc3ff')});
add('Vehículos y lugares','carro','Carro','carro|auto\\b|coche','#ff4d4d #2a5ccc #ffcf33 #1f8a4c','bounce',k=>{const{R,P,E,c}=k;
 P([[8,17],[11,9],[21,9],[26,17]],c);P([[11,16],[13,11],[16,11],[16,16]],'#bfe4f5');P([[18,16],[18,11],[20,11],[23,16]],'#bfe4f5');R(2,16,28,8,c);R(27,18,3,3,GOLD);R(2,18,2,3,'#a32638');for(const x of[9,23]){E(x,24,4.5,4.5,'#2f2b38');E(x,24,1.8,1.8,METAL)}});
add('Vehículos y lugares','casa','Casa','casa|cabaña|hogar','#f3e3c3 #8fdcc2 #f2a9c9 #9ec5ff','flicker',k=>{const{R,P,c,t,v}=k,roof=['#a32638','#2a5ccc','#5b2a8c'][v(3)];
 R(21,4,4,8,'#8d8a99');R(6,14,20,15,c);P([[2,16],[16,3],[30,16]],roof);R(14,20,6,9,WOOD);R(18,24,1,2,GOLD);R(8,18,5,5,t<.5?'#fff3a0':GOLD);R(10,18,1,5,WOOD);R(8,20,5,1,WOOD);R(21,18,4,5,'#4fc3ff')});

const COLORS=[['dorad|oro','#ffcf33'],['platead|plata','#c9d2e3'],['rojo|roja|lava|sangre','#ff4d4d'],['azul|hielo|helad[oa]s? de','#4fc3ff'],['verde|venen|toxic|tóxic','#4dd964'],['amarill','#ffe14d'],['naranja|anaranjad','#ff9a3c'],['morad|violeta|purpura|púrpura','#b06bff'],['rosa(d[oa])?\\b|rosita','#f2a9c9'],['negr|oscur','#3a3546'],['blanc','#f4f2fa'],['cafe claro|marron|marrón|madera','#8a5a2b'],['gris|hierro|metal','#9aa0ab'],['celeste|cian','#8fe3ff']];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

function parse(text){
  const raw=text.toLowerCase(),n=norm(text);let item=null,at=1e9;
  for(const it of T){const m=it.re.exec(raw)||it.re.exec(n);if(m&&m.index<at){item=it;at=m.index}}
  if(!item)return null;
  let color=null;
  for(const[w,h]of COLORS){const re=new RegExp('\\b('+w+')'),m=re.exec(n);if(!m)continue;
    if(item.re.test(m[0]))continue;color=h;break}
  return{item,color,face:/\b(cara|carita|ojos|kawaii|feliz|tiern)/.test(n),anim:/\b(animad|animacion|moviendo|brillando|girando|caminando|saltando)/.test(n)};
}

/* pinta un cuadro: devuelve una matriz S×S de colores o null */
function paint(spec,seed,t,anim,S){
  const it=spec.item,B=new Array(S*S).fill(null),s=32/S,r=rng(seed),R0=rng(seed^0x5f37);
  const c=spec.color||it.cols[spec.ci%it.cols.length];
  const type=anim?it.anim:null,wave=Math.sin(t*6.283);
  let dy=0,sx=1,sy=1,shear=0;
  if(type==='float'||type==='steam'&&false)dy=Math.round(wave*1.4);
  if(type==='bounce')dy=t%.5<.25?0:-1;
  if(type==='pulse'){sx=sy=1-.09*(1-Math.cos(t*6.283))/2}
  if(type==='sway')shear=wave*.07;
  const inShape=test=>col=>{for(let j=0;j<S;j++)for(let i=0;i<S;i++){
    let x=(i+.5)*s,y=(j+.5)*s-dy;x=16+(x-16)/sx;y=30+(y-30)/sy;x-=shear*(30-y);
    if(test(x,y))B[j*S+i]=col}};
  const k={c,t,r:R0,v:n=>Math.floor(r()*n),
    R:(x,y,w,h,col)=>inShape((a,b)=>a>=x&&a<x+w&&b>=y&&b<y+h)(col),
    E:(cx,cy,rx,ry,col)=>inShape((a,b)=>((a-cx)/rx)**2+((b-cy)/ry)**2<=1)(col),
    P:(p,col)=>inShape((a,b)=>{let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>b)!==(yj>b)&&a<(xj-xi)*(b-yi)/(yj-yi)+xi)ins=!ins}return ins})(col),
    L:(x0,y0,x1,y1,w,col)=>{const dx=x1-x0,dy_=y1-y0,l2=dx*dx+dy_*dy_||1,h=Math.max(w/2,s*.6);inShape((a,b)=>{const q=Math.max(0,Math.min(1,((a-x0)*dx+(b-y0)*dy_)/l2));return Math.hypot(a-x0-q*dx,b-y0-q*dy_)<=h})(col)},
    star:(cx,cy,o,i,col)=>k.P(Array.from({length:10},(_,n)=>{const a=-1.5708+n*.6283,d=n%2?i:o;return[cx+Math.cos(a)*d,cy+Math.sin(a)*d]}),col),
    face:(x,y)=>{if(!spec.face)return;k.R(x-4,y-2,2,3,OUT);k.R(x+2,y-2,2,3,OUT);k.R(x-2,y+2,4,1,OUT);k.R(x-6,y+1,2,1,'#ff7a9a');k.R(x+4,y+1,2,1,'#ff7a9a')}};
  it.draw(k);
  /* luz arriba a la izquierda, sombra abajo a la derecha y contorno */
  const at=(x,y)=>x<0||y<0||x>=S||y>=S?null:B[y*S+x],d=Math.max(1,Math.round(S/32)),O=B.slice();
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const col=B[y*S+x];if(!col||col===OUT)continue;
    if(!at(x+d,y+d)||!at(x,y+d))O[y*S+x]=tone(col,-.25);else if(!at(x-d,y-d)||!at(x,y-d))O[y*S+x]=tone(col,.3)}
  if(type==='shine'){const p=Math.round(t*S*2.6)-S*.3;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=x+y-p;if(O[y*S+x]&&q>=0&&q<Math.max(2,S/11))O[y*S+x]=tone(O[y*S+x],.7)}}
  const F=O.slice();
  for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(!O[y*S+x]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const n=x+a,m=y+b;return n>=0&&m>=0&&n<S&&m<S&&O[m*S+n]}))F[y*S+x]=OUT;
  return F;
}
function canvas(px,S){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');px.forEach((col,i)=>{if(col){x.fillStyle=col;x.fillRect(i%S,Math.floor(i/S),1,1)}});return c}
const FRAMES={float:4,bounce:4,pulse:6,sway:4,shine:8,flicker:4,steam:4,bubble:6,spin:8,spinray:4,walk:4,squash:6};
const FPS={shine:10,spin:10,flicker:8,walk:6};
function render(spec,seed,anim,S){
  const n=anim?FRAMES[spec.item.anim]||4:1;
  return{fps:FPS[spec.item.anim]||6,frames:Array.from({length:n},(_,i)=>canvas(paint(spec,seed,i/n,anim,S),S))};
}
window.GRDraw={items:T,parse,render};
})();
