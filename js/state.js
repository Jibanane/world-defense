// La progression : sauvegarde, invocations, évolutions, équipement, World Rush et histoire. Aucun affichage ici.
import * as D from './data.js';
import { makeWaves, addPassers } from './battle.js';

const KEY = 'world-rush-1', TEST = 'world-rush-1-test';
const MODE = 'world-rush-mode'; export let testing = false; // deux sauvegardes à part : la partie normale, et la partie admin où la console dev marche
const R = () => Math.random();
const pick = (a) => a[Math.floor(R() * a.length)];
export let S = null;
const listeners = []; export const onSave = (f) => listeners.push(f);
export const uid = () => (S.uid = (S.uid || 0) + 1);

export function fresh() {
  S = { v: 1, uid: 0, gold: 300, gems: 300, dice: 3, crystals: 3, cubes: 0, cores: 0, ws: 0, wsMiss: 0, wsv: 2, pityM: 0, auto: {}, sort: 'rar', ess: { braise: 0, givre: 0, sylve: 0, foudre: 0, ombre: 0 }, seals: { givre: 0, eclipse: 0 }, parts: {}, daily: null, pond: 0, fishNo: 0, heroes: [], items: [], team: [], story: 0, rush: null, best: 0, tops: 0, pity: 0, eclipseWins: 0, dex: {}, seen: {}, sound: true };
  for (const k of ['tison', 'mousse', 'neve']) { const h = newHero(k); h.trait = null; h.pot = [0.5, 0.5, 0.5]; S.heroes.push(h); S.team.push(h.id); }
  return S;
}
const read = (k) => { try { const j = JSON.parse(localStorage.getItem(k)); return j?.v === 1 ? j : null; } catch { return null; } }; // première visite, ou stockage indisponible
// une sauvegarde d'avant la 0.3 comptait 8 World Stages
// avant la 0.9.3, un dé relançait aussi les traits : autant de cristaux de trait que de dés gardés
function adopt(j) { fresh(); if (!j) return; S = { ...S, ...j }; if (j.crystals == null) S.crystals = Math.max(3, j.dice || 0); if (!j.wsv) { S.wsv = 2; S.ws = (j.ws || 0) >= 8 ? D.STAGES : Math.floor(((j.ws || 0) * D.STAGES) / 8); } const r = S.rush; if (r?.event && !testing && !D.LIVE.includes(r.event.type)) { r.event = null; r.calm = 0; } }
const mode = (v) => { try { if (v == null) return localStorage.getItem(MODE); localStorage.setItem(MODE, v); } catch { return null; } };
export const hasAdmin = () => testing || !!read(TEST);
export function load() { const t = read(TEST), m = mode(); testing = !!t && m !== 'normal'; adopt(testing ? t : read(KEY)); return S; }
// sur Claude, chaque partie a sa version du jeu : la normale joue la version publique, l'admin la version en développement. Changer de partie recharge donc la page
const TWO = globalThis.WDBUILD != null; let leaving = false;
function leave(admin, copy, j) { save(); leaving = true; mode(admin ? 'admin' : 'normal'); try { if (j) localStorage.setItem(KEY, JSON.stringify(j)); if (admin && (copy || !read(TEST))) localStorage.setItem(TEST, localStorage.getItem(KEY) || JSON.stringify(S)); } catch { /* stockage indisponible */ } location.reload(); return true; }
// passe d'une partie à l'autre. La première partie admin est une copie de la partie normale ; `copy` recommence depuis cette copie
export function swap(admin = !testing, copy = false) { if (TWO) return leave(admin, copy); save(); const real = structuredClone(S); testing = admin; mode(admin ? 'admin' : 'normal'); adopt(admin ? (!copy && read(TEST)) || read(KEY) || real : read(KEY)); save(); }
export function save() { if (leaving) return; try { localStorage.setItem(testing ? TEST : KEY, JSON.stringify(S)); } catch { S.nosave = true; } for (const f of listeners) f(); }
// une partie qui voyage d'un appareil à l'autre, par le presse-papiers. WD2 : compressée, et les stats arrondies au millième (vers le haut, pour garder leur lettre), sinon le code est trop long pour un message
const squeeze = async (bytes, S2) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(S2)).arrayBuffer());
export async function exportSave() {
  save(); const j = structuredClone((testing && read(KEY)) || S); for (const h of j.heroes) h.pot = h.pot.map((x) => Math.ceil(x * 1000 - 1e-9) / 1000); const t = new TextEncoder().encode(JSON.stringify(j)), b64 = (u) => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s); };
  try { return `WD2.${b64(await squeeze(t, new CompressionStream('deflate-raw')))}`; } catch { return `WD1.${b64(t)}`; } // navigateur trop ancien : le code long marche encore
}
export async function readSave(code) { try { const v = code.slice(0, 4), b = Uint8Array.from(atob(code.slice(4).replace(/\s/g, '')), (c) => c.charCodeAt(0)); if (v !== 'WD1.' && v !== 'WD2.') return null; return unpack(new TextDecoder().decode(v === 'WD2.' ? await squeeze(b, new DecompressionStream('deflate-raw')) : b)); } catch { return null; } }
// la même partie sur plusieurs appareils (cloud.js) : une place pour la partie normale, une pour la partie admin
export const slot = () => (testing ? 'admin' : 'partie'), pack = () => JSON.stringify(S);
export function replaceSave(j) { adopt(j); save(); }
export function unpack(t) { try { const j = JSON.parse(t); return j?.v === 1 && Array.isArray(j.heroes) && j.heroes.length && j.heroes.every((h) => D.HEROES[h.key]) && Array.isArray(j.team) && Number.isInteger(j.story) && !/[<>]/.test(t) ? j : null; } catch { return null; } }
export function importSave(j) { if (TWO && testing) return leave(false, false, j); testing = false; mode('normal'); adopt(j); save(); }
export function wipe() { fresh(); save(); }

