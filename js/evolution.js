// La cinématique d'évolution : le héros se charge de lumière, sa silhouette hésite entre deux formes, puis la nouvelle apparaît.
// Le décor suit sa faction : les trois héros d'Hivernale évoluent dans le monde 1, Azimut dans le désert de son épreuve, les autres dans la prairie.
import { TYPES, RARITY, HEROES } from './data.js';
import { View, Ledge, heroSprite, dress, still } from './render.js';
import { makeMap } from './battle.js';
import { sfx } from './sfx.js';

// Une nouvelle faction : une entrée ici. look : un décor de l'histoire, theme : un ciel et son temps, air : l'instrument de sa musique
const HOME = { isarn: { look: 8, sky: 'givre', air: 'givre' }, narwenn: { look: 6, sky: 'givre', air: 'givre' }, hivernelle: { look: 5, sky: 'givre', air: 'givre' }, azimut: { biome: 3, theme: 'desert', sky: 'desert', air: 'desert' } };
export const homeOf = (key) => HOME[key] || { sky: null, air: 'monde' };
export const BURST = 3.3, END = 8.6; // la nouvelle forme apparaît, puis la scène se ferme seule
const white = new WeakMap();
function shade(sp) { let c = white.get(sp); if (c) return c; c = document.createElement('canvas'); c.width = sp.width; c.height = sp.height; c.ax = sp.ax; const g = c.getContext('2d'); g.drawImage(sp, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fffbe8'; g.fillRect(0, 0, c.width, c.height); white.set(sp, c); return c; }
const dark = new WeakMap();
function shadow(sp) { let c = dark.get(sp); if (c) return c; c = document.createElement('canvas'); c.width = sp.width; c.height = sp.height; c.ax = sp.ax; const g = c.getContext('2d'); g.drawImage(sp, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1a1030'; g.fillRect(0, 0, c.width, c.height); dark.set(sp, c); return c; }
const bits = Array.from({ length: 64 }, (_, i) => [(i * 0.618034) % 1, (i * 0.414214) % 1, 0.5 + ((i * 0.37) % 0.5)]);

let live = null;
// drop : personne n'évolue, un héros très rare descend du ciel. Avant l'éclat, on ne voit que son ombre dans la lumière
export function playEvolution(h, { music, done, drop } = {}) {
  live?.(); const last = END, home = homeOf(h.key), b = HEROES[h.key], C = TYPES[b.type], from = drop ? h.form : Math.max(0, h.form - 1), old = heroSprite(h.key, from), now = dress(heroSprite(h.key, h.form), h.trait);
  const box = document.createElement('div'); box.className = 'evo'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', drop ? `${b.names[h.form]} te rejoint` : `${b.names[from]} évolue`); box.tabIndex = -1; box.style.setProperty('--c', RARITY[b.rar].color);
  box.innerHTML = `<canvas></canvas><canvas class="top"></canvas><p class="was">${drop ? 'Quelqu\'un descend vers toi' : `${b.names[from]} évolue`}</p><div class="now" hidden><b>${b.names[h.form]}</b><span>${RARITY[b.rar].name}</span></div><small>Touche pour passer</small>`; document.body.append(box); box.focus({ preventScroll: true });
  const put = (sp, y, o) => v.sprite(sp, Math.round(v.LW / 2 + (sp.ax - sp.width / 2) * 2 * (o?.sx || 1)), y, 2, o); // centré sur son dessin, pas sur ses pieds
  const [cv, over] = box.querySelectorAll('canvas'), v = new View(cv, over), L = new Ledge(v, makeMap(4242 + h.key.length * 7 + h.form, { straight: true }), { biome: home.biome || 0, theme: home.theme || null, look: home.look ?? null });
  const t0 = performance.now() - (still.matches ? BURST * 1000 : 0), stopTune = music?.cue(home.air, still.matches ? BURST : 0); let raf = 0, swap = -1, burst = false, over1 = false; if (!still.matches) sfx.evoCharge(home.air);
  const end = () => { if (over1) return; over1 = true; live = null; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); stopTune?.(); box.classList.add('bye'); setTimeout(() => box.remove(), 260); done?.(); };
  const key = (e) => { if (e.key === 'Tab') return e.preventDefault(); e.stopPropagation(); if (['Escape', 'Enter', ' '].includes(e.key) && !e.repeat) { e.preventDefault(); end(); } }; addEventListener('keydown', key, true);
  box.addEventListener('click', (e) => { e.stopPropagation(); if (performance.now() - t0 > 300) end(); }); live = end;
  const draw = () => {
    if (over1) return; if (!box.isConnected) return end(); raf = requestAnimationFrame(draw); const t = (performance.now() - t0) / 1000, ms = still.matches ? 0 : t * 1000; if (t > last) return end();
    const up = innerHeight > innerWidth, flat = innerHeight <= 500 && !up, q = t - BURST, g = v.g; v.fit(up ? 270 : 165); if (!v.s) return; const { LW, LH } = v, k = 2, charge = Math.min(1, Math.max(0, t / BURST));
    if (q >= 0 && !burst) { burst = true; sfx.evoBurst(home.air, b.type); if (drop) sfx.fanfare(); box.querySelector('.was').hidden = true; box.querySelector('.now').hidden = false; }
    const shake = still.matches ? 0 : q < 0 ? Math.max(0, charge - 0.45) * 3 : Math.max(0, 0.5 - q) * 9; L.look(13 + (still.matches ? 0 : (1 - Math.min(1, t / 4)) * -1.1), false); L.cam[0] = Math.round(L.cam[0] + Math.sin(t * 61) * shake); L.cam[1] = Math.round(L.cam[1] + LH * (up ? 0.06 : flat ? 0.05 : 0.14) + Math.sin(t * 47) * shake * 0.7);
    v.sky(ms, home.sky, 1, -L.cam[0]); L.draw([], ms); const X = Math.round(LW / 2), Y = Math.round(L.at(13, 7)[1]), mid = Y - Math.round((q < 0 ? old : now).height * k * 0.5);
    g.fillStyle = `rgba(8,6,26,${q < 0 ? 0.15 + charge * 0.5 : Math.max(0.3, 0.65 - q * 0.6)})`; g.fillRect(0, 0, LW, LH); const rgb = [1, 3, 5].map((i) => parseInt(C.color.slice(i, i + 2), 16)).join(',');
    if (q >= 0) { // les rayons tournent derrière lui, par petits crans
      const a0 = Math.floor(ms / 90) * 0.02, R = Math.max(LW, LH); for (let i = 0; i < 14; i++) { const a = a0 + (i * Math.PI) / 7; g.globalAlpha = (0.2 + 0.07 * Math.sin(ms / 300 + i * 2)) * Math.min(1, q * 3); g.fillStyle = i % 2 ? C.color : C.soft; g.beginPath(); g.moveTo(X, mid); g.lineTo(X + Math.cos(a) * R, mid + Math.sin(a) * R); g.lineTo(X + Math.cos(a + 0.2) * R, mid + Math.sin(a + 0.2) * R); g.fill(); } g.globalAlpha = 1;
    }
    v.halo(X, mid, q < 0 ? 24 + charge * 50 : 74, rgb, q < 0 ? 0.25 + charge * 0.55 : 0.6); g.fillStyle = 'rgba(0,0,0,.35)'; const sw = (q < 0 ? old : now).width * 0.8; g.fillRect(Math.round(X - sw), Y - 1, Math.round(sw * 2), 3);
    // l'énergie vient de partout et monte en spirale, puis éclate et retombe
    if (!still.matches) for (const [a, p, s] of bits) { if (q < 0) { const n = (t * (0.35 + charge * 0.5) * s + p) % 1, r = (1 - n) * Math.max(70, LW * 0.45), an = a * 6.283 + n * 2.6; if (t < p * 1.2) continue; g.globalAlpha = Math.min(1, n * 2.5) * (0.4 + charge * 0.6); v.R(X + Math.cos(an) * r, mid + Math.sin(an) * r * 0.62, n > 0.6 ? 2 : 1, n > 0.6 ? 2 : 1, a > 0.5 ? C.color : C.soft); } else { const r = (1 - Math.exp(-q * 3)) * LW * 0.5 * s, an = a * 6.283; const al = 1 - q / (2.4 + p * 2); if (al <= 0) continue; g.globalAlpha = al; v.R(X + Math.cos(an) * r, mid + Math.sin(an) * r * 0.6 + q * q * 7 * p, 2, 2, a > 0.6 ? '#fff6dc' : a > 0.3 ? C.color : C.soft); } } g.globalAlpha = 1;
    if (q < 0 && drop) { // la colonne de lumière s'élargit, l'ombre descend dedans et se pose juste avant l'éclat
      const w = Math.min(1, t / 0.9), wide = Math.round((10 + charge * 26) * w), fall = 1 - Math.min(1, Math.max(0, (t - 0.5) / (BURST - 0.9))), hy = Math.round(Y - fall * fall * (mid + now.height)), C2 = RARITY[b.rar].color;
      for (const [m, a] of [[1.8, 0.1], [1.25, 0.16], [0.7, 0.3]]) { g.globalAlpha = a * w * (0.85 + 0.15 * Math.sin(t * 9 + m * 4)); g.fillStyle = m < 1 ? '#fffbe8' : C2; g.fillRect(X - Math.round(wide * m), 0, Math.round(wide * m) * 2, Y); } g.globalAlpha = 1; v.halo(X, Y, 20 + wide, '255,251,232', 0.4 * w);
      put(shadow(now), hy, {});
    } else if (q < 0) { // la silhouette hésite, de plus en plus vite
      const w = Math.max(0, (t - 1.1) / (BURST - 1.1)), n = t < 1.1 ? -1 : Math.floor(w * w * 11), sp = n % 2 === 1 ? now : old; if (n !== swap) { swap = n; if (n >= 0) sfx.evoSwap(n); } const pop = 1 + 0.08 * Math.sin(t * 16) * charge;
      put(old, Y, { alpha: n < 0 ? 1 : 0 }); if (n >= 0) put(shade(sp), Y, { sx: 2 - pop, sy: pop }); else if (t > 0.5) put(shade(old), Y, { alpha: (t - 0.5) / 0.6 });
    } else {
      const u = still.matches ? 9 : q, pop = 1 + 0.32 * Math.exp(-5 * u) * Math.cos(17 * u), hop = still.matches ? 0 : Math.round(Math.abs(Math.sin(Math.max(0, q - 0.7) * 3.4)) * 2); put(now, Y - hop, { sx: 2 - pop, sy: pop }); if (q < 0.35) put(shade(now), Y - hop, { sx: 2 - pop, sy: pop, alpha: 1 - q / 0.35 });
      if (!still.matches) for (const d of [0, 0.16]) { const r = (q - d) * LW * 0.7, al = 1 - (q - d) / 0.8; if (q < d || al <= 0) continue; g.globalAlpha = al; for (let i = 0; i < 72; i++) v.R(X + Math.cos(i * 0.0873) * r, Y + Math.sin(i * 0.0873) * r * 0.4, 3, 2, i % 3 ? C.soft : '#ffffff'); g.globalAlpha = 1; }
    }
    if (home.sky) v.weather(ms, home.sky); if (q >= 0 && q < 0.55 && !still.matches) { g.fillStyle = `rgba(255,251,232,${(1 - q / 0.55) ** 1.4})`; g.fillRect(0, 0, LW, LH); }
    const bar = Math.round(LH * 0.1 * Math.min(1, still.matches ? 1 : t / 0.35)); g.fillStyle = '#0a0818'; g.fillRect(0, 0, LW, bar); g.fillRect(0, LH - bar, LW, bar + 1);
  }; draw(); return end;
}
