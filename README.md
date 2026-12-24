# Passerelle

Pupitre tactile pour Star Citizen (Alpha 5.0 ou plus récent), pensé pour tablette. Il lit l'état du jeu et envoie des actions par le service de télémétrie officiel.
Touch control panel for Star Citizen (Alpha 5.0 or later), made for tablets, in French and English.

Projet non officiel et indépendant. Ni approuvé ni pris en charge par Roberts Space Industries ou Cloud Imperium Games.
This project is unofficial and independent. It is neither endorsed nor supported by Roberts Space Industries or Cloud Imperium Games.

## Installer

1. Télécharger `Passerelle.exe` dans la dernière release et le ranger dans un dossier à soi, par exemple `Documents\Passerelle`.
2. L'ouvrir. L'exécutable n'est pas signé : Windows peut afficher un avertissement. Autoriser l'accès aux **réseaux privés** si le pare-feu le demande.
3. Suivre l'onglet **Démarrage** : il donne les réglages du jeu et l'adresse pour la tablette, `http://passerelle.local`.
4. La première fois, appuyer sur **Autoriser** sur le PC.

Si le port 80 est pris, l'adresse devient `http://passerelle.local:4710`. Certaines box ou tablettes anciennes ne gèrent pas les adresses `.local` : l'onglet Démarrage affiche alors une adresse de secours et un QR code.

## Jeu sur un autre PC

Sur le PC de Passerelle, onglet Démarrage, champ « PC du jeu » : saisir l'adresse du PC de jeu et la phrase secrète. Dans le jeu, mettre Local Services Access sur External. La connexion n'est pas chiffrée. Laisser le champ vide quand tout est sur le même PC.

## Accès rapide et rappels

La barre du haut garde les boutons choisis. Les rappels préviennent à intervalle régulier ; ils n'envoient rien au jeu, c'est le joueur qui appuie. Les deux sont mémorisés sur l'appareil.

## Limites

- Le tir et le pilotage direct ne figurent pas dans les actions officielles.
- Un appui envoie une seule action, sans répétition automatique. La licence officielle interdit l'automatisation.
- Le jeu répond « reçu », pas « exécuté ». Passerelle contrôle l'effet quand la télémétrie le montre.
- L'app ouvre le launcher officiel, elle ne peut pas appuyer sur Play.

## Données et sécurité

- La télémétrie va du jeu aux appareils autorisés sur le réseau local. Elle n'est ni enregistrée ni envoyée sur Internet.
- Passerelle lit la phrase secrète dans le profil local du jeu, ou garde en clair celle saisie à la main. Fichier : `%LOCALAPPDATA%\Passerelle\reglages.json`. Le supprimer efface aussi les appareils autorisés.
- La connexion à la tablette n'est pas chiffrée : réseau de confiance uniquement.
- Internet sert à deux choses : les mises à jour (GitHub) et les archives (api.star-citizen.wiki).
- Aide et questions de confidentialité : onglet Issues. Ne jamais y publier sa phrase secrète.

## Développer

Node.js 22 ou plus. `npm ci`, puis `npm start`. Sans le jeu : `npm run faux-jeu` dans un second terminal, phrase secrète `demo`.
`npm test` lance les tests, `npm run build` fabrique l'exécutable, `npm run essai-exe` le vérifie.

Chaque évolution de `main` fabrique un `.exe` de test (onglet Actions). Publier une version : changer `version` dans `package.json`, ajouter la section `## x.y.z` dans `CHANGELOG.md`, puis pousser sur `main`. La CI crée alors la release avec ces notes et `Passerelle.exe`. L'app installée se met à jour depuis la dernière release après contrôle de l'empreinte SHA-256.

## Licences

- `vendor/starcitizen-sdk` : schémas officiels non modifiés, sous leur propre licence. Usage gratuit et non commercial uniquement.
- Police Familjen Grotesk (`public/fonts/LICENSE.txt`), icônes Lucide (`public/icones-licence.txt`).
