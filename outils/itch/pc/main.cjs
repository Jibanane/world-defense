// La version PC : le jeu du ZIP d'itch.io dans sa propre fenêtre. La partie est gardée dans le dossier de l'app, et une mise à jour du jeu ne l'efface pas.
const { app, BrowserWindow, protocol, net, session } = require('electron'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
app.setName('World Defense'); app.setPath('userData', path.join(app.getPath('appData'), 'World Defense'));
protocol.registerSchemesAsPrivileged([{ scheme: 'jeu', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const root = path.join(__dirname, 'jeu'); let win = null;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  protocol.handle('jeu', (r) => { const f = path.join(root, path.normalize(decodeURIComponent(new URL(r.url).pathname))); return f.startsWith(root + path.sep) ? net.fetch(pathToFileURL(f).href) : new Response('', { status: 403 }); });
  const ok = ['clipboard-read', 'clipboard-sanitized-write', 'fullscreen'];
  session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(ok.includes(p))); session.defaultSession.setPermissionCheckHandler((w, p) => ok.includes(p));
  win = new BrowserWindow({ width: 1280, height: 760, minWidth: 420, minHeight: 420, backgroundColor: '#0d0b1e', autoHideMenuBar: true, icon: path.join(root, 'images/pic-192.png'), webPreferences: { devTools: false, spellcheck: false } });
  win.removeMenu(); win.maximize();
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e) => { if (!e.url.startsWith('jeu://app/')) e.preventDefault(); });
  win.on('close', () => session.defaultSession.flushStorageData());
  win.loadURL('jeu://app/index.html');
});
app.on('window-all-closed', () => app.quit());
