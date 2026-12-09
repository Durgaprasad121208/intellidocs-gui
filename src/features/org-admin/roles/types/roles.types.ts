import type { RoleRequest, RoleResponse } from '@/lib/api';

export type RoleItem = RoleResponse;
export type RoleFormValues = RoleRequest;

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'approve';

export interface ModulePermissionRow {
  key: string;
  module: string;
  iconName: 'projects' | 'documents' | 'ai' | 'handoffs' | 'users' | 'audit';
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
}
