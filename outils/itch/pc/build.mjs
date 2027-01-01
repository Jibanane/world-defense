// Fabrique la version PC (Windows) à partir du jeu déjà préparé par npm run itch : npm run itch:pc
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import { gzipSync } from 'node:zlib'; import { fileURLToPath } from 'node:url'; import { join, relative } from 'node:path';
import { packager } from '@electron/packager'; import pngToIco from 'png-to-ico';
const root = new URL('../../../', import.meta.url), P = (f) => fileURLToPath(new URL(f, root)), version = JSON.parse(readFileSync(P('package.json'))).version, platform = process.argv[2] || 'win32';
if (!existsSync(P('dist/itch/index.html'))) throw new Error('Lance d\'abord npm run itch');
rmSync(P('dist/pc'), { recursive: true, force: true }); mkdirSync(P('dist/pc/app'), { recursive: true });
// la mise à jour que l'app va chercher en ligne : tout le jeu dans un fichier, et sa fiche. n, la date du code, dit laquelle de deux versions est la plus récente.
// shell : à augmenter avec SHELL dans main.cjs quand le jeu a besoin d'une app plus récente. Les anciennes apps gardent alors leur jeu
const n = +execFileSync('git', ['log', '-1', '--format=%ct'], { cwd: P('.') }), info = { version, n, shell: 1 };
writeFileSync(P('dist/itch/version.json'), JSON.stringify(info));
const list = readdirSync(P('dist/itch'), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => relative(P('dist/itch'), join(f.parentPath, f.name)).replaceAll('\\', '/')).sort();
const pack = gzipSync(JSON.stringify(Object.fromEntries(list.map((f) => [f, readFileSync(P(`dist/itch/${f}`)).toString('base64')]))), { level: 9 });
writeFileSync(P('dist/jeu.gz'), pack); writeFileSync(P('dist/jeu.json'), JSON.stringify({ ...info, sha256: createHash('sha256').update(pack).digest('hex') }));
cpSync(P('dist/itch'), P('dist/pc/app/jeu'), { recursive: true }); cpSync(P('outils/itch/pc/main.cjs'), P('dist/pc/app/main.cjs'));
writeFileSync(P('dist/pc/app/package.json'), JSON.stringify({ name: 'world-defense', productName: 'World Defense', version, main: 'main.cjs' }));
writeFileSync(P('dist/pc/icone.ico'), await pngToIco(P('images/pic-192.png')));
const [dir] = await packager({ dir: P('dist/pc/app'), out: P('dist/pc'), name: 'World Defense', platform, arch: 'x64', electronVersion: '45.8.3', icon: P('dist/pc/icone.ico'), asar: true, overwrite: true, quiet: true, win32metadata: { FileDescription: 'World Defense', ProductName: 'World Defense' } });
for (const f of readdirSync(`${dir}/locales`)) if (!/^(en-US|fr|de|es|ru|zh-CN|ja|ko)\.pak$/.test(f)) rmSync(`${dir}/locales/${f}`);
if (platform === 'win32') { const zip = `world-defense-pc-${version}.zip`; execFileSync('zip', ['-qr', P(`dist/${zip}`), '.'], { cwd: dir }); console.log(`dist/${zip}`); } else console.log(dir);
