import apiClient from '../axios';
import type { Counterparty, DebtRecord, PaginatedResponse } from '@shared/types';

interface CounterpartyFilters {
  search?: string;
  type?: string;
  status?: string;
  hasDebt?: boolean;
  page?: number;
  limit?: number;
}

export const counterpartiesApi = {
  getCounterparties: async (filters?: CounterpartyFilters): Promise<PaginatedResponse<Counterparty>> => {
    const response = await apiClient.get('/counterparties', { params: filters });
    return response.data;
  },

  getCounterparty: async (id: string): Promise<Counterparty> => {
    const response = await apiClient.get(`/counterparties/${id}`);
    return response.data;
  },

  createCounterparty: async (data: Omit<Counterparty, 'id' | 'totalDebt' | 'totalPaid' | 'createdAt'>): Promise<Counterparty> => {
    const response = await apiClient.post('/counterparties', data);
    return response.data;
  },

  updateCounterparty: async (id: string, data: Partial<Counterparty>): Promise<Counterparty> => {
    const response = await apiClient.put(`/counterparties/${id}`, data);
    return response.data;
  },

  deleteCounterparty: async (id: string): Promise<void> => {
    await apiClient.delete(`/counterparties/${id}`);
  },

  getDebts: async (counterpartyId?: string): Promise<PaginatedResponse<DebtRecord>> => {
    const response = await apiClient.get('/counterparties/debts', { params: { counterpartyId } });
    return response.data;
  },

  payDebt: async (debtId: string, amount: number): Promise<DebtRecord> => {
    const response = await apiClient.post(`/counterparties/debts/${debtId}/pay`, { amount });
    return response.data;
  },
};
