// Le combat, sans aucun affichage : la même logique tourne dans le jeu et dans les tests.
import { TALKS } from './dialogues.js';
import { CANDLES, ENEMIES, MEET, MINIS, PASSER, effect, EVENTS } from './data.js';

export const W = 26, D = 13, ROW0 = 4, ROW1 = 9; // la zone de jeu va de la ligne 4 à la ligne 9
export const COLD = { first: 10, every: 12, lasts: 14 }; // le froid du monde 1, en secondes
export const rng = (seed) => { let s = (seed * 48271 + 11) % 2147483647 || 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

// une corniche de la montagne : falaise au fond, sentier qui serpente, vide devant
export function makeMap(seed, { w = W, straight = false } = {}) {
  const r = rng(seed); for (let i = 0; i < 5; i++) r();
  const kind = [], H = [], C = [];
  for (let x = 0; x < w; x++) { kind[x] = []; H[x] = []; C[x] = []; for (let y = 0; y < D; y++) {
    C[x][y] = r(); kind[x][y] = y >= ROW0 && y <= ROW1 ? 1 : 0;
    const wob = Math.sin(x * 0.45 + seed) * 1.6 + Math.sin(x * 0.17 + seed * 2) * 2;
    H[x][y] = y < ROW0 ? Math.round(5 + (ROW0 - y) ** 1.35 * 2.6 + wob * (ROW0 - y) * 0.35 + r() * 1.5) : y > ROW1 ? Math.max(1, 4 - (y - ROW1) + Math.round(r() * 0.8)) : 4;
    if (y === D - 1 && Math.sin(x * 0.9 + seed) + r() > 0.9) H[x][y] = 0;
  } }
  const pts = []; let row = ROW0 + 1 + Math.floor(r() * 4), x = 0; pts.push([0, row]);
  if (straight) { row = 7; pts[0][1] = 7; } else for (const c of [5, 11, 17, 22]) {
    const col = c + Math.floor(r() * 2); let to; do to = ROW0 + Math.floor(r() * 6); while (Math.abs(to - row) < 3); pts.push([col, row], [col, to]); row = to; x = col;
  }
  pts.push([w - 1, row]);
  const cells = []; for (let i = 0; i < pts.length - 1; i++) { let [a, b] = pts[i]; const [c, d] = pts[i + 1]; while (a !== c || b !== d) { cells.push([a, b]); a += Math.sign(c - a); b += Math.sign(d - b); } } cells.push(pts.at(-1));
  for (const [a, b] of cells) kind[a][b] = 2;
  return { w, d: D, H, C, kind, cells, seed };
}

// compose les vagues : le budget grandit avec le niveau, de nouveaux ennemis arrivent petit à petit
// dix vagues courtes, à tous les niveaux. k : la vie des ennemis monte d'une vague à l'autre, comme les Éclats du joueur. Un boss arrive à la dernière
export const WAVES = 10;
export const waveHp = (n) => 0.85 + n * 0.2;
export const BOSS_HP = 2;
export const miniHp = (level) => 1.5 + Math.min(level, 20) * 0.06; // de quoi finir le niveau en beauté, moitié moins solide qu'un vrai boss
export function makeWaves(level, seed, boss, turn = level, count = WAVES, world = 0, guard = null) {
  const r = rng(seed + 99); const pool = [['galet', 1, 1]], small = pool[0][0];
  if (!world) { if (level >= 2) pool.push(['lievre', 1, 0.8]); if (level >= 4) pool.push(['chauve', 1.1, 0.7]); if (level >= 6) pool.push(['golem', 4, 0.5]); if (level >= 8) pool.push(['chaman', 2.4, 0.4]); }
  const waves = [];
  for (let n = 0; n < count - (boss ? 1 : 0); n++) {
    let budget = 6 + Math.min(level, 30) * 0.35 + n * 0.8; const wave = [], k = waveHp(n); let t = 0;
    while (budget > 0.5) {
      const tot = pool.reduce((a, p) => a + p[2], 0); let q = r() * tot, pick = pool[0]; for (const p of pool) { q -= p[2]; if (q <= 0) { pick = p; break; } }
      if (pick[1] > budget + 1) pick = pool[0];
      wave.push({ t, key: pick[0], k }); budget -= pick[1]; t += pick[0] === 'golem' ? 2.6 : 1.25 + r() * 0.7;
    }
    waves.push(wave);
  }
  if (!boss) { const last = waves.at(-1), can = MINIS.filter((m) => level >= m.from && (m.world || 0) === world), m = guard || can[(turn - 1) % can.length]; last.push({ t: last.at(-1).t + 2.5, key: m.key, k: miniHp(level), mini: m }); }
  if (boss) waves.push([{ t: 0.5, key: boss, k: BOSS_HP }, ...[4, 6, 8, 16, 18, 20, 30, 32, 34].map((t) => ({ t, key: small, k: waveHp(count - 1) }))]);
  return waves;
}

export const HEAT = { max: 5, lasts: 5, reach: 3.2, rest: 2.5 }; // une marque de brûlure inflige les DMG du héros (× burn) sur `lasts` secondes. À `max` marques, le feu saute sur l'ennemi le plus proche
// la quête d'Azimut : les cabris courent à la place des lièvres, et deux bouquetins par niveau se mêlent à deux vagues, selon la run
export function addPassers(waves, seed) {
  for (const w of waves) for (const e of w) if (e.key === 'lievre' && !e.mini) e.key = 'cabri';
  for (const n of [1 + seed % 3, 5 + seed % 4]) { const w = waves[n], at = w[Math.floor(w.length / 2)]; w.push({ t: at.t + 0.6, key: 'monture', b: PASSER, k: at.k }); w.sort((a, b) => a.t - b.t); }
  return waves;
}

export const LANTERN = 3.2; // portée de ta lanterne
export const WISP = 2.1; // secondes avant qu'une boule lancée se rallume
export const LANTERN_HITS = 6; // lucioles qu'il faut pour abattre l'ennemi le plus faible : 2 rotations de 3, à tous les niveaux
export const LANTERN_BOSS = 0.1; // ce qu'il reste de ses dégâts contre les boss et les mini-boss : les battre, c'est le travail des héros
export const AUTO_EVERY = 0.35; // secondes entre deux améliorations automatiques
const ROCK = { every: 25, fall: 0.5, rad: 1.3, force: 2 }; // force : en vies de l'ennemi le plus faible
const WEAKEST = Math.min(...Object.values(ENEMIES).map((e) => e.hp));
export const SPIN = 2.4; // rayon où une boule du Maître de la Rotation accélère les ennemis
// les scènes de fin de défi : le boss vaincu et le héros se parlent, puis l'artéfact reste au sol. 0 : le héros, 1 : le boss
export const SCENES = {
  couronne: { boss: 'hivernale', hero: 'hivernelle', lines: [[1, 'Toi. Tu es venue seule.'], [0, 'Rentre, Hivernale. Le Col a assez dormi.'], [1, 'Je l\'ai gelé pour que personne ne te trouve.'], [0, 'Je n\'ai plus besoin qu\'on me cache.'], [1, 'Je le vois bien. Cette couronne est devenue trop lourde pour moi.'], [0, 'Alors pose-la.']] },
  // la dernière Longue Nuit du World Rush
  glaces: { boss: 'hivernale', hero: null, lines: [[1, 'Assez. Baisse ta lanterne, tu as gagné.'], [1, 'Je n\'avais pas vu une lumière monter si haut depuis très longtemps.'], [1, 'Prends ma couronne. Elle ira à Hivernelle, pas à toi.'], [1, 'Moi, je vais dormir un peu.']] },
  rotation: { boss: 'rotation', hero: 'azimut', lines: [[1, 'Ha ! Elle est tombée. Trente ans que ça n\'était pas arrivé.'], [0, 'Je ne la voyais plus. Alors j\'ai écouté le sable.'], [1, 'C\'est tout ce que je voulais t\'apprendre.'], [0, 'Et le désert, il va s\'arrêter ?'], [1, 'Jamais. Mais moi, je peux enfin m\'asseoir.'], [0, 'Repose-toi. Je la ferai tourner pour deux.']] },
};
const RELICS = { couronne: 'couronne', rotation: 'boule', glaces: 'glaces' };
export const lineTime = (text) => 1.6 + text.length * 0.06; // secondes à l'écran pour une phrase
export const TALK = 3; // distance à laquelle deux héros se parlent
export const RANK_MAX = 4;
export const TARGET = {
  first: { name: 'Premier', sort: (a, b) => b.d - a.d }, last: { name: 'Dernier', sort: (a, b) => a.d - b.d }, strong: { name: 'Plus fort', sort: (a, b) => b.hp - a.hp || b.d - a.d },
  near: { name: 'Plus proche', sort: (a, b, t) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y) },
};
export const rankCost = (tw, rank = tw.rank) => Math.round(tw.s.cost * (0.7 + 0.45 * rank) * (1 - (tw.s.cut || 0)));
export const costTo = (tw, rank) => { let c = 0; for (let r = tw.rank; r < rank; r++) c += rankCost(tw, r); return c; }; // prix total jusqu'à un rang
const angle = (a, b) => Math.abs(((a - b + 9.42478) % 6.28319) - 3.14159);

