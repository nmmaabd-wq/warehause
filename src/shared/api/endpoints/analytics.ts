import apiClient from '../axios';
import type { DashboardStats, ProfitChartData, ProductAnalytics, RecentActivity, DateRangeFilter } from '@shared/types';

export const analyticsApi = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get('/analytics/dashboard');
    return response.data;
  },

  getProfitChart: async (filters?: DateRangeFilter & { groupBy?: 'day' | 'week' | 'month' }): Promise<ProfitChartData[]> => {
    const response = await apiClient.get('/analytics/profit-chart', { params: filters });
    return response.data;
  },

  getProductAnalytics: async (filters?: DateRangeFilter): Promise<ProductAnalytics[]> => {
    const response = await apiClient.get('/analytics/products', { params: filters });
    return response.data;
  },

  getRecentActivity: async (limit?: number): Promise<RecentActivity[]> => {
    const response = await apiClient.get('/analytics/activity', { params: { limit } });
    return response.data;
  },
};
