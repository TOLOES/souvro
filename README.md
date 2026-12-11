# Souvro

[![CI](https://github.com/TOLOES/souvro/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/TOLOES/souvro/actions/workflows/ci.yml?query=branch%3Adevelop)

Application de gestion locative (biens, baux, loyers, quittances) : Angular 22, NestJS 12 et TypeScript 6 dans un monorepo pnpm.

## Structure

| Dossier           | Contenu                                               |
| ----------------- | ----------------------------------------------------- |
| `apps/web`        | Application Angular 22                                |
| `apps/api`        | API NestJS 12                                         |
| `packages/shared` | Types et schémas partagés, en TypeScript pur          |
| `tools`           | Tests de la configuration du repo (frontières ESLint) |

`apps/web` et `apps/api` dépendent de `packages/shared`, jamais l'une de l'autre : le lint le vérifie.

## Lancer le projet en local

### Prérequis

- **Node.js 26** : la version est fixée dans `.nvmrc`, et `pnpm install` échoue avec une autre version majeure.
  ```sh
  nvm install && nvm use
  ```
- **Docker Engine 25 ou plus** avec Docker Compose v2, pour les services externes (testé avec Docker 29 et Compose v5.8 ; `start_interval` des contrôles de santé demande Docker Engine 25).
- **pnpm 12**, activé par corepack (version fixée par `packageManager` dans `package.json`). Depuis Node 25, corepack n'est plus livré avec Node :
  ```sh
  npm install -g corepack
  corepack enable
  ```

### Installation

```sh
cp .env.example .env
pnpm install
```

Les scripts `start` de l'API chargent `.env` (option `--env-file` du CLI Nest). L'installation construit aussi `packages/shared`, dont les deux applications importent la version compilée.

### Services locaux

PostgreSQL, Mailpit et RustFS tournent en conteneurs (`compose.yaml`) ; leurs identifiants viennent de `.env`.

```sh
docker compose up -d --wait   # démarre les services et attend qu'ils soient sains
docker compose ps             # état et contrôle de santé de chaque service
docker compose logs -f <service>
docker compose down           # arrête les services, les données sont conservées
docker compose down -v        # arrête et SUPPRIME les données (volumes)
```

| Service    | Rôle                               | Adresse                                                                     |
| ---------- | ---------------------------------- | --------------------------------------------------------------------------- |
| PostgreSQL | Base de données                    | `localhost:5432` (`DATABASE_URL`)                                           |
| Mailpit    | Reçoit les emails envoyés en dév   | SMTP `localhost:1025`, interface http://localhost:8025                      |
| RustFS     | Stockage de fichiers compatible S3 | API S3 http://localhost:9000, console http://localhost:9001/rustfs/console/ |

- Les ports sont exposés sur `127.0.0.1` uniquement et se changent dans `.env`. `DATABASE_URL` et `S3_ENDPOINT` contiennent le port et les identifiants en dur : mets-les à jour en même temps.
- `POSTGRES_USER`, `POSTGRES_PASSWORD` et `POSTGRES_DB` ne sont lus qu'à la création du volume. Pour les changer ensuite, `docker compose down -v` puis `up` (les données sont perdues).
- Le bucket `S3_BUCKET` est créé au démarrage par RustFS lui-même (bootstrap de l'image) ; le service n'est déclaré sain qu'une fois le bucket présent.
- RustFS remplace MinIO, dont les images Docker ne sont plus publiées : l'API lui parle en S3 standard.
- Console RustFS : identifiants `S3_ACCESS_KEY` / `S3_SECRET_KEY` de `.env`.

### Démarrer

```sh
pnpm --filter @souvro/api start:dev   # API sur http://localhost:3000/api/v1
pnpm --filter @souvro/web start       # Front sur http://localhost:4200
pnpm --filter @souvro/shared dev      # Recompile shared à chaque modification
```

### Base de données

Prisma 7 (`apps/api/prisma/`) ; les services de `docker compose` doivent tourner.

| Commande          | Effet                                                                             |
| ----------------- | --------------------------------------------------------------------------------- |
| `pnpm db:migrate` | Crée une migration à partir de `schema.prisma` et l'applique à la base de dev     |
| `pnpm db:deploy`  | Applique les migrations existantes sans en créer (CI, production)                 |
| `pnpm db:seed`    | Insère les comptes de démonstration (relançable sans doublon)                     |
| `pnpm db:reset`   | Supprime et recrée la base de dev, puis applique les migrations (données perdues) |
| `pnpm db:check`   | Vérifie que la base migrée correspond à `schema.prisma` (migration oubliée)       |
| `pnpm db:studio`  | Interface web pour parcourir les données                                          |

#### Comptes de démonstration

Créés par `pnpm db:seed`, mot de passe commun `souvro-demo` (données de développement uniquement).

| Email                       | Organisation                               | Rôle                     |
| --------------------------- | ------------------------------------------ | ------------------------ |
| `particulier@souvro.local`  | Patrimoine de Camille Martin (particulier) | Propriétaire (`owner`)   |
| `agence@souvro.local`       | Agence Horizon Immobilier (agence)         | Propriétaire (`owner`)   |
| `gestionnaire@souvro.local` | Agence Horizon Immobilier                  | Gestionnaire (`manager`) |
| `lecteur@souvro.local`      | Agence Horizon Immobilier                  | Lecteur (`viewer`)       |

Le client Prisma est généré dans `apps/api/src/infrastructure/prisma/generated/` (non versionné) à chaque `pnpm install`, ou avec `pnpm --filter @souvro/api db:generate` après une modification du schéma. Une migration fusionnée ne se modifie jamais : on en crée une nouvelle.

### Vérifier

| Commande                | Effet                                                                                                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`             | ESLint sur tout le repo, frontières comprises                                                                          |
| `pnpm typecheck`        | TypeScript strict sur les trois paquets, templates Angular compris (`ngc`), sans rien écrire hors du build de `shared` |
| `pnpm test`             | Vitest sur les trois paquets et `tools` (tests unitaires)                                                              |
| `pnpm build`            | Build des trois paquets, `shared` en premier                                                                           |
| `pnpm test:integration` | Tests `*.int-spec.ts` de l'API contre PostgreSQL, sur une base `<base>_test` dédiée                                    |
| `pnpm format`           | Formate le code avec Prettier                                                                                          |
| `pnpm format:check`     | Vérifie le formatage sans modifier les fichiers (étape de la CI)                                                       |

La CI (`.github/workflows/ci.yml`) lance dans l'ordre `lint`, `format:check`, `typecheck`, `test`, `test:integration` et `build` : pour reproduire un échec en local, lance la même commande.

Un seul paquet : `pnpm --filter @souvro/<web|api|shared> <script>`.
