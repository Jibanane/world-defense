// Le temps qu'il fait : un cycle jour et nuit, et par moments la pluie ou la neige. Tout vient de l'heure, donc on retrouve le même ciel en changeant d'écran.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const DAY = 240, SPELL = 60; // secondes d'un jour entier, et d'un moment de temps
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const mid = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
// ce qui peut tomber dans chaque lieu : [chance de pluie, chance de neige]. Dans la neige, il neige toujours ; dans le désert et la lave, jamais
const FALL = { prairie: [0.3, 0], pins: [0.32, 0.06], marais: [0.4, 0], canyon: [0, 0], lave: [0, 0], roche: [0.2, 0.2], neige: [0, 1], cristal: [0, 0.35], mont: [0.24, 0.1], sable: [0, 0] };
let forced = null; // pour la console dev : { h: heure de 0 à 1, w: 'rain' | 'snow' | 'clear' | 'bow' | 'rays' }
export const setClimate = (o) => { forced = o; };
const spell = (n, place) => { const [r, s] = FALL[place] || FALL.mont, q = hash(n); return s === 1 ? 'snow' : q < r ? 'rain' : q > 1 - s ? 'snow' : hash(n + 0.5) < 0.45 ? 'rays' : 'clear'; };
/** Le ciel d'un lieu maintenant. day : 1 en plein jour. dusk : 1 au lever et au coucher. rain, snow, bow (arc-en-ciel) et rays (rayons du soleil) vont de 0 à 1 */
export function climate(place = 'mont', now = Date.now() / 1000) {
  const h = forced?.h ?? (now % DAY) / DAY, day = mid(0.02, 0.12, h) * (1 - mid(0.6, 0.7, h)), dusk = Math.max(0, 1 - Math.abs(h - 0.06) / 0.07, 1 - Math.abs(h - 0.65) / 0.08), o = { h, day, dusk: Math.min(1, dusk * 1.4), rain: 0, snow: 0, bow: 0, rays: 0 };
  if (forced?.w) { if (forced.w !== 'clear') o[forced.w] = forced.w === 'rays' ? day : 1; return o; }
  const n = Math.floor(now / SPELL), s = now - n * SPELL, was = spell(n - 1, place), is = spell(n, place), q = still.matches ? 1 : mid(0, 9, s);
  for (const k of ['rain', 'snow', 'rays']) o[k] = (was === k ? 1 - q : 0) + (is === k ? q : 0);
  if (was === 'rain' && is !== 'rain') o.bow = day * mid(5, 14, s) * (1 - mid(40, 60, s)); // la pluie s'en va, le soleil revient
  o.rays *= day; return o;
}
