// Prépare ce que le serveur montre sur Discord : un dessin par forme de héros (partage/) et la liste des noms (serveur/src/jeu.js).
// À relancer quand un héros, un titre ou un nom change : node outils/partage.mjs (il faut Playwright)
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { createServer } from 'node:http'; import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { extname } from 'node:path';
const root = new URL('../', import.meta.url), { chromium } = createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const web = createServer((q, r) => { try { const p = new URL(q.url, 'http://x').pathname.slice(1) || 'index.html', b = readFileSync(new URL(p, root)); r.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://127.0.0.1:${web.address().port}/`); await p.waitForFunction(() => window.WR);
const out = await p.evaluate(async () => {
  const D = await import('./js/data.js'), { heroSprite } = await import('./js/render.js'), { TITLES } = await import('./js/profil.js'), pics = {}, heroes = {};
  for (const [k, h] of Object.entries(D.HEROES)) { if (h.soon) continue; heroes[k] = { names: h.names, rar: D.RARITY[h.rar].name, color: parseInt(D.RARITY[h.rar].color.slice(1), 16) };
    for (const f of [0, 1, 2]) { const s = heroSprite(k, f), z = Math.floor(256 / Math.max(s.width, s.height)), c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s, Math.round((256 - s.width * z) / 2), Math.round((256 - s.height * z) / 2), s.width * z, s.height * z); pics[`${k}-${f}.png`] = c.toDataURL().split(',')[1]; } }
  return { heroes, pics, titles: Object.fromEntries(Object.entries(TITLES).map(([k, t]) => [k, t[0]])) };
});
await b.close(); web.close(); const dir = new URL('partage/', root); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir); for (const [f, x] of Object.entries(out.pics)) writeFileSync(new URL(f, dir), Buffer.from(x, 'base64'));
writeFileSync(new URL('serveur/src/jeu.js', root), `// Écrit par outils/partage.mjs, à ne pas changer à la main.\nexport const HEROES = ${JSON.stringify(out.heroes, null, 1)};\nexport const TITLES = ${JSON.stringify(out.titles, null, 1)};\n`); console.log(Object.keys(out.pics).length, 'dessins');
