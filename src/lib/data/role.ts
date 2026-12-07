export const SUPER_ADMIN = 'SUPER_ADMIN' as const;
export const ORG_ADMIN = 'ORG_ADMIN' as const;
export const DEPT_MANAGER = 'DEPT_MANAGER' as const;
export const ENGINEER = 'ENGINEER' as const;
export const REVIEWER = 'REVIEWER' as const;
export const CLIENT_VIEWER = 'CLIENT_VIEWER' as const;

export type Role =
  | typeof SUPER_ADMIN
  | typeof ORG_ADMIN
  | typeof DEPT_MANAGER
  | typeof ENGINEER
  | typeof REVIEWER
  | typeof CLIENT_VIEWER
  | string;
