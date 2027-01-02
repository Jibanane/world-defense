// Trouve les textes du jeu dans son code, et les remplace par leur traduction (langues/xx.json, rangée par texte français).
// Dans un texte à trous, {0}, {1}… sont les ${…} du code, dans l'ordre. Une traduction peut les déplacer, en enlever, ou écrire son propre ${…}.
import * as acorn from 'acorn'; import * as walk from 'acorn-walk';

// découpe un texte entre ses balises HTML ; les title, aria-label… comptent aussi
function runs(t) {
  const out = [], push = (a, b) => { while (a < b && /\s/.test(t[a])) a++; while (b > a && /\s/.test(t[b - 1])) b--; if (b > a) out.push([a, b]); }; let i = 0;
  for (const m of t.matchAll(/<\/?[a-zA-Z!][^<>]*>/g)) {
    push(i, m.index); for (const k of m[0].matchAll(/\b(?:title|aria-label|placeholder|alt)="([^"]*)"/g)) { const s = m.index + k.index + k[0].length - 1 - k[1].length; push(s, s + k[1].length); }
    i = m.index + m[0].length;
  }
  push(i, t.length); return out;
}
export const norm = (k) => k.replace(/\\u00a0/g, '\u00a0').replace(/\\'/g, "'");

// chaque morceau : { a, b } sa place dans le code, k le texte, holes la place de ses ${…}
function pieces(src) {
  const L = [];
  walk.full(acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }), (x) => {
    if (x.type === 'Literal' && typeof x.value === 'string') { const t = src.slice(x.start + 1, x.end - 1); for (const [a, b] of runs(t)) L.push({ a: x.start + 1 + a, b: x.start + 1 + b, k: norm(t.slice(a, b)), quote: src[x.start], holes: [] }); }
    if (x.type !== 'TemplateLiteral') return;
    let t = ''; const from = [], to = [], holes = [];
    x.quasis.forEach((q, i) => {
      for (let j = q.start; j < q.end; j++) { from.push(j); to.push(j + 1); t += src[j]; }
      if (i < x.expressions.length) { const end = x.quasis[i + 1].start, p = `{${i}}`; holes[i] = [q.end, end]; for (const c of p) { from.push(q.end); to.push(end); t += c; } }
    });
    for (const [a, b] of runs(t)) L.push({ a: from[a], b: to[b - 1], k: norm(t.slice(a, b)), quote: '`', holes });
  });
  return L;
}
const hasWord = (k) => /[A-Za-zÀ-ÿ]{2}|\d à \d/.test(k.replace(/\{\d+\}|&\w+;/g, ''));
// un texte français oublié : une phrase, ou un mot avec un accent ou une majuscule
export const looksFrench = (k) => hasWord(k) && !['au', 'de', 'WebGL refusé'].includes(k) && /[éèêàçùîôûÉÀ«»]|\b(le|la|les|un|une|des|du|de|et|ton|ta|tes|pour|dans|sur|au|niveau|contre|avec|sans|vers|qui|que|héros|est)\b/i.test(k) && !/^(\.|#|\[|--)|px|var\(|void main/.test(k);

export function translate(src, dict, used, missing) {
  const list = pieces(src);
  const render = (lo, hi) => { // réécrit src[lo, hi) en traduisant aussi ce qui est dans les trous
    let out = '', i = lo;
    for (const p of list.filter((p) => p.a >= lo && p.b <= hi).sort((p, q) => p.a - q.a || q.b - p.b)) {
      if (p.a < i) continue; const en = dict[p.k];
      if (en === undefined) { if (looksFrench(p.k)) missing.add(p.k); continue; }
      out += src.slice(i, p.a); i = p.b; used.add(p.k);
      if (p.quote === '`') out += en.replace(/\{(\d+)\}/g, (_, n) => render(...p.holes[n])); else out += en.replaceAll(p.quote, `\\${p.quote}`);
    }
    return out + src.slice(i, hi);
  };
  return render(0, src.length);
}
