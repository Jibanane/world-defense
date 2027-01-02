// Ce que le bot écrit dans les salons. Aucun texte ne vient du jeu : il n'envoie que des clés et des nombres, et les phrases sont ici.
// Le serveur Discord est en anglais : tout ce que le bot écrit aussi. Les noms des héros, et ceux des boutons du jeu, restent en français.
// Les messages sont faits de blocs Discord (« components v2 »). Les images et les icônes sont fabriquées par outils/partage.mjs.
import { LINKS, PLAY } from './annonces.js'; import { BACKS, HEROES, TITLES, TOP } from './jeu.js';
const SITE = 'https://jibanane.github.io/world-defense/';
const GOLD = 0xffcf40, GREEN = 0x7ee06a, BLUE = 0x8fdcff, V2 = 1 << 15;
const media = (f) => ({ url: f.startsWith('https:') ? f : `${SITE}partage/${f}` }), file = (h) => `${h.key}-${h.form}`, name = (h) => HEROES[h.key].names[h.form];
const text = (content) => ({ type: 10, content }), line = (divider = true) => ({ type: 14, divider, spacing: 1 }), images = (...l) => ({ type: 12, items: l.map(([f, description]) => ({ media: media(f), description })) }), side = (f, description, ...t) => ({ type: 9, components: t.map(text), accessory: { type: 11, media: media(f), description } });
const small = (...a) => { const s = side(...a); s.accessory.size = 4; return s; }; // une petite image à droite du texte
const box = (color, ...components) => ({ flags: V2, components: [{ type: 17, accent_color: color, components }], allowed_mentions: { parse: [] } }), button = (b) => ({ type: 1, components: [{ type: 2, ...b }] });
// les icônes du jeu, envoyées une fois à Discord. Tant qu'une icône manque, le texte s'affiche sans elle
const ic = (icons, n) => (icons?.[n] ? `<:wd_${n}:${icons[n]}> ` : ''), mark = (icons, n) => (icons?.[n] ? { emoji: { id: icons[n], name: `wd_${n}` } } : {}), play = (icons) => button({ style: 5, label: 'Play', url: PLAY, ...mark(icons, 'rush') });
export const iconFile = (n) => `${SITE}partage/ico-${n}.png`;
export const KINDS = { record: 'SALON_RECORDS', profil: 'SALON_PROFILS', heros: 'SALON_HEROS' };
// comment reconnaître un salon ou le rôle quand son identifiant n'est pas dans wrangler.jsonc : le nom sans accent, emoji ni tiret
export const NAMES = {
  ROLE_MEMBRE: { re: /adventurer|aventurier/, label: 'Rôle Adventurer' },
  SALON_VERIFY: { re: /verif/, label: 'Salon verify' }, SALON_REGLES: { re: /regle|rules/, label: 'Salon des règles' },
  SALON_RECORDS: { re: /worldrush|record/, label: 'Salon records' }, SALON_PROFILS: { re: /profil/, label: 'Salon profils' }, SALON_HEROS: { re: /hero|character|personnage/, label: 'Salon héros' },
  SALON_NEWS: { re: /news/, label: 'Salon game news' }, SALON_PATCH: { re: /patch/, label: 'Salon patch notes' }, SALON_TEASERS: { re: /sneak|teaser/, label: 'Salon sneak peeks' }, SALON_LIENS: { re: /^links?$/, label: 'Salon links' },
  SALON_ACCUEIL: { re: /^(welcome|welcomes|bienvenue|accueil|arrivals?|arrivees?|newcomers?|hello)$/, label: 'Salon welcome' },
  SALON_ROLES: { re: /^(get|pick|choose|self|your|ping)?roles?$/, label: 'Salon role' },
  ROLE_NEWS: { re: /^games?news$/, label: 'Rôle games news' }, ROLE_TEASERS: { re: /^sneakpe[ae]ks?$/, label: 'Rôle sneak peaks' }, ROLE_PATCH: { re: /^patchnotes?$/, label: 'Rôle patch notes' }, ROLE_DEV: { re: /^dev(eloper)?updates?$/, label: 'Rôle dev update' },
};

