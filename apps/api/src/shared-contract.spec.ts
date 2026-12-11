import { ROLES, type Role } from '@souvro/shared';

// CA-3 (#6): the API compiles and runs with a type imported from packages/shared.
describe('Shared contract', () => {
  it('imports the roles from @souvro/shared', () => {
    const owner: Role = 'owner';
    expect(ROLES).toContain(owner);
  });
});
