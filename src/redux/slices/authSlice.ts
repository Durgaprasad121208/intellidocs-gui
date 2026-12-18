import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ACCESS_TOKEN_KEY } from '@/lib/api/apiClient';
import type { RoleModulePermission } from '@/lib/api/types';

export const AUTH_USER_STORAGE_KEY = 'intellidocs_auth_user';

export interface AuthState {
  userId: string | null;
  username: string | null;
  name: string | null;
  role: string | null;
  roleId: string | null;
  companyId: string | null;
  departmentId: string | null;
  departmentName: string | null;
  permissions: RoleModulePermission[];
  headDepartmentIds: string[];
  isAuthenticated: boolean;
}

export interface SetCredentialsPayload {
  userId?: string | null;
  username?: string | null;
  name?: string | null;
  role?: string | null;
  roleId?: string | null;
  companyId?: string | null;
  departmentId?: string | null;
  departmentName?: string | null;
  permissions?: RoleModulePermission[] | null;
  headDepartmentIds?: string[] | null;
}

const initialState: AuthState = {
  userId: null,
  username: null,
  name: null,
  role: null,
  roleId: null,
  companyId: null,
  departmentId: null,
  departmentName: null,
  permissions: [],
  headDepartmentIds: [],
  isAuthenticated: false,
};

function persistAuthUser(state: AuthState) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(
    AUTH_USER_STORAGE_KEY,
    JSON.stringify({
      userId: state.userId,
      username: state.username,
      name: state.name,
      role: state.role,
      roleId: state.roleId,
      companyId: state.companyId,
      departmentId: state.departmentId,
      departmentName: state.departmentName,
      permissions: state.permissions,
      headDepartmentIds: state.headDepartmentIds,
    })
  );
}

export function extractRoleFromToken(token?: string | null): string | null {
  if (!token || typeof window === 'undefined') return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    );
    const parsed = JSON.parse(jsonPayload) as Record<string, unknown>;
    if (typeof parsed.role === 'string' && parsed.role.trim()) {
      return parsed.role.trim();
    }
    if (Array.isArray(parsed.roles) && typeof parsed.roles[0] === 'string') {
      return parsed.roles[0];
    }
    if (
      Array.isArray(parsed.authorities) &&
      typeof parsed.authorities[0] === 'string'
    ) {
      return parsed.authorities[0];
    }
  } catch {
    return null;
  }
  return null;
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<SetCredentialsPayload>) {
      state.userId = action.payload.userId ?? null;
      state.username = action.payload.username ?? null;
      state.name = action.payload.name ?? null;
      state.role = action.payload.role ?? null;
      state.roleId = action.payload.roleId ?? null;
      state.companyId = action.payload.companyId ?? null;
      state.departmentId = action.payload.departmentId ?? null;
      state.departmentName = action.payload.departmentName ?? null;
      state.permissions = Array.isArray(action.payload.permissions)
        ? action.payload.permissions
        : [];
      state.headDepartmentIds = Array.isArray(action.payload.headDepartmentIds)
        ? action.payload.headDepartmentIds
        : [];
      state.isAuthenticated = Boolean(
        action.payload.username || action.payload.name || action.payload.userId
      );
      persistAuthUser(state);
    },
    updateProfile(state, action: PayloadAction<SetCredentialsPayload>) {
      if (action.payload.userId !== undefined) state.userId = action.payload.userId ?? null;
      if (action.payload.username !== undefined) state.username = action.payload.username ?? null;
      if (action.payload.name !== undefined) state.name = action.payload.name ?? null;
      if (action.payload.role !== undefined) state.role = action.payload.role ?? null;
      if (action.payload.roleId !== undefined) state.roleId = action.payload.roleId ?? null;
      if (action.payload.companyId !== undefined) state.companyId = action.payload.companyId ?? null;
      if (action.payload.departmentId !== undefined) state.departmentId = action.payload.departmentId ?? null;
      if (action.payload.departmentName !== undefined) state.departmentName = action.payload.departmentName ?? null;
      if (action.payload.permissions !== undefined) {
        state.permissions = Array.isArray(action.payload.permissions)
          ? action.payload.permissions
          : [];
      }
      if (action.payload.headDepartmentIds !== undefined) {
        state.headDepartmentIds = Array.isArray(action.payload.headDepartmentIds)
          ? action.payload.headDepartmentIds
          : [];
      }
      persistAuthUser(state);
    },
    hydrateAuth(state) {
      if (typeof window === 'undefined') return;
      try {
        const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
        const token = localStorage.getItem(ACCESS_TOKEN_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SetCredentialsPayload;
          state.userId = parsed.userId ?? null;
          state.username = parsed.username ?? null;
          state.name = parsed.name ?? null;
          state.role = parsed.role ?? extractRoleFromToken(token);
          state.roleId = parsed.roleId ?? null;
          state.companyId = parsed.companyId ?? null;
          state.departmentId = parsed.departmentId ?? null;
          state.departmentName = parsed.departmentName ?? null;
          state.permissions = Array.isArray(parsed.permissions)
            ? parsed.permissions
            : [];
          state.headDepartmentIds = Array.isArray(parsed.headDepartmentIds)
            ? parsed.headDepartmentIds
            : [];
          state.isAuthenticated = Boolean(
            token || parsed.username || parsed.name || parsed.userId
          );
        } else if (token) {
          state.role = extractRoleFromToken(token);
          state.isAuthenticated = true;
        }
      } catch {
        // Ignore malformed storage
      }
    },
    clearCredentials(state) {
      state.userId = null;
      state.username = null;
      state.name = null;
      state.role = null;
      state.roleId = null;
      state.companyId = null;
      state.departmentId = null;
      state.departmentName = null;
      state.permissions = [];
      state.headDepartmentIds = [];
      state.isAuthenticated = false;
      if (typeof window !== 'undefined') {
        localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      }
    },
  },
});

export const { setCredentials, updateProfile, hydrateAuth, clearCredentials } =
  authSlice.actions;
export default authSlice.reducer;
