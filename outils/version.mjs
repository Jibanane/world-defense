// Écrit version.json : à lancer avant chaque envoi sur GitHub (npm run version). C'est ce fichier qui prévient les joueurs.
import { createHash } from 'node:crypto'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), list = (d) => readdirSync(new URL(d, root)).sort().map((f) => d + f);
const files = ['index.html', 'style.css', 'manifest.webmanifest', ...list('fonts/'), ...list('images/'), ...list('js/')], h = createHash('sha256');
for (const f of files) h.update(f).update(readFileSync(new URL(f, root)));
const v = { version: JSON.parse(readFileSync(new URL('package.json', root))).version, build: h.digest('hex').slice(0, 12), files };
writeFileSync(new URL('version.json', root), JSON.stringify(v, null, 1) + '\n'); console.log(v.version, v.build, files.length, 'fichiers');
const { RELEASES } = await import('../serveur/src/annonces.js'); if (!RELEASES.some((r) => r.v === v.version)) console.warn(`\nATTENTION : pas d'annonce Discord pour la ${v.version}. L'ajouter dans serveur/src/annonces.js, en anglais.`);
