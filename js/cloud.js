// Une seule partie pour tous les appareils. Dans la version privée, la page garde la partie dans le compte Claude de la personne qui joue :
// chaque appareil l'envoie quand elle avance, et reçoit celle des autres. Ailleurs (site public, en local), rien ne se passe.
// `base` est la dernière partie commune à cet appareil et au compte. Si seul le compte a changé, on la prend ; si seul l'appareil a changé, on l'envoie ;
// si les deux ont changé, la personne choisit. Rien n'est remplacé pendant un combat ou le tutoriel.
const SOFT = ['seen', 'sound', 'music', 'vol', 'patch', 'sort', 'daily', 'nosave']; // réglages de l'appareil : ils ne comptent pas comme une avancée
const MINE = ['sound', 'music', 'vol'], MAX = 240000;
const sum = (s) => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; } return `${s.length}.${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`; };
const progress = (j) => sum(JSON.stringify(Object.keys(j).filter((k) => !SOFT.includes(k)).sort().map((k) => [k, j[k]])));
const fresh = (j) => !j.story && !j.rush && !j.best && !j.ws && j.heroes.length <= 3 && j.gems <= 300;
const token = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function createCloud({ St, busy, blocked, ask, done, toast }) {
  const mem = (slot) => `wd-cloud-${slot}`;
  let db = null, uid = null, slot = null, off = null, base = null, remote; // remote : undefined tant que le compte n'a pas répondu, null s'il est vide
  let sending = null, wait = 0, later = 0, state = 'off', first; const ready = new Promise((r) => { first = r; });
  const keep = (t, h) => { base = { t, h }; try { localStorage.setItem(mem(slot), JSON.stringify(base)); } catch { /* stockage plein : on redemandera */ } };
  const recall = () => { try { const b = JSON.parse(localStorage.getItem(mem(slot))); return b?.t && b.h ? b : null; } catch { return null; } };

  function watch() {
    off?.(); slot = St.slot(); base = recall(); remote = undefined; state = 'wait'; const mine = slot;
    off = db.doc(`data/users/${uid}/${slot}`).onSnapshot((snap) => {
      if (mine !== slot || snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      const d = snap.exists ? snap.data() : null; if (d && d.t === sending) return;
      remote = d; step(); first();
    }, () => { if (mine === slot) { state = 'off'; off = null; first(); } });
  }
  function take(j) {
    const own = Object.fromEntries(MINE.map((k) => [k, St.S[k]])); St.replaceSave({ ...j, ...own }); keep(remote.t, progress(St.S)); state = 'ok'; done(); toast('Ta partie est à jour');
  }
  async function send() {
    const body = St.pack(), h = progress(St.S), t = token(), mine = slot; if (body.length > MAX) { state = 'big'; return; }
    sending = t; state = 'send';
    try { await db.doc(`data/users/${uid}/${slot}`).set({ t, at: Date.now(), save: body }); if (mine === slot) { remote = { t, at: Date.now(), save: body }; keep(t, h); state = 'ok'; } }
    catch { if (mine === slot) { state = 'late'; later = Date.now() + 20000; } }
    sending = null;
  }
  // compare l'appareil, le compte et leur dernière partie commune
  function step() {
    if (!db || !off || sending || St.stale()) return; if (St.slot() !== slot) return watch(); if (remote === undefined || Date.now() < later) return;
    const now = progress(St.S), moved = !base || base.h !== now;
    if (!remote) { if (!fresh(St.S)) send(); else state = 'ok'; return; }
    if (base?.t === remote.t) { if (moved) send(); else state = 'ok'; return; }
    const j = St.unpack(remote.save); if (!j) { state = 'old'; return; } // écrite par une version plus récente du jeu : on n'y touche pas
    if (progress(j) === now) { keep(remote.t, now); state = 'ok'; return; }
    if (busy()) { state = 'busy'; return; }
    if (base ? !moved : fresh(St.S)) return blocked() && !fresh(St.S) ? undefined : take(j);
    state = 'ask'; if (blocked()) return;
    const seen = remote; ask(St.S, j, seen.at, (theirs) => { if (remote !== seen) return step(); if (theirs) take(j); else { keep(seen.t, 'x'); send(); } });
  }
  const soon = (ms) => { clearTimeout(wait); wait = setTimeout(step, ms); };

  (async () => {
    if (!window.claude?.use) return first();
    try { const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); uid = await u?.id(); if (!d || !uid) return first(); db = d; } catch { return first(); }
    watch(); St.onSave(() => soon(2500)); setInterval(step, 4000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) step(); }); // on quitte le jeu : la partie part tout de suite
  })();
  const SAY = { ok: 'Ta partie te suit sur tous tes appareils.', send: 'Ta partie est en train de partir sur ton compte.', wait: 'Le jeu cherche ta partie sur ton compte.', late: 'Ta partie n\'a pas pu partir. Le jeu va réessayer.', busy: 'Une partie plus récente arrivera après ce combat.', ask: 'Deux parties différentes : le jeu va te demander laquelle garder.', old: 'Ta partie vient d\'une version plus récente. Recharge la page.', big: 'Ta partie est trop lourde pour partir sur ton compte.' };
  return { ready, step, get state() { return state; }, line: () => (SAY[state] ? `<p class="m">${SAY[state]}</p>` : '') };
}
