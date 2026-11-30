# Architecture — Mon Mini-Web

## État actuel

La version 0.1 est une application monopage React + TypeScript servie par Vite.
Les modules sont réunis dans une interface unique et utilisent le stockage local du navigateur pour conserver les données entre les visites sur le même navigateur.

## Organisation

- `src/main.tsx` : point d'entrée React.
- `src/App.tsx` : navigation, tableau de bord et modules.
- `src/styles.css` : thème, composants et responsive.
- `docs/ROADMAP.md` : étapes prévues.

## Données locales

Les notes, jeux, événements et préférence de thème sont conservés dans `localStorage`.
Les fichiers audio sont sélectionnés depuis l'appareil et lus via des URL temporaires du navigateur. Ils ne sont pas téléversés et il faudra les réimporter après rechargement.

## Prochaine évolution

Extraire les modules en composants indépendants, puis ajouter une API backend avec validation des données et une base PostgreSQL. L'authentification GitHub ne doit être ajoutée qu'avec un serveur qui protège les secrets OAuth ; aucun secret ne doit être placé dans le code front-end.
