# Architecture — Mon Mini-Web

## État actuel

Application monopage React + TypeScript servie par Vite. Les modules utilisent le stockage local du navigateur. Une couche PWA native (manifest + service worker) permet l'installation depuis un navigateur compatible et met en cache le shell de l'application.

## Organisation

- `src/main.tsx` : point d'entrée React et enregistrement du service worker en production.
- `src/App.tsx` : navigation, tableau de bord et modules.
- `src/styles.css` : thèmes, composants et adaptation mobile.
- `public/manifest.webmanifest` : identité et paramètres d'installation PWA.
- `public/sw.js` : cache du shell et stratégie de repli hors connexion.
- `public/offline.html` : page de repli si l'application n'a pas encore été mise en cache.
- `docs/ROADMAP.md` : étapes prévues.

## Installation PC et mobile

La PWA doit être servie en HTTPS (ou depuis localhost en développement). Chrome/Edge proposent l'installation sur ordinateur et Android. Sur iOS/iPadOS, l'ajout à l'écran d'accueil se fait depuis le menu Partager de Safari. Le service worker est enregistré uniquement sur la version de production.

Le cache hors connexion couvre le shell et les ressources statiques déjà visitées. Il ne rend pas les données locales synchronisées et ne garantit pas la disponibilité de ressources jamais téléchargées.

## Données locales et préservation

Les notes, jeux, événements, évaluations et préférences sont stockés dans `localStorage`. L'activation PWA conserve ce stockage pour la même origine. Les fichiers audio utilisent des URL temporaires et doivent être réimportés après rechargement.

Avant une future migration serveur, l'application devra exporter les données locales, les faire valider par le serveur, présenter un aperçu et ne supprimer aucune donnée locale sans confirmation.

## Architecture cible pour la synchronisation

- Front-end PWA React : interface et cache local.
- API serveur HTTPS : authentification, validation et autorisation par utilisateur.
- PostgreSQL : stockage central des notes, jeux, événements, évaluations et paramètres.
- Sessions sécurisées via cookies `HttpOnly`, `Secure`, `SameSite` ; aucun secret OAuth dans le navigateur.
- Synchronisation avec identifiants stables, horodatages/version, suppression logique et détection de conflits.
- Sauvegardes régulières et restauration testée.

La synchronisation ne sera activée qu'après la mise en place de l'API, des contrôles d'accès, des sauvegardes et du parcours de migration.
