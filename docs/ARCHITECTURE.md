# Architecture — Mon Mini-Web

## État actuel

Application monopage React + TypeScript servie par Vite, installable comme PWA. Les modules conservent leurs données dans le stockage local du navigateur. La synchronisation optionnelle utilise Supabase Auth et PostgreSQL.

## Organisation

- `src/main.tsx` : point d'entrée React et enregistrement du service worker en production.
- `src/App.tsx` : navigation, tableau de bord et modules.
- `src/CloudSyncPanel.tsx` : connexion GitHub et migration/synchronisation de l'espace.
- `src/lib/supabase.ts` : client Supabase configuré par variables d'environnement.
- `public/manifest.webmanifest` et `public/sw.js` : installation PWA et cache hors connexion.
- `supabase/migrations/` : schéma PostgreSQL, RLS et RPC de sauvegarde.
- `docs/SUPABASE_SETUP.md` : procédure de configuration du projet et OAuth.

## Authentification et sécurité

GitHub OAuth est géré par Supabase Auth. Le navigateur n'utilise que l'URL et la clé publishable/anon du projet. Le secret OAuth et toute clé service-role restent côté Supabase et ne doivent jamais être ajoutés au dépôt.

La table `user_workspaces` utilise une clé étrangère vers `auth.users`, RLS activée et une politique de lecture limitée à `auth.uid()`. Les écritures passent par `save_my_workspace`, une fonction SECURITY DEFINER avec `search_path` fixé, vérification de l'identité authentifiée, validation du JSON, limite de taille et contrôle de version. Aucun droit d'écriture direct n'est accordé au rôle client.

## Synchronisation et conflits

L'application ne pousse aucune donnée avant que l'utilisateur ait explicitement choisi d'initialiser le cloud ou de remplacer une copie existante. Lorsqu'une copie cloud existe, l'utilisateur peut la charger après téléchargement d'une sauvegarde locale, ou remplacer la copie cloud après confirmation.

Les sauvegardes utilisent un numéro de version. Si un autre appareil a modifié la ligne depuis la dernière lecture, la RPC renvoie la version actuelle sans l'écraser. L'application suspend alors la synchronisation et demande à l'utilisateur de choisir la copie à conserver.

La synchronisation actuelle porte sur l'espace complet (JSONB), avec une limite de 1 Mo et sans fusion automatique. Les fichiers audio temporaires ne sont pas synchronisés.

## Configuration et hébergement

Variables front-end nécessaires : `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Elles peuvent être publiques si RLS est correctement configurée. Ne jamais intégrer de clé service-role ni de secret OAuth au front-end.

La PWA et le callback OAuth nécessitent une URL HTTPS stable en production. Voir `docs/SUPABASE_SETUP.md`.
