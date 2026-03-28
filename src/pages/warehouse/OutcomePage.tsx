import { useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Table, TableColumn } from '@shared/components/ui/Table';
import { Pagination } from '@shared/components/ui/Pagination';
import { Modal } from '@shared/components/ui/Modal';
import { DateRangePicker } from '@shared/components/ui/DateRangePicker';
import { OutcomeForm } from '@features/warehouse/OutcomeForm';
import type { WarehouseOutcome, PaginationMeta } from '@shared/types';
import { formatCurrency, formatDateTime } from '@shared/utils/format';

const PAGE_SIZE = 10;

const INITIAL_OUTCOMES: WarehouseOutcome[] = [
  {
    id: '1', productId: '1', customerId: 'C1',
    quantity: 100, salePrice: 22000, totalRevenue: 2200000, totalCost: 1800000, profit: 400000,
    stockMethod: 'FIFO', paymentMethod: 'cash', paymentStatus: 'paid',
    outcomeDate: '2025-03-25T10:00:00Z', createdBy: 'Operator', createdAt: '2025-03-25T10:00:00Z',
    product: { id: '1', name: 'Guruch Premium', sku: 'GUR-001', categoryId: '1', unit: 'kg', purchasePrice: 18000, salePrice: 22000, minStock: 50, currentStock: 120, isActive: true, createdAt: '', updatedAt: '' },
    customer: { id: 'C1', name: 'Azimov Alisher', type: 'customer', phone: '+998901234567', creditLimit: 10000000, totalDebt: 0, totalPaid: 2200000, status: 'active', createdAt: '' },
  },
];

const paymentStatusConfig = {
  paid: { label: "To'langan", variant: 'success' as const },
  partial: { label: 'Qisman', variant: 'warning' as const },
  debt: { label: "To'lanmagan", variant: 'danger' as const },
};

