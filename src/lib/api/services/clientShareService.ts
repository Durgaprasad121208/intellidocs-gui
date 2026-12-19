import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  ClientDocumentShareResponse,
  SendFolderToClientRequest,
  SendToClientRequest,
} from '../types';

export const clientShareService = {
  async send(
    payload: SendToClientRequest
  ): Promise<ApiResponse<ClientDocumentShareResponse>> {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : undefined;
    const { data } = await apiClient.post<
      ApiResponse<ClientDocumentShareResponse>
    >(API_ENDPOINTS.CLIENT_SHARES.SEND, {
      ...payload,
      frontendBaseUrl: payload.frontendBaseUrl || origin,
    });
    return data;
  },

  async sendFolder(
    payload: SendFolderToClientRequest
  ): Promise<ApiResponse<ClientDocumentShareResponse>> {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : undefined;
    const { data } = await apiClient.post<
      ApiResponse<ClientDocumentShareResponse>
    >(API_ENDPOINTS.CLIENT_SHARES.SEND_FOLDER, {
      ...payload,
      frontendBaseUrl: payload.frontendBaseUrl || origin,
    });
    return data;
  },

  async getAll(): Promise<ApiResponse<ClientDocumentShareResponse[]>> {
    const { data } = await apiClient.get<
      ApiResponse<ClientDocumentShareResponse[]>
    >(API_ENDPOINTS.CLIENT_SHARES.BASE);
    return data;
  },

  async getByProject(
    projectId: string
  ): Promise<ApiResponse<ClientDocumentShareResponse[]>> {
    const { data } = await apiClient.get<
      ApiResponse<ClientDocumentShareResponse[]>
    >(API_ENDPOINTS.CLIENT_SHARES.BY_PROJECT(projectId));
    return data;
  },

  async getByDocument(
    documentId: string
  ): Promise<ApiResponse<ClientDocumentShareResponse[]>> {
    const { data } = await apiClient.get<
      ApiResponse<ClientDocumentShareResponse[]>
    >(API_ENDPOINTS.CLIENT_SHARES.BY_DOCUMENT(documentId));
    return data;
  },
};
