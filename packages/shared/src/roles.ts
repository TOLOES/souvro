/** Roles of a member within an organization. The back end remains the source of truth for permissions. */
export const ROLES = ['owner', 'manager', 'viewer'] as const;

export type Role = (typeof ROLES)[number];