// ---------- héros ----------
export function rollTrait() { const e = Object.entries(D.TRAITS); let q = R() * e.reduce((a, [, t]) => a + t.w, 0); for (const [k, t] of e) if ((q -= t.w) <= 0) return k; return 'vif'; }
export function newHero(key) { S.dex[key] = Math.max(S.dex[key] || 0, 1); return { id: uid(), key, lvl: 1, xp: 0, form: 0, trait: R() < D.SUMMON_TRAIT ? rollTrait() : null, pot: [R(), R(), R()], eq: {} }; }
export const hero = (id) => S.heroes.find((h) => h.id === id);
export const item = (id) => S.items.find((i) => i.id === id);
export const spa = (rate) => 1 / rate; // secondes entre deux attaques
export const team = () => S.team.map(hero).filter(Boolean);
export const grade = (p) => (p > 0.95 ? 'S' : p > 0.8 ? 'A' : p > 0.55 ? 'B' : p > 0.25 ? 'C' : 'D');
export const itemPower = (it, k) => (it.st[k] || 0) * (1 + 0.15 * it.up);
export function stats(h, { grip = false } = {}) {
  const b = D.HEROES[h.key], t = D.TRAITS[h.trait] || {}, its = D.GEAR ? Object.values(h.eq).map(item).filter(Boolean) : []; const eq = (k) => its.reduce((a, i) => a + itemPower(i, k), 0);
  const off = Object.fromEntries((b.passives || []).filter((p) => h.form < p[2]).flatMap((p) => p.slice(3)).map((k) => [k, 0])); // passifs pas encore débloqués par l'évolution
  // Azimut : l'attaque dépend de la forme, et change en combat à la 2e
  const own = b.par?.[h.form] || {}, kind = own.kind || b.kinds?.[h.form] || b.kind, late = own.late || (b.gallop && h.form === 1 ? { rank: b.gallop, kind: b.kind, rush: b.rush, say: 'gallop', gift: 'débloque le Galop' } : null);
  const luck = (k) => 1 + D.NUDGE[grade(h.pot[k])], farm = kind === 'farm';
  return { ...b, ...off, kind, late, ...(b.spot && { spot: b.spot[h.form] }), actives: (b.actives || []).filter((a) => h.form >= a.form), id: h.id, key: h.key, form: h.form, trait: h.trait, max: t.solo ? 1 : b.max || 3, name: b.names[h.form],
    dmg: b.dmg * (own.force || 1) * (1 + 0.08 * (h.lvl - 1)) * D.FORM_MUL[h.form] * (0.85 + 0.3 * h.pot[0]) * (1 + (t.dmg || 0) + eq('dmg')) * (grip && !t.immune ? 0.6 : 1),
    rate: b.rate * (own.pace || 1) * (farm ? luck(1) : 0.9 + 0.2 * h.pot[1]) * (1 + (t.rate || 0) + eq('rate')), range: b.range * (own.reach || 1) * (0.95 + 0.1 * h.pot[2]) * (1 + 0.05 * h.form) * (1 + (t.range || 0) + eq('range')),
    cost: Math.round(b.cost * (1 + (t.cost || 0))), crit: (b.crit || 0) + (t.crit || 0) + eq('crit'), boss: t.boss, orb: (t.orb || 0) + (t.gold || 0),
    income: b.income && b.income * (1 + 0.02 * (h.lvl - 1)) * [1, 1.25, 1.6][h.form] * luck(0) * (1 + (t.gold || 0) + (t.dmg || 0)), immune: t.immune, grip: grip && !t.immune, noFreeze: its.some((i) => i.noFreeze) || !!{ ...b, ...off }.noFreeze, nightEye: its.some((i) => i.nightEye) };
}
export const power = (h) => { const s = stats(h); return Math.round(s.dmg * s.rate * (1 + s.crit * 1.2) * (s.arc ? 8 : 6) + s.range * 4 + (s.income || 0) * 8 + (s.kind === 'halo' ? 120 : 0)); };
export const xpNeed = (h) => 30 + h.lvl * 18 + h.lvl ** 2 * 1.5;
export const trainCost = (h, half) => Math.round((25 + h.lvl * 14 + h.lvl ** 2 * 2.2) * (half ? 0.5 : 1));
export const atCap = (h) => h.lvl >= D.FORM_CAP[h.form];
function gainXp(h, n) { let up = 0; h.xp += n; while (!atCap(h) && h.xp >= xpNeed(h)) { h.xp -= xpNeed(h); h.lvl++; up++; } if (atCap(h)) h.xp = 0; return up; }
export function train(h, half) { const c = trainCost(h, half); if (atCap(h) || S.gold < c) return false; S.gold -= c; h.lvl++; track('train'); save(); return true; }
export const evolveCost = (h) => D.PATHS[h.key]?.[h.form] || D.EVOLVE[h.form] || null;
export const part = (k) => S.parts[k] || 0;
// les héros à avoir dans l'équipe, à leur dernière forme, pour cette évolution : [clé, vrai s'il y est]
export const allies = (c) => (c?.with || []).map((k) => [k, team().some((h) => h.key === k && h.form === 2)]);
export function canEvolve(h) { const c = evolveCost(h); return !!c && c.gold != null && atCap(h) && S.gold >= c.gold && S.cores >= (c.core || 0) && S.ess[D.HEROES[h.key].type] >= c.ess && Object.entries(c.part || {}).every(([k, n]) => part(k) >= n) && allies(c).every(([, ok]) => ok); }
export function evolve(h) { if (!canEvolve(h)) return false; const c = evolveCost(h); S.gold -= c.gold; S.cores -= c.core || 0; S.ess[D.HEROES[h.key].type] -= c.ess; for (const [k, n] of Object.entries(c.part || {})) S.parts[k] -= n; grow(h); save(); return true; }
const grow = (h) => { h.form++; S.dex[h.key] = Math.max(S.dex[h.key], h.form + 1); };
// un dé relance les stats, un cristal relance le trait. keep : la stat gardée (0 à 2), contre un cube en plus du dé
export function reroll(h, what, keep = []) { const held = what === 'pot' ? keep.length : 0, coin = what === 'trait' ? 'crystals' : 'dice'; if (S[coin] < 1 || S.cubes < held) return false; S[coin]--; S.cubes -= held; if (what === 'trait') { let t; do t = rollTrait(); while (t === h.trait); h.trait = t; } else h.pot = h.pot.map((p, i) => (keep.includes(i) ? p : R())); save(); return true; }
export function toggleTeam(id) { if (S.team.includes(id)) { if (S.team.length < 2) return 'Garde au moins un héros dans l\'équipe.'; S.team = S.team.filter((x) => x !== id); } else { if (S.team.length >= 5) return 'L\'équipe est complète : retire d\'abord un héros.'; const key = hero(id).key; if (team().some((h) => h.key === key)) return `${D.HEROES[key].names[0]} est déjà dans l'équipe.`; S.team.push(id); } save(); return null; }
// glisser-déposer : pose un héros à une place de l'équipe (échange, remplace ou ajoute)
export function setSlot(id, i) {
  const t = S.team, at = t.indexOf(id), old = t[i], key = hero(id)?.key; if (!key || old === id) return null;
  if (at >= 0) { if (old) [t[at], t[i]] = [old, id]; else { t.splice(at, 1); t.push(id); } save(); return null; }
  if (team().some((h) => h.key === key && h.id !== old)) return `${D.HEROES[key].names[0]} est déjà dans l'équipe.`; if (old) t[i] = id; else t.push(id); save(); return null;
}
// ---------- défis : une façon spéciale de finir un niveau ----------
// le seul combattant de l'équipe, sans compter les personnages Trésor
export const alone = () => { const f = team().filter((h) => D.HEROES[h.key].kind !== 'farm'); return f.length === 1 ? f[0] : null; };
// le défi qui attend au niveau où en est la run. solo : le héros qui a fait seul toute la run ('' si l'équipe a changé)
export function rushDuel(r = S.rush) {
  const h = alone(); if (!r || h?.key !== 'azimut' || (r.solo != null && r.solo !== h.key)) return null;
  if (h.form === D.DUELS.monture.form && r.level === 10) return 'monture'; const q = D.DUELS.rotation;
  return h.form === q.form && r.level > q.from && r.level >= (r.duelFrom || 0) && !r.event && !part('boule') ? 'rotation' : null;
}
// la quête d'Azimut est toujours en route : il est seul depuis le début de la run, et le niveau 10 est devant lui
export const onTrail = (r = S.rush) => { const h = alone(); return !!r && h?.key === 'azimut' && h.form === D.DUELS.monture.form && (r.solo == null || r.solo === h.key) && r.level < 10; };
export const stageDuel = (n) => { const h = alone(), q = D.DUELS.couronne; return n === D.STAGES && h?.key === q.hero && h.form === q.form && !part('couronne') ? 'couronne' : null; };
// où en est un défi : ses conditions, dans l'ordre, et s'il est déjà réussi
export function duelState(k) {
  const q = D.DUELS[k], L = S.heroes.filter((h) => h.key === q.hero), h = L.find((x) => x.form === q.form), a = alone(), N = D.HEROES[q.hero].names; const list = [[`Avoir ${N[q.form]}`, !!h], ['Personne d\'autre dans l\'équipe, à part des personnages Trésor', !!h && a?.key === q.hero && a.form === q.form]];
  if (k === 'couronne') list.push(['World Stage 5 ouvert', stageOpen(D.STAGES)]); else { const r = S.rush, broken = !!r && r.solo != null && r.solo !== q.hero; list.push([r ? `Run en cours : niveau ${r.level}${broken ? ', mais d\'autres héros y ont combattu' : ''}` : 'Une run à commencer', !broken && (!r || k !== 'monture' || r.level <= 10)]); if (k === 'rotation' && r) list.push(['Pas de World Event en cours', !r.event]); }
  const prize = Object.keys(D.PATHS[q.hero][q.form].part || {})[0]; return { hero: h, list, prize, done: !h && L.some((x) => x.form > q.form), won: !!prize && part(prize) > 0 };
}
// compose l'équipe d'un défi (les personnages Trésor restent), et la remet comme avant
export function duelTeam(k) { const { hero: h } = duelState(k), q = D.DUELS[k]; if (!h) return false; const a = alone(); if (a?.key === q.hero && a.form === q.form) return true; S.oldTeam = [...S.team]; S.team = [h.id, ...team().filter((x) => D.HEROES[x.key].kind === 'farm').map((x) => x.id)]; save(); return true; }
export function restoreTeam() { const t = (S.oldTeam || []).filter(hero); if (t.length) S.team = t; S.oldTeam = null; save(); }
// où trouver un matériau : [lieu, ce qu'il donne, chance, destination]. mat : un artéfact, un type (essences), 'core' ou 'gold'
export function sources(mat) {
  const W = D.WORLDS[0], pc = (n) => `${Math.round(n * 100)} %`, ws = (n) => ({ to: 'stage', n, hard: 1, shut: !stageOpen(n) }), st = (n) => ({ to: 'stage', n, shut: n > S.story + 1 }), stages = (f) => W.stages.map((s, i) => [`World Stage ${i + 1} : ${s.name}`, ...f(i + 1), ws(i + 1)]), far = Math.max(1, S.ws);
  if (mat === 'core') return stages((n) => [`+${stageCores(n)}`, '100 %']);
  if (mat === 'cristal') return stages(() => ['1 à 3', '100 %']);
  if (D.PARTS[mat]?.hint && !D.PARTS[mat].duel) return []; // un indice, et rien d'autre
  if (mat === 'boule') return [[`Défi : ${D.DUELS.rotation.name}`, '×1', '100 %', { to: 'duel', k: 'rotation' }]];
  if (mat === 'couronne') return [[`Défi : ${D.DUELS.couronne.name}`, '×1', '100 %', { to: 'duel', k: 'couronne' }]];
  if (mat === 'sceau') return [['World Rush : battre un World Boss', '×1', '100 %', { to: 'rush' }], [`World Stage 5 : ${W.stages[4].name}`, '×1', S.ws >= D.STAGES ? pc(SEAL_ODDS) : '100 % la 1re fois', ws(5)]];
  if (mat === 'gold') return [[`World Stage ${far} : ${W.stages[far - 1].name}`, `+${35 + STAGE[far - 1].lvl * 9}`, '100 %', ws(far)], ['World Rush, de plus en plus en montant', `+${35 + (S.rush?.level || 1) * 9}`, '100 %', { to: 'rush' }], ['Vendre des héros', 'selon la rareté', '100 %', { to: 'team' }]];
  const T = D.TYPES[mat].name, ev = D.LIVE.map((k) => D.EVENTS[k]).find((e) => e.type === mat); return [[`World Stage ${far}, avec un héros ${T}`, far === D.STAGES ? '+4' : '+2', '100 %', ws(far)], [`World Rush, avec un héros ${T}`, '1 ou 2', 'Un type au hasard dans l\'équipe', { to: 'rush' }], ev && [`World Rush : battre ${D.ENEMIES[ev.boss].name}`, '+8', '100 %', { to: 'rush' }]].filter(Boolean);
}
// Narwenn du Lac Pris finit la partie 1 seule (les personnages Trésor sont permis) : un poisson gelé vient au pied de la montagne, et y reste jusqu'à ce qu'on le prenne
const lure = (n) => { const h = alone(); if (n === 1 && h?.key === 'narwenn' && h.form === 1 && !part('poisson') && !S.pond) { S.pond = 1; S.fishNo = Math.floor(R() * 5); } };
export function fish() { if (!S.pond) return false; S.pond = 0; S.parts.poisson = part('poisson') + 1; save(); return true; }
export const fisher = () => (team().some((h) => h.key === 'narwenn' && h.form === 1) ? D.FISHER[S.pond ? 'pond' : part('poisson') ? 'have' : 'hint'] : null); // ce que dit le vieux pêcheur, ou null s'il reste chez lui

