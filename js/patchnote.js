// La fenêtre du patchnote : un décor aux couleurs de la version, ses nouveautés sur la crête, puis les listes.
import { PATCHES, VERSION, majorIndex, catchUp, minor } from './patches.js';
import { heroSprite, foeSprite, still } from './render.js';
import { ico } from './icons.js';
import { sfx } from './sfx.js';
const RIDGE = [[0, 62], [60, 58], [110, 60], [170, 50], [230, 54], [290, 42], [350, 46], [420, 34], [480, 40], [500, 38]], SPOTS = { 1: [250], 2: [150, 350], 3: [110, 250, 400], 4: [75, 195, 330, 440], 5: [60, 150, 250, 350, 445] };
const LISTS = [['news', 'Nouveautés', 'star'], ['better', 'Améliorations', 'check'], ['fixes', 'Bugs corrigés', 'tool']];
const ridge = (x) => { const i = RIDGE.findIndex((p) => p[0] >= x), a = RIDGE[Math.max(0, i - 1)], b = RIDGE[i]; return a === b ? a[1] : a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
const img = (s, k) => `<img class="px" alt="" src="${s.toDataURL()}" width="${s.width * k}" height="${s.height * k}">`;
function scene(P) { // le décor, en gros pixels
  const c = document.createElement('canvas'); c.width = 500; c.height = 110; const g = c.getContext('2d'), hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = hex(P.theme.sky[0]), b = hex(P.theme.sky[1]);
  for (let i = 0; i < 11; i++) { g.fillStyle = `rgb(${a.map((x, n) => Math.round(x + ((b[n] - x) * i) / 10))})`; g.fillRect(0, i * 10, 500, 10); } for (let i = 0; i < 60; i++) { g.fillStyle = i % 4 ? '#ffffff88' : '#fff6dc'; g.fillRect((i * 137) % 500, (i * 53) % 55, i % 5 ? 1 : 2, 1); }
  for (let x = 0; x < 500; x += 4) { const y = Math.round((44 - Math.abs(Math.sin(x / 47)) * 26 - Math.abs(Math.sin(x / 17)) * 8) / 3) * 3 + 20; g.fillStyle = P.theme.sky[1]; g.globalAlpha = 0.55; g.fillRect(x, y, 4, 110); g.fillStyle = '#ffffff'; g.globalAlpha = 0.25; g.fillRect(x, y, 4, 3); } g.globalAlpha = 1;
  for (let x = 0; x < 500; x += 4) { const y = Math.round(ridge(x) + 34); g.fillStyle = P.theme.shade; g.fillRect(x, y, 4, 110); g.fillStyle = P.theme.land; g.fillRect(x, y, 4, 7 + ((x * 7) % 11)); g.fillStyle = 'rgba(0,0,0,.12)'; if (x % 12 === 0) g.fillRect(x, y + 12, 4, 60); }
  return c.toDataURL();
}
export function createPatchnote({ S, save, calm }) {
  let el = null;
  const button = () => `<button data-a="patch" class="ver ${S().patch !== VERSION ? 'fresh' : ''}" aria-label="Patchnote de la version ${minor(VERSION)}">${ico('scroll', 1.5)}<b>${minor(VERSION)}</b></button>`;
  function open(seq = [Math.max(0, majorIndex())], done) {
    if (el) return; let i = seq[0], star = 0; const auto = [...seq]; const from = document.activeElement; S().patch = VERSION; save(); el = document.createElement('div'); el.id = 'patch'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Patchnote');
    const tell = () => { const s = PATCHES[i].stars[star]; el.style.setProperty('--pc', s.color); el.querySelectorAll('.pn-star').forEach((b, n) => b.classList.toggle('on', n === star)); el.querySelector('.pn-tell').innerHTML = `<h3>${s.name}</h3><p>${s.text}</p>`; };
    const pick = (n) => { if (n === star) return; star = n; sfx.hover(); tell(); };
    const draw = () => {
      star = 0; const P = PATCHES[i], older = PATCHES[i + 1], newer = PATCHES[i - 1], arrow = (to, d) => (to ? `<button class="pn-arrow ${d}" data-pn="${d}" aria-label="Patchnote ${minor(to.version)}"><i></i><b>${minor(to.version)}</b></button>` : '<span class="pn-arrow"></span>'); const more = auto.indexOf(i) >= 0 && auto[auto.indexOf(i) + 1] != null;
      el.innerHTML = `${arrow(older, 'older')}<div class="pn-box"><div class="pn-hero"><img class="px pn-bg" alt="" src="${scene(P)}"><div class="pn-title"><span>Version ${minor(P.version)}</span><h2>${P.name}</h2><time>${P.date}</time></div>${P.stars.map((s, n) => { const x = SPOTS[P.stars.length][n]; return `<button class="pn-star" data-star="${n}" style="left:${x / 5}%;bottom:${100 - ((ridge(x) + 36) / 110) * 100}%;--c:${s.color};--n:${n}" aria-label="${s.name}">${s.hero ? img(heroSprite(s.hero, s.form), 3) : s.foe ? img(foeSprite(s.foe), 2.5) : ico(s.ico, 4)}</button>`; }).join('')}</div><div class="pn-tell" aria-live="polite"></div>
      <div class="pn-lists">${LISTS.filter(([k]) => P[k].length).map(([k, t, ic]) => `<section class="${k}"><h4>${ico(ic, 2)}${t}</h4><ul>${P[k].map((x) => (typeof x === 'string' ? `<li>${x}</li>` : `<li>${x.text} <small>${x.in}</small></li>`)).join('')}</ul></section>`).join('')}</div>${(P.small || []).map((q) => `<section class="pn-small pn-lists"><div><h4>${ico('tool', 2)}${q.version}</h4><ul>${q.items.map((x) => `<li>${x}</li>`).join('')}</ul></div></section>`).join('')}<div class="pn-foot"><button class="go" data-pn="${more ? 'more' : 'close'}">${more ? 'Suivant' : 'C\'est parti !'}</button></div></div>${arrow(newer, 'newer')}`; tell(); el.querySelector('.go').focus({ preventScroll: true });
    };
    const close = () => { sfx.back(); removeEventListener('keydown', key, true); el.classList.add('out'); const e = el; el = null; setTimeout(() => e.remove(), still.matches ? 0 : 200); from?.focus?.({ preventScroll: true }); done?.(); };
    const act = (k) => { if (k === 'close') return close(); if (k === 'older' && PATCHES[i + 1]) i++; else if (k === 'newer' && PATCHES[i - 1]) i--; else if (k === 'more') i = auto[auto.indexOf(i) + 1]; else return; sfx.page(); draw(); };
    const key = (e) => { if (e.key === 'Escape') act('close'); else if (e.key === 'ArrowLeft') act('older'); else if (e.key === 'ArrowRight') act('newer'); else if (e.key === 'Tab') { const f = [...el.querySelectorAll('button')], a = f.indexOf(document.activeElement); f[(a + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } else if (['Enter', ' '].includes(e.key)) { e.stopPropagation(); return; } e.preventDefault(); e.stopPropagation(); };
    el.addEventListener('click', (e) => { if (e.target === el) return close(); const b = e.target.closest('[data-pn]'), s = e.target.closest('[data-star]'); if (b) act(b.dataset.pn); else if (s) { star = -1; pick(+s.dataset.star); } }); el.addEventListener('pointerover', (e) => { const s = e.target.closest('[data-star]'); if (s) pick(+s.dataset.star); }); el.addEventListener('focusin', (e) => { const s = e.target.closest('[data-star]'); if (s) pick(+s.dataset.star); });
    addEventListener('keydown', key, true); document.body.append(el); draw(); sfx.page();
  }
  // s'ouvre tout seul une fois que tout est calme depuis 2 secondes
  let quiet = 0; const timer = setInterval(() => { if (!catchUp(S().patch).length) return clearInterval(timer); quiet = calm() && !el ? quiet + 1 : 0; if (quiet >= 4) { clearInterval(timer); open(catchUp(S().patch)); } }, 500);
  return { button, open, get on() { return !!el; } };
}
