# Mon Mini-Web

Portail personnel modulaire pour regrouper notes, bibliothèque de jeux vidéo, musique, notes scolaires et agenda.

## Tester l'application sur Windows (méthode simple)

1. Installe **Node.js LTS** depuis [nodejs.org](https://nodejs.org/) si ce n'est pas déjà fait.
2. Télécharge le projet depuis la branche [dev](https://github.com/bodinmatheo35-web/mini-internet-personnel/archive/refs/heads/dev.zip).
3. Décompresse le fichier ZIP dans un dossier de ton choix.
4. Double-clique sur **DEMARRER.bat**.
5. Au premier lancement, le script installe automatiquement les dépendances. Le navigateur s'ouvre ensuite sur Mon Mini-Web.

Pour les lancements suivants, double-clique simplement sur **DEMARRER.bat**. La fenêtre noire doit rester ouverte pendant l'utilisation. Pour arrêter l'application, reviens dans cette fenêtre et appuie sur **Ctrl+C**.

Si Windows indique que Node.js est absent, installe sa version LTS puis relance le fichier.

## Démarrage manuel (Windows, macOS et Linux)

Dans un terminal ouvert à la racine du projet :

```bash
npm install
npm run start
```

Ouvrir ensuite http://localhost:5173 si le navigateur ne s'ouvre pas automatiquement.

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

## Avant de commencer à remplir tes données

- Les notes, jeux, événements, évaluations et préférences sont conservés dans le navigateur de cet ordinateur.
- Utilise régulièrement l'export JSON depuis **Paramètres** pour conserver une copie de tes données.
- Les fichiers audio sont lus localement et doivent être réimportés après actualisation ou fermeture de la session ; ils ne sont pas inclus dans la sauvegarde JSON.
- Cette version de test ne possède pas encore de compte utilisateur, de synchronisation entre appareils, d'API serveur ni de base de données.
- Le dépôt GitHub est public pour le moment : n'y ajoute aucun renseignement personnel ou fichier privé.

## Architecture et technologies

React, TypeScript, Vite et CSS natif. Le workflow GitHub Actions exécute une compilation TypeScript et Vite sur les changements de la branche dev.

## Développement

- Branche main : version stable.
- Branche dev : développement actif.
- Feuille de route : [docs/ROADMAP.md](docs/ROADMAP.md).
- Architecture : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