// ---------- réserve : 100 places, ventes et verrou ----------
export const ROOM = 100;
export const SELL = { commun: 20, rare: 50, epique: 150, legendaire: 600, mythique: 1500, world: 1500, exclusif: 800 };
export const canSell = (h) => !h.lock && !S.team.includes(h.id);
export function worth(list) { const w = { n: list.length, gold: 0, dice: 0, ess: {} }; for (const h of list) { const b = D.HEROES[h.key]; w.gold += SELL[b.rar] * (1 + h.form); if (b.rar !== 'commun') w.dice++; w.ess[b.type] = (w.ess[b.type] || 0) + D.RARITY[b.rar].refund + h.form * 4; } return w; }
const pay = (w) => { S.gold += w.gold; S.dice += w.dice; for (const [t, n] of Object.entries(w.ess)) S.ess[t] += n; return w; };
export function sellHeroes(ids) { const L = ids.map(hero).filter((h) => h && canSell(h)), out = new Set(L); if (!L.length) return null; S.heroes = S.heroes.filter((h) => !out.has(h)); const ev = S.rush?.event; if (ev) ev.grips = ev.grips.filter((x) => hero(x)); const w = pay(worth(L)); save(); return w; }
export function lock(h) { h.lock = !h.lock; save(); return h.lock; }
export const ofRarity = (r) => S.heroes.filter((h) => D.HEROES[h.key].rar === r && canSell(h) && D.TRAITS[h.trait]?.tier !== 'mythique'); // la vente par rareté épargne les traits Mythiques
const RANK = Object.keys(D.RARITY), rank = (h) => ({ exclusif: 4.5 }[D.HEROES[h.key].rar] ?? RANK.indexOf(D.HEROES[h.key].rar));
export const SORTS = { rar: ['Rareté', (a, b) => rank(b) - rank(a) || b.lvl - a.lvl || a.key.localeCompare(b.key)], lvl: ['Niveau', (a, b) => b.lvl - a.lvl || rank(b) - rank(a)], pow: ['Puissance', (a, b) => power(b) - power(a)], id: ['Récents', (a, b) => b.id - a.id] };
export const reserve = () => S.heroes.filter((h) => !S.team.includes(h.id)).sort((SORTS[S.sort] || SORTS.rar)[1]);

