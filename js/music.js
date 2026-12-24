// La musique : un seul thème original, joué en direct par le navigateur (aucun fichier).
// Six versions du thème, sur deux grilles d'accords (la claire et la sombre). Un World Event ajoute son instrument par-dessus.
// lvl : volume de la version, tone : brillance, gap : silence avant qu'elle démarre (ms)
export const TRACKS = {
  menu: { name: 'Le camp', text: 'Menus et villages', bpm: 72, lvl: 0.72, tone: 3600, swing: 0.13, gap: 500 },
  fight: { name: 'L\'ascension', text: 'Niveaux de l\'histoire et du World Rush', bpm: 94, lvl: 0.6, tone: 5200, swing: 0.1, gap: 350 },
  storm: { name: 'L\'orage', text: 'Carte des World Stages', bpm: 72, lvl: 0.64, tone: 2000, swing: 0.13, dark: true, gap: 1000 },
  stage: { name: 'La traque', text: 'World Stages', bpm: 108, lvl: 0.68, tone: 3800, swing: 0, dark: true, gap: 350 },
  boss: { name: 'Le World Boss', text: 'World Boss', bpm: 92, lvl: 0.54, tone: 4600, swing: 0, dark: true, gap: 500 },
  rage: { name: 'Le World Boss déchaîné', text: 'World Boss des World Stages', bpm: 122, lvl: 0.56, tone: 5600, swing: 0, dark: true, gap: 500 },
};
// l'instrument de chaque World Event. Pour en ajouter un : une entrée ici et sa fonction dans LAYER
export const VOICES = { givre: 'Cloches de glace', eclipse: 'Chant de l\'ombre' };
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
// une mesure par accord : [basse, notes du piano]. La version sombre reprend le même trajet, en mineur
const CALM = {
  A: [[41, [57, 60, 64, 67]], [40, [55, 59, 62, 67]], [45, [55, 60, 64, 69]], [36, [55, 59, 64, 67]]],
  B: [[38, [53, 57, 60, 64]], [43, [53, 57, 59, 64]], [36, [52, 55, 59, 62]], [45, [52, 55, 60, 64]]],
}, DARK = {
  A: [[33, [52, 57, 60, 64]], [41, [53, 57, 60, 64]], [38, [50, 53, 57, 62]], [40, [52, 56, 59, 62]]],
  B: [[34, [50, 53, 58, 62]], [40, [50, 56, 59, 64]], [33, [48, 52, 57, 60]], [32, [50, 53, 56, 59]]],
};
// la mélodie, une ligne par mesure : [double croche, note calme, note sombre, force]. Beaucoup de silences
const M1 = [[[4, 76, 72, 0.7], [8, 72, 71, 0.5], [10, 74, 69, 0.6]], [[2, 71, 69, 0.6], [8, 67, 65, 0.5]], [[4, 72, 65, 0.6], [7, 74, 69, 0.45], [8, 76, 74, 0.65], [14, 79, 72, 0.4]], [[4, 76, 71, 0.6], [10, 74, 68, 0.45], [12, 67, 64, 0.5]]];
const M2 = [[], [[6, 74, 72, 0.5], [8, 71, 69, 0.55]], [], [[4, 67, 64, 0.5], [8, 71, 68, 0.5], [12, 74, 71, 0.5]]];
const M3 = [[[4, 77, 74, 0.6], [8, 76, 70, 0.5], [12, 72, 65, 0.5]], [[4, 74, 71, 0.55], [10, 71, 68, 0.5]], [[4, 67, 64, 0.5], [8, 71, 69, 0.45], [12, 76, 72, 0.5]], [[2, 72, 74, 0.5], [8, 69, 68, 0.55]]];
const FORM = [['A', M1], ['A', M2], ['B', M3], ['A', M1]], ALT = [['A', M2], ['A', M1], ['B', M3], ['A', M2]];

