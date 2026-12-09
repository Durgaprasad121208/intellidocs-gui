import { API_ENDPOINTS } from '@/constants/endpoints';
import apiClient, { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from '../apiClient';
import type {
  ApiResponse,
  ForgetPasswordRequest,
  JwtResponse,
  LoginRequest,
} from '../types';

export const authService = {
  async login(payload: LoginRequest): Promise<ApiResponse<JwtResponse>> {
    const { data } = await apiClient.post<ApiResponse<JwtResponse>>(
      API_ENDPOINTS.AUTH.LOGIN,
      payload
    );
    if (typeof window !== 'undefined' && data?.data?.accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, data.data.accessToken);
      if (data.data.refreshToken) {
        localStorage.setItem(REFRESH_TOKEN_KEY, data.data.refreshToken);
      }
    }
    return data;
  },

  async sendOtp(userName: string): Promise<ApiResponse<string>> {
    const { data } = await apiClient.post<ApiResponse<string>>(
      API_ENDPOINTS.AUTH.SEND_OTP,
      null,
      { params: { userName } }
    );
    return data;
  },

  async forgetPassword(
    otp: string,
    payload: ForgetPasswordRequest
  ): Promise<ApiResponse<string>> {
    const { data } = await apiClient.put<ApiResponse<string>>(
      API_ENDPOINTS.AUTH.FORGET_PASSWORD,
      payload,
      { params: { otp } }
    );
    return data;
  },

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  },
};