// ---------- invocation ----------
export const PULL = 30, PULL10 = 270, PITY = 50, HOUR = 3600000;
// La bannière change à chaque heure pleine : la même pour tout le monde, sans rien enregistrer.
// SPOT : une bannière imposée à tous entre deux instants (heure universelle, donc le même moment partout). Les chances par rareté ne bougent pas, et la rotation reprend seule à la fin.
const SPOT = { from: Date.UTC(2026, 11, 25, 15), until: Date.UTC(2026, 11, 25, 16), heads: ['azimut'] };
export function banner(now = Date.now()) {
  const spot = now >= SPOT.from && now < SPOT.until ? SPOT : null, id = spot ? Math.floor(spot.from / HOUR) : Math.floor(now / HOUR) + (S.bannerSkip || 0), of = (r) => Object.keys(D.HEROES).filter((k) => D.HEROES[k].rar === r); const L = of('legendaire'), E = of('epique'), M = of('mythique');
  const pool = { mythique: [M[id % M.length]], legendaire: [L[id % L.length]], epique: [E[Math.floor(id / L.length) % E.length]], rare: of('rare'), commun: of('commun') };
  if (spot) for (const k of spot.heads) pool[D.HEROES[k].rar] = [k];
  const stars = [...pool.mythique, ...pool.legendaire, ...pool.epique]; return { id: spot ? `spot${id}` : id, pool, stars, heads: [...new Set([...(spot?.heads || []), ...stars])].slice(0, 2), ends: spot ? spot.until : (Math.floor(now / HOUR) + 1) * HOUR };
}
export const odds = (b) => Object.entries(b.pool).flatMap(([r, ks]) => ks.map((k) => [k, D.RARITY[r].rate / ks.length]));
export const PITY_M = 200;
export function summon(n) {
  const c = n === 10 ? PULL10 : PULL; if (S.gems < c || S.heroes.length + n > ROOM) return null; S.gems -= c; const out = [], pool = banner().pool, sold = [];
  for (let i = 0; i < n; i++) {
    S.pity++; S.pityM++; let q = R() * 100, rar = 'commun'; for (const k of ['mythique', 'legendaire', 'epique', 'rare']) { if ((q -= D.RARITY[k].rate) < 0) { rar = k; break; } }
    if (S.pityM >= PITY_M) rar = 'mythique'; else if (S.pity >= PITY && rar !== 'mythique') rar = 'legendaire'; if (n === 10 && i === 9 && rar === 'commun' && out.every((h) => D.HEROES[h.key].rar === 'commun')) rar = 'rare'; if (rar === 'legendaire') S.pity = 0; if (rar === 'mythique') S.pityM = 0;
    const key = pick(pool[rar]), isNew = !S.dex[key], h = newHero(key); out.push(h); h.fresh = isNew;
    if (S.auto[rar] && !isNew && D.TRAITS[h.trait]?.tier !== 'mythique') sold.push(h); else S.heroes.push(h); // la vente auto garde les nouveaux et les traits Mythiques
  }
  out.sold = sold.length ? pay(worth(sold)) : null; out.gone = new Set(sold); track('summon', n); save(); return out;
}

