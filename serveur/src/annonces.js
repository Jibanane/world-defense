// Ce que le bot annonce sur Discord, en anglais, sans tiret long. Il poste tout seul, une fois, dès que la version est en ligne. Corriger un texte ici corrige le message déjà posté.
// Une image s'appelle maj-<version avec des tirets> ou teaser-<id>. Aucun nom de la suite du jeu ne doit être écrit ici avant le jour où on le montre : ce dépôt est public.

// Le lien donné par tous les boutons « Play ». Le jour de la sortie sur itch.io, mettre https://jibanane.itch.io/world-defense
export const PLAY = 'https://jibanane.github.io/world-defense/';
// Les autres liens du salon links : [nom, adresse, texte]. Sans adresse, le bouton est grisé avec « coming soon »
export const LINKS = [
  ['YouTube', 'https://www.youtube.com/@WorldDefenseTD', 'Trailers and videos from the mountain.'],
  ['Instagram', '', ''],
  ['TikTok', '', ''],
];

// Une entrée par version, la plus récente en haut. Les versions d'avant la 1.5.3 ne sont pas annoncées.
//   news   : grosse mise à jour ou ajout. L'annonce en image, dans game news. À ne pas mettre pour de simples corrections.
//            tag, title et sub sont écrits dans l'image, heroes y sont dessinés. Puis : node outils/partage.mjs maj
//   patch  : le détail écrit, dans patch notes. Laisser de côté une rubrique vide
export const RELEASES = [
  { v: '1.5.4',
    patch: {
      better: ['The game warns you if your browser cannot keep your progress.', 'Friend links and login links also work when the game is already open.', 'A mistyped code now has its own message.'],
      fixed: ['Playing in two tabs can no longer erase your progress. Only one tab plays at a time.', 'The Friends tab always opens, even if a friend\'s profile is broken.', 'If a friend cannot be added because the connection drops, their code stays in the box.', 'After two challenges in a row, you get the right team back.', 'On small phones, the remove button no longer hides a friend\'s last hero.'],
    } },
  { v: '1.5.3', name: 'Friends & Profiles',
    news: { tag: 'Update 1.5', title: 'Friends &\nProfiles', sub: 'The climb is better together', heroes: [['azimut', 2], ['aurore', 1], ['cornaline', 1], ['neve', 1], ['ampere', 1]], h: 0.62, color: 0xffcf40,
      intro: 'You are no longer alone on the mountain.',
      points: [['star', 'Your own profile', 'Pick a hero as your picture, show off your favorite team, and unlock titles and animated backgrounds as you play.'], ['team', 'Friends', 'Add your friends with a code or a link, and check out their profiles.'], ['partage', 'Share on Discord', 'Link your account, then post your record, your profile, or a hero in its own channel.']] },
    patch: {
      new: ['Profiles: a hero as your picture, up to five favorite heroes, a title, and an animated background.', 'Titles and backgrounds to unlock by playing. Each one tells you how to get it.', 'Link your Discord account from the Friends tab and get your role on the server.', 'Add friends with a code or a link, and view their profiles.', 'Share your record, your profile, or a hero on the Discord server.'],
      better: ['The profile window keeps the same size in every tab.', 'The profile\'s team tab is easier to read, with smaller heroes.', 'In the Team screen, a hero\'s sheet now scrolls inside its frame.'],
      fixed: ['Switching heroes no longer shows their passives under the sheet for a moment.'],
    } },
];

// Les teasers de sneak peeks : { id, title, text, color }. Rien n'est posté tant que Théo ne le demande pas. Le mode d'emploi est dans serveur/README.md
export const TEASERS = [];
