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

### Démarrer

```sh
pnpm --filter @souvro/api start:dev   # API sur http://localhost:3000/api/v1
pnpm --filter @souvro/web start       # Front sur http://localhost:4200
pnpm --filter @souvro/shared dev      # Recompile shared à chaque modification
```

### Vérifier

| Commande            | Effet                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`         | ESLint sur tout le repo, frontières comprises                                                                          |
| `pnpm typecheck`    | TypeScript strict sur les trois paquets, templates Angular compris (`ngc`), sans rien écrire hors du build de `shared` |
| `pnpm test`         | Vitest sur les trois paquets et `tools`                                                                                |
| `pnpm build`        | Build des trois paquets, `shared` en premier                                                                           |
| `pnpm format`       | Formate le code avec Prettier                                                                                          |
| `pnpm format:check` | Vérifie le formatage sans modifier les fichiers (étape de la CI)                                                       |

La CI (`.github/workflows/ci.yml`) lance dans l'ordre `lint`, `format:check`, `typecheck`, `test` et `build` : pour reproduire un échec en local, lance la même commande.

Un seul paquet : `pnpm --filter @souvro/<web|api|shared> <script>`.
