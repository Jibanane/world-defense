// Toutes les données du jeu : c'est ici qu'on équilibre et qu'on ajoute du contenu.

// Chaque type bat le suivant : Braise > Givre > Sylve > Foudre > Ombre > Braise
export const ORDER = ['braise', 'givre', 'sylve', 'foudre', 'ombre'];
export const TYPES = {
  braise: { name: 'Braise', color: '#fb923c', soft: '#fde68a' },
  givre: { name: 'Givre', color: '#7dd3fc', soft: '#f0f9ff' },
  sylve: { name: 'Sylve', color: '#86cf6a', soft: '#e3f9c8' },
  foudre: { name: 'Foudre', color: '#fde047', soft: '#ffffff' },
  ombre: { name: 'Ombre', color: '#a78bfa', soft: '#e9d5ff' },
};
export const beats = (a, b) => ORDER[(ORDER.indexOf(a) + 1) % 5] === b;
export const effect = (a, b) => (beats(a, b) ? 1.5 : beats(b, a) ? 0.75 : 1);
export const counter = (t) => ORDER[(ORDER.indexOf(t) + 4) % 5]; // le type qui bat t

export const RARITY = {
  commun: { name: 'Commun', color: '#94a3b8', rate: 55, refund: 1 },
  rare: { name: 'Rare', color: '#60a5fa', rate: 30, refund: 2 },
  epique: { name: 'Épique', color: '#e879f9', rate: 12, refund: 5 },
  legendaire: { name: 'Légendaire', color: '#ffc233', rate: 2.5, refund: 15 },
  mythique: { name: 'Mythique', color: '#ff4d5e', rate: 0.5, refund: 30 },
  world: { name: 'World Unit', color: '#5fe6ff', rate: 0, refund: 40 }, // petites versions des World Boss, gagnées dans les World Stages
  exclusif: { name: 'Exclusif', color: '#3fd9c0', rate: 0, refund: 20 },
};


