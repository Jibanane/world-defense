// Le compte Discord du joueur et ses amis. Le serveur est à part (dossier serveur/ du dépôt) ; sans adresse, tout ceci dort et le jeu se joue comme avant.
// La session reste dans ce navigateur, hors de la sauvegarde : copier sa partie ne donne jamais son compte.
// le serveur ne répond qu'aux pages de sa liste (ORIGINS, dans serveur/wrangler.jsonc). Ailleurs, comme dans Claude, l'onglet Amis le dit simplement
const HOME = ['https://jibanane.github.io', 'https://html-classic.itch.zone', 'https://html.itch.zone', 'jeu://app']; // jeu://app : la version PC (outils/itch/pc)
export const SERVEUR = globalThis.WDSERVEUR || (HOME.includes(location.origin) ? 'https://world-defense.jibanane59.workers.dev' : '');
const KEY = 'wd-compte', INVITE = 'wd-ami', GAP = 60000;
const mem = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* stockage indisponible */ } } };
const hex = (u) => [...new Uint8Array(u)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const SAY = { code: 'Ce n\'est pas le bon code.', expire: 'Ce code ne marche plus. Recommence la connexion.', perdu: 'Ce code n\'est pas reconnu. Vérifie-le, ou prends-en un nouveau.', inconnu: 'Aucun joueur n\'a ce code.', soi: 'C\'est ton propre code.', plein: 'La liste d\'amis est pleine.', deja: 'Tu l\'as déjà partagé.', attends: 'Attends une minute entre deux partages.', assez: 'Tu as assez partagé pour aujourd\'hui.', absent: 'Rejoins d\'abord le serveur Discord du jeu.', salon: 'Discord n\'a pas pris le message. Réessaie plus tard.', rien: 'Il n\'y a rien à partager pour l\'instant.', ferme: 'Ce salon n\'est pas encore ouvert.', session: 'Ta connexion a expiré. Relie ton compte à nouveau.', reseau: 'Le serveur ne répond pas. Réessaie dans un moment.' };

// un lien d'invitation : …/#ami=CODE. On le garde jusqu'à ce que le joueur ait relié son compte
// le lien donné par le bouton du salon Discord : …/#code=CODE. Le code se place dans la case, et c'est le joueur qui valide
let given = ''; function link() {
  const m = SERVEUR && /^#(?:ami=([A-Z0-9]{10})|code=([A-Z0-9]{12}))$/i.exec(location.hash); if (!m) return false;
  if (m[1]) mem.set(INVITE, m[1].toUpperCase()); else given = m[2].toUpperCase(); history.replaceState(null, '', location.pathname + location.search); return true;
}
link();

export function createCompte({ profile, skip, change }) {
  let token = SERVEUR ? mem.get(KEY) : null, key = null, hash = null, wait = 0, sent = null, last = 0, asking = null;
  const C = { on: !!SERVEUR, me: null, friends: [], salons: [], role: null, pending: false, error: null, get linked() { return !!token; }, get invite() { return mem.get(INVITE); }, drop: () => mem.set(INVITE, null), get given() { return token ? '' : given; }, get twice() { const t = !!token && !!given; if (t) given = ''; return t; } }; // twice : un code reçu alors que le compte est déjà relié
  addEventListener('hashchange', () => { if (link()) change('link'); }); // le lien peut arriver dans une page déjà ouverte
  const out = () => { token = null; C.me = null; C.friends = []; C.salons = []; C.role = null; sent = null; mem.set(KEY, null); };
  async function call(method, path, body) {
    let r, j; try { r = await fetch(SERVEUR + path, { method, headers: { ...(token && { authorization: `Bearer ${token}` }), ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) }); j = await r.json(); } catch { throw new Error('reseau'); }
    if (r.ok) return j; if (r.status === 401) { out(); change(); } throw new Error(SAY[j?.error] ? j.error : 'reseau');
  }
  // l'empreinte se calcule avant le clic : un navigateur n'ouvre un onglet que pendant l'appui
  C.prepare = async () => { if (!C.on || token || key) return; const k = hex(crypto.getRandomValues(new Uint8Array(32))); key = k; hash = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k))); };
  C.open = () => { if (!hash) return false; C.pending = true; C.error = null; return !!window.open(`${SERVEUR}/login?c=${hash}&o=${encodeURIComponent(location.origin)}`, '_blank'); };
  C.cancel = () => { C.pending = false; C.error = null; key = hash = null; return C.prepare(); };
  C.enter = async (code) => {
    if (!C.on || token || asking) return; asking = true; let what;
    try { const j = await call('POST', '/token', { ...(key && { key }), code }); token = j.token; C.role = j.role; mem.set(KEY, token); given = ''; C.pending = false; C.error = null; key = hash = null; await C.load(); push(); what = 'linked'; }
    catch (e) { C.error = e.message === 'expire' && !C.pending ? 'perdu' : e.message; what = 'error'; if (e.message === 'expire') { C.pending = false; key = hash = null; await C.prepare(); } } finally { asking = null; } change(what);
  };
  addEventListener('message', (e) => { if (C.pending && e.origin === SERVEUR && e.data?.wd === 'code') C.enter(String(e.data.code)); });
  C.load = async () => { if (!token) return; try { const j = await call('GET', '/me'); C.me = j.me; C.friends = j.friends; C.salons = j.salons || []; C.error = null; } catch (e) { C.error = e.message; } };
  C.add = async (code) => { try { const j = await call('POST', '/friends', { code }); C.drop(); await C.load(); return j; } catch (e) { if (!['reseau', 'session'].includes(e.message)) C.drop(); throw e; } }; // sans réseau, l'invitation attend le prochain essai
  C.remove = async (pid) => { await call('DELETE', `/friends/${pid}`); C.friends = C.friends.filter((f) => f.pid !== pid); };
  C.renew = async () => { C.me.code = (await call('POST', '/code')).code; };
  C.verify = async () => { C.role = (await call('POST', '/role')).role; };
  C.share = (kind, hero) => call('POST', '/share', { kind, profile: profile(), ...(hero && { hero }) });
  C.logout = async () => { await call('POST', '/logout').catch(() => {}); out(); await C.prepare(); };
  C.erase = async () => { await call('DELETE', '/me'); out(); await C.prepare(); };
  // le profil part quand il a changé, au plus une fois par minute
  async function push() {
    clearTimeout(wait); wait = 0; if (!token || skip()) return; const p = JSON.stringify(profile()); if (p === sent) return;
    const late = last + GAP - Date.now(); if (late > 0) { wait = setTimeout(push, late); return; } last = Date.now();
    try { await call('PUT', '/me', JSON.parse(p)); sent = p; } catch { /* on réessaiera à la prochaine sauvegarde */ }
  }
  C.soon = () => { if (token && !wait) wait = setTimeout(push, 3000); };
  return C;
}
