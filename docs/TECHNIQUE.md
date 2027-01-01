# World Defense, notes techniques

Tower defense 2,5D en pixel art voxel, dans le style de la montagne de NuzLoL.

- `npm start` puis http://localhost:8080 pour jouer en local.
- `npm run bot` : un joueur automatique joue l'histoire et 3 runs de World Rush, pour vérifier l'équilibrage.

| Fichier | Rôle |
|---|---|
| `js/data.js` | héros, traits, équipements, ennemis, World Events, bonus, monde de l'histoire |
| `js/sprites.js` | les dessins, un caractère par pixel |
| `js/battle.js` | le combat, sans affichage |
| `js/state.js` | sauvegarde, invocations, évolutions, bannières, World Rush, histoire |
| `js/render.js` | montagne, niveaux, effets |
| `js/decor.js`, `js/summit.js` | décors des parties, montagne de l'histoire |
| `js/icons.js` | icônes en pixel art |
| `js/patches.js`, `js/patchnote.js` | versions et fenêtre du patchnote |
| `js/main.js` | écrans et commandes |
| `js/dev.js` | console dev (F2 ou ²), sur une sauvegarde de test à part |

`battle.js`, `state.js` et `data.js` ne contiennent aucun affichage (seule la sauvegarde passe par le navigateur) : ce sont les fichiers à traduire en Luau pour une version Roblox.

Ajouter un World Event : une entrée dans `EVENTS` et `EXCLUSIVE` (`data.js`), sa gêne et la mécanique du boss dans `battle.js`, ses couleurs dans `THEMES` (`render.js`).


## Ajouts de la 0.2

- `js/banner.js` : fond animé de la bannière. `js/end.js` : écran de fin de partie.
- World Stages : `worldBattle(n)` dans `js/state.js` (la liste de multiplicateurs règle la difficulté de chaque stage). Ils donnent les Noyaux du Monde, demandés par les évolutions, et les World Units.
- Zones d'attaque : champ `ATTACK` et fonction `zone()` dans `js/data.js`. La lanterne est réglée par `LANTERN` dans `js/battle.js`.

## Ajouts de la 0.3

- `js/colossus.js` : la montagne géante de World Rush, en WebGL. Sans WebGL, le jeu reprend l'ancienne montagne (`makeMountain()` dans `render.js`).
- `js/vignette.js` : la scène animée de la fiche d'un niveau. `js/music.js` : la musique, composée et jouée en direct, sans fichier audio.
- Biomes : `BIOMES` dans `js/data.js`, un tous les 5 niveaux. Passifs : champ `passives` des héros.
- World Stages : `STAGES` et `WORLDS[0].stages` dans `js/data.js` pour le contenu, `STAGE` dans `js/state.js` pour la difficulté, `WORLD_ODDS` et `WORLD_PITY` pour la World Unit.
- Réserve : `ROOM` (places), `SELL` (prix de vente), `sellHeroes`, `lock` et `S.auto` (vente auto) dans `js/state.js`. Pity : `PITY` et `PITY_M`.

## Ajouts de la 0.4

- `js/storm.js` : la pluie et les éclairs des World Stages. Chaque éclair appelle `storm.strike`, relié au tonnerre de `js/sfx.js`.
- `js/music.js` : deux versions du même thème. `CALM` et `DARK` contiennent les accords, `M1` à `M3` les mélodies. L'ambiance `storm` joue la version sombre.

## Ajouts de la 0.5

- Passifs : `passives` dans `js/data.js`, une ligne par passif `[nom, texte, forme qui le débloque, ...stats]`. `stats()` dans `js/state.js` met à zéro les stats d'un passif encore fermé.
- Actifs : champ `active` d'un héros (`name`, `form`, `cd` en secondes, `mul`). `useActive` et `runDash` dans `js/battle.js`.
- Camps fortifiés des World Stages : `fort()` dans `js/render.js`.
- Volumes : `S.vol` de 0 à 100, 70 étant le niveau d'origine.
- Lanterne : `LANTERN_HITS`, le nombre de lucioles pour abattre l'ennemi le plus faible, à tous les niveaux.
- L'Atelier des Mythiques est une page à part. Ses fiches sont dans sa base, collection `mythiques`, et l'état d'intégration dans `suivi`.

