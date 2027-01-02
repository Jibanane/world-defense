// Ce que le bot écrit dans les salons. Aucun texte ne vient du jeu : il n'envoie que des clés et des nombres, et les phrases sont ici.
import { HEROES, TITLES } from './jeu.js';
const SITE = 'https://jibanane.github.io/world-defense/', GOLD = 0xffcf40, pic = (h) => ({ url: `${SITE}partage/${h.key}-${h.form}.png` }), name = (h) => HEROES[h.key].names[h.form];
const play = { type: 1, components: [{ type: 2, style: 5, label: 'Jouer', url: SITE }] }, post = (embed) => ({ embeds: [embed], components: [play], allowed_mentions: { parse: [] } });
export const KINDS = { record: 'SALON_RECORDS', profil: 'SALON_PROFILS', heros: 'SALON_HEROS' };

// comment reconnaître un salon ou le rôle quand son identifiant n'est pas dans wrangler.jsonc : le nom sans accent, emoji ni tiret
export const NAMES = {
  ROLE_MEMBRE: { re: /adventurer|aventurier/, label: 'Rôle Adventurer' },
  SALON_VERIFY: { re: /verif/, label: 'Salon verify' }, SALON_REGLES: { re: /regle|rules/, label: 'Salon des règles' },
  SALON_RECORDS: { re: /worldrush|record/, label: 'Salon records' }, SALON_PROFILS: { re: /profil/, label: 'Salon profils' }, SALON_HEROS: { re: /hero|character|personnage/, label: 'Salon héros' },
};

// { key, body } : key dit ce qui est partagé, pour ne pas le publier deux fois. null : rien à partager
export function shared(kind, id, p, form) {
  const who = `<@${id}>`;
  if (kind === 'record') return p?.best > 0 ? { key: `record:${p.best}`, body: post({ color: GOLD, title: `Niveau ${p.best} du World Rush`, description: `${who} a un nouveau record.`, ...(HEROES[p.hero.key] && { thumbnail: pic(p.hero) }) }) } : null;
  if (kind === 'heros') { const h = form; return h && HEROES[h.key] ? { key: `heros:${h.key}:${h.form}`, body: post({ color: HEROES[h.key].color, title: name(h), description: `${who} a ce héros dans son équipe.`, fields: [{ name: 'Rareté', value: HEROES[h.key].rar, inline: true }, { name: 'Niveau', value: String(h.lvl), inline: true }], image: pic(h) }) } : null; }
  if (kind === 'profil' && p) {
    const team = p.team.filter((h) => HEROES[h.key]).map((h) => `${name(h)}, niveau ${h.lvl}`), H = HEROES[p.hero.key];
    return { key: `profil:${JSON.stringify(p)}`, body: post({ color: H?.color ?? GOLD, title: TITLES[p.title] || TITLES.debut, description: `Le profil de ${who}`, fields: [{ name: 'World Rush', value: `Niveau ${p.best}`, inline: true }, { name: 'Personnages', value: String(p.heroes), inline: true }, ...(team.length ? [{ name: 'Équipe préférée', value: team.join('\n') }] : [])], ...(H && { thumbnail: pic(p.hero) }) }) };
  }
  return null;
}
// les messages à bouton. v : à augmenter quand le texte change, le bot corrige alors celui qui est déjà dans le salon
export const SIGNS = {
  verify: { v: 2, room: 'SALON_VERIFY', body: (base) => ({ allowed_mentions: { parse: [] }, embeds: [{ color: GOLD, title: 'Relie ton compte à World Defense', description: 'Appuie sur le bouton et accepte sur Discord. Tu reçois un code à entrer dans le jeu : **Profil**, puis **Amis**. Le rôle « Vérifié » arrive dès que le jeu est relié.\n\nTon profil et tes amis t\'attendent ensuite dans le jeu. Ne donne ton code à personne.' }], components: [{ type: 1, components: [{ type: 2, style: 5, label: 'Me vérifier', url: `${base}/verify` }] }] }) },
  regles: { v: 1, room: 'SALON_REGLES', needs: 'ROLE_MEMBRE', body: () => ({ allowed_mentions: { parse: [] }, embeds: [{ color: GOLD, title: 'Les règles du serveur', description: 'Lis les règles de ce salon, puis appuie sur le bouton pour ouvrir tous les autres.' }], components: [{ type: 1, components: [{ type: 2, style: 3, label: 'J\'accepte les règles', custom_id: 'regles' }] }] }) },
};
