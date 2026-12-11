import { ESLint } from 'eslint';

// CA-2 (#6): package boundaries are enforced by the linter.
// The code is linted as if it lived at the given path, without creating any file.
const eslint = new ESLint({ cwd: `${import.meta.dirname}/..` });

async function lint(filePath: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).map((m) => `${m.ruleId}: ${m.message}`);
}

describe('Package boundaries', () => {
  it('rejects a relative import of apps/api from apps/web', async () => {
    const errors = await lint(
      'apps/web/src/app/boundary.ts',
      "import { AppService } from '../../../api/src/app.service.js';\nexport const x = AppService;\n",
    );
    expect(errors).toEqual([expect.stringContaining('apps/web must not import apps/api')]);
  });

  it('rejects a relative import of apps/web from apps/api', async () => {
    const errors = await lint(
      'apps/api/src/boundary.ts',
      "import { App } from '../../web/src/app/app';\nexport const x = App;\n",
    );
    expect(errors).toEqual([expect.stringContaining('apps/api must not import apps/web')]);
  });

  it('rejects the @souvro/api package from apps/web', async () => {
    const errors = await lint(
      'apps/web/src/app/boundary.ts',
      "import { AppModule } from '@souvro/api';\nexport const x = AppModule;\n",
    );
    expect(errors).toEqual([expect.stringContaining('apps/web must not import apps/api')]);
  });

  it('rejects the @souvro/web package from apps/api', async () => {
    const errors = await lint(
      'apps/api/src/boundary.ts',
      "import { App } from '@souvro/web';\nexport const x = App;\n",
    );
    expect(errors).toEqual([expect.stringContaining('apps/api must not import apps/web')]);
  });

  it('rejects a relative import of an application from packages/shared', async () => {
    const errors = await lint(
      'packages/shared/src/boundary.ts',
      "import { AppService } from '../../../apps/api/src/app.service.js';\nexport const x = AppService;\n",
    );
    expect(errors).toEqual([
      expect.stringContaining('packages/shared does not depend on any application'),
    ]);
  });

  it('rejects a framework import in packages/shared', async () => {
    const errors = await lint(
      'packages/shared/src/boundary.ts',
      "import { Injectable } from '@nestjs/common';\nexport const x = Injectable;\n",
    );
    expect(errors).toEqual([expect.stringContaining('packages/shared is plain TypeScript')]);
  });

  it('rejects the Prisma client outside the infrastructure layer', async () => {
    const generated = await lint(
      'apps/api/src/leases/application/create-lease.use-case.ts',
      "import { PrismaClient } from '../../infrastructure/prisma/generated/client.js';\nexport const x = PrismaClient;\n",
    );
    const pkg = await lint(
      'apps/api/src/leases/domain/lease.ts',
      "import { Prisma } from '@prisma/client';\nexport const x = Prisma;\n",
    );
    expect(generated).toEqual([
      expect.stringContaining('Prisma is only imported in the infrastructure layer'),
    ]);
    expect(pkg).toEqual([
      expect.stringContaining('Prisma is only imported in the infrastructure layer'),
    ]);
  });

  it('rejects PrismaService outside the infrastructure layer', async () => {
    const errors = await lint(
      'apps/api/src/leases/application/create-lease.use-case.ts',
      "import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';\nexport const x = PrismaService;\n",
    );
    expect(errors).toEqual([
      expect.stringContaining('Prisma is only imported in the infrastructure layer'),
    ]);
  });

  it('accepts PrismaModule in the application root module', async () => {
    const errors = await lint(
      'apps/api/src/app.module.ts',
      "import { PrismaModule } from './infrastructure/prisma/prisma.module.js';\nexport const x = PrismaModule;\n",
    );
    expect(errors).toEqual([]);
  });

  it('accepts the Prisma client in the infrastructure layer', async () => {
    const errors = await lint(
      'apps/api/src/leases/infrastructure/prisma-lease.repository.ts',
      "import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';\nimport { Prisma } from '../../infrastructure/prisma/generated/client.js';\nexport const x = [PrismaService, Prisma];\n",
    );
    expect(errors).toEqual([]);
  });

  it('accepts @souvro/shared in both applications', async () => {
    const code = "import { ROLES } from '@souvro/shared';\nexport const x = ROLES;\n";
    expect(await lint('apps/web/src/app/boundary.ts', code)).toEqual([]);
    expect(await lint('apps/api/src/boundary.ts', code)).toEqual([]);
  });
});
