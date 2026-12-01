# Mon Mini-Web

Portail personnel modulaire pour regrouper notes, bibliothèque de jeux vidéo, musique, notes scolaires et agenda.

## Version PC et mobile (application installable)

Mon Mini-Web est préparé comme une **PWA (Progressive Web App)** :
- sur PC, ouvre son adresse dans Chrome ou Edge puis utilise l'option **Installer Mon Mini-Web** dans le menu du navigateur ;
- sur Android, ouvre l'adresse dans Chrome puis choisis **Installer l'application** ou **Ajouter à l'écran d'accueil** ;
- sur iPhone/iPad, ouvre l'adresse dans Safari, touche **Partager**, puis **Sur l'écran d'accueil**.

Une fois installée, l'application s'ouvre dans sa propre fenêtre, avec une navigation adaptée au téléphone. Après un premier chargement réussi, le shell de l'application et ses ressources principales sont mis en cache pour permettre un démarrage hors connexion. Certaines fonctions nécessitant Internet ne seront pas disponibles hors ligne.

**Important :** cette configuration PWA doit être publiée sur un hébergement HTTPS pour être installable. Le dépôt GitHub seul n'est pas encore une adresse d'application publiée.

## Tester l'application sur Windows (méthode de développement)

1. Installe Node.js LTS depuis [nodejs.org](https://nodejs.org/) si tu veux lancer le code source localement.
2. Télécharge le projet depuis la branche [dev](https://github.com/bodinmatheo35-web/mini-internet-personnel/archive/refs/heads/dev.zip).
3. Décompresse le fichier ZIP.
4. Double-clique sur **DEMARRER.bat**.

## Fonctionnalités disponibles

- Tableau de bord personnalisable : widgets déplaçables, masquables et réordonnables.
- Notes personnelles, bibliothèque de jeux, musique locale, carnet scolaire et agenda.
- Recherche globale, thèmes et couleurs personnalisables.
- Export et restauration JSON.
- Interface responsive et navigation mobile en barre inférieure.
- Manifeste PWA, icône, service worker et cache hors connexion du shell.

## Données, confidentialité et synchronisation

- Les notes, jeux, événements, évaluations et préférences restent stockés dans le navigateur de chaque appareil.
- Les données existantes ne sont pas déplacées ni effacées par l'activation PWA. La migration vers Supabase est volontaire et télécharge une sauvegarde JSON avant de remplacer les données locales.
- La PWA seule ne synchronise pas les appareils : chaque navigateur conserve son propre stockage local.
- Les fichiers audio importés restent locaux et doivent être réimportés après rechargement ; ils ne sont pas inclus dans la sauvegarde JSON.
- La synchronisation multi-appareils nécessitera une API serveur, une base de données, une authentification sécurisée et une migration/import contrôlée des données locales.
- Le dépôt GitHub est public pour le moment : n'y ajoute aucun renseignement personnel ou fichier privé. Il faudra sécuriser l'accès avant d'y connecter des données personnelles.

## Synchronisation Supabase (préparation du code)

Le dépôt contient le client Supabase, la connexion GitHub OAuth, une migration SQL avec RLS par utilisateur et une sauvegarde cloud avec contrôle de version. Pour activer cette fonction, suis [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md), crée un projet Supabase, exécute la migration, configure le fournisseur GitHub et renseigne les variables d’environnement dans le déploiement. Aucun secret OAuth ou clé service-role ne doit être ajouté au dépôt.

La première synchronisation est volontaire : si le cloud est vide, tu peux y envoyer les données locales ; si une sauvegarde existe, tu choisis explicitement quelle copie conserver. Un conflit entre appareils suspend l’auto-synchronisation au lieu d’écraser une version.

## Architecture et technologies

React, TypeScript, Vite et CSS natif. La PWA utilise un manifeste web et un service worker natif, sans dépendance supplémentaire. Le workflow GitHub Actions compile le projet sur les changements de la branche dev.

## Développement

- Branche main : version stable.
- Branche dev : développement actif.
- Feuille de route : [docs/ROADMAP.md](docs/ROADMAP.md).
- Architecture : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
