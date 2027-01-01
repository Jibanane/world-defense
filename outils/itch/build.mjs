// Fabrique le ZIP d'itch.io : npm run itch. Le jeu y est en anglais et en français, à partir du même code que le site.
// Un texte ajouté au jeu et absent de en.json reste en français dans la version anglaise : la commande en donne la liste.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { translate } from './textes.mjs';
const root = new URL('../../', import.meta.url), out = new URL('dist/itch/', root), at = (f) => new URL(f, root);
const dict = JSON.parse(readFileSync(new URL('en.json', import.meta.url))), version = JSON.parse(readFileSync(at('package.json'))).version;
const swap = (s, a, b, f) => { if (!s.includes(a)) throw new Error(`${f} a changé, à revoir dans outils/itch/build.mjs : ${a}`); return s.replaceAll(a, () => b); };

rmSync(at('dist/'), { recursive: true, force: true }); for (const d of ['en/', 'fr/']) mkdirSync(new URL(d, out), { recursive: true });
for (const d of ['fonts', 'images']) cpSync(at(d), new URL(d, out), { recursive: true });
rmSync(new URL('images/partage.png', out), { force: true }); cpSync(at('style.css'), new URL('style.css', out)); cpSync(new URL('index.html', import.meta.url), new URL('index.html', out)); cpSync(new URL('pc.js', import.meta.url), new URL('pc.js', out));

const used = new Set(), missing = new Set();
for (const f of readdirSync(at('js/')).filter((f) => f.endsWith('.js'))) {
  let s = readFileSync(at(`js/${f}`), 'utf8');
  // itch.io met lui-même le jeu à jour
  if (f === 'live.js') s = 'export const live = { busy: () => false, save: () => {}, build: null, next: null };\n';
  if (f === 'main.js') {
    s = swap(s, "!location.hostname.endsWith('.github.io') || new URLSearchParams", 'new URLSearchParams', f); // pas de console dev pour les joueurs
    s = swap(s, '${screenFull.row()}<button class="go" data-a="close">C\'est bon</button>', '${screenFull.row()}<button onclick="try{localStorage.setItem(\'wd-lang\',\'@AUTRE@\')}catch{}location.reload()">@LANGUE@</button><button class="go" data-a="close">C\'est bon</button>', f);
  }
  writeFileSync(new URL(`fr/${f}`, out), s.replace('@AUTRE@', 'en').replace('@LANGUE@', 'Play in English'));
  s = s.replace('@AUTRE@', 'fr').replace('@LANGUE@', 'Jouer en fran\u00e7ais');
  if (f === 'patches.js') { const a = s.indexOf('export const PATCHES = [') + 23, b = s.indexOf('\n];', a) + 2; s = s.slice(0, a) + readFileSync(new URL('patches.en.txt', import.meta.url), 'utf8').trim() + s.slice(b); s = swap(s, 'out.push(majorIndex())', 'out.push(Math.max(0, majorIndex()))', f); }
  else if (f !== 'dev.js') {
    if (f === 'main.js') s = swap(s, "${kitName(b)} ${/^[AEIOUÉ]/.test(b.names[0]) ? 'd\\'' : 'de '}${b.names[0]}", '${b.names[0]}: ${kitName(b)}', f);
    if (f === 'data.js') s = swap(s, ".replace(/^La /, 'la ')", ".replace(/^The /, 'the ')", f);
    s = translate(s, dict, used, missing).replaceAll('fr-FR', 'en-US').replaceAll(".replace('.', ',')", '').replace(/(\}|<\/b>) : (?=\$\{)/g, '$1: ').replaceAll('` : ${Math', '`: ${Math').replace(/' : (in the ice|stunned)/g, "': $1").replace(/([}\d])(?: |\u00a0|\\u00a0)%(?=[`'"<.,;:)\s])/g, '$1%');
  }
  writeFileSync(new URL(`en/${f}`, out), s);
}
for (const k of Object.keys(dict)) if (!used.has(k)) console.log('traduction inutile :', k);
if (missing.size) console.log(`${missing.size} textes sans traduction :\n${[...missing].map((k) => `  ${JSON.stringify(k)}: "",`).join('\n')}`);
const zip = `world-defense-itch-${version}.zip`; execFileSync('zip', ['-qr', `../${zip}`, '.'], { cwd: fileURLToPath(out) }); console.log(`dist/${zip}`);
