# Serveur des comptes Discord

Un petit serveur Cloudflare : relier son compte Discord, recevoir le rôle « Vérifié », voir le profil de ses amis, partager un record, un profil ou un héros dans les salons du serveur Discord. Il sert depuis la 1.5.0.

## Ce qu'il garde
L'identifiant Discord, le pseudo, l'avatar, le profil du jeu, la liste d'amis et la trace des partages. Le joueur peut tout effacer depuis le jeu. Le jeton que Discord donne pendant la connexion n'est pas enregistré.

## Mise en ligne
1. Remplir `CLIENT_ID`, `GUILD_ID` et `ROLE_ID` dans `wrangler.jsonc`. Ils ne sont pas secrets.
2. Dans Cloudflare, créer un Worker depuis ce dépôt, avec `serveur` comme dossier racine et `npx wrangler deploy` comme commande.
3. Dans les réglages du Worker, ajouter `DISCORD_SECRET` et `BOT_TOKEN`, avec le type **Secret** (pas « Texte »). Ne jamais les écrire dans le dépôt.
4. Dans le portail Discord, rubrique OAuth2, ajouter l'adresse de retour : `https://<adresse du Worker>/callback`.
5. Mettre l'adresse du Worker dans `SERVEUR`, en haut de `js/compte.js`.

## Les salons
Le bot trouve les salons et le rôle « Adventurer » par leur nom (`NAMES`, dans `src/salons.js`). S'il y en a deux possibles, il n'en prend aucun : remplir alors l'identifiant dans `wrangler.jsonc`. Ce qui manque est écrit sur la page d'accueil du Worker.
- `SALON_VERIFY` : le bot y laisse un message avec le bouton « Verify me ».
- `SALON_REGLES` et `ROLE_MEMBRE` : le bouton des règles donne ce rôle. Le rôle du bot doit être au-dessus.
- `SALON_RECORDS`, `SALON_PROFILS`, `SALON_HEROS` : les partages faits depuis le jeu. Un par minute, huit par jour, jamais deux fois la même chose.
- `SALON_NEWS` et `SALON_PATCH` : l'annonce en image et les notes écrites de chaque version.
- `SALON_TEASERS` : les personnages montrés en avance, seulement quand Théo le demande.
- `SALON_LIENS` : le salon links, avec le jeu, YouTube et la place d'Instagram et TikTok.
- `SALON_ACCUEIL` : un petit mot avec la photo de chaque nouvelle personne, en une minute environ. Il faut activer « Server Members Intent » dans le portail Discord, rubrique Bot. Le salon doit être visible avant d'accepter les règles.
- Les compteurs : deux salons vocaux fermés, « Members » et « Verified », que le bot crée une fois en haut du serveur et renomme toutes les dix minutes au plus. Ils demandent la même option que l'accueil. Pour s'en passer, les supprimer.
- `SALON_ROLES`, `ROLE_NEWS`, `ROLE_TEASERS`, `ROLE_PATCH` et `ROLE_DEV` : un bouton par rôle, pour le prendre ou le retirer. Le bot mentionne `ROLE_NEWS` à chaque annonce, `ROLE_TEASERS` à chaque teaser et `ROLE_PATCH` à chaque note de version. Il n'écrit pas dans dev updates et ne mentionne jamais `ROLE_DEV` : c'est Théo qui le fait. Le rôle du bot doit être au-dessus.

## Annoncer une version
Tout est dans `src/annonces.js`, en anglais.
1. Ajouter une entrée en haut de `RELEASES`, avec la même version que `package.json`. `patch` pour les notes, et `news` en plus pour une grosse mise à jour. `npm run version` prévient si elle manque.
2. S'il y a `news`, faire son image : `node outils/partage.mjs maj`.
3. Envoyer sur `main`. Le bot attend que le jeu soit en ligne, puis poste une seule fois, en dix minutes au plus. Corriger l'entrée corrige le message. Un message supprimé à la main n'est pas reposté.

Le lien de tous les boutons « Play » est `PLAY`, en haut du même fichier. Les réseaux sont dans `LINKS` : mettre l'adresse active le bouton.

## Montrer un personnage en avance
Seulement quand Théo le demande, car ce dépôt est public : `node outils/partage.mjs teaser <id> <héros> <forme de 0 à 2>`, avec `montre` à la fin pour le voir en entier et `JEU=/dossier` devant pour un héros pas encore sorti. Puis ajouter `{ id, title, text, color }` dans `TEASERS`, avec un `id` qui ne dit pas qui c'est, et envoyer sur `main`.

Le bot doit pouvoir voir ces salons, y écrire, et y joindre des images. Toutes les dix minutes, ou quand on ouvre l'adresse du Worker, il publie ou corrige ses messages et s'inscrit auprès de Discord pour recevoir les appuis sur le bouton. Pour changer un message, modifier `SIGNS` dans `src/salons.js` et augmenter son `v`.

Après un changement de nom de héros ou de titre, relancer `node outils/partage.mjs`.

## Tests
`npm install`, puis `npm test` : le vrai serveur tourne en local, face à un faux Discord.