// kind : bolt (un projectile), splash (explosion), chain (rebonds), pierce (rayon), slam (zone autour de lui), aura (accélère ses voisins), storm (foudre au hasard), charge (remonte le sentier),
// sweep (balaye un angle devant lui, `arc` en degrés), halo (bénit ses alliés un par un), hook (coup de ligne, sur un point ou une zone), lance (fonce en ligne droite), echo (frappe, puis rejoue son coup), farm (rapporte des Éclats, `income`)
// max : nombre d'exemplaires qu'on peut poser dans un même combat (3 par défaut, 4 pour certains soutiens)
// passives : [nom, explication, forme qui le débloque (0 à 2), ...stats qu'il apporte]. active : une attaque que le joueur déclenche.
// Les effets simples (brûlure, ralenti…) s'ajoutent tout seuls, voir passivesOf()
export const HEROES = {
  tison: { names: ['Tison', 'Tison des Forges', 'Tison Phénix'], type: 'braise', rar: 'commun', kind: 'bolt', dmg: 13, rate: 1.1, range: 4, cost: 45, burn: 0.5, text: 'Il est né dans la cheminée d\'une forge. Quand le forgeron est parti, il est sorti voir la montagne.' },
  mousse: { names: ['Mousse', 'Grand Mousse', 'Ancien Mousse'], type: 'sylve', rar: 'commun', kind: 'slam', dmg: 15, rate: 0.7, range: 2.1, cost: 50, root: 0.15, text: 'Il poussait au bord du sentier. À force de voir passer des voyageurs, il s\'est levé et il les a suivis.' },
  neve: { names: ['Névé', 'Névé la Traqueuse', 'Névé des Cimes'], type: 'givre', rar: 'commun', kind: 'bolt', dmg: 10, rate: 1, range: 4.8, cost: 50, slow: 0.4, text: 'Elle chassait seule dans la neige, sous une peau de renard. Elle a rejoint le camp quand le gibier a disparu.' },
  ampere: { names: ['Ampère', 'Ampère Bobiné', 'Ampère Survolté'], type: 'foudre', rar: 'rare', kind: 'chain', dmg: 14, rate: 0.85, range: 3.8, cost: 65, jumps: 3, text: 'Cette marmotte construit des machines au fond de son terrier. Un soir d\'orage, elle a réussi à attraper un éclair.' },
  suie: { names: ['Suie', 'Suie l\'Aiguille', 'Suie le Grand Faiseur'], type: 'ombre', rar: 'rare', kind: 'bolt', dmg: 24, rate: 0.9, range: 3.4, cost: 70, text: 'Il cousait des costumes pour les gens du village. Il porte un masque depuis l\'incendie de son atelier.' },
  cornaline: { names: ['Cornaline', 'Cornaline Marteau-Rouge', 'Cornaline Cœur-de-Volcan'], type: 'braise', rar: 'epique', kind: 'sweep', arc: 80, dmg: 31, rate: 0.55, range: 3.4, cost: 90, burn: 0.3, text: 'Son père tenait la forge du village. Elle a repris son marteau, puis elle est partie se battre avec.' },
  vesper: { names: ['Vesper', 'Vesper Lunaire', 'Vesper Impératrice'], type: 'sylve', rar: 'epique', kind: 'aura', dmg: 14, rate: 1, range: 3.2, cost: 80, max: 4, buff: 0.25, text: 'Elle dormait dans la Forêt noire. La lumière de ta lanterne l\'a réveillée, et elle la suit depuis.' },
  aurore: { names: ['Aurore', 'Aurore Boréale', 'Aurore du Premier Matin'], type: 'givre', rar: 'legendaire', kind: 'sweep', arc: 180, dmg: 32, rate: 0.65, range: 4.3, cost: 110, slow: 0.25, passives: [['Pas de givre', 'Tous les ennemis pris dans son aurore sont ralentis de 25 % pendant 1,6 s.', 1, 'slow']], text: 'Elle dansait chaque hiver pour faire revenir le soleil. Cette année, il n\'est pas revenu, alors elle est partie le chercher.' },
  bourrask: { names: ['Bourrask', 'Bourrask Roi-Nuage', 'Bourrask Couronne-Tonnerre'], type: 'foudre', rar: 'legendaire', kind: 'storm', dmg: 40, rate: 0.65, range: 4.8, cost: 120, radius: 1.2, strikes: 2, shock: 0.2, passives: [['Court-circuit', 'Chaque éclair a 20 % de chances d\'étourdir pendant 0,7 s ceux qu\'il touche.', 1, 'shock']], text: 'Il est le roi des yétis. Un orage s\'est posé sur sa tête le jour de son couronnement, et il l\'a gardé comme couronne.' },
  pecule: { names: ['Pécule', 'Pécule Marchand', 'Pécule Roi du Magot'], type: 'sylve', rar: 'epique', kind: 'farm', max: 3, income: 6, dmg: 0, rate: 0.2, range: 0, cost: 60, text: 'Il garde ses économies dans ses joues. Il suit le camp de village en village pour ouvrir sa boutique.' },
  coffrin: { names: ['Coffrin', 'Coffrin Gueule-d\'Or', 'Coffrin Trésor Royal'], type: 'ombre', rar: 'legendaire', kind: 'farm', max: 1, income: 22, dmg: 0, rate: 0.2, range: 0, cost: 140, tip: 1, passives: [['Pourboire', 'Au début de chaque vague, il verse un gain de plus.', 1, 'tip']], text: 'Il dormait au fond d\'une grotte. Un voleur a voulu l\'ouvrir, et Coffrin l\'a avalé avec tout son or.' },
  celestine: { names: ['Célestine', 'Célestine Porte-Aurore', 'Célestine Archange'], type: 'foudre', rar: 'mythique', kind: 'halo', dmg: 180, rate: 0.17, range: 4.6, cost: 130, max: 4, cleanse: 5, bless: 0.02, judge: 4, passives: [['Lumière protectrice', 'Dès qu\'un allié subit un statut, la prochaine auréole vole vers lui et le lui enlève. Il gagne 20 % de SPA pendant 5 s. Recharge : 5 s. Sans effet sur les World Events.', 0, 'cleanse'], ['Bénédiction', 'Les alliés à sa portée gagnent 2 % de DMG par rang de Célestine en combat.', 1, 'bless'], ['Jugement', 'Une auréole sur quatre est géante. Pendant 3 s, elle ralentit de 20 % les ennemis de sa zone, et donne 20 % de RNG aux alliés.', 2, 'judge']], text: 'Son auréole s\'envole d\'allié en allié et brûle tous les ennemis sur son trajet.' },
  // la cadence de la 2e évolution reste sous 2 s, sinon le ralenti s'éteint avant le coup suivant et Glace Pure ne part jamais
  // par : ce que chaque forme change (attaque, force, cadence, portée). late : l'attaque qui la remplace à partir de ce rang en combat
  hivernelle: { names: ['Hivernelle', 'Hivernelle Héritière', 'Hivernelle Reine des Glaces'], type: 'givre', rar: 'world', kind: 'sweep', arc: 45, dmg: 62, rate: 0.45, range: 4, cost: 120, slow: 0.2, slowFor: 2, pure: 0.2, noFreeze: 1,
    par: [{ kind: 'bolt', force: 0.38, pace: 2.9, reach: 1 }, { kind: 'spike', force: 1, pace: 1.3, reach: 1, late: { rank: 3, kind: 'sweep', arc: 75, say: 'cone', gift: 'attaque en cône' } }, { kind: 'sweep', force: 0.8, pace: 1.35, reach: 1.2, late: { rank: 3, kind: 'slam', say: 'full', gift: 'attaque tout autour d\'elle' } }],
    passives: [['Pics Givrés', 'Ses attaques ralentissent les ennemis de 20 % pendant 2 s.', 1, 'slow'], ['Glace Pure', 'Un ennemi déjà ralenti par Hivernelle est glacé pendant 2 s : il ne bouge plus et subit 20 % de dégâts en plus. Une seule fois par ennemi. Un boss s\'arrête moins longtemps.', 2, 'pure'], ['Couronne de la Reine', 'La Longue Nuit ne peut plus la geler.', 2, 'noFreeze']],
    actives: [{ name: 'Glaciation', kind: 'glaciate', form: 2, cd: 80, slow: 0.7, secs: 3, text: 'Une vague de gel part d\'Hivernelle et ralentit de 70 % tous les ennemis de sa zone pendant 3 s. Un boss est moins ralenti.' }], text: 'La petite sœur d\'Hivernale. Elle a grandi au camp, loin du trône, et elle veut ramener sa sœur à la maison.' },
  // kinds : l'attaque de chaque forme. gallop : le rang en combat où la 2e forme passe des pistolets au galop
  azimut: { names: ['Azimut', 'Azimut des Alpages', 'Azimut Plein-Nord'], type: 'braise', rar: 'mythique', kind: 'charge', kinds: ['gun', 'gun', 'charge'], gallop: 3, dmg: 75, rate: 0.36, range: 4.6, cost: 130, rush: 0.2, elan: 0.08, passives: [['Élan', 'Chaque ennemi renversé ajoute 8 % de DMG à sa prochaine charge, jusqu\'à +80 %.', 1, 'elan'], ['Galop fou', 'Chaque ennemi renversé accélère la charge en cours de 20 %. Plus Azimut va vite, plus il va loin. Sa vitesse redevient normale à la charge suivante. À la 1re évolution, il ne l\'a qu\'avec le Galop, au rang 3 en combat.', 2, 'rush']], actives: [{ name: 'Charge Dorée', form: 2, cd: 90, mul: 3, text: 'Azimut quitte sa place et fonce sur l\'ennemi le plus proche de ta base. Il lui inflige 300 % de ses DMG, ainsi qu\'à tous les ennemis sur son chemin.' }], text: 'Il porte le courrier d\'un village à l\'autre. Un jour, on lui a confié une lettre pour le désert.' },
  // rime : son aura (part de la RNG, ralenti, part des DMG par seconde)
  isarn: { names: ['Isarn', 'Isarn le Déserteur', 'Isarn Dernier-Rempart'], type: 'givre', rar: 'mythique', kind: 'sweep', kinds: ['pierce', 'sweep', 'sweep'], arc: 70, dmg: 60, rate: 0.55, range: 4.4, cost: 130, brand: 0.3, rime: { reach: 0.2, slow: 0.1, dps: 0.02 },
    passives: [['Serment brisé', 'Un ennemi bloqué par son mur subit 30 % de dégâts en plus pendant 4 s, de la part de tous tes héros.', 1, 'brand'], ['Aura glaciale', 'Les ennemis tout près de lui (20 % de sa RNG) sont ralentis de 10 % et subissent 2 % de ses DMG par seconde.', 2, 'rime']],
    actives: [{ name: 'Muraille', kind: 'rampart', form: 1, cd: 40, hits: 3, radius: 1.5, slow: 0.15, secs: 2, text: 'Isarn dresse un mur de glace devant l\'ennemi au sol le plus avancé de sa zone. Le mur casse après 3 coups des ennemis, puis ralentit de 15 % ceux qui sont autour pendant 2 s.' }], text: 'Il gardait le trône d\'Hivernale. Une nuit, il a posé son serment et il est descendu défendre le camp.' },
  // kinds : l'attaque de chaque forme. spot : le rayon du coup de ligne. catch : chance de pêcher un poisson, frost : durée du gel, shards : part des DMG autour d'un ennemi gelé qui se brise
  narwenn: { names: ['Narwenn', 'Narwenn du Lac Pris', 'Narwenn Grand-Large'], type: 'givre', rar: 'mythique', kind: 'lance', kinds: ['hook', 'hook', 'lance'], spot: [0, 1.25, 0], dmg: 60, rate: 0.75, range: 4.8, cost: 130, catch: 0.2, frost: 2, shards: 0.4, burst: 1.4, thin: 0.3, spear: 1.5,
    passives: [['Fêlure', 'Chaque attaque a 20 % de chances de pêcher un poisson. Elle le lance à l\'attaque suivante, qui gèle les ennemis touchés pendant 2 s. Un ennemi qui meurt gelé se brise et blesse légèrement ses voisins.', 0, 'catch'], ['Éclats de banquise', 'Un ennemi gelé qui se brise ralentit ses voisins de 30 % pendant 1 s.', 1, 'thin'], ['Eau noire', 'Le premier ennemi touché par la charge de Narwenn subit 150 % de ses DMG.', 2, 'spear']],
    actives: [{ name: 'Le Saut du Narval', kind: 'breach', form: 2, cd: 50, mul: 2, radius: 2.4, text: 'Son narval bondit hors de la glace et retombe sur le plus gros groupe d\'ennemis : 200 % de ses DMG, et chacun se brise aussitôt.' }], text: 'Elle pêche sur le lac gelé depuis toute petite. Le poisson de son seau a grandi avec elle.' },
  minuit: { names: ['Minuit', 'Minuit Coucou', 'Minuit des Douze Coups'], type: 'ombre', rar: 'mythique', kind: 'echo', dmg: 50, rate: 0.9, range: 4.4, cost: 135, echo: 0.6, twelve: 12, back: 2.5,
    passives: [['Écho', 'Une seconde après chaque coup, le même coup se rejoue à 60 % des dégâts.', 0], ['Douze coups', 'Son 12e coup sonne minuit : il frappe cinq fois plus fort.', 1, 'twelve'], ['Retard', 'Au 12e coup, la cible recule de 2,5 cases sur le sentier. Un boss recule de 0,5 case.', 2, 'back']],
    actives: [{ name: 'Retour à minuit', kind: 'midnight', form: 2, cd: 60, secs: 3, text: 'Minuit arrête le temps pendant 3 s, sauf pour tes héros et toi. Même les World Boss s\'arrêtent.' }], text: 'Cette horloge devait sonner la fin du monde. Elle s\'est arrêtée une seconde avant, puis elle a quitté son clocher.' },
  nox: { names: ['Nox', 'Nox Demi-Lune', 'Nox Totalité'], type: 'ombre', rar: 'exclusif', kind: 'splash', dmg: 46, rate: 0.7, range: 4.4, cost: 115, radius: 1.3, text: 'Il est tombé sur la montagne pendant une éclipse. Il attend la prochaine pour rentrer chez lui.' },
};
export const ATTACK = { bolt: 'Cible unique', splash: 'Explosion', chain: 'Rebonds', pierce: 'Ligne', slam: 'Cercle autour de lui', aura: 'Cible unique et soutien', storm: 'Foudre en zone', charge: 'Charge sur le sentier', balle: 'Boule, cible par cible', boule: 'Boule qui rebondit', meteor: 'Grand rond', gun: 'Deux coups de pistolet', claw: 'Coups de lame, très rapides', sweep: 'Souffle', spike: 'Pic de glace', halo: 'Auréole', hook: 'Coup de ligne', lance: 'Charge en ligne droite', echo: 'Cible unique, deux fois', farm: 'Rapporte des Éclats' };
// les passifs d'un héros : les siens, puis ce que son attaque fait toute seule
export const passivesOf = (b) => { const P = [...(b.passives || [])], p = (n) => `${Math.round(n * 100)} %`; if (b.burn) P.push(['Brûlure', `Chaque coup pose une marque de brûlure : ${p(b.burn)} de ses DMG, sur 5 s. À 5 marques, le feu saute sur l'ennemi le plus proche.`]); if (b.slow && !b.passives) P.push(['Ralenti', `Ses coups ralentissent de ${p(b.slow)} pendant 1,6 s.`]); if (b.root) P.push(['Racines', `${p(b.root)} de chances de bloquer l'ennemi 0,9 s.`]); if (b.buff) P.push(['Battement d\'ailes', `Les héros à sa portée attaquent ${p(b.buff)} plus vite.`]); if (b.jumps) P.push(['Rebond', `Son arc saute sur ${b.jumps} ennemis, et un de plus par rang.`]); return P; };
// ce qui s'écrit au-dessus des têtes : [texte, couleur]
export const STATUS = { slow: ['Ralenti', '#8fdcff'], burn: ['Brûlé', '#ff9d4a'], blaze: ['Embrasé !', '#ffcf40'], root: ['Enraciné', '#a5dd4c'], shock: ['Étourdi', '#ffe04a'], iced: ['Figé', '#d6f3ff'], bless: ['Béni', '#ffd84a'], numb: ['Engourdi', '#b98aff'], light: ['Purifié : SPA', '#fff3b8'], wide: ['RNG +20 %', '#ffd84a'], gallop: ['Galop !', '#ff9d4a'], buff: ['Accéléré', '#c8f06a'], elan: ['Élan', '#ff9d4a'], thaw: ['Libéré', '#ffffff'], held: ['Bloqué', '#bfe6ff'], brand: ['Fragile', '#ff8fb3'], frost: ['Gelé', '#d6f3ff'], glace: ['Glacé', '#d6f3ff'], cone: ['Cône de glace !', '#8fdcff'], full: ['Tout autour !', '#8fdcff'], fish: ['Poisson prêt', '#7ff0ff'], broken: ['Brisé !', '#ffffff'], spun: ['Vitesse ×3', '#ffcf40'], twelve: ['Minuit !', '#c9a8ff'] };
// la zone touchée par chaque attaque : [icône, nom]
// un personnage Trésor : chaque niveau de potentiel au-dessus de D donne un tout petit plus, sur le GAIN et sur la SPA
export const NUDGE = { D: 0, C: 0.01, B: 0.02, A: 0.03, S: 0.05 };
export const zone = (b) => (b.kind === 'farm' ? ['z_farm', 'Trésor'] : b.kind === 'halo' ? ['z_ally', 'Soutien'] : b.kind === 'sweep' ? (b.arc >= 180 ? ['z_half', 'Demi-cercle 180°'] : ['z_cone', `Cône ${b.arc}°`]) : b.kind === 'slam' ? ['z_full', 'Tout autour'] : b.kind === 'pierce' ? ['z_line', 'Ligne'] : b.kind === 'lance' ? ['z_line', 'Grande ligne'] : b.kind === 'hook' && b.spot > 0 ? ['z_big', 'Grand point'] : ['z_point', 'Point']);
export const FORM_CAP = [10, 20, 40];
export const FORM_MUL = [1, 1.5, 2.3];
export const FORM_LEG = [1, 1.35, 1.95]; // les Légendaires gagnent un peu moins en évoluant : sinon ils passent devant les Mythiques
export const EVOLVE = [{ core: 3, ess: 6, gold: 250 }, { core: 10, ess: 18, gold: 1200 }]; // core : Noyaux du Monde, gagnés dans les World Stages
// Les artéfacts : des objets rares, qui ne servent qu'à faire évoluer certains héros
export const PARTS = {
  cristal: { name: 'Cristal de Glace Pur', many: 'Cristaux de Glace Purs', color: '#8fdcff', from: 'Chaque World Stage réussi en donne 1 à 3.' },
  bouclier: { name: 'Bouclier glacé', many: 'Boucliers glacés', color: '#6fc3ec', hint: 'Un vieux garde de pierre le porte. Il le lâche rarement.' },
  poisson: { name: 'Poisson gelé', many: 'Poissons gelés', color: '#7ff0ff', hint: 'Le vieux pêcheur sait où en trouver un.' },
  boule: { name: 'Boule en métal', many: 'Boules en métal', color: '#c9d3ea', duel: 'rotation', hint: 'Quelqu\'un en fait tourner dans le désert.' },
  couronne: { name: 'Couronne de la Reine', many: 'Couronnes de la Reine', color: '#ffd84a', duel: 'couronne', hint: 'La reine ne la donnera qu\'à quelqu\'un de sa famille.' },
  sceau: { name: 'Sceau Mythique', many: 'Sceaux Mythiques', color: '#ff5d8f', from: 'Chaque World Boss du World Rush en donne un. La Reine des Glaces en lâche parfois un au World Stage 5.' },
};
// Les quêtes du jour : une de chaque groupe, tirée avec la date. La même pour tout le monde. `go` : la page où elle se fait
export const DAILY = [
  { win: { n: 3, gems: 100, ico: 'rush', name: 'Gagne 3 parties', go: 'play' }, story: { n: 2, gems: 100, ico: 'story', name: 'Gagne 2 parties de l\'histoire', go: 'story' }, rush: { n: 3, gems: 100, ico: 'rush', name: 'Gagne 3 niveaux du World Rush', go: 'climb' } },
  { kill: { n: 200, gems: 100, ico: 'skull', name: 'Abats 200 ennemis', go: 'play' }, clean: { n: 1, gems: 100, ico: 'heart', name: 'Gagne une partie sans perdre un cœur', go: 'play' }, mix: { n: 2, gems: 100, ico: 'team', name: 'Gagne 2 parties avec 3 types de héros', go: 'team' }, orb: { n: 100, gems: 100, ico: 'shard', name: 'Ramasse 100 Éclats au sol', go: 'play' } },
  { summon: { n: 1, gems: 100, ico: 'summon', name: 'Invoque un héros', go: 'summon' }, train: { n: 3, gems: 100, ico: 'upgrade', name: 'Gagne 3 niveaux dans la page Équipe', go: 'team' }, rank: { n: 15, gems: 100, ico: 'star', name: 'Améliore tes héros 15 fois en combat', go: 'play' } },
];
export const DAILY_BONUS = { gems: 500, gold: 500, dice: 5, crystals: 5, cubes: 2 };
// Gemmes d'une victoire, doublées la première fois. mini : Vieux Roc et les boss de défi. boss : Hivernale, Astreval. Les World Stages en donnent `stage` de plus
export const GEMS = { level: 40, mini: 80, boss: 80, stage: 20, summit: 1500 }; // summit : une seule fois par sommet du World Rush (niveaux 50, 100…)
// World Stages : une chance pour les dés, une autre pour les cristaux de trait, une dernière pour un verrou au World Boss
export const STAGE_DROP = { odds: 0.2, max: 3 };
// Le vieux pêcheur du ponton, qui sort si Narwenn du Lac Pris est dans l'équipe. pond : le poisson est là, have : on l'a déjà
export const FISHER = {
  hint: ['Un poisson gelé ? Celui-là a horreur de la foule.', 'Que la petite Narwenn refasse le premier sentier sans ses amis. Les porteurs d\'or, eux, ne lui font pas peur.', 'Et en rentrant, regardez bien l\'eau autour de la montagne.'],
  pond: ['Tu as vu ces ronds dans l\'eau ? À ta place, j\'irais voir de plus près.'], have: ['Quelle prise ! Il a l\'air de bien connaître Narwenn.'],
};
// Les héros qui évoluent à leur façon : une entrée par évolution. part : artéfacts, with : héros à avoir dans l'équipe, à leur dernière forme, duel : défi
export const PATHS = {
  azimut: [{ duel: 'monture' }, { duel: 'rotation', part: { boule: 1 }, ess: 18, gold: 1200 }],
  isarn: [{ part: { cristal: 10 }, ess: 6, gold: 250 }, { part: { bouclier: 1 }, ess: 18, gold: 1200 }],
  narwenn: [{ part: { cristal: 10 }, ess: 6, gold: 250 }, { part: { poisson: 1 }, ess: 18, gold: 1200 }],
  celestine: [{ part: { sceau: 1 }, ess: 6, gold: 250 }, { part: { sceau: 2 }, ess: 18, gold: 1200 }],
  minuit: [{ part: { sceau: 1 }, ess: 6, gold: 250 }, { part: { sceau: 2 }, ess: 18, gold: 1200 }],
  hivernelle: [{ part: { cristal: 20 }, with: ['isarn', 'narwenn'], ess: 6, gold: 250 }, { duel: 'couronne', part: { couronne: 1 }, ess: 18, gold: 1200 }],
};
// Les défis : une façon spéciale de finir un niveau. hero et form : qui peut le tenter, seul dans l'équipe avec des personnages Trésor
export const DUELS = {
  monture: { hero: 'azimut', form: 0, boss: 'monture', name: 'La monture d\'Azimut', color: '#ffb35a', how: 'Atteins le niveau 10 du World Rush avec Azimut seul dans l\'équipe (les personnages Trésor sont permis), puis bats le bouquetin qui t\'attend.', win: 'Il évolue tout de suite, sans condition de niveau.',
    intro: 'Un bouquetin sauvage barre le sentier. Personne n\'a encore réussi à monter sur son dos.', bossText: 'Il se cabre, puis il charge. Bats-le avant qu\'il ne passe ta porte, et il suivra Azimut.' },
  rotation: { hero: 'azimut', form: 1, boss: 'rotation', theme: 'desert', name: 'Le Désert qui tourne', color: '#ffcf40', from: 20, every: 5, how: 'Passe le niveau 20 du World Rush avec Azimut seul dans l\'équipe depuis le départ, sans World Event en cours. Le désert s\'ouvre, et le Maître de la Rotation t\'y attend.', win: 'Il lâche une Boule en métal.',
    intro: 'Le sentier disparaît dans le sable. Au loin, un homme fait tourner des boules de métal.', hazard: 'Le Maître lance des boules au sol. Les ennemis proches d\'une boule avancent 3 fois plus vite. Tiens-toi dessus : 3 coups de lanterne la font sauter.', bossText: 'Il descend à la dernière vague. Ne le laisse pas passer ta porte.' },
  couronne: { hero: 'hivernelle', form: 1, boss: 'hivernale', name: 'Les deux Reines', color: '#7dd3fc', how: 'Réussis le World Stage 5 avec Hivernelle seule dans l\'équipe (les personnages Trésor sont permis).', win: 'Ramasse la couronne que la Reine laisse tomber.' },
};

