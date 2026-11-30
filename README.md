# Mon Mini-Web

Portail personnel modulaire pour regrouper notes, bibliothèque de jeux vidéo, musique et agenda.

## Démarrage

```bash
npm install
npm run dev
```

Ouvrir ensuite l'adresse affichée par Vite (par défaut http://localhost:5173).

## Première version

- Tableau de bord et navigation responsive.
- Notes personnelles avec recherche, création, modification et suppression.
- Bibliothèque de jeux avec plateforme, statut et note personnelle.
- Agenda avec création et suppression d'événements.
- Bibliothèque musicale avec import de fichiers audio locaux et lecteur intégré.
- Thème clair/sombre et stockage local dans le navigateur.

## Architecture

Cette première itération est un MVP front-end. Les données sont conservées dans le stockage local du navigateur. Une API et une base de données seront ajoutées dans une phase suivante avant tout déploiement multi-appareil.

## Technologies

React, TypeScript, Vite et CSS natif.
