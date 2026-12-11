import { ROLES, type Role } from '@souvro/shared';

// CA-3 (#6) : le front compile et s'exécute avec un type importé de packages/shared.
describe('Contrat partagé', () => {
  it('importe les rôles depuis @souvro/shared', () => {
    const viewer: Role = 'viewer';
    expect(ROLES).toContain(viewer);
  });
});
