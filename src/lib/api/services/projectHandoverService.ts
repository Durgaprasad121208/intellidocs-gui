import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  ProjectHandoverRequest,
  ProjectHandoverResponse,
} from '../types';

export const projectHandoverService = {
  async create(
    payload: ProjectHandoverRequest
  ): Promise<ApiResponse<ProjectHandoverResponse>> {
    const { data } = await apiClient.post<ApiResponse<ProjectHandoverResponse>>(
      API_ENDPOINTS.PROJECT_HANDOVERS.BASE,
      payload
    );
    return data;
  },

  async getById(id: string): Promise<ApiResponse<ProjectHandoverResponse>> {
    const { data } = await apiClient.get<ApiResponse<ProjectHandoverResponse>>(
      API_ENDPOINTS.PROJECT_HANDOVERS.BY_ID(id)
    );
    return data;
  },

  async getByProject(
    projectId: string
  ): Promise<ApiResponse<ProjectHandoverResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<ProjectHandoverResponse[]>>(
      API_ENDPOINTS.PROJECT_HANDOVERS.BY_PROJECT(projectId)
    );
    return data;
  },

  async update(
    id: string,
    payload: ProjectHandoverRequest
  ): Promise<ApiResponse<ProjectHandoverResponse>> {
    const { data } = await apiClient.put<ApiResponse<ProjectHandoverResponse>>(
      API_ENDPOINTS.PROJECT_HANDOVERS.BY_ID(id),
      payload
    );
    return data;
  },

  async remove(id: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.delete<ApiResponse<string>>(
      API_ENDPOINTS.PROJECT_HANDOVERS.BY_ID(id)
    );
    return data;
  },
};
