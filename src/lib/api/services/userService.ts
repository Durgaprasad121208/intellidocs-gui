import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type {
  ApiResponse,
  PageResponse,
  UserDirectoryResponse,
  UserMeResponse,
  UserRequest,
  UserResponse,
} from '../types';

export interface UserDirectoryQueryParams {
  page?: number;
  size?: number;
  search?: string;
}

export const userService = {
  async create(payload: UserRequest): Promise<ApiResponse<UserResponse>> {
    const { data } = await apiClient.post<ApiResponse<UserResponse>>(
      API_ENDPOINTS.USERS.BASE,
      payload
    );
    return data;
  },

  async getAll(): Promise<ApiResponse<UserResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<UserResponse[]>>(
      API_ENDPOINTS.USERS.BASE
    );
    return data;
  },

  async getMe(): Promise<ApiResponse<UserMeResponse>> {
    const { data } = await apiClient.get<ApiResponse<UserMeResponse>>(
      API_ENDPOINTS.USERS.ME
    );
    return data;
  },

  async getDirectory(
    params?: UserDirectoryQueryParams
  ): Promise<ApiResponse<PageResponse<UserDirectoryResponse>>> {
    const { data } = await apiClient.get<
      ApiResponse<PageResponse<UserDirectoryResponse>>
    >(API_ENDPOINTS.USERS.USER_DIRECTORY, { params });
    return data;
  },

  async getById(id: string): Promise<ApiResponse<UserResponse>> {
    const { data } = await apiClient.get<ApiResponse<UserResponse>>(
      API_ENDPOINTS.USERS.BY_ID(id)
    );
    return data;
  },

  async update(
    id: string,
    payload: UserRequest
  ): Promise<ApiResponse<UserResponse>> {
    const { data } = await apiClient.put<ApiResponse<UserResponse>>(
      API_ENDPOINTS.USERS.BY_ID(id),
      payload
    );
    return data;
  },

  async remove(id: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.delete<ApiResponse<string>>(
      API_ENDPOINTS.USERS.BY_ID(id)
    );
    return data;
  },
};
