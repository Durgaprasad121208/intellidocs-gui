import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  PageResponse,
  ProjectRequest,
  ProjectResponse,
} from '../types';

export interface ProjectQueryParams {
  page?: number;
  size?: number;
  companyId?: string;
  priority?: string;
  search?: string;
}

export const projectService = {
  async getAll(
    params?: ProjectQueryParams
  ): Promise<ApiResponse<PageResponse<ProjectResponse>>> {
    const { data } = await apiClient.get<
      ApiResponse<PageResponse<ProjectResponse>>
    >(API_ENDPOINTS.PROJECTS.BASE, { params });
    return data;
  },

  async create(
    companyId: string,
    payload: ProjectRequest
  ): Promise<ApiResponse<ProjectResponse>> {
    const { data } = await apiClient.post<ApiResponse<ProjectResponse>>(
      API_ENDPOINTS.PROJECTS.BY_COMPANY(companyId),
      payload
    );
    return data;
  },

  async getByCompany(
    companyId: string,
    params?: ProjectQueryParams
  ): Promise<ApiResponse<PageResponse<ProjectResponse>>> {
    const { data } = await apiClient.get<
      ApiResponse<PageResponse<ProjectResponse>>
    >(API_ENDPOINTS.PROJECTS.BY_COMPANY(companyId), { params });
    return data;
  },

  async getById(projectId: string): Promise<ApiResponse<ProjectResponse>> {
    const { data } = await apiClient.get<ApiResponse<ProjectResponse>>(
      API_ENDPOINTS.PROJECTS.BY_ID(projectId)
    );
    return data;
  },

  async update(
    projectId: string,
    payload: ProjectRequest
  ): Promise<ApiResponse<ProjectResponse>> {
    const { data } = await apiClient.put<ApiResponse<ProjectResponse>>(
      API_ENDPOINTS.PROJECTS.BY_ID(projectId),
      payload
    );
    return data;
  },

  async remove(projectId: string): Promise<ApiResponse<void>> {
    const { data } = await apiClient.delete<ApiResponse<void>>(
      API_ENDPOINTS.PROJECTS.BY_ID(projectId)
    );
    return data;
  },
};
