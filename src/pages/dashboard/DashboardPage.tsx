import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Package, TrendingUp, TrendingDown, DollarSign,
  AlertTriangle, Users, UserX, ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { StatCard } from '@shared/components/ui/Card';
import { Badge } from '@shared/components/ui/Badge';
import { Table, TableColumn } from '@shared/components/ui/Table';
import type { DashboardStats, ProfitChartData, RecentActivity } from '@shared/types';
import { formatCurrency, formatDate, formatNumber } from '@shared/utils/format';

// ─── Mock data ─────────────────────────────────────────────────────────────
const MOCK_STATS: DashboardStats = {
  totalProducts: 248,
  todayIncome: 4850000,
  todayExpense: 1200000,
  netProfit: 3650000,
  netProfitTotal: 128500000,
  lowStockCount: 7,
  activeEmployees: 15,
  debtorsCount: 4,
  totalDebt: 12500000,
};

const MOCK_CHART: ProfitChartData[] = [
  { date: '1-Mar', income: 3200000, expense: 980000, profit: 2220000 },
  { date: '5-Mar', income: 4100000, expense: 1200000, profit: 2900000 },
  { date: '10-Mar', income: 3800000, expense: 1100000, profit: 2700000 },
  { date: '15-Mar', income: 5200000, expense: 1500000, profit: 3700000 },
  { date: '20-Mar', income: 4600000, expense: 1300000, profit: 3300000 },
  { date: '25-Mar', income: 4850000, expense: 1200000, profit: 3650000 },
];

const MOCK_TOP_PRODUCTS = [
  { name: 'Guruch premium', sold: 450, revenue: 9900000, profit: 2700000, margin: 27 },
  { name: 'Yog\' "Kumush"', sold: 280, revenue: 7840000, profit: 2352000, margin: 30 },
  { name: 'Un 1-sort', sold: 620, revenue: 6820000, profit: 1364000, margin: 20 },
  { name: 'Shakar', sold: 390, revenue: 5460000, profit: 1092000, margin: 20 },
  { name: 'Makaron', sold: 310, revenue: 4650000, profit: 1395000, margin: 30 },
];

const MOCK_ACTIVITY: RecentActivity[] = [
  { id: '1', type: 'income', description: "Guruch 100 kg kirim qilindi", amount: 1100000, user: 'Operator', createdAt: new Date().toISOString() },
  { id: '2', type: 'outcome', description: "Yog' 50 ta sotuv", amount: 1400000, user: 'Operator', createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: '3', type: 'expense', description: "Ijara to'lovi", amount: 800000, user: 'Buxgalter', createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: '4', type: 'income', description: "Un 200 kg kirim", amount: 2200000, user: 'Operator', createdAt: new Date(Date.now() - 10800000).toISOString() },
  { id: '5', type: 'outcome', description: "Shakar 80 kg sotuv", amount: 1120000, user: 'Operator', createdAt: new Date(Date.now() - 14400000).toISOString() },
];

const activityTypeConfig = {
  income: { label: 'Kirim', variant: 'success' as const },
  outcome: { label: 'Sotuv', variant: 'info' as const },
  expense: { label: 'Xarajat', variant: 'danger' as const },
  employee: { label: 'Xodim', variant: 'purple' as const },
  counterparty: { label: 'Kontragent', variant: 'warning' as const },
};

const activityColumns: TableColumn<RecentActivity>[] = [
  {
    key: 'type',
    title: 'Tur',
    render: (_, row) => (
      <Badge variant={activityTypeConfig[row.type].variant} dot>
        {activityTypeConfig[row.type].label}
      </Badge>
    ),
    width: '100px',
  },
  { key: 'description', title: 'Tavsif', className: 'theme-text' },
  {
    key: 'amount',
    title: 'Miqdor',
    align: 'right',
    render: (_, row) =>
      row.amount ? (
        <span className={row.type === 'expense' ? 'text-danger' : 'text-success'}>
          {row.type === 'expense' ? '-' : '+'}{formatCurrency(row.amount)}
        </span>
      ) : '—',
  },
  { key: 'user', title: 'Foydalanuvchi', className: 'theme-text-muted' },
  {
    key: 'createdAt',
    title: 'Vaqt',
    render: (_, row) => <span className="theme-text-muted text-xs">{formatDate(row.createdAt, 'HH:mm')}</span>,
    width: '80px',
  },
];