## Ajouts de la 0.6

- `js/music.js` : `TRACKS` liste les versions du thème (tempo, volume, brillance), `VOICES` et `LAYER` l'instrument de chaque World Event. Un nouvel event demande une entrée dans les deux.
- `tune()` dans `js/main.js` choisit la version selon l'écran et le combat.
- Bibliothèque des musiques : section « Musiques » de la console dev (`js/dev.js`), par `music.force()`.
- `HARSH_FROM` dans `js/data.js` : le World Stage à partir duquel le World Event frappe plus fort (`o.harsh` dans `js/battle.js`) et où son instrument arrive. Dans l'histoire, l'instrument arrive après la partie 5.
- `js/dialogues.js` : les dialogues entre héros, un par sens. `TALK` et `greet()` dans `js/battle.js` décident qui parle, `bubble()` dans `js/render.js` dessine la bulle. Dans la base de l'atelier : collections `dialogues` (`a`, `b`, `ab` et `ba` avec `dit` et `repond`) et `carnet/idees`.

## Ajouts de la 0.7

- Trois mythiques, trois nouvelles attaques (`kind`) dans `fire()` : `wall` (Isarn, `wall()`, `held()`, `crumble()`), `dive` (Narwenn, `pierceUp()`, `shatter()`), `echo` (Minuit). `this.later` garde les coups à retardement.
- Actifs : `active.kind` est le nom de la méthode de `js/battle.js` à lancer (`rampart`, `breach`, `midnight`). Sans `kind`, c'est la charge d'Azimut.

## Ajouts de la 0.7.1

- Petites retouches : champ `small` de la première entrée de `js/patches.js`. Elles s'écrivent en bas de sa note.
- `S.cubes` : les Cubes de verrou. `reroll(h, 'pot', keep)` garde la stat `keep` contre un cube. Dans `js/main.js`, `spin()` garde l'ancien écran et ne montre chaque note qu'en tombant.
- `kit()` écrit les attaques, l'actif et les passifs d'un héros (fiche, fenêtre, infobulle). `forms()` et `showForm()` : les évolutions et leur infobulle.
- Azimut : `kinds` donne l'attaque de chaque forme, `gallop` le rang du Galop à la 2e forme, `moves` les textes. `kindOf()` dans `js/battle.js`.
- Célestine : `cleanse`, `bless` (par rang, dans sa portée) et `judge`. Statuts des héros : `numb` (Chaman), `light`, `wide`.
- Atelier : `mythiques/<id>` a `valide` (date) et `prevenu`. Valider envoie un message à Claude depuis la page. `suivi/<id>` dit ce qui est intégré.

## Ajouts de la 0.7.2

- Narwenn, d'après sa fiche validée : `hook` (coup de ligne, `spot` donne le rayon par forme) puis `lance` (charge en ligne, `spear` pour le premier touché). `fishing()` pêche le poisson, `chillOut()` gèle, `shatter()` brise un ennemi mort gelé.

## Ajouts de la 0.7.3

- `actives` : jusqu'à deux actifs par héros, `loads` leurs recharges en combat, `useActive(t, i)`. Les boutons sont dans la fiche du héros posé (`actBtns()`).
- `zone()` dans `js/render.js` dessine la portée et la zone de l'attaque, là où `aimOf()` dit qu'elle tomberait. Une nouvelle attaque doit y ajouter sa forme.
- `lookAt()` : une évolution cliquée s'affiche en grand dans la fiche.
- Atelier : les fiches ont `actifs` (liste). `complet()` lit encore les anciennes, qui ont `actif`.

## Ajouts de la 0.7.4