export const SUMMON_TRAIT = 0.01; // la chance qu'un héros arrive avec un trait ; lequel, ce sont les poids w qui le disent
export const TRAITS = {
  vif: { name: 'Vif', w: 20, color: '#94a3b8', text: 'SPA −5 %', rate: 1 / 0.95 - 1 },
  costaud: { name: 'Costaud', w: 20, color: '#94a3b8', text: 'DMG +6 %', dmg: 0.06 },
  longuevue: { name: 'Longue-vue', w: 16, color: '#94a3b8', text: 'RNG +8 %', range: 0.08 },
  econome: { name: 'Économe', w: 12, color: '#60a5fa', text: 'Coût en Éclats −10 %', cost: -0.1 },
  chasseur: { name: 'Chasseur de boss', w: 10, color: '#60a5fa', text: 'DMG +15 % contre les boss', boss: 0.15 },
  aimant: { name: 'Aimant', w: 5, color: '#e879f9', text: 'Ses victimes donnent +25 % d\'Éclats', orb: 0.25 },
  fortune: { name: 'Fortune', w: 6, color: '#e879f9', text: 'Éclats rapportés +20 %', gold: 0.2 },
  tempete: { name: 'Tempête', w: 4, color: '#e879f9', text: 'SPA −10 %', rate: 1 / 0.9 - 1 },
  titan: { name: 'Titan', w: 3, color: '#f5c542', text: 'DMG +18 %', dmg: 0.18 },
  elu: { name: 'Élu du Monde', w: 1, color: '#ff5d8f', tier: 'mythique', text: 'DMG +300 %, SPA −15 %, RNG +20 %, mais une seule pose', dmg: 3, rate: 1 / 0.85 - 1, range: 0.2, solo: true },
};

