# Configuration Supabase — Mon Mini-Web

## Ce que fournit cette intégration

- Connexion via GitHub OAuth gérée par Supabase Auth.
- Une ligne privée par utilisateur dans `public.user_workspaces`.
- Accès en lecture limité à l'utilisateur authentifié grâce à la Row Level Security (RLS).
- Écriture via la fonction `save_my_workspace`, qui vérifie la version attendue avant toute mise à jour.
- Détection des modifications concurrentes : en cas de conflit, l'enregistrement automatique s'arrête et l'utilisateur choisit quelle version garder.
- Migration explicite des données locales : une sauvegarde JSON est téléchargée avant le remplacement du navigateur par la copie cloud.

Les fichiers audio temporaires ne sont pas synchronisés. Les données existantes dans `localStorage` ne sont pas effacées automatiquement.

## 1. Créer le projet Supabase

1. Créer un projet dans le tableau de bord Supabase.
2. Choisir une région proche de l'utilisateur et conserver les paramètres de sécurité par défaut.
3. Dans Project Settings > API, récupérer l'URL du projet et la clé publishable (ou anon legacy).
4. Ne jamais utiliser la clé `service_role` dans le navigateur ou dans Git.

## 2. Créer la base

Ouvrir SQL Editor dans Supabase et exécuter le contenu de :

`supabase/migrations/20261201000100_create_user_workspaces.sql`

La table active RLS, n'accorde que la lecture aux utilisateurs authentifiés et n'autorise les écritures que via la fonction de sauvegarde avec contrôle de version.

## 3. Activer GitHub OAuth

1. Dans GitHub, créer une OAuth App dédiée à Mon Mini-Web.
2. La Homepage URL sera l'URL HTTPS de l'application publiée.
3. La Authorization callback URL sera l'URL fournie dans Supabase : `https://<PROJECT_REF>.supabase.co/auth/v1/callback`.
4. Dans Supabase > Authentication > Providers > GitHub, activer le fournisseur et renseigner le Client ID et le Client Secret de l'OAuth App.
5. Dans Supabase > Authentication > URL Configuration, définir le Site URL et ajouter l'URL exacte de l'application aux Redirect URLs autorisées.

Le Client Secret GitHub doit être saisi uniquement dans le tableau de bord Supabase, jamais dans le dépôt ni dans les variables `VITE_*`.

## 4. Configurer l'application

Copier `.env.example` vers `.env.local` et renseigner :

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Ces valeurs publiques sont utilisées par le navigateur. Les règles RLS sont la frontière de sécurité ; la clé publishable ne remplace pas l'authentification.

Sur un hébergement, ajouter ces mêmes variables dans les paramètres de build du fournisseur, puis redéployer.

## 5. Première connexion et migration

1. Ouvrir Paramètres > Synchronisation entre appareils.
2. Se connecter avec GitHub.
3. Si le cloud est vide, choisir « Envoyer mes données locales ».
4. Si une copie cloud existe, choisir explicitement de la charger (une sauvegarde locale JSON est téléchargée) ou de la remplacer par les données de cet appareil.
5. Après activation, les changements sont synchronisés automatiquement avec un contrôle de version.

En cas de modification concurrente, l'application suspend l'auto-synchronisation. Choisir la version cloud ou la version locale après avoir lu l'avertissement. Ne pas supprimer la sauvegarde JSON.

## Limites actuelles

- La taille maximale d'une sauvegarde cloud est limitée à 1 Mo.
- La synchronisation est au niveau de l'espace complet, pas élément par élément.
- La résolution de conflit demande une décision manuelle ; aucune fusion automatique n'est effectuée.
- Les fichiers audio sont locaux et ne sont pas envoyés au cloud.
- Prévoir des sauvegardes/export réguliers avant un usage important.
