import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ACCESS_TOKEN_KEY } from '@/lib/api/apiClient';

export const AUTH_USER_STORAGE_KEY = 'intellidocs_auth_user';

export interface AuthState {
  userId: string | null;
  username: string | null;
  name: string | null;
  role: string | null;
  isAuthenticated: boolean;
}

export interface SetCredentialsPayload {
  userId?: string | null;
  username?: string | null;
  name?: string | null;
  role?: string | null;
}

const initialState: AuthState = {
  userId: null,
  username: null,
  name: null,
  role: null,
  isAuthenticated: false,
};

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
      state.isAuthenticated = Boolean(
        action.payload.username || action.payload.name || action.payload.userId
      );

      if (typeof window !== 'undefined') {
        localStorage.setItem(
          AUTH_USER_STORAGE_KEY,
          JSON.stringify({
            userId: state.userId,
            username: state.username,
            name: state.name,
            role: state.role,
          })
        );
      }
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
      state.isAuthenticated = false;
      if (typeof window !== 'undefined') {
        localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      }
    },
  },
});

export const { setCredentials, hydrateAuth, clearCredentials } =
  authSlice.actions;
export default authSlice.reducer;
