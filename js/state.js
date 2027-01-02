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
  S = { v: 1, gearv: 2, uid: 0, gold: 300, gems: 300, dice: 3, crystals: 3, cubes: 0, cores: 0, ws: 0, wsMiss: 0, world: 0, prog: [], wsv: 2, pityM: 0, auto: {}, sort: 'rar', ess: { braise: 0, givre: 0, sylve: 0, foudre: 0, ombre: 0 }, seals: { givre: 0, eclipse: 0 }, parts: {}, candles: [], candle: null, daily: null, pond: 0, fishNo: 0, heroes: [], items: [], team: [], story: 0, rush: null, best: 0, tops: 0, pity: 0, eclipseWins: 0, dex: {}, seen: {}, sound: true };
  for (const k of ['tison', 'mousse', 'neve']) { const h = newHero(k); h.trait = null; h.pot = [0.5, 0.5, 0.5]; S.heroes.push(h); S.team.push(h.id); }
  return S;
}
const read = (k) => { try { const j = JSON.parse(localStorage.getItem(k)); return j?.v === 1 ? j : null; } catch { return null; } }; // première visite, ou stockage indisponible
// une sauvegarde d'avant la 0.3 comptait 8 World Stages
// avant la 0.9.3, un dé relançait aussi les traits : autant de cristaux de trait que de dés gardés
// une run d'avant la 1.3 : les bols de soupe étaient à part. Ils deviennent des cartes, et un bol pas encore choisi devient un choix de carte. `boons` reste, vide, pour une ancienne version ouverte sur un autre appareil
function oldSoup(r) { if (!r || !('offerBoons' in r || r.boons?.length)) return; r.mods = [...(r.mods || []), ...(r.boons || []).flatMap((k) => (k === 'guide' ? ['phare', 'phare'] : [k]))]; if (r.offerBoons) dealMods(r); r.boons = []; delete r.offerBoons; }
function adopt(j) { fresh(); if (!j) return; S = { ...S, ...j, seals: { ...S.seals, ...j.seals } }; if (!j.gearv) regear(); for (const h of S.heroes) if (h.trait && !D.TRAITS[h.trait]) h.trait = 'chasseur'; S.candles = S.candles.filter((k) => D.CANDLES[k]); if (!D.CANDLES[S.candle]) S.candle = null; /* un trait ou une bougie que cette version ne connaît pas */ if (j.crystals == null) S.crystals = Math.max(3, j.dice || 0); if (!j.wsv) { S.wsv = 2; S.ws = (j.ws || 0) >= 8 ? D.STAGES : Math.floor(((j.ws || 0) * D.STAGES) / 8); } const r = S.rush; oldSoup(r); if (r?.mods) { const ok = (k) => D.MODS[k]; r.mods = r.mods.filter(ok); if (r.offerMods && !r.offerMods.every(ok)) dealMods(r); } if (r?.event && !testing && !D.LIVE.includes(r.event.type)) { r.event = null; r.calm = 0; } if (r && (r.event || r.omen) && questing(r)) hush(r); /* un World Event venu par erreur pendant une quête d'Azimut : la run reprend sans lui */ }
// avant la 1.0, l'équipement avait d'autres emplacements : chaque objet gardé devient une pièce de la même rareté
function regear() { S.gearv = 2; for (const h of S.heroes) h.eq = {}; S.items = S.items.map((it) => makeItem({ arme: 'tete', armure: 'torse', relique: 'bottes' }[it.slot] || 'tete', D.ITEM_PRICE[it.rar] ? it.rar : 'legendaire', it.noFreeze ? 'givre' : 'sentier', it.id)); }
const mode = (v) => { try { if (v == null) return localStorage.getItem(MODE); localStorage.setItem(MODE, v); } catch { return null; } };
export const hasAdmin = () => testing || !!read(TEST);
export function load() { const t = read(TEST), m = mode(); testing = !!t && m !== 'normal'; adopt(testing ? t : read(KEY)); return S; }
// sur Claude, chaque partie a sa version du jeu : la normale joue la version publique, l'admin la version en développement. Changer de partie recharge donc la page
const TWO = globalThis.WDBUILD != null; let leaving = false;
function leave(admin, copy, j) { save(); leaving = true; mode(admin ? 'admin' : 'normal'); try { if (j) localStorage.setItem(KEY, JSON.stringify(j)); if (admin && (copy || !read(TEST))) localStorage.setItem(TEST, localStorage.getItem(KEY) || JSON.stringify(S)); } catch { /* stockage indisponible */ } location.reload(); return true; }
// passe d'une partie à l'autre. La première partie admin est une copie de la partie normale ; `copy` recommence depuis cette copie
export function swap(admin = !testing, copy = false) { if (TWO) return leave(admin, copy); save(); const real = structuredClone(S); testing = admin; mode(admin ? 'admin' : 'normal'); adopt(admin ? (!copy && read(TEST)) || read(KEY) || real : read(KEY)); save(); }
export function save() { if (leaving) return; delete S.nosave; try { localStorage.setItem(testing ? TEST : KEY, JSON.stringify(S)); } catch { S.nosave = true; } for (const f of listeners) f(); }
// le jeu ouvert dans deux onglets : dès que l'un enregistre, l'autre s'arrête. Sinon sa partie, plus vieille, effacerait la bonne
let elsewhere = null; export const stale = () => leaving, onElsewhere = (f) => { elsewhere = f; }; const yieldTo = (k, v) => { if (leaving || !v || k !== (testing ? TEST : KEY)) return; leaving = true; elsewhere?.(); };
globalThis.addEventListener?.('storage', (e) => yieldTo(e.key, e.newValue)); globalThis.addEventListener?.('pageshow', (e) => { if (!e.persisted || S.nosave) return; try { const k = testing ? TEST : KEY, v = localStorage.getItem(k); if (v !== JSON.stringify(S)) yieldTo(k, v); } catch { /* stockage indisponible */ } }); // une page gardée en mémoire par le navigateur n'a pas entendu l'autre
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