// ---------- équipement ----------
export function dropItem(luck = 0, force = null) {
  const q = R() - luck, rar = force || (q < 0.03 ? 'legendaire' : q < 0.15 ? 'epique' : q < 0.45 ? 'rare' : 'commun'); const slot = pick(Object.keys(D.SLOTS)), T = D.ITEMS[slot], mul = D.ITEM_RAR[rar] * (0.85 + R() * 0.3);
  const st = { [T.stat]: T.base * mul }; if (rar !== 'commun') { const k = pick(['dmg', 'rate', 'range', 'crit'].filter((x) => x !== T.stat)); st[k] = { dmg: 0.03, rate: 0.025, range: 0.015, crit: 0.02 }[k] * mul; }
  const it = { id: uid(), slot, rar, name: `${pick(T.names)} ${D.ITEM_SUFFIX[rar]}`, st, up: 0 }; S.items.push(it); return it;
}
export function giveExclusive(ev) { const it = { id: uid(), up: 0, ...structuredClone(D.EXCLUSIVE[ev]) }; S.items.push(it); return it; }
export const forgeCost = (it, half) => Math.round(40 * (it.up + 1) * (D.ITEM_RAR[it.rar] || 4) * (half ? 0.5 : 1));
export function forge(it, half) { const c = forgeCost(it, half); if (it.up >= 5 || S.gold < c) return false; S.gold -= c; it.up++; save(); return true; }
export const sellPrice = (it) => Math.round(20 * (D.ITEM_RAR[it.rar] || 6) * (1 + it.up));
export const wearer = (it) => S.heroes.find((h) => h.eq[it.slot] === it.id);
export function sell(it) { const w = wearer(it); if (w) delete w.eq[it.slot]; S.items = S.items.filter((x) => x !== it); S.gold += sellPrice(it); save(); }
export function equip(h, it) { const w = wearer(it); if (w) delete w.eq[it.slot]; if (w !== h) h.eq[it.slot] = it.id; save(); }

