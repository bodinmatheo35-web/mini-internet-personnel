# Configuration Supabase — Mon Mini-Web

## État du projet

Le projet Supabase de production a été créé et vérifié :

- Nom : `mini-internet-personnel`
- Région : Europe (Paris), `eu-west-3`
- Project ref : `gtmxvzuvnxrzrycwcfpu`
- URL : `https://gtmxvzuvnxrzrycwcfpu.supabase.co`
- La migration `create_user_workspaces` a été exécutée.
- La table `public.user_workspaces` est créée avec RLS activée.
- Les contrôles Supabase de sécurité, performance et santé ne signalent aucun problème actuellement.

## Ce que fournit cette intégration

- Connexion via GitHub OAuth gérée par Supabase Auth.
- Une ligne privée par utilisateur dans `public.user_workspaces`.
- Les règles Row Level Security (RLS) limitent lecture, création et modification à la ligne dont `user_id` correspond à `auth.uid()`.
- L'écriture passe par la fonction `save_my_workspace`, en mode `SECURITY INVOKER` : les règles RLS restent actives pendant l'exécution.
- La fonction vérifie la version attendue avant toute mise à jour.
- Détection des modifications concurrentes : en cas de conflit, l'enregistrement automatique s'arrête et l'utilisateur choisit quelle version garder.
- Migration explicite des données locales : une sauvegarde JSON est téléchargée avant le remplacement du navigateur par la copie cloud.

Les fichiers audio temporaires ne sont pas synchronisés. Les données existantes dans `localStorage` ne sont pas effacées automatiquement.

## 1. Créer le projet Supabase

Le projet est déjà créé. Tableau de bord :

https://supabase.com/dashboard/project/gtmxvzuvnxrzrycwcfpu

URL du projet : `https://gtmxvzuvnxrzrycwcfpu.supabase.co`.

Dans Project Settings > API, utiliser la clé publishable (ou anon legacy). Ne jamais utiliser la clé `service_role` ou une clé secrète dans le navigateur ou dans Git.

## 2. Base de données

La migration a déjà été exécutée sur le projet connecté. Pour recréer la structure dans un autre environnement, utiliser :

`supabase/migrations/20261201195629_create_user_workspaces.sql`

La table active RLS. Les rôles anonymes n'ont aucun droit sur la table ni sur la fonction RPC. Les utilisateurs authentifiés peuvent lire, créer et modifier uniquement leur propre ligne ; aucune suppression directe n'est accordée.

## 3. Activer GitHub OAuth

1. Dans GitHub, ouvrir Settings > Developer settings > OAuth Apps > New OAuth App.
2. Nom de l'application : `Mon Mini-Web`.
3. Homepage URL : l'URL HTTPS de l'application publiée sur Vercel (à renseigner après le déploiement).
4. Authorization callback URL :

   `https://gtmxvzuvnxrzrycwcfpu.supabase.co/auth/v1/callback`

5. Créer l'application et copier son Client ID.
6. Générer un Client Secret.
7. Dans Supabase > Authentication > Sign In / Providers > GitHub, activer le fournisseur et renseigner le Client ID et le Client Secret de l'OAuth App.
8. Dans Supabase > Authentication > URL Configuration, définir le Site URL sur l'URL Vercel et ajouter cette même URL aux Redirect URLs autorisées. Ajouter aussi l'URL de prévisualisation Vercel si elle doit être utilisée pour tester.

Le Client Secret GitHub doit être saisi uniquement dans le tableau de bord Supabase, jamais dans le dépôt, dans le navigateur ou dans une variable `VITE_*`.

## 4. Configurer l'application

Copier `.env.example` vers `.env.local` pour un développement local et renseigner :

- `VITE_SUPABASE_URL=https://gtmxvzuvnxrzrycwcfpu.supabase.co`
- `VITE_SUPABASE_ANON_KEY` : la clé publishable du projet, qui commence par `sb_publishable_` (ou l'ancienne clé anon).

Ces valeurs sont publiques et utilisées par le navigateur. Les règles RLS et l'authentification constituent la frontière de sécurité ; la clé publishable ne remplace pas l'authentification.

Sur Vercel, ajouter les mêmes variables dans Project Settings > Environment Variables, pour Production et Preview, puis redéployer. Ne jamais y ajouter une clé `service_role`.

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
