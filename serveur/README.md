# Serveur des comptes Discord

Un petit serveur Cloudflare : relier son compte Discord, recevoir le rôle « Vérifié », voir le profil de ses amis. Il sert à partir de la 2.0.

## Ce qu'il garde
L'identifiant Discord, le pseudo, l'avatar, le profil du jeu et la liste d'amis. Le joueur peut tout effacer depuis le jeu. Le jeton que Discord donne pendant la connexion n'est pas enregistré.

## Mise en ligne
1. Remplir `CLIENT_ID`, `GUILD_ID` et `ROLE_ID` dans `wrangler.jsonc`. Ils ne sont pas secrets.
2. Dans Cloudflare, créer un Worker depuis ce dépôt, avec `serveur` comme dossier racine et `npx wrangler deploy` comme commande.
3. Dans les réglages du Worker, ajouter deux secrets : `DISCORD_SECRET` et `BOT_TOKEN`. Ne jamais les écrire dans le dépôt.
4. Dans le portail Discord, rubrique OAuth2, ajouter l'adresse de retour : `https://<adresse du Worker>/callback`.
5. Mettre l'adresse du Worker dans `SERVEUR`, en haut de `js/compte.js`.

## Tests
`npm install`, puis `npm test` : le vrai serveur tourne en local, face à un faux Discord.
