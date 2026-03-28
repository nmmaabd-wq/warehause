// ─── Auth ───────────────────────────────────────────────────────────────────
export type UserRole = 'admin' | 'operator' | 'accountant' | 'storekeeper';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

// ─── Product / Warehouse ─────────────────────────────────────────────────────
export interface Category {
  id: string;
  name: string;
  parentId?: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  mxik?: string;
  categoryId: string;
  category?: Category;
  unit: string;
  purchasePrice: number;
  salePrice: number;
  minStock: number;
  currentStock: number;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductBatch {
  id: string;
  batchNumber: string;
  productId: string;
  product?: Product;
  supplierId: string;
  supplier?: Counterparty;
  quantity: number;
  quantityLeft: number;
  purchasePrice: number;
  expiryDate?: string;
  incomeDate: string;
  createdBy: string;
  notes?: string;
}

export type StockMethod = 'FIFO' | 'LIFO';

export interface WarehouseIncome {
  id: string;
  batchId: string;
  batch?: ProductBatch;
  productId: string;
  product?: Product;
  supplierId: string;
  supplier?: Counterparty;
  quantity: number;
  purchasePrice: number;
  totalCost: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'partial' | 'debt';
  incomeDate: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface WarehouseOutcome {
  id: string;
  productId: string;
  product?: Product;
  customerId?: string;
  customer?: Counterparty;
  quantity: number;
  salePrice: number;
  totalRevenue: number;
  totalCost: number;
  profit: number;
  stockMethod: StockMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'partial' | 'debt';
  outcomeDate: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

// ─── Finance ──────────────────────────────────────────────────────────────────
export type TransactionType = 'income' | 'expense';
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'debt';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  category: string;
  description: string;
  counterpartyId?: string;
  counterparty?: Counterparty;
  relatedId?: string;
  transactionDate: string;
  createdBy: string;
  createdAt: string;
}

// ─── Employees ────────────────────────────────────────────────────────────────
export type EmployeeStatus = 'active' | 'inactive' | 'on_leave';

export interface Employee {
  id: string;
  fullName: string;
  position: string;
  department: string;
  phone: string;
  email?: string;
  pinfl?: string;
  passportSeries?: string;
  passportNumber?: string;
  address?: string;
  salary: number;
  salaryType: 'fixed' | 'hourly' | 'percent';
  hireDate: string;
  status: EmployeeStatus;
  avatar?: string;
  userId?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employee?: Employee;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'late' | 'half_day';
  notes?: string;
}

// ─── Counterparties ───────────────────────────────────────────────────────────
export type CounterpartyType = 'supplier' | 'customer' | 'both';

export interface Counterparty {
  id: string;
  name: string;
  type: CounterpartyType;
  phone: string;
  email?: string;
  address?: string;
  inn?: string;
  pinfl?: string;
  creditLimit: number;
  totalDebt: number;
  totalPaid: number;
  status: 'active' | 'blocked';
  createdAt: string;
}

export interface DebtRecord {
  id: string;
  counterpartyId: string;
  counterparty?: Counterparty;
  amount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate?: string;
  daysOverdue: number;
  status: 'paid' | 'partial' | 'overdue' | 'pending';
  relatedType: 'income' | 'outcome';
  relatedId: string;
  createdAt: string;
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export interface DashboardStats {
  totalProducts: number;
  todayIncome: number;
  todayExpense: number;
  netProfit: number;
  netProfitTotal: number;
  lowStockCount: number;
  activeEmployees: number;
  debtorsCount: number;
  totalDebt: number;
}

export interface ProfitChartData {
  date: string;
  income: number;
  expense: number;
  profit: number;
}

export interface ProductAnalytics {
  productId: string;
  productName: string;
  totalSold: number;
  totalRevenue: number;
  totalCost: number;
  profit: number;
  profitMargin: number;
  abcClass: 'A' | 'B' | 'C';
  turnoverRate: number;
}

export interface RecentActivity {
  id: string;
  type: 'income' | 'outcome' | 'expense' | 'employee' | 'counterparty';
  description: string;
  amount?: number;
  user: string;
  createdAt: string;
}

// ─── Pagination & Filters ─────────────────────────────────────────────────────
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface DateRangeFilter {
  startDate?: string;
  endDate?: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

// ─── Settings ─────────────────────────────────────────────────────────────────
export type Language = 'uz-latin' | 'uz-cyrillic' | 'ru';
export type Theme = 'dark' | 'light';

export interface CompanyProfile {
  name: string;
  logo?: string;
  address?: string;
  phone?: string;
  email?: string;
  inn?: string;
}

export interface SystemSettings {
  language: Language;
  theme: Theme;
  currency: string;
  stockMethod: StockMethod;
  lowStockThreshold: number;
  telegramBotToken?: string;
  telegramChatId?: string;
}