- Isarn : `pierce` puis `sweep`. Son mur est l'actif `rampart()` : `held()` retient les ennemis au sol, un coup par seconde, et `crumble()` le casse après `hits` coups. `rime` est son aura.
- Minuit : `midnight()` remplit `battle.halt`, les secondes de temps arrêté. Ennemis, vagues et World Event attendent tant qu'il en reste.
- `slowDown()` pose un ralenti, `drip()` inflige des dégâts continus : à réutiliser pour les prochains effets.

## Ajouts de la 0.7.5

- `GEAR` dans `js/data.js` : à `false`, l'équipement est en pause (rien ne tombe, ne compte ni ne s'affiche). Le remettre à `true` le rend tel quel.
- Écran `climb` (`climbDraw()` dans `js/main.js`) : la caméra s'approche du joueur sur la montagne, par l'option `cam` de `Colossus.draw()`.
- `pathAt(t)` suit l'avancée dans les niveaux : le joueur et les villages sont dans le biome où se joue leur niveau.
- `summon()` dans `js/render.js` : la fumée qui sort de la lanterne quand on pose un héros.

## Ajouts de la 0.8.0

- `PARTS` (artéfacts), `PATHS` (ce que coûte chaque évolution des Mythiques et de la World Unit) et `DUELS` (défis) sont dans `js/data.js`. Un héros absent de `PATHS` garde les coûts de `EVOLVE`. `S.parts` compte les artéfacts.
- `rushDuel()` et `stageDuel()` dans `js/state.js` disent si un défi attend. `alone()` ignore les personnages Trésor. `S.rush.solo` : le héros qui fait seul toute la run.
- Dans `js/battle.js` : `galop` (bouquetin), `throwSpin()`, `spun()` et `tapSpin()` (boules du Maître), `epilogue()` (scène des deux Reines, texte dans `SCENE`, puis couronne à ramasser). `o.duel` nomme le défi, `o.theme` change le décor sans World Event.
- Pêche : `lure()` dans `js/state.js` fait venir le poisson quand Narwenn du Lac Pris finit la partie 1 seule, `fish()` le prend. `pond()`, `drawPond()` et `drawHut()` (le vieux pêcheur, textes dans `FISHER`) dans `js/summit.js`.
- World Unit : `WORLD_ODDS`, `WORLD_PITY` et `STORY_ODDS`.

## Ajouts de la 0.10.0

- **Alentours des niveaux** (`js/render.js`, `surround`) : la carte de `makeMap` est prolongée pour l'affichage seulement, de 15 cases sur les côtés et de 21 rangs vers le bas (terrasses, puis vallée et rivière), avec un torrent d'un côté. Les règles du combat ne voient que la carte d'origine. Tout est peint une fois dans l'image du terrain ; seuls les reflets et les cascades bougent (`flow`).
- **Détails du sol** (`js/decor.js`, `scatter` et `kitOf`) : un jeu d'objets par sol (herbe, forêt, champignons, sable, lave, pierre, neige, glace, cristal). Sur le terrain de jeu, ils restent petits et peu contrastés.
- **World Rush de près** (`js/colossus.js`, `detail`) : les petits objets de la montagne sont construits à la première ouverture de l'écran, et dessinés seulement quand la caméra est proche.
- **Cinématique d'évolution** (`js/evolution.js`) : `HOME` dit où évolue chaque héros. Sa musique est `music.cue(air)` et ses sons sont `sfx.evoCharge`, `evoSwap` et `evoBurst`. Dans la console F2, « Voir sa cinématique d'évolution » la joue sans rien changer au héros.

## Mises à jour en direct

