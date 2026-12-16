import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type { AiChatRequest, AiChatResponse, ApiResponse } from '../types';

export const aiChatService = {
  async getHistory(
    projectKey?: string
  ): Promise<ApiResponse<AiChatResponse[]>> {
    const { data } = await apiClient.get<ApiResponse<AiChatResponse[]>>(
      API_ENDPOINTS.AI_CHATS.BASE,
      { params: projectKey ? { projectKey } : undefined }
    );
    return data;
  },

  async saveMessage(
    payload: AiChatRequest
  ): Promise<ApiResponse<AiChatResponse>> {
    const { data } = await apiClient.post<ApiResponse<AiChatResponse>>(
      API_ENDPOINTS.AI_CHATS.BASE,
      payload
    );
    return data;
  },

  async clearHistory(projectKey?: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.delete<ApiResponse<string>>(
      API_ENDPOINTS.AI_CHATS.BASE,
      { params: projectKey ? { projectKey } : undefined }
    );
    return data;
  },
};
