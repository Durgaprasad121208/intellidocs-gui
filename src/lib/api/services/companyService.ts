import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type { ApiResponse, CompanyRequest, CompanyResponse } from '../types';

export const companyService = {
  async create(payload: CompanyRequest): Promise<ApiResponse<CompanyResponse>> {
    const { data } = await apiClient.post<ApiResponse<CompanyResponse>>(
      API_ENDPOINTS.COMPANIES.BASE,
      payload
    );
    return data;
  },

  async getAll(): Promise<ApiResponse<CompanyResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<CompanyResponse[]>>(
      API_ENDPOINTS.COMPANIES.BASE
    );
    return data;
  },

  async getById(id: string): Promise<ApiResponse<CompanyResponse>> {
    const { data } = await apiClient.get<ApiResponse<CompanyResponse>>(
      API_ENDPOINTS.COMPANIES.BY_ID(id)
    );
    return data;
  },

  async update(
    id: string,
    payload: CompanyRequest
  ): Promise<ApiResponse<CompanyResponse>> {
    const { data } = await apiClient.put<ApiResponse<CompanyResponse>>(
      API_ENDPOINTS.COMPANIES.BY_ID(id),
      payload
    );
    return data;
  },

  async remove(id: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.delete<ApiResponse<string>>(
      API_ENDPOINTS.COMPANIES.BY_ID(id)
    );
    return data;
  },
};