// Custom tooltip for recharts
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="theme-bg-muted border border-[var(--border)] rounded-xl p-3 shadow-modal">
        <p className="text-xs font-semibold theme-text-secondary mb-2">{label}</p>
        {payload.map((p) => (
          <div key={p.name} className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="theme-text-muted">{p.name}:</span>
            <span className="font-medium theme-text">{formatCurrency(p.value)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function DashboardPage() {
  const { t } = useTranslation();
  const [stats] = useState<DashboardStats>(MOCK_STATS);
  const [chartData] = useState<ProfitChartData[]>(MOCK_CHART);
  const [loading] = useState(false);

  useEffect(() => {
    document.title = 'Dashboard — ERP Lite';
  }, []);

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold theme-text">{t('dashboard.title')}</h1>
          <p className="text-sm theme-text-muted mt-0.5">
            {new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs theme-text-muted">So'nggi yangilanish: hozirgina</span>
          <div className="w-2 h-2 rounded-full bg-success animate-pulse-slow" />
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('dashboard.totalProducts')}
          value={formatNumber(stats.totalProducts)}
          icon={<Package size={20} />}
          iconColor="bg-blue-500/20 text-blue-400"
          loading={loading}
        />
        <StatCard
          title={t('dashboard.todayIncome')}
          value={formatCurrency(stats.todayIncome)}
          change={12.5}
          changeLabel={t('dashboard.vsYesterday')}
          icon={<TrendingUp size={20} />}
          iconColor="bg-success/20 text-success"
          loading={loading}
        />
        <StatCard
          title={t('dashboard.todayExpense')}
          value={formatCurrency(stats.todayExpense)}
          change={-3.2}
          changeLabel={t('dashboard.vsYesterday')}
          icon={<TrendingDown size={20} />}
          iconColor="bg-danger/20 text-danger"
          loading={loading}
        />
        <StatCard
          title={t('dashboard.netProfit')}
          value={formatCurrency(stats.netProfit)}
          change={18.1}
          changeLabel={t('dashboard.vsYesterday')}
          icon={<DollarSign size={20} />}
          iconColor="bg-amber-500/20 text-amber-400"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('dashboard.lowStock')}
          value={`${stats.lowStockCount} ta`}
          icon={<AlertTriangle size={20} />}
          iconColor="bg-warning/20 text-warning"
          loading={loading}
        />
        <StatCard
          title={t('dashboard.activeEmployees')}
          value={`${stats.activeEmployees} ta`}
          icon={<Users size={20} />}
          iconColor="bg-purple-500/20 text-purple-400"
          loading={loading}
        />
        <StatCard
          title={t('dashboard.debtors')}
          value={`${stats.debtorsCount} ta`}
          icon={<UserX size={20} />}
          iconColor="bg-rose-500/20 text-rose-400"
          loading={loading}
        />
        <StatCard
          title={t('dashboard.totalDebt')}
          value={formatCurrency(stats.totalDebt)}
          icon={<ArrowUpRight size={20} />}
          iconColor="bg-orange-500/20 text-orange-400"
          loading={loading}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Profit area chart */}
        <div className="xl:col-span-2 theme-bg-card border border-[var(--border)] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold theme-text">{t('dashboard.profitChart')}</h3>
              <p className="text-xs theme-text-muted mt-0.5">Mart 2025</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-success rounded" />Daromad</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-danger rounded" />Xarajat</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-brand-400 rounded" />Foyda</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" name="Daromad" stroke="#10b981" strokeWidth={2} fill="url(#incomeGradient)" />
              <Area type="monotone" dataKey="expense" name="Xarajat" stroke="#ef4444" strokeWidth={2} fill="none" strokeDasharray="4 4" />
              <Area type="monotone" dataKey="profit" name="Foyda" stroke="#3b82f6" strokeWidth={2} fill="url(#profitGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top products bar chart */}
        <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-5">
          <h3 className="text-base font-semibold theme-text mb-5">{t('dashboard.topProducts')}</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={MOCK_TOP_PRODUCTS} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip
                formatter={(value: number) => [formatCurrency(value), 'Daromad']}
                contentStyle={{ background: '#141820', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                labelStyle={{ color: '#e5e7eb', fontWeight: 600 }}
                itemStyle={{ color: '#60a5fa' }}
              />
              <Bar dataKey="revenue" name="Daromad" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent activity */}
      <div className="theme-bg-card border border-[var(--border)] rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h3 className="text-base font-semibold theme-text">{t('dashboard.recentActivity')}</h3>
          <button className="text-sm text-brand-400 hover:text-brand-300 transition-colors flex items-center gap-1">
            Hammasini ko'rish <ArrowUpRight size={14} />
          </button>
        </div>
        <Table
          columns={activityColumns}
          data={MOCK_ACTIVITY}
          rowKey="id"
          loading={loading}
        />
      </div>
    </div>
  );
}
