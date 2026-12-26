// Barnabé, le villageois un peu sorcier : au premier village après une nouvelle bougie magique, il explique d'où elle vient et montre son effet sur un mannequin.
import { build } from './sprites.js';
import { CANDLES } from './data.js';
import { drawEmo } from './village.js';
import { HK, still } from './render.js';

const DUMMY = { pal: { t: '#dcb66e', o: '#9a6a36', k: '#14131c', r: '#d8433a', w: '#7a5637' }, forms: [{ h: ['....tt', '...ttt', '...tkt', '...ttt', '....oo', 'wwwttt', 'wwwtto', '...ttr', '...tto', '...ttt', '....oo', '.....w', '.....w', '....ww'], add: [] }] };
// first : seulement pour la toute première bougie
const WORDS = {
  hello: 'Attends, ne bouge plus ! Ta flamme n\'a plus la même couleur.',
  givre: { first: ['La glace de la Reine a tenu ta lanterne longtemps. En fondant, elle a coulé sur ta bougie, et ta bougie a changé.', 'C\'est une Bougie de glace. Je n\'en avais vu que dans mes livres.'], more: ['La glace a encore coulé sur ta bougie. C\'est une Bougie de glace.'], after: ['Tu as vu ? À la troisième boule de lumière, il gèle sur place.', 'Il faut ensuite lui laisser quelques secondes avant de pouvoir le geler encore.'] },
  show: 'Reste là, je te montre. J\'ai ce qu\'il faut.',
  bye: 'Bravo, tu l\'as bien méritée. Si tu veux l\'éteindre, touche ta lanterne avant de reprendre la montée.',
};
const SHOTS = [0.9, 1.6, 2.3], FLY = 0.34, SEEN = 4.9; // la démonstration : trois boules, puis le temps de regarder la glace

