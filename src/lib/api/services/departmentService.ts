import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  DepartmentRequest,
  DepartmentResponse,
} from '../types';

export const departmentService = {
  async create(
    payload: DepartmentRequest
  ): Promise<ApiResponse<DepartmentResponse>> {
    const { data } = await apiClient.post<ApiResponse<DepartmentResponse>>(
      API_ENDPOINTS.DEPARTMENTS.BASE,
      payload
    );
    return data;
  },

  async getAll(): Promise<ApiResponse<DepartmentResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<DepartmentResponse[]>>(
      API_ENDPOINTS.DEPARTMENTS.BASE
    );
    return data;
  },

  async getByCompany(
    companyId: string
  ): Promise<ApiResponse<DepartmentResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<DepartmentResponse[]>>(
      API_ENDPOINTS.DEPARTMENTS.BY_COMPANY(companyId)
    );
    return data;
  },

  async getById(id: string): Promise<ApiResponse<DepartmentResponse>> {
    const { data } = await apiClient.get<ApiResponse<DepartmentResponse>>(
      API_ENDPOINTS.DEPARTMENTS.BY_ID(id)
    );
    return data;
  },

  async update(
    id: string,
    payload: DepartmentRequest
  ): Promise<ApiResponse<DepartmentResponse>> {
    const { data } = await apiClient.put<ApiResponse<DepartmentResponse>>(
      API_ENDPOINTS.DEPARTMENTS.BY_ID(id),
      payload
    );
    return data;
  },

  async remove(id: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.delete<ApiResponse<string>>(
      API_ENDPOINTS.DEPARTMENTS.BY_ID(id)
    );
    return data;
  },
};