// ---------- l'équipement : trois pièces, deux statistiques chacune, jamais plus de 5 % ----------
export const GEAR = true;
export const SLOTS = { tete: 'Tête', torse: 'Torse', bottes: 'Bottes' };
export const GEAR_STATS = { dmg: 'DMG', range: 'RNG' };
export const ITEM_RAR = { commun: [0.005, 0.02], rare: [0.01, 0.03], epique: [0.02, 0.04], legendaire: [0.03, 0.05], mythique: [0.04, 0.05] }; // entre quoi et quoi chaque statistique est tirée, et retirée
export const ITEM_PRICE = { commun: 20, rare: 40, epique: 90, legendaire: 250, mythique: 0 };
// boost : ce qu'une pièce de la série donne en plus aux héros de son type
export const SERIES = {
  sentier: { names: { tete: ['Bonnet', 'Casque', 'Capuche'], torse: ['Manteau', 'Gilet', 'Plastron'], bottes: ['Bottes', 'Souliers', 'Guêtres'] }, end: { commun: 'de fortune', rare: 'du sentier', epique: 'des crêtes', legendaire: 'du sommet' } },
  berger: { type: 'sylve', names: { tete: ['Chapeau', 'Canotier', 'Capeline'], torse: ['Veste', 'Gilet', 'Pèlerine'], bottes: ['Sabots', 'Galoches', 'Chaussons'] }, end: { commun: 'de paille', rare: 'de berger', epique: 'des alpages', legendaire: 'du vieux berger' }, boost: { commun: 0.01, rare: 0.02, epique: 0.03, legendaire: 0.04 } },
  orage: { type: 'foudre', names: { tete: ['Casque', 'Heaume', 'Visière'], torse: ['Cuirasse', 'Plastron', 'Harnais'], bottes: ['Bottes', 'Jambières', 'Grèves'] }, end: { commun: 'de grêle', rare: 'd\'averse', epique: 'd\'orage', legendaire: 'du premier éclair' }, boost: { commun: 0.01, rare: 0.02, epique: 0.03, legendaire: 0.04 } },
  cristal: { type: 'ombre', names: { tete: ['Diadème', 'Heaume', 'Masque'], torse: ['Cuirasse', 'Mantelet', 'Corselet'], bottes: ['Bottes', 'Escarpins', 'Grèves'] }, end: { commun: 'de quartz', rare: 'd\'améthyste', epique: 'de cristal', legendaire: 'des Cimes' }, boost: { commun: 0.01, rare: 0.02, epique: 0.03, legendaire: 0.04 } },
  givre: { type: 'givre', names: { tete: ['Cagoule', 'Heaume', 'Toque'], torse: ['Fourrure', 'Cuirasse', 'Pelisse'], bottes: ['Bottes', 'Crampons', 'Raquettes'] }, end: { commun: 'de neige', rare: 'de givre', epique: 'de glace bleue', legendaire: 'de la Longue Nuit' }, boost: { commun: 0.01, rare: 0.02, epique: 0.03, legendaire: 0.04 } },
};
// le passif d'une pièce légendaire : un par emplacement, et par série. Seuls les légendaires en ont
// haste : cadence. blaze : DMG d'un héros Braise. ember : la brûlure qu'il pose dure plus longtemps. chilly : le ralentissement aussi. onSlow : DMG contre un ennemi ralenti. winter : cadence pendant la Longue Nuit. fit et more : DMG d'un héros de ce type. thrift : coût en Éclats. far : portée. giant : DMG contre les boss. purse : Éclats de ses victimes
export const GEAR_PASSIVES = {
  sentier: {
    tete: { name: 'Œil de lynx', text: 'Les attaques Braise font 5 % de dégâts en plus.', blaze: 0.05 },
    torse: { name: 'Doublure épaisse', text: 'La brûlure reste 10 % plus longtemps.', ember: 0.1 },
    bottes: { name: 'Pas léger', text: 'SPA −3 %.', haste: 0.03 },
  },
  berger: {
    tete: { name: 'Brin de paille', text: 'Les attaques Sylve font 5 % de dégâts en plus.', fit: 'sylve', more: 0.05 },
    torse: { name: 'Grosse laine', text: 'Coûte 4 % d\'Éclats en moins.', thrift: 0.04 },
    bottes: { name: 'Pas de montagne', text: 'RNG +4 %.', far: 0.04 },
  },
  orage: {
    tete: { name: 'Paratonnerre', text: 'Les attaques Foudre font 5 % de dégâts en plus.', fit: 'foudre', more: 0.05 },
    torse: { name: 'Cuir chargé', text: 'SPA −3 %.', haste: 0.03 },
    bottes: { name: 'Pied ferme', text: '6 % de DMG en plus contre les boss.', giant: 0.06 },
  },
  cristal: {
    tete: { name: 'Regard de verre', text: 'Les attaques Ombre font 5 % de dégâts en plus.', fit: 'ombre', more: 0.05 },
    torse: { name: 'Poches brillantes', text: 'Ses victimes donnent 8 % d\'Éclats en plus.', purse: 0.08 },
    bottes: { name: 'Pas de verre', text: 'RNG +5 %.', far: 0.05 },
  },
  givre: {
    tete: { name: 'Souffle du nord', text: '5 % de DMG en plus contre les ennemis ralentis.', onSlow: 0.05 },
    torse: { name: 'Peau d\'ours', text: 'Le ralentissement reste 10 % plus longtemps.', chilly: 0.1 },
    bottes: { name: 'Pas dans la neige', text: 'SPA −6 % pendant la Longue Nuit.', winter: 0.06 },
  },
};
// l'équipement d'un seul héros. cool : son actif recharge plus vite. court : DMG des alliés Givre
export const CROWN = { name: 'La Couronne des Glaces', slot: 'tete', rar: 'mythique', serie: 'givre', only: 'hivernelle', passives: [
  { name: 'Souffle royal', text: 'Glaciation se recharge 15 % plus vite.', cool: 0.15 },
  { name: 'Sujets de la Reine', text: 'Les autres héros Givre de l\'équipe gagnent 4 % de DMG.', court: 0.04 },
] };
// où ça tombe. mini : les mini-boss du World Rush. frost : pendant la Longue Nuit, la série Givre. guard : le Garde des Glaces. story : les niveaux gelés de l'histoire, jamais mieux que Rare
export const GEAR_ODDS = { mini: 0.25, frost: 0.4, guard: 1, story: 0.2 };

