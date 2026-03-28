import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Table, TableColumn } from '@shared/components/ui/Table';
import { Pagination } from '@shared/components/ui/Pagination';
import { Modal } from '@shared/components/ui/Modal';
import { DateRangePicker } from '@shared/components/ui/DateRangePicker';
import { IncomeForm } from '@features/warehouse/IncomeForm';
import type { WarehouseIncome, PaginationMeta } from '@shared/types';
import { formatCurrency, formatDateTime } from '@shared/utils/format';

const PAGE_SIZE = 10;

const INITIAL_INCOMES: WarehouseIncome[] = [
  {
    id: '1', batchId: 'B001', productId: '1', supplierId: 'S1',
    quantity: 500, purchasePrice: 18000, totalCost: 9000000,
    paymentMethod: 'cash', paymentStatus: 'paid',
    incomeDate: '2025-03-20T09:00:00Z', createdBy: 'Operator', createdAt: '2025-03-20T09:00:00Z',
    product: { id: '1', name: 'Guruch Premium', sku: 'GUR-001', categoryId: '1', unit: 'kg', purchasePrice: 18000, salePrice: 22000, minStock: 50, currentStock: 120, isActive: true, createdAt: '', updatedAt: '' },
    supplier: { id: 'S1', name: "O'rta Osiyo Savdo", type: 'supplier', phone: '+998901234567', creditLimit: 50000000, totalDebt: 0, totalPaid: 9000000, status: 'active', createdAt: '' },
  },
  {
    id: '2', batchId: 'B002', productId: '2', supplierId: 'S2',
    quantity: 200, purchasePrice: 25000, totalCost: 5000000,
    paymentMethod: 'transfer', paymentStatus: 'partial',
    incomeDate: '2025-03-21T11:30:00Z', createdBy: 'Operator', createdAt: '2025-03-21T11:30:00Z',
    product: { id: '2', name: "Yog' \"Kumush\"", sku: 'YOG-001', categoryId: '2', unit: 'dona', purchasePrice: 25000, salePrice: 28000, minStock: 30, currentStock: 15, isActive: true, createdAt: '', updatedAt: '' },
    supplier: { id: 'S2', name: 'Yug\' Mahsulotlari', type: 'supplier', phone: '+998901234568', creditLimit: 30000000, totalDebt: 2500000, totalPaid: 2500000, status: 'active', createdAt: '' },
  },
];

const paymentMethodLabels: Record<string, string> = {
  cash: 'Naqd',
  card: 'Karta',
  transfer: "O'tkazma",
  debt: 'Qarz',
};

const paymentStatusConfig = {
  paid: { label: "To'langan", variant: 'success' as const },
  partial: { label: 'Qisman', variant: 'warning' as const },
  debt: { label: "To'lanmagan", variant: 'danger' as const },
};

