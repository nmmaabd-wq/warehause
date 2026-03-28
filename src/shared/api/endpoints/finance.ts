import apiClient from '../axios';
import type { Transaction, PaginatedResponse, DateRangeFilter } from '@shared/types';

interface TransactionFilters extends DateRangeFilter {
  type?: 'income' | 'expense';
  paymentMethod?: string;
  category?: string;
  counterpartyId?: string;
  page?: number;
  limit?: number;
}

interface FinanceSummary {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  byCategory: Array<{ category: string; amount: number }>;
  byPaymentMethod: Array<{ method: string; amount: number }>;
}

export const financeApi = {
  getTransactions: async (filters?: TransactionFilters): Promise<PaginatedResponse<Transaction>> => {
    const response = await apiClient.get('/finance/transactions', { params: filters });
    return response.data;
  },

  getTransaction: async (id: string): Promise<Transaction> => {
    const response = await apiClient.get(`/finance/transactions/${id}`);
    return response.data;
  },

  createTransaction: async (
    data: Omit<Transaction, 'id' | 'counterparty' | 'createdAt'>,
  ): Promise<Transaction> => {
    const response = await apiClient.post('/finance/transactions', data);
    return response.data;
  },

  updateTransaction: async (id: string, data: Partial<Transaction>): Promise<Transaction> => {
    const response = await apiClient.put(`/finance/transactions/${id}`, data);
    return response.data;
  },

  deleteTransaction: async (id: string): Promise<void> => {
    await apiClient.delete(`/finance/transactions/${id}`);
  },

  getSummary: async (filters?: DateRangeFilter): Promise<FinanceSummary> => {
    const response = await apiClient.get('/finance/summary', { params: filters });
    return response.data;
  },
};