// Ennemis : hp et vitesse au niveau 1 ; orb : Éclats lâchés ; hurt : cœurs perdus s'il passe
export const ENEMIES = {
  galet: { name: 'Galet', type: 'sylve', hp: 34, speed: 1.25, orb: 6, hurt: 1 },
  lievre: { name: 'Lièvre', type: 'foudre', hp: 24, speed: 2.3, orb: 6, hurt: 1 },
  cabri: { name: 'Cabri', type: 'foudre', hp: 24, speed: 2.3, orb: 6, hurt: 1 }, // seulement pendant la quête d'Azimut, à la place des lièvres
  chauve: { name: 'Chauve-brume', type: 'ombre', hp: 26, speed: 1.8, orb: 6, hurt: 1, fly: true },
  chaman: { name: 'Chaman', type: 'givre', hp: 60, speed: 1.05, orb: 12, hurt: 2, heal: 0.08, numb: 4 },
  golem: { name: 'Golem', type: 'braise', hp: 150, speed: 0.75, orb: 16, hurt: 3 },
  roc: { name: 'Vieux Roc', type: 'sylve', hp: 900, speed: 0.55, orb: 60, hurt: 6, boss: true, mech: 'roc' },
  monture: { name: 'Bouquetin sauvage', type: 'sylve', hp: 540, speed: 0.5, orb: 60, hurt: 6, boss: true, mech: 'galop' },
  rotation: { name: 'Maître de la Rotation', type: 'foudre', hp: 1000, speed: 0.4, orb: 0, hurt: 99, boss: true, mech: 'spin' },
  hivernale: { name: 'La Reine des Glaces', type: 'givre', hp: 2300, speed: 0.42, orb: 0, hurt: 99, boss: true, mech: 'givre' },
  garde: { name: 'Garde des Glaces', type: 'givre', hp: 620, speed: 0.5, orb: 0, hurt: 99 },
  astreval: { name: 'Astreval', type: 'ombre', hp: 2700, speed: 0.4, orb: 0, hurt: 99, boss: true, mech: 'eclipse' },
};

