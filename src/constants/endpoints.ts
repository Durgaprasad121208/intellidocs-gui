/**
 * Centralized API Endpoints for IntelliDocs
 */
export { BACKEND_BASE_URL } from '@/config/env';

export const BASE_URL = '/api';

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SEND_OTP: '/auth/otp',
    FORGET_PASSWORD: '/auth/forget-password',
  },

  COMPANIES: {
    BASE: '/companies',
    BY_ID: (id: string) => `/companies/${id}`,
  },

  DEPARTMENTS: {
    BASE: '/department',
    BY_ID: (id: string) => `/department/${id}`,
    BY_COMPANY: (companyId: string) => `/department/company/${companyId}`,
  },

  ROLES: {
    BASE: '/roles',
    BY_ID: (id: string) => `/roles/${id}`,
    BY_COMPANY: (companyId: string) => `/roles/company/${companyId}`,
  },

  USERS: {
    BASE: '/user',
    BY_ID: (id: string) => `/user/${id}`,
  },

  PROJECTS: {
    BASE: '/projects',
    BY_COMPANY: (companyId: string) => `/projects/company/${companyId}`,
    BY_ID: (projectId: string) => `/projects/${projectId}`,
  },

  PROJECT_DEPARTMENTS: {
    BASE: '/project-departments',
    BY_ID: (id: string) => `/project-departments/${id}`,
    BY_PROJECT: (projectId: string) => `/project-departments/project/${projectId}`,
    EMPLOYEES: (projectDepartmentId: string) =>
      `/project-departments/${projectDepartmentId}/employees`,
  },

  PROJECT_DOCUMENTS: {
    BASE: '/project-documents',
    BY_ID: (documentId: string) => `/project-documents/${documentId}`,
    BY_DEPARTMENT: (departmentId: string) =>
      `/project-documents/department/${departmentId}`,
  },

  PROJECT_HANDOVERS: {
    BASE: '/project-handovers',
    BY_ID: (id: string) => `/project-handovers/${id}`,
    BY_PROJECT: (projectId: string) => `/project-handovers/project/${projectId}`,
  },
} as const;

export default API_ENDPOINTS;
