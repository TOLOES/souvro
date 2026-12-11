import { ROLES } from './roles.js';

describe('ROLES', () => {
  it('liste les trois rôles d’une organisation', () => {
    expect(ROLES).toEqual(['owner', 'manager', 'viewer']);
  });
});
