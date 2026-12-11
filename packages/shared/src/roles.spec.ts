import { ROLES } from './roles.js';

describe('ROLES', () => {
  it('lists the three roles of an organization', () => {
    expect(ROLES).toEqual(['owner', 'manager', 'viewer']);
  });
});
