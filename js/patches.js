// Historique des versions, de la plus récente à la plus ancienne.
//   X.0.0  grosse mise à jour   1.X.0  petit ajout   1.0.X  bugs seulement
//   Bug corrigé : monter `version` de la première entrée et ajouter { in: '0.1.1', text } en tête de ses `fixes`. Le patchnote ne s'ouvre pas tout seul, le bouton montre une pastille.
//   Retouches qui viennent de la dernière mise à jour (petits changements et bugs) : monter `version` de la première entrée et ajouter { version: '0.7.1', items: [...] } en tête de ses `small`. Elles s'écrivent en bas de sa note, sans nouvelle page.
//   Ajout ou grosse mise à jour : nouvelle entrée en tête. Le patchnote s'ouvre tout seul au premier lancement.
//   Retouche trop petite : réécrire la phrase concernée, sans nouvelle ligne.
// stars : les vedettes debout sur la crête. { hero, form }, { foe } ou { ico }, puis name et text.
export const PATCHES = [
  { version: '1.5.4', date: '2 janvier 2027', name: 'Les profils', theme: { sky: ['#1b1650', '#7a6fe0'], land: '#dfe6fb', shade: '#5a5aa8', color: '#ffcf40' },
    stars: [
      { ico: 'star', color: '#ffcf40', name: 'Ton profil', text: 'Ton héros en photo, ton équipe préférée, un titre et un fond. Le bouton est à l\'accueil.' },
    ],
    news: [
      'Un profil à ton image : ton héros préféré en photo, et cinq héros à montrer.',
      'Des titres et des fonds animés à gagner en jouant.',
      'Relie ton compte Discord, en bas de l\'onglet Amis, pour recevoir le rôle « Vérifié » sur le serveur.',
      'Ajoute tes amis avec un code ou un lien, et regarde leur profil.',
    ], better: [], fixes: [], small: [
      { version: '1.5.4', items: [
        'Le jeu ouvert dans deux onglets ne peut plus effacer ta progression : un seul onglet joue à la fois.',
        'Le jeu te prévient si ton navigateur ne garde pas ta partie.',
        'L\'onglet Amis s\'affiche toujours, même si le profil d\'un ami est abîmé.',
        'Un ami qui n\'a pas pu être ajouté faute de réseau garde son code dans la case.',
        'Un lien d\'ami ou de connexion marche aussi quand le jeu est déjà ouvert.',
        'Un code mal recopié a son propre message.',
        '« Reprendre mon équipe d\'avant » rend toujours la bonne équipe, même après deux défis.',
        'Sur petit téléphone, « Retirer » ne cache plus le dernier héros d\'un ami.'] },
      { version: '1.5.3', items: [
        'La fenêtre du profil garde la même taille dans tous les onglets.',
        'Dans l\'onglet Équipe du profil, les héros prennent moins de place et le texte est plus clair.',
        'Chaque titre et chaque fond dit comment il se débloque. Petite lanterne et Premiers sapins se gagnent maintenant en jouant.',
        'Les messages partagés sur Discord ont leurs propres images.',
      ] },
      { version: '1.5.2', items: [
        'Dans l\'Équipe, la fiche d\'un héros défile à l\'intérieur de son cadre, avec un fondu en haut et en bas.',
        'Changer de héros ne laisse plus voir ses passifs sous la fiche pendant un instant.',
      ] },
      { version: '1.5.1', items: [
        'Partage ton profil, ton record ou un héros sur le serveur Discord, une fois ton compte relié.',
        'Le bouton du salon verify, sur Discord, donne un code à entrer dans l\'onglet Amis.',
      ] },
    ] },
  { version: '1.4.3', date: '26 décembre 2026', name: 'La flamme bleue', theme: { sky: ['#141a44', '#5fa8e0'], land: '#cfe3f5', shade: '#5a6fa8', color: '#8fdcff' },
    stars: [
      { ico: 'b_givre', color: '#8fdcff', name: 'La flamme bleue', text: 'Quand la Reine tombe, la glace de ta lanterne éclate. Regarde bien la flamme.' },
    ],
    news: [
      'Quand la Reine tombe à la fin de la dernière Longue Nuit, la glace de ta lanterne éclate, et sa flamme devient bleue.',
      'Barnabé, un villageois un peu sorcier, vient te voir au village après ta première bougie magique. Il te montre son effet sur un mannequin.',
      'Finis le tutoriel pour gagner 500 gemmes et Pécule. Si tu l\'as déjà fait, tu peux le refaire depuis l\'Aide.',
    ],
    better: [
      'La caméra est bien plus loin dans les villages.',
      'La brume de la Longue Nuit entoure le pied de la montagne et tourne avec elle.',
      'Ta première bougie s\'allume toute seule, et la flamme de ta lanterne prend sa couleur.',
    ], fixes: [
      { in: '1.3.0', text: 'Dans le menu et sur la montagne, ton personnage passe derrière les nuages qui sont devant lui.' },
    ], small: [
      { version: '1.4.3', items: ['La bannière est un peu moins haute.'] },
      { version: '1.4.2', items: [
        'Sur l\'écran Jouer, les deux montagnes se voient en entier, à la même taille, et elles ne bougent plus quand la souris passe sur les boutons du haut.',
        'Passe la souris sur tes ressources, en haut à gauche, pour savoir à quoi elles servent.',
        'Un clic sur un artéfact ouvre la liste des endroits où le trouver. La petite bulle ne cache plus le reste de la page.',
        'Un bouton Quitter dans le menu principal.',
        'En combat, tes vies et tes modifieurs ont échangé leur place.',
        'La bannière est au milieu de l\'écran, et plus grande sur un grand écran.',
        'La montagne de l\'histoire ne tremble plus quand tu zoomes, et ton personnage non plus quand il marche.',
        'Une page ouverte assombrit aussi la barre du haut.',
        'Dans la tente d\'un village, une fenêtre se referme en cliquant à côté, et la fiche reste là où tu étais.',
        'Le tutoriel ne se bloque plus si ton héros est sorti de l\'écran.',
        'Quitter un combat déjà terminé donne bien son résultat.'] },
      { version: '1.4.1', items: ['Les attaques d\'Hivernelle sont bien plus discrètes à l\'écran. Ses dégâts et sa portée ne changent pas.'] },
    ] },
  { version: '1.3.0', date: '26 décembre 2026', name: 'La Soupe du soir', theme: { sky: ['#1d1638', '#e07a4a'], land: '#8fae62', shade: '#4a3f4a', color: '#ffb35a' },
    stars: [
      { ico: 'heart', color: '#ffb35a', name: 'La Soupe du soir', text: 'Au village, chaque bol cache une carte. Tu n\'en bois qu\'un.' },
    ],
    news: [
      'Les cartes du World Rush et la Soupe du soir ne font plus qu\'un. À chaque village, la marmite te propose quatre cartes, et tu en choisis une.',
      'Au village après le niveau 50, les habitants te remercient. À la sortie, tu choisis : continuer plus haut, ou repartir du niveau 1.',
      'Passe la souris sur un équipement porté pour voir ses stats et ses passifs. Un équipement Mythique dit à quel héros il est réservé.',
    ],
    better: [
      'Les bols de soupe sont devenus des cartes. Il y en a toujours deux parmi les quatre, avec un autre bonus et un malus.',
      'Tu choisis aussi ta carte de départ parmi quatre. Il n\'y a plus de choix au milieu de la montée.',
      'Bras lourds et Vent dans le dos sont un peu plus forts, car tu prends moins de cartes en tout.',
      'Si tu quittes le village sans boire ta soupe, le choix s\'ouvre avant de repartir.',
      'Une run déjà commencée garde ses cartes et ses bols.',
      'Les sous-titres sont bien plus petits.',
    ], fixes: [
      { in: '1.2.1', text: 'La scène à la fin du niveau 50 se joue à vitesse normale, même si le combat était en ×2 ou ×3. On a le temps de lire.' },
      { in: '1.2.1', text: 'Un panneau ouvert ne cache plus les sous-titres.' },
    ], small: [] },
  { version: '1.2.6', date: '25 décembre 2026', name: 'La vie au village', theme: { sky: ['#2a1a4a', '#e8925a'], land: '#a9c46a', shade: '#5a4a4a', color: '#ffb35a' },
    stars: [
      { ico: 'team', color: '#ffb35a', name: 'Ton équipe au village', text: 'Tes héros se promènent, se saluent et se courent après.' },
      { ico: 'rush', color: '#7ee06a', name: 'Les habitants', text: 'Va les voir devant leur maison. Ils ont des choses à raconter.' },
    ],
    news: [
      'Dans les villages du World Rush, tes héros se promènent partout et jouent entre eux. Tu peux les toucher pour leur dire bonjour.',
      'Des habitants t\'attendent devant leur maison. Ils connaissent la montagne, et parfois aussi tes héros.',
      'Un menu Modifieurs montre toutes les cartes et tous les bols de soupe de ta run. Il s\'ouvre au village, devant la montagne et en combat.',
    ],
    better: [
      'La tente des héros est refaite : tout tient à l\'écran, ton équipe reste en haut, et une croix permet d\'en sortir.',
      'On entre au village par la droite, et on repart par la gauche.',
      'Devant la montagne du World Rush, tu peux la faire tourner, reculer jusqu\'à la voir en entier, et le zoom va droit sur ton personnage.',
      'L\'attaque tout autour d\'Hivernelle gèle le sol et fait sortir des pics de glace.',
      'La dernière Longue Nuit s\'annonce au niveau 45, commence au niveau 46, et la Reine attend au sommet, au niveau 50.',
      'Un nouvel ennemi rapide, le Lièvre, remplace le Cabri.',
    ], fixes: [
      { in: '1.1.0', text: 'On ne voit plus le ciel entre les blocs du terrain.' },
    ], small: [
      { version: '1.2.6', items: ['Les villageois parlent en sous-titres : on voit tout le village pendant qu\'ils parlent.'] },
      { version: '1.2.5', items: ['En combat, la case des Éclats garde toujours la même taille.'] },
      { version: '1.2.4', items: ['Azimut ne pose plus de brûlure. Ses DMG montent pour qu\'il garde la même force.'] },
      { version: '1.2.3', items: [
        'Aucun World Event ne vient pendant une quête d\'Azimut. S\'il y en a un dans ta run en ce moment, il s\'en va et ta run continue.',
        'Pendant l\'arrivée de la Reine, le texte se lit bien sur téléphone.',
      ] },
      { version: '1.2.2', items: [
        'Sur téléphone, un seul joystick apparaît à la fois, et il ne reste plus à l\'écran.',
        'Sur téléphone en portrait, la caméra du village est plus proche.',
      ] },
      { version: '1.2.1', items: [
        'La dernière Longue Nuit a sa scène de fin : la Reine te parle, puis laisse tomber sa couronne.',
        'La montagne tremble quand le château de la Reine en sort, et elle arrive avec sa propre musique.',
        'Dans les scènes, les paroles s\'écrivent en sous-titres, avec le visage de celui qui parle.',
        'En combat, les vagues sont au milieu et le World Event est à côté des Éclats.',
        'La fenêtre du niveau du World Rush est plus claire.',
        'Sur la montagne, ton personnage grandit avec le décor et rien ne le cache.',
        'Au village, les maisons sont plus grandes, ton équipe se disperse, et les habitants se promènent et t\'appellent de plus loin.',
        'Le jour et la nuit passent plus vite.',
      ] },
    ] },
  { version: '1.1.0', date: '25 décembre 2026', name: 'Les cartes de la montagne', theme: { sky: ['#1a1f4f', '#7a6ad0'], land: '#8fbf6a', shade: '#4a5a4a', color: '#7ee06a' },
    stars: [
      { ico: 'rush', color: '#7ee06a', name: 'Une carte parmi trois', text: 'Au World Rush, chaque run prend une tournure différente.' },
      { ico: 'lantern', color: '#8fdcff', name: 'La Bougie de glace', text: 'La Reine la laisse derrière elle, au niveau 50.' },
    ],
    news: [
      'Au départ du World Rush, puis régulièrement en montant, tu choisis une carte parmi trois. Elle dure jusqu\'à la fin de la run.',
      'Un bonus t\'aide. Un malus rend le jeu plus dur, mais chaque niveau rapporte plus d\'or, de gemmes et d\'expérience.',
      'La Bougie de glace se met dans ta lanterne : 3 boules sur le même ennemi le gèlent un instant. Bats la Reine à la dernière Longue Nuit pour la gagner.',
    ],
    better: [
      'La dernière Longue Nuit, du niveau 46 au niveau 50, est moins dure. Une équipe de Mythiques peut la battre sans que tous aient fini d\'évoluer.',
      'À la fin de cette nuit, face à la Reine, tu commences avec 200 Éclats de plus.',
      'La montée du niveau 36 au niveau 50 est un peu plus douce.',
    ], fixes: [], small: [] },
  { version: '1.0.3', date: '25 décembre 2026', name: 'La montagne au complet', theme: { sky: ['#1b2f6a', '#8fc4f0'], land: '#9fd07a', shade: '#4d6b4a', color: '#8fdcff' },
    stars: [
      { foe: 'hivernale', color: '#8fdcff', name: 'La Longue Nuit', text: 'Le World Event est refait, de la brume qui l\'annonce jusqu\'au départ de la Reine.' },
      { ico: 'team', color: '#ffcf40', name: 'Les équipements', text: 'Tête, torse et bottes, du Commun au Légendaire.' },
      { ico: 'rush', color: '#7ee06a', name: '50 niveaux', text: 'La montagne du World Rush est plus haute, avec deux nouveaux villages.' },
    ],
    news: [
      'Les équipements arrivent. Les mini-boss du World Rush en laissent tomber, et certains ne se trouvent que dans certaines régions de la montagne.',
      'Cinq séries d\'équipement, chacune avec son style. Les pièces légendaires ont un passif.',
      'La Longue Nuit : une brume l\'annonce un niveau avant, puis la montagne gèle sous tes yeux. Un Garde des Glaces t\'attend au 3e niveau, et la Reine descend au 5e.',
      'Quand la Reine tombe, la glace fond autour d\'elle. Puis tu retrouves la montagne, et tu regardes la Longue Nuit s\'en aller. Les pentes qu\'elle a touchées gardent des traces de glace.',
      'Du niveau 46 au niveau 50, une dernière Longue Nuit t\'attend toujours. C\'est la plus dure, et la seule où la Reine laisse la Couronne des Glaces, pour Hivernelle.',
      'Le World Rush compte 50 niveaux. Gué-Perdu et Vieille-Braise sont les deux nouveaux villages.',
      'Si tu perds au World Rush, tu peux revenir au dernier village au lieu de tout recommencer. Les niveaux déjà battus ne donnent plus rien tant que tu n\'es pas remonté au niveau perdu.',
      'Le jour, la nuit, la pluie et la neige se suivent sur la montagne. Après la pluie, cherche l\'arc-en-ciel.',
      'En combat, tes actifs sont réunis dans un panneau. Passe la souris dessus pour lire leur effet.',
    ],
    better: [
      'La brûlure se cumule jusqu\'à 5 marques. À 5, le feu saute sur l\'ennemi le plus proche.',
      'Plus tu montes dans le World Rush, plus les World Events sont durs.',
      'La Reine et ton personnage sont nets sur le menu et sur la montagne.',
      'Au World Rush, la fenêtre du niveau prend beaucoup moins de place, et la caméra te suit quand tu choisis d\'où partir.',
      'Une flèche montre la Soupe du soir au village.',
      'Les arbres enneigés sont plus détaillés.',
      'Les descriptions des héros, des niveaux et des artéfacts sont réécrites.',
      'Les Légendaires gagnent un peu moins de DMG en évoluant.',
      'Des bouquetins se promènent parfois sur les pentes du World Rush.',
    ],
    fixes: [
      { in: '0.11.0', text: 'La lanterne gelée est du bon côté de ton personnage.' },
      { in: '0.11.0', text: 'La fenêtre de fin de run se ferme quand tu lances une nouvelle run.' },
    ], small: [{ version: '1.0.3', items: ['Le Désert qui tourne : aucun World Event ne vient pendant toute la quête, et les ennemis ont leur vie normale.'] }, { version: '1.0.1', items: ['Le Désert qui tourne : si le Maître de la Rotation te bat, tu peux le retenter tout de suite.'] }] },
  { version: '0.11.11', date: '25 décembre 2026', name: 'Tout sur une page', theme: { sky: ['#241a4a', '#b06a8c'], land: '#8fbf6a', shade: '#4a5a4a', color: '#ffcf40' },
    stars: [
      { ico: 'team', color: '#8fdcff', name: 'La page Équipe', text: 'Niveaux, évolutions, stats et traits sont maintenant sur la fiche du héros.' },
      { ico: 'summon', color: '#e07ad0', name: 'Invocation', text: 'Un seul bouton : clique pendant l\'animation pour tout voir, puis continue.' },
      { hero: 'pecule', form: 2, color: '#7ee06a', name: 'Personnages Trésor', text: 'C\'est le nouveau nom des personnages Argent.' },
    ],
    news: [
      'La page Équipe remplace la page Upgrade. Le bouton pour monter de niveau est juste sous le nom du héros.',
      'Pendant une invocation, un clic n\'importe où montre tous les héros d\'un coup.',
    ],
    better: [
      'Le potentiel des personnages Trésor compte un tout petit peu dans ce qu\'ils rapportent : plus la lettre est haute, plus ils donnent.',
      'La jauge de la World Unit ne s\'affiche plus que sur le World Stage 5, là où on peut l\'obtenir.',
      'Le cadenas est redessiné, et la fiche des héros est plus compacte.',
      'Le menu Unités, en combat, n\'est plus en test.',
      'Un héros givré ne peut plus être amélioré tant que tu ne l\'as pas libéré. Son portrait est pris dans la glace.',
    ], fixes: [
      { in: '0.10.21', text: 'La fenêtre « Nouvelle version » ne revient plus en boucle.' },
      { in: '0.10.21', text: 'Une carte ou un bouton ne saute plus sans arrêt quand la souris est posée sur son bord.' },
    ], small: [{ version: '0.11.11', items: ['Pécule est plus petit.'] }, { version: '0.11.10', items: ['Azimut et Narwenn sont bien au centre de l\'endroit où tu les poses.'] }, { version: '0.11.9', items: ['Tu peux garder deux stats à la fois pendant un reroll. Chaque stat gardée coûte un Cube de verrou.'] }, { version: '0.11.8', items: ['Le World Rush se durcit sur la durée, à partir du niveau 9.', 'Les traits sont à peu près deux fois moins forts, sauf Élu du Monde.', 'Quand un personnage très rare tombe à la fin d\'un niveau, il arrive dans sa propre cinématique, avant le butin.', 'Un nouveau son pour les Mythiques et les World Units.'] }, { version: '0.11.7', items: ['En combat, le zoom de la molette reste le même d\'un niveau à l\'autre.'] }, { version: '0.11.6', items: ['Des bouquetins se promènent parfois sur les pentes du World Rush.'] }, { version: '0.11.5', items: ['En combat sur PC, la touche F ouvre et ferme le menu Unités. Les actifs se lancent maintenant avec G et H.'] }, { version: '0.11.4', items: ['En vitesse ×2 ou ×3, la fin d\'un niveau montre aussi le temps que tu as vraiment passé, sous la durée.'] }, { version: '0.11.3', items: ['Change d\'appareil sans perdre ta partie : dans Aide, « Copier ma partie » donne un code bien plus court, et « Coller une partie » marche partout.', 'Une fois le World Stage 5 réussi, Hivernale lâche un Sceau Mythique 15 fois sur 100, au lieu de 25.'] }, { version: '0.11.2', items: ['Sur les cartes de la page Équipe, le niveau est encadré, avec les lettres de DMG, SPA et RNG dessous.'] }, { version: '0.11.1', items: ['Le 25 décembre, de 16h à 17h heure de Paris, Azimut est à l\'honneur de la bannière. Les chances ne changent pas.'] }] },
  { version: '0.10.21', date: '24 décembre 2026', name: 'Le Vaste Monde', theme: { sky: ['#1b2a5c', '#6a7fd0'], land: '#9fd07a', shade: '#4d6b4a', color: '#8fdcff' },
    stars: [
      { hero: 'isarn', form: 2, color: '#8fdcff', name: 'Le moment venu', text: 'Quand un héros évolue, une petite scène lui est consacrée, avec sa musique.' },
      { hero: 'tison', form: 1, color: '#ff9a4a', name: 'Chacun chez soi', text: 'Le décor de la scène dépend de l\'histoire du héros : la neige, le désert, ou la prairie.' },
      { hero: 'pecule', form: 2, color: '#7ee06a', name: 'Un monde sans bord', text: 'Autour des niveaux, la montagne continue. Regarde en bas : il y a même une rivière.' },
    ],
    news: [
      'Une cinématique d\'évolution, avec sa musique, ses sons et un décor selon le héros. Touche l\'écran pour la passer.',
      'Un vrai décor autour des niveaux : des terrasses, des forêts, une cascade et une rivière, à la place du vide.',
      'World Rush : la caméra se rapproche de toi, et ton personnage est à l\'échelle des maisons. Le sentier a ses lanternes et ses fleurs, et les villages sont habités.',
    ],
    better: [
      'Les terrains de combat sont plus détaillés : herbes, pierres, champignons, braises ou congères selon le lieu.',
      'En combat sur téléphone, la fiche d\'un héros est toute petite et laisse voir sa portée. Le bouton « Fiche » montre le reste.',
      'Les niveaux ont 10 vagues courtes, et les gemmes, les dés et les cristaux de trait ont chacun leur rôle.',
      'Une quête finie donne 100 gemmes, et le coffre des trois quêtes en donne 500, avec de quoi relancer stats et traits.',
      'Sur téléphone, les pages défilent seulement de haut en bas, et un appui long prend un héros de la réserve.',
    ], fixes: [
      { in: '0.10.0', text: 'Sur téléphone, la fiche d\'un héros s\'ouvrait parfois trop bas, avec le portrait coupé.' },
    ], small: [{ version: '0.10.21', items: ['Azimut est plus petit et plus simple à sa première forme, comme les autres héros.'] }, { version: '0.10.20', items: [
      'World Rush : bats le niveau 40, tout en haut de la montagne, pour gagner 1500 gemmes. Chaque nouveau sommet les donne une fois.',
      'Le World Event de l\'Éclipse est en pause. Il reviendra plus tard.',
      'Azimut a un nouveau dessin à sa première forme : à genoux, la main tendue.'] }, { version: '0.10.19', items: [
      'Hivernelle change d\'attaque à chaque forme, et encore une fois au rang 3 en combat. Ses passifs sont nouveaux, et elle gagne un actif : Glaciation.',
      'Nouveaux dessins pour les deux évolutions d\'Hivernelle.'] }, { version: '0.10.18', items: ['Le menu « Unités » s\'ouvre avec un petit effet de rebond et un son.'] }, { version: '0.10.17', items: ['Le bouton « Unités » est plus grand, et il se transforme en menu sur place quand tu le touches.'] }, { version: '0.10.16', items: [
      'Sur téléphone, le manche de déplacement n\'apparaît plus quand tu poses un héros.',
      'En paysage et sur ordinateur, « Unités » s\'ouvre en bas à droite.'] }, { version: '0.10.15', items: [
      'Les World Boss donnent 80 gemmes, et 100 dans les World Stages. La première victoire donne toujours le double.',
      'En combat, la caméra est plus proche, et le compte à rebours du départ ne décale plus la barre du haut.',
      'En test : « Auto » s\'active héros par héros, sur sa fiche ou dans « Unités ». Cette liste est aussi plus petite.'] }, { version: '0.10.14', items: [
      'En test : en combat, « Unités » montre tous tes héros posés et les améliore d\'un coup.',
      'Ta lanterne fait 10 fois moins de dégâts aux boss et aux mini-boss.',
      'Sur téléphone, un héros posé n\'est plus sélectionné : ton doigt marche aussitôt. Toucher à côté d\'une fenêtre la ferme, et tu marches avec le même doigt.'] }, { version: '0.10.13', items: [
      'Sur téléphone, écarte deux doigts pour zoomer sur la montagne : à l\'accueil, dans l\'Histoire, les World Stages et le World Rush.'] }, { version: '0.10.12', items: [
      'Sur téléphone, les deux montagnes du choix de mode sont entières et centrées, et « Abandonner ma run » ne cache plus « Menu ».',
      'Sur téléphone, la carte de l\'Histoire montre les 10 niveaux d\'un coup, sans rien par-dessus.',
      'Les icônes de traits sont plus petites.'] }, { version: '0.10.11', items: [
      'Un tutoriel te fait visiter le jeu, puis t\'accompagne dans un premier combat. Tu peux le passer, ou le revoir depuis l\'aide, en haut du menu.',
      '« Copier ma partie » est maintenant dans l\'aide, et plus dans la fenêtre du son.'] }, { version: '0.10.10', items: [
      'Pendant un combat, une petite étiquette en haut de l\'écran dit dans quel niveau tu es.'] }, { version: '0.10.9', items: [
      'Chaque niveau se termine par un mini boss : un ennemi plus gros, avec beaucoup de vie. S\'il passe, tu perds 3 vies. Les niveaux qui ont déjà un boss gardent le leur.'] }, { version: '0.10.8', items: [
      'Le jeu a une nouvelle icône d\'écran d\'accueil : ton personnage et sa lanterne, devant la montagne.',
      'Sur iPhone, dans l\'app de l\'écran d\'accueil, le bouton du son permet aussi de copier ta partie.'] }, { version: '0.10.3', items: [
      'Ouvert depuis l\'écran d\'accueil d\'un iPhone, le jeu doit maintenant remplir tout l\'écran, et les fenêtres ne passent plus sous l\'heure ni sous la barre du bas.'] }, { version: '0.10.2', items: [
      'Tu as 5 vies par niveau, partout. Un boss qui passe ta porte les prend toutes d\'un coup, et met fin à la run dans le World Rush. Tes vies reviennent au niveau suivant.',
      'Sur téléphone, une fenêtre te montre comment ajouter le jeu à ton écran d\'accueil, pour y jouer en plein écran.',
      'Les niveaux « Village » ont de vraies rangées de maisons, juste à côté de la piste.',
      'Chaque trait a son icône, visible sur la carte du héros. Vif et Tempête partagent la même, dans une autre couleur, tout comme Costaud et Titan.',
      'Un héros invoqué a maintenant 1 % de chance d\'arriver avec un trait. Les cristaux de trait en donnent toujours un, et tes héros gardent les leurs.'] }, { version: '0.10.1', items: [
      'La Longue Nuit est bien plus simple : de temps en temps, un héros gèle, et tu marches sur lui pour le dégeler. Plus tu avances, plus il en gèle. L\'emprise et l\'offrande ont disparu de cet event.',
      'Les torches d\'Hivernale changent de place à chaque fois, et restent loin les unes des autres.',
      'Le monde de glace a une vingtaine de nouveaux décors : bouleaux, sapins, igloo, village, vieux navire… Ils sont placés autrement à chaque niveau.',
      'Une victoire et une défaite ont chacune leur jingle.',
      'Sur téléphone, un bouton met le jeu en plein écran. Sur iPhone, il t\'explique comment faire et te laisse emporter ta partie.',
      'Les sceaux d\'event sont plus rares : ils tombent seulement dans les niveaux « Village », et plus souvent dans celui des World Stages.'] }] },
  { version: '0.9.6', date: '24 décembre 2026', name: 'Les Quêtes', theme: { sky: ['#123044', '#3f8f7a'], land: '#a9e08a', shade: '#2f6b4a', color: '#7ee06a' },
    stars: [
      { hero: 'coffrin', form: 1, color: '#ffcf40', name: 'Le coffre du jour', text: 'Finis tes trois quêtes, et Coffrin ouvre son couvercle. Il recommence chaque nuit, à minuit.' },
      { foe: 'pecheur', color: '#7ff0ff', name: 'Le vieux pêcheur', text: 'Il sort peu de sa cabane. Il faut croire qu\'il choisit à qui il parle.' },
      { hero: 'mousse', form: 1, color: '#7ee06a', name: 'Dans ta poche', text: 'Le jeu s\'adapte au téléphone, debout ou couché.' },
    ],
    news: [
      'Un onglet Quêtes : trois quêtes par jour, qui rapportent des gemmes, puis un coffre quand elles sont finies.',
      'Les Défis ont maintenant leur place à côté des quêtes.',
      'Le jeu se met à jour tout seul, sans interrompre un combat.',
    ],
    better: [
      'Sur téléphone, la fiche d\'un héros s\'ouvre par-dessus la page, et les menus tiennent sur l\'écran.',
      'Téléphone couché : les menus passent sur le côté.',
      'Tu peux ajouter le jeu à ton écran d\'accueil, il s\'ouvre en plein écran.',
    ], fixes: [], small: [{ version: '0.9.6', items: ['En combat sur téléphone, toucher un héros ouvre une petite fiche en bas de l\'écran : sa portée reste visible. Le bouton « Fiche » montre tout le reste.'] }, { version: '0.9.5', items: ['Sur mobile, les pages défilent seulement de haut en bas. Appuie longtemps sur un héros de la réserve pour le glisser dans l\'équipe.'] }, { version: '0.9.4', items: ['Ce soir, jusqu\'à 22h heure de Paris, Azimut et Pécule sont à l\'honneur de la bannière. Les chances ne changent pas.'] }, { version: '0.9.3', items: ['Les gemmes servent à invoquer. Un dé relance les stats, et un nouvel objet, le cristal de trait, relance le trait. Tu reçois autant de cristaux que tu avais de dés, et au moins 3.', 'Chaque quête du jour donne 100 gemmes. Le coffre en donne 500, avec 500 or, 5 dés, 5 cristaux de trait et 2 cubes de verrou.', 'Chaque niveau gagné donne plus de gemmes : 40, puis 80 contre un mini-boss et 150 contre un World Boss. La première victoire double la mise.', 'Les World Stages donnent 20 gemmes de plus, et parfois des dés, des cristaux de trait ou un cube de verrou.'] }, { version: '0.9.2', items: ['Chaque niveau a maintenant 10 vagues courtes : compte environ 3 minutes en vitesse ×2. Les ennemis se renforcent de vague en vague, et le boss attend à la dernière.', 'Sur téléphone, la fiche du niveau est plus petite, et laisse voir la montagne.', 'Chrome sur iPhone : le mode couché a ses propres réglages, et les bords gris sont devenus sombres.'] }, { version: '0.9.1', items: ['Téléphone couché : les menus ne se superposent plus, et l\'encoche ne cache plus rien.', 'L\'invocation tient à l\'écran sans défiler, et la montagne de l\'Histoire est bien visible quand tu choisis ton mode.', 'Les quêtes et leur coffre donnent plus.', 'Les World Stages s\'ouvrent quand toute l\'histoire du monde est finie.', 'En combat, le numéro de la vague est plus grand, et la vitesse est collée au bouton Pause.', 'Téléphone debout : le patchnote est en haut à droite.'] }] },
  { version: '0.8.2', date: '24 décembre 2026', name: 'Les Défis', theme: { sky: ['#2a1636', '#d9783a'], land: '#f0ce84', shade: '#b0703a', color: '#ffcf40' },
    stars: [
      { foe: 'monture', color: '#ffb35a', name: 'Un bouquetin sauvage', text: 'On l\'a vu sur les pentes du World Rush. Il ne se laisse approcher par personne, ou presque.' },
      { foe: 'rotation', color: '#ffcf40', name: 'Le Maître de la Rotation', text: 'Quelque part, un désert tourne sans fin. Quelqu\'un t\'y attend, et il te voit venir de loin.' },
      { foe: 'hivernale', color: '#7dd3fc', name: 'La Reine a des choses à dire', text: 'Hivernale garde le silence depuis toujours. Reste à trouver à qui elle voudra bien parler.' },
    ],
    news: [
      'Les Défis : certains niveaux cachent une façon spéciale de les finir.',
      'Les artéfacts : des objets rares pour l\'évolution des Mythiques et de la World Unit. Ils sont dans ton Sac.',
      'Survole un matériau d\'évolution pour savoir où le trouver. Pour les plus rares, tu n\'auras qu\'un indice.',
      'Un vieux pêcheur s\'est installé au pied de la montagne de l\'histoire.',
    ],
    better: [
      'Azimut attaque moins vite au pistolet : toutes les 2,8 s au lieu de 2 s. Ses DMG ne changent pas.',
      'Hivernelle n\'a plus de couronne sur ses deux premières formes.',
      'Hivernelle peut aussi tomber à la partie 10 de l\'histoire (1 %). Au World Stage 5, c\'est toujours 5 %, et elle est garantie à la 30e victoire.',
    ], fixes: [], small: [{ version: '0.8.2', items: [
      'La barre de menus ne cache plus aucun bouton.',
      'La fiche d\'un héros défile toute seule, sans bouger le reste de la page.',
      'Le Maître de la Rotation a quelque chose à te dire quand il s\'arrête enfin.',
      'Le jeu se met à jour tout seul, sans interrompre un combat.',
    ] }] },
  { version: '0.7.5', date: '24 décembre 2026', name: 'Les Trois Mythiques', theme: { sky: ['#0a1838', '#3f7fc0'], land: '#eefaff', shade: '#5f9fd0', color: '#7cd0f2' },
    stars: [
      { hero: 'narwenn', form: 1, color: '#ffc93a', name: 'Narwenn, l\'enfant du lac pris', text: 'Elle pêche des poissons et les lance sur les ennemis pour les geler. À la fin, elle chevauche le sien.' },
      { hero: 'isarn', form: 2, color: '#7cd0f2', name: 'Isarn, le garde qui a déserté', text: 'Il frappe en ligne, puis en cône. Son mur de glace arrête la file jusqu\'à ce que les ennemis le cassent.' },
      { hero: 'minuit', form: 2, color: '#b79bff', name: 'Minuit, l\'horloge têtue', text: 'Chacun de ses coups se rejoue une seconde plus tard, et le douzième sonne minuit.' },
    ],
    news: ['Ces trois Mythiques passent à tour de rôle dans la bannière, avec Azimut et Célestine.', 'Chacun a trois passifs, et un actif à sa dernière évolution.'], better: [], fixes: [],
    small: [{ version: '0.7.5', items: [
      'Dans le World Rush, la caméra s\'approche de la montagne et te montre où tu en es avant de repartir.',
      'Quand tu poses un héros, une fumée dorée sort de ta lanterne pour l\'invoquer.',
      'L\'équipement est en pause : il ne tombe plus et ne compte plus en combat. Tes objets sont gardés de côté.',
    ] }, { version: '0.7.4', items: [
      'Isarn attaque en ligne, puis en cône dès sa 1re évolution. Son mur devient un actif, Muraille : il tient jusqu\'à ce que les ennemis le frappent 3 fois, puis ralentit ceux qui sont autour.',
      'Serment brisé arrive dès la 1re évolution d\'Isarn. À la dernière, son Aura glaciale ralentit et blesse les ennemis tout près de lui.',
      'Retour à minuit arrête le temps pendant 3 s : ennemis, World Boss, vagues et World Event s\'immobilisent, tes héros continuent.',
    ] }, { version: '0.7.3', items: [
      'Les actifs se lancent en cliquant sur le héros en combat, ou avec F et G. Un héros peut en avoir deux.',
      'Clique sur un héros posé : la zone que touche son attaque se dessine sur le terrain.',
      'Dans la fiche d\'un héros, clique sur une évolution pour la voir en grand. Elle reste en noir tant que tu ne l\'as pas débloquée.',
      'Les attaques ne sont plus mélangées aux passifs.',
    ] }, { version: '0.7.2', items: [
      'Narwenn change d\'attaque à chaque forme : un coup de ligne, puis un coup de ligne en zone, puis une charge en ligne droite avec son poisson.',
      'Ses trois passifs et son actif sont revus : elle pêche des poissons qui gèlent, et les ennemis gelés se brisent en mourant.',
      'Trois nouveaux dessins : l\'enfant et son seau, le seau sur la tête, puis à cheval sur son poisson, en armure de glace.',
    ] }, { version: '0.7.1', items: [
      'Nouvel objet rare, le Cube de verrou : il garde une stat pendant que tu relances les autres. Les World Boss et les World Stages en donnent.',
      'Azimut tire au pistolet, passe au Galop au rang 3 de sa 1re évolution, et charge dès la pose à la dernière. Son actif devient la Charge Dorée. Nouveaux dessins : cheveux blonds, bonnet à cornes, spirales et dorures.',
      'Célestine a trois nouveaux passifs : Lumière protectrice, Bénédiction et Jugement.',
      'Les Chamans engourdissent le héros le plus proche : il attaque plus lentement pendant 4 s.',
      'La fiche d\'un héros montre ses passifs. Survole une évolution pour voir sa puissance de base et ses passifs.',
      'Le reroll ne montre plus la couleur du résultat avant la fin.',
    ] }] },
  { version: '0.6.0', date: '24 décembre 2026', name: 'La Bande-son', theme: { sky: ['#14102e', '#4f3a9a'], land: '#dfe6ff', shade: '#7a72c8', color: '#ff9abf' },
    stars: [
      { ico: 'note', color: '#ff9abf', name: 'Chaque combat a sa musique', text: 'Le même thème, plus rapide dans les niveaux et plus menaçant dans les World Stages.' },
      { foe: 'hivernale', color: '#7dd3fc', name: 'Les World Boss', text: 'Chœur, cuivres et timbales. Dans les World Stages, leur thème se déchaîne.' },
      { foe: 'astreval', color: '#fcd34d', name: 'Un instrument par World Event', text: 'Des cloches de glace pour La Longue Nuit, un chant tremblant pour L\'Éclipse.' },
      { ico: 'tool', color: '#7ee06a', name: 'L\'Atelier des Mythiques', text: 'Un outil à part : une fiche par Mythique, avec ses passifs, son actif, le thème de ses attaques et les retouches du dessin.' },
      { ico: 'scroll', color: '#ffcf40', name: 'Le carnet d\'idées', text: 'Un document à part pour noter les idées, et celles qu\'on garde pour plus tard.' },
    ],
    news: ['Dans l\'histoire, les instruments arrivent après le Garde du niveau 5. Dans les World Stages, au niveau 3.', 'La console dev (F2) a une bibliothèque des musiques.'], better: ['À partir du World Stage 3, le blizzard gèle tes héros plus souvent, et plusieurs à la fois.', 'Les villages gardent la musique calme du camp.'], fixes: [] },
  { version: '0.5.0', date: '24 décembre 2026', name: 'Plein-Nord', theme: { sky: ['#2a0f1c', '#c0552f'], land: '#fff1d6', shade: '#b0683a', color: '#ffb26b' },
    stars: [
      { hero: 'azimut', form: 2, color: '#ff7a2f', name: 'Le premier actif', text: 'Azimut, à sa dernière évolution, fonce sur l\'ennemi le plus proche de ta base : 300 % de ses DMG pour tous ceux sur son chemin.' },
      { hero: 'celestine', form: 1, color: '#ffd84a', name: 'Évoluer débloque les passifs', text: 'Les Légendaires et les Mythiques gagnent leurs passifs au fil de leurs évolutions.' },
      { foe: 'hivernale', color: '#b98aff', name: 'Les camps fortifiés', text: 'Les World Stages prennent les 5 derniers camps de l\'histoire, avec pieux, crânes et feux violets.' },
      { ico: 'sound', color: '#ffd76a', name: 'Tes volumes', text: 'Un réglage pour la musique, un autre pour les effets.' },
    ],
    news: ['Azimut a deux nouveaux passifs : Galop fou et Élan.', 'Les actifs se lancent à droite de l\'écran, ou avec F.'],
    better: ['Les drapeaux et ton personnage font partie de la montagne : elle passe devant eux.', 'Les fenêtres World Rush et Histoire restent centrées sur leur monde.', 'La mélodie n\'a plus de guitare, et la pluie est plus douce.', 'La lanterne tape bien moins fort : deux tours de ses trois lucioles pour l\'ennemi le plus faible.'], fixes: [] },
  { version: '0.4.0', date: '24 décembre 2026', name: 'L\'Orage', theme: { sky: ['#0b0820', '#3d2a78'], land: '#8f86c9', shade: '#4a3f8a', color: '#b98aff' },
    stars: [
      { foe: 'hivernale', color: '#b98aff', name: 'L\'orage des World Stages', text: 'Il pleut sur la carte et pendant les combats. Quand un éclair tombe, le tonnerre suit.' },
      { ico: 'note', color: '#ff9abf', name: 'Une musique lofi', text: 'Plus lente, plus douce. Les World Stages et les World Events ont leur version sombre.' },
      { ico: 'rush', color: '#ffcf40', name: 'Une montagne plus calme', text: 'Des blocs plus gros, une image plus nette et une rotation bien plus lente.' },
    ],
    news: ['Survole la mécanique d\'un niveau : elle t\'explique ce qui t\'attend.', 'Chaque partie de l\'histoire a son petit texte.'],
    better: ['La fiche d\'un niveau est deux fois moins haute, avec des flèches rondes et discrètes.', 'Les boss restent sur la carte de l\'histoire, même une fois battus.', 'Un son plus menaçant quand la tempête tombe.'], fixes: [] },
  { version: '0.3.0', date: '24 décembre 2026', name: 'Le Colosse', theme: { sky: ['#1a0f3a', '#8a4fb0'], land: '#f0c8ff', shade: '#8f5fd0', color: '#e6a8ff' },
    stars: [
      { ico: 'rush', color: '#e6a8ff', name: 'La montagne géante', text: 'Huit biomes à traverser, de la prairie aux cimes de cristal. Chaque combat se joue dans son décor.' },
      { foe: 'hivernale', color: '#b98aff', name: 'Les World Stages', text: 'Le World Event tombe d\'un coup : 5 niveaux de plus en plus durs, et le World Boss au bout.' },
      { ico: 't_elu', color: '#ff8fb3', name: 'Élu du Monde', text: 'DMG +300 %, SPA −15 %, RNG +20 %, mais une seule pose. L\'élu porte la couronne.' },
      { hero: 'azimut', form: 2, color: '#ffb26b', name: 'Les passifs', text: 'Les Légendaires et les Mythiques ont leurs passifs. Les effets s\'écrivent au-dessus des têtes.' },
      { ico: 'note', color: '#ff9abf', name: 'La musique', text: 'Une musique chill, jouée en direct. Un bouton en haut à droite la coupe.' },
    ],
    news: ['Une jauge de 50 pour le Légendaire, de 200 pour le Mythique.', 'La molette zoome sur la montagne, dans les menus et en combat.', 'Vente en groupe : par rareté, ou en glissant sur les héros.', 'Vente auto dans la bannière, et un verrou pour protéger un héros.', 'Un bouton Passifs sur chaque héros.'],
    better: ['Chaque héros se pose 3 fois, 4 pour Vesper et Célestine.', 'La réserve a 100 places. Elle se trie par rareté, puis par niveau.', 'La fiche d\'un niveau a sa scène, son blason et ses flèches.', 'Les camps et les boss pas encore ouverts sont dans l\'ombre.', 'Les menus s\'ouvrent en glissant, avec de nouveaux sons.', 'Relâcher devient Vendre : tu gagnes aussi de l\'or.'], fixes: ['Certaines fenêtres s\'ouvraient par à-coups.'] },
  { version: '0.2.0', date: '24 décembre 2026', name: 'La Lanterne des Mondes', theme: { sky: ['#120a2c', '#5b3aa0'], land: '#cfd6f7', shade: '#7c74c4', color: '#ffd76a' },
    stars: [
      { ico: 'lantern', color: '#ffd76a', name: 'La Lanterne', text: 'Ses trois boules de lumière filent toutes seules sur l\'ennemi le plus proche.' },
      { hero: 'hivernelle', form: 2, color: '#5fe6ff', name: 'Les World Units', text: 'De petites versions des World Boss, à gagner au bout des World Stages. Voici Hivernelle.' },
      { hero: 'celestine', form: 2, color: '#ff4d5e', name: 'Célestine, Mythique', text: 'Son auréole vole d\'allié en allié, les bénit et brûle les ennemis sur son trajet.' },
      { hero: 'coffrin', form: 1, color: '#ffc233', name: 'Les unités d\'argent', text: 'Pécule se pose trois fois, Coffrin une seule. Tous les deux rapportent des Éclats.' },
      { ico: 'core', color: '#8fdcff', name: 'Les World Stages', text: 'L\'event de l\'histoire en bien plus dur. On y gagne les Noyaux qui font évoluer les héros.' },
    ],
    news: ['Un bouton Jouer, avec le choix entre World Rush et Histoire.', 'Nouvelles zones d\'attaque : point, cône, 180° et tout autour.', 'Survole les rangs d\'un héros en combat : tu vois leur prix total et leurs stats.', 'Nouveau trait : Fortune, qui rapporte plus d\'Éclats.', 'Console dev : Éclats à volonté en combat.'],
    better: ['Évoluer demande maintenant des Noyaux du Monde.', 'Nouvel écran de fin de partie, avec ton butin et les dégâts de chaque héros.', 'La bannière a un décor animé.', 'Cornaline attaque en cône, Aurore en demi-cercle.', 'Cliquer au sol ne fait plus marcher.'], fixes: [] },
  { version: '0.1.0', date: '24 décembre 2026', name: 'Le Col d\'Hivernale', theme: { sky: ['#0b1030', '#2f6fb0'], land: '#dcecfa', shade: '#7fb0dd', color: '#8fdcff' },
    stars: [
      { ico: 'story', color: '#ff8a5c', name: 'Une vraie montagne', text: 'Le mode histoire se joue sur une montagne de glace. Clique sur un camp pour choisir ta partie.' },
      { hero: 'aurore', form: 1, color: '#ffc233', name: 'Les bannières', text: 'Les héros à l\'honneur changent toutes les heures. Toutes les chances sont affichées.' },
      { hero: 'azimut', form: 2, color: '#ff4d5e', name: 'Azimut, premier Mythique', text: 'Son bouquetin remonte le sentier au galop et renverse toute la file.' },
      { ico: 'upgrade', color: '#c9d6ec', name: 'L\'Upgrade', text: 'Un seul endroit pour entraîner, faire évoluer et relancer tes héros.' },
    ],
    news: ['World Rush devient World Defense. World Rush reste le nom du mode infini.', 'Tu poses tes héros où tu veux, plus sur une grille.', 'Tu glisses tes héros dans l\'équipe, et tu échanges leurs places.', 'Clique sur un héros en combat : sa fiche montre ce que donne le rang suivant.', 'Tu choisis qui chaque héros vise.', 'Nouvelle rareté : Mythique.', 'Les patchnotes, en haut à droite.'],
    better: ['Toute l\'interface passe en rétro : icônes, sons et survols.', 'Les stats s\'appellent DMG, SPA et RNG. Plus le SPA est bas, plus le héros tape vite.', 'Chaque partie de l\'histoire a son décor, du ponton jusqu\'au trône d\'Hivernale.', 'La caméra est plus haute en combat.', 'La montagne du menu est plus grande et n\'a plus de camps.'], fixes: [] },
  { version: '0.0.0', date: '24 décembre 2026', name: 'Premier prototype', theme: { sky: ['#0d0b1e', '#4a3f8a'], land: '#4f9a4a', shade: '#2d5c3c', color: '#ffcf40' },
    stars: [{ ico: 'rush', color: '#ffcf40', name: 'World Rush', text: 'Une montagne sans fin, des villages et des World Events.' }, { foe: 'hivernale', color: '#8fdcff', name: 'Hivernale', text: 'Le premier World Boss. Allume les 3 braseros pour briser sa glace.' }],
    news: ['Mode histoire en 10 parties.', '10 héros, 3 formes chacun, des traits et des équipements.', '2 World Events : La Longue Nuit et L\'Éclipse.', 'Une console dev pour tout forcer (touche F2).'], better: [], fixes: [] },
];
export const VERSION = PATCHES[0].version;
export const minor = (v) => v.split('.').slice(0, 2).join('.');
const num = (v) => v.split('.').map(Number);
export const majorIndex = () => (num(VERSION)[0] === 0 ? 0 : PATCHES.findIndex((p) => num(p.version)[0] === num(VERSION)[0] && num(p.version)[1] === 0)); // la dernière grosse mise à jour ; avant la 1.0, la plus récente
// ce qu'il faut montrer tout seul : la grosse mise à jour manquée d'abord, puis le dernier petit ajout
export function catchUp(seen) { if (!seen) return [0]; if (minor(seen) === minor(VERSION)) return []; const out = []; if (num(seen)[0] < num(VERSION)[0]) out.push(majorIndex()); if (!out.includes(0)) out.push(0); return out; }
