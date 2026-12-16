import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  ProjectDocumentsRequest,
  ProjectDocumentsResponse,
} from '../types';

function buildFormData(payload: Partial<ProjectDocumentsRequest>): FormData {
  const formData = new FormData();
  if (payload.projectDepartmentId) {
    formData.append('projectDepartmentId', payload.projectDepartmentId);
  }
  if (payload.folderId) {
    formData.append('folderId', payload.folderId);
  }
  if (payload.documentName) {
    formData.append('documentName', payload.documentName);
  }
  if (payload.documentUrl) {
    formData.append('documentUrl', payload.documentUrl);
  }
  if (payload.description !== undefined) {
    formData.append('description', payload.description);
  }
  return formData;
}

export const projectDocumentService = {
  async upload(
    payload: ProjectDocumentsRequest
  ): Promise<ApiResponse<ProjectDocumentsResponse>> {
    const { data } = await apiClient.post<ApiResponse<ProjectDocumentsResponse>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.BASE,
      buildFormData(payload),
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data;
  },

  async getById(
    documentId: string
  ): Promise<ApiResponse<ProjectDocumentsResponse>> {
    const { data } = await apiClient.get<ApiResponse<ProjectDocumentsResponse>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.BY_ID(documentId)
    );
    return data;
  },

  async getByDepartment(
    departmentId: string
  ): Promise<ApiResponse<ProjectDocumentsResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<ProjectDocumentsResponse[]>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.BY_DEPARTMENT(departmentId)
    );
    return data;
  },

  async getByProject(
    projectId: string
  ): Promise<ApiResponse<ProjectDocumentsResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<ProjectDocumentsResponse[]>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.BY_PROJECT(projectId)
    );
    return data;
  },

  async update(
    documentId: string,
    payload: Partial<ProjectDocumentsRequest>
  ): Promise<ApiResponse<ProjectDocumentsResponse>> {
    const { data } = await apiClient.put<ApiResponse<ProjectDocumentsResponse>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.BY_ID(documentId),
      buildFormData(payload),
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data;
  },

  async remove(documentId: string): Promise<ApiResponse<void>> {
    const { data } = await apiClient.delete<ApiResponse<void>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.BY_ID(documentId)
    );
    return data;
  },

  async getReviews(
    status?: string
  ): Promise<ApiResponse<ProjectDocumentsResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<ProjectDocumentsResponse[]>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.REVIEWS,
      { params: status && status !== 'ALL' ? { status } : undefined }
    );
    return data;
  },

  async submitForReview(
    documentId: string
  ): Promise<ApiResponse<ProjectDocumentsResponse>> {
    const { data } = await apiClient.post<ApiResponse<ProjectDocumentsResponse>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.SUBMIT(documentId)
    );
    return data;
  },

  async approve(
    documentId: string,
    comments?: string
  ): Promise<ApiResponse<ProjectDocumentsResponse>> {
    const { data } = await apiClient.put<ApiResponse<ProjectDocumentsResponse>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.APPROVE(documentId),
      comments ? { comments } : {}
    );
    return data;
  },

  async reject(
    documentId: string,
    comments: string
  ): Promise<ApiResponse<ProjectDocumentsResponse>> {
    const { data } = await apiClient.put<ApiResponse<ProjectDocumentsResponse>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.REJECT(documentId),
      { comments }
    );
    return data;
  },
};
