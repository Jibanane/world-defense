// Les décors de l'histoire : chaque partie a ses couleurs et ses objets, du ponton jusqu'au trône d'Hivernale.
// v : la toile (View) ; X, Y : le pied de l'objet ; r : un hasard fixe entre 0 et 1.
const shadow = (v, X, Y, w) => v.R(X - w / 2, Y - 1, w, 3, 'rgba(10,14,40,.28)');
const crystal = (v, X, Y, w, h, a = '#8fdcff', b = '#3d8fd1', c = '#f4fdff') => { for (let i = 0; i < h; i++) { const q = Math.max(1, Math.round(w * Math.min(1, (i + 1) / (h * 0.45)))); v.R(X - q / 2, Y - h + i, q, 1, a); v.R(X, Y - h + i, q / 2, 1, b); } v.R(X - w / 2 + 1, Y - h * 0.55, 1, h * 0.4, c); };
const pine = (v, X, Y, s, a, b, snow) => { shadow(v, X, Y, 9 * s); v.R(X - 1, Y - 4 * s, 2, 4 * s, '#5a3d24'); for (let i = 0; i < 3; i++) { const w = (9 - i * 2.4) * s, y = Y - (4 + i * 4.4) * s; v.R(X - w / 2, y - 3 * s, w, 3 * s, i % 2 ? a : b); v.R(X - w / 2 + s, y - 5 * s, w - 2 * s, 2 * s, a); if (snow) v.R(X - w / 2 + s, y - 5 * s, w - 3 * s, 1, snow); } v.R(X - 1, Y - 19 * s, 2, 3 * s, snow || a); };
export const PROPS = {
  sapin: (v, X, Y, r) => pine(v, X, Y, 1 + r * 0.5, '#3f7d5c', '#2f6350', r > 0.5 ? '#eaf6ff' : null),
  sapinBlanc: (v, X, Y, r) => pine(v, X, Y, 1.1 + r * 0.8, '#dcecf8', '#a9c8e2', '#ffffff'),
  caisse: (v, X, Y) => { shadow(v, X, Y, 12); v.R(X - 5, Y - 9, 10, 9, '#a87542'); v.R(X - 5, Y - 9, 10, 2, '#cf9a5c'); v.R(X - 5, Y - 5, 10, 1, '#7a5230'); v.R(X + 3, Y - 9, 2, 9, '#7a5230'); },
  bitte: (v, X, Y) => { shadow(v, X, Y, 7); v.R(X - 2, Y - 9, 4, 9, '#7a5230'); v.R(X - 3, Y - 11, 6, 2, '#eaf6ff'); v.R(X - 3, Y - 6, 6, 2, '#e9c48c'); },
  barque: (v, X, Y) => { shadow(v, X, Y, 24); v.R(X - 12, Y - 6, 24, 3, '#a87542'); v.R(X - 10, Y - 3, 20, 3, '#7a5230'); v.R(X - 10, Y - 5, 20, 1, '#5a3d24'); v.R(X + 2, Y - 15, 1, 10, '#cf9a5c'); v.R(X + 3, Y - 15, 6, 5, '#e0442e'); },
  roseaux: (v, X, Y, r) => { for (let i = 0; i < 4; i++) { const h = 6 + ((r * 97 + i * 3) % 5); v.R(X - 5 + i * 3, Y - h, 1, h, '#8a9a5a'); v.R(X - 5 + i * 3, Y - h - 2, 1, 3, '#7a5230'); } },
  barriere: (v, X, Y) => { v.R(X - 10, Y - 7, 20, 2, '#a87542'); v.R(X - 10, Y - 3, 20, 1, '#7a5230'); for (const q of [-9, 0, 8]) { v.R(X + q, Y - 10, 2, 10, '#8a5f38'); v.R(X + q, Y - 11, 2, 1, '#ffffff'); } },
  foin: (v, X, Y) => { shadow(v, X, Y, 15); v.R(X - 7, Y - 7, 14, 7, '#d9b04e'); v.R(X - 5, Y - 10, 10, 3, '#ecc968'); v.R(X - 4, Y - 11, 8, 2, '#ffffff'); v.R(X - 7, Y - 3, 14, 1, '#a87d2c'); },
  panneau: (v, X, Y) => { shadow(v, X, Y, 6); v.R(X - 1, Y - 13, 2, 13, '#7a5230'); v.R(X - 7, Y - 14, 13, 6, '#cf9a5c'); v.R(X - 5, Y - 12, 7, 1, '#5a3d24'); v.R(X - 5, Y - 10, 5, 1, '#5a3d24'); },
  buisson: (v, X, Y) => { shadow(v, X, Y, 9); v.R(X - 4, Y - 4, 8, 4, '#5f8f86'); v.R(X - 3, Y - 6, 6, 2, '#dff3ff'); },
  cristal: (v, X, Y, r) => { shadow(v, X, Y, 9); crystal(v, X - 3, Y, 4, 7 + r * 4); crystal(v, X + 2, Y, 5, 11 + r * 7); },
  grandCristal: (v, X, Y, r) => { shadow(v, X, Y, 16); crystal(v, X - 6, Y, 6, 13 + r * 6); crystal(v, X + 1, Y, 8, 24 + r * 12); crystal(v, X + 8, Y, 5, 10 + r * 6); },
  poteau: (v, X, Y) => { shadow(v, X, Y, 7); v.R(X - 2, Y - 18, 4, 18, '#7a5230'); v.R(X - 3, Y - 20, 6, 2, '#eaf6ff'); v.R(X - 3, Y - 12, 6, 2, '#e9c48c'); v.R(X + 3, Y - 16, 5, 1, '#5a3d24'); v.R(X + 6, Y - 15, 4, 5, '#ffd76a'); v.R(X + 6, Y - 16, 4, 1, '#3b2a1e'); },
  rocher: (v, X, Y, r) => { const w = 11 + r * 8; shadow(v, X, Y, w); v.R(X - w / 2, Y - 6, w, 6, '#656d88'); v.R(X - w / 2 + 2, Y - 10, w - 5, 4, '#8890aa'); v.R(X - w / 2 + 3, Y - 11, w - 8, 1, '#f1f8ff'); },
  menhir: (v, X, Y, r) => { shadow(v, X, Y, 11); v.R(X - 4, Y - 22, 8, 22, '#7b839e'); v.R(X + 1, Y - 22, 3, 22, '#59617c'); v.R(X - 3, Y - 23, 6, 1, '#f1f8ff'); v.R(X - 2, Y - 15, 3, 1, '#ff9d4a'); v.R(X - 1, Y - 13, 1, 4, '#ff9d4a'); if (r > 0.5) v.R(X - 2, Y - 8, 3, 1, '#ff9d4a'); },
  os: (v, X, Y) => { for (let i = 0; i < 4; i++) { v.R(X - 7 + i * 4, Y - 8 + i, 1, 8 - i, '#efe6cf'); v.R(X - 6 + i * 4, Y - 9 + i, 2, 1, '#efe6cf'); } v.R(X - 7, Y - 1, 16, 1, '#cbbf9f'); },
  souche: (v, X, Y) => { shadow(v, X, Y, 9); v.R(X - 4, Y - 5, 8, 5, '#7a5230'); v.R(X - 4, Y - 6, 8, 2, '#e9c48c'); v.R(X - 1, Y - 6, 2, 1, '#a87542'); },
  hibou: (v, X, Y) => { pine(v, X, Y, 1.6, '#dcecf8', '#a9c8e2', '#ffffff'); v.R(X + 1, Y - 17, 6, 7, '#6b5a4a'); v.R(X + 2, Y - 16, 2, 2, '#ffd76a'); v.R(X + 5, Y - 16, 2, 2, '#ffd76a'); v.R(X + 4, Y - 14, 1, 1, '#ff9d4a'); },
  trou: (v, X, Y) => { v.R(X - 7, Y - 5, 14, 5, '#f4fdff'); v.R(X - 5, Y - 4, 10, 3, '#123a66'); v.R(X + 6, Y - 13, 1, 10, '#a87542'); v.R(X, Y - 13, 6, 1, '#a87542'); v.R(X, Y - 12, 1, 9, '#dfe8f5'); },
  cabane: (v, X, Y) => { shadow(v, X, Y, 30); v.R(X - 13, Y - 14, 26, 14, '#8a6242'); v.R(X + 6, Y - 14, 7, 14, '#6b4a31'); for (let i = 0; i < 5; i++) v.R(X - 13, Y - 13 + i * 3, 19, 1, '#6b4a31'); for (let i = 0; i < 6; i++) v.R(X - 15 + i * 2, Y - 16 - i * 2, 30 - i * 4, 2, i % 2 ? '#dfeefa' : '#ffffff'); v.R(X - 3, Y - 9, 6, 9, '#1c1420'); v.R(X - 11, Y - 10, 5, 4, '#1c2a44'); v.R(X - 9, Y - 10, 1, 4, '#6b4a31'); },
  bonhomme: (v, X, Y) => { shadow(v, X, Y, 11); v.R(X - 5, Y - 7, 10, 7, '#ffffff'); v.R(X - 3, Y - 12, 7, 5, '#eaf6ff'); v.R(X - 4, Y - 14, 9, 1, '#2a2340'); v.R(X - 2, Y - 17, 5, 3, '#2a2340'); v.R(X - 1, Y - 11, 1, 1, '#1c1420'); v.R(X + 2, Y - 11, 1, 1, '#1c1420'); v.R(X, Y - 10, 4, 1, '#ff9d4a'); v.R(X - 4, Y - 8, 9, 1, '#e0442e'); },
  luge: (v, X, Y) => { shadow(v, X, Y, 20); v.R(X - 9, Y - 5, 18, 2, '#a87542'); v.R(X - 9, Y - 1, 17, 1, '#e0442e'); v.R(X + 8, Y - 4, 1, 3, '#e0442e'); v.R(X - 6, Y - 3, 1, 2, '#7a5230'); v.R(X + 4, Y - 3, 1, 2, '#7a5230'); v.R(X - 7, Y - 9, 8, 4, '#cf9a5c'); },
  etendard: (v, X, Y, r) => { shadow(v, X, Y, 6); v.R(X - 1, Y - 27, 2, 27, '#4a4f72'); v.R(X + 1, Y - 26, 9, 8, r > 0.5 ? '#6a5fc0' : '#4668b8'); v.R(X + 1, Y - 18, 6, 3, r > 0.5 ? '#6a5fc0' : '#4668b8'); v.R(X + 1, Y - 15, 2, 2, '#4668b8'); v.R(X + 4, Y - 24, 3, 3, '#f4fdff'); },
  pic: (v, X, Y, r) => { shadow(v, X, Y, 8); crystal(v, X, Y, 6, 16 + r * 14, '#a9c4f5', '#5470c4'); },
  colonne: (v, X, Y) => { shadow(v, X, Y, 12); v.R(X - 4, Y - 30, 8, 30, '#9cc8f2'); v.R(X + 1, Y - 30, 3, 30, '#5a88d0'); v.R(X - 3, Y - 28, 1, 24, '#f4fdff'); v.R(X - 6, Y - 33, 12, 3, '#d9efff'); v.R(X - 6, Y - 3, 12, 3, '#d9efff'); },
  statue: (v, X, Y) => { shadow(v, X, Y, 12); v.R(X - 5, Y - 18, 11, 18, 'rgba(150,205,245,.75)'); v.R(X - 2, Y - 15, 5, 4, '#2b4f88'); v.R(X - 3, Y - 11, 7, 7, '#2b4f88'); v.R(X - 2, Y - 4, 2, 4, '#2b4f88'); v.R(X + 1, Y - 4, 2, 4, '#2b4f88'); v.R(X - 4, Y - 17, 1, 13, '#ffffff'); },
  // les biomes du World Rush
  fleurs: (v, X, Y, r) => { for (let i = 0; i < 4; i++) { const x = X - 6 + i * 4, y = Y - ((i * 7) % 4); v.R(x, y - 5, 1, 5, '#3f8d3a'); v.R(x - 1, y - 7, 3, 2, ['#ff9abf', '#ffd65a', '#ffffff', '#c79bff'][Math.floor(r * 9 + i) % 4]); v.R(x, y - 7, 1, 1, '#fff6c9'); } },
  foinDore: (v, X, Y) => { shadow(v, X, Y, 15); v.R(X - 7, Y - 7, 14, 7, '#e0b64a'); v.R(X - 5, Y - 10, 10, 3, '#f5d876'); v.R(X - 7, Y - 3, 14, 1, '#a87d2c'); },
  panneauBois: (v, X, Y) => { shadow(v, X, Y, 6); v.R(X - 1, Y - 13, 2, 13, '#7a5230'); v.R(X - 7, Y - 14, 13, 6, '#cf9a5c'); v.R(X - 5, Y - 12, 7, 1, '#5a3d24'); v.R(X - 5, Y - 10, 5, 1, '#5a3d24'); },
  geant: (v, X, Y, r) => pine(v, X, Y, 1.9 + r * 0.9, '#3a7a4c', '#255a3a', null),
  fougere: (v, X, Y) => { shadow(v, X, Y, 10); for (const [a, h] of [[-5, 4], [-3, 7], [0, 9], [3, 7], [5, 4]]) { v.R(X + a, Y - h, 2, h, '#3f8d5a'); v.R(X + a, Y - h, 1, 2, '#7fd08a'); } },
  champi: (v, X, Y, r) => { const s = 1 + r * 1.1; shadow(v, X, Y, 14 * s); v.R(X - 2 * s, Y - 11 * s, 4 * s, 11 * s, '#efe0d0'); v.R(X + s * 0.6, Y - 11 * s, 1.4 * s, 11 * s, '#c5aeb0'); v.R(X - 8 * s, Y - 15 * s, 16 * s, 5 * s, '#d84a68'); v.R(X - 6 * s, Y - 18 * s, 12 * s, 3 * s, '#ee6d84'); v.R(X - 4 * s, Y - 17 * s, 3 * s, 2 * s, '#fff3e0'); v.R(X + 2 * s, Y - 14 * s, 3 * s, 2 * s, '#fff3e0'); v.R(X - 8 * s, Y - 11 * s, 16 * s, 1, '#8f2c4a'); },
  champiBleu: (v, X, Y, r) => { v.halo(X, Y - 12, 16, '110,190,255', 0.3); for (const [a, k] of [[-5, 0.7], [4, 0.9], [0, 1.3]]) { const s = k + r * 0.3; v.R(X + a - s, Y - 9 * s, 2 * s, 9 * s, '#cfe0ff'); v.R(X + a - 4 * s, Y - 12 * s, 8 * s, 3 * s, '#4f8fe0'); v.R(X + a - 3 * s, Y - 14 * s, 6 * s, 2 * s, '#8fd0ff'); } },
  cactus: (v, X, Y, r) => { const h = 13 + r * 8; shadow(v, X, Y, 9); v.R(X - 2, Y - h, 5, h, '#5f9a4e'); v.R(X - 1, Y - h, 1, h, '#8fc870'); v.R(X - 6, Y - h * 0.7, 4, 2, '#5f9a4e'); v.R(X - 6, Y - h * 0.95, 2, h * 0.3, '#5f9a4e'); v.R(X + 3, Y - h * 0.5, 4, 2, '#5f9a4e'); v.R(X + 6, Y - h * 0.8, 2, h * 0.35, '#5f9a4e'); v.R(X - 1, Y - h - 2, 3, 2, '#ff9abf'); },
  piton: (v, X, Y, r) => { const n = 3 + Math.floor(r * 4); shadow(v, X, Y, 16); for (let i = 0; i < n; i++) { const w = 14 - i * 1.4 - (i % 2) * 3; v.R(X - w / 2, Y - (i + 1) * 6, w, 6, i % 2 ? '#d98450' : '#b85a38'); v.R(X - w / 2, Y - (i + 1) * 6, w * 0.3, 6, i % 2 ? '#f0a86c' : '#d9784a'); } },
  arche: (v, X, Y) => { shadow(v, X, Y, 34); for (const q of [-15, 9]) { v.R(X + q, Y - 24, 7, 24, '#b85a38'); v.R(X + q, Y - 24, 2, 24, '#e08e58'); } v.R(X - 17, Y - 31, 35, 8, '#d98450'); v.R(X - 14, Y - 33, 28, 2, '#f0a86c'); v.R(X - 17, Y - 24, 35, 1, '#8a3f2a'); },
  braise: (v, X, Y) => { v.halo(X, Y - 3, 18, '255,130,50', 0.5); v.R(X - 6, Y - 4, 12, 4, '#3a2c38'); v.R(X - 4, Y - 6, 8, 2, '#4c3a46'); v.R(X - 4, Y - 4, 3, 2, '#ff8a2e'); v.R(X + 1, Y - 3, 3, 2, '#ffc04a'); v.R(X - 1, Y - 6, 2, 2, '#ff8a2e'); },
  obsidienne: (v, X, Y, r) => { shadow(v, X, Y, 14); crystal(v, X - 5, Y, 5, 10 + r * 6, '#6a5a7c', '#3a2e48', '#b8a4d0'); crystal(v, X + 2, Y, 7, 18 + r * 12, '#5a4a6c', '#2e2438', '#b8a4d0'); },
  volcan: (v, X, Y) => { shadow(v, X, Y, 34); v.halo(X, Y - 26, 30, '255,130,50', 0.5); for (let i = 0; i < 8; i++) v.R(X - 17 + i * 1.6, Y - 3 - i * 3, 34 - i * 3.2, 3, i % 2 ? '#4c3a46' : '#3a2c38'); v.R(X - 5, Y - 27, 10, 3, '#ff8a2e'); v.R(X - 3, Y - 27, 6, 1, '#ffe08a'); v.R(X + 1, Y - 24, 3, 12, '#ff8a2e'); v.R(X + 2, Y - 12, 3, 7, '#ffb04a'); },
  cristalRose: (v, X, Y, r) => { v.halo(X, Y - 14, 22, '236,170,255', 0.35); crystal(v, X - 7, Y, 6, 12 + r * 6, '#e6a8ff', '#a45fe0', '#ffffff'); crystal(v, X + 1, Y, 8, 24 + r * 16, '#f0c0ff', '#b070ea', '#ffffff'); crystal(v, X + 9, Y, 5, 10 + r * 8, '#c9b4ff', '#8470e0', '#ffffff'); },
  etoile: (v, X, Y) => { v.halo(X, Y - 22, 20, '255,240,180', 0.6); v.R(X - 6, Y - 6, 12, 6, '#b8a4f0'); v.R(X - 1, Y - 29, 2, 14, '#fff6c9'); v.R(X - 7, Y - 23, 14, 2, '#fff6c9'); v.R(X - 3, Y - 25, 6, 6, '#ffe07a'); },
  trone: (v, X, Y) => { shadow(v, X, Y, 40); for (const [a, h, w] of [[-17, 26, 7], [17, 28, 7], [-10, 42, 8], [10, 45, 8], [0, 56, 10]]) crystal(v, X + a, Y - 3, w, h, '#b9dcff', '#5f86dd'); v.R(X - 14, Y - 6, 28, 6, '#d9efff'); v.R(X - 14, Y - 2, 28, 2, '#7ea8e8'); },
};
// top : le sol, side : les parois, path : le sentier, props : [objet, poids], n : densité, planks : sentier en planches
export const LOOKS = [
  { top: [139, 178, 150], side: [96, 92, 104], path: [164, 122, 80], planks: true, n: 0.2, props: [['sapin', 3], ['caisse', 2], ['bitte', 2], ['barque', 1], ['roseaux', 3]] },
  { top: [176, 202, 182], side: [104, 98, 108], path: [160, 134, 104], n: 0.24, props: [['barriere', 5], ['foin', 2], ['panneau', 1], ['sapin', 3], ['buisson', 2]] },
  { top: [212, 228, 236], side: [130, 142, 170], path: [172, 160, 150], n: 0.26, props: [['cristal', 3], ['buisson', 3], ['sapin', 2], ['rocher', 2]] },
  { top: [190, 206, 226], side: [92, 104, 142], path: [150, 112, 78], planks: true, n: 0.22, props: [['poteau', 4], ['rocher', 3], ['cristal', 2], ['sapinBlanc', 1]] },
  { top: [152, 160, 184], side: [84, 88, 112], path: [124, 116, 122], n: 0.3, props: [['rocher', 5], ['menhir', 3], ['os', 2]] },
  { top: [232, 241, 250], side: [156, 178, 210], path: [188, 192, 206], n: 0.5, props: [['sapinBlanc', 8], ['hibou', 1], ['souche', 2]] },
  { top: [142, 206, 238], side: [72, 140, 196], path: [236, 244, 252], n: 0.2, cracks: true, props: [['trou', 3], ['grandCristal', 2], ['cristal', 3], ['luge', 1]] },
  { top: [204, 214, 234], side: [120, 134, 178], path: [160, 158, 178], n: 0.2, props: [['cabane', 2], ['bonhomme', 2], ['luge', 1], ['poteau', 2], ['sapinBlanc', 2]] },
  { top: [128, 156, 212], side: [70, 86, 148], path: [210, 220, 242], n: 0.3, cracks: true, props: [['pic', 5], ['etendard', 3], ['rocher', 1]] },
  { top: [104, 146, 220], side: [50, 72, 154], path: [228, 242, 255], n: 0.24, cracks: true, props: [['colonne', 4], ['statue', 3], ['grandCristal', 3], ['pic', 2]] },
];
export const pickProp = (look, r) => { let q = r * look.props.reduce((a, p) => a + p[1], 0); for (const [k, w] of look.props) if ((q -= w) <= 0) return k; return look.props[0][0]; };

