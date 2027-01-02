// La version PC : le jeu du ZIP d'itch.io dans sa propre fenêtre. La partie est gardée dans le dossier de l'app, et une mise à jour du jeu ne l'efface pas.
// Au lancement, l'app regarde si une version plus récente du jeu est en ligne, et la prend. Sans internet, elle ouvre la dernière qu'elle a.
const { app, BrowserWindow, protocol, net, session, shell } = require('electron'); const path = require('node:path'); const { pathToFileURL } = require('node:url'); const fs = require('node:fs'); const { createHash } = require('node:crypto'); const { gunzipSync } = require('node:zlib');
app.setName('World Defense'); app.setPath('userData', path.join(app.getPath('appData'), 'World Defense'));
protocol.registerSchemesAsPrivileged([{ scheme: 'jeu', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const SHELL = 1, FROM = process.env.WD_MAJ || 'https://github.com/Jibanane/world-defense/releases/download/pc/'; // WD_MAJ : une autre adresse, pour les essais
const LOGIN = 'https://world-defense.jibanane59.workers.dev/login?'; // SERVEUR, dans js/compte.js
const own = path.join(__dirname, 'jeu'), news = path.join(app.getPath('userData'), 'jeu'), info = (d) => { try { return JSON.parse(fs.readFileSync(path.join(d, 'version.json'), 'utf8')); } catch { return null; } };
let root = own, win = null; const pick = () => { const a = info(news), b = info(own); root = a && a.shell <= SHELL && a.n > (b?.n || 0) ? news : own; };
const get = async (f, ms) => { const r = await net.fetch(FROM + f, { cache: 'no-store', signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error(`${f} ${r.status}`); return Buffer.from(await r.arrayBuffer()); };
async function update() { // le nouveau jeu est écrit à côté, puis prend la place de l'ancien d'un coup : une coupure ne casse rien
  const m = JSON.parse(await get('jeu.json', 4000)); if (!(m.n > (info(root)?.n || 0)) || m.shell > SHELL) return;
  win?.loadURL(`data:text/html,${encodeURIComponent('<body style="margin:0;height:100vh;display:grid;place-items:center;background:#0d0b1e"><i style="width:180px;height:10px;background:linear-gradient(90deg,#ffcf40 40%,#2b2556 0) 0/250%;animation:a 1.2s linear infinite"></i><style>@keyframes a{from{background-position:100%}to{background-position:0}}</style>')}`).catch(() => {});
  const z = await get('jeu.gz', 60000); if (createHash('sha256').update(z).digest('hex') !== m.sha256) throw new Error('fichier abîmé');
  const tmp = `${news}-neuf`; fs.rmSync(tmp, { recursive: true, force: true });
  for (const [f, b] of Object.entries(JSON.parse(gunzipSync(z)))) { const to = path.join(tmp, f); if (!to.startsWith(tmp + path.sep)) throw new Error(f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, Buffer.from(b, 'base64')); }
  fs.rmSync(news, { recursive: true, force: true }); fs.renameSync(tmp, news);
}
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(async () => {
  protocol.handle('jeu', (r) => { const f = path.join(root, path.normalize(decodeURIComponent(new URL(r.url).pathname))); return f.startsWith(root + path.sep) ? net.fetch(pathToFileURL(f).href) : new Response('', { status: 403 }); });
  const ok = ['clipboard-read', 'clipboard-sanitized-write', 'fullscreen'];
  session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(ok.includes(p))); session.defaultSession.setPermissionCheckHandler((w, p) => ok.includes(p));
  win = new BrowserWindow({ width: 1280, height: 760, minWidth: 420, minHeight: 420, backgroundColor: '#0d0b1e', autoHideMenuBar: true, icon: path.join(own, 'images/pic-192.png'), webPreferences: { devTools: false, spellcheck: false } });
  win.removeMenu(); win.maximize();
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith(LOGIN)) shell.openExternal(url); return { action: 'deny' }; }); // la connexion Discord s'ouvre dans le navigateur, et le joueur recopie le code win.webContents.on('will-navigate', (e) => { if (!e.url.startsWith('jeu://app/')) e.preventDefault(); });
  win.on('close', () => session.defaultSession.flushStorageData()); win.on('closed', () => { win = null; });
  pick(); await update().catch((e) => console.log('Mise à jour :', e.message)); pick(); win?.loadURL('jeu://app/index.html');
});
app.on('window-all-closed', () => app.quit());
