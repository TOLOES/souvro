// @ts-check
import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';
import { importX } from 'eslint-plugin-import-x';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';

const apiImportsWeb = {
  group: ['@souvro/web', '@souvro/web/*'],
  message: 'apps/api ne doit pas importer apps/web : partage le code via packages/shared.',
};

const prismaOutsideInfrastructure = {
  group: ['@prisma/*', 'prisma', 'prisma/*', '**/prisma/generated', '**/prisma/generated/**'],
  message:
    'Prisma ne s’importe que dans la couche infrastructure : passe par un repository (port du domaine).',
};

export default defineConfig(
  {
    ignores: [
      '**/dist/',
      '**/coverage/',
      '**/.angular/',
      '**/out-tsc/',
      '**/node_modules/',
      'apps/api/src/infrastructure/prisma/generated/',
    ],
  },

  {
    files: ['**/*.{ts,js,mjs}'],
    extends: [eslint.configs.recommended, tseslint.configs.recommended],
  },

  // Frontières entre paquets : apps/web et apps/api ne dépendent que de packages/shared.
  {
    files: ['**/*.ts'],
    plugins: { 'import-x': importX },
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({
          project: ['apps/*/tsconfig.json', 'packages/*/tsconfig.json'],
          noWarnOnMultipleProjects: true,
        }),
      ],
    },
    rules: {
      'import-x/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './apps/web',
              from: './apps/api',
              message:
                'apps/web ne doit pas importer apps/api : partage le code via packages/shared.',
            },
            {
              target: './apps/api',
              from: './apps/web',
              message:
                'apps/api ne doit pas importer apps/web : partage le code via packages/shared.',
            },
            {
              target: './packages/shared',
              from: './apps',
              message: 'packages/shared ne dépend d’aucune application.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/web/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@souvro/api', '@souvro/api/*'],
              message:
                'apps/web ne doit pas importer apps/api : partage le code via packages/shared.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/api/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [apiImportsWeb, prismaOutsideInfrastructure] },
      ],
    },
  },
  // Prisma n'est importé que dans la couche infrastructure (et dans sa config, ses migrations, son seed).
  {
    files: [
      'apps/api/src/**/infrastructure/**/*.ts',
      'apps/api/prisma/**/*.ts',
      'apps/api/prisma.config.ts',
      'apps/api/test/integration/**/*.ts',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: [apiImportsWeb] }],
    },
  },
  {
    files: ['packages/shared/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@angular/*',
                '@nestjs/*',
                '@prisma/*',
                '@souvro/web',
                '@souvro/api',
                'node:*',
              ],
              message: 'packages/shared est du TypeScript pur, utilisable par le front et le back.',
            },
          ],
        },
      ],
    },
  },

  // Back
  {
    files: ['apps/api/**/*.ts'],
    languageOptions: { globals: globals.node },
  },

  // Front
  {
    files: ['apps/web/**/*.ts'],
    extends: [angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
    },
  },
  {
    files: ['apps/web/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },

  prettier,
);
