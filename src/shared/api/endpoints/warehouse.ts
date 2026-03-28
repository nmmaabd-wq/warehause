import apiClient from '../axios';
import type {
  Product,
  ProductBatch,
  WarehouseIncome,
  WarehouseOutcome,
  PaginatedResponse,
  DateRangeFilter,
} from '@shared/types';

interface ProductFilters extends DateRangeFilter {
  search?: string;
  categoryId?: string;
  lowStock?: boolean;
  page?: number;
  limit?: number;
}

interface IncomeFilters extends DateRangeFilter {
  supplierId?: string;
  productId?: string;
  page?: number;
  limit?: number;
}

interface OutcomeFilters extends DateRangeFilter {
  customerId?: string;
  productId?: string;
  page?: number;
  limit?: number;
}

export const warehouseApi = {
  // Products
  getProducts: async (filters?: ProductFilters): Promise<PaginatedResponse<Product>> => {
    const response = await apiClient.get('/warehouse/products', { params: filters });
    return response.data;
  },

  getProduct: async (id: string): Promise<Product> => {
    const response = await apiClient.get(`/warehouse/products/${id}`);
    return response.data;
  },

  createProduct: async (data: Omit<Product, 'id' | 'currentStock' | 'createdAt' | 'updatedAt'>): Promise<Product> => {
    const response = await apiClient.post('/warehouse/products', data);
    return response.data;
  },

  updateProduct: async (id: string, data: Partial<Product>): Promise<Product> => {
    const response = await apiClient.put(`/warehouse/products/${id}`, data);
    return response.data;
  },

  deleteProduct: async (id: string): Promise<void> => {
    await apiClient.delete(`/warehouse/products/${id}`);
  },

  // Batches
  getBatches: async (productId?: string): Promise<ProductBatch[]> => {
    const response = await apiClient.get('/warehouse/batches', { params: { productId } });
    return response.data;
  },

  // Income
  getIncomes: async (filters?: IncomeFilters): Promise<PaginatedResponse<WarehouseIncome>> => {
    const response = await apiClient.get('/warehouse/income', { params: filters });
    return response.data;
  },

  createIncome: async (
    data: Omit<WarehouseIncome, 'id' | 'batch' | 'product' | 'supplier' | 'createdAt'>,
  ): Promise<WarehouseIncome> => {
    const response = await apiClient.post('/warehouse/income', data);
    return response.data;
  },

  // Outcome
  getOutcomes: async (filters?: OutcomeFilters): Promise<PaginatedResponse<WarehouseOutcome>> => {
    const response = await apiClient.get('/warehouse/outcome', { params: filters });
    return response.data;
  },

  createOutcome: async (
    data: Omit<WarehouseOutcome, 'id' | 'product' | 'customer' | 'totalCost' | 'profit' | 'createdAt'>,
  ): Promise<WarehouseOutcome> => {
    const response = await apiClient.post('/warehouse/outcome', data);
    return response.data;
  },

  // Stock
  getStock: async (): Promise<Product[]> => {
    const response = await apiClient.get('/warehouse/stock');
    return response.data;
  },

  getLowStock: async (): Promise<Product[]> => {
    const response = await apiClient.get('/warehouse/stock/low');
    return response.data;
  },
};
