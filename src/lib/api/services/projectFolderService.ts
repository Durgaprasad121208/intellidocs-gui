import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  ProjectDepartmentTreeResponse,
  ProjectFolderRequest,
  ProjectFolderResponse,
} from '../types';

export const projectFolderService = {
  async create(
    payload: ProjectFolderRequest
  ): Promise<ApiResponse<ProjectFolderResponse>> {
    const { data } = await apiClient.post<ApiResponse<ProjectFolderResponse>>(
      API_ENDPOINTS.PROJECT_FOLDERS.BASE,
      payload
    );
    return data;
  },

  async getByProject(
    projectId: string,
    departmentId?: string
  ): Promise<ApiResponse<ProjectFolderResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<ProjectFolderResponse[]>>(
      API_ENDPOINTS.PROJECT_FOLDERS.BY_PROJECT(projectId),
      { params: departmentId ? { departmentId } : undefined }
    );
    return data;
  },

  async getTreeByProject(
    projectId: string
  ): Promise<ApiResponse<ProjectDepartmentTreeResponse[]>> {
    const { data } = await apiClient.get<
      ApiResponse<ProjectDepartmentTreeResponse[]>
    >(API_ENDPOINTS.PROJECT_FOLDERS.TREE_BY_PROJECT(projectId));
    return data;
  },

  async remove(folderId: string): Promise<ApiResponse<void>> {
    const { data } = await apiClient.delete<ApiResponse<void>>(
      API_ENDPOINTS.PROJECT_FOLDERS.BY_ID(folderId)
    );
    return data;
  },
};
