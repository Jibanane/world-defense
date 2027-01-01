// Ce que le jeu a le droit d'enregistrer dans un profil. Tout le reste est jeté : ces textes s'affichent chez les amis.
const word = (x) => (typeof x === 'string' && /^[a-z]{2,20}$/.test(x) ? x : null), int = (x, max) => (Number.isInteger(x) && x >= 0 && x <= max ? x : 0);
const hero = (x) => (x && word(x.key) ? { key: x.key, form: int(x.form, 2), lvl: int(x.lvl, 999) } : null);
export function cleanProfile(j) {
  const face = hero(j.hero); if (!face) return null;
  return { hero: face, team: (Array.isArray(j.team) ? j.team : []).slice(0, 5).map(hero).filter(Boolean), title: word(j.title), back: word(j.back), best: int(j.best, 9999), heroes: int(j.heroes, 999) };
}
