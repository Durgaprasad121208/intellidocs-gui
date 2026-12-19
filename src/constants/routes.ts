/**
 * Centralized Frontend Route Constants
 */
export const ROUTES = {
  ROOT: '/',
  LOGIN: '/login',

  SUPER_ADMIN: {
    DASHBOARD: '/super-admin/dashboard',
    ORGANISATIONS: '/super-admin/organisations',
    COMPANIES: '/super-admin/companies',
    PLANS: '/super-admin/plans',
    AUDIT: '/super-admin/audit',
    SETTINGS: '/super-admin/settings',
  },

  ORG_ADMIN: {
    DASHBOARD: '/org-admin/dashboard',
    DEPARTMENTS: '/org-admin/departments',
    USERS: '/org-admin/users',
    USER_DIRECTORY: '/org-admin/user-directory',
    ROLES: '/org-admin/roles',
    WORKFLOWS: '/org-admin/workflows',
    TEMPLATES: '/org-admin/templates',
    REPORTS: '/org-admin/reports',
    SETTINGS: '/org-admin/settings',
  },

  DEPT_MANAGER: {
    DASHBOARD: '/dashboard',
    HANDOFFS: '/handoffs',
    TEAM: '/team',
    REPORTS: '/reports',
  },

  PROJECTS: {
    LIST: '/projects',
    DETAIL: (code: string) => `/projects/${code}`,
  },

  DOCUMENTS: {
    AI_STUDIO: '/ai-studio',
    OCR: '/ocr',
    MY_FILES: '/my-files',
  },

  REVIEWS: {
    QUEUE: '/reviews',
    APPROVED: '/reviews/approved',
  },

  CLIENTS: '/clients',

  TRANSMITTALS: '/transmittals',

  CLIENT_REVIEW: (token: string) => `/client-review/${token}`,

  AUDIT: '/audit',
} as const;

export default ROUTES;
