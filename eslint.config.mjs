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
  message: 'apps/api must not import apps/web: share code through packages/shared.',
};

const prismaMessage =
  'Prisma is only imported in the infrastructure layer: go through a repository (domain port).';

// Two patterns: a bare 'prisma' in a gitignore-style group would match any folder named prisma,
// which would also block prisma.module (AppModule needs it). The packages are matched by regex.
// prisma.service is blocked because it extends PrismaClient.
const prismaOutsideInfrastructure = [
  { regex: '^(@prisma/.+|prisma(/.*)?)$', message: prismaMessage },
  {
    group: ['**/prisma/generated', '**/prisma/generated/**', '**/prisma/prisma.service*'],
    message: prismaMessage,
  },
];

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

  // Package boundaries: apps/web and apps/api only depend on packages/shared.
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
              message: 'apps/web must not import apps/api: share code through packages/shared.',
            },
            {
              target: './apps/api',
              from: './apps/web',
              message: 'apps/api must not import apps/web: share code through packages/shared.',
            },
            {
              target: './packages/shared',
              from: './apps',
              message: 'packages/shared does not depend on any application.',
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
              message: 'apps/web must not import apps/api: share code through packages/shared.',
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
        { patterns: [apiImportsWeb, ...prismaOutsideInfrastructure] },
      ],
    },
  },
  // Prisma is only imported in the infrastructure layer (and in its config, migrations and seed).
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
              message:
                'packages/shared is plain TypeScript, usable by both front end and back end.',
            },
          ],
        },
      ],
    },
  },

  // Back end
  {
    files: ['apps/api/**/*.ts'],
    languageOptions: { globals: globals.node },
  },

  // Front end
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
