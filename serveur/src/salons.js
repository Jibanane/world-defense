// Ce que le bot écrit dans les salons. Aucun texte ne vient du jeu : il n'envoie que des clés et des nombres, et les phrases sont ici.
// Les messages sont faits de blocs Discord (« components v2 »). Les images et les icônes sont fabriquées par outils/partage.mjs.
import { BACKS, HEROES, TITLES, TOP } from './jeu.js';
const SITE = 'https://jibanane.github.io/world-defense/', LOOK = 1; // LOOK : à augmenter quand les images changent, Discord garde les anciennes sinon
const GOLD = 0xffcf40, GREEN = 0x7ee06a, V2 = 1 << 15;
const media = (f) => ({ url: `${SITE}partage/${f}?${LOOK}` }), file = (h) => `${h.key}-${h.form}`, name = (h) => HEROES[h.key].names[h.form];
const text = (content) => ({ type: 10, content }), line = (divider = true) => ({ type: 14, divider, spacing: 1 }), images = (...l) => ({ type: 12, items: l.map(([f, description]) => ({ media: media(f), description })) }), side = (f, description, ...t) => ({ type: 9, components: t.map(text), accessory: { type: 11, media: media(f), description } });
const box = (color, ...components) => ({ flags: V2, components: [{ type: 17, accent_color: color, components }], allowed_mentions: { parse: [] } }), button = (b) => ({ type: 1, components: [{ type: 2, ...b }] });
// les icônes du jeu, envoyées une fois à Discord. Tant qu'une icône manque, le texte s'affiche sans elle
const ic = (icons, n) => (icons?.[n] ? `<:wd_${n}:${icons[n]}> ` : ''), mark = (icons, n) => (icons?.[n] ? { emoji: { id: icons[n], name: `wd_${n}` } } : {}), play = (icons) => button({ style: 5, label: 'Jouer', url: SITE, ...mark(icons, 'rush') });
export const iconFile = (n) => `${SITE}partage/ico-${n}.png`;
export const KINDS = { record: 'SALON_RECORDS', profil: 'SALON_PROFILS', heros: 'SALON_HEROS' };
// comment reconnaître un salon ou le rôle quand son identifiant n'est pas dans wrangler.jsonc : le nom sans accent, emoji ni tiret
export const NAMES = {
  ROLE_MEMBRE: { re: /adventurer|aventurier/, label: 'Rôle Adventurer' },
  SALON_VERIFY: { re: /verif/, label: 'Salon verify' }, SALON_REGLES: { re: /regle|rules/, label: 'Salon des règles' },
  SALON_RECORDS: { re: /worldrush|record/, label: 'Salon records' }, SALON_PROFILS: { re: /profil/, label: 'Salon profils' }, SALON_HEROS: { re: /hero|character|personnage/, label: 'Salon héros' },
};

// { key, body } : key dit ce qui est partagé, pour ne pas le publier deux fois. null : rien à partager
export function shared(kind, id, p, form, icons) {
  const who = `<@${id}>`, H = p && HEROES[p.hero.key];
  if (kind === 'record') {
    if (!(p?.best > 0)) return null; const t = `## ${ic(icons, 'crown')}Niveau ${p.best}\n${who} a un nouveau record au World Rush.`;
    return { key: `record:${p.best}`, body: box(GOLD, images([`record-${p.best <= TOP ? p.best : 'plus'}.webp`, `La montagne, niveau ${p.best}`]), H ? side(`${file(p.hero)}.png`, name(p.hero), t, `Avec ${name(p.hero)}, niveau ${p.hero.lvl}`) : text(t), play(icons)) };
  }
  if (kind === 'heros') {
    const h = form, K = h && HEROES[h.key]; if (!K) return null;
    return { key: `heros:${h.key}:${h.form}`, body: box(K.color, images([`carte-${file(h)}.webp`, name(h)]), text(`## ${ic(icons, K.type)}${name(h)}\n${who} a ce héros dans son équipe.`), line(), text(`${ic(icons, 'star')}**${K.rar}**\u2003${ic(icons, 'upgrade')}**Niveau ${h.lvl}**`), play(icons)) };
  }
  if (kind === 'profil' && p) {
    const team = p.team.filter((h) => HEROES[h.key]), t = [`## ${TITLES[p.title] || TITLES.debut}\nLe profil de ${who}`, `${ic(icons, 'rush')}World Rush : **niveau ${p.best}**\n${ic(icons, 'summon')}Personnages : **${p.heroes}**`];
    return { key: `profil:${JSON.stringify(p)}`, body: box(H?.color ?? GOLD, images([`fond-${BACKS.includes(p.back) ? p.back : BACKS[0]}.webp`, 'Le fond du profil']), H ? side(`${file(p.hero)}.png`, name(p.hero), ...t) : text(t.join('\n')), ...(team.length ? [line(), text(`### ${ic(icons, 'team')}Équipe préférée\n${team.map((h) => `${ic(icons, HEROES[h.key].type)}${name(h)}, niveau ${h.lvl}`).join('\n')}`), images(...team.map((h) => [`${file(h)}.png`, name(h)]))] : []), play(icons)) };
  }
  return null;
}
// les messages à bouton. v : à augmenter quand le message change, le bot corrige alors celui qui est déjà dans le salon
export const SIGNS = {
  verify: { v: 3, room: 'SALON_VERIFY', body: (base, icons) => box(GOLD, images(['verify.webp', 'World Defense : relie ton compte']), text(`# ${ic(icons, 'lock')}Relie ton compte\nTon profil et tes amis t'attendent dans le jeu.`), images(['verify-etapes.webp', '1. Appuie sur le bouton. 2. Entre le code dans le jeu. 3. Reçois le rôle « Vérifié ».']), text('Dans le jeu, entre ton code dans **Profil**, puis **Amis**. Le rôle « Vérifié » arrive dès que le jeu est relié.\n-# Ne donne ton code à personne.'), button({ style: 5, label: 'Me vérifier', url: `${base}/verify`, ...mark(icons, 'star') })) },
  regles: { v: 2, room: 'SALON_REGLES', needs: 'ROLE_MEMBRE', body: (base, icons) => box(GREEN, images(['regles.webp', 'Bienvenue, aventurier']), text(`# ${ic(icons, 'scroll')}Les règles du serveur\nLis les règles de ce salon, puis appuie sur le bouton pour ouvrir tous les autres.`), button({ style: 3, label: 'J\'accepte les règles', custom_id: 'regles', ...mark(icons, 'check') })) },
};