// ---------- les mondes de l'histoire : story, ws et wsMiss sont ceux du monde où l'on se trouve, prog garde ceux des autres ----------
export const W = () => D.WORLDS[S.world || 0];
export const progOf = (w) => ((S.world || 0) === w ? S : S.prog[w] || { story: 0, ws: 0, wsMiss: 0 });
export const worldOpen = (w) => !w || testing || progOf(w - 1).story >= 10; // un monde s'ouvre quand l'histoire du précédent est finie. Tout est ouvert dans la partie admin
export function setWorld(w) { if (!D.WORLDS[w] || !worldOpen(w) || w === (S.world || 0)) return false; const to = progOf(w); S.prog[S.world || 0] = { story: S.story, ws: S.ws, wsMiss: S.wsMiss }; S.world = w; S.story = to.story; S.ws = to.ws; S.wsMiss = to.wsMiss; save(); return true; }

// ---------- héros ----------
export function rollTrait() { const e = Object.entries(D.TRAITS); let q = R() * e.reduce((a, [, t]) => a + t.w, 0); for (const [k, t] of e) if ((q -= t.w) <= 0) return k; return 'vif'; }
export function newHero(key) { S.dex[key] = Math.max(S.dex[key] || 0, 1); return { id: uid(), key, lvl: 1, xp: 0, form: 0, trait: R() < D.SUMMON_TRAIT ? rollTrait() : null, pot: [R(), R(), R()], eq: {} }; }
export const hero = (id) => S.heroes.find((h) => h.id === id);
export const item = (id) => S.items.find((i) => i.id === id);
export const spa = (rate) => 1 / rate; // secondes entre deux attaques
export const team = () => S.team.map(hero).filter(Boolean);
export const grade = (p) => (p > 0.95 ? 'S' : p > 0.8 ? 'A' : p > 0.55 ? 'B' : p > 0.25 ? 'C' : 'D');
// les passifs d'une pièce : ceux de la Couronne, celui d'une pièce légendaire, ou rien
export const gearPassives = (it) => (it.only ? D.CROWN.passives : it.rar === 'legendaire' ? [D.GEAR_PASSIVES[it.serie][it.slot]] : []);
export const gearBoost = (it, type) => { const B = D.SERIES[it.serie]; return B.type === type ? B.boost[it.rar] || 0 : 0; }; // la série Givre aide surtout les héros Givre
export function stats(h, { grip = false } = {}) {
  const b = D.HEROES[h.key], t = D.TRAITS[h.trait] || {}, its = D.GEAR ? Object.values(h.eq).map(item).filter(Boolean) : []; const eq = (k) => its.reduce((a, i) => a + (i.st[k] || 0) + (k === 'dmg' ? gearBoost(i, b.type) : 0), 0), P = its.flatMap(gearPassives), gp = (k) => P.reduce((a, p) => a + (p[k] || 0), 0);
  const off = Object.fromEntries((b.passives || []).filter((p) => h.form < p[2]).flatMap((p) => p.slice(3)).map((k) => [k, 0])); // passifs pas encore débloqués par l'évolution
  // Azimut : l'attaque dépend de la forme, et change en combat à la 2e
  const own = b.par?.[h.form] || {}, kind = own.kind || b.kinds?.[h.form] || b.kind, late = own.late || (b.gallop && h.form === 1 ? { rank: b.gallop, kind: b.kind, rush: b.rush, say: 'gallop', gift: 'débloque le Galop' } : null);
  const luck = (k) => 1 + D.NUDGE[grade(h.pot[k])], farm = kind === 'farm';
  return { ...b, ...off, kind, late, ...(b.spot && { spot: b.spot[h.form] }), ...(b.bounce && { bounce: b.bounce[h.form] }), ...(own.radius && { radius: own.radius }), actives: (b.actives || []).filter((a) => h.form >= a.form), id: h.id, key: h.key, form: h.form, trait: h.trait, max: t.solo ? 1 : b.max || 3, name: b.names[h.form],
    dmg: b.dmg * (own.force || 1) * (1 + 0.08 * (h.lvl - 1)) * (b.rar === 'legendaire' ? D.FORM_LEG : D.FORM_MUL)[h.form] * (0.85 + 0.3 * h.pot[0]) * (1 + (t.dmg || 0) + eq('dmg')) * (1 + (b.type === 'braise' ? gp('blaze') : 0) + P.reduce((a, p) => a + (p.fit === b.type ? p.more : 0), 0)) * (grip && !t.immune ? 0.6 : 1),
    rate: b.rate * (own.pace || 1) * (farm ? luck(1) : 0.9 + 0.2 * h.pot[1]) * (1 + (t.rate || 0) + gp('haste')), range: b.range * (own.reach || 1) * (0.95 + 0.1 * h.pot[2]) * (1 + 0.05 * h.form) * (1 + (t.range || 0) + eq('range') + gp('far')),
    cost: Math.round(b.cost * (1 + (t.cost || 0) - gp('thrift'))), crit: (b.crit || 0) + (t.crit || 0) + gp('crit'), ember: gp('ember'), chilly: gp('chilly'), onSlow: gp('onSlow'), winter: gp('winter'), cool: gp('cool'), court: gp('court'), boss: (t.boss || 0) + gp('giant'), orb: (t.orb || 0) + (t.gold || 0) + gp('purse'),
    income: b.income && b.income * (1 + 0.02 * (h.lvl - 1)) * [1, 1.25, 1.6][h.form] * luck(0) * (1 + (t.gold || 0) + (t.dmg || 0)), immune: t.immune, grip: grip && !t.immune, noFreeze: !!{ ...b, ...off }.noFreeze };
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
// pendant la Longue Nuit, un héros gelé garde sa place dans l'équipe
const stuck = (id) => (S.rush?.event?.iced?.includes(id) && hero(id) ? `${D.HEROES[hero(id).key].names[0]} est pris dans la glace jusqu'à la fin de la Longue Nuit.` : null);
export function toggleTeam(id) { if (S.team.includes(id) && stuck(id)) return stuck(id); if (S.team.includes(id)) { if (S.team.length < 2) return 'Garde au moins un héros dans l\'équipe.'; S.team = S.team.filter((x) => x !== id); } else { if (S.team.length >= 5) return 'L\'équipe est complète : retire d\'abord un héros.'; const key = hero(id).key; if (team().some((h) => h.key === key)) return `${D.HEROES[key].names[0]} est déjà dans l'équipe.`; S.team.push(id); } save(); return null; }
// glisser-déposer : pose un héros à une place de l'équipe (échange, remplace ou ajoute)
export function setSlot(id, i) {
  const t = S.team, at = t.indexOf(id), old = t[i], key = hero(id)?.key; if (!key || old === id) return null;
  if (at < 0 && old && stuck(old)) return stuck(old);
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
export const stageDuel = (n) => { const h = alone(), q = D.DUELS.couronne; return !S.world && n === D.STAGES && h?.key === q.hero && h.form === q.form && !part('couronne') ? 'couronne' : null; };
// où en est un défi : ses conditions, dans l'ordre, et s'il est déjà réussi
export function duelState(k) {
  const q = D.DUELS[k], L = S.heroes.filter((h) => h.key === q.hero), h = L.find((x) => x.form === q.form), a = alone(), N = D.HEROES[q.hero].names; const list = [[`Avoir ${N[q.form]}`, !!h], ['Personne d\'autre dans l\'équipe, à part des personnages Trésor', !!h && a?.key === q.hero && a.form === q.form]];
  if (k === 'couronne') list.push(['World Stage 5 ouvert', !S.world ? stageOpen(D.STAGES) : progOf(0).ws >= D.STAGES - 1]); else { const r = S.rush, broken = !!r && r.solo != null && r.solo !== q.hero; list.push([r ? `Run en cours : niveau ${r.level}${broken ? ', mais d\'autres héros y ont combattu' : ''}` : 'Une run à commencer', !broken && (!r || k !== 'monture' || r.level <= 10)]); if (k === 'rotation' && r) list.push(['Pas de World Event en cours', !r.event]); }
  const prize = Object.keys(D.PATHS[q.hero][q.form].part || {})[0]; return { hero: h, list, prize, done: !h && L.some((x) => x.form > q.form), won: !!prize && part(prize) > 0 };
}
// compose l'équipe d'un défi (les personnages Trésor restent), et la remet comme avant
export function duelTeam(k) { const { hero: h } = duelState(k), q = D.DUELS[k]; if (!h) return false; const a = alone(); if (a?.key === q.hero && a.form === q.form) return true; if (!S.oldTeam || !a) S.oldTeam = [...S.team]; /* déjà seul pour un défi : l'équipe d'avant reste la bonne */ S.team = [h.id, ...team().filter((x) => D.HEROES[x.key].kind === 'farm').map((x) => x.id)]; save(); return true; }
export function restoreTeam() { const t = (S.oldTeam || []).filter(hero); if (t.length) S.team = t; S.oldTeam = null; save(); }
// où trouver un matériau : [lieu, ce qu'il donne, chance, destination]. mat : un artéfact, un type (essences), 'core' ou 'gold'
export function sources(mat) {
  const at = D.PARTS[mat]?.world ?? (['cristal', 'sceau'].includes(mat) ? 0 : S.world || 0), W = D.WORLDS[at], P = progOf(at), pc = (n) => `${Math.round(n * 100)} %`, ws = (n) => ({ to: 'stage', n, hard: 1, world: at, shut: !worldOpen(at) || n > P.ws + 1 || P.story < D.STAGE_FROM }), stages = (f) => W.stages.map((s, i) => [`World Stage ${i + 1} : ${s.name}`, ...f(i + 1), ws(i + 1)]), far = Math.max(1, P.ws);
  if (mat === 'core') return stages((n) => [`+${stageCores(n)}`, '100 %']);
  if (mat === 'cristal') return stages(() => ['1 à 3', '100 %']);
  if (D.PARTS[mat]?.hint && !D.PARTS[mat].duel) return []; // un indice, et rien d'autre
  if (mat === 'boule') return [[`Défi : ${D.DUELS.rotation.name}`, '×1', '100 %', { to: 'duel', k: 'rotation' }]];
  if (mat === 'couronne') return [[`Défi : ${D.DUELS.couronne.name}`, '×1', '100 %', { to: 'duel', k: 'couronne' }]];
  if (mat === 'sceau') return [['World Rush : battre un World Boss', '×1', '100 %', { to: 'rush' }], [`World Stage 5 : ${W.stages[4].name}`, '×1', P.ws >= D.STAGES ? pc(SEAL_ODDS) : '100 % la 1re fois', ws(5)]];
  if (mat === 'gold') return [[`World Stage ${far} : ${W.stages[far - 1].name}`, `+${35 + STAGE[far - 1].lvl * 9}`, '100 %', ws(far)], ['World Rush, de plus en plus en montant', `+${35 + (S.rush?.level || 1) * 9}`, '100 %', { to: 'rush' }], ['Vendre des héros', 'selon la rareté', '100 %', { to: 'team' }]];
  const T = D.TYPES[mat].name, ev = D.LIVE.map((k) => D.EVENTS[k]).find((e) => e.type === mat); return [[`World Stage ${far}, avec un héros ${T}`, far === D.STAGES ? '+4' : '+2', '100 %', ws(far)], [`World Rush, avec un héros ${T}`, '1 ou 2', 'Un type au hasard dans l\'équipe', { to: 'rush' }], ev && [`World Rush : battre ${D.called(ev.boss)}`, '+8', '100 %', { to: 'rush' }]].filter(Boolean);
}
// Narwenn du Lac Pris finit la partie 1 seule (les personnages Trésor sont permis) : un poisson gelé vient au pied de la montagne, et y reste jusqu'à ce qu'on le prenne
const lure = (n) => { const h = alone(); if (!S.world && n === 1 && h?.key === 'narwenn' && h.form === 1 && !part('poisson') && !S.pond) { S.pond = 1; S.fishNo = Math.floor(R() * 5); } };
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
const SPOT = { from: Date.UTC(2026, 11, 24, 19), until: Date.UTC(2026, 11, 24, 21), heads: ['azimut', 'pecule'] };
export function banner(now = Date.now()) {
  const spot = now >= SPOT.from && now < SPOT.until ? SPOT : null, id = spot ? Math.floor(spot.from / HOUR) : Math.floor(now / HOUR) + (S.bannerSkip || 0), of = (r) => Object.keys(D.HEROES).filter((k) => D.HEROES[k].rar === r && !D.HEROES[k].soon); const L = of('legendaire'), E = of('epique'), M = of('mythique');
  const pool = { mythique: [M[id % M.length]], legendaire: [L[id % L.length]], epique: [E[Math.floor(id / L.length) % E.length]], rare: of('rare'), commun: of('commun') };
  if (spot) for (const k of spot.heads) pool[D.HEROES[k].rar] = [k];
  const stars = [...pool.mythique, ...pool.legendaire, ...pool.epique]; return { id: spot ? `spot${id}` : id, pool, stars, heads: spot ? spot.heads : stars.slice(0, 2), ends: spot ? spot.until : (Math.floor(now / HOUR) + 1) * HOUR };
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
// tire les deux statistiques d'une pièce, entre les bornes de sa rareté
const rollStats = (rar) => { const [lo, hi] = D.ITEM_RAR[rar]; return Object.fromEntries(Object.keys(D.GEAR_STATS).map((k) => [k, Math.round((lo + R() * (hi - lo)) * 1000) / 1000])); };
export function makeItem(slot, rar, serie = 'sentier', id = uid()) { const T = D.SERIES[serie]; return { id, slot, rar, serie, name: `${pick(T.names[slot])} ${T.end[rar]}`, st: rollStats(rar) }; }
const RARE = ['commun', 'rare', 'epique', 'legendaire'];
// une pièce au hasard. luck : une meilleure chance d'être rare. top : la meilleure rareté possible ici
export function dropItem({ serie = 'sentier', luck = 0, top = 'legendaire', rar = null } = {}) {
  const q = R() - luck, r = rar || (q < 0.03 ? 'legendaire' : q < 0.15 ? 'epique' : q < 0.45 ? 'rare' : 'commun'), it = makeItem(pick(Object.keys(D.SLOTS)), RARE[Math.min(RARE.indexOf(r), RARE.indexOf(top))], serie); S.items.push(it); return it;
}
export const hasCrown = () => S.items.some((i) => i.only === D.CROWN.only);
export function giveCrown() { const { name, slot, rar, serie, only } = D.CROWN, it = { id: uid(), slot, rar, serie, only, name, st: rollStats(rar) }; S.items.push(it); return it; }
export const canWear = (h, it) => !it.only || it.only === h.key;
export function rerollItem(it) { if (S.dice < 1) return false; S.dice--; it.st = rollStats(it.rar); save(); return true; } // un dé retire les deux statistiques
export const sellPrice = (it) => D.ITEM_PRICE[it.rar];
export const wearer = (it) => S.heroes.find((h) => h.eq[it.slot] === it.id);
export function sell(it) { const w = wearer(it); if (w) delete w.eq[it.slot]; S.items = S.items.filter((x) => x !== it); S.gold += sellPrice(it); save(); }
export function equip(h, it) { if (!canWear(h, it)) return; const w = wearer(it); if (w) delete w.eq[it.slot]; if (w !== h) h.eq[it.slot] = it.id; save(); }

// ---------- World Events ----------
// l'emprise et les offrandes n'existent que pour les events qui ont un `grip` ; la Longue Nuit gèle les héros, et c'est tout
export function startEvent(type, story = false) { const ev = { type, game: 0, offer: 0, grips: [], iced: [], story }; gripOne(ev); return ev; }
const gripped = (ev, h) => !!ev && !!D.EVENTS[ev.type].grip && ev.grips.includes(h.id);
function gripOne(ev) { if (!D.EVENTS[ev.type].grip) return; const ok = team().filter((h) => !ev.grips.includes(h.id) && D.TRAITS[h.trait]?.immune !== true); if (ok.length > 1) ev.grips.push(pick(ok).id); }
// dans le World Rush, la Longue Nuit s'ouvre par sa cinématique : reveal attend qu'elle ait été vue
const begin = (type) => ({ ...startEvent(type), reveal: type === 'givre' });
export function revealed() { if (S.rush?.event) { S.rush.event.reveal = false; save(); } }
// le héros que la glace va prendre à ce niveau : jamais un Trésor, jamais Hivernelle à sa dernière forme, et il reste toujours quelqu'un pour se battre. Le choix ne change pas si on recommence le niveau
function victim(ev) {
  if (ev.type !== 'givre' || ![2, 4].includes(ev.game)) return null; const free = team().filter((h) => D.HEROES[h.key].kind !== 'farm' && !ev.iced.includes(h.id)), can = free.filter((h) => !(h.key === 'hivernelle' && h.form === 2)); if (free.length < 2 || !can.length) return null;
  if (ev.pick?.game !== ev.game || !can.some((h) => h.id === ev.pick.id)) { ev.pick = { game: ev.game, id: pick(can).id }; save(); } return ev.pick.id;
}
export const bossTurn = (ev) => ev && ev.game >= D.EVENTS[ev.type].games;
export const bossHp = (ev) => (D.EVENTS[ev.type].grip ? 1.15 - 0.15 * ev.offer : 1); // 0 offrande : +15 % de vie ; 3 : −30 %
// après une partie gagnée pendant un event : l'offrande (le type demandé a combattu) apaise l'emprise
function advanceEvent(ev, used) {
  const E = D.EVENTS[ev.type]; if (!E.grip) { ev.game++; return null; } const ok = used.some((id) => D.HEROES[hero(id)?.key]?.type === E.want); ev.game++;
  if (ok) { ev.offer++; const freed = ev.grips.shift(); return { ok, freed }; } if (ev.game < E.games) gripOne(ev); return { ok };
}
function eventRewards(type, log, last) {
  if (type === 'givre' && last && !hasCrown()) log.items.push(giveCrown()); // seulement la dernière Longue Nuit
  if (last) winCandle(log, type);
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
export function devEndEvent(won) { const r = S.rush, type = r.event.type, log = blank(); log.level = r.level; if (won) { log.result = 'win'; log.eventWon = type; add(log, 'gems', gemsOf(D.EVENTS[type].boss)); eventRewards(type, log, r.event.last); (r.scars ||= []).push({ type, from: Math.max(1, r.level - D.EVENTS[type].games), to: r.level }); } else { log.result = 'over'; log.notes.push(`${D.ENEMIES[D.EVENTS[type].boss].name} a franchi la porte et pris toutes tes vies.`); S.best = Math.max(S.best, r.level - 1); S.rush = null; } r.event = null; r.calm = 0; save(); return log; }

// ---------- World Rush ----------
export const HEARTS = 5; // les vies de chaque niveau, partout. Dans le World Rush, elles reviennent au niveau suivant, et certaines cartes en ajoutent ou en enlèvent
export const rushHearts = (r = S.rush) => HEARTS + (r ? (r.mods || []).reduce((a, m) => a + (D.MODS[m].hearts || 0), 0) : 0);
const lostTo = (log, b) => { if (b.escaped) log.notes.push(`${D.ENEMIES[b.escaped].name} a franchi la porte et pris toutes tes vies.`); };
// le sommet de cette montagne, si sa récompense n'a pas encore été gagnée
export const summitNext = (level) => { const n = Math.ceil(level / D.PER_MOUNTAIN); return n > (S.tops || 0) ? n * D.PER_MOUNTAIN : 0; };
export const startLevels = () => { const top = Math.floor(S.best / 2 / D.VILLAGE_EVERY) * D.VILLAGE_EVERY; return top >= D.VILLAGE_EVERY ? [1, top + 1] : [1]; };
export function startRush(level = 1) { S.rush = { level, from: level, boons: [], event: null, calm: 0, village: false, seed: Math.floor(R() * 1e6), earned: 0 }; dealMods(); save(); }
// les modifieurs : quatre cartes au départ, puis à la Soupe du soir de chaque village. Deux bols copieux, un autre bonus et un malus
// une lanterne éteinte et les cartes de lanterne ne se croisent jamais dans la même run
export function dealMods(r = S.rush) { r.mods ||= []; const n = (k) => r.mods.filter((m) => m === k).length, lit = r.mods.some((m) => D.MODS[m].lamp), ok = (k, m) => n(k) < (m.bowl ? Infinity : m.more || m.once ? 1 : D.MOD_MAX) && !(m.lamp && n('noir')) && !(m.dark && lit);
  const left = shuffle(Object.keys(D.MODS).filter((k) => ok(k, D.MODS[k]))), of = (f) => left.filter((k) => f(D.MODS[k])), first = [...of((m) => m.bowl).slice(0, 2), ...of((m) => !m.bowl && !m.more).slice(0, 1), ...of((m) => m.more).slice(0, 1)]; r.offerMods = shuffle([...new Set([...first, ...left])].slice(0, 4)); }
export function takeMod(k) { const r = S.rush; if (!r?.offerMods?.includes(k)) return false; r.mods.push(k); r.offerMods = null; save(); return true; }
// la bougie magique que donne un World Event, une seule fois
function winCandle(log, type) { const k = Object.keys(D.CANDLES).find((c) => D.CANDLES[c].won === type); if (k && !S.candles.includes(k)) { log.candle = k; S.candles.push(k); S.candle ||= k; } }
// la bougie que Barnabé n'a pas encore expliquée
export const newCandle = () => S.candles.find((k) => D.CANDLES[k]?.won && !S.seen[`mage-${k}`]) || null;
// les cadeaux du tutoriel fini, une seule fois
export const TUTO_GEMS = 500;
export const tutoGift = () => !S.seen.tutoGift;
export function takeTutoGift() { if (S.seen.tutoGift) return null; const h = newHero('pecule'); S.seen.tutoGift = 1; S.gems += TUTO_GEMS; S.heroes.push(h); if (S.team.length < 5) S.team.push(h.id); save(); return h; }
export function setCandle(k) { if (!S.candles.includes(k)) return false; S.candle = S.candle === k ? null : k; save(); return true; }
export const moreLoot = (r = S.rush) => (r?.mods || []).reduce((a, m) => a + (D.MODS[m].more || 0), 0);
// ce que les modifieurs changent aux héros, pour ce combat seulement
function modTeam(list, r) {
  const on = (k) => r.mods?.reduce((a, m) => a + (D.MODS[m][k] || 0), 0) || 0, cut = on('cut'), kin = on('kin');
  return list.map((s) => ({ ...s, cut, max: on('alone') ? 1 : s.max, dmg: s.dmg * (1 + kin * list.filter((o) => o !== s && o.type === s.type).length) }));
}
// le World Rush se durcit sur la durée : rien avant le niveau 9, puis +5,5 % de vie de plus à chaque niveau, jusqu'au 32. Sous le sommet, la pente s'adoucit : une très bonne équipe doit pouvoir le voir
const climb = (level) => 1.055 ** (Math.max(8, Math.min(32, level)) - 8) * 0.94 ** (Math.max(35, Math.min(50, level)) - 35);
export const hpScale = (level) => 1.25 * 1.1 ** (level - 1) * (1 + Math.max(0, level - 4) * 0.05);
// la Couronne des Glaces aide aussi les autres héros Givre de l'équipe
const court = (list) => list.map((s) => ({ ...s, dmg: s.dmg * (1 + (s.type === 'givre' ? list.filter((o) => o !== s && !o.iced).reduce((a, o) => a + (o.court || 0), 0) : 0)) }));
// les World Events se durcissent avec l'altitude : +12 % de vie au pied, +28 % vers le niveau 40
// la toute dernière reste à la portée d'une équipe de Mythiques qui n'ont pas fini d'évoluer. Au niveau 50 la lanterne est éteinte : les ennemis ont bien moins de vie, et on part avec plus d'Éclats
const LAST_PURSE = 200, eventHp = (ev, level) => (!ev ? 1 : ev.last ? (bossTurn(ev) ? 0.42 : 0.92) : 1.12 + 0.004 * Math.min(45, level));
export function rushBattle() {
  const r = S.rush, duel = rushDuel(), Q = D.DUELS[duel], ev = duel ? null : r.event, boss = Q ? Q.boss : bossTurn(ev) ? D.EVENTS[ev.type].boss : r.level % 10 === 0 && !ev ? 'roc' : null; const mods = {}; for (const m of r.mods || []) if (!D.MODS[m].team) for (const [k, v] of Object.entries(D.MODS[m])) if (typeof v === 'number') mods[k] = (mods[k] || 0) + v;
  const seed = r.seed + r.level * 37; return { mode: 'rush', seed, level: r.level, hp: hpScale(r.level) * climb(r.level) * eventHp(ev, r.level), waves: onTrail(r) ? addPassers(makeWaves(r.level, seed, boss, undefined, undefined, 0, ev?.type === 'givre' && ev.game === 2 ? D.GUARD : null), seed) : makeWaves(r.level, seed, boss, undefined, undefined, 0, ev?.type === 'givre' && ev.game === 2 ? D.GUARD : null), team: modTeam(court(team().map((h) => ({ ...stats(h, { grip: gripped(ev, h) }), iced: !!ev?.iced?.includes(h.id) }))), r), hearts: rushHearts(r), event: ev?.type, cold: 1 + Math.min(2, Math.floor(r.level / 20)), weak: ev ? bossHp(ev) * (ev.last ? 0.5 : 1) : 1, boss, crown: ev?.type === 'givre' && ev.last && !!bossTurn(ev), mods: ev?.last && bossTurn(ev) ? { ...mods, mana: (mods.mana || 0) + LAST_PURSE } : mods, candle: S.candle, omen: !ev && !duel ? r.omen : undefined, ...(ev?.type === 'givre' && { frost: ev.last ? D.LAST_FROST[Math.min(ev.game, 4)] : { ...D.FROST[Math.min(ev.game, 4)], n: D.FROST[Math.min(ev.game, 4)].n + (r.level > 30 ? 1 : 0) }, last: ev.last, chill: victim(ev), meet: boss === 'hivernale', torches: D.TORCHES }), biome: Q?.theme === 'desert' ? 3 : D.biomeAt(r.level), duel, theme: Q?.theme };
}
// le chemin du deuxième défi d'Azimut : il est seul depuis le départ, et il lui manque la Boule en métal
const lonely = (r) => { const h = alone(); return h?.key === 'azimut' && h.form === D.DUELS.rotation.form && (r.solo == null || r.solo === h.key) && !part('boule'); };
// une quête d'Azimut est en route, la première (jusqu'au niveau 10) ou la deuxième : aucun World Event ne vient, ni maintenant ni au sommet
const questing = (r) => !!r && (onTrail(r) || rushDuel(r) === 'monture' || lonely(r));
const hush = (r) => { r.event = null; r.omen = null; r.calm = 0; };
// perdre un niveau ramène au dernier village, sans sa soupe. lock : le niveau perdu, rien n'est gagné avant lui. Rien si aucun village n'est derrière soi
function fall(r) {
  const at = Math.floor((r.level - 1) / D.VILLAGE_EVERY) * D.VILLAGE_EVERY + 1; if (at === 1 || !r) return 0; const ev = r.event, first = ev && r.level - ev.game; r.lock = Math.max(r.lock || 0, r.level);
  if (ev && at >= first) { ev.game = at - first; ev.iced = ev.iced.slice(0, ev.game > 2 ? 1 : 0); ev.pick = null; } else { r.event = null; r.calm = 0; } const quest = questing({ ...r, level: at }); if (quest) { r.event = null; r.duelFrom = 0; } /* seul, la Reine est imbattable ; et le Maître attend au même endroit */ r.omen = !quest && D.placeOf(at) === D.LAST - 1 ? 'givre' : null; r.offerMods = null;
  r.level = at; r.village = true; return at;
}
// une quête d'Azimut est en cours : pas de choix, on revient au village
const trial = (r) => { const h = alone(); return h?.key === 'azimut' && (r.solo == null || r.solo === h.key) && (h.form === D.DUELS.monture.form ? r.level < 11 : h.form === D.DUELS.rotation.form && !part('boule')); };
export function rushResult(b) {
  tally(b);
  const r = S.rush, log = blank(), duel = b.o.duel, wasBoss = !duel && bossTurn(r.event), used = [...b.used]; log.level = r.level;
  { const h = alone(); r.solo = h && (r.solo == null || r.solo === h.key) ? h.key : ''; } if (duel === 'rotation') { log.duel = duel; r.duelFrom = r.level + D.DUELS.rotation.every; }
  if (b.done === 'lose') lostTo(log, b);
  if (b.done === 'lose') { log.result = 'over'; if (r.level > (r.lock || 0)) add(log, 'gems', Math.round(10 + r.level * 4)); S.best = Math.max(S.best, r.level - 1); log.back = fall(r); log.trial = trial(r); if (!log.back) S.rush = null; save(); return log; }
  // en remontant après une défaite, un niveau déjà gagné ne donne plus rien
  log.result = 'win'; const paid = r.level >= (r.lock || 0), more = 1 + moreLoot(r); log.more = paid ? more - 1 : 0; log.again = paid ? 0 : r.lock; if (paid) { reward(log, r.level, used, b, more); add(log, 'gems', Math.round(gemsOf(b.o.boss, r.level > S.best) * more)); }
  if (duel === 'monture') { const h = alone(); log.duel = duel; if (b.beaten.has('monture') && h?.key === 'azimut' && h.form === 0) { grow(h); log.evolved = h.id; } else log.notes.push('Le bouquetin s\'est échappé. Il reviendra au niveau 10 de ta prochaine run.'); }
  else if (duel === 'rotation') addPart(log, 'boule');
  else if (r.event) { const type = r.event.type; if (wasBoss) { if (paid) eventRewards(type, log, r.event.last); r.scars = [...(r.scars || []).filter((z) => z.to !== r.level), { type, from: r.level - D.EVENTS[type].games, to: r.level }]; log.eventWon = type; r.event = null; r.calm = 0; } else { if (b.chilled) r.event.iced.push(b.chilled); const o = advanceEvent(r.event, used); if (o) log.offer = { type, ...o }; } }
  else if (r.omen && b.o.omen) { r.event = begin(r.omen); r.omen = null; r.calm = 0; }
  else r.calm++;
  if (r.level === summitNext(r.level)) { S.tops = r.level / D.PER_MOUNTAIN; add(log, 'gems', D.GEMS.summit); log.summit = r.level; }
  S.best = Math.max(S.best, r.level); r.level++;
  if ((r.level - 1) % D.VILLAGE_EVERY === 0) { r.village = true; dealMods(r); }
  // sous le sommet, la dernière Longue Nuit vient toujours : aucun autre event ne commence s'il risque de la croiser
  const p = D.placeOf(r.level); if (questing(r)) hush(r); else if (!r.event && p === D.LAST - 1) r.omen = 'givre'; else if (p === D.LAST) { r.omen = null; r.event ||= begin('givre'); if (r.event.type === 'givre' && !r.event.game) r.event.last = true; }
  else if (!r.event && !r.omen && r.level > 6 && lastFar(p) && r.calm >= 3 && R() < 0.3) { const type = pick(D.LIVE); if (type === 'givre') r.omen = type; /* la brume passe d'abord, l'event vient au niveau suivant */ else { r.event = begin(type); log.eventStart = type; } }
  save(); return log;
}
const lastFar = (p) => p < D.LAST - 6 || p > D.LAST + 4;
export const onQuest = () => questing(S.rush);
export const sealShut = () => !!S.rush && (onQuest() || !lastFar(D.placeOf(S.rush.level))); // trop près de la dernière Longue Nuit, ou en plein défi d'Azimut : les sceaux ne se brisent plus
export function useSeal(type) { if (!S.rush || S.rush.event || sealShut() || S.seals[type] < 1) return false; S.seals[type]--; S.rush.event = begin(type); S.rush.omen = null; save(); return true; }
// le village juste après un sommet, et le World Event qu'on y a battu
export const pastSummit = (r = S.rush) => !!r && r.level > 1 && (r.level - 1) % D.PER_MOUNTAIN === 0;
export const savedFrom = (r = S.rush) => (pastSummit(r) && r.scars?.find((z) => z.to === r.level - 1)?.type) || null;
export function leaveVillage() { S.rush.village = false; save(); }
export function giveUp() { S.best = Math.max(S.best, S.rush.level - 1); S.rush = null; save(); }
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// l'équipement ne tombe que là où on l'attend : un mini-boss battu dans le World Rush, ou un niveau gelé de l'histoire
// chaque hauteur a ses vêtements : la laine en bas, le cuir d'orage au milieu, le cristal près du sommet
const seriesAt = (level) => { const b = D.biomeAt(level); return pick(b < 3 ? ['berger', 'berger', 'sentier'] : b < 6 ? ['orage', 'orage', 'sentier'] : ['cristal', 'cristal', 'orage']); };
function loot(log, b) {
  if (!D.GEAR) return; const o = b.o, cold = o.event === 'givre', G = D.GEAR_ODDS;
  if (o.mode !== 'rush') { if (cold && R() < G.story) log.items.push(dropItem({ serie: 'givre', top: 'rare' })); return; }
  const guard = b.felled === 'garde', roc = b.beaten.has('roc'); if (!b.felled && !roc) return;
  if (R() < (guard ? G.guard : roc ? G.mini * 2 : cold ? G.frost : G.mini)) log.items.push(dropItem({ serie: cold ? 'givre' : roc && R() < 0.4 ? 'cristal' : seriesAt(o.level), luck: guard ? 0.12 : roc ? 0.05 : 0 }));
}
function reward(log, level, used, b, more = 1) {
  add(log, 'gold', Math.round((35 + level * 9) * more)); const xp = Math.round((22 + level * 5) * more);
  for (const h of team()) { const was = [h.lvl, atCap(h) ? 1 : h.xp / xpNeed(h)], n = gainXp(h, used.includes(h.id) ? xp : Math.round(xp / 2)); if (n) log.ups.push([h.id, n]); log.xp.push({ id: h.id, was, now: [h.lvl, atCap(h) ? 1 : h.xp / xpNeed(h)] }); }
  loot(log, b); const types = [...new Set(used.map((id) => D.HEROES[hero(id)?.key]?.type).filter(Boolean))]; if (types.length) addEss(log, pick(types), 1 + (R() < 0.4 ? 1 : 0) + (b.o.boss ? 3 : 0)); if (b.o.mode === 'world') return; if (R() < 0.12) add(log, 'dice', 1); if (R() < 0.12) add(log, 'crystals', 1); if (R() < 0.03) add(log, 'cubes', 1);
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
export const storyEvent = (n) => (n < D.STORY_EVENT_FROM ? null : { type: W().event, story: true, grips: [] });
export function storyBattle(n) {
  const w = S.world || 0, st = W().stops[n - 1], ev = storyEvent(n), lvl = Math.round(w ? 9 + (n - 1) * 1.4 : 1 + (n - 1) * 1.6), seed = 500 + n * 71 + w * 1000;
  return { mode: 'story', node: n, seed, level: lvl, hp: hpScale(lvl) * (n === 10 ? 0.55 : 1), waves: makeWaves(lvl, seed, st.boss, n, undefined, w), team: court(team().map((h) => stats(h))), hearts: HEARTS, event: ev?.type, theme: !ev && w ? W().sky : undefined, cold: n >= 7 ? 2 : 1, weak: 1, boss: st.boss, mods: {}, look: W().look + n - 1, biome: 0, world: w };
}
export function storyResult(b) {
  tally(b);
  if (b.o.mode === 'world') return worldResult(b);
  const n = b.o.node, log = blank(); log.level = n; if (b.done === 'lose') { log.result = 'lose'; lostTo(log, b); save(); return log; }
  log.result = 'win'; lure(n); reward(log, b.o.level, [...b.used], b); const first = n > S.story; add(log, 'gems', gemsOf(b.o.boss, first)); if (first) { S.story = n; if (n === 5) { add(log, 'dice', 2); add(log, 'crystals', 2); } } if (n === 5 && !S.world && R() < SHIELD_ODDS) addPart(log, 'bouclier'); if (n === 10 && R() < STORY_ODDS) giveUnit(log);
  if (W().stops[n - 1].village) maybeSeal(log, VILLAGE_SEAL);
  if (n === 10) { add(log, 'dice', 2); add(log, 'crystals', 2); addEss(log, D.EVENTS[W().event].type, 5); }
  save(); return log;
}

// ---------- World Stages : le World Event en 5 niveaux, de plus en plus durs, puis le World Boss ----------
export const stageOpen = (n) => n <= S.ws + 1 && S.story >= D.STAGE_FROM;
export const WORLD_ODDS = 0.05, WORLD_PITY = 30, STORY_ODDS = 0.01, SHIELD_ODDS = 0.05, SEAL_ODDS = 0.15, VILLAGE_SEAL = 0.1, STAGE_SEAL = 0.3; // la World Unit : 5 % au World Stage 5, garantie à la 30e victoire. 1 % à la partie 10 de l'histoire, sans garantie. SHIELD : le bouclier glacé de Vieux Roc
const giveUnit = (log) => { const h = newHero(W().unit); S.heroes.push(h); log.hero = h; };
const STAGE = [{ lvl: 7, hp: 1.9, cores: [3, 1] }, { lvl: 10, hp: 2.15, cores: [3, 1] }, { lvl: 13, hp: 1.5, cores: [4, 2] }, { lvl: 16, hp: 1.75, cores: [5, 2] }, { lvl: 18, hp: 0.95, cores: [10, 5] }]; // cores : [première victoire, suivantes]
export const stageCores = (n) => STAGE[n - 1].cores[S.ws >= n ? 1 : 0];
export function worldBattle(n) {
  const w = S.world || 0, st = W().stages[n - 1], duel = stageDuel(n), lvl = STAGE[n - 1].lvl + w * 7, hp = STAGE[n - 1].hp * (duel ? 0.8 : 1) /* seule, elle affronte des ennemis un peu moins solides */, seed = 900 + n * 53 + w * 1000, ev = storyEvent(10);
  return { mode: 'world', stage: n, node: st.node, seed, level: lvl, hard: true, harsh: n >= D.HARSH_FROM, hp: hpScale(lvl) * hp, waves: makeWaves(lvl, seed, st.boss, n, undefined, w), team: court(team().map((h) => stats(h))), hearts: HEARTS, event: ev.type, cold: n >= D.HARSH_FROM ? 3 : 2, weak: 1, boss: st.boss, mods: {}, look: W().look + st.node - 1, biome: 0, duel, world: w };
}
function worldResult(b) {
  const n = b.o.stage, log = blank(); log.level = n; if (b.done === 'lose') { log.result = 'lose'; lostTo(log, b); save(); return log; }
  log.result = 'win'; reward(log, b.o.level, [...b.used], b); const first = n > S.ws, boss = n === D.STAGES; add(log, 'cores', stageCores(n)); if (W().stages[n - 1].village) maybeSeal(log, STAGE_SEAL); addPart(log, W().part, 1 + Math.floor(R() * 3)); if (b.o.duel) { log.duel = b.o.duel; if (b.got) addPart(log, b.got); else log.notes.push('La couronne est restée dans la neige. Refais le défi pour la ramasser.'); } add(log, 'gems', gemsOf(b.o.boss, first, true)); if (first) S.ws = n; for (const k of ['dice', 'crystals']) if (R() < D.STAGE_DROP.odds) add(log, k, 1 + Math.floor(R() * D.STAGE_DROP.max)); if (boss && R() < D.STAGE_DROP.odds) add(log, 'cubes', 1);
  for (const t of new Set([...b.used].map((id) => D.HEROES[hero(id)?.key]?.type).filter(Boolean))) addEss(log, t, boss ? 4 : 2);
  if (boss) { S.wsMiss++; if (R() < WORLD_ODDS || S.wsMiss >= WORLD_PITY) { S.wsMiss = 0; giveUnit(log); } if (first || R() < SEAL_ODDS) addPart(log, 'sceau'); }
  save(); return log;
}