const get = (L, k) => (Object.hasOwn(L, k) ? L[k] : undefined); // une clé vient du jeu : « constructor » ne doit rien donner
// { key, body } : key dit ce qui est partagé, pour ne pas le publier deux fois. null : rien à partager
export function shared(kind, id, p, form, icons) {
  const who = `<@${id}>`, H = p && get(HEROES, p.hero.key);
  if (kind === 'record') {
    if (!(p?.best > 0)) return null; const t = `## ${ic(icons, 'crown')}Level ${p.best}\n${who} set a new World Rush record.`;
    return { key: `record:${p.best}`, body: box(GOLD, images([`record-${p.best <= TOP ? p.best : 'plus'}.webp`, `The mountain, level ${p.best}`]), H ? side(`${file(p.hero)}.png`, name(p.hero), t, `With ${name(p.hero)}, level ${p.hero.lvl}`) : text(t), play(icons)) };
  }
  if (kind === 'heros') {
    const h = form, K = h && get(HEROES, h.key); if (!K) return null;
    return { key: `heros:${h.key}:${h.form}`, body: box(K.color, images([`carte-${file(h)}.webp`, name(h)]), text(`## ${ic(icons, K.type)}${name(h)}\n${who} has this hero on their team.`), line(), text(`${ic(icons, 'star')}**${K.rar}**\u2003${ic(icons, 'upgrade')}**Level ${h.lvl}**`), play(icons)) };
  }
  if (kind === 'profil' && p) {
    const team = p.team.filter((h) => get(HEROES, h.key)), t = [`## ${get(TITLES, p.title) || TITLES.debut}\n${who}'s profile`, `${ic(icons, 'rush')}World Rush: **level ${p.best}**\n${ic(icons, 'summon')}Heroes: **${p.heroes}**`];
    return { key: `profil:${JSON.stringify(p)}`, body: box(H?.color ?? GOLD, images([`fond-${BACKS.includes(p.back) ? p.back : BACKS[0]}.webp`, 'Profile background']), H ? side(`${file(p.hero)}.png`, name(p.hero), ...t) : text(t.join('\n')), ...(team.length ? [line(), text(`### ${ic(icons, 'team')}Favorite team`), ...team.map((h) => small(`${file(h)}.png`, name(h), `**${name(h)}**\n${ic(icons, HEROES[h.key].type)}Level ${h.lvl}`))] : []), play(icons)) };
  }
  return null;
}
// les règles du serveur : [icône, titre, texte]. Après un changement, augmenter le v de « regles »
const RULES = [
  ['heart', 'Be kind and respectful', 'Treat everyone like a teammate. No insults, harassment, or hate speech.'],
  ['star', 'Keep it friendly for all ages', 'No NSFW, violent, or shocking content, including in names and profile pictures.'],
  ['mute', 'No spam', 'Don\'t flood channels, mass-ping people, or repeat the same message.'],
  ['partage', 'No advertising', 'Don\'t promote servers, products, or channels without asking the team first, including in DMs.'],
  ['home', 'Use the right channel', 'Bugs, ideas, and chat each have their own place.'],
  ['crown', 'Play fair', 'No cheats or faked records. Found an exploit? Tell us so we can fix it!'],
  ['eye', 'Warn before you spoil', 'Hide surprises and new heroes behind ||spoiler tags||.'],
  ['lock', 'Protect your privacy', 'Never share passwords, codes, or personal information, yours or anyone else\'s.'],
  ['lantern', 'Listen to the team', 'If something goes wrong, contact a moderator instead of starting a fight.'],
  ['scroll', 'Follow Discord\'s rules', 'You must be at least 13, or older if your country requires it, and follow Discord\'s Terms of Service.'],
];
// les rôles que chacun prend ou retire pour être mentionné : [icône, bouton, explication]. Le bot ne mentionne jamais ROLE_DEV : Théo écrit lui-même dans dev updates
export const PINGS = {
  ROLE_NEWS: ['star', 'Game news', 'Big updates, new heroes, and events.'],
  ROLE_TEASERS: ['eye', 'Sneak peeks', 'A first look at what is coming next.'],
  ROLE_PATCH: ['scroll', 'Patch notes', 'The full list of changes in every version.'],
  ROLE_DEV: ['upgrade', 'Dev updates', 'News and behind the scenes, straight from the developer.'],
};
// les messages à bouton. v : à augmenter quand le message change, le bot corrige alors celui qui est déjà dans le salon. env donne les rôles, écrits avec leur vrai nom
export const SIGNS = {
  verify: { v: 5, room: 'SALON_VERIFY', body: (base, icons, env) => box(GOLD, images(['verify.webp', 'World Defense: link your account']), text(`# ${ic(icons, 'lock')}Link your account\nYour profile and your friends are waiting in the game.`), images(['verify-etapes.webp', '1. Press the button. 2. Enter the code in the game. 3. Get your role.']), text(`In the game, open **Profil**, then **Amis**, and enter your code. You get <@&${env.ROLE_ID}> as soon as the game is linked.\n-# Never share your code with anyone.`), button({ style: 5, label: 'Verify me', url: `${base}/verify`, ...mark(icons, 'star') })) },
  regles: { v: 4, room: 'SALON_REGLES', needs: 'ROLE_MEMBRE', body: (base, icons, env) => box(GREEN, images(['regles.webp', 'Welcome, adventurer']), text('# Welcome to World Defense!\nBefore you start the climb, please read our rules.'), line(), ...[RULES.slice(0, 5), RULES.slice(5)].map((l, p) => text(l.map(([i, t, d], n) => `### ${ic(icons, i)}${p * 5 + n + 1}. ${t}\n${d}`).join('\n'))), line(), text(`Breaking these rules can lead to a warning, a mute, or a ban.\n\n**Tap the button below to accept the rules, get <@&${env.ROLE_MEMBRE}>, and start your adventure!**`), button({ style: 3, label: 'I accept the rules', custom_id: 'regles', ...mark(icons, 'check') })) },
  liens: { v: `2 ${PLAY} ${LINKS.join()}`, room: 'SALON_LIENS', body: (base, icons) => { const open = LINKS.filter(([, u]) => u), soon = LINKS.filter(([, u]) => !u); return box(GOLD, images(['liens.webp', 'World Defense: play, watch, follow']), text(`# ${ic(icons, 'rush')}Play World Defense\nA pixel art tower defense on a living mountain. Collect heroes, place them wherever you want, and climb to the summit.\n-# Plays in your browser, on PC and phone.`), button({ style: 5, label: 'Play now', url: PLAY, ...mark(icons, 'rush') }), line(), text(`### ${ic(icons, 'star')}Follow the climb\n${[...open.map(([n, , t]) => `**${n}**: ${t}`), ...(soon.length ? [`**${soon.map(([n]) => n).join(' and ')}**: coming soon.`] : [])].join('\n')}`), { type: 1, components: [...open.map(([label, url]) => ({ type: 2, style: 5, label, url })), ...soon.map(([n]) => ({ type: 2, style: 2, label: `${n}: coming soon`, custom_id: `bientot-${n}`, disabled: true }))] }); } },
  // un bouton par rôle trouvé. key : ce qui fait réécrire le message quand il change
  roles: { v: 3, room: 'SALON_ROLES', needs: Object.keys(PINGS), key: (env) => Object.keys(PINGS).map((k) => env[k]).join(), body: (base, icons, env) => { const l = Object.entries(PINGS).filter(([k]) => env[k]); return box(BLUE, images(['roles.webp', 'Choose your pings']), text('# Never miss a thing\nPick what you want to be pinged for.'), line(), ...l.map(([k, [i, , d]]) => text(`${ic(icons, i)}<@&${env[k]}>\n${d}`)), line(), text('-# Press a button to get the role. Press it again to remove it.'), { type: 1, components: l.map(([k, [i, label]]) => ({ type: 2, style: 2, label, custom_id: `role:${k}`, ...mark(icons, i) })) }); } },
};
// les annonces : chacune part une seule fois. after : la version qui doit être en ligne avant. ping : le seul rôle mentionné.
const PARTS = { new: ['star', 'New'], better: ['upgrade', 'Improved'], fixed: ['check', 'Fixed'] };
export const posts = (releases, teasers) => [
  ...[...releases].reverse().flatMap((r) => [
    { key: `patch:${r.v}`, room: 'SALON_PATCH', ping: 'ROLE_PATCH', after: r.v, body: (icons) => box(r.news?.color ?? GOLD, images(['notes.webp', 'Patch notes']), text(`# ${ic(icons, 'scroll')}Version ${r.v}${r.name ? `: ${r.name}` : ''}`), ...Object.entries(PARTS).filter(([k]) => r.patch[k]?.length).flatMap(([k, [i, t]]) => [line(), text(`### ${ic(icons, i)}${t}\n${r.patch[k].map((x) => `- ${x}`).join('\n')}`)]), play(icons)) },
    ...(r.news ? [{ key: `news:${r.v}`, room: 'SALON_NEWS', ping: 'ROLE_NEWS', after: r.v, body: (icons, env) => box(r.news.color, images([`maj-${r.v.replaceAll('.', '-')}.webp`, `${r.news.tag}: ${r.name}`]), text(`# ${r.name}\n${r.news.intro}`), line(), ...r.news.points.map(([i, t, d]) => text(`### ${ic(icons, i)}${t}\n${d}`)), line(), text(`The update is live now.${env?.SALON_PATCH ? ` All the details are in <#${env.SALON_PATCH}>.` : ''}`), play(icons)) }] : []),
  ]),
  ...teasers.map((t) => ({ key: `teaser:${t.id}`, room: 'SALON_TEASERS', ping: 'ROLE_TEASERS', body: () => box(t.color, images([`teaser-${t.id}.webp`, t.title]), text(`# ${t.title}\n${t.text}`)) })),
];
// les compteurs en haut du serveur : des salons vocaux fermés, dont le nom change. m : les membres, sans les bots
export const STATS = { members: (m) => `👥 Members: ${m.length}`, verified: (m, env) => `✅ Verified: ${m.filter((x) => x.roles?.includes(env.ROLE_ID)).length}` };
// le petit mot pour une nouvelle personne. u : ce que Discord dit d'elle. Son pseudo vient de la mention, jamais écrit en clair
const HELLO = ['The mountain just got a new climber.', 'Grab a lantern, the trail starts here.', 'The campfire is warm. Take a seat!', 'One more hero for the climb.'];
export const hello = (u, count, icons, env) => ({ ...box(GOLD, side(u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=256` : `https://cdn.discordapp.com/embed/avatars/${(BigInt(u.id) >> 22n) % 6n}.png`, 'Profile picture', `### ${ic(icons, 'lantern')}Welcome, <@${u.id}>!\n${HELLO[count % HELLO.length]}${env.SALON_REGLES ? `\nRead <#${env.SALON_REGLES}> to open all the channels.` : ''}\n-# Adventurer no. ${count}`)), allowed_mentions: { parse: [], users: [u.id] } });
// ajoute la mention au-dessus du message. Seul un nouveau message prévient, pas une correction
export const pinged = (body, id, ring) => (id ? { ...body, components: [text(`<@&${id}>`), ...body.components], allowed_mentions: ring ? { parse: [], roles: [id] } : { parse: [] } } : body);
