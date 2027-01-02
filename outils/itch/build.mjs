// Fabrique le ZIP d'itch.io : npm run itch. Le jeu y est dans toutes les langues de langues.mjs, à partir du même code que le site.
// Un texte ajouté au jeu et absent de langues/xx.json s'affiche en anglais, ou en français s'il manque aussi en anglais : la commande en donne la liste.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { translate } from './textes.mjs'; import { LANGS } from './langues.mjs';
const root = new URL('../../', import.meta.url), out = new URL('dist/itch/', root), at = (f) => new URL(f, root), here = (f) => new URL(f, import.meta.url), read = (f) => readFileSync(f, 'utf8');
const swap = (s, a, b, f) => { if (!s.includes(a)) throw new Error(`${f} a changé, à revoir dans outils/itch/build.mjs : ${a}`); return s.replaceAll(a, () => b); };
const words = (l) => JSON.parse(read(here(`langues/${l}.json`))), EN = words('en'), version = JSON.parse(read(at('package.json'))).version;

// ce qui change dans toutes les langues, français compris
function prepare(f, s) {
  if (f === 'live.js') return 'export const live = { busy: () => false, save: () => {}, build: null, next: null };\n'; // itch.io met lui-même le jeu à jour
  if (f === 'main.js') {
    s = swap(s, "!location.hostname.endsWith('.github.io') || new URLSearchParams", 'new URLSearchParams', f); // pas de console dev pour les joueurs
    // le choix de la langue : dans les réglages du son, et un bouton en haut de l'accueil. Pas en combat, la page se recharge
    s = swap(s, '${screenFull.row()}<button class="go" data-a="close">C\'est bon</button>', '${screenFull.row()}${screen === \'battle\' ? \'\' : `<h3>Langue</h3><div class="langs">@LANGUES@</div>`}<button class="go" data-a="close">C\'est bon</button>', f);
    s = swap(s, '<button data-a="volume" aria-label="Réglages du son"', '${screen === \'home\' ? `<button data-a="volume" aria-label="Langue" title="Langue">@CODE@</button>` : \'\'}<button data-a="volume" aria-label="Réglages du son"', f);
    s = swap(s, '<span class="lbl">World Rush, n</span><span class="sh">N</span>iveau ${o.level}', '<span class="lbl">World Rush, niveau ${o.level}</span><span class="sh">${`Niveau ${o.level}`}</span>', f); // coupé au milieu d'un mot, il ne se traduit pas
  }
  if (f === 'state.js') { // le nom d'un équipement est gardé dans la sauvegarde : on le refait au chargement, dans la langue du moment
    s = swap(s, "return { id, slot, rar, serie, name: `${pick(T.names[slot])} ${T.end[rar]}`, st: rollStats(rar) }; }", "const n = Math.floor(R() * T.names[slot].length); return { id, slot, rar, serie, n, name: itemName(slot, rar, serie, n), st: rollStats(rar) }; }\nfunction itemName(slot, rar, serie, n) { const T = D.SERIES[serie], noun = T.names[slot][n], end = T.end[rar]; return __NOM__; }", f);
    s = swap(s, 'if (!j.gearv) regear();', 'if (!j.gearv) regear(); for (const i of S.items) { if (i.only) i.name = D.CROWN.name; else if (i.n != null) i.name = itemName(i.slot, i.rar, i.serie, i.n); }', f);
  }
  return s;
}
// la langue l : ses textes, puis sa ponctuation
function localize(f, s, l, dict, used, missing) {
  const L = LANGS[l], colon = L.full ? '：' : ': ';
  if (f === 'patches.js') { const a = s.indexOf('export const PATCHES = [') + 23, b = s.indexOf('\n];', a) + 2, last = translate(`export default ${read(here('patches.txt')).trim()}`, dict, used, new Set()).slice(15); return swap(s.slice(0, a) + last + s.slice(b), 'out.push(majorIndex())', 'out.push(Math.max(0, majorIndex()))', f); }
  if (f === 'dev.js') return s;
  if (f === 'main.js') s = swap(s, "${kitName(b)} ${/^[AEIOUÉ]/.test(b.names[0]) ? 'd\\'' : 'de '}${b.names[0]}", `\${b.names[0]}${colon}\${kitName(b)}`, f);
  if (f === 'main.js') s = swap(s, "${D.SLOTS[k]} ${/^[aeiouéèêh]/i.test(hName(h)) ? 'd\\'' : 'de '}${hName(h)}", `\${hName(h)}${colon}\${D.SLOTS[k]}`, f);
  if (f === 'main.js' && L.nouns) s = swap(s, 'D.SLOTS[it.slot].toLowerCase()', 'D.SLOTS[it.slot]', f);
  if (f === 'data.js') s = L.the ? swap(s, ".replace(/^La /, 'la ')", `.replace(/^${L.the}/, '${L.the.toLowerCase()}')`, f) : swap(s, ".replace(/^La /, 'la ')", '', f);
  if (f === 'render.js' && L.full) { // les bulles se coupent entre deux signes, et jamais avant une ponctuation
    s = swap(s, "for (const word of m.text.split(' ')) { const l = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;", "for (const word of m.text.match(/[!-~]+ ?|.[、。！？，：；…”」』）ー]*/gu) || []) { const l = lines.at(-1) + word;", f);
  }
  if (f === 'profil.js') { dict = { ...dict, Retirer: dict['Retirer (ami)'] }; used.add('Retirer (ami)'); } // retirer un ami, pas un équipement
  s = translate(s, dict, used, missing).replaceAll('fr-FR', L.locale).replace(/(\}|<\/b>) : (?=\$\{)/g, `$1${colon}`);
  for (const k of [': dans la glace', ': sonnée, frappe !']) s = s.replaceAll(`' ${dict[k]}'`, `'${dict[k]}'`);
  s = s.replaceAll(`\` ${dict[': {0} % de mieux']?.split('{')[0]}\${Math`, `\`${dict[': {0} % de mieux']?.split('{')[0]}\${Math`);
  if (L.dot) s = s.replaceAll(".replace('.', ',')", '').replace(/([}\d])(?: |\u00a0|\\u00a0)%(?=[`'"<.,;:)\s])/g, '$1%');
  if (L.font) s = s.replaceAll('px Jersey, system-ui', `px Jersey, "Pixels ${l}", system-ui`); // les textes dessinés dans le canevas
  if (L.fake) s = s.replaceAll("'17px Jersey, \"", "'bold 17px Jersey, \"").replaceAll('`${size}px Jersey, "', '`bold ${size}px Jersey, "');
  if (f === 'main.js' && L.font) s = swap(s, "document.fonts.load('16px Jersey')", `Promise.all([document.fonts.load('16px Jersey'), document.fonts.load('${L.fake ? 'bold ' : ''}16px "Pixels ${l}"', ${JSON.stringify(L.name)})])`, f);
  return s;
}

rmSync(at('dist/'), { recursive: true, force: true }); mkdirSync(out, { recursive: true });
for (const d of ['fonts', 'images']) cpSync(at(d), new URL(d, out), { recursive: true });
cpSync(here('polices'), new URL('fonts', out), { recursive: true }); rmSync(new URL('images/partage.png', out), { force: true });

let todos = 0; // textes qui manquent dans une langue au moins
const files = readdirSync(at('js/')).filter((f) => f.endsWith('.js')).map((f) => [f, prepare(f, read(at(`js/${f}`)))]), missing = new Set();
for (const l of Object.keys(LANGS)) {
  const dict = l === 'fr' ? {} : l === 'en' ? EN : { ...EN, ...words(l) }, used = new Set(), L = LANGS[l]; mkdirSync(new URL(`${l}/`, out));
  const buttons = Object.entries(LANGS).map(([k, { name }]) => `<button lang="${k}" class="${k === l ? 'on' : ''}" onclick="try{localStorage.setItem('wd-lang','${k}')}catch{}location.reload()">${name}</button>`).join('');
  for (const [f, src] of files) {
    const s = l === 'fr' ? src : localize(f, src, l, dict, used, l === 'en' ? missing : new Set());
    writeFileSync(new URL(`${l}/${f}`, out), s.replace('@LANGUES@', () => buttons).replace('@CODE@', l.toUpperCase()).replace('__NOM__', () => (L.item || LANGS.en.item)('${noun}', '${end}').replace(/^|$/g, '`')));
  }
  if (l === 'fr') continue;
  for (const k of Object.keys(l === 'en' ? EN : words(l))) if (!used.has(k)) console.log(`${l}, traduction inutile :`, k);
  if (l !== 'en') { const own = words(l), todo = Object.keys(EN).filter((k) => used.has(k) && !(k in own)); todos += todo.length; if (todo.length) console.log(`${l}, ${todo.length} textes restés en anglais :\n${todo.map((k) => `  ${JSON.stringify(k)}: "",`).join('\n')}`); }
}
if (missing.size) console.log(`${missing.size} textes sans traduction, dans aucune langue :\n${[...missing].map((k) => `  ${JSON.stringify(k)}: "",`).join('\n')}`);

const faces = Object.entries(LANGS).filter(([, L]) => L.font).map(([l, L]) => `@font-face { font-family: "Pixels ${l}"; src: url(fonts/${L.font}.woff2) format('woff2'); font-display: swap; size-adjust: ${L.size}%; }
html[data-l=${l}] body { font-family: Jersey, "Pixels ${l}", system-ui, sans-serif;${L.fake ? ' font-weight: 700;' : ''} }${L.fake ? ` html[data-l=${l}] :is(b, h1, h2, h3, h4) { font-weight: 700; }` : ''}`).join('\n');
writeFileSync(new URL('style.css', out), `${swap(read(at('style.css')), 'font-display: swap; }', 'font-display: swap; font-weight: 400 900; }', 'style.css')}
/* les autres langues : ce que Jersey 15 ne sait pas écrire */
${faces}
@font-face { font-family: Noms; src: url(fonts/noms-h.woff2) format('woff2'); unicode-range: U+2E80-9FFF; } @font-face { font-family: Noms; src: url(fonts/noms-k.woff2) format('woff2'); unicode-range: U+AC00-D7A3; } @font-face { font-family: Noms; src: url(fonts/ru.woff2) format('woff2'); unicode-range: U+0400-04FF; }
html[data-l=ko] body { word-break: keep-all; overflow-wrap: anywhere; } html[data-l=ja] body { line-break: strict; word-break: auto-phrase; } html[data-l=zh] body { line-break: strict; } html[data-l=de] body, html[data-l=ru] body { overflow-wrap: break-word; }
.hc > span { max-width: 100%; text-align: center; overflow-wrap: anywhere; } html[data-l=ru] .hc { font-size: 17px; } .crew .slots .hc { font-size: 14px; } html[data-l=ru] .crew .slots .hc { font-size: 13px; } .crew .slots .hc .pill.can-evo { font-size: 12px; padding: 0 3px 2px; max-width: 100%; } html[data-l=de] .crew .slots .hc .pill.can-evo { font-size: 11px; padding-inline: 1px; } @media (max-width: 520px) { .rsv h3 { font-size: 17px; flex: none; } .rsv .pill { font-size: 15px; padding-inline: 4px; } html[data-l=ru] .duel .faces b { font-size: 14px; } html[data-l=ru] .mi, html[data-l=ja] .mi { font-size: 19px; } }
.card .cost, .hc .tag, .pill { overflow-wrap: normal; white-space: nowrap; } .card > span:not(.cost) { max-width: 100%; overflow-wrap: anywhere; } @media (max-width: 520px) { html[data-l=de] .card, html[data-l=ru] .card, html[data-l=ja] .card { font-size: 14px; } }
.duel .faces b, .rsv h3 { white-space: nowrap; } @media (max-width: 520px) { html[data-l=de] .qtabs button, html[data-l=ru] .qtabs button { font-size: 18px; padding-inline: 4px; } } #modal .panel > .row:has([data-a=tuto]) { flex-wrap: wrap; } #modal .row:has([data-a=tuto]) > [data-a=tuto] { flex: 1 0 100%; }
@media (max-width: 520px) { html:is([data-l=en], [data-l=de], [data-l=ja]) .ptabs { display: flex; } html:is([data-l=en], [data-l=de], [data-l=ja]) .ptabs button { flex: 1 1 auto; padding-inline: 3px; } }
.langs { display: grid; grid-template-columns: repeat(auto-fit, minmax(104px, 1fr)); gap: 9px; margin: 8px 0 14px; } .langs button { padding: 5px 6px 9px; justify-content: center; font-family: Jersey, Noms, system-ui, sans-serif; } .langs .on { background: #d8437a; }
`);
writeFileSync(new URL('index.html', out), swap(read(here('index.html')), '@LANGS@', JSON.stringify(Object.fromEntries(Object.entries(LANGS).map(([l, L]) => [l, L.html || l]))), 'index.html'));
cpSync(here('pc.js'), new URL('pc.js', out));
const zip = 'world-defense-navigateur.zip'; execFileSync('zip', ['-qr', `../${zip}`, '.'], { cwd: fileURLToPath(out) }); console.log(`dist/${zip}`);
// npm run itch -- --complet : l'envoi automatique s'arrête ici tant que la version n'est pas traduite en entier, patchnote compris
const old = !read(here('patches.txt')).includes(`version: '${version}'`); if (old) console.log(`Le patchnote anglais (patches.txt) n'a pas la ${version}.`);
if (process.argv.includes('--complet') && (missing.size || todos || old)) { console.log('Traduction incomplète : rien ne sera envoyé.'); process.exit(3); }