// le mini boss qui ferme les niveaux sans boss : un ennemi du coin, en plus gros, avec beaucoup de vie et aucune mécanique. from : le premier niveau où il peut venir
// les bouquetins qui passent avant le niveau 10, tant que la quête d'Azimut tient toujours : des ennemis comme les autres
export const PASSER = { name: 'Bouquetin', type: 'sylve', hp: 40, speed: 1.7, orb: 6, hurt: 1 };
const mini = (key, from, name) => ({ ...ENEMIES[key], key, from, name, hp: 340, speed: 0.62, orb: 0, hurt: 3 });
export const MINIS = [mini('galet', 1, 'Gros Galet'), mini('lievre', 2, 'Grand Lièvre'), mini('chauve', 4, 'Chauve-brume géante'), mini('golem', 6, 'Golem ancien')];

// le mini-boss du 3e niveau de la Longue Nuit. En tombant, il gèle un héros de l'équipe pour le reste de l'event. ko : il meurt en scène. k : la taille du dessin
export const GUARD = { ...ENEMIES.garde, key: 'garde', ko: 1, k: 1.7 };
// ce que dit la Reine quand elle descend, au 5e niveau, avant d'éteindre la lanterne
export const MEET = ['Encore cette petite lumière.', 'Tu as fait tomber mon garde. Il tenait ce col depuis cent ans.', 'Ici, même les flammes finissent par dormir.'];
// la Longue Nuit du World Rush, niveau par niveau : toutes les combien de secondes le froid tombe, et sur combien de héros
export const FROST = [{ every: 26, n: 1 }, { every: 18, n: 1 }, { every: 13, n: 1 }, { every: 10, n: 2 }, { every: 7, n: 2 }];
export const LAST_FROST = [{ every: 18, n: 1 }, { every: 16, n: 2 }, { every: 14, n: 2 }, { every: 14, n: 2 }, { every: 12, n: 2 }]; // la dernière, du niveau 46 au niveau 50
export const TORCHES = 5; // dans le World Rush, la Reine en a plus que dans l'histoire

