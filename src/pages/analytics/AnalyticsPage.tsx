import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { DateRangePicker } from '@shared/components/ui/DateRangePicker';
import { Badge } from '@shared/components/ui/Badge';
import { Table, TableColumn } from '@shared/components/ui/Table';
import type { ProductAnalytics } from '@shared/types';
import { formatCurrency, formatPercent } from '@shared/utils/format';
import { clsx } from 'clsx';

const PROFIT_DATA = [
  { month: 'Yan', grossProfit: 18500000, netProfit: 14200000, expenses: 4300000 },
  { month: 'Fev', grossProfit: 22000000, netProfit: 17100000, expenses: 4900000 },
  { month: 'Mar', grossProfit: 28500000, netProfit: 22800000, expenses: 5700000 },
];

const PRODUCT_ANALYTICS: ProductAnalytics[] = [
  { productId: '1', productName: 'Guruch Premium', totalSold: 1450, totalRevenue: 31900000, totalCost: 26100000, profit: 5800000, profitMargin: 18.2, abcClass: 'A', turnoverRate: 4.2 },
  { productId: '2', productName: "Yog' \"Kumush\"", totalSold: 890, totalRevenue: 24920000, totalCost: 22250000, profit: 2670000, profitMargin: 10.7, abcClass: 'A', turnoverRate: 3.8 },
  { productId: '4', productName: 'Shakar', totalSold: 2100, totalRevenue: 29400000, totalCost: 23100000, profit: 6300000, profitMargin: 21.4, abcClass: 'A', turnoverRate: 5.1 },
  { productId: '5', productName: 'Makaron', totalSold: 750, totalRevenue: 6750000, totalCost: 5250000, profit: 1500000, profitMargin: 22.2, abcClass: 'B', turnoverRate: 2.9 },
  { productId: '3', productName: 'Un 1-sort', totalSold: 620, totalRevenue: 6820000, totalCost: 5580000, profit: 1240000, profitMargin: 18.2, abcClass: 'B', turnoverRate: 1.8 },
  { productId: '6', productName: 'Tuz', totalSold: 180, totalRevenue: 540000, totalCost: 360000, profit: 180000, profitMargin: 33.3, abcClass: 'C', turnoverRate: 0.9 },
];

const ABC_COLORS = { A: '#10b981', B: '#f59e0b', C: '#ef4444' };

const abcData = [
  { name: 'Sinf A', value: PRODUCT_ANALYTICS.filter(p => p.abcClass === 'A').reduce((s, p) => s + p.totalRevenue, 0), count: PRODUCT_ANALYTICS.filter(p => p.abcClass === 'A').length },
  { name: 'Sinf B', value: PRODUCT_ANALYTICS.filter(p => p.abcClass === 'B').reduce((s, p) => s + p.totalRevenue, 0), count: PRODUCT_ANALYTICS.filter(p => p.abcClass === 'B').length },
  { name: 'Sinf C', value: PRODUCT_ANALYTICS.filter(p => p.abcClass === 'C').reduce((s, p) => s + p.totalRevenue, 0), count: PRODUCT_ANALYTICS.filter(p => p.abcClass === 'C').length },
];

const productColumns: TableColumn<ProductAnalytics>[] = [
  {
    key: 'productName',
    title: 'Mahsulot',
    render: (_, row) => (
      <div className="flex items-center gap-2">
        <span className={clsx(
          'w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center',
          row.abcClass === 'A' ? 'bg-success/15 text-success' :
          row.abcClass === 'B' ? 'bg-warning/15 text-warning' : 'bg-danger/15 text-danger',
        )}>
          {row.abcClass}
        </span>
        <span className="theme-text font-medium">{row.productName}</span>
      </div>
    ),
  },
  {
    key: 'totalSold',
    title: 'Sotildi',
    render: (_, row) => <span className="theme-text-secondary">{row.totalSold.toLocaleString()}</span>,
  },
  {
    key: 'totalRevenue',
    title: 'Daromad',
    render: (_, row) => <span className="theme-text">{formatCurrency(row.totalRevenue)}</span>,
  },
  {
    key: 'profit',
    title: 'Foyda',
    render: (_, row) => <span className="text-success font-semibold">{formatCurrency(row.profit)}</span>,
  },
  {
    key: 'profitMargin',
    title: 'Marja',
    render: (_, row) => (
      <div className="flex items-center gap-2">
        <span className="text-brand-400 font-medium">{formatPercent(row.profitMargin)}</span>
        <div className="w-16 h-1.5 theme-bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-brand-500 rounded-full" style={{ width: `${Math.min(row.profitMargin, 50) * 2}%` }} />
        </div>
      </div>
    ),
  },
  {
    key: 'turnoverRate',
    title: 'Aylanma',
    render: (_, row) => (
      <Badge variant={row.turnoverRate >= 3 ? 'success' : row.turnoverRate >= 2 ? 'warning' : 'danger'}>
        {row.turnoverRate}x
      </Badge>
    ),
  },
];

