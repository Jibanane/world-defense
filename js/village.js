// La vie des villages du World Rush : les habitants devant leur maison, et ton équipe qui se promène.
import { FORM_CAP, HEROES } from './data.js';
import { build } from './sprites.js';

// ---------- les habitants ----------
const FOLK = {
  rosalie: { name: 'Rosalie', color: '#f08cae', art: { pal: { c: '#d9dce6', s: '#f3cda6', k: '#14131c', r: '#a83a5c', d: '#7d2844', g: '#5d4a7a', w: '#fff3e0', b: '#4a3020' }, forms: [{ h: ['....c', '...cc', '..ccc', '.cccc', '.csss', '.csks', '..sss', '.rrrr', '.rrwr', '.drrw', '.gggg', '.gggg', '.gggg', '..bb.'], add: [] }] },
    lines: ['Bois ta soupe tant qu\'elle est chaude, tu as encore de la route.', 'Mon mari est monté chercher du bois il y a trois jours. Si tu le croises, dis-lui de rentrer.', 'La nuit, on voit de la lumière au château, tout en haut.', 'Quand la brume descend du sommet, je rentre mes poules. La Longue Nuit arrive toujours après.'] },
  bastien: { name: 'Bastien', color: '#f0806a', art: { pal: { c: '#6b3f1f', s: '#e8b98a', k: '#14131c', r: '#b8432f', d: '#7f2a1f', p: '#3b4a72', b: '#3a2416', a: '#cbd5e1', h: '#7a5230' }, forms: [{ h: ['..cccc', '.ccccc', '.cssss', '.csskk', '.ccsss', '.ccccc', '..cccc', '.rrdrr', 'rrrdrr', 'sdddrd', '..rrdr', '..pppp', '..ppp.', '..bbb.'], add: [[11, 5, ['.aa', 'aaa', '.ha', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.']]] }] },
    lines: ['J\'ai laissé ma hache plantée dans un golem. J\'ai dû en racheter une.', 'Vieux Roc bloque le sentier tous les dix niveaux. Garde des Éclats pour lui.', 'À la tente, tes héros s\'entraînent pour moitié prix. Profites-en avant de repartir.', 'Il y a des coins où même moi, je ne coupe plus de bois.'] },
  lison: { name: 'Lison', color: '#f2c14e', art: { pal: { c: '#e0843c', s: '#f6cfa8', k: '#14131c', y: '#f2c14e', o: '#c98f2b', w: '#ffffff', b: '#5b3a22', r: '#ff8a9a' }, forms: [{ h: ['...cc', '..ccc', '.cccc', '.csss', '.csks', '..rss', '..yyy', '.yyyy', '.syyy', '..ooo', '..s..', '..b..'], add: [[-1, 2, ['cc', 'cc', 'c.']], [8, 2, ['cc', 'cc', '.c']]] }] },
    lines: ['Tu vas jusqu\'en haut ? Pour de vrai ?', 'J\'ai compté tes amis, et je crois que c\'est lui le plus fort. Non, attends, l\'autre.', 'Maman dit que je pourrai avoir une lanterne quand je serai grande.', 'Si tes amis gèlent, il faut marcher dessus. C\'est Bastien qui me l\'a dit.'] },
  ubald: { name: 'Ubald', color: '#b5c98a', art: { pal: { c: '#5d6b4a', d: '#434e36', s: '#e2b48c', k: '#14131c', w: '#eef0f5', g: '#7a6a52', b: '#3a2a1c', h: '#a47148' }, forms: [{ h: ['...ccc', '..cccc', 'dddddd', '..ssss', '..sskk', '..wsss', '..wwww', '..gwww', '.gggww', '.sgggw', '..gggg', '..gggg', '..gggg', '..bb..'], add: [[11, 2, ['hh.', '..h', '..h', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.']]] }] },
    lines: ['Je gardais des moutons là-haut, avant que le Col ne gèle.', 'Mes genoux me disent qu\'il va neiger. Ils se trompent une fois sur deux.', 'Sur l\'autel, un sceau brisé fait venir un World Event. Ne fais pas ça si tes héros sont fatigués.', 'J\'ai connu la Reine quand elle était petite. Elle avait déjà froid aux mains.'] },
};
// il ne vit pas au village : il y passe quand ta lanterne change (mage.js)
const GUEST = { barnabe: { name: 'Barnabé', color: '#a99bff', art: { pal: { v: '#5a48a0', d: '#40327a', y: '#ffcf40', c: '#c3c8d8', s: '#ecc39c', k: '#14131c', w: '#eef0f7', b: '#3a2a1c', h: '#8a5f3a', f: '#8fdcff', l: '#ffffff' }, forms: [{ h: ['.....v', '....vv', '....vv', '...vvy', '...vvv', '.ddddd', '..csss', '..csks', '..csss', '...www', '..vwww', '.vvwww', '.vvvww', '.svvvw', '..vvvv', '..dvvv', '..vvvv', '...bb.'], add: [[12, 3, ['.f.', 'flf', '.l.', 'hhh', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.', '.h.']]] }] },
  lines: ['Une bougie, ça retient tout ce qui coule dessus. Même le froid.', 'Les gens d\'ici me trouvent un peu bizarre. Ils viennent quand même me voir quand ils ont mal aux dents.', 'J\'ai essayé de rallumer le soleil, une fois. Il pleuvait trop.', 'Prends soin de ta lanterne. Il n\'y en a pas deux comme elle.'] } };
const who = (k) => FOLK[k] || GUEST[k];
// ce que les habitants savent sur l'évolution des héros de l'équipe : une ligne par forme
const HINTS = {
  azimut: ['Un bouquetin sauvage traîne vers le niveau 10. Si Azimut y va sans les autres, il se laissera peut-être approcher.', 'Passé le niveau 20, un homme fait tourner des boules de métal dans le sable. Il n\'attend qu\'Azimut, et personne d\'autre.'],
  isarn: ['Isarn regarde toujours les Cristaux de Glace Purs avec envie. On en trouve dans les World Stages.', 'Vieux Roc garde la partie 5 de l\'histoire avec un bouclier glacé. Il irait bien à Isarn, mais il ne le lâche pas souvent.'],
  narwenn: ['Narwenn m\'a demandé où trouver des Cristaux de Glace Purs. Va voir dans les World Stages.', 'Le vieux pêcheur habite près de l\'eau, dans la montagne de l\'histoire. Emmène Narwenn le voir.'],
  hivernelle: ['Hivernelle parle souvent d\'Isarn et de Narwenn. Elle voudrait les voir au sommet de leur force, avec des Cristaux de Glace Purs plein les poches.', 'Hivernelle devrait aller parler à sa sœur, au World Stage 5. Mais sans toi : c\'est une histoire de famille.'],
  celestine: ['Célestine cherche un Sceau Mythique. Les World Boss du World Rush en gardent un.', 'Il faut deux Sceaux Mythiques à Célestine, cette fois. Les World Boss du World Rush en ont encore.'],
  minuit: ['Minuit cherche un Sceau Mythique. Les World Boss du World Rush en gardent un.', 'Il faut deux Sceaux Mythiques à Minuit, cette fois. Les World Boss du World Rush en ont encore.'],
};
const hintOf = (h) => {
  if (h.form > 1) return null; if (HINTS[h.key]) return HINTS[h.key][h.form]; const n = HEROES[h.key].names[h.form], cap = FORM_CAP[h.form];
  return h.lvl < cap ? `${n} a encore des choses à apprendre. Au niveau ${cap}, on en reparle.` : `Il ne manque plus grand-chose à ${n} pour évoluer. Regarde sa fiche dans la tente.`;
};
// après le sommet, chacun te remercie de l'avoir sauvé du World Event
const THANKS = {
  givre: { rosalie: 'La Longue Nuit est finie. Tu nous as tous sauvés, merci.', bastien: 'Ma porte a dégelé ce matin. Sans toi, on serait encore sous la glace. Merci.', lison: 'Tu as battu la Reine ! Pour de vrai ! Merci, merci, merci !', ubald: 'Je ne pensais plus revoir le soleil sur le Col. Merci à toi et à tes héros.' },
};
const any = (L) => L[Math.floor(Math.random() * L.length)];
// trois habitants par village, un par maison. Toujours les mêmes au même village
export function folkOf(level, spots) {
  const L = Object.keys(FOLK), n = Math.floor(level / 5); return spots.map(([x, y], i) => ({ k: L[(n + i) % L.length], x, y, dx: i % 2 ? -1 : 1, said: [], hinted: null, bob: i * 1.7 }));
}
// un habitant fait quelques pas autour de chez lui, et s'arrête pour te regarder quand tu es là
export function folkStep(p, dt, me, busy, speed = 1.05) {
  p.home ??= { x: p.x, y: p.y }; p.t = (p.t ?? 1 + Math.random() * 3) - dt; p.moving = false; if (busy) { p.go = null; if (Math.abs(me.x - p.x) > 0.3) p.dx = Math.sign(me.x - p.x); return; }
  if (!p.go) { if (p.t > 0) return; if (Math.random() < 0.25) { p.dx = -p.dx; p.t = 1 + Math.random() * 2; return; } p.go = { x: Math.max(X0, Math.min(X1, p.home.x + (Math.random() - 0.5) * 4.4)), y: p.home.y + Math.random() * 1.1 }; }
  const d = dist(p, p.go), s = speed * dt; if (d <= s) { p.x = p.go.x; p.y = p.go.y; p.go = null; p.t = 1.5 + Math.random() * 4; return; } if (Math.abs(p.go.x - p.x) > 0.05) p.dx = Math.sign(p.go.x - p.x); p.x += ((p.go.x - p.x) / d) * s; p.y += ((p.go.y - p.y) / d) * s; p.moving = true; p.step = (p.step || 0) + dt;
}
export const folkSprite = (p) => build(who(p.k).art, 0);
export const folkWho = (p) => ({ name: who(p.k).name, color: who(p.k).color });
// une phrase, sans répéter la dernière. Souvent un conseil sur un héros de l'équipe qui peut encore évoluer
export function folkLine(p, team, saved) {
  const thanks = !p.thanked && THANKS[saved]?.[p.k]; if (thanks) { p.thanked = true; return (p.last = thanks); }
  const H = team.map(hintOf).filter((t) => t && t !== p.last), free = who(p.k).lines.filter((t) => !p.said.includes(t)); if (!free.length) p.said = [];
  const own = free.length ? free : who(p.k).lines.filter((t) => t !== p.last), tip = H.length && FOLK[p.k] && (p.tips || 0) < 2 && (p.said.length ? Math.random() < 0.65 : Math.random() < 0.35);
  const text = tip ? any(H) : any(own); p.tips = tip ? (p.tips || 0) + 1 : 0; if (!tip) p.said.push(text); return (p.last = text);
}

// ---------- ton équipe se promène ----------
const X0 = 1.5, X1 = 24, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export class Crew {
  // busy : les lieux et les habitants, où personne ne s'arrête
  constructor(team, { y0, y1, busy }) {
    Object.assign(this, { y0, y1, busy, duos: [] });
    this.all = team.map((h, i) => ({ h, x: X0 + ((X1 - X0) * (i + 0.2 + Math.random() * 0.6)) / team.length, y: y0 + ((0.3 + i * 0.618) % 1) * (y1 - y0), dx: Math.random() < 0.5 ? -1 : 1, t: 0.6 + i * 0.5, z: 0, hops: 0, hop: 0, emo: null, cool: 2, duo: null, go: null }));
  }
  // un endroit libre. Sans distance : n'importe où sur la carte, de préférence loin des autres
  far(u) { let best = u, top = -1; for (let i = 0; i < 6; i++) { const p = this.spot(u, X1 - X0), d = Math.min(9, ...this.all.filter((o) => o !== u).map((o) => dist(o.go || o, p))); if (d > top) { top = d; best = p; } } return best; }
  spot(u, near = 7) { for (let i = 0; i < 12; i++) { const p = { x: Math.max(X0, Math.min(X1, u.x + (Math.random() - 0.5) * 2 * near)), y: this.y0 + Math.random() * (this.y1 - this.y0) }; if (this.busy.every((b) => dist(b, p) > 1.5) && this.all.every((o) => o === u || dist(o.go || o, p) > 1.2)) return p; } return { x: u.x, y: u.y }; }
  feel(u, k, t = 1.3) { u.emo = { k, t, max: t }; }
  jump(u, n = 1) { u.hops = Math.max(u.hops, n); }
  // avance vers un point. Rend vrai une fois arrivé
  walk(u, p, v, dt) { const d = dist(u, p), s = v * dt; if (d <= s || d < 0.05) { u.x = p.x; u.y = p.y; return true; } if (Math.abs(p.x - u.x) > 0.04) u.dx = Math.sign(p.x - u.x); u.x += ((p.x - u.x) / d) * s; u.y += ((p.y - u.y) / d) * s; u.step = (u.step || 0) + dt; return false; }
  poke(u) { this.jump(u, 2); this.feel(u, 'coeur'); }
  meet(u) {
    const L = this.all.filter((o) => o !== u && !o.duo && !o.iced && dist(o, u) < 6); if (!L.length) return false; const o = any(L), c = this.spot(u, 3), k = any(['regard', 'ronde', 'sauts', 'course']);
    const duo = { a: u, b: o, k, t: 0, c: { x: Math.max(X0 + 1, Math.min(X1 - 1, (c.x + o.x) / 2)), y: Math.max(this.y0 + 0.3, Math.min(this.y1 - 0.3, c.y)) }, on: false, n: 0 }; u.duo = o.duo = duo; u.go = o.go = null; this.duos.push(duo); return true;
  }
  part(D) { for (const u of [D.a, D.b]) { u.duo = null; u.t = 0.6 + Math.random() * 1.6; } this.duos = this.duos.filter((d) => d !== D); }
  play(D, dt) {
    const { a, b, c } = D, s = a.x <= b.x ? -1 : 1;
    if (!D.on) { D.t += dt; const A = this.walk(a, { x: c.x + 0.75 * (D.s ||= s), y: c.y }, 2.3, dt), B = this.walk(b, { x: c.x - 0.75 * D.s, y: c.y }, 2.3, dt); if (A && B) { D.on = true; D.t = 0; a.dx = -D.s; b.dx = D.s; } else if (D.t > 9) this.part(D); return; }
    D.t += dt; const at = (n, f) => { if (D.n === n && D.t >= f) { D.n++; return true; } return false; };
    if (D.k === 'regard') { if (at(0, 0.5)) this.feel(a, any(['note', 'points', 'surprise'])); if (at(1, 1.7)) this.feel(b, any(['coeur', 'note', 'points'])); if (at(2, 2.8)) { this.jump(b); this.feel(a, 'coeur'); } if (D.t > 4.2) this.part(D); }
    else if (D.k === 'sauts') { const i = Math.floor(D.t / 0.42); if (i > D.n && i < 9) { D.n = i; this.jump(i % 2 ? a : b); } if (D.t > 4) { this.feel(a, 'note'); this.feel(b, 'note'); this.part(D); } }
    else if (D.k === 'ronde') { const q = Math.min(1, D.t / 4.2), w = q * Math.PI * 4 + (D.s > 0 ? 0 : Math.PI); for (const [u, o] of [[a, 0], [b, Math.PI]]) { const x = c.x + Math.cos(w + o) * 0.75, y = c.y + Math.sin(w + o) * 0.42; if (Math.abs(x - u.x) > 0.004) u.dx = Math.sign(x - u.x); u.x = x; u.y = y; u.step = (u.step || 0) + dt; } if (q === 1) { this.feel(a, 'note'); this.jump(a); this.jump(b); this.part(D); } }
    else { // la course : l'un file, l'autre le suit
      if (!D.to) { D.to = this.spot(a, 6); this.feel(b, 'surprise', 0.9); } if (this.walk(a, D.to, 3.4, dt)) { D.to = this.spot(a, 6); D.n++; } if (dist(a, b) > 0.95) this.walk(b, a, 3.5, dt); if (D.t > 5.5 || D.n > 2) { a.dx = Math.sign(b.x - a.x) || 1; b.dx = -a.dx; this.jump(a, 2); this.jump(b, 2); this.feel(b, 'coeur'); this.part(D); } }
  }
  step(dt, me) {
    for (const D of [...this.duos]) this.play(D, dt);
    for (const u of this.all) {
      if (u.emo && (u.emo.t -= dt) <= 0) u.emo = null; if (u.hops > 0) { u.hop += dt / 0.34; if (u.hop >= 1) { u.hop = 0; u.hops--; } } u.z = u.hop > 0 ? Math.sin(u.hop * Math.PI) * 7 : 0; u.moving = u.x !== u.lx || u.y !== u.ly; u.lx = u.x; u.ly = u.y; u.cool -= dt;
      if (u.iced || u.duo) continue;
      if (u.go) { if (this.walk(u, u.go, 1.7, dt)) { u.go = null; u.t = 1 + Math.random() * 2.5; } continue; }
      if (dist(u, me) < 1.3) { u.dx = Math.sign(me.x - u.x) || u.dx; if (u.cool <= 0) { u.cool = 9; this.jump(u, 2); this.feel(u, any(['coeur', 'note', 'surprise'])); } }
      if ((u.t -= dt) > 0) continue; u.t = 1; if (Math.random() < 0.22 && this.meet(u)) continue; if (Math.random() < 0.8) u.go = Math.random() < 0.6 ? this.far(u) : this.spot(u, 4); else { this.jump(u); u.t = 1.5; }
    }
  }
}
// les petites bulles au-dessus des têtes
const EMO = { coeur: ['#ff5d7a', ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..']], note: ['#5b46c2', ['..xx.', '..x.x', '..x..', 'xxx..', 'xx...']], surprise: ['#e0502e', ['..x..', '..x..', '..x..', '.....', '..x..']], question: ['#3f7fc4', ['.xxx.', 'x...x', '...x.', '..x..', '.....', '..x..']], points: ['#4a4268', ['.....', '.....', 'x.x.x', '.....', '.....']] };
export function drawEmo(v, X, Y, e) {
  const [col, rows] = EMO[e.k], up = Math.min(1, (e.max - e.t) * 7), y = Math.round(Y - 6 * up), x = Math.round(X); v.g.globalAlpha = Math.min(1, e.t * 5) * up;
  v.R(x - 6, y - 10, 11, 11, '#14131c'); v.R(x - 5, y - 11, 9, 13, '#14131c'); v.R(x - 5, y - 10, 9, 11, '#fff6dc'); v.R(x - 1, y + 1, 2, 2, '#fff6dc'); rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'x') v.R(x - 3 + i, y - 7 + j, 1, 1, col); })); v.g.globalAlpha = 1;
}
