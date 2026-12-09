import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  ProjectDocumentsRequest,
  ProjectDocumentsResponse,
} from '../types';

const toFormData = (payload: ProjectDocumentsRequest): FormData => {
  const formData = new FormData();
  formData.append('projectDepartmentId', payload.projectDepartmentId);
  formData.append('documentName', payload.documentName);
  formData.append('documentUrl', payload.documentUrl);
  if (payload.description) {
    formData.append('description', payload.description);
  }
  return formData;
};

export const projectDocumentService = {
  async upload(
    payload: ProjectDocumentsRequest
  ): Promise<ApiResponse<ProjectDocumentsResponse>> {
    const { data } = await apiClient.post<ApiResponse<ProjectDocumentsResponse>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.BASE,
      toFormData(payload),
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
    const { data } = await apiClient.get<
      ApiResponse<ProjectDocumentsResponse[]>
    >(API_ENDPOINTS.PROJECT_DOCUMENTS.BY_DEPARTMENT(departmentId));
    return data;
  },

  async update(
    documentId: string,
    payload: ProjectDocumentsRequest
  ): Promise<ApiResponse<ProjectDocumentsResponse>> {
    const { data } = await apiClient.put<ApiResponse<ProjectDocumentsResponse>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.BY_ID(documentId),
      toFormData(payload),
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data;
  },

  async remove(documentId: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.delete<ApiResponse<string>>(
      API_ENDPOINTS.PROJECT_DOCUMENTS.BY_ID(documentId)
    );
    return data;
  },
};
