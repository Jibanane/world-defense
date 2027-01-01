// Fabrique la version Windows à partir du jeu déjà préparé par npm run itch : npm run itch:pc
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { packager } from '@electron/packager'; import pngToIco from 'png-to-ico';
const root = new URL('../../../', import.meta.url), P = (f) => fileURLToPath(new URL(f, root)), version = JSON.parse(readFileSync(P('package.json'))).version, platform = process.argv[2] || 'win32';
if (!existsSync(P('dist/itch/index.html'))) throw new Error('Lance d\'abord npm run itch');
rmSync(P('dist/pc'), { recursive: true, force: true }); mkdirSync(P('dist/pc/app'), { recursive: true });
cpSync(P('dist/itch'), P('dist/pc/app/jeu'), { recursive: true }); cpSync(P('outils/itch/pc/main.cjs'), P('dist/pc/app/main.cjs'));
writeFileSync(P('dist/pc/app/package.json'), JSON.stringify({ name: 'world-defense', productName: 'World Defense', version, main: 'main.cjs' }));
writeFileSync(P('dist/pc/icone.ico'), await pngToIco(P('images/pic-192.png')));
const [dir] = await packager({ dir: P('dist/pc/app'), out: P('dist/pc'), name: 'World Defense', platform, arch: 'x64', electronVersion: '45.8.3', icon: P('dist/pc/icone.ico'), asar: true, overwrite: true, quiet: true, win32metadata: { FileDescription: 'World Defense', ProductName: 'World Defense' } });
for (const f of readdirSync(`${dir}/locales`)) if (!/^(en-US|fr|de|es|ru|zh-CN|ja|ko)\.pak$/.test(f)) rmSync(`${dir}/locales/${f}`);
if (platform === 'win32') { const zip = `world-defense-windows-${version}.zip`; execFileSync('zip', ['-qr', P(`dist/${zip}`), '.'], { cwd: dir }); console.log(`dist/${zip}`); } else console.log(dir);
