import { ROLES, type Role } from '@souvro/shared';

// CA-3 (#6) : l'API compile et s'exécute avec un type importé de packages/shared.
describe('Contrat partagé', () => {
  it('importe les rôles depuis @souvro/shared', () => {
    const owner: Role = 'owner';
    expect(ROLES).toContain(owner);
  });
});