export class Mage {
  // me : le joueur. Il arrive par la gauche et s'arrête à côté
  constructor(candle, first, me) {
    const W = WORDS[candle]; Object.assign(this, { candle, me, on: true, i: -1, t: 0, talk: null, parts: [], hits: 0, ice: 0, dummy: null, x: me.x - 7, y: me.y - 0.5, dx: 1, to: me.x - 1.9, col: CANDLES[candle].color, emo: null });
    this.steps = [['come'], ['say', WORDS.hello, 'surprise'], ...(first ? W.first : W.more).map((x) => ['say', x]), ['say', WORDS.show], ['pop'], ['demo'], ...W.after.map((x) => ['say', x]), ['say', WORDS.bye, 'coeur'], ['gone']]; this.next();
  }
  static knows(k) { return !!WORDS[k]; }
  get step() { return this.steps[this.i]?.[0]; }
  next() { this.i++; this.t = 0; this.fired = 0; const [k, text, emo] = this.steps[this.i] || []; this.talk = k === 'say' ? { text, t: 0, max: 2.2 + text.length * 0.058, n: 0, seen: 0 } : null; if (emo) this.emo = { k: emo, t: 1.6, max: 1.6 }; if (!k) this.on = false; }
  // toucher l'écran : la phrase s'affiche en entier, puis la suivante arrive
  tap() { const m = this.talk; if (!m || m.t < 0.25) return; if (m.t * 42 < m.text.length) m.t = m.text.length / 42; else this.next(); }
  puff(x, y, cols, n = 22) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = Math.random() * 26; this.parts.push({ x, y, X: 0, Y: -8 - Math.random() * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 8, t: 0, max: 0.5 + Math.random() * 0.5, c: cols[i % cols.length], s: 2 + (i % 3) }); } }
  update(dt, sfx) {
    this.t += dt; const { me } = this; this.moving = false; if (this.emo && (this.emo.t -= dt) <= 0) this.emo = null; for (const p of this.parts) { p.t += dt; p.X += p.vx * dt; p.Y += p.vy * dt; } this.parts = this.parts.filter((p) => p.t < p.max); if (this.ice) this.ice += dt; if (!this.on) return;
    if (this.step !== 'come') { me.dx = -1; this.dx = this.step === 'demo' || this.step === 'pop' ? -1 : 1; }
    if (this.step === 'come') { this.x = Math.min(this.to, this.x + dt * 4.2); this.moving = true; if (this.x >= this.to) this.next(); }
    else if (this.step === 'say') { this.talk.t += dt; if (this.talk.t > this.talk.max) this.next(); }
    else if (this.step === 'pop') { if (!this.dummy && this.t > 0.35) { this.dummy = { x: me.x - 3.9, y: me.y + 1.1, t: 0 }; this.puff(this.dummy.x, this.dummy.y, ['#ffffff', '#cbb8ff', '#8f7ad8']); sfx.portal(); } if (this.t > 1.2) this.next(); }
    else if (this.step === 'demo') {
      if (this.t >= (SHOTS[this.fired] ?? 99)) { this.fired++; sfx.wisp(); }
      if (this.t >= (SHOTS[this.hits] ?? 99) + FLY) { this.hits++; this.puff(this.dummy.x, this.dummy.y, [this.col, '#ffffff'], 9); this.dummy.t = 0.25; if (this.hits < 3) sfx.hit(); else { this.ice = 0.001; sfx.freeze(); this.puff(this.dummy.x, this.dummy.y, ['#ffffff', '#bfe9ff', this.col], 26); } } if (this.t > SEEN) this.next();
    } else if (this.step === 'gone') { if (this.dummy) { this.puff(this.dummy.x, this.dummy.y, ['#ffffff', '#cbb8ff', '#8f7ad8']); sfx.portal(); this.dummy = null; this.ice = 0; } if (this.t > 0.6) this.next(); }
    if (this.dummy) this.dummy.t = Math.max(0, this.dummy.t - dt);
  }
  // ajoute au décor du village le mannequin et les trois boules de la lanterne. Barnabé lui-même est dessiné avec les habitants
  draw(v, L, t, list) {
    const { me, dummy: d } = this, T = still.matches ? 0 : t, ball = (X, Y, k) => { v.halo(X, Y, 12, '143,220,255', 0.6); v.R(X - k / 2, Y - k / 2, k, k, this.col); v.R(X - 1, Y - 1, 2, 2, '#ffffff'); };
    if (d) list.push({ y: d.y, draw: () => { const [X, Y] = L.at(d.x, d.y), sp = build(DUMMY, 0, this.ice ? HK.ice : null), shake = this.ice ? 0 : Math.sin(d.t * 60) * d.t * 12; v.R(X - 9, Y - 1, 18, 3, 'rgba(0,0,0,.3)'); v.sprite(sp, X + shake, Y + 1, 1.2); if (this.ice) { const w = sp.width * 1.2, h = sp.height * 1.2; v.halo(X, Y - 10, 30, '125,211,252', 0.6); v.R(X - w / 2 - 1, Y - h, w + 2, h + 3, 'rgba(186,230,253,.42)'); v.R(X - w / 2 - 1, Y - h, 1, h, 'rgba(240,249,255,.9)'); v.R(X - w / 2 + 1, Y - h, w - 5, 1, 'rgba(240,249,255,.9)'); v.R(X + 3, Y - h * 0.7, 1, 6, 'rgba(240,249,255,.9)'); } } });
    if (this.on && d) for (let i = 0; i < 3; i++) { const from = SHOTS[i], u = this.step === 'demo' ? (this.t - from) / FLY : this.hits > i ? 9 : -1, a = T / 620 + i * 2.094, x = me.x + Math.cos(a) * 1.05, y = me.y + Math.sin(a) * 0.7; list.push({ y: y + 0.02, draw: () => { if (u >= 0 && u < 1) { const [X, Y] = L.at(me.x + (d.x - me.x) * u, me.y + (d.y - me.y) * u, 1.6 + Math.sin(u * 3.14) * 1.6); ball(X, Y, 5); } else { const [X, Y] = L.at(x, y, 1.4), k = u >= 1 ? Math.min(4, (u - 1) * 0.6) : 4; if (k > 0.8) ball(X, Y, k); } } }); }
    if (this.parts.length) list.push({ y: (d?.y ?? me.y) + 0.4, draw: () => { for (const p of this.parts) { const [X, Y] = L.at(p.x, p.y); v.g.globalAlpha = 1 - p.t / p.max; v.R(X + p.X, Y + p.Y, p.s, p.s, p.c); } v.g.globalAlpha = 1; } });
  }
  // ce qui se lit au-dessus des têtes
  over(v, L) { if (this.emo) { const [X, Y] = L.at(this.x, this.y); drawEmo(v, X, Y - 26, this.emo); } if (this.ice && this.ice < 1.6 && this.dummy) { const [X, Y] = L.at(this.dummy.x, this.dummy.y); v.text(X, Y - 30 - this.ice * 6, 'Gelé', this.col, 18, Math.min(1, 2 - this.ice * 1.2)); } }
}