export function createMusic() {
  let ac = null, out, wet, air, grit, tone, drums, timer = null, next = 0, step = 0, on = true, volume = 1, mood = 'menu', event = null, T = TRACKS.menu, S16 = 60 / T.bpm / 4, dark = false, echo, asked = ['menu', null], forced = null, playing = '', noise, seed = 7, swap = 0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  function setup(ctx) {
    ac = ctx; out = ac.createGain(); out.gain.value = 0; tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.Q.value = 0.4; tone.frequency.value = 3600; const glue = ac.createDynamicsCompressor(); glue.threshold.value = -20; glue.ratio.value = 2.5; glue.attack.value = 0.02; glue.release.value = 0.25; tone.connect(glue).connect(out).connect(ac.destination);
    // une cassette à peine usée : le son ondule de quelques centièmes de ton, pas plus
    wet = ac.createGain(); const tape = ac.createDelay(0.1), lfo = ac.createOscillator(), deep = ac.createGain(); tape.delayTime.value = 0.012; lfo.frequency.value = 0.45; deep.gain.value = 0.0007; lfo.connect(deep).connect(tape.delayTime); lfo.start(); wet.connect(tape).connect(tone);
    echo = ac.createDelay(2); const fb = ac.createGain(), el = ac.createBiquadFilter(), send = ac.createGain(); echo.delayTime.value = S16 * 6; fb.gain.value = 0.32; el.type = 'lowpass'; el.frequency.value = 1300; send.gain.value = 0.22; wet.connect(send).connect(echo).connect(el).connect(fb).connect(echo); el.connect(tone);
    // un long écho clair, pour les instruments des World Events
    air = ac.createGain(); air.gain.value = 0.5; const a1 = ac.createDelay(1), af = ac.createGain(); a1.delayTime.value = 0.31; af.gain.value = 0.45; air.connect(a1).connect(af).connect(a1); a1.connect(ac.createGain()).connect(tone);
    // une saturation, pour la basse du World Boss déchaîné
    grit = ac.createWaveShaper(); const curve = new Float32Array(257); for (let i = 0; i < 257; i++) curve[i] = Math.tanh((i / 128 - 1) * 5); grit.curve = curve; const gl = ac.createBiquadFilter(), gg = ac.createGain(); gl.type = 'lowpass'; gl.frequency.value = 1500; gg.gain.value = 0.17; grit.connect(gl).connect(gg).connect(tone);
    drums = ac.createGain(); drums.gain.value = 0.7; drums.connect(tone); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
  }
  const env = (t, peak, a, d) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); return g; };
  const osc = (type, f, t, len, to, cents = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = cents; o.connect(to); o.start(t); o.stop(t + len); return o; };
  const low = (f, to, q = 0.4) => { const F = ac.createBiquadFilter(); F.type = 'lowpass'; F.frequency.value = f; F.Q.value = q; F.connect(to); return F; };
  // piano électrique étouffé
  function key(n, t, d, v) { const g = env(t, v, 0.02, d), f = low(1700, g); f.frequency.setValueAtTime(1700, t); f.frequency.exponentialRampToValueAtTime(700, t + d * 0.6); g.connect(wet); osc('triangle', hz(n), t, d + 0.1, f, -2); osc('sine', hz(n), t, d + 0.1, f, 3); const b = env(t, v * 0.12, 0.004, 0.5); b.connect(wet); osc('sine', hz(n) * 2, t, 0.6, b); }
  // nappe sombre : des cordes désaccordées qui gonflent
  function pad(n, t, d, v) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + d * 1.15); const f = low(420, g, 0.8); f.frequency.setValueAtTime(320, t); f.frequency.linearRampToValueAtTime(760, t + d * 0.5); f.frequency.linearRampToValueAtTime(300, t + d * 1.1); g.connect(wet); osc('sawtooth', hz(n), t, d * 1.2, f, -9); osc('sawtooth', hz(n), t, d * 1.2, f, 8); }
  // la mélodie : un chant rond et feutré, sans attaque
  function hum(n, t, d, v) { const g = env(t, v, 0.09, d); g.connect(wet); const f = low(900, g); osc('sine', hz(n), t, d + 0.2, f, -3); osc('triangle', hz(n), t, d + 0.2, f, 3); }
  function bass(n, t, d, v) { const g = env(t, v, 0.03, d); g.connect(tone); const f = low(360, g); osc('triangle', hz(n), t, d + 0.1, f); osc('sine', hz(n), t, d + 0.1, f); }
  const hiss = (t, d, v, type, f, q = 0.7) => { const s = ac.createBufferSource(), F = ac.createBiquadFilter(), g = env(t, v, 0.002, d); s.buffer = noise; F.type = type; F.frequency.value = f; F.Q.value = q; s.connect(F).connect(g).connect(drums); s.start(t, rnd() * 0.4); s.stop(t + d + 0.05); };
  const kick = (t, v, f = 92, d = 0.22) => { const g = env(t, v, 0.004, d); g.connect(drums); const o = osc('sine', f, t, d + 0.1, g); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.46, t + d * 0.45); }, brush = (t, v, d = 0.13) => { hiss(t, d, v, 'bandpass', 1500, 0.6); const g = env(t, v * 0.35, 0.002, 0.08); g.connect(drums); osc('triangle', 180, t, 0.12, g); };
  // lame de bois : l'arpège des niveaux
  function mallet(n, t, v) { const g = env(t, v, 0.004, 0.26); g.connect(wet); osc('sine', hz(n), t, 0.34, g); const b = env(t, v * 0.22, 0.002, 0.05); b.connect(wet); osc('sine', hz(n) * 3.9, t, 0.09, b); }
  // cordes graves à l'archet court : elles poussent les versions sombres
  function bow(n, t, d, v, bright = 900) { const g = env(t, v, 0.014, d), f = low(bright, g, 0.7); f.frequency.setValueAtTime(bright, t); f.frequency.exponentialRampToValueAtTime(bright * 0.4, t + d); g.connect(tone); osc('sawtooth', hz(n), t, d + 0.1, f, -7); osc('sawtooth', hz(n), t, d + 0.1, f, 7); }
  // cuivres : le son s'ouvre pendant la note
  function horn(n, t, d, v) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.07); g.gain.setValueAtTime(v, t + d * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + d); const f = low(500, g, 0.6); f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1500, t + Math.min(0.25, d * 0.4)); f.frequency.linearRampToValueAtTime(600, t + d); g.connect(wet); osc('sawtooth', hz(n), t, d + 0.05, f, -5); osc('sawtooth', hz(n), t, d + 0.05, f, 6); osc('triangle', hz(n - 12), t, d + 0.05, f); }
  // chœur : des voix qui chantent « ah », par deux filtres de voyelle
  function choir(n, t, d, v) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.25); g.gain.linearRampToValueAtTime(v * 0.8, t + d * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + d * 1.1); g.connect(wet); const src = ac.createGain(); for (const [F, k] of [[680, 1], [1080, 0.55]]) { const b = ac.createBiquadFilter(), m = ac.createGain(); b.type = 'bandpass'; b.frequency.value = F; b.Q.value = 3.5; m.gain.value = k; src.connect(b).connect(m).connect(g); } for (const c of [-13, 2, 12]) osc('sawtooth', hz(n), t, d * 1.12, src, c); }
  const timpani = (n, t, v) => { const g = env(t, v, 0.005, 0.7); g.connect(drums); const o = osc('sine', hz(n) * 1.25, t, 0.8, g); o.frequency.setValueAtTime(hz(n) * 1.25, t); o.frequency.exponentialRampToValueAtTime(hz(n), t + 0.09); hiss(t, 0.05, v * 0.3, 'lowpass', 420); };
  // ce que chaque World Event ajoute : i = double croche dans la mesure, bar = mesure, notes = accord en cours
  const LAYER = {
    // du verre qu'on frappe, très haut, avec un souffle d'air froid
    givre(s, bar, t, notes) {
      const line = [[0, 2], [3, 1], [6, 3], [10, 0], [12, 2]], odd = [[2, 3], [4, 1], [8, 2], [14, 0]];
      for (const [p, k] of bar % 2 ? odd : line) if (p === s) { const f = hz(notes[k] + 24), v = 0.042; for (const [m, q, d] of [[1, 1, 1.5], [2.76, 0.38, 0.7], [5.4, 0.16, 0.28]]) { const g = env(t, v * q, 0.003, d); g.connect(wet); g.connect(air); osc('sine', f * m, t, d + 0.1, g); } }
      if (s === 0 && bar % 4 === 3) { const a = ac.createBufferSource(), F = ac.createBiquadFilter(), g = ac.createGain(), d = S16 * 16; a.buffer = noise; a.loop = true; F.type = 'bandpass'; F.Q.value = 5; F.frequency.setValueAtTime(900, t); F.frequency.linearRampToValueAtTime(2300, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035, t + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + d); a.connect(F).connect(g).connect(air); a.start(t); a.stop(t + d); }
    },
    // une voix sans corps, qui glisse d'une note à l'autre en tremblant
    eclipse(s, bar, t, notes) {
      if (s || bar % 2) return; const d = S16 * 30, a = notes[2] + 12, b = notes[3] + 12, g = ac.createGain(), o = ac.createOscillator(), o2 = ac.createOscillator(), vib = ac.createOscillator(), deep = ac.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.055, t + d * 0.3); g.gain.linearRampToValueAtTime(0.04, t + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + d); vib.frequency.value = 5.2; deep.gain.setValueAtTime(2, t); deep.gain.linearRampToValueAtTime(16, t + d * 0.5); vib.connect(deep);
      for (const [q, type, c] of [[o, 'sine', 0], [o2, 'triangle', 5]]) { q.type = type; q.detune.value = c; q.frequency.setValueAtTime(hz(b), t); q.frequency.setValueAtTime(hz(b), t + d * 0.3); q.frequency.exponentialRampToValueAtTime(hz(a), t + d * 0.45); q.frequency.setValueAtTime(hz(a), t + d * 0.8); q.frequency.exponentialRampToValueAtTime(hz(a - 1), t + d); deep.connect(q.detune); q.connect(g); q.start(t); q.stop(t + d + 0.05); } vib.start(t); vib.stop(t + d + 0.05); g.connect(wet); g.connect(air);
    },
  };
  // les niveaux : le thème clair, avec une vraie batterie, une basse qui marche et un arpège
  function climb(s, bar, part, at, root, notes) {
    const full = part % 4 !== 1;
    if (s === 0) notes.forEach((n, k) => key(n, at + k * 0.012, S16 * 6, 0.1)); if (s === 6 || s === 11) notes.slice(1).forEach((n) => key(n, at, S16 * 3, s === 6 ? 0.075 : 0.06));
    for (const [p, o, v] of [[0, 0, 0.2], [3, 12, 0.1], [6, 0, 0.15], [8, 7, 0.14], [11, 12, 0.1], [14, 0, 0.13]]) if (p === s) bass(root + o, at, S16 * (p ? 2 : 3), v);
    if (full && s % 2 === 0) mallet(notes[[0, 2, 1, 3, 2, 1, 3, 2][s / 2]] + 12, at, s % 4 ? 0.036 : 0.048);
    if (s === 0 || s === 8 || (s === 10 && bar % 2) || (s === 3 && !(bar % 2))) kick(at, s % 8 ? 0.28 : 0.46); if (s === 4 || s === 12) brush(at + 0.006, 0.28, 0.15); if (bar % 4 === 3 && s > 12) brush(at, 0.1 + (s - 12) * 0.04, 0.09);
    hiss(at, s % 4 === 2 ? 0.07 : 0.025, s % 4 === 2 ? 0.1 : s % 2 ? 0.035 : 0.055, 'highpass', 7000);
  }
  // World Stages : l'archet ne s'arrête jamais, les tambours poussent
  function hunt(s, bar, part, at, root, notes) {
    const r = root < 36 ? root + 12 : root, fifth = notes.some((n) => (n - root) % 12 === 7) ? 7 : 6;
    if (s === 0) { notes.forEach((n) => pad(n, at, S16 * 16, 0.035)); bass(r - 12 < 28 ? r : r - 12, at, S16 * 14, 0.06); }
    const line = [0, null, 0, 12, 0, null, fifth, 0, 0, null, 0, 12, fifth, null, 12, fifth][s]; if (line != null) bow(r + line, at, S16 * 1.6, s % 4 ? 0.105 : 0.15, part > 1 ? 1700 : 1250);
    if (part > 1 && s % 4 === 2) bow(notes[(s >> 2) % 4] + 12, at, S16 * 1.4, 0.055, 2100);
    if ([0, 3, 8, 11].includes(s)) kick(at, s % 8 ? 0.26 : 0.42, 92, 0.3); if (s === 4 || s === 12) { hiss(at, 0.2, 0.2, 'bandpass', 900, 0.6); kick(at, 0.24, 150, 0.16); } if (bar % 2 && s > 12) kick(at, 0.16 + (s - 12) * 0.06, 150 - (s - 12) * 16, 0.2);
    hiss(at, 0.03, s % 4 === 2 ? 0.075 : 0.032, 'highpass', 6000);
  }
  // World Boss : la même marche, avec chœur, cuivres et timbales
  function titan(s, bar, part, at, root, notes) {
    const r = root < 36 ? root + 12 : root;
    if (s === 0) { notes.forEach((n) => choir(n + (part > 1 ? 12 : 0), at, S16 * 16, 0.1)); bass(r, at, S16 * 15, 0.085); if (bar % 4 === 0) { hiss(at, 1.6, 0.11, 'highpass', 3000); kick(at, 0.5, 70, 0.7); } }
    if (s === 0 || s === 6) [r, notes[1], notes[3]].forEach((n) => horn(n, at, S16 * (s ? 8 : 4.5), 0.05));
    if (s % 2 === 0 || s % 8 === 3) bow([r, r + 12, r, notes[0], r, r + 12, notes[1], notes[0]][s >> 1], at, S16 * 1.7, s % 4 ? 0.08 : 0.12, 1700);
    if ([0, 3, 6, 8, 11].includes(s)) timpani(r - (r > 44 ? 12 : 0), at, s % 8 ? 0.2 : 0.34); if (bar % 4 === 3 && s > 11) timpani(r, at, 0.14 + (s - 11) * 0.06); if (s === 4 || s === 12) { hiss(at, 0.32, 0.19, 'bandpass', 760, 0.5); kick(at, 0.36, 128, 0.26); }
    if (s % 4 === 2) hiss(at, 0.05, 0.055, 'highpass', 5200);
  }
  // World Boss des World Stages : deux fois plus de coups, une basse saturée et des cuivres qui montent d'un demi-ton
  function rampage(s, bar, part, at, root, notes) {
    const r = root < 36 ? root + 12 : root, last = bar % 4 === 3, fifth = notes.some((n) => (n - root) % 12 === 7) ? 7 : 6;
    if (s === 0) { notes.forEach((n) => choir(n + (part % 2 ? 12 : 0), at, S16 * 16, 0.085)); if (bar % 2 === 0) hiss(at, 1.1, 0.13, 'highpass', 3200); }
    const riff = [0, 0, null, 0, 1, null, 0, 0, null, 0, fifth, null, 0, 0, 3, 1][s]; if (riff != null) { const g = env(at, s % 4 ? 0.34 : 0.5, 0.006, S16 * 1.5); g.connect(grit); osc('sawtooth', hz(r + riff - (r > 40 ? 12 : 0)), at, S16 * 1.8, g, -6); osc('sawtooth', hz(r + riff - (r > 40 ? 12 : 0)), at, S16 * 1.8, g, 6); }
    bow(notes[[0, 2, 1, 3][s % 4]] + (s % 8 > 5 ? 13 : 12), at, S16 * 1.2, s % 4 ? 0.05 : 0.085, part > 1 ? 2900 : 2200);
    if ([0, 3, 6, 10].includes(s)) [r, r + fifth, notes[3]].forEach((n) => horn(n + (last && s > 5 ? 1 : 0), at, S16 * (s === 10 ? 5 : 2.6), 0.055));
    if ([0, 2, 6, 8, 10, 11].includes(s)) kick(at, s % 8 ? 0.3 : 0.46, 96, 0.2); if (s === 4 || s === 12) { hiss(at, 0.24, 0.3, 'bandpass', 1100, 0.5); kick(at, 0.3, 170, 0.16); } if (last && s > 7) timpani(r - (s % 2 ? 0 : 5), at, 0.12 + (s - 8) * 0.03);
    hiss(at, s % 4 === 2 ? 0.06 : 0.025, s % 4 === 2 ? 0.1 : 0.045, 'highpass', 6000);
  }
  const LEAD = { menu: 0.085, fight: 0.115, storm: 0.11, stage: 0.17, boss: 0 };
  function tick(i, t) {
    const bar = Math.floor(i / 16), s = i % 16, part = Math.floor(bar / 4) % 4, loop = Math.floor(bar / 16), [name, mel] = (loop % 2 ? ALT : FORM)[part], [root, notes] = (dark ? DARK : CALM)[name][bar % 4], at = t + (s % 2 ? S16 * T.swing : 0) + rnd() * 0.008;
    if (rnd() < (mood === 'menu' || mood === 'storm' ? 0.16 : 0.05)) hiss(t + rnd() * S16, 0.008, 0.05 + rnd() * 0.05, 'highpass', 2600); // le craquement du vinyle
    for (const [p, a, z, v] of mel[bar % 4]) if (p === s) { const n = dark ? z - 12 : a - 12; if (mood === 'boss' || mood === 'rage') horn(n, at, S16 * 6, v * 0.12), choir(n + 12, at, S16 * 5, v * 0.12); else hum(n, at + 0.015, S16 * 5, v * LEAD[mood]); if ((mood === 'fight' || mood === 'stage') && part > 1) hum(n + 12, at + 0.015, S16 * 4, v * 0.05); }
    if (event) LAYER[event](s, bar, at, notes);
    if (mood === 'fight') return climb(s, bar, part, at, root, notes); if (mood === 'stage') return hunt(s, bar, part, at, root, notes); if (mood === 'boss') return titan(s, bar, part, at, root, notes); if (mood === 'rage') return rampage(s, bar, part, at, root, notes);
    if (dark) {
      if (s === 0) { notes.forEach((n) => pad(n, at, S16 * 16, 0.05)); bass(root + (root < 36 ? 12 : 0), at, S16 * 15, 0.17); bass(33, at, S16 * 15, 0.06); } if (s === 8 && bar % 2) notes.slice(0, 2).forEach((n, k) => key(n, at + k * 0.03, S16 * 8, 0.07));
      if (s === 0 || s === 3) kick(at, s ? 0.34 : 0.55, 78, 0.42); if (s === 8) { hiss(at, 0.5, 0.17, 'bandpass', 620, 0.6); kick(at, 0.3, 118, 0.3); } if (mood === 'storm' && s === 14 && bar % 4 === 3) kick(at, 0.36, 98, 0.35); if (s % 4 === 2) hiss(at, 0.05, 0.045, 'highpass', 5200); return;
    }
    if (s === 0) notes.forEach((n, k) => key(n, at + k * 0.022, S16 * 13, 0.12)); if (s === 10 && bar % 2) notes.slice(1).forEach((n, k) => key(n, at + k * 0.014, S16 * 6, 0.06));
    if (s === 0) bass(root, at, S16 * 8, 0.17); if (s === 10) bass(root + (bar % 2 ? 7 : 0), at, S16 * 5, 0.12);
    if (bar < 2) return; if (s === 0 || s === 10) kick(at, s ? 0.24 : 0.36); if (s === 4 || s === 12) brush(at + 0.018, 0.13); if (s % 2 === 0) hiss(at, 0.03, s % 4 === 2 ? 0.056 : 0.034, 'highpass', 6200);
  }
  const level = () => (on ? T.lvl * volume : 0);
  function fade() { if (!ac) return; const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(document.hidden ? 0 : level(), t, 0.5); tone.frequency.setTargetAtTime(T.tone, t, 0.2); }
  const pick = (m, ev) => { mood = m; event = LAYER[ev] ? ev : null; T = TRACKS[m]; S16 = 60 / T.bpm / 4; dark = !!T.dark; if (echo) echo.delayTime.value = S16 * 6; };
  // d'un morceau à l'autre : la musique s'éteint vite, puis l'autre commence au début du thème
  function turn(m, ev) { const k = `${m}/${LAYER[ev] ? ev : ''}`; if (jingling) cueing?.(); if (k === playing) return; playing = k; if (!ac) return pick(m, ev); clearTimeout(swap); const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.12); swap = setTimeout(() => { swap = 0; step = 0; pick(m, ev); next = ac.currentTime + 0.1; fade(); }, TRACKS[m].gap); }
  // la musique d'une évolution : une montée, puis le thème en fanfare. Elle a ses propres sorties, pour pouvoir s'arrêter net si on passe la scène
  let cueing = null, jingling = false; const HEROIC = [[48, [60, 64, 67, 72]], [41, [57, 60, 65, 69]], [43, [59, 62, 67, 71]], [48, [60, 64, 67, 72]]], SAND = [[48, [60, 64, 67, 72]], [49, [61, 65, 68, 73]], [46, [58, 61, 65, 70]], [48, [60, 64, 67, 72]]];
  const LINE = { sun: [[0, 67, 2], [2, 72, 2], [4, 76, 2], [6, 79, 5], [11, 77, 2], [13, 76, 2], [15, 72, 2], [17, 74, 5], [22, 71, 1], [23, 74, 1], [24, 79, 2], [26, 84, 8]], sand: [[0, 67, 2], [2, 72, 1], [3, 73, 1], [4, 76, 4], [8, 77, 2], [10, 76, 1], [11, 73, 1], [12, 72, 3], [16, 70, 2], [18, 73, 2], [20, 77, 2], [22, 76, 1], [23, 73, 1], [24, 72, 2], [26, 79, 2], [28, 84, 6]] };
  function fanfare(t0, air, skip) {
    const S = 0.15, sand = air === 'desert', at = (n) => t0 + n * S, R = 22 - skip / S, G = sand ? SAND : HEROIC;
    if (!skip) { [[45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 60, 62]].forEach(([r, ...ns], i) => { const d = i === 2 ? 6 : 8; bass(r, at(i * 8), d * S, 0.16); ns.forEach((n) => { pad(n, at(i * 8), d * S, 0.05); if (i) choir(n + 12, at(i * 8), d * S, 0.05 + i * 0.02); }); }); for (const n of [0, 2, 8, 10, 14, 16, 18, 19, 20, 21]) kick(at(n), 0.22 + n * 0.012, 80, 0.3); for (let n = 0; n < 22; n++) mallet((sand ? [57, 58, 61, 64, 65, 69] : [57, 60, 64, 67, 69, 72])[n % 6] + (n > 11 ? 12 : 0), at(n), 0.025 + n * 0.002); for (let n = 18; n < 22; n += 0.5) timpani(43, at(n), 0.05 + (n - 18) * 0.05); }
    G.forEach(([r, ns], i) => { const b = R + i * 8, last = i === 3, d = last ? 13 : 8; bass(r - (r > 46 ? 12 : 0), at(b), d * S, 0.2); ns.forEach((n) => { choir(n, at(b), d * S, 0.09); key(n, at(b), d * S, 0.07); }); [r, ns[1], ns[2]].forEach((n) => horn(n, at(b), (last ? 9 : 5) * S, 0.05)); timpani(r - 12 < 33 ? r : r - 12, at(b), i ? 0.26 : 0.42); if (!last) for (const n of [3, 4, 6]) kick(at(b + n), 0.24, sand ? 140 : 96, 0.2); if (!i || last) hiss(at(b), 1.6, 0.13, 'highpass', 3200); for (let n = 0; n < (last ? 4 : 8); n++) if (air === 'givre') { const f = hz(ns[[0, 2, 1, 3][n % 4]] + 24), g = env(at(b + n), 0.03, 0.003, 0.9); g.connect(wet); osc('sine', f, at(b + n), 1, g); osc('sine', f * 2.76, at(b + n), 0.4, g); } else mallet(ns[[0, 2, 1, 3][n % 4]] + 12, at(b + n), 0.045); if (sand && !last) for (const n of [1, 2, 5, 7]) hiss(at(b + n), 0.06, 0.12, 'bandpass', 2400); });
    for (const [p, n, d] of LINE[sand ? 'sand' : 'sun']) { horn(n, at(R + p), d * S * 1.1, 0.06); hum(n, at(R + p), d * S * 1.3, 0.06); if (sand) bow(n, at(R + p), d * S, 0.03, 2400); }
  }
  // la fin d'un combat. Victoire : un appel de cuivres qui grimpe jusqu'à l'accord. Défaite : la même phrase, en mineur, qui redescend et s'éteint
  function jingle(t0, win) {
    if (win) {
      const S = 0.135, at = (n) => t0 + n * S; for (const [p, n, d] of [[0, 67, 1], [1, 67, 1], [2, 67, 1], [3, 72, 3], [6, 76, 1], [7, 74, 1], [8, 76, 1], [9, 79, 3], [12, 84, 12]]) { horn(n, at(p), d * S * 1.15, 0.085); hum(n, at(p), d * S * 1.4, 0.075); mallet(n + 12, at(p), 0.05); }
      for (const [p, r, ns, d] of [[3, 48, [60, 64, 67], 5], [8, 41, [57, 60, 65], 4], [12, 36, [60, 64, 67, 72], 12]]) { bass(r, at(p), d * S, 0.22); ns.forEach((n) => { key(n, at(p), d * S, 0.08); choir(n, at(p), d * S, 0.09); }); timpani(r < 40 ? r : r - 5, at(p), p > 10 ? 0.44 : 0.26); }
      for (let n = 9; n < 12; n += 0.5) timpani(43, at(n), 0.05 + (n - 9) * 0.05); hiss(at(12), 1.5, 0.14, 'highpass', 3200); [60, 64, 67, 72, 76, 79, 84, 88].forEach((n, i) => mallet(n + 12, at(13 + i * 0.75), 0.045)); return 3.9;
    }
    const S = 0.26, at = (n) => t0 + n * S; for (const [p, n, d] of [[0, 76, 2], [2, 74, 1], [3, 72, 2], [5, 71, 1], [6, 69, 2], [8, 68, 2], [10, 69, 6]]) { hum(n, at(p), d * S * 1.5, 0.12); key(n - 12, at(p), d * S * 1.6, 0.08); }
    for (const [p, r, ns, d] of [[0, 45, [57, 60, 64], 3], [3, 41, [57, 60, 65], 3], [6, 38, [57, 62, 65], 2], [8, 40, [56, 59, 64], 2], [10, 33, [52, 57, 60], 7]]) { bass(r, at(p), d * S, 0.18); ns.forEach((n) => pad(n, at(p), d * S, 0.05)); } timpani(45, at(0), 0.24); timpani(40, at(8), 0.14); timpani(33, at(10), 0.3); return 5;
  }
  function cue(air, skip = 0) {
    if (!ac || !on || ac.state !== 'running') return null; cueing?.(true); const keep = [wet, tone, drums], mine = keep.map((to) => { const g = ac.createGain(); g.gain.value = 0.55; g.connect(to); return g; }), t = ac.currentTime; clearTimeout(swap); swap = 0; let over = false;
    out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.05); out.gain.setTargetAtTime(level() * 1.15, t + 0.22, 0.05); [wet, tone, drums] = mine; let end = 0; try { if (air === 'win' || air === 'lose') end = jingle(t + 0.12, air === 'win'); else fanfare(t + (skip ? 0.05 : 0.02), air, skip); } finally { [wet, tone, drums] = keep; }
    const stop = (again) => { if (over) return; over = true; cueing = null; const n = ac.currentTime; for (const g of mine) g.gain.setTargetAtTime(0, n, 0.12); setTimeout(() => mine.forEach((g) => g.disconnect()), 900); jingling = false; if (!again) { step = 0; next = n + 0.9; fade(); } }; jingling = end > 0; if (end) setTimeout(stop, end * 1000); return (cueing = stop);
  }
  const pump = () => { if (!on || swap || cueing || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + 0.08; while (next < ac.currentTime + 0.45) { tick(step++, next); next += S16; } };
  return {
    start(ctx) { if (ac || !ctx) return; setup(ctx); fade(); timer = setInterval(pump, 120); document.addEventListener('visibilitychange', () => { if (document.hidden) { out.gain.setTargetAtTime(0, ac.currentTime, 0.1); clearInterval(timer); timer = null; } else { fade(); timer ||= setInterval(pump, 120); } }); },
    cue, set on(v) { on = v; fade(); }, set volume(v) { volume = v; fade(); },
    // le jeu demande une version et, s'il y en a un, l'instrument du World Event
    mood(m, ev = null) { asked = [m, ev]; if (!forced) turn(m, ev); },
    // la bibliothèque du F2 : joue un morceau sans suivre le jeu ; force() rend la main au jeu
    force(m, ev = null) { forced = m ? [m, ev] : null; turn(...(forced || asked)); }, get forced() { return forced; }, get now() { return [mood, event]; },
    get playing() { return !!ac && on; }, get dark() { return dark; },
    // pour les essais : rend quelques mesures d'un coup dans un OfflineAudioContext
    render(ctx, bars, m = 'fight', ev = null) { setup(ctx); pick(m, ev); tone.frequency.value = T.tone; out.gain.value = level(); for (let i = 0; i < bars * 16; i++) tick(i, 0.05 + i * S16); },
  };
}