export function AnalyticsPage() {
  const { t } = useTranslation();
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('month');
  const totalRevenue = PRODUCT_ANALYTICS.reduce((s, p) => s + p.totalRevenue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold theme-text">{t('analytics.title')}</h1>
          <p className="text-sm theme-text-muted mt-0.5">Foyda va mahsulot tahlili</p>
        </div>
        <div className="flex items-center gap-2">
          {(['day', 'week', 'month'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGroupBy(g)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors',
                groupBy === g
                  ? 'bg-brand-600/15 text-brand-400 border-brand-600/30'
                  : 'theme-text-muted border-[var(--border)] hover:theme-text-secondary',
              )}
            >
              {g === 'day' ? 'Kun' : g === 'week' ? 'Hafta' : 'Oy'}
            </button>
          ))}
          <DateRangePicker onChange={() => {}} />
        </div>
      </div>

      {/* Profit charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Profit line chart */}
        <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-5">
          <h3 className="text-base font-semibold theme-text mb-4">{t('analytics.profitAnalysis')}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={PROFIT_DATA} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v/1000000).toFixed(0)}M`} />
              <Tooltip
                formatter={(value: number) => [formatCurrency(value)]}
                contentStyle={{ background: '#141820', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                labelStyle={{ color: '#e5e7eb', fontWeight: 600 }}
                itemStyle={{ color: '#9ca3af' }}
              />
              <Legend wrapperStyle={{ color: '#6b7280', fontSize: 12 }} />
              <Line type="monotone" dataKey="grossProfit" name="Yalpi foyda" stroke="#3b82f6" strokeWidth={2.5} dot={{ fill: '#3b82f6', r: 4 }} />
              <Line type="monotone" dataKey="netProfit" name="Sof foyda" stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 4 }} />
              <Line type="monotone" dataKey="expenses" name="Xarajatlar" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* ABC Pie chart */}
        <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-5">
          <h3 className="text-base font-semibold theme-text mb-4">{t('analytics.abcAnalysis')}</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie data={abcData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                  {abcData.map((_, i) => (
                    <Cell key={i} fill={[ABC_COLORS.A, ABC_COLORS.B, ABC_COLORS.C][i]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [formatCurrency(v)]} contentStyle={{ background: '#141820', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} itemStyle={{ color: '#9ca3af' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {abcData.map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ background: [ABC_COLORS.A, ABC_COLORS.B, ABC_COLORS.C][i] }} />
                    <span className="text-sm theme-text-secondary">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold theme-text">{((item.value / totalRevenue) * 100).toFixed(0)}%</p>
                    <p className="text-xs theme-text-muted">{item.count} mahsulot</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top/Worst bar charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-5">
          <h3 className="text-base font-semibold theme-text mb-4">{t('analytics.bestProducts')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={PRODUCT_ANALYTICS.sort((a, b) => b.profit - a.profit).slice(0, 5)} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v/1000000).toFixed(1)}M`} />
              <YAxis type="category" dataKey="productName" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), 'Foyda']} contentStyle={{ background: '#141820', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} itemStyle={{ color: '#10b981' }} />
              <Bar dataKey="profit" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-5">
          <h3 className="text-base font-semibold theme-text mb-4">Aylanma tezligi</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={PRODUCT_ANALYTICS.sort((a, b) => b.turnoverRate - a.turnoverRate)} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 6]} />
              <YAxis type="category" dataKey="productName" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip formatter={(v: number) => [`${v}x`, 'Aylanma']} contentStyle={{ background: '#141820', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} itemStyle={{ color: '#f59e0b' }} />
              <Bar dataKey="turnoverRate" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Product analytics table */}
      <div className="theme-bg-card border border-[var(--border)] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border)]">
          <h3 className="text-base font-semibold theme-text">Mahsulotlar tahlili</h3>
        </div>
        <Table columns={productColumns} data={PRODUCT_ANALYTICS} rowKey="productId" />
      </div>
    </div>
  );
}
