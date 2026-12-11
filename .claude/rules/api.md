---
paths:
  - "apps/api/**"
---

# Backend NestJS

## Couches d'un module métier

| Couche | Contient | N'importe jamais |
| --- | --- | --- |
| `presentation` | Contrôleurs, validation des entrées, mapping vers les DTO | Prisma, logique métier |
| `application` | Cas d'usage (`CreateLeaseUseCase`), orchestration, transactions | Prisma, SDK externes |
| `domain` | Entités, règles pures, ports (classes abstraites) | NestJS, Prisma |
| `infrastructure` | Repositories Prisma, emails, stockage S3, client IA | Règles métier |

- Un port est une classe abstraite dans `domain`, utilisée comme jeton d'injection ; l'implémentation est liée dans le module avec `{ provide: Port, useClass: Impl }`.
- Injection par constructeur, dépendances `private readonly`. Providers singleton, aucun provider `REQUEST` : l'`organizationId` est passé explicitement du contrôleur au cas d'usage.
- Un module ne fait pas appel au repository d'un autre module. Il passe par un événement interne (`@nestjs/event-emitter`) ou par un cas d'usage exposé.

## Données et Prisma

- Schéma et migrations dans `apps/api/prisma/`. Une migration déjà fusionnée ne se modifie jamais : on en crée une nouvelle.
- Chaque requête d'un repository métier filtre sur `organizationId`. Chaque nouveau repository a un test qui vérifie qu'une organisation ne lit pas les données d'une autre.
- Montants en centimes (`Int`), identifiants UUID, `createdAt` et `updatedAt` partout.

## HTTP et sécurité

- Routes sous `/api/v1`. Corps validés par les schémas Zod de `packages/shared` ; champs inconnus rejetés.
- Validation native de Nest 12 avec Zod (Standard Schema) : `StandardSchemaValidationPipe` et `@Body({ schema })` ou `@Param('id', { schema })`, sans classes DTO ni `class-validator` (https://docs.nestjs.com/application/validation.md).
- Nest 12 et l'API sont en ESM : imports relatifs en `.js`, `import.meta.dirname` au lieu de `__dirname`, mocks Vitest (`vi.fn()`).
- Erreurs métier typées dans `domain`, traduites par le filtre global au format RFC 9457 (`application/problem+json`, `type` en `/errors/<slug>`).
- Autorisation en deux temps : un guard vérifie l'appartenance et le rôle ; le cas d'usage vérifie que la ressource appartient à l'organisation. Non-membre : 404.
- Mots de passe en argon2id, jamais loggés. Jetons (refresh, invitation) stockés hachés. Aucune donnée personnelle dans les logs.
- Configuration validée au démarrage par un schéma Zod : l'API refuse de démarrer si une variable manque.
- Chaque nouvel endpoint est décrit dans OpenAPI (`@nestjs/swagger`).

## Tests

- Règles de `domain` en TDD avec Vitest, sans NestJS.
- Cas d'usage testés avec des repositories en mémoire via `Test.createTestingModule`, chemins d'erreur compris.
- Intégration : Supertest contre un Postgres de test, pour les endpoints critiques et l'isolation entre organisations.
