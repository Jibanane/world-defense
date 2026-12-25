// La montagne de l'histoire : une montagne par monde, peinte une seule fois, avec un camp et son décor pour chaque partie.
import { rng } from './battle.js';
import { LOOKS as ALL, PROPS, pickProp } from './decor.js';
import { foeSprite, guideSprite, still, narrow } from './render.js';
import { STAGE_FROM } from './data.js';
import { drawStorm } from './storm.js';

const N = 132, C = (N - 1) / 2, RAD = 52, TOP = 112, TX = 5, TY = 2.5, U = 2.5; // cases, rayon, hauteur du sommet, taille d'une case
const SPOTS = [[0.92, -40], [0.85, 6], [0.76, 42], [0.665, 0], [0.585, -44], [0.475, -2], [0.4, 48], [0.29, 0], [0.2, -52], [0.02, 0]]; // rayon et angle de chaque camp, vus de face
const css = (c, k = 1) => `rgb(${c.map((x) => Math.max(0, Math.min(255, Math.round(x * k)))).join(',')})`, mix = (a, b, q) => a.map((x, i) => x + (b[i] - x) * q);
const base = (q) => Math.max(0, 1 - q) ** 1.28 * TOP;

export class Summit {
  constructor(view, world, seed = 5 + world.look) {
    this.v = view; this.world = world; this.snow = world.sky === 'givre'; /* la neige du monde 1, ou le sable du monde 2 */ const r = rng(seed); for (let i = 0; i < 9; i++) r(); this.cam = null; this.z = this.want = 1;
    this.camps = SPOTS.map(([q, a]) => { const t = Math.PI / 4 - (a * Math.PI) / 180; return { q, i: Math.round(C + Math.cos(t) * q * RAD), j: Math.round(C + Math.sin(t) * q * RAD), a: t, h: Math.round(base(q)) + (q < 0.05 ? -3 : 1) }; });
    const H = (this.H = []), K = [], kind = []; // kind : 1 sentier, 2 plateau de camp, 3 cascade gelée, 4 eau
    for (let i = 0; i < N; i++) { H[i] = []; K[i] = []; kind[i] = []; for (let j = 0; j < N; j++) {
      const dx = i - C, dy = j - C, q = Math.hypot(dx, dy) / RAD, a = Math.atan2(dy, dx), n = r(); K[i][j] = n; const rough = Math.sin(a * 5 + 1) * 0.05 + Math.sin(a * 9 + q * 7) * 0.035 + Math.sin(dx * 0.42) * Math.cos(dy * 0.37) * 0.03;
      let h = base(q * (1 + rough)); h = Math.round(h * 0.45 + Math.round(h / 5) * 5 * 0.55 + (n - 0.5) * 1.6); H[i][j] = q > 1.03 ? 0 : Math.max(1, h); kind[i][j] = q > 1.03 ? (q < 1.2 + Math.sin(a * 7) * 0.03 ? 4 : -1) : 0; if (!kind[i][j] && [0.12, 1.42].some((w) => Math.abs(a - w - Math.sin(q * 9) * 0.03) < 0.035) && q > 0.12 && q < 0.96) kind[i][j] = 3;
    } }
    // le sentier relie les camps en lacets
    this.path = []; for (let n = 0; n < 9; n++) { const A = this.camps[n], B = this.camps[n + 1]; for (let s = 0; s <= 90; s++) { const t = s / 90, q = A.q + (B.q - A.q) * t, a = A.a + (B.a - A.a) * t, i = Math.round(C + Math.cos(a) * q * RAD), j = Math.round(C + Math.sin(a) * q * RAD), h = Math.round(A.h + (B.h - A.h) * t); for (const [x, y] of [[0, 0], [1, 0], [0, 1]]) { H[i + x][j + y] = h; kind[i + x][j + y] = 1; } if (this.path.at(-1)?.[0] !== i || this.path.at(-1)?.[1] !== j) this.path.push([i, j, n + t]); } }
    this.camps.forEach((c, n) => { const R = n === 9 ? 3.6 : 6.2 - n * 0.28; for (let i = Math.floor(c.i - R); i <= c.i + R; i++) for (let j = Math.floor(c.j - R); j <= c.j + R; j++) if (Math.hypot(i - c.i, j - c.j) <= R + (K[i][j] - 0.5) * 0.8) { H[i][j] = c.h; if (kind[i][j] !== 1) kind[i][j] = 2; } });
    this.paint(H, K, kind, r);
  }
  pt(i, j, h = this.H[i]?.[j] ?? 0) { return [(i - j) * TX + this.ox, (i + j - 2 * C) * TY - h * U + this.oy]; }
  paint(H, K, kind, r) {
    const c = document.createElement('canvas'); c.width = Math.ceil(N * 1.02 * TX * 1.42); c.height = 60 + TOP * U + Math.ceil(RAD * 1.3 * 1.42 * TY) + 30; this.ox = c.width / 2; this.oy = 60 + TOP * U; const g = c.getContext('2d'), v = this.v, old = v.g; v.g = g;
    const LOOKS = ALL.slice(this.world.look, this.world.look + 10), snow = this.snow, zone = (h) => { const q = (h / TOP) ** 0.8 * 9; const a = Math.min(9, Math.floor(q)), b = Math.min(9, a + 1); return [mix(LOOKS[a].top, LOOKS[b].top, q - a), mix(LOOKS[a].side, LOOKS[b].side, q - a)]; };
    const cells = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (kind[i][j] >= 0) cells.push([i, j]); cells.sort((a, b) => a[0] + a[1] - b[0] - b[1]); const props = [];
    const hut = this.hut(); const near = (i, j) => { let b = 0, d = 99; this.camps.forEach((p, n) => { const q = Math.hypot(p.i - i, p.j - j); if (q < d) { d = q; b = n; } }); return [b, d]; };
    for (const [i, j] of cells) {
      const h = H[i][j], n = K[i][j], k = kind[i][j], [X, Y] = this.pt(i, j, h), hl = H[i]?.[j + 1] ?? 0, hr = H[i + 1]?.[j] ?? 0, steep = Math.max(h - hl, h - hr); let [top, side] = zone(h);
      if (k === 4) { const f = Math.sin(i * 0.5) * Math.cos(j * 0.46) + n * 0.5; top = snow ? (f > 0.95 ? [226, 242, 252] : f > 0.6 ? [120, 186, 222] : [40, 84, 138]) : f > 0.95 ? [250, 224, 164] : f > 0.45 ? [232, 192, 124] : [212, 162, 98]; side = snow ? [22, 44, 86] : [140, 88, 56]; }
      else if (k === 3) { top = snow ? [190, 236, 255] : h > 40 ? [255, 150, 50] : [96, 62, 58]; side = snow ? [120, 196, 240] : h > 40 ? [236, 92, 34] : [64, 40, 44]; } else if (k === 1) { const L = LOOKS[near(i, j)[0]]; top = L.planks && (i + j) % 2 ? L.path.map((x) => x * 0.84) : L.path; } else if (k === 2) top = mix(LOOKS[near(i, j)[0]].top, [255, 255, 255], 0.08);
      else if (steep > 4) top = mix(top, side, 0.45); else if (steep < 3 && n > 0.35) top = mix(top, snow ? [250, 253, 255] : [255, 236, 190], snow ? 0.4 : 0.16);
      const lum = 0.94 + n * 0.11; const face = (dir, nh, lit) => { if (nh >= h) return; const d = (h - nh) * U; g.fillStyle = css(side, lit * lum); g.beginPath(); g.moveTo(X + dir * TX, Y); g.lineTo(X, Y + TY); g.lineTo(X, Y + TY + d); g.lineTo(X + dir * TX, Y + d); g.fill(); const x0 = dir < 0 ? X - TX : X; g.fillStyle = 'rgba(10,20,60,.16)'; for (let q = U * 2; q < d; q += U * 3) g.fillRect(x0, Math.round(Y + TY / 2 + q), TX, 1); if (d > 5 && n > 0.3) { g.fillStyle = !snow ? 'rgba(255,214,140,.22)' : k === 3 ? 'rgba(255,255,255,.75)' : 'rgba(236,248,255,.55)'; g.fillRect(Math.round(x0 + n * 4), Math.round(Y + TY / 2), 1, Math.round(d * (0.3 + n * 0.6))); g.fillRect(x0, Math.round(Y + TY / 2), TX, 1); } };
      face(-1, k === 4 ? (kind[i]?.[j + 1] === 4 ? h : -3) : hl, 0.86); face(1, k === 4 ? (kind[i + 1]?.[j] === 4 ? h : -3) : hr, 0.62);
      g.fillStyle = css(top, lum); g.beginPath(); g.moveTo(X, Y - TY - 0.4); g.lineTo(X + TX + 0.4, Y); g.lineTo(X, Y + TY + 0.4); g.lineTo(X - TX - 0.4, Y); g.fill();
      const [b, d] = near(i, j); if (i + j > 2 * C - 12) { if (snow && Math.abs(i - hut[0]) + Math.abs(j - hut[1]) < 7 && i + j > hut[0] + hut[1] - 6) continue; if (k === 2 && n < 0.13 && d > 2.6) PROPS[pickProp(LOOKS[b], r())](v, X, Y + 1, r()); else if (k === 0 && steep < 6 && n > 0.93 && h > 1) PROPS[(snow ? ['sapin', 'sapinBlanc', 'pic'] : ['cactus', 'ruine', 'obsidienne'])[h < 24 ? 0 : h < 62 ? 1 : 2]](v, X, Y + 1, r() * 0.5); }
    }
    { const [X, Y] = this.pt(this.camps[9].i - 2, this.camps[9].j - 2, this.camps[9].h); PROPS[snow ? 'trone' : 'troneFeu'](v, X, Y); } v.g = old; this.img = c; this.w = c.width; this.hh = c.height;
  }
  node(n, hard) { return hard ? this.world.stages[n - 1].node : n; }
  at(n, hard) { const c = this.camps[this.node(n, hard) - 1], p = this.pt(c.i, c.j, c.h); return [p[0] * this.z + this.off[0], p[1] * this.z + this.off[1]]; }
  pick(px, py, hard) { let b = 0, d = 26; for (let n = 1; n <= (hard ? this.world.stages.length : 10); n++) { const [X, Y] = this.at(n, hard), q = Math.hypot(X - px, (Y - 9 - py) * 0.9); if (q < d) { d = q; b = n; } } return b; }
  pan(dx, dy) { this.free = [this.cam[0] - dx / this.z, this.cam[1] - dy / this.z]; this.cam = [...this.free]; }
  // deux doigts : l'endroit pincé (x0, y0) reste sous les doigts (x, y). Tout resserrer rend la vue d'ensemble
  pinch(q, x0, y0, x, y) {
    if (!this.cam) return; const w = [(x0 - this.off[0]) / this.z, (y0 - this.off[1]) / this.z]; this.anchor = null; this.want = Math.max(this.base ? 1 : 0.62, Math.min(3, this.want * q)); if (this.want <= 1.05) { this.free = null; return; }
    this.z = this.want * (this.base || 1); this.free = [w[0] - (x - this.fx) / this.z, w[1] - (y - this.fy) / this.z]; this.cam = [...this.free]; this.off = [x - w[0] * this.z, y - w[1] * this.z]; // plusieurs mouvements peuvent arriver entre deux images
  }
  // molette : le point sous la souris ne bouge pas
  wheel(d, x, y) { const to = Math.max(0.62, Math.min(2.4, this.want * Math.exp(-d * 0.0013))); if (to === this.want || !this.cam) return; this.want = to; if (to > 1.05) this.anchor = [x, y, (x - this.off[0]) / this.z, (y - this.off[1]) / this.z]; else { this.anchor = null; this.free = null; } }
  // la cabane du vieux pêcheur, à côté du ponton. S'il a quelque chose à dire, elle s'éclaire et il en sort quand on clique
  hut() { const c = this.camps[0]; return [c.i - 4, c.j + 4]; }
  hutAt() { const [i, j] = this.hut(), p = this.pt(i, j, this.camps[0].h); return [p[0] * this.z + this.off[0], p[1] * this.z + this.off[1]]; }
  onHut(px, py) { if (!this.snow) return false; const [X, Y] = this.hutAt(), k = Math.max(0.85, Math.min(1.7, this.z)); return Math.abs(X - px) < 16 * k && py > Y - 28 * k && py < Y + 5; }
  speak(lines, sfx) { this.old = { t: 0, sfx, lines: lines.map((text, i) => ({ text, t: 0, max: 1.8 + text.length * 0.062, n: 0, seen: 0 })), at: 0 }; }
  drawHut(t, dt, o, k) {
    const v = this.v, g = v.g, [X, Y] = this.hutAt(), live = !still.matches, m = this.old; g.save(); g.translate(Math.round(X), Math.round(Y)); g.scale(k, k); PROPS.cabane(v, 0, 0); if (o.fisher || m) { const f = live ? 0.75 + 0.25 * Math.sin(t / 340) : 1; v.R(-11, -10, 5, 4, '#ffd76a'); v.R(-9, -10, 1, 4, '#6b4a31'); v.halo(-8, -8, 16, '255,215,106', 0.55 * f); } g.restore();
    if (o.fisher && !m) { if (o.overHut) { v.halo(X, Y - 10, 34 * k, '255,226,140', 0.5); this.chips.push([X, Y - 30 * k, 'Le vieux pêcheur', '#ffd76a', { size: 18, bold: true }]); } else if (live) { const b = Math.round(Math.sin(t / 260) * 2); v.R(X - 1, Y - 36 * k + b, 3, 6, '#ffe07a'); v.R(X - 1, Y - 36 * k + 8 + b, 3, 2, '#ffe07a'); } }
    if (!m) return; m.t += dt; const L = m.lines[m.at], out = Math.min(1, m.t / 0.5), back = L ? 0 : Math.min(1, (m.t - m.end) / 0.5), q = out * (1 - back), x = X + 17 * k * q, y = Y + 5 * q, sp = foeSprite('pecheur'); v.sprite(sp, x, y - (q < 1 && live ? Math.abs(Math.sin(t / 70)) * 2 : 0), k, { alpha: Math.min(1, q * 3), flip: back > 0 });
    if (L && out >= 1) { L.t += dt; if (L.t >= L.max) { m.at++; if (!m.lines[m.at]) m.end = m.t; } else if (!o.quiet) this.talk = [x, y - (sp.height + 2) * k, L, m.sfx]; } if (!L && back >= 1) this.old = null;
  }
  // un clic pendant qu'il parle passe à la suite
  hush() { const m = this.old, L = m?.lines[m.at]; if (!L) return false; const full = L.text.length / 42; if (L.t < full) L.t = full; else L.t = L.max; return true; }
  // le point de pêche : il change de place à chaque poisson pris
  pond(no = 0) { const a = [[-24, 1.1], [30, 1.1], [-8, 1.13], [14, 1.09], [-40, 1.11]][no % 5], t = Math.PI / 4 - (a[0] * Math.PI) / 180; return [C + Math.cos(t) * a[1] * RAD, C + Math.sin(t) * a[1] * RAD]; }
  pondAt(no) { const [i, j] = this.pond(no), p = [(i - j) * TX + this.ox, (i + j - 2 * C) * TY + this.oy]; return [p[0] * this.z + this.off[0], p[1] * this.z + this.off[1]]; }
  // la caméra va vers la cabane, assez bas pour que la bulle passe sous les onglets
  toHut() { const [i, j] = this.hut(), p = this.pt(i, j, this.camps[0].h); this.anchor = null; this.free = [p[0] + 8, p[1] - (!narrow.matches ? 0.08 : 0.15) * this.v.LH / this.z]; }
  onPond(px, py, no) { if (!this.snow) return false; const [X, Y] = this.pondAt(no); return Math.hypot(X - px, (Y - 5 - py) * 1.3) < 20; }
  catchFish(no) { this.leap = { no, t: 0 }; }
  drawPond(t, dt, o, k) {
    const v = this.v, live = !still.matches; if (o.fish) {
      const [X, Y] = this.pondAt(o.fishNo), hot = o.overFish; v.halo(X, Y, 34 * k, '127,240,255', hot ? 0.8 : 0.45 + (live ? 0.15 * Math.sin(t / 300) : 0));
      for (let r = 0; r < 3; r++) { const q = live ? (t / 1800 + r / 3) % 1 : (r + 1) / 4, n = Math.round(20 + q * 16); v.g.globalAlpha = 1 - q; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; v.R(X + Math.cos(a) * q * 17 * k, Y + Math.sin(a) * q * 8 * k, 2, 1, '#e2f9ff'); } } v.g.globalAlpha = 1;
      const q = live ? (t / 1500) % 1.8 : 0.5; if (q < 1) { const x = X + (q - 0.5) * 20 * k, y = Y - Math.sin(q * 3.14) * 17 * k; this.fishy(x, y, k, q < 0.5 ? -1 : 1); } if (hot) this.chips.push([X, Y + 20, 'Pêcher', '#7ff0ff', { size: 18, bold: true }]);
    }
    const l = this.leap; if (l) { l.t += dt; const [X, Y] = this.pondAt(l.no), q = Math.min(1, l.t / 0.5), up = Math.sin(q * 1.57) * 40 * k; v.halo(X, Y - up, 40 * k, '190,245,255', 0.8 * Math.max(0, 1 - l.t / 1.4)); for (let i = 0; i < 14; i++) { const a = i * 0.45, r = l.t * 30 * k; if (l.t < 0.6) v.R(X + Math.cos(a) * r, Y - Math.abs(Math.sin(a * 3)) * r * 0.9, 2, 2, i % 2 ? '#ffffff' : '#7ff0ff'); } if (l.t < 1.4) { this.fishy(X, Y - up, k * 1.7, 0); this.chips.push([X, Y - up - 14 * k, 'Poisson gelé', '#7ff0ff', { size: 20, bold: true }]); } else this.leap = null; }
  }
  fishy(x, y, k, tilt) { const R = (a, b, w, h, c) => this.v.R(x + a * k, y + (b + a * tilt * 0.35) * k, w * k, h * k, c); R(-4, -2, 7, 4, '#4f9ede'); R(-3, 0, 6, 2, '#e2f5ff'); R(-7, -3, 3, 6, '#2d6cab'); R(3, -1, 2, 3, '#7ff0ff'); R(2, -1, 1, 1, '#12182c'); }
  // band : [haut, bas] de l'écran libre sur téléphone. Tous les camps y tiennent, du ponton au trône, avec la cabane du pêcheur ; si l'écran est trop petit, la vue suit le niveau choisi (en p)
  frame(band, p) {
    if (!band) return null; const { v } = this, [a, b] = band, L = this.camps.map((c) => this.pt(c.i, c.j, c.h)), X = [...L.map((q) => q[0]), this.pt(...this.hut(), this.camps[0].h)[0]], x0 = Math.min(...X), x1 = Math.max(...X), y0 = L[9][1] - 58, y1 = Math.max(...L.map((q) => q[1])), foot = 30; // foot : l'étiquette sous le camp
    const z = Math.max(0.5, Math.min(1, (v.LW - 56) / (x1 - x0), (b - a - foot) / (y1 - y0))), room = b - a - foot - (y1 - y0) * z; const y = room >= 0 ? a + room / 2 - y0 * z : Math.max(b - foot - y1 * z, Math.min(a - y0 * z, (a + b) / 2 - p[1] * z)); return { z, x: v.LW / 2 - ((x0 + x1) / 2) * z, y };
  }
  // o : { n (niveau choisi), hover, hard (World Stages), story, ws (derniers réussis), x, y (place du niveau choisi à l'écran) }
  // box : [haut, bas] d'une bande de l'écran où la montagne tient entière, du sommet au pied, sans toucher à la caméra
  draw(t, dt, o) {
    const v = this.v; if (o.box) { const [a, b] = o.box, { z, off, cam } = this, top = this.oy - TOP * U - 46; this.z = Math.min((b - a) / (TOP * U + 110), (v.LW * 1.25) / (RAD * 2 * 1.42 * TX)); this.cam = [this.ox, 0]; this.off = [Math.round(v.LW / 2 - this.ox * this.z), Math.round(a + 8 - top * this.z)]; this.chips = []; this.scene(t, dt, o, false); Object.assign(this, { z, off, cam }); return; }
    v.fit(v.wideTarget()); const foc = this.camps[this.node(o.n, o.hard) - 1], p = this.pt(foc.i, foc.j, foc.h), goal = this.free || [this.ox + (p[0] - this.ox) * (this.want > 1.05 ? 1 : 0.45), p[1] - 14], ease = still.matches ? 1 : Math.min(1, dt * 6), fx = v.LW * (o.x ?? 0.5), fy = v.LH * (o.y ?? 0.44), B = this.frame(o.band, p), goalZ = this.want * (B?.z || 1); this.base = B?.z; this.fx = fx; this.fy = fy; if (B && !this.free && this.want <= 1.05) { goal[0] = (fx - B.x) / goalZ; goal[1] = (fy - B.y) / goalZ; }
    if (!this.cam) this.cam = [...goal]; this.z += (goalZ - this.z) * Math.min(1, ease * 1.6); if (Math.abs(goalZ - this.z) < 0.004) this.z = goalZ; const z = this.z;
    if (this.anchor) { const [ax, ay, ix, iy] = this.anchor; this.cam = [ix - (ax - fx) / z, iy - (ay - fy) / z]; this.free = [...this.cam]; if (z === goalZ) this.anchor = null; } else { this.cam[0] += (goal[0] - this.cam[0]) * ease; this.cam[1] += (goal[1] - this.cam[1]) * ease; }
    const hw = Math.max(0, (this.w - v.LW / z) / 2 + 60); this.cam[0] = Math.max(this.ox - hw, Math.min(this.ox + hw, this.cam[0])); const lo = Math.min(fy / z - 30 / z, this.hh / 2, B ? (fy - B.y) / goalZ : 1e9), hi = Math.max(this.hh / 2, this.hh - 40); this.cam[1] = Math.max(lo, Math.min(hi, this.cam[1])); this.off = [Math.round(fx - this.cam[0] * z), Math.round(fy - this.cam[1] * z)];
    // la tempête tombe comme un rideau quand on passe aux World Stages, et se relève au retour
    const to = o.hard ? 1 : 0; this.k ??= to; this.k += Math.sign(to - this.k) * Math.min(Math.abs(to - this.k), still.matches ? 1 : dt / 0.75); const e = this.k * this.k * (3 - 2 * this.k), line = -70 + (v.LH + 150) * e, g = v.g; const part = (hard, y0, y1) => { if (y1 <= y0) return; g.save(); g.beginPath(); g.rect(0, y0, v.LW, y1 - y0); g.clip(); this.scene(t, dt, o, hard); g.restore(); };
    this.chips = []; if (this.k >= 1) this.scene(t, dt, o, true); else if (this.k <= 0) this.scene(t, dt, o, false); else { part(true, 0, line); part(false, Math.max(0, line), v.LH); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) v.puff('eclipse', i + r, ((i * v.LW) / 8 + r * 31 + t / 9) % (v.LW + 160) - 80, line - 34 + r * 15 + Math.sin(i * 2 + t / 90) * 6, 150, 0.85); if (o.hard && this.k > 0.08 && this.k < 0.3) { g.fillStyle = 'rgba(214,200,255,.4)'; g.fillRect(0, 0, v.LW, v.LH); } this.bolt(v.LW * 0.24, line, t); this.bolt(v.LW * 0.8, line * 0.8, t + 90); }
    if (!o.quiet) for (const c of this.chips) v.chip(...c); if (this.talk) v.say(...this.talk); this.talk = null;
  }
  bolt(x, y1, t) { const v = this.v; if (Math.floor(t / 70) % 3) return; let y = 0, X = x; while (y < y1) { const n = X + ((y * 7 + Math.floor(t / 70) * 5) % 13) - 6; v.R(Math.min(X, n), y, Math.abs(n - X) + 2, 2, '#e9dcff'); v.R(n, y, 2, 9, '#ffffff'); X = n; y += 9; } }
  scene(t, dt, o, hard) {
    const v = this.v, g = v.g, z = this.z, done = hard ? o.ws : o.story, sel = !!o.hard === hard ? o.n : 0, count = hard ? this.world.stages.length : 10, live = !still.matches;
    v.sky(t, this.world.sky, 1, this.cam[0] * 0.6); g.imageSmoothingEnabled = z < 1; g.drawImage(this.img, this.off[0], this.off[1], Math.round(this.w * z), Math.round(this.hh * z)); g.imageSmoothingEnabled = false;
    if (hard) { g.fillStyle = 'rgba(30,8,72,.6)'; g.fillRect(0, 0, v.LW, v.LH); for (let i = 0; i < 6; i++) v.puff('eclipse', i, ((i * 171 - t / 24) % (v.LW + 260) + v.LW + 260) % (v.LW + 260) - 130, v.LH * (0.06 + i * 0.17), 210, 0.5); }
    const k = Math.max(0.85, Math.min(1.7, z)), order = Array.from({ length: count }, (_, i) => i + 1).sort((a, b) => this.at(a, hard)[1] - this.at(b, hard)[1]);
    for (const n of order) {
      const [X, Y] = this.at(n, hard), st = (hard ? this.world.stages : this.world.stops)[n - 1], on = n <= done, open = n === done + 1 && (!hard || o.story >= STAGE_FROM), hov = !!o.hard === hard && n === o.hover, big = hov || n === sel; if (X < -80 || X > v.LW + 80 || Y < -80 || Y > v.LH + 90) continue;
      if (!on && !open && !st.boss) v.halo(X, Y - 4, 44 * k, '4,6,22', 0.78); if (big || open) v.halo(X, Y - 8, (big ? 40 : 30) * k, open ? '255,120,90' : on ? '255,226,140' : '120,130,190', big ? (on || open ? 0.6 : 0.3) : 0.3 + (live ? 0.2 * Math.sin(t / 260) : 0)); const lift = hov && live ? Math.round(Math.abs(Math.sin(t / 130)) * 3) : 0;
      if (st.boss) { const by = Y + 3 - lift - (live ? Math.round(Math.abs(Math.sin(t / 420)) * 2) : 0), bk = (n === count ? (hard ? 1.8 : 1.35) : 1.2) * k; if (!on && !open) v.halo(X, Y - 18 * k, 52 * k, hard ? '168,120,255' : '120,150,230', 0.5); v.sprite(foeSprite(st.boss, on || open ? (hard ? 'rgba(36,12,80,.35)' : null) : hard ? 'rgba(18,8,44,.9)' : 'rgba(9,11,30,.86)'), X, by, bk);
        if (hard) { const th = 'eclipse', q = live ? t / 700 : 0; for (let i = 0; i < 4; i++) v.puff(th, i, X + Math.sin(q + i * 1.7) * 16 * k, Y - (i * 6 - 8) * k, 74 * k, 0.5); v.puff('givre', 1, X - Math.sin(q) * 10, Y - 2, 84 * k, 0.4); } }
      else if (hard) v.fort(X, Y + 2 - lift, 1.15 * k, n, on, open, t, n);
      else v.camp(X, Y + 2 - lift, 1.5 * k, on ? '#ffcf40' : hard ? '#a55cff' : '#e0442e', on || open, t, n);
      if (!on && !open && !(st.boss && hard)) { v.R(X - 4, Y - 8, 8, 7, '#0d0b1e'); v.R(X - 3, Y - 7, 6, 5, '#8a86ad'); v.R(X - 2, Y - 11, 1, 4, '#8a86ad'); v.R(X + 1, Y - 11, 1, 4, '#8a86ad'); v.R(X - 2, Y - 11, 4, 1, '#8a86ad'); }
      if (open && live && n !== sel) { const b = Math.round(Math.sin(t / 160) * 2); v.R(X - 1, Y - 40 * k + b, 3, 6, '#ffe07a'); v.R(X - 3, Y - 40 * k + 5 + b, 7, 2, '#ffe07a'); v.R(X - 1, Y - 40 * k + 7 + b, 3, 2, '#ffe07a'); }
      const cy = Y + 17; if ((this.k > 0 && this.k < 1) || (n === 1 && this.old)) continue; this.chips.push([X, cy, big ? st.name : `${n}`, on ? '#ffcf40' : open ? '#ff6b52' : '#4f5478', { size: big ? 19 : 16, bold: big, dim: !on && !open && !big }]);
    }
    if (!hard && this.snow) this.drawHut(t, dt, o, k); if (!hard && this.snow && (o.fish || this.leap) && !(this.k > 0 && this.k < 1)) this.drawPond(t, dt, o, k);
    const s = Math.min(9, o.story), me = this.camps[s], q = this.path.find((a) => a[2] >= s - 0.22) || this.path[0], m = hard ? [this.camps[this.node(Math.min(count, done + 1), true) - 1].i + 4, this.camps[this.node(Math.min(count, done + 1), true) - 1].j + 1] : o.story ? q : [me.i + 4, me.j + 1], [mx, my] = this.pt(m[0], m[1]); v.sprite(guideSprite(), mx * z + this.off[0], my * z + this.off[1] + 1 - (live ? Math.round(Math.abs(Math.sin(t / 230)) * 2) : 0), k);
    const d = live ? t / 60 : 0; for (let i = 0; i < 7; i++) v.puff(this.world.sky, i, (((i * 137 + d * (0.5 + i * 0.12)) % (this.w + 200)) - 100) * z + this.off[0], this.off[1] + (90 + i * 56) * z, (90 + i * 11) * z, 0.3); v.fogBank(t, this.world.sky, this.off[1] + (this.hh - 40) * z, 1); if (hard) drawStorm(v, t, 0.42); else v.weather(t, this.world.sky);
  }
}