// World Events. Un event = une gêne pendant le combat et un World Boss. S'il a un `grip`, il a aussi une emprise sur les héros et un type demandé en offrande.
// how, more, bossHow : sa fenêtre courte, une image et une phrase par ligne
// Pour en ajouter un : une entrée ici, sa gêne dans battle.js (hazard) et son décor dans render.js (THEMES).
// le nom d'un ennemi au milieu d'une phrase
export const called = (k) => ENEMIES[k].name.replace(/^La /, 'la ');
export const EVENTS = {
  givre: { name: 'La Longue Nuit', boss: 'hivernale', type: 'givre', color: '#7dd3fc', games: 4, seal: 'Sceau de Givre',
    how: ['De temps en temps, un de tes héros gèle.', 'Marche sur lui pour le dégeler.'], more: 'Plus tu avances, plus il en gèle.',
    hazard: 'De temps en temps, un héros gèle. Marche sur lui pour le dégeler.',
    rush: ['Au 3e niveau, un Garde des Glaces t\'attend. En tombant, il gèle un de tes héros jusqu\'à la fin.', 'Au 5e niveau, la Reine des Glaces descend elle-même.'],
    bossHow: ['Deux fois, la Reine des Glaces s\'enferme dans la glace.', 'Allume toutes les torches pour la briser. Elles changent de place à chaque fois.'] },
  eclipse: { name: 'L\'Éclipse', boss: 'astreval', type: 'ombre', want: 'foudre', color: '#fcd34d', games: 3, seal: 'Sceau d\'Éclipse', rushOnly: true, off: true, // en pause : seule la console dev peut le lancer. Enlever `off` suffit à le remettre partout
    intro: 'Le soleil disparaît pour 3 parties, puis Astreval vient réclamer les ombres.',
    hazard: 'Dans le noir, tes héros voient moins loin. Ta lanterne rend leur portée à ceux qui sont près de toi.',
    grip: 'Sans ombre', gripText: 'DMG −40 % tant que l\'event dure, ou jusqu\'à une offrande réussie.',
    bossText: 'Astreval vole l\'ombre d\'un héros et la fait marcher contre toi. Abats-la pour libérer le héros.' },
};

export const LIVE = Object.keys(EVENTS).filter((k) => !EVENTS[k].off); // les events que le jeu peut lancer

// Les modifieurs du World Rush. Quatre cartes, une à prendre, au départ de la run puis à la Soupe du soir de chaque village. L'effet dure jusqu'à la fin de la run.
// Un bonus se reprend jusqu'à MOD_MAX fois et ses effets s'ajoutent, un malus ne se prend qu'une fois. bowl : un bol copieux, sans limite, il y en a toujours deux sur les quatre
// more : récompenses en plus, seulement pour les malus. team : l'effet change les héros. lamp : une carte de lanterne. Les autres clés vont dans `mods` du combat
export const MOD_MAX = 3;
export const MODS = {
  force: { name: 'Bras lourds', icon: 'dmg', text: 'Tes héros font 18 % de DMG en plus.', bowl: true, dmg: 0.18 },
  vent: { name: 'Vent dans le dos', icon: 'spa', text: 'Tes héros attaquent 14 % plus vite.', bowl: true, rate: 0.14 },
  vue: { name: 'Air pur', icon: 'rng', text: 'La RNG de tes héros monte de 8 %.', bowl: true, range: 0.08 },
  sac: { name: 'Sac plein', icon: 'shard', text: 'Tu commences chaque niveau avec 40 Éclats de plus.', bowl: true, mana: 40 },
  aimant: { name: 'Lanterne aimantée', icon: 'shard', text: 'Tu ramasses les Éclats de plus loin, et ils valent 25 % de plus.', bowl: true, orb: 0.25, reach: 1.2 },
  coeur: { name: 'Grand bol de soupe', icon: 'heart', text: 'Tu as 2 cœurs de plus à chaque niveau.', bowl: true, hearts: 2 },
  pierres: { name: 'Chute de pierres', icon: 'dmg', text: 'De temps en temps, un rocher tombe sur l\'ennemi le plus avancé.', rocks: 1 },
  ristourne: { name: 'Ristourne', icon: 'upgrade', text: 'Améliorer un héros coûte 8 % moins cher.', team: true, cut: 0.08 },
  epargne: { name: 'Petites économies', icon: 'shard', text: 'À chaque vague, tu gagnes 4 % des Éclats que tu as gardés, 15 au maximum.', save: 0.04 },
  famille: { name: 'Esprit de famille', icon: 'team', text: 'Un héros fait 4 % de DMG en plus pour chaque autre héros du même type dans l\'équipe.', team: true, kin: 0.04 },
  bout: { name: 'Dos au mur', icon: 'heart', text: 'Quand il te reste 2 cœurs ou moins, tes héros attaquent 15 % plus vite.', brave: 0.15 },
  phare: { name: 'Grande lanterne', icon: 'lantern', text: 'Ta lanterne frappe 25 % plus fort.', lamp: true, guide: 0.25 },
  meche: { name: 'Mèche vive', icon: 'lantern', text: 'Les boules de ta lanterne reviennent 15 % plus vite.', lamp: true, swift: 0.15 },
  halo: { name: 'Large halo', icon: 'lantern', text: 'Ta lanterne attaque 15 % plus loin.', lamp: true, far: 0.15 },
  ricochet: { name: 'Ricochet', icon: 'lantern', text: 'Une boule sur quatre repart vers un deuxième ennemi, à la moitié de ses DMG.', lamp: true, skip: 0.25 },
  geants: { name: 'Pas peur des grands', icon: 'lantern', text: 'Ta lanterne fait 50 % de dégâts en plus aux boss et aux mini-boss.', lamp: true, giant: 0.5 },
  moisson: { name: 'Lumière généreuse', icon: 'lantern', text: 'Un ennemi vaincu par ta lanterne lâche 20 % d\'Éclats en plus.', lamp: true, glean: 0.2 },
  foyer: { name: 'Au coin du feu', icon: 'lantern', text: 'Les héros tout près de toi attaquent 6 % plus vite.', lamp: true, hearth: 0.06 },
  boule: { name: 'Une boule de plus', icon: 'lantern', text: 'Une quatrième boule tourne autour de toi.', lamp: true, once: true, balls: 1 },
  costauds: { name: 'Peau dure', icon: 'skull', text: 'Les ennemis ont 35 % de vie en plus.', more: 0.25, tough: 0.35 },
  presses: { name: 'Ils sont pressés', icon: 'spa', text: 'Les ennemis marchent 20 % plus vite.', more: 0.25, haste: 0.2 },
  foule: { name: 'Plus on est de fous', icon: 'crown', text: 'Un tiers d\'ennemis en plus à chaque vague.', more: 0.25, crowd: 1 },
  verre: { name: 'Cœurs de verre', icon: 'heart', text: 'Tu as 2 cœurs de moins à chaque niveau.', more: 0.25, hearts: -2 },
  unique: { name: 'Chacun sa place', icon: 'team', text: 'Tu ne peux poser chaque héros qu\'une seule fois.', more: 0.3, team: true, alone: 1 },
  brume: { name: 'Brume', icon: 'rng', text: 'La RNG de tes héros baisse de 15 %.', more: 0.2, range: -0.15 },
  noir: { name: 'Lanterne éteinte', icon: 'lantern', text: 'Ta lanterne n\'attaque plus.', more: 0.15, dark: 1 },
};

