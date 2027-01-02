#!/usr/bin/env node
/* Game Resources Creator: conector MCP. Codex o Claude hablan con este programa (stdio)
   y la página abierta en el navegador se conecta a él en 127.0.0.1. Sin librerías. */
'use strict';
const http = require('http');
const PORTS = [47800, 47801, 47802, 47803];
const ORIGINS = /^(https:\/\/mogollondaniel571-ops\.github\.io|https:\/\/stickman-workshop-studio\.pages\.dev|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const log = (...a) => process.stderr.write(a.join(' ') + '\n');
let pages = [], seq = 0, port = 0;
const pending = new Map();

const server = http.createServer((req, res) => {
  const origin = req.headers.origin || '';
  /* solo tu app: nada de otras páginas ni de otros nombres de equipo */
  if (req.headers.host !== '127.0.0.1:' + port || !ORIGINS.test(origin)) { res.writeHead(403); return res.end(); }
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Private-Network': 'true', Vary: 'Origin' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/ping') { res.writeHead(200, cors); return res.end('grc'); }
  if (url.pathname === '/events') {
    res.writeHead(200, Object.assign({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' }, cors));
    res.write(':ok\n\n');
    const page = { res, tool: url.searchParams.get('tool'), tab: url.searchParams.get('tab') };
    pages.push(page);
    const beat = setInterval(() => res.write(':.\n\n'), 20000);
    req.on('close', () => { clearInterval(beat); pages = pages.filter((p) => p !== page); });
    return;
  }
  if (url.pathname === '/result' && req.method === 'POST') {
    let body = '';
    req.on('data', (d) => { body += d; if (body.length > 8e6) req.destroy(); });
    req.on('end', () => {
      try { const m = JSON.parse(body); const w = pending.get(m.id); if (w) { pending.delete(m.id); w(m); } } catch (_) {}
      res.writeHead(204, cors); res.end();
    });
    return;
  }
  res.writeHead(404, cors); res.end();
});
let pi = 0;
server.on('error', (e) => { if (e.code === 'EADDRINUSE' && ++pi < PORTS.length) listen(); else log('No pude abrir el puerto:', e.message); });
function listen() { port = PORTS[pi]; server.listen(port, '127.0.0.1'); }
listen();

const NAMES = { animador: 'Animador', modelador: 'Modelador 3D', sprites: 'Sprites', particulas: 'Partículas', fuentes: 'Fuentes' };
const last = (tool) => [...pages].reverse().find((p) => !tool || p.tool === tool);
function ask(page, cmd, args) {
  return new Promise((done) => {
    const id = ++seq;
    const t = setTimeout(() => { pending.delete(id); done({ ok: false, error: 'La app no respondió. Revisa que la pestaña siga abierta.' }); }, 20000);
    pending.set(id, (m) => { clearTimeout(t); done(m); });
    page.res.write('data: ' + JSON.stringify({ id, cmd, args }) + '\n\n');
  });
}
const NOPAGE = 'La app no está conectada. Pide a la persona que abra Game Resources Creator (en cualquier herramienta), toque el botón «🔌 IA» y pulse «Conectar».';

const vec = (d) => ({ type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3, description: d });
const obj = (properties, required) => ({ type: 'object', properties, required: required || [] });
const color = { type: 'string', description: 'Color #rrggbb' };
const textura = { type: 'string', enum: ['madera', 'piedra', 'ladrillo', 'metal', 'oro', 'pasto', 'tierra', 'arena', 'agua', 'vidrio', 'lava', 'tela', 'cuero', 'camo', 'brillante', 'metalico', 'rocoso', 'plastico', 'granito', 'suave', 'gelatina', 'neon', 'marmol', 'galaxia', 'escamas', 'panal', 'circuito', 'carbono', 'oxido', 'tachones', 'holo', 'peluche', 'ninguna'], description: 'Textura del objeto' };
const num = (d) => (d ? { type: 'number', description: d } : { type: 'number' });
const str = (d) => (d ? { type: 'string', description: d } : { type: 'string' });
const bool = (d) => (d ? { type: 'boolean', description: d } : { type: 'boolean' });
const lista = (d, items, max) => ({ type: 'array', description: d, items, maxItems: max || 100 });
const de = (values, d) => ({ type: 'string', enum: values, description: d });
const ids = { type: 'array', items: { type: 'integer' }, description: 'ids de las piezas (ver estado)' };
const personaje = { type: 'integer', description: 'id de cualquier pieza del personaje (solo si hay varios)' };
const TOOLS = [
  { name: 'estado', description: 'Qué herramienta está abierta y qué hay en ella (objetos, sprite, cuadros de la animación, capas de partículas o letras). Úsalo primero.', inputSchema: obj({}) },
  { name: 'ir_a', description: 'Cambia la app a otra herramienta.', inputSchema: obj({ herramienta: { type: 'string', enum: Object.keys(NAMES) } }, ['herramienta']) },
  { name: 'modelo_agregar', page: 'modelador', description: 'Modelador 3D: agrega uno o muchos objetos de una vez. Y es hacia arriba, el suelo está en y=0, +Z es el frente. Cada forma mide 1 antes de aplicar tamano.', inputSchema: obj({ objetos: { type: 'array', minItems: 1, maxItems: 60, items: obj({ forma: { type: 'string', enum: ['cube', 'sphere', 'cyl', 'pyr', 'rcube', 'cone', 'torus', 'capsule', 'wedge'] }, posicion: vec('Centro [x,y,z]'), tamano: vec('[ancho,alto,fondo]'), rotacion: vec('Grados [x,y,z]'), color, textura, redondeado: { type: 'number', description: '0 a 1' } }, ['forma']) } }, ['objetos']) },
  { name: 'modelo_editar', page: 'modelador', description: 'Modelador 3D: mueve, pinta o borra un objeto por su id (ver estado).', inputSchema: obj({ id: { type: 'integer' }, posicion: vec('Nuevo centro'), color, textura, borrar: { type: 'boolean' } }, ['id']) },
  { name: 'modelo_vaciar', page: 'modelador', description: 'Modelador 3D: borra todos los objetos (se puede deshacer). Solo si la persona lo pide.', inputSchema: obj({}) },
  { name: 'modelo_foto', page: 'modelador', description: 'Modelador 3D: devuelve una imagen del modelo para revisar cómo quedó.', inputSchema: obj({ vista: { type: 'string', enum: ['3d', 'frente', 'lado', 'atras', 'arriba'] } }) },
  { name: 'sprite_dibujar', page: 'sprites', description: 'Sprites: dibuja pixel art. filas es una lista de textos (una fila de píxeles cada uno); cada letra es un color de la paleta y "." es transparente. El lienzo es cuadrado: 8, 16, 32, 64 o 128.', inputSchema: obj({ filas: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 128 }, paleta: { type: 'object', additionalProperties: { type: 'string' }, description: 'letra -> #rrggbb' }, frame_nuevo: { type: 'boolean', description: 'true para agregar un frame de animación en vez de reemplazar el actual' } }, ['filas', 'paleta']) },
  { name: 'sprite_ver', page: 'sprites', description: 'Sprites: devuelve la imagen del frame actual.', inputSchema: obj({}) },
  { name: 'sprite_a_3d', page: 'sprites', description: 'Convierte el frame actual de Sprites en un modelo 3D con capas de grosor y abre el Modelador.', inputSchema: obj({ capas: { type: 'integer', minimum: 1, maximum: 16 }, estilo: { type: 'string', enum: ['plano', 'inflado'] } }) },
  { name: 'modelo_generar', page: 'modelador', description: 'Modelador 3D: crea modelos ya hechos y detallados a partir de un pedido corto en español (ej. "dos árboles", "una espada roja grande", "cofre roto"). Hay: espada, hacha, martillo, pico, escudo, pistola, cofre, puerta, mesa, silla, cama, lámpara, árbol, pino, roca, cristal, hongo, casa, torre, cerca y más.', inputSchema: obj({ pedido: { type: 'string' }, variante: { type: 'integer', minimum: 1, maximum: 3 } }, ['pedido']) },
  { name: 'modelo_organizar', page: 'modelador', description: 'Modelador 3D: mueve, gira, escala (alrededor del centro del conjunto), duplica, agrupa o nombra piezas.', inputSchema: obj({ ids, mover: vec('Desplazamiento [x,y,z]'), girar: vec('Grados [x,y,z]'), escalar: { description: 'Número o [x,y,z]' }, duplicar: { type: 'boolean' }, agrupar: { type: 'string', description: 'Nombre del grupo' }, nombre: { type: 'string', description: 'Nombre de la pieza (si es una sola)' } }, ['ids']) },
  { name: 'rig_agregar', page: 'modelador', description: 'Agrega un muñeco de Roblox R6 o R15 listo para animar.', inputSchema: obj({ tipo: { type: 'string', enum: ['R6', 'R15'] } }, ['tipo']) },
  { name: 'rig_auto', page: 'modelador', description: 'Pone huesos automáticamente a un modelo de 2 o más piezas.', inputSchema: obj({ ids }) },
  { name: 'rig_ver', page: 'modelador', description: 'Huesos (nombre y posición) y animaciones de un personaje. Úsalo antes de animar.', inputSchema: obj({ personaje }) },
  { name: 'animacion_crear', page: 'modelador', description: 'Crea (o reemplaza) una animación con claves. El personaje mira a +Z; su lado derecho está en -X. giro = grados [x,y,z] desde la pose inicial, relativo al hueso padre: X negativo lleva un brazo o pierna hacia adelante; Z negativo separa el brazo derecho del cuerpo y Z positivo el izquierdo; Y gira sobre sí mismo. El hueso que no aparezca en una clave queda en pose inicial. Para bucles, repite al final la primera clave. Revisa el resultado con animacion_ver.', inputSchema: obj({ personaje, nombre: { type: 'string' }, duracion: { type: 'number', description: 'Segundos' }, bucle: { type: 'boolean' }, claves: { type: 'array', minItems: 1, maxItems: 120, items: obj({ segundo: { type: 'number' }, flujo: { type: 'string', enum: ['suave', 'parejo', 'rebote', 'elastico', 'se_pasa', 'de_golpe'] }, huesos: { type: 'object', description: 'nombre del hueso -> {giro:[x,y,z], mover:[x,y,z]}', additionalProperties: obj({ giro: vec('Grados'), mover: vec('Desplazamiento') }) } }, ['segundo', 'huesos']) } }, ['nombre', 'claves']) },
  { name: 'animacion_ver', page: 'modelador', description: 'Foto del personaje en un segundo de su animación.', inputSchema: obj({ personaje, nombre: { type: 'string' }, segundo: { type: 'number' }, vista: { type: 'string', enum: ['3d', 'frente', 'lado', 'atras', 'arriba'] } }) },
  { name: 'animacion_script', page: 'modelador', description: 'Devuelve el script Luau que mete la animación en Roblox Studio (se ejecuta con el Rig seleccionado).', inputSchema: obj({ personaje, nombre: { type: 'string' } }) },
  { name: 'equipar', page: 'modelador', description: 'Pega un objeto (sus piezas) a un personaje para que lo siga.', inputSchema: obj({ ids, parte: { type: 'string', description: 'mano_derecha, mano_izquierda, cabeza, espalda, cintura o nombre de un hueso' }, personaje }, ['ids', 'parte']) },
  { name: 'equipar_script', page: 'modelador', description: 'Script Luau para pegar ese objeto equipado al Rig en Roblox Studio.', inputSchema: obj({ ids }, ['ids']) },
  { name: 'mochila_guardar', page: 'modelador', description: 'Guarda en la Mochila las piezas indicadas (o todo), con sus animaciones.', inputSchema: obj({ nombre: { type: 'string' }, ids }) },
  { name: 'exportar_glb', page: 'modelador', description: 'Descarga un .glb con las piezas indicadas (o todo).', inputSchema: obj({ nombre: { type: 'string' }, ids }) },
  { name: 'sala_probar', page: 'modelador', description: 'Abre (o cierra) la sala para que la persona pruebe el juego.', inputSchema: obj({ cerrar: { type: 'boolean' } }) },
  /* Animador 2D */
  { name: 'anim_palito', page: 'animador', description: 'Animador: crea un proyecto nuevo (no borra el actual) con un muñeco de palitos de lado, armado con huesos para que la persona pueda retocarlo. Con «accion» ya sale animado. Lienzo 640x360.', inputSchema: obj({ nombre: str(''), accion: de(['caminar', 'correr', 'saltar', 'saludar', 'golpe', 'patada', 'bailar', 'celebrar', 'quieto'], 'Movimiento ya hecho'), segundos: num('Duración de una vuelta'), fps: num('4 a 24'), color: color, grosor: num('3 a 24'), fondo: str('Color de fondo #rrggbb (opcional)') }) },
  { name: 'anim_accion', page: 'animador', description: 'Animador: cambia la animación del muñeco creado con anim_palito.', inputSchema: obj({ accion: de(['caminar', 'correr', 'saltar', 'saludar', 'golpe', 'patada', 'bailar', 'celebrar', 'quieto'], 'Movimiento ya hecho'), segundos: num(''), fps: num(''), repeticiones: num('Solo para saltar, golpe y patada') }, ['accion']) },
  { name: 'anim_poses', page: 'animador', description: 'Animador: anima el muñeco de anim_palito con tus propias poses. Ángulos en grados medidos desde «colgando hacia abajo»; positivo = hacia adelante (derecha). codo dobla el antebrazo hacia adelante; rodilla dobla la pierna hacia atrás. torso y cabeza: positivo = inclinarse adelante. salto = píxeles sobre el suelo, avance = píxeles a la derecha. Lo que no pongas se queda como en la clave anterior.', inputSchema: obj({ fps: num(''), claves: lista('Poses en orden', obj({ segundo: num(''), torso: num(''), cabeza: num(''), brazo_der: num(''), codo_der: num(''), brazo_izq: num(''), codo_izq: num(''), pierna_der: num(''), rodilla_der: num(''), pierna_izq: num(''), rodilla_izq: num(''), salto: num(''), avance: num('') }, ['segundo']), 60) }, ['claves']) },
  { name: 'anim_posar', page: 'animador', description: 'Animador: mueve y gira capas (o el primer grupo) de cualquier proyecto en ciertos cuadros; los cuadros de en medio se calculan solos.', inputSchema: obj({ claves: lista('Claves', obj({ cuadro: num('Desde 1'), capas: { type: 'object', description: 'nombre de la capa -> {x, y, giro (grados), pivote:[x,y]}', additionalProperties: obj({ x: num(''), y: num(''), giro: num(''), pivote: lista('[x,y] del punto de giro', num(''), 2) }) }, grupo: obj({ x: num(''), y: num(''), giro: num('') }) }, ['cuadro']), 60), interpolar: bool('false para cambios de golpe') }, ['claves']) },
  { name: 'anim_dibujar', page: 'animador', description: 'Animador: dibuja formas en una capa (la crea si no existe). Coordenadas en píxeles del lienzo (ver estado), y hacia abajo.', inputSchema: obj({ capa: str('Nombre de la capa'), cuadro: num('Desde 1; si falta, el actual'), todos: bool('Dibujar en todos los cuadros'), borrar: bool('Vaciar la capa antes'), formas: lista('Formas', obj({ tipo: de(['linea', 'curva', 'poligono', 'circulo', 'elipse', 'rect', 'texto']), puntos: lista('[[x,y],...] para linea, curva y poligono', lista('[x,y]', num(''), 2), 200), x: num(''), y: num(''), radio: num(''), ancho: num(''), alto: num(''), texto: str(''), tamano: num('Tamaño de letra'), color: color, relleno: str('#rrggbb para rellenar'), grosor: num('') }, ['tipo']), 200) }) },
  { name: 'anim_cuadros', page: 'animador', description: 'Animador: agrega, duplica, borra o abre cuadros.', inputSchema: obj({ op: de(['agregar', 'duplicar', 'borrar', 'ir']), cuadro: num('Desde 1; si falta, el actual'), cantidad: num('') }, ['op']) },
  { name: 'anim_efectos', page: 'animador', description: 'Animador: efectos por cuadro (temblor, destello, impacto estilo anime, transición, sostener, cámara lenta o rápida, cámara) y cuadros por segundo.', inputSchema: obj({ cuadro: num(''), cuadros: lista('Varios cuadros', num(''), 240), temblor: num('0, 1 o 2'), destello: bool(''), impacto: num('0 a 3'), transicion: str('fundido, izq, der, arriba, abajo, negro, blanco, iris, zoom, girar, rebote... o ninguna'), duracion_transicion: num('Segundos'), sostener: num('Cuántas veces dura ese cuadro'), velocidad: num('0.25 a 3'), camara: obj({ x: num(''), y: num(''), zoom: num('1 a 5'), quitar: bool('') }), fps: num('1 a 30') }) },
  { name: 'anim_ver', page: 'animador', description: 'Animador: imagen de un cuadro.', inputSchema: obj({ cuadro: num('') }) },
  { name: 'anim_tira', page: 'animador', description: 'Animador: hoja con hasta 12 cuadros numerados, para revisar el movimiento de un vistazo.', inputSchema: obj({}) },
  { name: 'anim_reproducir', page: 'animador', description: 'Animador: reproduce (o detiene) la animación en pantalla.', inputSchema: obj({ parar: bool('') }) },
  { name: 'anim_gif', page: 'animador', description: 'Animador: descarga la animación como GIF.', inputSchema: obj({ nombre: str('') }) },
  /* Partículas */
  { name: 'particulas_crear', page: 'particulas', description: 'Partículas: crea un efecto completo a partir de un pedido en español (ej. "explosión azul grande", "lluvia con rayos") o de un preset.', inputSchema: obj({ pedido: str(''), preset: str('Explosión de gol, Boost, Fuegos artificiales, Fuego, Humo, Chispas, Polvo, Rayos, Magia, Lluvia, Nieve, Confeti, Monedas, Agua'), variante: num('1 a 3'), nombre: str('') }) },
  { name: 'particulas_capa', page: 'particulas', description: 'Partículas: agrega, edita, duplica o borra una capa del efecto (ver ids en estado).', inputSchema: obj({ op: de(['editar', 'agregar', 'duplicar', 'borrar']), id: num(''), ajustes: obj({ nombre: str(''), forma: de(['suave', 'nube', 'chispa', 'anillo', 'estrella', 'cuadrado']), modo: de(['explosion', 'continuo']), cantidad: num(''), duracion: num('Segundos que emite (0 = siempre, en continuo)'), retraso: num(''), vida: num('Segundos'), velocidad: num(''), variacion_velocidad: num('0 a 1'), angulo: num('Grados; -90 = arriba'), apertura: num('0 a 360'), gravedad: num(''), freno: num(''), tamano_inicial: num(''), tamano_final: num(''), color1: color, color2: color, opacidad: num('0 a 1'), mezcla: de(['luz', 'normal']), turbulencia: num(''), ruido: num(''), disolver: num(''), parpadeo: num(''), giro: num(''), rebote: num(''), area: num(''), x: num(''), y: num(''), arcoiris: bool(''), visible: bool('') }) }) },
  { name: 'particulas_global', page: 'particulas', description: 'Partículas: duración del efecto, destello, temblor de cámara, altura del origen, teñir todo de un color o cambiar el nombre.', inputSchema: obj({ duracion: num('0.3 a 8 s'), destello: num('0 a 1'), temblor: num('0 a 30'), altura: num('0 arriba, 1 abajo'), color: color, nombre: str('') }) },
  { name: 'particulas_mutar', page: 'particulas', description: 'Partículas: hace una variación del efecto actual.', inputSchema: obj({ cuanto: num('0.1 a 1.5'), mantener_color: bool('') }) },
  { name: 'particulas_ver', page: 'particulas', description: 'Partículas: imagen con 8 momentos del efecto para revisarlo.', inputSchema: obj({}) },
  { name: 'particulas_exportar', page: 'particulas', description: 'Partículas: descarga el efecto.', inputSchema: obj({ tipo: de(['gif', 'hoja', 'cuadros', 'json']), tamano: num('Píxeles por cuadro'), fps: num(''), transparente: bool(''), nombre: str('') }) },
  /* Fuentes */
  { name: 'fuente_letra', page: 'fuentes', description: 'Fuentes: dibuja una o muchas letras con trazos. Coordenadas: x desde 0 hacia la derecha (una letra mide unos 600 de ancho); y hacia abajo: mayúsculas arriba en 150, minúsculas arriba en 330, línea base 750, colas hasta 950. El grosor lo pone el estilo: solo das la línea central.', inputSchema: obj({ letras: lista('Letras', obj({ letra: str('Un carácter'), ancho: num(''), trazos: lista('Trazos', obj({ puntos: lista('[[x,y],...]', lista('[x,y]', num(''), 2), 200), cerrado: bool(''), suave: num('0 recto, 1 curvo') }, ['puntos']), 40) }, ['letra', 'trazos']), 80), agregar: bool('Sumar trazos en vez de reemplazar') }, ['letras']) },
  { name: 'fuente_leer', page: 'fuentes', description: 'Fuentes: puntos de una letra.', inputSchema: obj({ letra: str('') }, ['letra']) },
  { name: 'fuente_estilo', page: 'fuentes', description: 'Fuentes: estilo de toda la fuente.', inputSchema: obj({ plantilla: de(['grueso', 'fino', 'pixel', 'comic']), grosor: num('16 a 160'), puntas: de(['redondas', 'cuadradas']), color1: color, color2: color, degradado: bool(''), inclinacion: num('-25 a 25'), borde: obj({ ancho: num(''), color: color }), sombra: obj({ distancia: num(''), color: color }) }) },
  { name: 'fuente_espaciado', page: 'fuentes', description: 'Fuentes: ancho y margen de letras, o ajuste entre un par (ej. "AV").', inputSchema: obj({ letras: str('Letras a ajustar'), ancho: num(''), margen: num(''), par: str('2 letras'), ajuste: num('Negativo las acerca') }) },
  { name: 'fuente_limpiar', page: 'fuentes', description: 'Fuentes: vacía letras o restaura las de fábrica.', inputSchema: obj({ letras: str(''), restaurar: bool('') }, ['letras']) },
  { name: 'fuente_ver', page: 'fuentes', description: 'Fuentes: imagen de un texto escrito con la fuente, para revisar.', inputSchema: obj({ texto: str(''), tamano: num('') }) },
  { name: 'fuente_exportar', page: 'fuentes', description: 'Fuentes: descarga la fuente.', inputSchema: obj({ tipo: de(['ttf', 'atlas', 'json']), nombre: str('') }) },
  /* Sprites */
  { name: 'sprite_generar', page: 'sprites', description: 'Sprites: crea un sprite ya hecho desde un pedido corto en español (ej. "moneda animada", "corazón azul"). Reemplaza los frames.', inputSchema: obj({ pedido: str(''), variante: num('1 a 3'), animado: bool(''), tamano: num('') }, ['pedido']) },
  { name: 'sprite_pintar', page: 'sprites', description: 'Sprites: pinta sobre el dibujo actual sin rehacerlo. x,y desde 0 arriba a la izquierda.', inputSchema: obj({ frame: num('Desde 1'), ops: lista('Operaciones en orden', obj({ op: de(['punto', 'linea', 'rect', 'circulo', 'rellenar', 'borrar']), x: num(''), y: num(''), x2: num(''), y2: num(''), radio: num(''), lleno: bool(''), color: color }, ['op', 'x', 'y']), 2000) }, ['ops']) },
  { name: 'sprite_leer', page: 'sprites', description: 'Sprites: devuelve las filas y la paleta de un frame (mismo formato que sprite_dibujar).', inputSchema: obj({ frame: num('') }) },
  { name: 'sprite_frames', page: 'sprites', description: 'Sprites: abre, agrega, duplica o borra frames y cambia la velocidad.', inputSchema: obj({ op: de(['ir', 'agregar', 'duplicar', 'borrar']), frame: num(''), fps: num('1 a 24') }) },
  { name: 'sprite_transformar', page: 'sprites', description: 'Sprites: voltea, gira, mueve, centra, pone contorno o sombra, o cambia un color.', inputSchema: obj({ tipo: de(['espejo_h', 'espejo_v', 'girar', 'mover', 'centrar', 'contorno', 'sombra', 'cambiar_color']), dx: num(''), dy: num(''), color: color, de: color, a: color, frame: num(''), todos: bool('') }, ['tipo']) },
  { name: 'sprite_animar', page: 'sprites', description: 'Sprites: convierte el frame actual en una animación.', inputSchema: obj({ tipo: de(['rebote', 'flotar', 'temblar', 'latido', 'girar', 'aparecer', 'parpadeo']), frames: num('2 a 24'), fps: num('') }, ['tipo']) },
  { name: 'sprite_lienzo', page: 'sprites', description: 'Sprites: cambia el tamaño del lienzo (8, 16, 32, 64, 128) o lo vacía.', inputSchema: obj({ tamano: num(''), vaciar: bool('') }) },
  { name: 'sprite_exportar', page: 'sprites', description: 'Sprites: descarga PNG, GIF u hoja de sprites.', inputSchema: obj({ tipo: de(['png', 'gif', 'hoja']), escala: num('Cuántas veces más grande'), nombre: str('') }) },
  /* Modelador 3D */
  { name: 'modelo_repetir', page: 'modelador', description: 'Modelador 3D: copia piezas en fila (paso) o en círculo (radio).', inputSchema: obj({ ids, cantidad: num('Total, 2 a 30'), paso: vec('Separación entre copias'), radio: num('Si se da, se ponen en círculo') }, ['ids']) },
  { name: 'modelo_espejo', page: 'modelador', description: 'Modelador 3D: crea la copia reflejada de unas piezas (para el otro lado de algo simétrico).', inputSchema: obj({ ids, eje: de(['x', 'z']), centro: num('Dónde está el espejo en ese eje (0 = centro del mundo)'), al_lado: bool('false para dejar la copia en el mismo sitio') }, ['ids']) },
  { name: 'modelo_texto', page: 'modelador', description: 'Modelador 3D: letras en 3D.', inputSchema: obj({ texto: str(''), tamano: num('0.2 a 3'), grosor: num('0.1 a 1'), curva: num('-1 a 1'), color: color, posicion: vec('Centro del suelo del texto') }, ['texto']) },
  { name: 'modelo_pintar_caras', page: 'modelador', description: 'Modelador 3D: pinta solo las caras que miran a un lado.', inputSchema: obj({ id: { type: 'integer' }, lado: de(['arriba', 'abajo', 'frente', 'atras', 'derecha', 'izquierda']), color: color, textura }, ['id', 'lado']) },
  { name: 'modelo_vehiculo', page: 'modelador', description: 'Modelador 3D: convierte piezas en un carro o vehículo volador que se puede manejar en la sala de pruebas (detecta las ruedas).', inputSchema: obj({ ids, tipo: de(['carro', 'volador', 'ninguno']) }, ['ids']) },
  { name: 'modelo_reducir', page: 'modelador', description: 'Modelador 3D: baja los triángulos (Roblox admite hasta 20000 por pieza).', inputSchema: obj({ ids, conservar: num('0.1 a 0.9') }) },
  { name: 'modelo_revisar', page: 'modelador', description: 'Modelador 3D: revisa si el modelo está listo para exportar y puede arreglarlo.', inputSchema: obj({ arreglar: bool('') }) },
  { name: 'modelo_luz', page: 'modelador', description: 'Modelador 3D: pone luces y elige la hora del día.', inputSchema: obj({ agregar: str('farol, techo, foco... (si no existe, la respuesta dice cuáles hay)'), posicion: vec('[x,y,z]'), hora: num('0 a 24') }) },
  { name: 'exportar_obj', page: 'modelador', description: 'Modelador 3D: descarga un .obj de lo visible.', inputSchema: obj({ nombre: str('') }) },
  { name: 'deshacer', description: 'Deshace el último cambio en la herramienta abierta.', inputSchema: obj({}) },
];

async function waitFor(tool, ms) {
  for (let t = 0; t < ms; t += 200) { const p = last(tool); if (p) return p; await new Promise((r) => setTimeout(r, 200)); }
  return null;
}
async function go(tool) {
  if (last(tool)) return last(tool);
  const p = last(); if (!p) return null;
  await ask(p, 'ir_a', { herramienta: tool });
  return waitFor(tool, 12000);
}
async function call(name, args) {
  const def = TOOLS.find((t) => t.name === name);
  if (!def) return fail('No existe esa herramienta.');
  if (!pages.length && !(await waitFor(null, 4000))) return fail(NOPAGE);
  if (name === 'ir_a') return (await go(args.herramienta)) ? text('Abierto: ' + NAMES[args.herramienta]) : fail(NOPAGE);
  const page = def.page ? await go(def.page) : last();
  if (!page) return fail(NOPAGE);
  const r = await ask(page, name, args);
  if (!r.ok) return fail(r.error || 'No se pudo.');
  if (name === 'sprite_a_3d') {
    const m = await go('modelador'); if (!m) return fail('No se abrió el Modelador.');
    await new Promise((s) => setTimeout(s, 800));
    const st = await ask(m, 'estado', {});
    return text('Convertido a 3D. ' + JSON.stringify(st.data));
  }
  const out = text(typeof r.data === 'string' ? r.data : JSON.stringify(r.data));
  if (r.image) out.content.push({ type: 'image', mimeType: 'image/png', data: r.image.replace(/^data:image\/png;base64,/, '') });
  return out;
}
const text = (t) => ({ content: [{ type: 'text', text: t }] });
const fail = (t) => Object.assign(text(t), { isError: true });

/* ---------- protocolo MCP: un mensaje JSON por línea ---------- */
const send = (m) => process.stdout.write(JSON.stringify(Object.assign({ jsonrpc: '2.0' }, m)) + '\n');
let buf = '', queue = Promise.resolve();
process.stdin.setEncoding('utf8');
process.stdin.on('data', (d) => {
  buf += d; let n;
  while ((n = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, n).trim(); buf = buf.slice(n + 1); if (line) handle(line); }
});
process.stdin.on('end', () => queue.then(() => process.exit(0)));
function handle(line) {
  let m; try { m = JSON.parse(line); } catch (_) { return send({ id: null, error: { code: -32700, message: 'JSON inválido' } }); }
  if (m.id === undefined || !m.method) return;
  if (m.method === 'initialize') return send({ id: m.id, result: { protocolVersion: (m.params && m.params.protocolVersion) || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'game-resources-creator', version: '3.0.0' } } });
  if (m.method === 'ping') return send({ id: m.id, result: {} });
  if (m.method === 'tools/list') return send({ id: m.id, result: { tools: TOOLS.map(({ page, ...t }) => t) } });
  if (m.method === 'tools/call') { queue = queue.then(async () => send({ id: m.id, result: await call(m.params.name, m.params.arguments || {}).catch((e) => fail(String(e.message || e))) })); return; }
  send({ id: m.id, error: { code: -32601, message: 'Método no disponible' } });
}
