import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '@widgets/Layout/MainLayout';
import { LoginPage } from '@pages/auth/LoginPage';
import { DashboardPage } from '@pages/dashboard/DashboardPage';
import { ProductsPage } from '@pages/warehouse/ProductsPage';
import { StockPage } from '@pages/warehouse/StockPage';
import { IncomePage } from '@pages/warehouse/IncomePage';
import { OutcomePage } from '@pages/warehouse/OutcomePage';
import { FinanceIncomePage } from '@pages/finance/FinanceIncomePage';
import { FinanceExpensePage } from '@pages/finance/FinanceExpensePage';
import { AnalyticsPage } from '@pages/analytics/AnalyticsPage';
import { EmployeesPage } from '@pages/employees/EmployeesPage';
import { CounterpartiesPage } from '@pages/counterparties/CounterpartiesPage';
import { SettingsPage } from '@pages/settings/SettingsPage';
import { ProtectedRoute } from '@processes/auth/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'warehouse', element: <Navigate to="/warehouse/products" replace /> },
      { path: 'warehouse/products', element: <ProductsPage /> },
      { path: 'warehouse/stock', element: <StockPage /> },
      { path: 'warehouse/income', element: <IncomePage /> },
      { path: 'warehouse/outcome', element: <OutcomePage /> },
      { path: 'finance', element: <Navigate to="/finance/analytics" replace /> },
      { path: 'finance/analytics', element: <AnalyticsPage /> },
      { path: 'finance/income', element: <FinanceIncomePage /> },
      { path: 'finance/expense', element: <FinanceExpensePage /> },
      { path: 'employees', element: <EmployeesPage /> },
      { path: 'counterparties', element: <CounterpartiesPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
]);
