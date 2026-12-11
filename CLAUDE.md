# Souvro

Application de gestion locative (biens, baux, loyers, quittances) en monolithe modulaire : Angular 22 + NestJS 12 + Prisma/PostgreSQL, workspace pnpm, Node 26. Projet portfolio public : chaque ligne doit pouvoir être justifiée en entretien.

- Architecture et décisions : document de référence https://claude.ai/artifact/1wNHwTJxj19fW4GM4QkT8E, ADR dans `docs/adr/`
- Tickets : issues GitHub de `TOLOES/souvro`, board https://github.com/users/TOLOES/projects/2
- Règles détaillées par zone du code : `.claude/rules/` (chargées seulement quand Claude touche ces fichiers)

## Mode de travail : le développeur écrit le code métier

Sur ce repo, le développeur écrit le code métier. Claude explique, challenge et relit ; il prend en charge la configuration et l'outillage.

- **Lecture : libre.** Lis tout le repo (code, tests, configuration, historique git) autant que nécessaire pour comprendre, expliquer ou relire.
- **Code métier : le développeur l'écrit.** Endpoints, cas d'usage, domaine et repositories côté `apps/api` ; composants, pages et stores côté `apps/web` ; schémas de `packages/shared`. Claude n'y écrit que sur autorisation explicite pour une tâche précise (« tu peux modifier le guard des rôles »), qui ne couvre pas les suivantes. Sinon, il aide selon les niveaux ci-dessous.
- **Configuration et outillage : Claude peut écrire.** Workspace pnpm, tsconfig, ESLint, Prettier, Docker, CI (`.github/`), scripts, squelettes générés par les CLI et tickets `[Chore]` d'outillage.
- Hors code, Claude peut écrire sans demander : tickets via `/po-souvro`, comptes rendus de relecture, brouillons dans la conversation.

Niveaux d'aide sur le code métier, du plus léger au plus complet :

1. **Piste** : une question ou un indice, sans code.
2. **Explication** : le concept, le lien vers la doc officielle, du pseudo-code si utile.
3. **Exemple ciblé** : un extrait de 15 lignes maximum sur un point précis, à adapter et retaper.
4. **Solution** : du code complet dans la conversation, uniquement si le développeur écrit « niveau 4 ». Chaque ligne est alors expliquée.

Par défaut, réponds au niveau 1 ou 2. Monte d'un niveau seulement si le développeur le demande ou reste bloqué après deux échanges.

Quand Claude modifie du code (configuration, ou code métier sur autorisation) : il travaille sur la branche du ticket, montre le diff, lance les vérifications ci-dessous, et ne commite ni ne pousse sans accord.

## Commandes

Créées par les tickets #6 (workspace), #7 (Docker) et #9 (Prisma). Tant qu'un script n'existe pas dans `package.json`, ne l'invente pas : dis-le.

- Installation : `pnpm install`
- Services locaux (PostgreSQL, Mailpit, RustFS) : `docker compose up -d --wait`
- Vérifications sur tout le workspace : `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`
- Un seul paquet : `pnpm --filter @souvro/<web|api|shared> <script>`
- Un seul fichier de test : `pnpm --filter @souvro/<api|shared> exec vitest run <chemin/du/fichier.spec.ts>` ; pour le front, `pnpm --filter @souvro/web test --include <chemin/relatif/à/src>` (le builder Angular fournit la compilation et TestBed à Vitest)
- Base de données : `pnpm db:migrate`, `pnpm db:seed` ; tests d'intégration (PostgreSQL de `docker compose` requis) : `pnpm test:integration`, fichiers `*.int-spec.ts`

## Vérifier avant de dire « terminé »

- Lance `pnpm lint`, `pnpm typecheck` et `pnpm test` sur les paquets touchés, et donne le résultat réel.
- Rapproche le travail des critères d'acceptation de l'issue (CA-1, CA-2…) : chaque CA est couvert par un test ou une vérification décrite.
- Avant une PR : `/revue <numéro-issue>` lance une relecture indépendante du diff.

## Git et GitHub

- `develop` est la branche par défaut et d'intégration. `main` est la production : elle ne reçoit que des PR de release depuis `develop`.
- Une branche par ticket depuis `develop` : `feat/<n°>-<sujet>`, `fix/<n°>-<sujet>`, `chore/<n°>-<sujet>`. `/demarrer-ticket <n°>` la prépare.
- Commits au format Conventional Commits, en anglais et à l'impératif (`feat(auth): add refresh token rotation`). Les PR sont aussi en anglais (titre et description) : la fusion en squash fait du titre le commit sur `develop`. PR vers `develop` avec `Closes #<n°>`, fusion en squash.
- Ne pousse jamais sans accord du développeur, ni sur `main`, ni en force.

## Architecture : ce qui ne se voit pas dans le code

- `apps/web` et `apps/api` dépendent de `packages/shared`, jamais l'un de l'autre. `packages/shared` est du TypeScript pur (types, schémas Zod).
- Backend : modules métier découpés en `presentation`, `application`, `domain`, `infrastructure`. Prisma n'est importé que dans `infrastructure`.
- Multi-organisation : chaque table métier porte `organizationId`, filtré dans chaque repository. Un membre d'une autre organisation reçoit 404, jamais 403.
- Rôles : `owner` (Propriétaire), `manager` (Gestionnaire), `viewer` (Lecteur). Le back est la source de vérité ; le front masque seulement.
- Montants en centimes (entiers), identifiants UUID, dates en UTC.
- Langue : le code est en anglais (identifiants, commentaires, noms de tests, messages d'erreur et de log, étapes de CI). Restent en français les textes affichés aux utilisateurs, la documentation (README, ADR), les issues et les données de démonstration.
- API sous `/api/v1`, erreurs au format RFC 9457 avec un `type` en `/errors/<slug>`.

## Pièges

- Angular 22, NestJS 12, TypeScript 6 et Node 26 sont plus récents que l'essentiel des exemples en ligne. Vérifie une API dans la doc officielle (angular.dev, docs.nestjs.com, prisma.io/docs) avant de la recommander.
- Pas de `NgModule`, de `*ngIf`, de `subscribe()` manuel dans les composants, ni d'injection par constructeur côté Angular : ce sont les anciens patterns.
- Aucun secret dans le repo : `.env` est ignoré, seul `.env.example` est versionné. Ne lis pas `.env`.

## Outils Claude du projet

- `/demarrer-ticket <n°>` : lit l'issue, vérifie ses dépendances, crée la branche et liste les critères d'acceptation à couvrir.
- `/revue [n°]` : relecture du diff par le subagent `reviewer` (lecture seule) au regard du ticket et des règles du projet.
- `/po-souvro [périmètre]` : rédige et publie des tickets de Product Owner (epics, stories, maquettes, contrats d'API).
- Préférences personnelles : `CLAUDE.local.md` à la racine (ignoré par git).