export function IncomePage() {
  const { t } = useTranslation();
  const [incomes, setIncomes] = useState<WarehouseIncome[]>(INITIAL_INCOMES);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loading] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = incomes.filter(r =>
    !search ||
    r.product?.name.toLowerCase().includes(search.toLowerCase()) ||
    r.batchId.toLowerCase().includes(search.toLowerCase()) ||
    r.supplier?.name.toLowerCase().includes(search.toLowerCase()),
  );
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const meta: PaginationMeta = { page, limit: PAGE_SIZE, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) };

  const columns: TableColumn<WarehouseIncome>[] = [
    {
      key: '__num',
      title: '#',
      width: '44px',
      render: (_, __, index) => (
        <span className="text-xs theme-text-muted">{(page - 1) * PAGE_SIZE + index + 1}</span>
      ),
    },
    {
      key: 'batchId',
      title: 'Partiya #',
      className: 'hidden sm:table-cell',
      render: (_, row) => (
        <span className="font-mono text-sm text-brand-400">{row.batchId}</span>
      ),
      width: '100px',
    },
    {
      key: 'product',
      title: 'Mahsulot',
      render: (_, row) => (
        <div>
          <p className="font-medium theme-text">{row.product?.name}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-xs font-mono theme-text-muted">{row.product?.sku}</span>
            {row.product?.mxik
              ? <span className="text-xs font-mono theme-text-muted">· {row.product.mxik}</span>
              : null}
          </div>
        </div>
      ),
    },
    {
      key: 'supplier',
      title: 'Yetkazib beruvchi',
      render: (_, row) => <span className="theme-text-secondary">{row.supplier?.name}</span>,
    },
    {
      key: 'quantity',
      title: 'Miqdor',
      className: 'hidden sm:table-cell',
      render: (_, row) => (
        <span className="theme-text">{row.quantity} {row.product?.unit}</span>
      ),
    },
    {
      key: 'totalCost',
      title: 'Jami summa',
      render: (_, row) => (
        <span className="font-semibold theme-text">{formatCurrency(row.totalCost)}</span>
      ),
    },
    {
      key: 'paymentMethod',
      title: "To'lov usuli",
      className: 'hidden md:table-cell',
      render: (_, row) => (
        <span className="text-sm theme-text-muted">{paymentMethodLabels[row.paymentMethod]}</span>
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
      key: 'incomeDate',
      title: 'Sana',
      className: 'hidden md:table-cell',
      render: (_, row) => (
        <span className="theme-text-muted text-xs">{formatDateTime(row.incomeDate)}</span>
      ),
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

  const totalQty = incomes.reduce((s, r) => s + r.quantity, 0);
  const totalCost = incomes.reduce((s, r) => s + r.totalCost, 0);

  const summaryRow = {
    __num: '',
    batchId: <span className="text-xs font-bold theme-text-muted uppercase tracking-wider">Jami: {incomes.length} ta partiya</span>,
    product: '',
    supplier: '',
    quantity: <span className="font-bold theme-text">{totalQty.toLocaleString()}</span>,
    totalCost: <span className="font-bold theme-text">{formatCurrency(totalCost)}</span>,
    paymentMethod: '',
    paymentStatus: '',
    incomeDate: '',
    actions: '',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold theme-text">{t('warehouse.addIncome')}</h1>
          <p className="text-sm theme-text-muted mt-0.5">Ombor kirimlari tarixi</p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={() => setIsModalOpen(true)}>
          {t('warehouse.addIncome')}
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Bugungi kirim</p>
          <p className="text-xl font-bold text-success mt-1">14,000,000 so'm</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Bu oy jami</p>
          <p className="text-xl font-bold theme-text mt-1">128,500,000 so'm</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted">Partiyalar soni</p>
          <p className="text-xl font-bold theme-text mt-1">47 ta</p>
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
          summaryRowTitles={{ batchId: `Jami: ${incomes.length} ta partiya` }}
        />
        <Pagination meta={meta} onPageChange={p => setPage(p)} />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={t('warehouse.addIncome')}
        size="xl"
      >
        <IncomeForm
          onSave={(data) => {
            const qty = Number(data.quantity);
            const price = Number(data.purchasePrice);
            setIncomes(prev => [...prev, {
              id: String(Date.now()),
              batchId: `B${String(Date.now()).slice(-4)}`,
              productId: data.productId,
              supplierId: data.supplierId,
              quantity: qty,
              purchasePrice: price,
              totalCost: qty * price,
              paymentMethod: data.paymentMethod,
              paymentStatus: data.paymentStatus as 'paid' | 'partial' | 'debt',
              incomeDate: data.incomeDate || new Date().toISOString(),
              createdBy: 'Operator',
              createdAt: new Date().toISOString(),
            } as WarehouseIncome]);
            toast.success("Kirim qo'shildi");
            setIsModalOpen(false);
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Kirimni o'chirish"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeletingId(null)}>{t('common.cancel')}</Button>
            <Button variant="danger" onClick={() => { setIncomes(prev => prev.filter(i => i.id !== deletingId)); toast.success("Kirim o'chirildi"); setDeletingId(null); }}>
              {t('common.delete')}
            </Button>
          </>
        }
      >
        <p className="theme-text-secondary text-sm">Bu kirimni o'chirmoqchimisiz?</p>
      </Modal>
    </div>
  );
}
