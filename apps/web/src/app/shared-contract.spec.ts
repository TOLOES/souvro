import { ROLES, type Role } from '@souvro/shared';

// CA-3 (#6): the front end compiles and runs with a type imported from packages/shared.
describe('Shared contract', () => {
  it('imports the roles from @souvro/shared', () => {
    const viewer: Role = 'viewer';
    expect(ROLES).toContain(viewer);
  });
});
