import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  DocumentVersionResponse,
  DocumentVersionUploadRequest,
} from '../types';

export const documentVersionService = {
  async uploadNewVersion(
    payload: DocumentVersionUploadRequest
  ): Promise<ApiResponse<DocumentVersionResponse>> {
    const formData = new FormData();
    formData.append('documentId', payload.documentId);
    formData.append('file', payload.file);
    if (payload.versionLabel?.trim()) {
      formData.append('versionLabel', payload.versionLabel.trim());
    }
    if (payload.summary?.trim()) {
      formData.append('summary', payload.summary.trim());
    }

    const { data } = await apiClient.post<ApiResponse<DocumentVersionResponse>>(
      API_ENDPOINTS.DOCUMENT_VERSIONS.BASE,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data;
  },

  async getByDocument(
    documentId: string
  ): Promise<ApiResponse<DocumentVersionResponse[]>> {
    const { data } = await apiClient.get<
      ApiResponse<DocumentVersionResponse[]>
    >(API_ENDPOINTS.DOCUMENT_VERSIONS.BY_DOCUMENT(documentId));
    return data;
  },

  async getByProject(
    projectId: string
  ): Promise<ApiResponse<DocumentVersionResponse[]>> {
    const { data } = await apiClient.get<
      ApiResponse<DocumentVersionResponse[]>
    >(API_ENDPOINTS.DOCUMENT_VERSIONS.BY_PROJECT(projectId));
    return data;
  },
};
