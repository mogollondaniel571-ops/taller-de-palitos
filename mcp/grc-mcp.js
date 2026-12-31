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

const NAMES = { modelador: 'Modelador 3D', sprites: 'Sprites' };
const last = (tool) => [...pages].reverse().find((p) => !tool || p.tool === tool);
function ask(page, cmd, args) {
  return new Promise((done) => {
    const id = ++seq;
    const t = setTimeout(() => { pending.delete(id); done({ ok: false, error: 'La app no respondió. Revisa que la pestaña siga abierta.' }); }, 20000);
    pending.set(id, (m) => { clearTimeout(t); done(m); });
    page.res.write('data: ' + JSON.stringify({ id, cmd, args }) + '\n\n');
  });
}
const NOPAGE = 'La app no está conectada. Pide a la persona que abra Game Resources Creator (Modelador 3D o Sprites), toque el botón «🔌 IA» y pulse «Conectar».';

const vec = (d) => ({ type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3, description: d });
const obj = (properties, required) => ({ type: 'object', properties, required: required || [] });
const color = { type: 'string', description: 'Color #rrggbb' };
const textura = { type: 'string', enum: ['madera', 'piedra', 'ladrillo', 'metal', 'oro', 'pasto', 'tierra', 'arena', 'agua', 'vidrio', 'lava', 'tela', 'cuero', 'camo', 'brillante', 'metalico', 'rocoso', 'plastico', 'granito', 'suave', 'gelatina', 'neon', 'ninguna'], description: 'Textura del objeto' };
const ids = { type: 'array', items: { type: 'integer' }, description: 'ids de las piezas (ver estado)' };
const personaje = { type: 'integer', description: 'id de cualquier pieza del personaje (solo si hay varios)' };
const TOOLS = [
  { name: 'estado', description: 'Qué herramienta está abierta y qué hay en ella (objetos del modelo o sprite con sus ids). Úsalo primero.', inputSchema: obj({}) },
  { name: 'ir_a', description: 'Cambia la app a otra herramienta.', inputSchema: obj({ herramienta: { type: 'string', enum: ['modelador', 'sprites'] } }, ['herramienta']) },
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
  { name: 'animacion_crear', page: 'modelador', description: 'Crea (o reemplaza) una animación con claves. El personaje mira a +Z; su lado derecho está en -X. giro = grados [x,y,z] desde la pose inicial, relativo al hueso padre: X negativo lleva un brazo o pierna hacia adelante; Z negativo separa el brazo derecho del cuerpo y Z positivo el izquierdo; Y gira sobre sí mismo. El hueso que no aparezca en una clave queda en pose inicial. Para bucles, repite al final la primera clave. Los nombres Quieto, Caminar, Correr y Saltar los usa la sala de pruebas. Revisa el resultado con animacion_ver.', inputSchema: obj({ personaje, nombre: { type: 'string' }, duracion: { type: 'number', description: 'Segundos' }, bucle: { type: 'boolean' }, claves: { type: 'array', minItems: 1, maxItems: 120, items: obj({ segundo: { type: 'number' }, flujo: { type: 'string', enum: ['suave', 'parejo', 'rebote', 'elastico', 'se_pasa', 'de_golpe'] }, huesos: { type: 'object', description: 'nombre del hueso -> {giro:[x,y,z], mover:[x,y,z]}', additionalProperties: obj({ giro: vec('Grados'), mover: vec('Desplazamiento') }) } }, ['segundo', 'huesos']) } }, ['nombre', 'claves']) },
  { name: 'animacion_ver', page: 'modelador', description: 'Foto del personaje en un segundo de su animación.', inputSchema: obj({ personaje, nombre: { type: 'string' }, segundo: { type: 'number' }, vista: { type: 'string', enum: ['3d', 'frente', 'lado', 'atras', 'arriba'] } }) },
  { name: 'animacion_script', page: 'modelador', description: 'Devuelve el script Luau que mete la animación en Roblox Studio (se ejecuta con el Rig seleccionado).', inputSchema: obj({ personaje, nombre: { type: 'string' } }) },
  { name: 'equipar', page: 'modelador', description: 'Pega un objeto (sus piezas) a un personaje para que lo siga.', inputSchema: obj({ ids, parte: { type: 'string', description: 'mano_derecha, mano_izquierda, cabeza, espalda, cintura o nombre de un hueso' }, personaje }, ['ids', 'parte']) },
  { name: 'equipar_script', page: 'modelador', description: 'Script Luau para pegar ese objeto equipado al Rig en Roblox Studio.', inputSchema: obj({ ids }, ['ids']) },
  { name: 'mochila_guardar', page: 'modelador', description: 'Guarda en la Mochila las piezas indicadas (o todo), con sus animaciones.', inputSchema: obj({ nombre: { type: 'string' }, ids }) },
  { name: 'exportar_glb', page: 'modelador', description: 'Descarga un .glb con las piezas indicadas (o todo).', inputSchema: obj({ nombre: { type: 'string' }, ids }) },
  { name: 'sala_probar', page: 'modelador', description: 'Abre (o cierra) la sala para que la persona pruebe el juego.', inputSchema: obj({ cerrar: { type: 'boolean' } }) },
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
  if (m.method === 'initialize') return send({ id: m.id, result: { protocolVersion: (m.params && m.params.protocolVersion) || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'game-resources-creator', version: '2.0.0' } } });
  if (m.method === 'ping') return send({ id: m.id, result: {} });
  if (m.method === 'tools/list') return send({ id: m.id, result: { tools: TOOLS.map(({ page, ...t }) => t) } });
  if (m.method === 'tools/call') { queue = queue.then(async () => send({ id: m.id, result: await call(m.params.name, m.params.arguments || {}).catch((e) => fail(String(e.message || e))) })); return; }
  send({ id: m.id, error: { code: -32601, message: 'Método no disponible' } });
}