// ---------- World Events ----------
// l'emprise et les offrandes n'existent que pour les events qui ont un `grip` ; la Longue Nuit gèle les héros, et c'est tout
export function startEvent(type, story = false) { const ev = { type, game: 0, offer: 0, grips: [], story }; gripOne(ev); return ev; }
const gripped = (ev, h) => !!ev && !!D.EVENTS[ev.type].grip && ev.grips.includes(h.id);
function gripOne(ev) { if (!D.EVENTS[ev.type].grip) return; const ok = team().filter((h) => !ev.grips.includes(h.id) && D.TRAITS[h.trait]?.immune !== true); if (ok.length > 1) ev.grips.push(pick(ok).id); }
export const bossTurn = (ev) => ev && ev.game >= D.EVENTS[ev.type].games;
export const bossHp = (ev) => (D.EVENTS[ev.type].grip ? 1.15 - 0.15 * ev.offer : 1); // 0 offrande : +15 % de vie ; 3 : −30 %
// après une partie gagnée pendant un event : l'offrande (le type demandé a combattu) apaise l'emprise
function advanceEvent(ev, used) {
  const E = D.EVENTS[ev.type]; if (!E.grip) { ev.game++; return null; } const ok = used.some((id) => D.HEROES[hero(id)?.key]?.type === E.want); ev.game++;
  if (ok) { ev.offer++; const freed = ev.grips.shift(); return { ok, freed }; } if (ev.game < E.games) gripOne(ev); return { ok };
}
function eventRewards(type, log) {
  if (D.GEAR) log.items.push(!S.items.some((i) => i.name === D.EXCLUSIVE[type].name) || R() < 0.35 ? giveExclusive(type) : dropItem(0.3));
  add(log, 'dice', 3); add(log, 'crystals', 2); add(log, 'cubes', 1); addEss(log, D.EVENTS[type].type, 8); addPart(log, 'sceau');
  if (type === 'eclipse') { S.eclipseWins++; const have = S.dex.nox; if ((!have && S.eclipseWins >= 3) || R() < 0.34) { const h = newHero('nox'); S.heroes.push(h); log.hero = h; } }
}
const add = (log, k, n) => { S[k] += n; log[k] = (log[k] || 0) + n; };
const addEss = (log, t, n) => { S.ess[t] += n; log.ess[t] = (log.ess[t] || 0) + n; };
const addPart = (log, k, n = 1) => { S.parts[k] = part(k) + n; log.parts[k] = (log.parts[k] || 0) + n; };
// un sceau d'event : seulement dans les niveaux « villages » d'un monde, et plus souvent dans ceux des World Stages
const maybeSeal = (log, odds) => { if (R() < odds) { const t = pick(D.LIVE); S.seals[t]++; log.seals.push(t); } };
const blank = () => ({ xp: [], items: [], ess: {}, parts: {}, seals: [], ups: [], notes: [] });

// fin forcée d'un event, pour la console dev
export function devEndEvent(won) { const r = S.rush, type = r.event.type, log = blank(); log.level = r.level; if (won) { log.result = 'win'; log.eventWon = type; add(log, 'gems', gemsOf(D.EVENTS[type].boss)); eventRewards(type, log); } else { log.result = 'over'; log.notes.push(`${D.ENEMIES[D.EVENTS[type].boss].name} a franchi la porte et pris toutes tes vies.`); S.best = Math.max(S.best, r.level - 1); S.rush = null; } r.event = null; r.calm = 0; save(); return log; }

