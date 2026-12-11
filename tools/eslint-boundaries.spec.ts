import { ESLint } from 'eslint';

// CA-2 (#6) : les frontières entre paquets sont vérifiées par le lint.
// Le code est passé à ESLint comme s'il se trouvait au chemin indiqué, sans créer de fichier.
const eslint = new ESLint({ cwd: `${import.meta.dirname}/..` });

async function lint(filePath: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).map((m) => `${m.ruleId}: ${m.message}`);
}

describe('Frontières entre paquets', () => {
  it('refuse un import relatif de apps/api depuis apps/web', async () => {
    const errors = await lint(
      'apps/web/src/app/boundary.ts',
      "import { AppService } from '../../../api/src/app.service.js';\nexport const x = AppService;\n",
    );
    expect(errors).toEqual([expect.stringContaining('apps/web ne doit pas importer apps/api')]);
  });

  it('refuse un import relatif de apps/web depuis apps/api', async () => {
    const errors = await lint(
      'apps/api/src/boundary.ts',
      "import { App } from '../../web/src/app/app';\nexport const x = App;\n",
    );
    expect(errors).toEqual([expect.stringContaining('apps/api ne doit pas importer apps/web')]);
  });

  it('refuse le paquet @souvro/api depuis apps/web', async () => {
    const errors = await lint(
      'apps/web/src/app/boundary.ts',
      "import { AppModule } from '@souvro/api';\nexport const x = AppModule;\n",
    );
    expect(errors).toEqual([expect.stringContaining('apps/web ne doit pas importer apps/api')]);
  });

  it('refuse le paquet @souvro/web depuis apps/api', async () => {
    const errors = await lint(
      'apps/api/src/boundary.ts',
      "import { App } from '@souvro/web';\nexport const x = App;\n",
    );
    expect(errors).toEqual([expect.stringContaining('apps/api ne doit pas importer apps/web')]);
  });

  it('refuse un import relatif d’une application depuis packages/shared', async () => {
    const errors = await lint(
      'packages/shared/src/boundary.ts',
      "import { AppService } from '../../../apps/api/src/app.service.js';\nexport const x = AppService;\n",
    );
    expect(errors).toEqual([
      expect.stringContaining('packages/shared ne dépend d’aucune application'),
    ]);
  });

  it('refuse un import de framework dans packages/shared', async () => {
    const errors = await lint(
      'packages/shared/src/boundary.ts',
      "import { Injectable } from '@nestjs/common';\nexport const x = Injectable;\n",
    );
    expect(errors).toEqual([expect.stringContaining('packages/shared est du TypeScript pur')]);
  });

  it('refuse le client Prisma hors de la couche infrastructure', async () => {
    const generated = await lint(
      'apps/api/src/leases/application/create-lease.use-case.ts',
      "import { PrismaClient } from '../../infrastructure/prisma/generated/client.js';\nexport const x = PrismaClient;\n",
    );
    const pkg = await lint(
      'apps/api/src/leases/domain/lease.ts',
      "import { Prisma } from '@prisma/client';\nexport const x = Prisma;\n",
    );
    expect(generated).toEqual([
      expect.stringContaining('Prisma ne s’importe que dans la couche infrastructure'),
    ]);
    expect(pkg).toEqual([
      expect.stringContaining('Prisma ne s’importe que dans la couche infrastructure'),
    ]);
  });

  it('accepte le client Prisma dans la couche infrastructure', async () => {
    const errors = await lint(
      'apps/api/src/leases/infrastructure/prisma-lease.repository.ts',
      "import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';\nimport { Prisma } from '../../infrastructure/prisma/generated/client.js';\nexport const x = [PrismaService, Prisma];\n",
    );
    expect(errors).toEqual([]);
  });

  it('accepte @souvro/shared dans les deux applications', async () => {
    const code = "import { ROLES } from '@souvro/shared';\nexport const x = ROLES;\n";
    expect(await lint('apps/web/src/app/boundary.ts', code)).toEqual([]);
    expect(await lint('apps/api/src/boundary.ts', code)).toEqual([]);
  });
});