- `js/live.js` relit `version.json` au démarrage puis toutes les minutes. Si le build a changé, il retélécharge les fichiers et recharge la page, sauf pendant un combat.
- Avant chaque envoi : `npm run version`, puis pousser sur `main`. GitHub Pages sert la branche `main`.
- Deux sauvegardes à part, la partie normale et la partie admin : `swap()` dans `js/state.js`. La console dev n'agit que sur la partie admin.
- Quêtes du jour : `DAILY` et `DAILY_BONUS` dans `js/data.js`, `daily()`, `track()`, `tally()` et `claim()` dans `js/state.js`, page `quests()` dans `js/main.js`.
- Téléphone : règles « 0.9 : téléphone » à la fin de `style.css`. Debout sous 760 px de large, couché sous 500 px de haut.
- `SCENES` dans `js/battle.js` : les dialogues de fin de défi.
- Sur le site public, la console dev n'est ouverte qu'avec `?dev` dans l'adresse.
- Vagues : `WAVES` (leur nombre), `waveHp()` (la vie qui monte d'une vague à l'autre) et `BOSS_HP` dans `js/battle.js`. Tous les modes passent par `makeWaves()`.
- Récompenses : `GEMS` et `STAGE_DROP` dans `js/data.js`, `gemsOf()` dans `js/state.js`. Dés (`dice`) pour les stats, cristaux de trait (`crystals`) pour les traits.

## Ajouts de la 0.10.1

