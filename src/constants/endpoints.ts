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
    PERMISSIONS: (id: string) => `/roles/${id}/permissions`,
  },

  USERS: {
    BASE: '/user',
    ME: '/user/me',
    BY_ID: (id: string) => `/user/${id}`,
    USER_DIRECTORY: '/user/user-directory',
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
    ALL_BY_PROJECT: (projectId: string) =>
      `/project-departments/project/${projectId}/all`,
    EMPLOYEES: (projectDepartmentId: string) =>
      `/project-departments/${projectDepartmentId}/employees`,
  },

  PROJECT_FOLDERS: {
    BASE: '/project-folders',
    BY_PROJECT: (projectId: string) => `/project-folders/project/${projectId}`,
    TREE_BY_PROJECT: (projectId: string) =>
      `/project-folders/project/${projectId}/tree`,
    BY_ID: (folderId: string) => `/project-folders/${folderId}`,
  },

  PROJECT_DOCUMENTS: {
    BASE: '/project-documents',
    BY_ID: (documentId: string) => `/project-documents/${documentId}`,
    BY_DEPARTMENT: (departmentId: string) =>
      `/project-documents/department/${departmentId}`,
    BY_PROJECT: (projectId: string) =>
      `/project-documents/project/${projectId}`,
    REVIEWS: '/project-documents/reviews',
    SUBMIT: (documentId: string) => `/project-documents/${documentId}/submit`,
    APPROVE: (documentId: string) => `/project-documents/${documentId}/approve`,
    REJECT: (documentId: string) => `/project-documents/${documentId}/reject`,
  },

  PROJECT_HANDOVERS: {
    BASE: '/project-handovers',
    BY_ID: (id: string) => `/project-handovers/${id}`,
    BY_PROJECT: (projectId: string) => `/project-handovers/project/${projectId}`,
  },

  AI: {
    GENERATE: '/ai/generate',
    STATUS: '/ai/status',
  },

  DOCUMENTS_OCR: {
    EXTRACT: '/documents/extract',
    OCR: '/documents/ocr',
  },

  AI_CHATS: {
    BASE: '/ai-chats',
  },

  DOCUMENT_VERSIONS: {
    BASE: '/document-versions',
    BY_DOCUMENT: (documentId: string) =>
      `/document-versions/document/${documentId}`,
    BY_PROJECT: (projectId: string) =>
      `/document-versions/project/${projectId}`,
  },

  AUDIT_LOGS: {
    BASE: '/audit-logs',
  },

  CLIENTS: {
    BASE: '/clients',
    BY_ID: (id: string) => `/clients/${id}`,
  },

  CLIENT_SHARES: {
    BASE: '/client-shares',
    SEND: '/client-shares/send',
    SEND_FOLDER: '/client-shares/send-folder',
    BY_PROJECT: (projectId: string) => `/client-shares/project/${projectId}`,
    BY_DOCUMENT: (documentId: string) => `/client-shares/document/${documentId}`,
  },

  PUBLIC_CLIENT_DOCUMENTS: {
    BY_TOKEN: (token: string) => `/public/client-documents/${token}`,
    FEEDBACK: (token: string) => `/public/client-documents/${token}/feedback`,
  },
} as const;

export default API_ENDPOINTS;