// ---------- World Rush ----------
export const HEARTS = 5; // les vies de chaque niveau, partout. Dans le World Rush, elles reviennent au niveau suivant, et chaque grand bol de soupe en ajoute
export const rushHearts = (r = S.rush) => HEARTS + (r ? r.boons.reduce((a, b) => a + (D.BOONS[b].hearts || 0), 0) : 0);
const lostTo = (log, b) => { if (b.escaped) log.notes.push(`${D.ENEMIES[b.escaped].name} a franchi la porte et pris toutes tes vies.`); };
// le sommet de cette montagne, si sa récompense n'a pas encore été gagnée
export const summitNext = (level) => { const n = Math.ceil(level / D.PER_MOUNTAIN); return n > (S.tops || 0) ? n * D.PER_MOUNTAIN : 0; };
export const startLevels = () => { const top = Math.floor(S.best / 2 / D.VILLAGE_EVERY) * D.VILLAGE_EVERY; return top >= D.VILLAGE_EVERY ? [1, top + 1] : [1]; };
export function startRush(level = 1) { S.rush = { level, boons: [], event: null, calm: 0, village: false, seed: Math.floor(R() * 1e6), offerBoons: null, earned: 0 }; save(); }
// le World Rush se durcit sur la durée : rien avant le niveau 9, puis +5,5 % de vie de plus à chaque niveau, jusqu'au 32
const climb = (level) => 1.055 ** (Math.max(8, Math.min(32, level)) - 8);
export const hpScale = (level) => 1.25 * 1.1 ** (level - 1) * (1 + Math.max(0, level - 4) * 0.05);
export function rushBattle() {
  const r = S.rush, duel = rushDuel(), Q = D.DUELS[duel], ev = duel ? null : r.event, boss = Q ? Q.boss : bossTurn(ev) ? D.EVENTS[ev.type].boss : r.level % 10 === 0 && !ev ? 'roc' : null; const mods = {}; for (const b of r.boons) for (const [k, v] of Object.entries(D.BOONS[b])) if (typeof v === 'number') mods[k] = (mods[k] || 0) + v;
  const seed = r.seed + r.level * 37; return { mode: 'rush', seed, level: r.level, hp: hpScale(r.level) * climb(r.level) * (ev ? 1.15 : 1), waves: onTrail(r) ? addPassers(makeWaves(r.level, seed, boss), seed) : makeWaves(r.level, seed, boss), team: team().map((h) => stats(h, { grip: gripped(ev, h) })), hearts: rushHearts(r), event: ev?.type, cold: 1 + Math.min(2, Math.floor(r.level / 20)), weak: ev ? bossHp(ev) : 1, boss, mods, biome: Q?.theme === 'desert' ? 3 : D.biomeAt(r.level), duel, theme: Q?.theme };
}
export function rushResult(b) {
  tally(b);
  const r = S.rush, log = blank(), duel = b.o.duel, wasBoss = !duel && bossTurn(r.event), used = [...b.used]; log.level = r.level;
  { const h = alone(); r.solo = h && (r.solo == null || r.solo === h.key) ? h.key : ''; } if (duel === 'rotation') { log.duel = duel; r.duelFrom = r.level + D.DUELS.rotation.every; }
  if (b.done === 'lose') lostTo(log, b);
  if (b.done === 'lose') { log.result = 'over'; const n = Math.round(10 + r.level * 4); add(log, 'gems', n); S.best = Math.max(S.best, r.level - 1); S.rush = null; save(); return log; }
  log.result = 'win'; reward(log, r.level, used, b); add(log, 'gems', gemsOf(b.o.boss, r.level > S.best));
  if (duel === 'monture') { const h = alone(); log.duel = duel; if (b.beaten.has('monture') && h?.key === 'azimut' && h.form === 0) { grow(h); log.evolved = h.id; } else log.notes.push('Le bouquetin s\'est échappé. Il reviendra au niveau 10 de ta prochaine run.'); }
  else if (duel === 'rotation') addPart(log, 'boule');
  else if (r.event) { const type = r.event.type; if (wasBoss) { eventRewards(type, log); log.eventWon = type; r.event = null; r.calm = 0; } else { const o = advanceEvent(r.event, used); if (o) log.offer = { type, ...o }; } }
  else r.calm++;
  if (r.level === summitNext(r.level)) { S.tops = r.level / D.PER_MOUNTAIN; add(log, 'gems', D.GEMS.summit); log.summit = r.level; }
  S.best = Math.max(S.best, r.level); r.level++;
  if ((r.level - 1) % D.VILLAGE_EVERY === 0) { r.village = true; r.offerBoons = shuffle(Object.keys(D.BOONS)).slice(0, 3); }
  if (!r.event && r.level > 6 && r.calm >= 3 && R() < 0.3) { r.event = startEvent(pick(D.LIVE)); log.eventStart = r.event.type; }
  save(); return log;
}
export function useSeal(type) { if (!S.rush || S.rush.event || S.seals[type] < 1) return false; S.seals[type]--; S.rush.event = startEvent(type); save(); return true; }
export function takeBoon(k) { const r = S.rush; if (!r?.offerBoons?.includes(k)) return; r.boons.push(k); r.offerBoons = null; save(); }
export function leaveVillage() { S.rush.village = false; save(); }
export function giveUp() { S.best = Math.max(S.best, S.rush.level - 1); S.rush = null; save(); }
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function reward(log, level, used, b) {
  add(log, 'gold', Math.round(35 + level * 9)); const xp = 22 + level * 5;
  for (const h of team()) { const was = [h.lvl, atCap(h) ? 1 : h.xp / xpNeed(h)], n = gainXp(h, used.includes(h.id) ? xp : Math.round(xp / 2)); if (n) log.ups.push([h.id, n]); log.xp.push({ id: h.id, was, now: [h.lvl, atCap(h) ? 1 : h.xp / xpNeed(h)] }); }
  if (D.GEAR && (R() < 0.4 || b.o.boss)) log.items.push(dropItem(b.o.boss ? 0.15 : 0)); const types = [...new Set(used.map((id) => D.HEROES[hero(id)?.key]?.type).filter(Boolean))]; if (types.length) addEss(log, pick(types), 1 + (R() < 0.4 ? 1 : 0) + (b.o.boss ? 3 : 0)); if (b.o.mode === 'world') return; if (R() < 0.12) add(log, 'dice', 1); if (R() < 0.12) add(log, 'crystals', 1); if (R() < 0.03) add(log, 'cubes', 1);
}
// les gemmes d'une victoire, doublées la première fois
export const gemsOf = (boss, first, stage) => (D.GEMS[!boss ? 'level' : ['hivernale', 'astreval'].includes(boss) ? 'boss' : 'mini'] + (stage ? D.GEMS.stage : 0)) * (first ? 2 : 1);

// ---------- quêtes du jour ----------
export const today = (d = new Date()) => `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`;
// les trois quêtes du jour. À minuit, elles changent : ce qui n'a pas été récupéré est perdu
export function daily() {
  const day = today(); if (S.daily?.day === day) return S.daily; let q = 7; for (const c of day) q = (q * 33 + c.charCodeAt(0)) >>> 0;
  S.daily = { day, bonus: 0, list: D.DAILY.map((g, i) => { const ks = Object.keys(g); return { k: ks[(q >>> (i * 5)) % ks.length], have: 0, got: 0 }; }) }; return S.daily;
}
const DONE = []; export const freshDone = () => DONE.splice(0); // les quêtes qui viennent d'être finies, à annoncer une fois
export const questOf = (i) => D.DAILY[i][daily().list[i].k];
export const questDone = (i) => daily().list[i].have >= questOf(i).n;
function track(k, n = 1) { daily().list.forEach((q, i) => { if (q.k !== k || q.have >= questOf(i).n) return; q.have = Math.min(questOf(i).n, q.have + n); if (questDone(i)) DONE.push(questOf(i).name); }); }
export const claimable = () => daily().list.some((q, i) => !q.got && questDone(i)) || (!S.daily.bonus && S.daily.list.every((q) => q.got));
export function claim(i) { const q = daily().list[i]; if (!q || q.got || !questDone(i)) return 0; q.got = 1; S.gems += questOf(i).gems; save(); return questOf(i).gems; }
export function claimBonus() { const d = daily(); if (d.bonus || !d.list.every((q) => q.got)) return false; d.bonus = 1; for (const [k, n] of Object.entries(D.DAILY_BONUS)) S[k] += n; save(); return true; }
// ce qu'un combat fini fait avancer
function tally(b) {
  track('kill', b.kills); track('orb', b.picked || 0); track('rank', b.ranked || 0); if (b.done !== 'win') return;
  track('win'); track(b.o.mode === 'rush' ? 'rush' : b.o.mode === 'story' ? 'story' : ''); if (!b.lost) track('clean'); if (new Set([...b.used].map((id) => D.HEROES[hero(id)?.key]?.type).filter(Boolean)).size >= 3) track('mix');
}

