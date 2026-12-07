export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'approve';

export interface ModulePermissionRow {
  key: string;
  module: string;
  iconName:
    | 'projects'
    | 'documents'
    | 'ai'
    | 'handoffs'
    | 'transmittals'
    | 'vault'
    | 'users'
    | 'audit';
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
}

export interface RoleDefinition {
  key: string;
  name: string;
  description: string;
  isSystem: boolean;
  usersCount: number;
  permissions: ModulePermissionRow[];
}

export interface NewRoleFormValues {
  name: string;
  description: string;
  cloneFromRoleKey?: string;
}