export class Battle {
  // o : { seed, level, hp (multiplicateur), waves, team (statistiques calculées), hearts, event, weak, mods }
  constructor(o) {
    this.o = o; this.map = makeMap(o.seed); this.waves = o.waves; this.team = o.team; this.r = rng(o.seed + 5);
    this.mods = { dmg: 0, rate: 0, range: 0, mana: 0, orb: 0, reach: 0, guide: 0, tough: 0, haste: 0, rocks: 0, save: 0, brave: 0, crowd: 0, dark: 0, swift: 0, far: 0, skip: 0, giant: 0, glean: 0, hearth: 0, balls: 0, ...(o.mods || {}) }; this.white = 0; this.glow = LANTERN * (1 + this.mods.far); this.rockT = ROCK.every;
    this.mana = 110 + this.mods.mana; this.hearts = o.hearts; this.lost = 0; this.t = 0; this.wave = -1; this.rest = 8; this.q = [];
    this.foes = []; this.towers = []; this.runs = []; this.halos = []; this.walls = []; this.later = []; this.tally = { me: { dmg: 0, kills: 0, gold: 0 } }; for (const h of this.team) this.tally[h.id] = { dmg: 0, kills: 0, gold: 0 }; this.shots = []; this.orbs = []; this.fx = []; this.done = null; this.kills = 0; this.n = 1;
    const end = this.map.cells.at(-1); this.me = { x: 12, y: 6.5, tx: null, cd: 0, dx: 1, move: false, wisps: Array(3 + this.mods.balls).fill(0) }; this.end = end; this.used = new Set(); this.said = new Set();
    this.k = 1; this.meDmg = WEAKEST * this.o.hp / LANTERN_HITS * 1.001 * (1 + this.mods.guide);
    this.beaten = new Set(); this.spins = []; this.scene = null; this.relic = null; this.got = null; this.master = o.duel === 'rotation' ? { x: 15, y: 2.4, cd: 9 } : null; // défis : le Maître regarde du haut de la falaise jusqu'à la dernière vague
    this.halt = 0; /* secondes de temps arrêté */ this.freeze = COLD.first; /* la scène en cours, et le héros que la glace vient de prendre */ this.cine = o.meet ? { k: 'reine', t: 0, x: 0, y: 0, foe: 'hivernale' } : null; this.chilled = null; this.felled = null; this.gust = 4; this.braziers = null; this.lastFires = [];
  }
  // modifieurs du World Rush : un rocher tombe sur l'ennemi le plus avancé, et une foule plus nombreuse
  rockfall() { const f = this.foes.filter((g) => g.hp > 0 && g.d > 0 && !g.shield && !(g.under > 0)).sort((a, b) => b.d - a.d)[0]; if (!f) return; this.rockT = ROCK.every; this.emit('rock', { x: f.x, y: f.y }); const at = { x: f.x, y: f.y };
    this.later.push({ t: ROCK.fall, free: 1, run: () => { if (f.hp > 0) Object.assign(at, { x: f.x, y: f.y }); this.emit('boom', { ...at, rad: ROCK.rad, type: 'guide', rock: 1 }); for (const g of [...this.foes]) if (g.hp > 0 && Math.hypot(g.x - at.x, g.y - at.y) <= ROCK.rad) this.hurt(g, WEAKEST * this.o.hp * this.k * ROCK.force, 'guide'); } }); }
  crowd() { const plus = this.q.filter((e) => !e.mini && !ENEMIES[e.key].boss).filter((_, i) => i % 3 === 0).map((e) => ({ ...e, t: e.t + 0.45 })); this.q = [...this.q, ...plus].sort((a, b) => a.t - b.t); }
  // un effet arrive sur quelqu'un : son nom s'écrit au-dessus de sa tête
  status(o, key) { this.emit('status', { x: o.x, y: o.y, key, n: o.n }); }
  emit(k, d) { if (this.fx.length < 300) this.fx.push({ k, ...d }); }
  pos(d) { const c = this.map.cells, i = Math.max(0, Math.min(c.length - 1, Math.floor(d))), n = c[Math.min(c.length - 1, i + 1)], q = Math.max(0, Math.min(1, d - i)); return [c[i][0] + (n[0] - c[i][0]) * q + (d < 0 ? d : 0), c[i][1] + (n[1] - c[i][1]) * q]; }
  // placement libre : partout sur la corniche, sauf sur le sentier et trop près d'un autre héros
  pathDist(x, y) { const c = this.map.cells; let m = 99; for (let i = 0; i < c.length - 1; i++) { const [a, b] = c[i], dx = c[i + 1][0] - a, dy = c[i + 1][1] - b, q = Math.max(0, Math.min(1, (x - a) * dx + (y - b) * dy)); m = Math.min(m, Math.hypot(x - a - dx * q, y - b - dy * q)); } return m; }
  whyNot(x, y) { if (x < -0.3 || x > this.map.w - 0.7 || y < ROW0 - 0.35 || y > ROW1 + 0.35) return 'Reste sur la corniche.'; if (this.pathDist(x, y) < 0.82) return 'Trop près du sentier.'; if (this.towers.some((t) => Math.hypot(t.x - x, t.y - y) < 0.9)) return 'Trop près d\'un autre héros.'; if (this.braziers?.some((b) => Math.hypot(b.x - x, b.y - y) < 0.8)) return 'Trop près d\'une torche.'; return null; }
  canPlace(x, y) { return !this.whyNot(x, y); }
  wispAt(i) { const a = this.t * 2.4 + (i * 6.28319) / this.me.wisps.length; return [this.me.x + Math.cos(a) * 0.75, this.me.y + Math.sin(a) * 0.6]; }
  count(id) { return this.towers.filter((t) => t.s.id === id).length; }
  aimAt(x, y) { let m = 99, a = 0; for (const [p, q] of this.map.cells) { const d = Math.hypot(p - x, q - y); if (d < m) { m = d; a = Math.atan2(q - y, p - x); } } return a; }
  place(id, x, y) {
    const s = this.team.find((h) => h.id === id); if (!s || s.iced || this.count(id) >= s.max || this.mana < s.cost || !this.canPlace(x, y)) return false;
    this.mana -= s.cost; const tw = { s, x, y, rank: 1, cd: 0.2, spent: s.cost, frozen: 0, stolen: 0, act: 0, buff: 0, dealt: 0, earned: 0, bless: 0, numb: 0, light: 0, wide: 0, clean: 0, elan: 0, casts: 0, fish: 0, combo: 0, prey: null, wild: 0, moult: 0, souls: 0, loads: s.actives.map(() => 6), dash: null, target: 'first', aim: this.aimAt(x, y) }; this.towers.push(tw); this.used.add(id); this.emit('place', { x, y, type: s.type, mx: this.me.x, my: this.me.y }); this.greet(tw); return tw;
  }
  // celui qui arrive parle au plus proche avec qui il a un dialogue. Chaque dialogue passe une fois par combat
  greet(tw) {
    const far = (u) => Math.hypot(u.x - tw.x, u.y - tw.y), key = (u) => `${tw.s.key}>${u.s.key}`;
    const u = this.towers.filter((o) => o !== tw && !o.stolen && far(o) <= TALK && TALKS[key(o)] && !this.said.has(key(o))).sort((a, b) => far(a) - far(b))[0]; if (!u) return;
    this.said.add(key(u)); this.emit('talk', { a: tw, b: u, lines: TALKS[key(u)] });
  }
  upgrade(tw) { const c = rankCost(tw); if (tw.rank >= RANK_MAX || tw.frozen || this.mana < c) return false; this.mana -= c; tw.spent += c; tw.rank++; this.ranked = (this.ranked || 0) + 1; if (tw.s.late?.rank === tw.rank) this.status(tw, tw.s.late.say); this.emit('rank', { x: tw.x, y: tw.y, type: tw.s.type }); return true; }
  // gestion des unités : l'amélioration la moins chère d'abord. Un héros en `auto` s'améliore dès qu'il y a assez d'Éclats, sauf pendant qu'on en pose un (`wait`)
  cheapest(auto) { return this.towers.filter((t) => t.rank < RANK_MAX && !t.frozen && (!auto || t.auto)).sort((a, b) => rankCost(a) - rankCost(b) || a.rank - b.rank)[0] || null; }
  upgradeAll() { let n = 0; for (let t = this.cheapest(); t && this.upgrade(t); t = this.cheapest()) n++; return n; }
  recall(tw) { this.towers = this.towers.filter((t) => t !== tw); this.mana += Math.round(tw.spent * 0.7); this.emit('recall', { x: tw.x, y: tw.y, type: tw.s.type }); }
  callWave() { if (this.wave < this.waves.length - 1 && !this.q.length) { this.mana += Math.round(Math.min(this.rest, 8) * 2); this.rest = 0; } }
  rangeOf(tw, rank = tw.rank) { const lit = this.o.event !== 'eclipse' || tw.s.nightEye || tw.s.immune || Math.hypot(tw.x - this.me.x, tw.y - this.me.y) < 3.6; return tw.s.range * (1 + this.mods.range) * (1 + 0.07 * (rank - 1)) * (lit ? 1 : 0.6) * (tw.wide > 0 ? 1.2 : 1); }
  dmgOf(tw, rank = tw.rank) { return tw.s.dmg * (1 + (tw.s.souls || 0) * tw.souls) * (1 + this.mods.dmg) * (1 + 0.65 * (rank - 1)) * (1 + tw.bless); }
  incomeOf(tw, rank = tw.rank) { return tw.s.income * (1 + 0.55 * (rank - 1)); }
  blessOf(tw, rank = tw.rank) { return tw.s.bless * rank; }
  kindOf(tw, rank = tw.rank) { return tw.s.late && rank >= tw.s.late.rank ? tw.s.late.kind : tw.s.kind; }
  arcOf(tw, rank = tw.rank) { return (tw.s.late && rank >= tw.s.late.rank && tw.s.late.arc) || tw.s.arc; }
  linksOf(tw, rank = tw.rank) { return 3 + rank; } // alliés touchés par une auréole
  spaOf(tw) { return 1 / (tw.s.rate * (1 + this.mods.rate) * (1 + (this.o.event === 'givre' ? tw.s.winter || 0 : 0)) * (1 + tw.buff) * (this.hearts <= 2 ? 1 + this.mods.brave : 1) * (1 + (tw.s.combo || 0) * (tw.combo || 0)) * this.warmth(tw)) * (tw.light > 0 ? 0.8 : 1) * (tw.numb > 0 ? 1.4 : 1); }
  // ce que ta présence donne à un héros : une lumière qui réchauffe
  warmth(tw) { const q = Math.hypot(tw.x - this.me.x, tw.y - this.me.y), near = q < 2.5 ? this.mods.hearth + (this.o.candle === 'veille' ? 0.1 : 0) : 0; return 1 + (near || 0); }
  spawn(key, d = -0.5, extra = {}, k = this.k) {
    const b = extra.mini || extra.b || ENEMIES[key], ev = EVENTS[this.o.event]; let hp = b.hp * this.o.hp * k * (1 + this.mods.tough); if (b.boss && this.o.weak) hp *= this.o.weak;
    const f = { n: this.n++, key, b, d, hp, max: hp, type: ev && !b.boss ? ev.type : b.type, slow: 0, slowT: 0, heats: [], burnT: 0, root: 0, hit: 0, x: 0, y: 0, phase: 0, shield: false, cd: 5, ...extra };
    [f.x, f.y] = this.pos(f.d); this.foes.push(f); if (b.boss) this.emit('boss', { key }); if (f.mini) this.emit('roar', { x: f.x, y: f.y, text: `${b.name} arrive !` }); return f;
  }
  hurt(f, dmg, type, tw, crit) {
    if (f.hp <= 0) return; if (f.shield) { this.emit('block', { x: f.x, y: f.y, n: f.n }); return; }
    const e = effect(type, f.type); let v = dmg * e; if ((f.b.boss || f.mini) && type === 'guide') v *= LANTERN_BOSS * (1 + this.mods.giant); if ((f.b.boss || f.mini) && tw?.s.boss) v *= 1 + tw.s.boss; if (f.stun > 0) v *= 1.5; if (f.brandT > 0) v *= 1 + f.brand; if (f.glaceT > 0) v *= 1 + f.glace;
    f.hp -= v; f.hit = 0.12; if (tw) { tw.dealt += v; this.tally[tw.s.id].dmg += v; } else if (type === 'guide') this.tally.me.dmg += v; this.emit('hit', { x: f.x, y: f.y, v, e, crit, type, big: f.b.boss });
    if (f.hp <= 0) this.kill(f, tw);
  }
  kill(f, tw) {
    if (f.mini) this.felled = f.b.key; if (f.b.ko) { this.fall(f); this.kills++; return; } this.kills++; if (tw) this.tally[tw.s.id].kills++; else this.tally.me.kills++; const v = f.b.orb * (1 + this.mods.orb) * (1 + (tw?.s.orb || 0)) * (this.lamp ? 1 + this.mods.glean + (this.o.candle === 'or' ? 1 : 0) : 1); for (const t of this.towers) if (t.s.souls && t.souls < 20 && Math.hypot(t.x - f.x, t.y - f.y) <= this.rangeOf(t)) t.souls++; if (v) this.orbs.push({ x: f.x, y: f.y, v, t: 0 });
    if (f.iced > 0 && f.frosted) this.shatter(f.frosted.tw, f, f.frosted.dmg); this.emit('die', { x: f.x, y: f.y, type: f.type, big: f.b.boss, boss: f.b.boss && !f.owner && !f.b.ko ? f.key : null }); if (f.owner) { f.owner.stolen = 0; this.emit('free', { x: f.owner.x, y: f.owner.y, type: f.owner.s.type }); }
    if (f.b.boss) { this.beaten.add(f.key); if (this.lampIce != null) { this.lampIce = null; this.blue = true; this.emit('thaw', { x: this.me.x, y: this.me.y }); } this.fell = { x: Math.max(1, Math.min(this.map.w - 2, f.x)), y: f.y }; this.spins = []; this.master = null; }
    if (f.b.boss) for (const g of this.foes) if (g !== f && g.owner) { g.hp = 0; g.owner.stolen = 0; }
  }
  strike(tw, f, dmg, crit) {
    if (tw.s.onSlow && f.slow > 0) dmg *= 1 + tw.s.onSlow;
    if (tw.s.chill && f.slow > 0 && f.hp > 0 && !f.shield) { if (!(f.iced > 0)) this.status(f, 'iced'); f.iced = Math.max(f.iced || 0, f.b.boss ? 0.35 : tw.s.chill); this.emit('ice', { x: f.x, y: f.y }); }
    if (tw.s.pure && f.rimed && f.slow > 0 && !f.pure && f.hp > 0 && !f.shield) { f.pure = 1; f.glace = tw.s.pure; f.glaceT = 2; f.iced = Math.max(f.iced || 0, f.b.boss ? 0.7 : 2); this.status(f, 'glace'); this.emit('ice', { x: f.x, y: f.y }); }
    this.hurt(f, dmg * (crit ? 2.2 : 1), tw.s.type, tw, crit); const s = tw.s; if (f.hp <= 0 || f.shield) return;
    if (s.slow && !f.b.fly) { if (!f.slow) this.status(f, 'slow'); const k = s.slow * (f.b.boss ? 0.4 : 1); if (k >= f.slow) { f.slow = k; f.slowT = Math.max(f.slowT, (s.slowFor || 1.6) * (1 + (s.chilly || 0))); } if (s.pure) f.rimed = 1; }
    if (s.shock && !(f.jolt > 0) && this.r() < s.shock) { f.jolt = f.b.boss ? 0.25 : 0.7; this.status(f, 'shock'); }
    if (s.burn) this.heatUp(f, { tw, v: dmg * s.burn }, 1 + (tw.extra || 0));
    if (s.root && !f.b.boss && this.r() < s.root) { if (!(f.root > 0)) this.status(f, 'root'); f.root = 0.9; }
  }
  // la brûlure : chaque marque relance le temps des autres, et la moins forte s'en va quand il y en a trop
  heatUp(f, h, n = 1) {
    if (f.hp <= 0 || f.shield) return; if (!f.heats.length) this.status(f, 'burn'); for (; n > 0; n--) f.heats.push(h); f.heats.sort((a, b) => b.v - a.v); f.heats.length = Math.min(HEAT.max, f.heats.length); f.burnT = Math.max(f.burnT, HEAT.lasts * (1 + (h.tw?.s.ember || 0)));
    if (f.heats.length < HEAT.max || f.flare > 0) return; f.flare = HEAT.rest; const top = f.heats[0], from = f; this.status(f, 'blaze');
    this.later.push({ t: 0.2, tw: top.tw, free: 1, run: () => { const L = this.foes.filter((g) => g !== from && g.hp > 0 && !g.shield && Math.hypot(g.x - from.x, g.y - from.y) <= HEAT.reach).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y)); for (const g of L.slice(0, 1)) { this.emit('leap', { x: from.x, y: from.y, x2: g.x, y2: g.y }); this.heatUp(g, top, g.heats.length ? 2 : 1); } } });
  }
  // le gel de Narwenn, et ce qui arrive quand un ennemi gelé se brise : ses éclats blessent ses voisins, et les ralentissent si l'évolution l'a débloqué
  chillOut(tw, f, dmg) { if (f.hp <= 0 || f.shield) return; if (!(f.iced > 0)) this.status(f, 'frost'); f.iced = Math.max(f.iced || 0, f.b.boss ? 0.4 : tw.s.frost); f.frosted = { tw, dmg }; this.emit('ice', { x: f.x, y: f.y }); }
  shatter(tw, f, dmg) {
    const s = tw.s; f.frosted = null; this.status(f, 'broken'); this.emit('crush', { x: f.x, y: f.y, rad: s.burst, type: s.type });
    for (const g of [...this.foes]) if (g !== f && g.hp > 0 && !g.shield && Math.hypot(g.x - f.x, g.y - f.y) < s.burst) { if (s.thin) this.slowDown(g, s.thin, 1 + (s.chilly || 0)); this.hurt(g, dmg * s.shards, s.type, tw); }
  }
  // ralentit un ennemi, sauf s'il l'est déjà plus fort
  slowDown(g, k, secs) { if (g.hp <= 0 || g.shield || g.slow > k) return; if (!g.slow) this.status(g, 'slow'); g.slowT = g.slow === k ? Math.max(g.slowT, secs) : secs; g.slow = k; }
  // dégâts continus, sans chiffre à l'écran. Vrai si l'ennemi en meurt
  drip(g, v, tw) { g.hp -= v; if (tw) { tw.dealt += v; this.tally[tw.s.id].dmg += v; } if (g.hp > 0) return false; this.kill(g, tw); return true; }
  // l'aura d'Isarn : ceux qui passent tout près de lui ralentissent et gèlent peu à peu
  rime(t, dt) { const q = t.s.rime, R = this.rangeOf(t) * q.reach; for (const g of [...this.foes]) if (g.hp > 0 && !g.shield && Math.hypot(g.x - t.x, g.y - t.y) <= R) { this.slowDown(g, q.slow, 0.3); this.drip(g, this.dmgOf(t) * q.dps * dt, t); } }
  // pêche : un poisson pris part avec l'attaque suivante, qui gèle. Renvoie vrai si cette attaque en a un
  fishing(tw) { const had = tw.fish; tw.fish = this.r() < (tw.s.catch || 0) ? 1 : 0; return !!had; }
  // les murs d'Isarn : ils retiennent tous les ennemis au sol, qui le frappent une fois par seconde, et cassent après `hits` coups
  rampart(tw, a, f) { const d = Math.max(0.5, Math.min(this.map.cells.length - 1.4, f.d + 0.8)), [x, y] = this.pos(d); this.walls.push({ tw, a, d, x, y, hits: a.hits, cd: 1, t: 0 }); this.emit('wall', { x, y }); }
  crumble(w) { w.end = 1; this.emit('crush', { x: w.x, y: w.y, rad: w.a.radius, type: w.tw.s.type, wall: 1 }); for (const g of this.foes) if (Math.hypot(g.x - w.x, g.y - w.y) < w.a.radius) this.slowDown(g, w.a.slow, w.a.secs * (1 + (w.tw.s.chilly || 0))); }
  held(f) {
    const w = !f.b.fly && this.walls.find((q) => !q.end && q.d >= f.d - 0.05 && q.d - f.d < 0.55); if (!w) return false;
    w.busy = 1; if (f.by !== w) { f.by = w; this.status(f, 'held'); if (w.tw.s.brand) { f.brand = w.tw.s.brand; f.brandT = 4; } } return true;
  }
  // les ennemis qu'un héros peut viser, dans l'ordre de sa cible
  inSight(t) { const R = this.rangeOf(t); return this.foes.filter((f) => f.hp > 0 && f.d > 0 && Math.hypot(f.x - t.x, f.y - t.y) <= R).sort((a, b) => (a.shield - b.shield) || TARGET[t.target].sort(a, b, t)); }
  // où tomberait sa prochaine attaque : sur sa cible, ou à défaut sur le bout de sentier le plus proche
  aimOf(t) { const f = this.inSight(t)[0]; if (f) return { x: f.x, y: f.y, d: f.d }; let m = null, q = 99; for (let d = 0; d < this.map.cells.length - 1; d += 0.25) { const [x, y] = this.pos(d), n = Math.hypot(x - t.x, y - t.y); if (n < q) { q = n; m = { x, y, d }; } } return m; }
  fire(tw, list) {
    const s = tw.s, kind = this.kindOf(tw), dmg = this.dmgOf(tw) * (1 + (s.mane || 0) * Math.min(6, list.filter((g) => g.heats.length).length)), crit = this.r() < (s.crit || 0), f = list[0]; tw.act = 0.28; tw.face = Math.sign(f.x - tw.x) || 1; tw.aim = Math.atan2(f.y - tw.y, f.x - tw.x); const from = { x: tw.x, y: tw.y };
    if (kind === 'slam') { this.emit('slam', { ...from, rad: this.rangeOf(tw), type: s.type }); for (const g of list) this.strike(tw, g, dmg, crit); }
    else if (s.kind === 'chain') { let cur = f, prev = from, pow = dmg; const seen = new Set(); for (let j = 0; j < s.jumps + tw.rank - 1 && cur; j++) { seen.add(cur); this.emit('arc', { x: prev.x, y: prev.y, x2: cur.x, y2: cur.y, type: s.type }); this.strike(tw, cur, pow, crit); pow *= 0.8; prev = { x: cur.x, y: cur.y }; cur = this.foes.find((g) => g.hp > 0 && !seen.has(g) && Math.hypot(g.x - prev.x, g.y - prev.y) < 2.6); } }
    else if (s.kind === 'pierce') { const L = this.rangeOf(tw) + 1.5, l = Math.hypot(f.x - tw.x, f.y - tw.y) || 1, ux = (f.x - tw.x) / l, uy = (f.y - tw.y) / l; this.emit('beam', { ...from, x2: tw.x + ux * L, y2: tw.y + uy * L, type: s.type }); for (const g of [...this.foes]) { const a = (g.x - tw.x) * ux + (g.y - tw.y) * uy, o = Math.abs((g.x - tw.x) * uy - (g.y - tw.y) * ux); if (a > 0 && a < L && o < 0.75) this.strike(tw, g, dmg, crit); } }
    else if (kind === 'spike') { const { x, y } = f; this.emit('spike', { x, y }); this.later.push({ t: 0.16, tw, run: () => { const g = f.hp > 0 ? f : this.foes.find((q) => q.hp > 0 && Math.hypot(q.x - x, q.y - y) < 1); if (!g) return; this.emit('splash', { x: g.x, y: g.y, rad: 0, type: s.type }); this.strike(tw, g, dmg, crit); } }); }
    else if (kind === 'sweep') { const half = (this.arcOf(tw) * Math.PI) / 360; this.emit('sweep', { ...from, aim: tw.aim, half, rad: this.rangeOf(tw), type: s.type, calm: s.key === 'hivernelle' }); for (const g of list) if (angle(Math.atan2(g.y - tw.y, g.x - tw.x), tw.aim) <= half) this.strike(tw, g, dmg, crit); }
    else if (kind === 'boule' || kind === 'balle') { this.emit('toss', from); this.shots.push({ ...from, f, tw, dmg, crit, type: s.type, rad: 0, v: 13, z: 1, ball: 1, left: s.bounce && s.bounce + (tw.rank > 2 ? 1 : 0), seen: new Set([f]) }); }
    else if (kind === 'gun') [0, 1].forEach((i) => this.later.push({ t: 0.02 + i * 0.16, tw, run: () => { const g = [list[i], f, ...list].find((q) => q && q.hp > 0); if (g) { this.emit('gun', from); this.shots.push({ ...from, f: g, tw, dmg: dmg * 0.8, crit, type: s.type, rad: 0, v: 16, z: 1 }); } } }));
    else if (kind === 'charge') { this.runs.push({ d: Math.min(this.map.cells.length - 1, f.d + 2.5), left: 9 + tw.rank, v: 1, rush: s.rush || s.late?.rush || 0, seen: new Set(), tw, dmg: dmg * (1 + (s.elan || 0) * tw.elan), crit }); tw.elan = 0; this.emit('gallop', from); }
    else if (s.kind === 'hook') { const fish = this.fishing(tw); this.emit('hook', { ...from, x2: f.x, y2: f.y, fish, rad: s.spot }); this.later.push({ t: 0.2, tw, run: () => {
      const g = f.hp > 0 ? f : list.find((q) => q.hp > 0); if (!g) return; const { x, y } = g; this.emit('splash', { x, y, rad: s.spot, type: s.type }); for (const q of s.spot ? [...this.foes] : [g]) if (q.hp > 0 && Math.hypot(q.x - x, q.y - y) <= s.spot) { if (fish) this.chillOut(tw, q, dmg); this.strike(tw, q, dmg, crit); }
    } }); }
    else if (s.kind === 'lance') { const fish = this.fishing(tw), L = this.rangeOf(tw) + 1.5, ux = Math.cos(tw.aim), uy = Math.sin(tw.aim), along = (g) => (g.x - tw.x) * ux + (g.y - tw.y) * uy; this.emit('lance', { ...from, x2: tw.x + ux * L, y2: tw.y + uy * L, tw, fish }); let first = true;
      const hits = this.foes.filter((g) => g.hp > 0 && along(g) > 0 && along(g) < L && Math.abs((g.x - tw.x) * uy - (g.y - tw.y) * ux) < 0.95).sort((p, q) => along(p) - along(q)); for (const g of hits) this.later.push({ t: 0.05 + 0.3 * along(g) / L, tw, run: () => { if (g.hp <= 0) return; const k = first && s.spear ? s.spear : 1; first = false; if (fish) this.chillOut(tw, g, dmg); this.strike(tw, g, dmg * k, crit); } }); }
    else if (s.kind === 'echo') {
      const last = s.twelve && ++tw.casts % s.twelve === 0, hit = (k) => { const g = f.hp > 0 ? f : this.foes.find((q) => q.hp > 0 && Math.hypot(q.x - f.x, q.y - f.y) < 1.5); if (!g) return; this.emit('chime', { x: g.x, y: g.y, type: s.type, big: last && k === 1, soft: k < 1 }); this.strike(tw, g, dmg * k * (last && k === 1 ? 5 : 1), crit); if (last && k === 1 && g.hp > 0 && !g.shield) { this.status(g, 'twelve'); if (s.back) g.d = Math.max(0.1, g.d - (g.b.boss ? 0.5 : s.back)); } };
      this.later.push({ t: 0.1, tw, run: () => hit(1) }, { t: 1.1, tw, run: () => hit(s.echo) });
    }
    else if (s.kind === 'storm') { for (let j = 0; j < s.strikes; j++) { const g = list[Math.floor(this.r() * list.length)]; this.emit('bolt', { x: g.x, y: g.y, type: s.type }); for (const h of [...this.foes]) if (Math.hypot(h.x - g.x, h.y - g.y) < s.radius) this.strike(tw, h, dmg, crit); } }
    else { const splash = kind === 'splash' || kind === 'meteor', wide = s.third && ++tw.casts % 3 === 0; this.shots.push({ ...from, f, tw, dmg, crit, type: s.type, rad: splash ? s.radius * (wide ? 1.7 : 1) : 0, extra: wide ? 2 : 0, v: splash ? 7 : 12, z: 1, ...(s.rock && { rock: 3 + s.form * 3 }) }); }
  }
  hazard(dt) {
    const ev = this.o.event; if (!ev) return;
    if (ev === 'givre' && this.wave >= 0) { this.freeze -= dt; if (this.freeze <= 0) { this.freeze = this.o.frost?.every || COLD.every; for (let i = this.coldNow(); i--;) this.nip(); } }
  }
  // le froid prend un héros au hasard. Une bonne fourrure peut le repousser
  nip() { const ok = this.towers.filter((t) => !t.frozen && !t.dash && !t.s.noFreeze && !t.s.immune); if (!ok.length) return false; const t = ok[Math.floor(this.r() * ok.length)]; t.frozen = COLD.lasts; this.emit('freeze', { x: t.x, y: t.y }); return true; }
  // ---------- les scènes de la Longue Nuit : tout s'arrête, on regarde ----------
  fall(f) { this.emit('kneel', { x: f.x, y: f.y }); this.cine = { k: 'garde', t: 0, x: f.x, y: f.y, foe: 'garde', flip: f.dx < 0 }; }
  // les moments de chaque scène, en secondes : les paroles, le rayon, la lanterne touchée, le héros gelé, la fin
  beats() { const talk = this.cine.k === 'reine' ? MEET.reduce((a, l) => a + lineTime(l), 0.9) : 1.5; return { ray: talk, hit: talk + 0.55, ice: talk + 1.25, end: talk + (this.cine.k === 'reine' ? 4.6 : 3.4) }; }
  play(dt) {
    const c = this.cine, me = this.me, at = this.beats(), once = (k, f) => { if (c.t >= at[k] && !c[k]) { c[k] = 1; f(); } }; if (!c.t && c.k === 'reine') { c.x = me.x + 4.4; c.y = me.y - 0.6; me.dx = 1; this.emit('meet', { lines: MEET }); } c.t += dt; me.move = false;
    once('ray', () => this.emit('ray', { x: c.x, y: c.y, x2: me.x, y2: me.y })); once('hit', () => { if (c.k === 'reine') { this.mods.dark = 1; this.lampIce = this.t; } this.emit('lampice', { x: me.x, y: me.y, all: c.k === 'reine' }); });
    once('ice', () => { const h = this.team.find((s) => s.id === this.o.chill); if (h) { h.iced = true; this.chilled = h.id; this.emit('icecard', { id: h.id, x: me.x, y: me.y }); } }); if (c.t >= at.end) this.cine = null;
  }
  skip() { if (!this.cine || this.cine.t < 0.4) return false; this.cine.t = this.beats().end; this.play(0); return true; }
  // combien de héros gèlent d'un coup : o.cold au début, un de plus à la moitié des vagues, et jamais plus de la moitié des héros posés
  coldNow() { return Math.min(Math.ceil(this.towers.length / 2), this.o.frost ? this.o.frost.n : (this.o.cold || 1) + (this.wave * 2 >= this.waves.length ? 1 : 0)); }
  // les torches d'Hivernale (n : combien) : au hasard à chaque fois, loin les unes des autres, hors du sentier et des héros, et pas là où elles étaient
  fires(n = 3) {
    const all = []; for (let x = 0.5; x <= this.map.w - 1.5; x += 0.5) for (let y = ROW0; y <= ROW1; y += 0.5) if (this.pathDist(x, y) >= 0.95) all.push([x, y]);
    const far = (p, list, d) => list.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) >= d), heroes = this.towers.map((t) => [t.x, t.y]), any = () => all[Math.floor(Math.random() * all.length)];
    for (let gap = 8.5; gap > 0; gap -= 0.5) for (let k = 0; k < 160; k++) { const out = []; for (let i = 0; i < n * 4 && out.length < n; i++) { const p = any(); if (far(p, out, gap) && far(p, heroes, gap > 4 ? 1.1 : 0) && far(p, this.lastFires, Math.min(3, gap / 2.5))) out.push(p); } if (out.length === n) { this.lastFires = out; return out.map(([x, y]) => ({ x, y, lit: false })); } }
    return all.slice(0, n).map(([x, y]) => ({ x, y, lit: false }));
  }
  steal(f) { const t = this.towers.filter((a) => !a.stolen && !a.dash && !a.s.immune).sort((a, b) => b.dealt - a.dealt)[0]; if (t && this.towers.filter((a) => a.stolen).length < 2) { t.stolen = 1; const hp = f.max * 0.07; this.spawn('galet', f.d + 1.5, { owner: t, hp, max: hp, type: 'ombre', b: { ...ENEMIES.galet, name: 'Ombre volée', speed: 0.8, orb: 12, hurt: 4 } }); this.emit('roar', { x: t.x, y: t.y, text: 'Astreval vole une ombre !' }); } }
  bossMech(f, dt) {
    const q = f.hp / f.max;
    if (f.b.mech === 'roc' && !f.phase && q < 0.5) { f.phase = 1; this.emit('roar', { x: f.x, y: f.y, text: 'Vieux Roc se fissure !' }); for (let i = 0; i < 5; i++) this.spawn('galet', f.d - 0.4 - i * 0.5); }
    if (f.b.mech === 'givre') {
      if (f.phase < 2 && q < [0.66, 0.33][f.phase] && !f.shield) { f.phase++; f.shield = true; this.braziers = this.fires(this.o.torches); this.emit('roar', { x: f.x, y: f.y, text: `Allume les ${this.braziers.length} torches !` }); }
      if (f.shield && this.braziers.every((b) => b.lit)) { f.shield = false; f.stun = 4; this.braziers = null; this.emit('shatter', { x: f.x, y: f.y }); }
    }
    // le bouquetin se cabre, puis charge
    if (f.b.mech === 'galop') { f.rush = Math.max(0, (f.rush || 0) - dt); f.cd -= dt; if (f.cd <= 0) { f.cd = 7; f.root = 0.9; f.rush = 2.6; this.emit('rear', { x: f.x, y: f.y }); } }
    if (f.b.mech === 'spin') { f.cd -= dt; if (f.cd <= 0) { f.cd = 9; this.throwSpin(f); } }
    if (f.b.mech === 'eclipse') { f.cd -= dt; if (f.cd <= 0) { f.cd = 15; this.steal(f); } }
  }
  // une boule en métal lancée au sol, sur le sentier, devant les ennemis
  throwSpin(from) {
    if (this.spins.length >= 4) return; const c = this.map.cells, lead = Math.max(0, ...this.foes.map((f) => f.d)); let best = null;
    for (let i = 0; i < 12; i++) { const d = 3 + this.r() * (c.length - 8), [x, y] = this.pos(d), far = Math.min(9, ...this.spins.map((s) => Math.hypot(s.x - x, s.y - y))), q = far - Math.abs(d - lead - 4) * 0.12; if (far > 3 && (!best || q > best.q)) best = { q, x, y }; }
    if (best) { this.spins.push({ x: best.x, y: best.y, hp: 3, spin: 1, air: 0.6, from: { x: from.x, y: from.y } }); this.emit('toss', { x: from.x, y: from.y }); }
  }
  spun(f) { const on = !f.b.boss && this.spins.some((s) => s.air <= 0 && Math.hypot(s.x - f.x, s.y - f.y) < SPIN); if (on && !f.spun) this.status(f, 'spun'); f.spun = on; return on; }
  tapSpin(s) { s.hp--; this.emit('clang', { x: s.x, y: s.y, last: s.hp <= 0 }); if (s.hp <= 0) this.spins = this.spins.filter((q) => q !== s); }
  // la fin d'un défi à scène : le boss et le héros se parlent, puis l'artéfact reste au sol jusqu'à ce qu'on la ramasse. Vrai quand c'est fini
  epilogue(dt) {
    const k = SCENES[this.o.duel] ? this.o.duel : this.o.crown ? 'glaces' : null, Q = SCENES[k]; if (!Q || !this.beaten.has(Q.boss)) return true;
    if (!this.scene) {
      for (const t of this.towers) t.frozen = 0; const at = this.fell, near = (t) => Math.hypot(t.x - at.x, t.y - at.y), hero = this.towers.filter((t) => t.s.key === Q.hero).sort((a, b) => near(a) - near(b))[0] || null;
      const lead = k === 'glaces' && this.blue ? 3.8 : 0; /* d'abord il regarde sa flamme, puis la Reine parle */ this.scene = { k, t: 0, lead, queen: { ...at, foe: Q.boss, lines: Q.lines }, hero, from: hero && { x: hero.x, y: hero.y }, max: Q.lines.reduce((a, [, x]) => a + lineTime(x) * 0.9, 1.5) + lead };
    }
    // le boss reste là où il est tombé, le héros vient se placer à sa droite
    const s = this.scene, me = this.me; s.t += dt; if (s.lead && s.t > 0.55 && !s.up) { s.up = 1; this.emit('lift', {}); } if (s.t < s.lead) return false; if (!s.said) { s.said = 1; this.emit('scene', {}); } if (s.hero) { const q = Math.min(1, s.t / 1.1), e = q * q * (3 - 2 * q); s.hero.x = s.from.x + (this.fell.x + 2.7 - s.from.x) * e; s.hero.y = s.from.y + (this.fell.y - s.from.y) * e; s.hero.face = -1; } if (s.t < s.max) return false;
    if (!this.relic) { const side = s.hero ? 1.35 : me.x < this.fell.x ? 1.7 : -1.7; this.relic = { x: this.fell.x + side, y: this.fell.y + (s.hero ? 0.7 : 0.3), key: RELICS[k], t: 0, x0: this.fell.x, y0: this.fell.y }; this.emit('relic', this.relic); } this.relic.t += dt; if (this.relic.t < 1.5) return false;
    if (Math.hypot(this.relic.x - me.x, this.relic.y - me.y) < 0.9) { this.got = this.relic.key; this.emit('got', { x: me.x, y: me.y }); return true; } return this.relic.t > 60;
  }
  // actif : le héros quitte sa place, fonce en ligne droite sur l'ennemi le plus proche de ta base, puis revient. Renvoie la raison si c'est impossible
  useActive(t, i = 0, at = null) {
    const a = t.s.actives[i]; if (!a) return 'Ce héros n\'a pas d\'actif.'; if (t.frozen) return 'Il est gelé : va le libérer.'; if (t.stolen) return 'Son ombre est volée.'; if (t.dash) return 'Il est déjà en pleine action.'; if (t.loads[i] > 0) return `Encore ${Math.ceil(t.loads[i])} s.`;
    const wall = a.kind === 'rampart', near = a.kind === 'glaciate', f = near ? this.inSight(t)[0] : wall ? this.inSight(t).filter((g) => !g.b.fly).sort((p, q) => q.d - p.d)[0] : this.foes.filter((g) => g.hp > 0 && g.d > 0).sort((p, q) => p.shield - q.shield || q.d - p.d)[0]; if (!f) return wall ? 'Aucun ennemi au sol dans sa zone.' : near ? 'Aucun ennemi dans sa zone.' : 'Aucun ennemi pour l\'instant.';
    const name = `${t.s.name.split(/[ ,]/)[0]} : ${a.name} !`; if (a.kind) { t.loads[i] = a.cd * (1 - (t.s.cool || 0)); t.act = 0.28; this.emit('power', { x: t.x, y: t.y, name, kind: a.kind }); this[a.kind](t, a, f); return null; }
    t.loads[i] = a.cd * (1 - (t.s.cool || 0)); t.dash = { x: t.x, y: t.y, f, tx: f.x, ty: f.y, seen: new Set(), dmg: this.dmgOf(t) * a.mul, crit: this.r() < (t.s.crit || 0), wait: 0, back: false }; this.emit('dash', { x: t.x, y: t.y, name }); return null;
  }
  // les autres actifs, un par `kind`
  breach(t, a) {
    const L = this.foes.filter((g) => g.hp > 0 && g.d > 0), n = (g) => L.filter((q) => Math.hypot(q.x - g.x, q.y - g.y) < a.radius).length, f = L.sort((p, q) => p.shield - q.shield || n(q) - n(p) || q.hp - p.hp)[0], x = f.x, y = f.y, dmg = this.dmgOf(t);
    this.emit('whale', { x, y, form: t.s.form }); this.later.push({ t: 0.75, tw: t, run: () => { this.emit('crash', { x, y, cold: 1 }); for (const g of [...this.foes]) if (g.hp > 0 && Math.hypot(g.x - x, g.y - y) < a.radius) { this.strike(t, g, dmg * a.mul, false); if (g.hp > 0 && !g.shield) this.shatter(t, g, dmg); } } });
  }
  glaciate(t, a) { const rad = this.rangeOf(t); this.emit('glaciate', { x: t.x, y: t.y, rad }); for (const g of this.foes) if (g.hp > 0 && g.d > 0 && !g.shield && Math.hypot(g.x - t.x, g.y - t.y) <= rad) { this.slowDown(g, a.slow * (g.b.boss ? 0.4 : 1), a.secs * (1 + (t.s.chilly || 0))); g.rimed = 1; this.emit('ice', { x: g.x, y: g.y }); } }
  whiteNight(t, a) { this.white = a.secs; this.emit('bless', { x: this.me.x, y: this.me.y }); }
  // une boule de ta lanterne touche
  lampHit(s) {
    const f = s.f, C = CANDLES[this.o.candle], v = this.meDmg * this.k; this.lamp = 1; this.hurt(f, s.dmg * (this.white > 0 ? 3 : 1), 'guide'); this.lamp = 0;
    if (!C?.hits || f.hp <= 0 || f.shield) return; if (this.t - (f.waxT ?? -9) > 5) f.wax = 0; f.waxT = this.t; if (++f.wax < C.hits) return; f.wax = 0;
    this.emit('candle', { x: f.x, y: f.y, color: C.color }); const big = f.b.boss || f.mini;
    if (this.o.candle === 'givre') { if (this.t >= (f.chillT || 0)) { f.chillT = this.t + 8; f.iced = Math.max(f.iced || 0, big ? 0.3 : 1); this.status(f, 'frost'); this.emit('ice', { x: f.x, y: f.y }); } }
  }
  midnight(t, a) { this.halt = Math.max(this.halt, a.secs); this.emit('halt', { x: t.x, y: t.y }); }
  runDash(t, dt) {
    const c = t.dash; if (c.wait > 0) { c.wait -= dt; return; } if (!c.back && c.f.hp > 0) { c.tx = c.f.x; c.ty = c.f.y; }
    const gx = c.back ? t.x : c.tx, gy = c.back ? t.y : c.ty, dx = gx - c.x, dy = gy - c.y, q = Math.hypot(dx, dy), st = 18 * dt; if (Math.abs(dx) > 0.05) t.face = Math.sign(dx); if (q > st) { c.x += (dx / q) * st; c.y += (dy / q) * st; } else { c.x = gx; c.y = gy; }
    if (!c.back) for (const g of [...this.foes]) if (g.hp > 0 && !c.seen.has(g) && Math.hypot(g.x - c.x, g.y - c.y) < 0.95) { c.seen.add(g); this.strike(t, g, c.dmg, c.crit); }
    if (q > st) return; if (c.back) { t.dash = null; t.cd = 0.3; } else { this.emit('crash', { x: c.x, y: c.y }); c.back = true; c.wait = 0.22; }
  }
  gain(t) { t.rest = (t.rest || 0) + this.incomeOf(t); const v = Math.floor(t.rest + 1e-6); t.rest -= v; // on verse des Éclats entiers, le reste attend le gain suivant
    this.mana += v; t.earned += v; this.tally[t.s.id].gold += v; t.act = 0.28; this.emit('coin', { x: t.x, y: t.y, v }); }
  step(dt) {
    if (this.done) return; this.t += dt; if (this.cine) return this.play(dt); this.mana += dt * 3.2;
    if (this.o.omen && this.wave >= this.waves.length - 3 && this.gust > 0 && (this.gust -= dt) <= 0) { if (this.nip()) this.emit('gust', {}); else this.gust = 1; } // la brume du niveau d'avant : elle ne gèle qu'une fois
    // vagues
    this.white = Math.max(0, this.white - dt); this.halt = Math.max(0, this.halt - dt); const still = this.halt > 0; // temps arrêté : ennemis, vagues et World Event attendent, les héros continuent
    if (this.master && !still) { const m = this.master; m.cd -= dt; if (this.wave >= 0 && m.cd <= 0) { m.cd = 13; this.throwSpin(m); } if (this.foes.some((f) => f.b.mech === 'spin')) this.master = null; } for (const s of this.spins) s.air -= dt;
    if (!still && this.wave < this.waves.length - 1 && !this.q.length) { if (!this.foes.length && this.wave >= 0) this.rest = Math.min(this.rest, 5); this.rest -= dt; if (this.rest <= 0) { this.wave++; this.q = this.waves[this.wave].map((e) => ({ ...e })); if (this.mods.crowd) this.crowd(); if (this.mods.save && this.wave) { const n = Math.min(this.mods.save * 375, Math.floor(this.mana * this.mods.save)); if (n) { this.mana += n; this.emit('orb', { x: this.me.x, y: this.me.y, v: n }); } } this.rest = 13; this.k = waveHp(this.wave); this.emit('wave', { n: this.wave + 1 }); for (const t of this.towers) if (t.s.tip && !t.frozen && !t.stolen) this.gain(t); } }
    if (!still) for (const e of this.q) e.t -= dt; while (this.q.length && this.q[0].t <= 0) { const e = this.q.shift(); this.spawn(e.key, -0.5, e.mini ? { mini: e.mini } : e.b ? { b: e.b } : {}, e.k); }
    this.autoT = Math.max(0, (this.autoT || 0) - dt); if (!this.wait && !this.scene && this.autoT <= 0) { const t = this.cheapest(true); if (t && this.upgrade(t)) this.autoT = AUTO_EVERY; }
    // le joueur : marche, ramasse, délivre, allume
    const me = this.me; let vx = me.ix || 0, vy = me.iy || 0; if (this.scene && this.scene.t < this.scene.lead) { vx = vy = 0; me.tx = null; } if (vx || vy) me.tx = null; else if (me.tx != null) { vx = me.tx - me.x; vy = me.ty - me.y; if (Math.hypot(vx, vy) < 0.12) { me.tx = null; vx = vy = 0; } }
    const l = Math.hypot(vx, vy); me.move = l > 0; if (l) { const st = Math.min(5 * dt, me.tx != null ? l : 9); me.x = Math.max(0, Math.min(this.map.w - 1, me.x + vx / l * st)); me.y = Math.max(ROW0 - 0.3, Math.min(ROW1 + 0.3, me.y + vy / l * st)); if (Math.abs(vx) > 0.05) me.dx = Math.sign(vx); }
    for (const o of this.orbs) { o.t += dt; const q = Math.hypot(o.x - me.x, o.y - me.y), reach = 1.7 + this.mods.reach; if (o.t > 0.25 && q < reach) { o.x += (me.x - o.x) * Math.min(1, dt * 12); o.y += (me.y - o.y) * Math.min(1, dt * 12); if (q < 0.5) { o.got = 1; this.picked = (this.picked || 0) + o.v; this.mana += o.v; this.emit('orb', { x: me.x, y: me.y, v: o.v }); } } else if (o.t > 9) { o.got = 1; this.mana += o.v * 0.4; } }
    this.orbs = this.orbs.filter((o) => !o.got);
    for (const t of this.towers) if (t.frozen && Math.hypot(t.x - me.x, t.y - me.y) < 1.35) { t.frozen = 0; this.emit('thaw', { x: t.x, y: t.y }); } else if (t.ablaze > 0 && Math.hypot(t.x - me.x, t.y - me.y) < 1.35) { t.ablaze = 0; this.emit('quench', { x: t.x, y: t.y }); }
    if (this.braziers?.[0]?.hot) this.braziers = this.braziers.filter((b) => { if (Math.hypot(b.x - me.x, b.y - me.y) >= 1.2) return true; this.emit('quench', { x: b.x, y: b.y }); return false; });
    if (this.braziers) for (const b of this.braziers) if (!b.lit && Math.hypot(b.x - me.x, b.y - me.y) < 1.2) { b.lit = true; this.emit('light', { x: b.x, y: b.y }); }
    // la lanterne : trois boules de lumière tournent autour de toi, et chacune file sur l'ennemi le plus proche
    me.cd -= dt; for (let i = 0; i < me.wisps.length; i++) me.wisps[i] = Math.max(0, me.wisps[i] - dt); const ball = me.wisps.findIndex((w) => w <= 0);
    if (me.cd <= 0 && ball >= 0 && !(this.mods.dark && !this.spins.length)) { let f = this.spins.find((s) => s.air <= 0 && s.hp > 0 && Math.hypot(s.x - me.x, s.y - me.y) < 1.2) || null, m = f || this.mods.dark ? 0 : this.glow; for (const g of this.foes) { const q = Math.hypot(g.x - me.x, g.y - me.y); if (g.hp > 0 && !g.shield && q < m) { m = q; f = g; } } if (f) { me.cd = 0.22; me.wisps[ball] = WISP / (1 + this.mods.swift); const [wx, wy] = this.wispAt(ball); this.shots.push({ x: wx, y: wy, f, dmg: this.meDmg * this.k, type: 'guide', rad: 0, v: 9, z: 1, left: !f.spin && this.r() < this.mods.skip ? 1 : 0, seen: new Set([f]) }); this.emit('wisp', { x: wx, y: wy }); } }
    if (!still && this.mods.rocks && this.foes.length && (this.rockT -= dt * this.mods.rocks) <= 0) this.rockfall();
    if (!still && !this.scene) this.hazard(dt);
    // héros
    for (const t of this.towers) t.buff = 0; for (const t of this.towers) if (t.s.kind === 'aura' && !t.frozen && !t.stolen) for (const u of this.towers) if (u !== t && Math.hypot(u.x - t.x, u.y - t.y) <= this.rangeOf(t)) u.buff = Math.max(u.buff, t.s.buff * (1 + 0.2 * (t.rank - 1)));
    for (const t of this.towers) t.bless = 0; for (const t of this.towers) if (t.s.bless && !t.frozen && !t.stolen) for (const u of this.towers) if (u !== t && Math.hypot(u.x - t.x, u.y - t.y) <= this.rangeOf(t)) u.bless = Math.max(u.bless, this.blessOf(t));
    for (const t of this.towers) {
      t.act = Math.max(0, t.act - dt); for (let i = 0; i < t.loads.length; i++) t.loads[i] = Math.max(0, t.loads[i] - dt); for (const k of ['numb', 'light', 'wide', 'clean', 'wild', 'moult']) t[k] = Math.max(0, t[k] - dt); if (t.s.moult && !t.moult && (t.frozen || t.ablaze > 0 || t.numb > 0)) { t.frozen = t.ablaze = t.numb = 0; t.moult = t.s.moult; this.status(t, 'molt'); this.emit('molt', { x: t.x, y: t.y }); } if (t.dash) { this.runDash(t, dt); continue; } if (t.frozen) { t.frozen = Math.max(0, t.frozen - dt); continue; } if (t.stolen) continue; if (t.s.rime) this.rime(t, dt); t.cd -= dt; if (t.cd > 0) continue;
      if (t.s.kind === 'farm') { if (this.wave < 0) continue; this.gain(t); t.cd = this.spaOf(t); continue; }
      if (t.s.kind === 'halo') { if (!this.foes.length) continue; const big = ++t.casts % t.s.judge === 0; const sick = t.s.cleanse && !t.clean ? this.towers.filter((u) => u !== t && u.numb > 0).sort((p, q) => q.numb - p.numb)[0] : null; if (sick) t.clean = t.s.cleanse;
        this.halos.push({ x: t.x, y: t.y, tw: t, big, to: sick || null, sick, dmg: this.dmgOf(t), crit: this.r() < (t.s.crit || 0), left: this.linksOf(t), seen: new Set([t]), hit: new Set() }); t.act = 0.28; t.cd = this.spaOf(t); this.emit('halo', { x: t.x, y: t.y }); continue; }
      const list = this.inSight(t); if (!list.length) continue;
      if (list[0].shield) continue; this.fire(t, list); t.cd = this.spaOf(t);
    }
    for (const q of this.later) if ((q.t -= dt) <= 0) { q.end = 1; if (q.free || this.towers.includes(q.tw)) q.run(); } this.later = this.later.filter((q) => !q.end);
    for (const w of this.walls) { w.t += dt; if (w.busy && !still && (w.cd -= dt) <= 0) { w.cd = 1; w.hits--; this.emit('bang', { x: w.x, y: w.y }); if (w.hits <= 0) this.crumble(w); } if (!still) w.busy = 0; } this.walls = this.walls.filter((w) => !w.end);
    // charges : elles remontent le sentier et touchent chacun une fois. v : vitesse, qui monte à chaque choc ; la durée ne change pas, donc elles vont plus loin
    for (const c of this.runs) { c.d -= 12 * c.v * dt; c.left -= 12 * dt; const [x, y] = this.pos(c.d); c.dx = x - (c.x ?? x); c.x = x; c.y = y; for (const g of [...this.foes]) if (g.hp > 0 && !c.seen.has(g) && Math.hypot(g.x - x, g.y - y) < 0.95) { c.seen.add(g); if (c.rush) c.v = Math.min(2.6, c.v + c.rush); if (c.tw.s.elan) c.tw.elan = Math.min(10, c.tw.elan + 1); this.strike(c.tw, g, c.dmg, c.crit); } } this.runs = this.runs.filter((c) => c.left > 0 && c.d > -0.5);
    // auréoles : d'allié en allié, puis retour
    for (const h of this.halos) {
      if (!h.to || !this.towers.includes(h.to)) { const ok = h.left > 0 ? this.towers.filter((t) => !h.seen.has(t)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0] : null; h.to = ok || h.tw; h.home = !ok; h.hit.clear(); }
      const dx = h.to.x - h.x, dy = h.to.y - h.y, q = Math.hypot(dx, dy), st = 8 * dt; if (q <= st) { h.x = h.to.x; h.y = h.to.y; if (h.home) { h.end = 1; continue; } h.seen.add(h.to); h.left--; if (h.to === h.sick) { h.sick = null; h.to.numb = 0; h.to.light = 5; this.emit('bless', { x: h.x, y: h.y }); } h.to = null; } else { h.x += (dx / q) * st; h.y += (dy / q) * st; }
      if (h.big) { for (const u of this.towers) if (Math.hypot(u.x - h.x, u.y - h.y) < 1.8) u.wide = 3; for (const g of this.foes) if (g.hp > 0 && Math.hypot(g.x - h.x, g.y - h.y) < 1.8) this.slowDown(g, 0.2, 3); }
      for (const g of [...this.foes]) if (g.hp > 0 && !h.hit.has(g) && Math.hypot(g.x - h.x, g.y - h.y) < (h.big ? 1.8 : 0.9)) { h.hit.add(g); this.strike(h.tw, g, h.dmg, h.crit); }
    } this.halos = this.halos.filter((h) => !h.end && this.towers.includes(h.tw));
    // projectiles
    for (const s of this.shots) { if (s.f.hp > 0) { s.lx = s.f.x; s.ly = s.f.y; } const dx = (s.lx ?? s.x) - s.x, dy = (s.ly ?? s.y) - s.y, q = Math.hypot(dx, dy), st = s.v * dt; if (q <= st) { s.hit = 1; if (s.rad) { this.emit('boom', { x: s.lx, y: s.ly, rad: s.rad, type: s.type, rock: s.rock }); if (s.tw) s.tw.extra = s.extra; for (const g of [...this.foes]) if (Math.hypot(g.x - s.lx, g.y - s.ly) < s.rad) this.strike(s.tw, g, s.dmg, s.crit); if (s.tw) s.tw.extra = 0; } else if (s.f.spin) { if (s.f.hp > 0) this.tapSpin(s.f); } else if (s.f.hp > 0) { if (s.tw) this.strike(s.tw, s.f, s.dmg, s.crit); else this.lampHit(s); }
      if (s.left > 0) { const n = this.foes.filter((g) => g.hp > 0 && !g.shield && !s.seen.has(g) && Math.hypot(g.x - s.x, g.y - s.y) < 3).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; if (n) { s.left--; s.seen.add(n); s.f = n; s.hit = 0; s.dmg *= s.ball ? 0.85 : 0.5; } } } else { s.x += dx / q * st; s.y += dy / q * st; } }
    this.shots = this.shots.filter((s) => !s.hit);
    // ennemis
    for (const f of [...this.foes]) {
      if (f.hp <= 0) continue; f.hit = Math.max(0, f.hit - dt); f.flare = Math.max(0, (f.flare || 0) - dt); if (f.burnT > 0) { f.burnT -= dt; if (f.shield || f.burnT <= 0) { f.heats = []; f.burnT = 0; } else { let dead = false; for (const h of f.heats) if ((dead = this.drip(f, (h.v / HEAT.lasts) * dt, h.tw))) break; if (dead) continue; } }
      if (still) continue;
      if (f.b.boss) this.bossMech(f, dt); if (f.b.heal) { f.cd -= dt; if (f.cd <= 0) { f.cd = 3; for (const g of this.foes) if (g.hp > 0 && !g.b.boss && Math.hypot(g.x - f.x, g.y - f.y) < 2.5) g.hp = Math.min(g.max, g.hp + g.max * f.b.heal); this.emit('heal', { x: f.x, y: f.y }); if (f.b.numb && (f.casts = (f.casts || 0) + 1) % 2 === 0) { const t = this.towers.filter((u) => !u.frozen && !u.stolen && !u.dash && !u.s.immune && Math.hypot(u.x - f.x, u.y - f.y) < 3.2).sort((p, q) => Math.hypot(p.x - f.x, p.y - f.y) - Math.hypot(q.x - f.x, q.y - f.y))[0]; if (t) { t.numb = f.b.numb; this.emit('numb', { x: f.x, y: f.y, x2: t.x, y2: t.y }); } } } }
      f.glaceT = Math.max(0, (f.glaceT || 0) - dt); f.slowT -= dt; if (f.slowT <= 0) f.slow = 0; if (f.jolt > 0) { f.jolt -= dt; continue; } if (f.root > 0) { f.root -= dt; continue; } if (f.stun > 0) { f.stun -= dt; continue; } if (f.iced > 0) { f.iced -= dt; continue; } f.brandT = Math.max(0, (f.brandT || 0) - dt); if (this.held(f)) continue;
      f.d += f.b.speed * (1 + this.mods.haste) * (1 - f.slow) * (f.shield ? 0.35 : 1) * (this.spins.length && this.spun(f) ? 3 : 1) * (f.rush > 0 ? 3.5 : 1) * dt; const [nx, ny] = this.pos(f.d); f.dx = nx - f.x; f.x = nx; f.y = ny;
      if (this.god && f.d >= this.map.cells.length - 1) { if (f.b.boss) f.d = 0; else { f.hp = 0; if (f.owner) f.owner.stolen = 0; } continue; }
      if (f.d >= this.map.cells.length - 1) { f.hp = 0; f.out = 1; const h = f.b.boss ? this.hearts : Math.min(f.b.hurt, this.hearts); /* un boss prend toutes les vies */ this.hearts -= h; this.lost += h; if (f.owner) f.owner.stolen = 0; this.emit('leak', { x: f.x, y: f.y, v: h }); if (f.b.boss) this.escaped = f.key; }
    }
    this.foes = this.foes.filter((f) => f.hp > 0);
    if (this.hearts <= 0) this.done = 'lose';
    if (!this.done && !this.cine && this.wave === this.waves.length - 1 && !this.q.length && !this.foes.length && this.epilogue(dt)) this.done = 'win';
  }
}
