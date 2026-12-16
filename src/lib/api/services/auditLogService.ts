import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient from '../apiClient';
import type { ApiResponse, AuditLogResponse, PageResponse } from '../types';

export interface AuditLogQueryParams {
  page?: number;
  size?: number;
  search?: string;
  category?: string;
  severity?: string;
  organisationName?: string;
}

export const auditLogService = {
  async getAll(
    params?: AuditLogQueryParams
  ): Promise<ApiResponse<PageResponse<AuditLogResponse>>> {
    const { data } = await apiClient.get<
      ApiResponse<PageResponse<AuditLogResponse>>
    >(API_ENDPOINTS.AUDIT_LOGS.BASE, { params });
    return data;
  },
};