// ---------- les petits détails du terrain, peints une seule fois avec lui ----------
// sol de chaque décor : herbe, forêt, champignons, sable, lave, pierre, neige, glace, cristal
const LOOK_KIT = ['herbe', 'herbe', 'neige', 'neige', 'pierre', 'neige', 'glace', 'neige', 'glace', 'glace'], BIOME_KIT = ['herbe', 'foret', 'champi', 'sable', 'lave', 'pierre', 'neige', 'cristal'];
export const kitOf = (look, biome) => (look == null ? BIOME_KIT[biome] : LOOK_KIT[look]);
// px(x, y, w, h, couleur) pose un pixel. c : la couleur du sol à cet endroit, a : quel objet, s : sa taille, q : un autre hasard. low : sur le terrain de jeu, tout reste discret
export function scatter(px, kit, X, Y, c, a, s, q, low) {
  const tone = (k, m = null, p = 0) => `rgb(${c.map((n, i) => Math.max(0, Math.min(255, Math.round((m ? n + (m[i] - n) * p : n) * k)))).join(',')})`, dark = tone(0.74), mid = tone(0.88), pale = tone(1.16);
  const tuft = (h) => { px(X, Y - h, 1, h, mid); px(X + 2, Y - h - 1, 1, h + 1, pale); px(X + 4, Y - h + 1, 1, h - 1, dark); px(X, Y, 5, 1, dark); }, stone = (m) => { const w = 3 + Math.floor(s * (low ? 2 : 5)), h = low ? 2 : 2 + Math.floor(s * 3); px(X, Y - h, w, h, tone(0.82, m, 0.55)); px(X, Y - h, w - 1, 1, tone(1.12, m, 0.55)); px(X, Y, w + 1, 1, 'rgba(0,0,0,.2)'); }, blob = (col, top) => { px(X, Y - 2, 5, 2, col); px(X + 1, Y - 3, 3, 1, top); };
  if (kit === 'herbe' || kit === 'foret') {
    if (a < 0.62) tuft(low ? 2 : 3 + Math.floor(s * 2)); else if (a < 0.78) stone([150, 154, 168]); else if (a < 0.9) { if (kit === 'foret') { px(X + 1, Y - 2, 1, 2, '#efe0d0'); px(X, Y - 4, 4, 2, q < 0.5 ? '#c8483c' : '#d9a05a'); px(X + 1, Y - 4, 1, 1, '#fff3e0'); } else { px(X + 1, Y - 3, 1, 3, dark); px(X, Y - 4, 3, 2, ['#f3a6c4', '#f6d774', '#f4f6ff', '#c3adf5'][Math.floor(q * 4)]); px(X + 1, Y - 4, 1, 1, '#fff6c9'); } } else if (kit === 'foret') { px(X, Y - 2, 9, 2, '#6d4c33'); px(X, Y - 3, 9, 1, '#8d6642'); px(X + 8, Y - 3, 2, 3, '#c79a68'); } else { px(X, Y - 1, 6, 1, mid); px(X + 2, Y - 2, 4, 1, pale); }
  } else if (kit === 'champi') {
    if (a < 0.4) tuft(2 + Math.floor(s * 2)); else if (a < 0.72) { const col = q < 0.4 ? '#c65478' : q < 0.7 ? '#5d92d8' : '#9a70cc'; px(X + 1, Y - 2, 2, 2, '#e6d8d8'); px(X - 1, Y - 4, 6, 2, col); px(X, Y - 5, 4, 1, col); px(X + 1, Y - 4, 1, 1, '#fff3e0'); } else if (a < 0.86) { px(X, Y - 1, 8, 2, tone(0.7, [70, 120, 160], 0.4)); px(X + 2, Y - 1, 3, 1, tone(1.2, [130, 200, 230], 0.5)); } else stone([120, 116, 150]);
  } else if (kit === 'sable') {
    if (a < 0.4) { const w = 6 + Math.floor(s * 8); px(X, Y, w, 1, mid); px(X + 2, Y - 1, w - 5, 1, pale); } else if (a < 0.72) stone([206, 120, 78]); else if (a < 0.9) { px(X, Y - 3, 1, 3, '#c9a24e'); px(X + 2, Y - 4, 1, 4, '#e0bd68'); px(X + 4, Y - 2, 1, 2, '#a97f3a'); } else { px(X, Y - 2, 3, 2, '#efe6cf'); px(X + 1, Y - 1, 1, 1, '#5a3a2e'); px(X + 4, Y - 1, 4, 1, '#efe6cf'); }
  } else if (kit === 'lave') {
    if (a < 0.45) stone([96, 82, 100]); else if (a < 0.8) { px(X, Y - 1, 4, 1, '#ff8a2e'); px(X + 3, Y, 4, 1, '#d9541e'); px(X + 1, Y - 1, 2, 1, '#ffc65a'); if (!low) px(X + 6, Y - 1, 3, 1, '#ff8a2e'); } else { px(X, Y, 7, 1, dark); px(X + 2, Y - 1, 3, 1, dark); px(X + 3, Y - 2, 1, 1, '#ffb04a'); }
  } else if (kit === 'pierre') {
    if (a < 0.55) stone([168, 174, 194]); else if (a < 0.8) { px(X, Y - 2, 3, 1, dark); px(X + 2, Y - 1, 3, 1, dark); px(X + 4, Y, 4, 1, dark); } else tuft(2);
  } else if (kit === 'neige') {
    if (a < 0.5) { const w = 5 + Math.floor(s * 6); px(X, Y - 1, w, 2, tone(1.1, [255, 255, 255], 0.6)); px(X + 1, Y - 2, w - 3, 1, '#ffffff'); px(X, Y + 1, w, 1, tone(0.88, [140, 170, 215], 0.3)); } else if (a < 0.68) { for (let i = 0; i < 3; i++) { px(X + i * 4, Y - i, 2, 1, tone(0.82, [130, 160, 210], 0.35)); } } else if (a < 0.84) stone([150, 164, 192]); else { px(X, Y - 3, 1, 3, '#8b7a62'); px(X + 2, Y - 4, 1, 4, '#a08d70'); px(X + 2, Y - 5, 1, 1, '#ffffff'); }
  } else if (kit === 'glace') {
    if (a < 0.45) { px(X, Y, 5, 1, 'rgba(255,255,255,.55)'); px(X + 4, Y - 1, 4, 1, 'rgba(255,255,255,.4)'); px(X + 7, Y - 2, 2, 1, 'rgba(255,255,255,.3)'); } else if (a < 0.72) { px(X, Y - 3, 2, 3, '#cdeeff'); px(X + 2, Y - 5, 2, 5, '#a5dcff'); px(X + 2, Y - 5, 1, 4, '#ffffff'); px(X + 4, Y - 2, 1, 2, '#74b4e8'); } else if (a < 0.88) blob(tone(1.1, [255, 255, 255], 0.6), '#ffffff'); else px(X, Y - 1, 9, 2, 'rgba(255,255,255,.22)');
  } else if (a < 0.5) { px(X, Y - 4, 2, 4, '#e9b8ff'); px(X + 2, Y - 6 + (low ? 2 : 0), 2, 6 - (low ? 2 : 0), '#c98cf2'); px(X + 2, Y - 5, 1, 2, '#ffffff'); px(X + 4, Y - 2, 1, 2, '#9b63d6'); } else if (a < 0.8) stone([206, 190, 246]); else { px(X + 1, Y - 2, 1, 3, '#fff6c9'); px(X, Y - 1, 3, 1, '#fff6c9'); }
}
