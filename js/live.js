// Mises à jour en direct. Le site contient version.json : un numéro de build et la liste des fichiers.
// Au démarrage puis toutes les minutes, on le relit. S'il a changé, on retélécharge les fichiers et on recharge la page,
// jamais pendant un combat. Sans version.json (en local, ou sur Claude), rien ne se passe.
const EVERY = 60000, KEY = 'wd-build', WAIT = 10;
const mem = { get: () => { try { return localStorage.getItem(KEY); } catch { return null; } }, set: (v) => { try { localStorage.setItem(KEY, v); return true; } catch { return false; } } };
export const live = { busy: () => false, save: () => {}, build: null, next: null };
let bar = null, left = 0, timer = 0, tick = 0;

async function read() {
  const r = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (r.status === 404) return null; if (!r.ok) throw new Error(r.status); const v = await r.json(); return v.build && Array.isArray(v.files) ? v : null;
}
// remplace les fichiers gardés par le navigateur, pour ne jamais mélanger deux versions
async function install(v) {
  const all = await Promise.all(v.files.map((f) => fetch(f, { cache: 'reload' }))); if (all.some((r, i) => !r.ok && /\.(html|js|css)$/.test(v.files[i]))) throw new Error('fichier manquant'); // une image ou une licence absente n'empêche pas de jouer
  await Promise.all(all.map((r) => r.arrayBuffer())); if (!mem.set(v.build)) return false; live.save(); location.reload(); return true;
}
function show() {
  if (!bar) { bar = document.createElement('div'); bar.id = 'maj'; bar.setAttribute('role', 'status'); bar.innerHTML = '<span></span><button type="button">Maintenant</button>'; bar.querySelector('button').addEventListener('click', () => { if (!live.busy()) go(); }); document.body.append(bar); left = WAIT; }
  const busy = live.busy(); bar.classList.toggle('wait', busy); if (busy) left = WAIT;
  bar.firstChild.textContent = busy ? 'Nouvelle version prête. Elle s\'installera après le combat.' : left > 0 ? `Nouvelle version ! Mise à jour dans ${left} s` : 'Mise à jour…';
  if (!busy && left-- <= 0) go();
}
async function go() {
  clearInterval(tick); const v = live.next; bar.firstChild.textContent = 'Mise à jour…';
  try { if (await install(v)) return; } catch { /* rien n'a changé */ }
  live.skip = v.build; // on ne repropose pas une version qui refuse de s'installer : le prochain chargement de la page réessaiera
  bar.remove(); bar = null; live.next = null;
}
async function check() {
  if (live.next || document.hidden) return;
  try { const v = await read(); if (!v) { if (!live.build) clearInterval(timer); return; } if (v.build === live.build || v.build === live.skip) return; live.next = v; show(); tick = setInterval(show, 1000); } catch { /* hors ligne */ }
}
(async () => {
  let v; try { v = await read(); } catch { v = undefined; } if (v === null) return;
  const had = mem.get(); live.build = v?.build ?? had;
  if (v && had && had !== v.build) { try { if (await install(v)) return; } catch { live.build = had; } } else if (v) mem.set(v.build);
  timer = setInterval(check, EVERY); document.addEventListener('visibilitychange', check); live.check = check; window.WDLive = live;
})();
