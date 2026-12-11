/** Rôles d'un membre dans une organisation. Le back reste la source de vérité des droits. */
export const ROLES = ['owner', 'manager', 'viewer'] as const;

export type Role = (typeof ROLES)[number];
