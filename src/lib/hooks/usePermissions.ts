'use client';

import { useCallback, useMemo } from 'react';
import { useAppSelector } from '@/redux/hooks';
import type { RoleModulePermission } from '@/lib/api/types';

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'approve';

export function hasModulePermission(
  role: string | null | undefined,
  permissions: RoleModulePermission[] | undefined,
  moduleKey: string,
  action: PermissionAction
): boolean {
  const normalizedRole = (role ?? '')
    .toUpperCase()
    .replace(/^ROLE_/, '')
    .replace(/[\s-]+/g, '_');

  if (normalizedRole === 'SUPER_ADMIN' || normalizedRole === 'COMPANY_ADMIN') {
    return true;
  }

  if (!Array.isArray(permissions) || permissions.length === 0) {
    return false;
  }

  const target = moduleKey.trim().toLowerCase();
  const row = permissions.find(
    (p) =>
      p.key?.trim().toLowerCase() === target ||
      p.module?.trim().toLowerCase() === target
  );

  if (!row) return false;
  return Boolean(row[action]);
}

export function usePermissions() {
  const auth = useAppSelector((state) => state.auth);

  const normalizedRole = useMemo(
    () =>
      (auth.role ?? '')
        .toUpperCase()
        .replace(/^ROLE_/, '')
        .replace(/[\s-]+/g, '_'),
    [auth.role]
  );

  const isSuperAdmin = normalizedRole === 'SUPER_ADMIN';
  const isCompanyAdmin = normalizedRole === 'COMPANY_ADMIN';
  const isAdmin = isSuperAdmin || isCompanyAdmin;

  const can = useCallback(
    (moduleKey: string, action: PermissionAction) =>
      hasModulePermission(auth.role, auth.permissions, moduleKey, action),
    [auth.permissions, auth.role]
  );

  const isDepartmentHead = useCallback(
    (departmentId?: string | null) => {
      if (!departmentId) return auth.headDepartmentIds.length > 0;
      return auth.headDepartmentIds.includes(departmentId);
    },
    [auth.headDepartmentIds]
  );

  return {
    userId: auth.userId,
    username: auth.username,
    name: auth.name,
    role: auth.role,
    normalizedRole,
    companyId: auth.companyId,
    departmentId: auth.departmentId,
    departmentName: auth.departmentName,
    permissions: auth.permissions,
    headDepartmentIds: auth.headDepartmentIds,
    isSuperAdmin,
    isCompanyAdmin,
    isAdmin,
    can,
    isDepartmentHead,
  };
}