export function OutcomePage() {
  const [outcomes, setOutcomes] = useState<WarehouseOutcome[]>(INITIAL_OUTCOMES);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loading] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = outcomes.filter(r =>
    !search ||
    r.product?.name.toLowerCase().includes(search.toLowerCase()) ||
    r.customer?.name?.toLowerCase().includes(search.toLowerCase()),
  );
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const meta: PaginationMeta = { page, limit: PAGE_SIZE, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) };

  const columns: TableColumn<WarehouseOutcome>[] = [
    {
      key: '__num',
      title: '#',
      width: '44px',
      render: (_, __, index) => (
        <span className="text-xs theme-text-muted">{(page - 1) * PAGE_SIZE + index + 1}</span>
      ),
    },
    {
      key: 'id',
      title: 'Sotuv #',
      className: 'hidden sm:table-cell',
      render: (_, row) => <span className="font-mono text-sm theme-text-muted">OUT-{row.id.padStart(4, '0')}</span>,
      width: '100px',
    },
    {
      key: 'product',
      title: 'Mahsulot',
      render: (_, row) => (
        <div>
          <p className="font-medium theme-text">{row.product?.name}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-xs theme-text-muted">{row.quantity} {row.product?.unit} · {row.stockMethod}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-xs font-mono theme-text-muted">{row.product?.sku}</span>
            {row.product?.mxik && <span className="text-xs font-mono theme-text-muted">· {row.product.mxik}</span>}
          </div>
        </div>
      ),
    },
    {
      key: 'customer',
      title: 'Mijoz',
      className: 'hidden sm:table-cell',
      render: (_, row) => <span className="theme-text-secondary">{row.customer?.name || '—'}</span>,
    },
    {
      key: 'totalRevenue',
      title: 'Daromad',
      render: (_, row) => <span className="text-success font-semibold">{formatCurrency(row.totalRevenue)}</span>,
    },
    {
      key: 'profit',
      title: 'Foyda',
      render: (_, row) => (
        <div>
          <span className="text-brand-400 font-semibold">{formatCurrency(row.profit)}</span>
          <span className="text-xs theme-text-muted ml-1">({((row.profit / row.totalRevenue) * 100).toFixed(1)}%)</span>
        </div>
      ),
    },
    {
      key: 'paymentStatus',
      title: 'Holati',
      render: (_, row) => {
        const cfg = paymentStatusConfig[row.paymentStatus];
        return (
          <span className={clsx(
            'text-sm font-medium',
            cfg.variant === 'success' ? 'text-success' :
            cfg.variant === 'warning' ? 'text-warning' : 'text-danger',
          )}>{cfg.label}</span>
        );
      },
    },
    {
      key: 'outcomeDate',
      title: 'Sana',
      className: 'hidden md:table-cell',
      render: (_, row) => <span className="theme-text-muted text-xs">{formatDateTime(row.outcomeDate)}</span>,
    },
    {
      key: 'actions',
      title: '',
      width: '60px',
      align: 'right',
      render: (_, row) => (
        <button
          onClick={(e) => { e.stopPropagation(); setDeletingId(row.id); }}
          className="p-1.5 rounded-lg theme-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      ),
    },
  ];

  const totalRevenue = outcomes.reduce((s, r) => s + r.totalRevenue, 0);
  const totalProfit = outcomes.reduce((s, r) => s + r.profit, 0);

  const summaryRow = {
    __num: '',
    id: <span className="text-xs font-bold theme-text-muted uppercase tracking-wider">Jami: {outcomes.length} ta sotuv</span>,
    product: '',
    customer: '',
    totalRevenue: <span className="text-success font-bold">{formatCurrency(totalRevenue)}</span>,
    profit: (
      <div>
        <span className="text-brand-400 font-bold">{formatCurrency(totalProfit)}</span>
        {totalRevenue > 0 && (
          <span className="text-xs theme-text-muted ml-1">
            ({((totalProfit / totalRevenue) * 100).toFixed(1)}%)
          </span>
        )}
      </div>
    ),
    paymentStatus: '',
    outcomeDate: '',
    actions: '',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold theme-text">Sotuvlar (Chiqim)</h1>
          <p className="text-sm theme-text-muted mt-0.5">Mahsulot sotuvlari tarixi</p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={() => setIsModalOpen(true)}>
          Sotuv qo'shish
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Bugungi sotuv</p>
          <p className="text-xl font-bold text-success mt-1">4,850,000 so'm</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Bugungi foyda</p>
          <p className="text-xl font-bold text-brand-400 mt-1">1,250,000 so'm</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Bu oy sotuv</p>
          <p className="text-xl font-bold theme-text mt-1">96,500,000 so'm</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Bu oy foyda</p>
          <p className="text-xl font-bold theme-text mt-1">24,500,000 so'm</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search size={15} />}
          containerClassName="flex-1 max-w-sm"
        />
        <DateRangePicker onChange={() => {}} />
      </div>

      <div className="theme-bg-card border border-[var(--border)] rounded-2xl overflow-hidden">
        <Table
          columns={columns}
          data={paginated}
          loading={loading}
          rowKey="id"
          summaryRow={summaryRow}
          summaryRowTitles={{ id: `Jami: ${outcomes.length} ta sotuv` }}
        />
        <Pagination meta={meta} onPageChange={p => setPage(p)} />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Sotuv qo'shish"
        size="xl"
      >
        <OutcomeForm
          onSave={(data) => {
            const qty = Number(data.quantity);
            const price = Number(data.salePrice);
            const revenue = qty * price;
            setOutcomes(prev => [...prev, {
              id: String(Date.now()),
              productId: data.productId,
              customerId: data.customerId,
              quantity: qty,
              salePrice: price,
              totalRevenue: revenue,
              totalCost: revenue * 0.82,
              profit: revenue * 0.18,
              stockMethod: data.stockMethod,
              paymentMethod: data.paymentMethod,
              paymentStatus: data.paymentStatus as 'paid' | 'partial' | 'debt',
              outcomeDate: data.outcomeDate || new Date().toISOString(),
              createdBy: 'Operator',
              createdAt: new Date().toISOString(),
            } as WarehouseOutcome]);
            toast.success("Sotuv qo'shildi");
            setIsModalOpen(false);
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Sotuvni o'chirish"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeletingId(null)}>Bekor</Button>
            <Button variant="danger" onClick={() => { setOutcomes(prev => prev.filter(o => o.id !== deletingId)); toast.success("Sotuv o'chirildi"); setDeletingId(null); }}>
              O'chirish
            </Button>
          </>
        }
      >
        <p className="theme-text-secondary text-sm">Bu sotuvni o'chirmoqchimisiz?</p>
      </Modal>
    </div>
  );
}
