import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type { ApiResponse, ClientRequest, ClientResponse } from '../types';

export const clientService = {
  async getAll(companyId?: string): Promise<ApiResponse<ClientResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<ClientResponse[]>>(
      API_ENDPOINTS.CLIENTS.BASE,
      { params: companyId ? { companyId } : undefined }
    );
    return data;
  },

  async getById(id: string): Promise<ApiResponse<ClientResponse>> {
    const { data } = await apiClient.get<ApiResponse<ClientResponse>>(
      API_ENDPOINTS.CLIENTS.BY_ID(id)
    );
    return data;
  },

  async create(payload: ClientRequest): Promise<ApiResponse<ClientResponse>> {
    const { data } = await apiClient.post<ApiResponse<ClientResponse>>(
      API_ENDPOINTS.CLIENTS.BASE,
      payload
    );
    return data;
  },

  async update(
    id: string,
    payload: Partial<ClientRequest>
  ): Promise<ApiResponse<ClientResponse>> {
    const { data } = await apiClient.put<ApiResponse<ClientResponse>>(
      API_ENDPOINTS.CLIENTS.BY_ID(id),
      payload
    );
    return data;
  },

  async remove(id: string): Promise<ApiResponse<void>> {
    const { data } = await apiClient.delete<ApiResponse<void>>(
      API_ENDPOINTS.CLIENTS.BY_ID(id)
    );
    return data;
  },
};
