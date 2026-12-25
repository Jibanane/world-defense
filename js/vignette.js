// La petite scène en haut de la fiche d'un niveau : son décor, et les ennemis qui y passent.
import { rng } from './battle.js';
import { LOOKS, PROPS, pickProp } from './decor.js';
import { glow } from './storm.js';
import { View, foeSprite, still } from './render.js';
const css = (c, k = 1) => `rgb(${c.map((x) => Math.round(Math.max(0, Math.min(255, x * k)))).join(',')})`;
const fixed = new Map(); // le décor ne se peint qu'une fois par niveau
export function vignette(cv, t, { look, foes, boss, hard, open, seed }) {
  const W = Math.max(90, Math.round(cv.clientWidth / 3)), H = Math.max(28, Math.round(cv.clientHeight / 3)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const v = Object.create(View.prototype), g = (v.g = cv.getContext('2d')), T = still.matches ? 0 : t, L = LOOKS[look], key = `${look}.${hard}.${W}.${H}.${seed}`;
  let bg = fixed.get(key); if (!bg) {
    bg = document.createElement('canvas'); bg.width = W; bg.height = H; v.g = bg.getContext('2d'); const r = rng(seed); for (let i = 0; i < 6; i++) r(); const a = hard ? [24, 10, 56] : [16, 30, 72], b = hard ? [96, 58, 150] : look > 17 ? [214, 92, 50] : look > 9 ? [244, 176, 98] : [104, 158, 206]; if (look > 9 && !hard) a.splice(0, 3, 74, 26, 50); const hz = H - 24;
    for (let i = 0; i < 8; i++) v.R(0, (i * hz) / 8, W, hz / 8 + 1, css(a.map((x, n) => x + ((b[n] - x) * i) / 7))); for (let x = 0; x < W; x += 3) { const y = hz - 6 - Math.abs(Math.sin(x / 31 + seed)) * Math.min(19, H * 0.32) - Math.abs(Math.sin(x / 12)) * 6; v.R(x, Math.round(y / 2) * 2, 3, H, css(L.side, hard ? 0.62 : 0.85)); v.R(x, Math.round(y / 2) * 2, 3, 2, css(L.top, hard ? 0.8 : 1)); }
    v.R(0, hz, W, H, css(L.top)); for (let x = 0; x < W; x += 9) v.R(x, hz, 9, 3 + r() * 3, css(L.top, 0.92 + r() * 0.14)); for (let x = r() * 8; x < W; x += 12 + r() * 18) PROPS[pickProp(L, r())](v, x, hz + 4 + r() * 3, r() * 0.7); v.R(0, hz + 8, W, 11, css(L.path)); for (let x = 0; x < W; x += 7) v.R(x + r() * 4, hz + 9 + r() * 8, 3, 1, css(L.path, 0.85)); v.R(0, hz + 19, W, 6, css(L.side)); v.R(0, hz + 19, W, 1, css(L.side, 1.3)); if (hard) v.R(0, 0, W, H, 'rgba(38,10,84,.34)'); if (fixed.size > 30) fixed.clear(); fixed.set(key, bg); v.g = g;
  }
  g.imageSmoothingEnabled = false; g.drawImage(bg, 0, 0); const y = H - 9, dark = open ? null : 'rgba(9,11,30,.84)';
  foes.filter((k) => k !== boss).forEach((k, i, all) => { const sp = foeSprite(k, dark), span = W + 40, x = ((T / 46 + (i * span) / all.length) % span) - 20, b = Math.abs(Math.sin(T / 130 + i * 2)) * 2; v.R(x - 5, y - 1, 10, 2, 'rgba(0,0,0,.3)'); v.sprite(sp, x, y - b - (k === 'chauve' ? 9 : 0), 1); });
  if (boss) { const sp = foeSprite(boss, dark), x = W * 0.56, b = Math.sin(T / 420) * 1.5; v.halo(x, y - 14, 34, hard ? '180,120,255' : '255,170,110', 0.5); v.sprite(sp, x, y + 1 + b, Math.min(1.25, (H - 6) / sp.height)); }
  if (hard) { g.fillStyle = '#e6dcff'; for (let i = 0; i < 26; i++) g.fillRect(Math.round((((i * 53 - T / (5 + (i % 4))) % W) + W) % W), Math.round((i * 29 + T / 14) % H), 3, 1); const q = glow(t); if (q > 0.02) { g.fillStyle = `rgba(230,220,255,${q * 0.4})`; g.fillRect(0, 0, W, H); } } else if (look > 9) { for (let i = 0; i < 16; i++) { g.fillStyle = look > 17 ? '#ffb04a' : '#ffe9b0'; g.fillRect(Math.round((((i * 37 + T / (look > 17 ? 40 : 9)) % W) + W) % W), Math.round((((i * 23 + (look > 17 ? -T / 40 : Math.sin(T / 700 + i) * 3)) % H) + H) % H), look > 17 ? 1 : 3, 1); } } else if (look > 1) { g.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) g.fillRect(Math.round((i * 37 + Math.sin(T / 900 + i) * 6 + W) % W), Math.round((i * 23 + T / (50 + (i % 5) * 9)) % H), 1, 1); }
  if (!open) { g.fillStyle = 'rgba(8,8,26,.5)'; g.fillRect(0, 0, W, H); }
}
