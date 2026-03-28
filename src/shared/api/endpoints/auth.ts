import apiClient from '../axios';
import type { AuthTokens, LoginPayload, User } from '@shared/types';

export const authApi = {
  login: async (payload: LoginPayload): Promise<{ user: User; tokens: AuthTokens }> => {
    const response = await apiClient.post('/auth/login', payload);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  refresh: async (refreshToken: string): Promise<AuthTokens> => {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    return response.data;
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  changePassword: async (payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> => {
    await apiClient.post('/auth/change-password', payload);
  },
};
