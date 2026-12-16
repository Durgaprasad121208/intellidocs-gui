import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  ProjectDepartmentEmpRequest,
  ProjectDepartmentRequest,
  ProjectDepartmentResponse,
} from '../types';

export const projectDepartmentService = {
  async create(
    payload: ProjectDepartmentRequest
  ): Promise<ApiResponse<ProjectDepartmentResponse>> {
    const { data } = await apiClient.post<
      ApiResponse<ProjectDepartmentResponse>
    >(API_ENDPOINTS.PROJECT_DEPARTMENTS.BASE, payload);
    return data;
  },

  async getByProject(
    projectId: string
  ): Promise<
    ApiResponse<ProjectDepartmentResponse | ProjectDepartmentResponse[]>
  > {
    const { data } = await apiClient.get<
      ApiResponse<ProjectDepartmentResponse | ProjectDepartmentResponse[]>
    >(API_ENDPOINTS.PROJECT_DEPARTMENTS.BY_PROJECT(projectId));
    return data;
  },

  async getAllByProject(
    projectId: string
  ): Promise<ApiResponse<ProjectDepartmentResponse[]>> {
    const { data } = await apiClient.get<
      ApiResponse<ProjectDepartmentResponse[]>
    >(API_ENDPOINTS.PROJECT_DEPARTMENTS.ALL_BY_PROJECT(projectId));
    return data;
  },

  async update(
    id: string,
    payload: ProjectDepartmentRequest
  ): Promise<ApiResponse<ProjectDepartmentResponse>> {
    const { data } = await apiClient.put<
      ApiResponse<ProjectDepartmentResponse>
    >(API_ENDPOINTS.PROJECT_DEPARTMENTS.BY_ID(id), payload);
    return data;
  },

  async remove(id: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.delete<ApiResponse<string>>(
      API_ENDPOINTS.PROJECT_DEPARTMENTS.BY_ID(id)
    );
    return data;
  },

  async addEmployees(
    projectDepartmentId: string,
    payload: ProjectDepartmentEmpRequest
  ): Promise<ApiResponse<ProjectDepartmentResponse>> {
    const { data } = await apiClient.post<
      ApiResponse<ProjectDepartmentResponse>
    >(API_ENDPOINTS.PROJECT_DEPARTMENTS.EMPLOYEES(projectDepartmentId), payload);
    return data;
  },

  async removeEmployees(
    projectDepartmentId: string,
    payload: ProjectDepartmentEmpRequest
  ): Promise<ApiResponse<ProjectDepartmentResponse>> {
    const { data } = await apiClient.delete<
      ApiResponse<ProjectDepartmentResponse>
    >(API_ENDPOINTS.PROJECT_DEPARTMENTS.EMPLOYEES(projectDepartmentId), {
      data: payload,
    });
    return data;
  },
};
