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
}

export const projectService = {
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

  async remove(projectId: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.delete<ApiResponse<string>>(
      API_ENDPOINTS.PROJECTS.BY_ID(projectId)
    );
    return data;
  },
};
