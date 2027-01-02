// Game Resources Creator: abre al instante y funciona sin internet. Cambia VERSION en cada actualización.
const VERSION = 'tp-v229';
const PESADOS = 'tp-pesados'; // librerías y sonidos grandes: llevan su versión en el nombre y no se vuelven a bajar
const MODULOS = ['anim-glb', 'anim-id', 'animar', 'ascensor', 'calco','pincel','fuentes-mas','interfaces','interfaces-dibujo','interfaces-lua','guia','animas','explota','intro','pajaro','disenador','recortar','camino','golpes','caja','forma', 'detalles','presentar','idioma-en','nieve','paseo', 'chat3d', 'chispa', 'cine-video', 'cine', 'dibujos', 'efecto-id', 'efecto3d',
  'equipar', 'estilo', 'explorar', 'extras', 'giro', 'grietas', 'grupos', 'herramientas3d', 'huesos', 'ia-doc', 'ia-mas', 'ia-animador', 'ia-particulas', 'ia-fuentes', 'ia-sprites', 'ia', 'interfaz', 'luces', 'mascara',
  'mochila', 'nombres', 'nube-config', 'nube', 'obj', 'panel', 'particulas3d', 'podio', 'calificar', 'pixel3d', 'portada', 'proyectos', 'publicar', 'reducir',
  'referencia', 'revisar', 'rigs-roblox', 'sala-npc', 'sala', 'sonidos', 'texto', 'texto3d', 'texturas', 'vehiculo', 'iconos', 'marco', 'idioma-pt', 'red', 'juez', 'batalla', 'paquete', 'cuenta', 'caminante', 'medidor', 'novedades', 'filtro', 'ajustes', 'paneles', 'resumen', 'museo'];
const CORE = ['index.html', 'manifest.webmanifest', 'privacidad.html', 'icons/icon-192.png', 'icons/icon-512.png', 'modulos/estilo.css', 'modulos/marco.css',
  'modulos/modelador-3d.html', 'modulos/sprites.html', 'modulos/particulas.html', 'modulos/fuentes.html', 'modulos/interfaces.html', 'modulos/explorar.html', 'modulos/respaldo.html', 'modulos/batalla.html',
  ...MODULOS.map((n) => 'modulos/' + n + '.js')];
const GRANDES = ['modulos/three-r160.js', 'modulos/opentype-202.js', 'modulos/muestras-v1.js', 'modulos/juez-pesos-v1.bin'];

// Una copia limpia: las respuestas que vienen de una redirección no se pueden usar para abrir una página.
const limpia = async (r) => (r.redirected ? new Response(await r.blob(), { status: 200, headers: r.headers }) : r);
async function guardar(cache, url) {
  const r = await fetch(url, { cache: 'reload' });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  await cache.put(url, await limpia(r));
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    // si un archivo suelto falla no se queda pegado en la versión vieja: se pedirá después
    await guardar(c, 'index.html');
    await Promise.all(CORE.slice(1).map((u) => guardar(c, u).catch(() => {})));
    await self.skipWaiting();
    // lo grande se trae aparte, sin frenar la instalación
    const g = await caches.open(PESADOS);
    await Promise.all(GRANDES.map(async (u) => { if (!(await g.match(u))) await guardar(g, u).catch(() => {}); }));
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const g = await caches.open(PESADOS);
    const vigentes = GRANDES.map((u) => new URL(u, self.registration.scope).href);
    await Promise.all((await g.keys()).filter((r) => !vigentes.includes(r.url)).map((r) => g.delete(r)));
    await Promise.all((await caches.keys()).filter((k) => k !== VERSION && k !== PESADOS && k !== 'tp-ai').map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Primero la copia guardada (abre al instante); si no está, internet y se guarda.
async function copia(nombre, clave, pedido) {
  const c = await caches.open(nombre);
  const hit = await c.match(clave, { ignoreSearch: true });
  if (hit) return hit;
  const r = await fetch(pedido);
  if ((r.ok && !r.redirected) || r.type === 'opaque') c.put(clave, r.clone()).catch(() => {});
  return r;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) {
    if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(copia(VERSION, req, req));
    return;
  }
  // IA para quitar fondos: se baja una vez y queda guardada aparte.
  if (/\/(ai|pose)\//.test(url.pathname)) { e.respondWith(copia('tp-ai', req, req)); return; }
  if (/\/modulos\/((three-r\d+|opentype-\d+|muestras-v\d+)\.js|juez-pesos-v\d+\.bin)$/.test(url.pathname)) { e.respondWith(copia(PESADOS, req.url, req)); return; }
  if (req.mode === 'navigate') {
    // Cloudflare usa direcciones sin «.html»: las dos formas son la misma página
    let p = url.pathname;
    if (p.endsWith('/')) p += 'index.html'; else if (!/\.\w+$/.test(p)) p += '.html';
    e.respondWith(copia(VERSION, url.origin + p, req).catch(() => caches.match(url.origin + p)));
    return;
  }
  e.respondWith(copia(VERSION, req.url, req));
});
