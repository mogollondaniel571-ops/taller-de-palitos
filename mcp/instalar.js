'use strict';
/* Copia el conector a tu carpeta de usuario y lo anota en Claude (PC) y en Codex. */
const fs = require('fs'), path = require('path'), os = require('os');
const home = os.homedir(), dir = path.join(home, 'grc-mcp'), file = path.join(dir, 'grc-mcp.js');
fs.mkdirSync(dir, { recursive: true });
fs.copyFileSync(path.join(__dirname, 'grc-mcp.js'), file);
console.log('Conector copiado en ' + file);
const backup = (f) => { if (fs.existsSync(f)) fs.copyFileSync(f, f + '.copia-grc'); };

/* Claude para PC (instalador normal y versión de la Microsoft Store) */
const appdata = process.env.APPDATA || path.join(home, 'AppData', 'Roaming');
const local = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
const dirs = [path.join(appdata, 'Claude')];
try { for (const n of fs.readdirSync(path.join(local, 'Packages'))) if (/^Claude_/.test(n)) dirs.push(path.join(local, 'Packages', n, 'LocalCache', 'Roaming', 'Claude')); } catch (_) {}
for (const d of dirs.filter((x) => fs.existsSync(x))) {
  const f = path.join(d, 'claude_desktop_config.json');
  try {
    const raw = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').trim() : '';
    const cfg = raw ? JSON.parse(raw) : {};
    cfg.mcpServers = cfg.mcpServers || {};
    cfg.mcpServers['game-resources'] = { command: process.execPath, args: [file] };
    backup(f); fs.writeFileSync(f, JSON.stringify(cfg, null, 2));
    console.log('LISTO en Claude: ' + f);
  } catch (e) { console.log('No pude cambiar ' + f + ' (' + e.message + '). No lo toqué.'); }
}

/* Codex */
const codex = process.env.CODEX_HOME || path.join(home, '.codex');
if (fs.existsSync(codex)) {
  const f = path.join(codex, 'config.toml');
  const t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  if (t.includes('[mcp_servers.game-resources]')) console.log('Codex ya lo tenía anotado.');
  else {
    const q = (s) => JSON.stringify(s);
    backup(f);
    fs.writeFileSync(f, t + (t && !t.endsWith('\n') ? '\n' : '') + '\n[mcp_servers.game-resources]\ncommand = ' + q(process.execPath) + '\nargs = [' + q(file) + ']\n');
    console.log('LISTO en Codex: ' + f);
  }
}
console.log('\nAhora cierra Claude o Codex POR COMPLETO y vuelve a abrirlo.');