- **La Longue Nuit** n'a plus d'emprise ni d'offrande. Un event a ces deux mécaniques seulement s'il a un `grip` dans `EVENTS` (l'Éclipse les garde). `COLD` dans `battle.js` règle le rythme du gel, `o.cold` le nombre de héros gelés d'un coup, et `coldNow()` en ajoute un à la moitié des vagues.
- **Fenêtre courte** : un event avec `how`, `more` et `bossHow` affiche une image et une phrase par ligne (`eventIntro` dans `main.js`).
- **Torches** : `Battle.fires()` tire trois places au hasard, éloignées entre elles, hors du sentier, des héros et des places d'avant.
- **Décor** : `planting()` dans `decor.js` découpe le terrain en coins (bosquet, clairière…) selon la graine du niveau. Chaque entrée de `LOOKS` a `props` (le courant), `solo` (les grandes pièces, une fois par niveau), `low` (les petits objets de la corniche) et `trail` (deux détails sur le sentier). Pour ajouter un objet : une fonction dans `PROPS`, puis son nom dans une de ces listes.
- **Jingles** : `jingle()` dans `music.js`, lancé par `music.cue('win' | 'lose')`. Si la musique est coupée, les petits sons d'avant prennent le relais.
- **Plein écran** : `js/fullscreen.js`. Aucun navigateur d'iPhone n'autorise l'API Fullscreen sur une page, d'où l'ajout à l'écran d'accueil et la partie à copier puis coller (`exportSave`, `readSave`, `importSave`).
- **Sceaux d'event** : seulement dans les niveaux marqués `village: true` (`VILLAGE_SEAL` et `STAGE_SEAL` dans `state.js`).

## Ajouts de la 0.10.2

- **Vies** : `HEARTS` (5) dans `state.js` vaut pour tous les modes. Dans le World Rush, elles reviennent à chaque niveau, et `rushHearts()` ajoute celles des bols de soupe. Un ennemi `boss: true` qui passe la porte les prend toutes, et `Battle.escaped` garde son nom pour l'écran de fin.
- **Traits** : `SUMMON_TRAIT` (1 %) dans `data.js` est la chance d'en avoir un à l'invocation, puis `rollTrait()` choisit lequel. Chaque trait a une icône `t_<trait>` dans `icons.js`. Une version plus forte reprend le dessin de la première (`TWISTER`, `FIST`) avec une autre palette.
- **Villages** : une entrée de `LOOKS` avec `village` aligne ces maisons derrière et devant la corniche (`planting()`).
- **Écran d'accueil** : `screenFull.invite()` ouvre le guide une seule fois sur téléphone, à la fermeture de l'intro de la lanterne, ou à l'accueil pour ceux qui l'ont déjà vue. Android passe par `beforeinstallprompt` quand il existe.
- **0.10.3, app iOS** : racine à `100vh` en `display-mode` standalone ou fullscreen (sinon iOS laisse une bande de 59 pt en bas), fenêtres calées sur `--sat` et `--sab` en portrait.
- **Icône** : `images/pic-192.png`, `pic-512.png` et `pic-masque-480.png` (marge pour les ronds d'Android), dessin de 32 pixels de côté. Changer le nom du fichier à chaque nouvelle icône, sinon les téléphones gardent l'ancienne.
- **Mini boss** : `MINIS` (`data.js`), ajouté par `makeWaves` à la fin de la dernière vague quand le niveau n'a pas de boss. Vie : 340 x `miniHp(niveau)`. Il prend 3 vies s'il passe et n'est pas un `boss` : récompenses et mécaniques inchangées.

## Version itch.io

- `npm install` une fois, puis `npm run itch` : écrit `dist/world-defense-itch-X.Y.Z.zip`, à envoyer sur itch.io. Le jeu y est en anglais, français, allemand, espagnol, russe, chinois simplifié, japonais et coréen. Il suit la langue du navigateur (l'anglais si elle n'y est pas). Le joueur en change avec le bouton en haut de l'accueil ou dans les réglages du son.
- Le code du jeu reste en français : la commande remplace les textes dans une copie, un dossier par langue. Le site GitHub Pages n'est pas touché.
- `outils/itch/langues/xx.json` : les textes d'une langue, rangés par texte français. `{0}`, `{1}` sont les valeurs que le jeu met dans la phrase, leur ordre peut changer.
- Ajouter les textes d'une mise à jour : lancer `npm run itch`. La commande affiche les textes qui manquent, prêts à coller, et ceux qui ne servent plus. Un texte absent d'une langue s'affiche en anglais, ou en français s'il manque aussi en anglais.
- `outils/itch/patches.txt` : le patchnote en anglais, seulement la dernière version. Les autres langues le traduisent dans leur `xx.json`, rangé par texte anglais. À réécrire à chaque mise à jour envoyée sur itch.io.
- Ajouter une langue : une ligne dans `outils/itch/langues.mjs` et un fichier dans `langues/`. Jersey 15 n'a que l'alphabet latin : les autres écritures ont leur police dans `outils/itch/polices/` (Fusion Pixel et Galmuri, licence OFL), avec tous leurs caractères.
- Les retouches de mise en page propres aux langues sont à la fin de `build.mjs`.
- Version PC (Windows) : `npm run itch:pc` après `npm run itch`, écrit `dist/world-defense-pc-X.Y.Z.zip` (Electron, `outils/itch/pc/`). La partie est gardée dans `%APPDATA%/World Defense` : remplacer le dossier du jeu ne l'efface pas.
- Envoi automatique : à chaque changement de `main`, `.github/workflows/itch.yml` fabrique tout et l'envoie sur itch.io avec butler (canaux `jeu` et `pc-windows`). Il faut la clé d'itch.io dans le secret `BUTLER_API_KEY` du dépôt. Rien ne part si un texte manque dans une langue ou si `patches.txt` n'a pas la version : `npm run itch -- --complet` fait la même vérification.
- La version PC se met à jour seule : au lancement, elle lit `jeu.json` dans la release GitHub `pc`, et prend `jeu.gz` s'il est plus récent. Sans internet, elle garde sa dernière version. Si un changement demande une nouvelle app (`main.cjs`), augmenter `SHELL` dans `main.cjs` et `shell` dans `pc/build.mjs` : les anciennes apps gardent alors leur jeu.
- `outils/itch/pc.js` : dans le navigateur sous Windows, propose d'installer cette version et copie la partie ; dans la version PC, propose de la coller. Ses textes sont dans ce fichier, dans chaque langue. Le lien suppose que la page itch.io s'appelle `world-defense`.
- Cette version n'a ni la console dev, ni la mise à jour en direct (`js/live.js`).
