import { create } from 'zustand';
import type { Product, ProductBatch, WarehouseIncome, WarehouseOutcome } from '@shared/types';

interface WarehouseState {
  products: Product[];
  batches: ProductBatch[];
  incomes: WarehouseIncome[];
  outcomes: WarehouseOutcome[];
  lowStockProducts: Product[];
  selectedProduct: Product | null;
  isLoading: boolean;
  error: string | null;

  setProducts: (products: Product[]) => void;
  setBatches: (batches: ProductBatch[]) => void;
  setIncomes: (incomes: WarehouseIncome[]) => void;
  setOutcomes: (outcomes: WarehouseOutcome[]) => void;
  setLowStockProducts: (products: Product[]) => void;
  setSelectedProduct: (product: Product | null) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, data: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  addIncome: (income: WarehouseIncome) => void;
  addOutcome: (outcome: WarehouseOutcome) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useWarehouseStore = create<WarehouseState>()((set) => ({
  products: [],
  batches: [],
  incomes: [],
  outcomes: [],
  lowStockProducts: [],
  selectedProduct: null,
  isLoading: false,
  error: null,

  setProducts: (products) => set({ products }),
  setBatches: (batches) => set({ batches }),
  setIncomes: (incomes) => set({ incomes }),
  setOutcomes: (outcomes) => set({ outcomes }),
  setLowStockProducts: (lowStockProducts) => set({ lowStockProducts }),
  setSelectedProduct: (selectedProduct) => set({ selectedProduct }),

  addProduct: (product) =>
    set((state) => ({ products: [product, ...state.products] })),

  updateProduct: (id, data) =>
    set((state) => ({
      products: state.products.map((p) => (p.id === id ? { ...p, ...data } : p)),
    })),

  removeProduct: (id) =>
    set((state) => ({ products: state.products.filter((p) => p.id !== id) })),

  addIncome: (income) =>
    set((state) => ({ incomes: [income, ...state.incomes] })),

  addOutcome: (outcome) =>
    set((state) => ({ outcomes: [outcome, ...state.outcomes] })),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
