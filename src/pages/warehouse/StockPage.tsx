import { useState } from 'react';
import { Search, AlertTriangle } from 'lucide-react';
import { Input } from '@shared/components/ui/Input';
import { Table, TableColumn } from '@shared/components/ui/Table';
import { Pagination } from '@shared/components/ui/Pagination';
import type { Product, PaginationMeta } from '@shared/types';
import { formatCurrency, formatNumber } from '@shared/utils/format';
import { clsx } from 'clsx';

const PAGE_SIZE = 10;

const MOCK_STOCK: Product[] = [
  { id: '1', name: 'Guruch Premium', sku: 'GUR-001', mxik: '10061000', categoryId: '1', unit: 'kg', purchasePrice: 18000, salePrice: 22000, minStock: 50, currentStock: 120, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '2', name: "Yog' \"Kumush\"", sku: 'YOG-001', mxik: '15171200', categoryId: '2', unit: 'dona', purchasePrice: 25000, salePrice: 28000, minStock: 30, currentStock: 15, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '3', name: 'Un 1-sort', sku: 'UN-001', mxik: '11010000', categoryId: '1', unit: 'kg', purchasePrice: 9000, salePrice: 11000, minStock: 100, currentStock: 0, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '4', name: 'Shakar', sku: 'SHA-001', mxik: '17011490', categoryId: '1', unit: 'kg', purchasePrice: 11000, salePrice: 14000, minStock: 80, currentStock: 250, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '5', name: 'Makaron', sku: 'MAK-001', mxik: '19021900', categoryId: '3', unit: 'dona', purchasePrice: 7000, salePrice: 9000, minStock: 60, currentStock: 40, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '6', name: 'Tuz', sku: 'TUZ-001', mxik: '25010000', categoryId: '1', unit: 'kg', purchasePrice: 2000, salePrice: 3000, minStock: 50, currentStock: 8, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
];

export function StockPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'low' | 'out'>('all');
  const [page, setPage] = useState(1);

  const filtered = MOCK_STOCK.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    if (statusFilter === 'low') return matchSearch && p.currentStock > 0 && p.currentStock <= p.minStock;
    if (statusFilter === 'out') return matchSearch && p.currentStock === 0;
    return matchSearch;
  });

  const totalStockValue = MOCK_STOCK.reduce((sum, p) => sum + p.currentStock * p.purchasePrice, 0);
  const outOfStockCount = MOCK_STOCK.filter((p) => p.currentStock === 0).length;
  const lowStockCount = MOCK_STOCK.filter((p) => p.currentStock > 0 && p.currentStock <= p.minStock).length;

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const meta: PaginationMeta = { page, limit: PAGE_SIZE, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) };

  const columns: TableColumn<Product>[] = [
    {
      key: '__num',
      title: '#',
      width: '44px',
      render: (_, __, index) => (
        <span className="text-xs theme-text-muted">{(page - 1) * PAGE_SIZE + index + 1}</span>
      ),
    },
    {
      key: 'name',
      title: 'Mahsulot',
      render: (_, row) => (
        <div>
          <p className="font-medium theme-text text-sm">{row.name}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-xs font-mono theme-text-muted">{row.sku}</span>
            {row.mxik
              ? <span className="text-xs font-mono theme-text-muted">· {row.mxik}</span>
              : null}
          </div>
        </div>
      ),
    },
    {
      key: 'currentStock',
      title: 'Joriy qoldiq',
      render: (_, row) => (
        <span className={clsx(
          'text-sm font-semibold',
          row.currentStock === 0 ? 'text-danger' :
          row.currentStock <= row.minStock ? 'text-warning' : 'theme-text',
        )}>
          {formatNumber(row.currentStock)} <span className="font-normal theme-text-muted">{row.unit}</span>
        </span>
      ),
    },
    {
      key: 'minStock',
      title: 'Min. qoldiq',
      render: (_, row) => <span className="theme-text-muted">{formatNumber(row.minStock)} {row.unit}</span>,
    },
    {
      key: 'stockBar',
      title: 'Holat',
      className: 'hidden md:table-cell',
      render: (_, row) => {
        const pct = row.minStock > 0 ? Math.min((row.currentStock / (row.minStock * 3)) * 100, 100) : 0;
        return (
          <div className="w-32">
            <div className="h-1.5 theme-bg-muted rounded-full overflow-hidden">
              <div
                className={clsx(
                  'h-full rounded-full transition-all',
                  row.currentStock === 0 ? 'bg-danger' :
                  row.currentStock <= row.minStock ? 'bg-warning' : 'bg-success',
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: 'stockValue',
      title: 'Qoldiq qiymati',
      align: 'right',
      render: (_, row) => (
        <span className="theme-text font-medium">
          {formatCurrency(row.currentStock * row.purchasePrice)}
        </span>
      ),
    },
    {
      key: 'status',
      title: '',
      width: '100px',
      render: (_, row) => {
        if (row.currentStock === 0) return <span className="text-sm font-medium text-danger">Tugagan</span>;
        if (row.currentStock <= row.minStock) return <span className="text-sm font-medium text-warning">Kam qoldiq</span>;
        return <span className="text-sm font-medium text-success">Normal</span>;
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold theme-text">Qoldiq holati</h1>
          <p className="text-sm theme-text-muted mt-0.5">Barcha mahsulotlar inventar holati</p>
        </div>
        {(outOfStockCount > 0 || lowStockCount > 0) && (
          <div className="flex items-center gap-2 px-3 py-2 bg-warning/10 border border-warning/20 rounded-xl">
            <AlertTriangle size={16} className="text-warning" />
            <span className="text-sm text-warning">
              {outOfStockCount} tugagan, {lowStockCount} kam qoldiq
            </span>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Jami mahsulot</p>
          <p className="text-2xl font-bold theme-text mt-1">{MOCK_STOCK.length}</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Qoldiq qiymati</p>
          <p className="text-xl font-bold text-brand-400 mt-1">{(totalStockValue / 1000000).toFixed(1)}M so'm</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Tugagan</p>
          <p className="text-2xl font-bold text-danger mt-1">{outOfStockCount}</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Kam qoldiq</p>
          <p className="text-2xl font-bold text-warning mt-1">{lowStockCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Mahsulot qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search size={15} />}
          containerClassName="flex-1 max-w-sm"
        />
        <div className="flex gap-2">
          {(['all', 'low', 'out'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={clsx(
                'px-3 py-2 rounded-xl text-sm font-medium border transition-colors',
                statusFilter === f
                  ? 'bg-brand-600/15 text-brand-400 border-brand-600/30'
                  : 'bg-transparent theme-text-muted border-[var(--border)] hover:border-white/20 hover:theme-text-secondary',
              )}
            >
              {f === 'all' ? 'Hammasi' : f === 'low' ? 'Kam qoldiq' : 'Tugagan'}
            </button>
          ))}
        </div>
      </div>

      <div className="theme-bg-card border border-[var(--border)] rounded-2xl overflow-hidden">
        <Table columns={columns} data={paginated} rowKey="id" />
        <Pagination meta={meta} onPageChange={p => setPage(p)} />
      </div>
    </div>
  );
}
