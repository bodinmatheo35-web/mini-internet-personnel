# Feuille de route

## Itération 0.1 — socle utilisable
- [x] Navigation et tableau de bord responsive
- [x] Notes : créer, modifier, supprimer, rechercher
- [x] Jeux : ajouter, lister, supprimer, statut et plateforme
- [x] Musique : importer et lire des fichiers audio locaux
- [x] Agenda : créer, lister et supprimer des événements
- [x] Notes scolaires : évaluations, coefficients et moyenne pondérée
- [x] Thème clair/sombre
- [x] Persistance locale dans le navigateur

## Itération 0.2 — application PC et mobile
- [x] Interface responsive et navigation mobile dédiée
- [x] Manifeste PWA et icône installable
- [x] Service worker et cache du shell pour le démarrage hors connexion après première visite
- [ ] Publication HTTPS sur un hébergement stable
- [ ] Vérification d'installation sur Windows, Android et iOS
- [ ] Tests sur plusieurs tailles d'écran et navigateurs

## Itération 0.3 — synchronisation sécurisée
- [x] Intégration cliente Supabase et schéma PostgreSQL versionné (à configurer dans le projet Supabase)
- [x] Connexion GitHub OAuth côté application (activation du fournisseur à configurer)
- [x] RLS par utilisateur et sauvegarde avec contrôle de version
- [x] Parcours de migration explicite avec sauvegarde JSON avant remplacement
- [ ] Création/configuration du projet Supabase et activation GitHub OAuth
- [ ] API backend complémentaire si nécessaire
- [x] Authentification et gestion de session via Supabase Auth
- [x] Modèle de données JSONB privé par utilisateur (notes, jeux, événements, évaluations, préférences)
- [x] Import initial explicite des données locales avec sauvegarde avant remplacement
- [x] Synchronisation automatique avec contrôle de version et détection de conflits (résolution manuelle)
- [ ] Sauvegardes automatiques et export de récupération

## Itération 0.4 — modules avancés
- [ ] Métadonnées et jaquettes de jeux via une API autorisée
- [ ] Playlists et métadonnées musicales
- [x] Recherche globale dans les notes, jeux, évaluations et événements
- [x] Pipeline CI avec compilation TypeScript et Vite
- [ ] Tests automatisés des modules

## Prochaines étapes techniques

- [ ] Configurer les variables de build sur l’hébergeur et le projet Supabase
- [ ] Tester le parcours OAuth GitHub réel et les règles RLS sur deux comptes distincts
- [ ] Tester la synchronisation sur deux navigateurs et la détection de conflits
- [ ] Ajouter des tests automatisés et des sauvegardes planifiées côté fournisseur

## Principes de sécurité et de migration

- Ne jamais intégrer de secrets serveur dans le code front-end.
- Protéger les API par authentification et autorisation sur chaque ressource utilisateur.
- Utiliser HTTPS, validation côté serveur et sauvegardes avant migration.
- Ne jamais écraser silencieusement les données locales : proposer un aperçu de fusion/import et une sauvegarde téléchargeable.
- Définir une stratégie de résolution des modifications concurrentes avant d'activer la synchronisation.
