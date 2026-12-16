import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  PageResponse,
  RoleModulePermission,
  RoleRequest,
  RoleResponse,
} from '../types';

export interface RoleQueryParams {
  page?: number;
  size?: number;
  search?: string;
}

export const roleService = {
  async create(payload: RoleRequest): Promise<ApiResponse<RoleResponse>> {
    const { data } = await apiClient.post<ApiResponse<RoleResponse>>(
      API_ENDPOINTS.ROLES.BASE,
      payload
    );
    return data;
  },

  async getAll(
    params?: RoleQueryParams
  ): Promise<ApiResponse<PageResponse<RoleResponse>>> {
    const { data } = await apiClient.get<ApiResponse<PageResponse<RoleResponse>>>(
      API_ENDPOINTS.ROLES.BASE,
      { params }
    );
    return data;
  },

  async getByCompany(
    companyId: string,
    params?: RoleQueryParams
  ): Promise<ApiResponse<PageResponse<RoleResponse>>> {
    const { data } = await apiClient.get<ApiResponse<PageResponse<RoleResponse>>>(
      API_ENDPOINTS.ROLES.BY_COMPANY(companyId),
      { params }
    );
    return data;
  },

  async getById(id: string): Promise<ApiResponse<RoleResponse>> {
    const { data } = await apiClient.get<ApiResponse<RoleResponse>>(
      API_ENDPOINTS.ROLES.BY_ID(id)
    );
    return data;
  },

  async update(
    id: string,
    payload: RoleRequest
  ): Promise<ApiResponse<RoleResponse>> {
    const { data } = await apiClient.put<ApiResponse<RoleResponse>>(
      API_ENDPOINTS.ROLES.BY_ID(id),
      payload
    );
    return data;
  },

  async remove(id: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.delete<ApiResponse<string>>(
      API_ENDPOINTS.ROLES.BY_ID(id)
    );
    return data;
  },

  async updatePermissions(
    id: string,
    permissions: RoleModulePermission[]
  ): Promise<ApiResponse<RoleResponse>> {
    const { data } = await apiClient.put<ApiResponse<RoleResponse>>(
      API_ENDPOINTS.ROLES.PERMISSIONS(id),
      permissions
    );
    return data;
  },
};