// Les bougies magiques. Pour l'instant, seules celles qui ont `won` se gagnent : la glace, en battant la dernière Longue Nuit. Une seule tient dans la lanterne, et elle ne marche que dans le World Rush. hits : l'effet demande `hits` boules sur le même ennemi
export const CANDLES = {
  givre: { name: 'Bougie de glace', color: '#8fdcff', won: 'givre', text: 'Un ennemi touché par 3 boules gèle pendant 1 s. Pas plus d\'une fois toutes les 8 s sur le même ennemi.', hits: 3 },
};

// Les 8 biomes de la montagne du World Rush, du pied au sommet. Un biome = 5 niveaux, puis un village.
// top : le sol, high : les hauteurs, side : les parois, n : densité du décor, props : [objet de decor.js, poids], glow : lueur (lave, cristaux)
export const BIOMES = [
  { id: 'prairie', name: 'Prairie du bas', top: [104, 178, 80], high: [128, 194, 92], side: [96, 72, 52], path: [186, 146, 94], flowers: true, n: 0.34, props: [['arbre', 5], ['fleurs', 5], ['foinDore', 1], ['panneauBois', 1]] },
  { id: 'foret', name: 'Forêt noire', top: [52, 116, 66], high: [40, 96, 58], side: [74, 58, 50], path: [150, 116, 78], n: 0.62, props: [['geant', 5], ['arbre', 6], ['souche', 1], ['fougere', 3]] },
  { id: 'marais', name: 'Marais aux champignons', top: [92, 88, 128], high: [126, 98, 158], side: [58, 48, 84], path: [156, 132, 150], n: 0.46, props: [['champi', 5], ['champiBleu', 4], ['fougere', 3], ['roseaux', 2]] },
  { id: 'canyon', name: 'Canyon rouge', top: [214, 130, 74], high: [236, 164, 100], side: [160, 74, 50], path: [240, 200, 142], n: 0.3, props: [['cactus', 5], ['arche', 1], ['piton', 3], ['os', 1]] },
  { id: 'lave', name: 'Terres de lave', top: [70, 60, 72], high: [92, 74, 82], side: [46, 36, 48], path: [138, 112, 104], glow: [255, 122, 40], n: 0.34, props: [['braise', 4], ['obsidienne', 4], ['volcan', 1]] },
  { id: 'roche', name: 'Pierriers', top: [138, 144, 162], high: [176, 182, 200], side: [90, 94, 112], path: [186, 170, 146], n: 0.3, props: [['rocher', 5], ['menhir', 3], ['sapin', 2]] },
  { id: 'neige', name: 'Neiges éternelles', top: [232, 240, 252], high: [250, 253, 255], side: [160, 178, 212], path: [204, 190, 172], n: 0.34, props: [['sapinBlanc', 6], ['cristal', 2], ['rocher', 1], ['bonhomme', 1]] },
  { id: 'cristal', name: 'Cimes de cristal', top: [174, 156, 236], high: [214, 200, 255], side: [104, 84, 182], path: [240, 228, 255], glow: [226, 160, 255], n: 0.36, props: [['cristalRose', 5], ['cristal', 3], ['etoile', 1]] },
];
export const PER_MOUNTAIN = 50; // niveaux pour atteindre un sommet
export const VILLAGE_EVERY = 5;
export const VILLAGES = ['Brindille', 'Trois-Sapins', 'Gué-Perdu', 'Pierre-Fendue', 'Haut-Perché', 'Vieille-Braise', 'Bec-de-Vent', 'Croûte-Blanche', 'Dernier-Feu', 'Sommet'];
export const biomeAt = (level) => Math.floor((((level - 1) % PER_MOUNTAIN) / PER_MOUNTAIN) * BIOMES.length); // les mêmes bandes que sur la montagne
// la dernière Longue Nuit attend toujours au même endroit, juste sous le sommet : la brume au niveau 45, la Reine au niveau 50, le sommet
export const LAST = 46;
export const placeOf = (level) => ((level - 1) % PER_MOUNTAIN) + 1; // le niveau, compté depuis le pied de sa montagne

// Mode histoire : un Monde = une ligne de parties jusqu'au boss
export const WORLDS = [{
  name: 'Le Col d\'Hivernale', event: 'givre', unit: 'hivernelle', part: 'cristal', look: 0, sky: 'givre',
  // node : le camp de la montagne où se joue le World Stage
  // les World Stages reprennent les 5 derniers camps de l'histoire, fortifiés
  stages: [{ name: 'La forêt engloutie', node: 6, text: 'La neige a recouvert toute la forêt.' }, { name: 'Le lac hurlant', node: 7, text: 'La horde traverse le lac gelé.' }, { name: 'Le refuge hanté', village: true, node: 8, text: 'Les ennemis se sont installés dans le refuge.' }, { name: 'La dernière crête', node: 9, text: 'L\'armée de la Reine des Glaces garde le chemin du trône.' }, { name: 'Le trône de la Reine des Glaces', node: 10, waves: 3, boss: 'hivernale', text: 'La Reine des Glaces t\'attend au sommet, en pleine tempête.' }],
  stops: [
    { name: 'Le ponton', text: 'Tu attaches ta barque au ponton. Le sentier commence ici.' }, { name: 'Les barrières', village: true, text: 'Les villageois ont barré le chemin avant de partir.' }, { name: 'Première gelée', text: 'L\'herbe a gelé pendant la nuit.' }, { name: 'Le pont suspendu', text: 'Le pont est vieux, mais il tient encore.' }, { name: 'Vieux Roc', text: 'Un colosse de pierre barre la route.', boss: 'roc' },
    { name: 'La forêt blanche', text: 'Il neige depuis des jours sur la forêt.' }, { name: 'Le lac pris', text: 'Le lac a gelé. Tu peux le traverser à pied, et les ennemis aussi.' }, { name: 'Le refuge vide', village: true, text: 'Le feu est encore chaud, mais il n\'y a plus personne.' }, { name: 'La crête', text: 'Des traces de pas montent vers le sommet.' }, { name: 'La Reine des Glaces', text: 'Elle est assise sur son trône, tout en haut.', boss: 'hivernale' },
  ],
}];
export const STORY_EVENT_FROM = 3; // l'event commence à cette partie
export const STAGES = 5; // World Stages : le World Event en entier, en 5 niveaux de plus en plus durs. Le World Boss attend au dernier
export const HARSH_FROM = 3; // à partir de ce World Stage, le World Event frappe plus fort et la musique prend son instrument
export const STAGE_FROM = 10; // ils s'ouvrent quand toute l'histoire du monde est finie
