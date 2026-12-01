# Mon Mini-Web

Portail personnel modulaire pour regrouper notes, bibliothèque de jeux vidéo, musique, notes scolaires et agenda.

## Démarrage

```bash
npm install
npm run dev
```

Ouvrir ensuite l'adresse affichée par Vite (par défaut http://localhost:5173).

## Fonctionnalités disponibles

- Tableau de bord personnalisable : widgets déplaçables, masquables et réordonnables depuis les paramètres.
- Notes personnelles : création, modification, suppression et recherche.
- Bibliothèque de jeux : plateforme, statut et note personnelle.
- Musique : import et lecture de fichiers audio locaux.
- Carnet scolaire : évaluations, coefficients et moyenne pondérée sur 20.
- Agenda : création et suppression d'événements, avec vues mensuelle, hebdomadaire et journalière.
- Recherche globale dans les notes, jeux, évaluations et événements.
- Apparence : thème clair/sombre, six couleurs d'accent et densité d'affichage.
- Sauvegarde et restauration des données et de la disposition du tableau de bord au format JSON.

## Données et limites actuelles

Cette version est un MVP front-end. Les notes, jeux, événements, évaluations et préférences sont conservés dans le stockage local du navigateur : ils ne sont pas synchronisés entre appareils. Utiliser régulièrement l'export JSON depuis **Paramètres** pour conserver une copie.

Les fichiers audio importés sont lus localement via le navigateur et doivent être réimportés après actualisation de la page. Les fichiers audio ne sont pas inclus dans la sauvegarde JSON.

Il n'y a pas encore de compte utilisateur, d'API serveur ni de base de données.

## Architecture et technologies

React, TypeScript, Vite et CSS natif. Le workflow GitHub Actions exécute une compilation TypeScript et Vite sur les changements de la branche dev.

## Développement

- Branche main : version stable.
- Branche dev : développement actif.
- Feuille de route : [docs/ROADMAP.md](docs/ROADMAP.md).
- Architecture : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
