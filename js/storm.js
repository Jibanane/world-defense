// La tempête des World Stages : la pluie, et des éclairs qui tombent de temps en temps. `strike` prévient le son du tonnerre.
import { still } from './render.js';

const LIFE = 460; // durée d'un éclair, en ms
export const storm = { strike: null, bolts: [], next: 0, seen: 0, seed: 1 };
const drops = Array.from({ length: 110 }, (_, i) => [(i * 0.618) % 1, (i * 0.377) % 1, 0.7 + ((i * 7) % 10) / 14]);

// near : de 0 (loin) à 1 (juste à côté)
export function lightning(t, near = 0.3 + Math.random() * 0.7) { storm.bolts.push({ t, near, x: 0.08 + Math.random() * 0.84, seed: 1 + Math.floor(Math.random() * 9999) }); storm.next = t + 6000 + Math.random() * 9000; storm.strike?.(near); }
// lueur de l'éclair en cours, de 0 à 1
export const glow = (t) => (still.matches ? 0 : storm.bolts.reduce((m, b) => Math.max(m, b.near * Math.max(0, 1 - (t - b.t) / LIFE) ** 1.5), 0));

export function drawStorm(v, t, ground = 0.5) {
  const { g, LW, LH } = v; if (t - storm.seen > 1000) { storm.bolts = []; storm.next = t + 2500 + Math.random() * 3000; } storm.seen = t; storm.bolts = storm.bolts.filter((b) => t - b.t < LIFE); if (t > storm.next) lightning(t);
  const T = still.matches ? 0 : t; g.fillStyle = 'rgba(196,204,255,.34)';
  for (const [x, y, k] of drops) { const Y = (((y + (T / 620) * k) % 1) * (LH + 20)) - 10, X = ((((x * (LW + 60) - Y * 0.22) % (LW + 60)) + LW + 60) % (LW + 60)) - 30, h = Math.round(5 + k * 5); g.fillRect(Math.round(X), Math.round(Y), 1, h >> 1); g.fillRect(Math.round(X) - 1, Math.round(Y) + (h >> 1), 1, h >> 1); }
  if (still.matches) return; const q = glow(t); if (q > 0.02) { g.fillStyle = `rgba(206,196,255,${(q * 0.26).toFixed(3)})`; g.fillRect(0, 0, LW, LH); }
  for (const b of storm.bolts) { // l'éclair descend en zigzag, avec une ou deux branches
    let r = b.seed; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647), k = 1 - (t - b.t) / LIFE, w = b.near > 0.65 ? 2 : 1; g.globalAlpha = Math.max(0, k);
    const run = (x, y, end, wd, lean, fork) => { while (y < end) { const n = Math.round(x + (rnd() - 0.5 + lean) * 13), h = 4 + Math.round(rnd() * 7); v.R(Math.min(x, n), y, Math.abs(n - x) + wd, wd, '#d9ccff'); v.R(n, y, wd, h, '#ffffff'); x = n; y += h; if (fork && rnd() < 0.13) run(x, y, Math.min(end, y + 26 + rnd() * 30), 1, rnd() < 0.5 ? -0.5 : 0.5, false); } };
    run(Math.round(b.x * LW), 0, LH * ground * (0.55 + b.near * 0.45), w, 0, true); g.globalAlpha = 1;
  }
}