// ---------- histoire ----------
export const storyEvent = (n) => (n < D.STORY_EVENT_FROM ? null : { type: D.WORLDS[0].event, story: true, grips: [] });
export function storyBattle(n) {
  const st = D.WORLDS[0].stops[n - 1], ev = storyEvent(n), lvl = Math.round(1 + (n - 1) * 1.6), seed = 500 + n * 71;
  return { mode: 'story', node: n, seed, level: lvl, hp: hpScale(lvl) * (n === 10 ? 0.55 : 1), waves: makeWaves(lvl, seed, st.boss, n), team: team().map((h) => stats(h)), hearts: HEARTS, event: ev?.type, cold: n >= 7 ? 2 : 1, weak: 1, boss: st.boss, mods: {}, look: n - 1, biome: 0 };
}
export function storyResult(b) {
  tally(b);
  if (b.o.mode === 'world') return worldResult(b);
  const n = b.o.node, log = blank(); log.level = n; if (b.done === 'lose') { log.result = 'lose'; lostTo(log, b); save(); return log; }
  log.result = 'win'; lure(n); reward(log, b.o.level, [...b.used], b); const first = n > S.story; add(log, 'gems', gemsOf(b.o.boss, first)); if (first) { S.story = n; if (n === 5) { add(log, 'dice', 2); add(log, 'crystals', 2); } } if (n === 5 && R() < SHIELD_ODDS) addPart(log, 'bouclier'); if (n === 10 && R() < STORY_ODDS) giveUnit(log);
  if (D.WORLDS[0].stops[n - 1].village) maybeSeal(log, VILLAGE_SEAL);
  if (n === 10) { if (first && D.GEAR) log.items.push(giveExclusive('givre')); add(log, 'dice', 2); add(log, 'crystals', 2); addEss(log, 'givre', 5); }
  save(); return log;
}

// ---------- World Stages : le World Event en 5 niveaux, de plus en plus durs, puis le World Boss ----------
export const stageOpen = (n) => n <= S.ws + 1 && S.story >= D.STAGE_FROM;
export const WORLD_ODDS = 0.05, WORLD_PITY = 30, STORY_ODDS = 0.01, SHIELD_ODDS = 0.05, SEAL_ODDS = 0.15, VILLAGE_SEAL = 0.1, STAGE_SEAL = 0.3; // la World Unit : 5 % au World Stage 5, garantie à la 30e victoire. 1 % à la partie 10 de l'histoire, sans garantie. SHIELD : le bouclier glacé de Vieux Roc
const giveUnit = (log) => { const h = newHero(D.WORLDS[0].unit); S.heroes.push(h); log.hero = h; };
const STAGE = [{ lvl: 7, hp: 1.9, cores: [3, 1] }, { lvl: 10, hp: 2.15, cores: [3, 1] }, { lvl: 13, hp: 1.5, cores: [4, 2] }, { lvl: 16, hp: 1.75, cores: [5, 2] }, { lvl: 18, hp: 0.95, cores: [10, 5] }]; // cores : [première victoire, suivantes]
export const stageCores = (n) => STAGE[n - 1].cores[S.ws >= n ? 1 : 0];
export function worldBattle(n) {
  const st = D.WORLDS[0].stages[n - 1], duel = stageDuel(n), lvl = STAGE[n - 1].lvl, hp = STAGE[n - 1].hp * (duel ? 0.8 : 1) /* seule, elle affronte des ennemis un peu moins solides */, seed = 900 + n * 53, ev = storyEvent(10);
  return { mode: 'world', stage: n, node: st.node, seed, level: lvl, hard: true, harsh: n >= D.HARSH_FROM, hp: hpScale(lvl) * hp, waves: makeWaves(lvl, seed, st.boss, n), team: team().map((h) => stats(h)), hearts: HEARTS, event: ev.type, cold: n >= D.HARSH_FROM ? 3 : 2, weak: 1, boss: st.boss, mods: {}, look: st.node - 1, biome: 0, duel };
}
function worldResult(b) {
  const n = b.o.stage, log = blank(); log.level = n; if (b.done === 'lose') { log.result = 'lose'; lostTo(log, b); save(); return log; }
  log.result = 'win'; reward(log, b.o.level, [...b.used], b); const first = n > S.ws, boss = n === D.STAGES; add(log, 'cores', stageCores(n)); if (D.WORLDS[0].stages[n - 1].village) maybeSeal(log, STAGE_SEAL); addPart(log, 'cristal', 1 + Math.floor(R() * 3)); if (b.o.duel) { log.duel = b.o.duel; if (b.got) addPart(log, b.got); else log.notes.push('La couronne est restée dans la neige. Refais le défi pour la ramasser.'); } add(log, 'gems', gemsOf(b.o.boss, first, true)); if (first) S.ws = n; for (const k of ['dice', 'crystals']) if (R() < D.STAGE_DROP.odds) add(log, k, 1 + Math.floor(R() * D.STAGE_DROP.max)); if (boss && R() < D.STAGE_DROP.odds) add(log, 'cubes', 1);
  for (const t of new Set([...b.used].map((id) => D.HEROES[hero(id)?.key]?.type).filter(Boolean))) addEss(log, t, boss ? 4 : 2);
  if (boss) { if (first && D.GEAR) log.items.push(dropItem(0, 'legendaire')); S.wsMiss++; if (R() < WORLD_ODDS || S.wsMiss >= WORLD_PITY) { S.wsMiss = 0; giveUnit(log); } if (first || R() < SEAL_ODDS) addPart(log, 'sceau'); }
  save(); return log;
}
