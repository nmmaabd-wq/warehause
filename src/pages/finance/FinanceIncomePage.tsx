import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, TrendingUp, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Table, TableColumn } from '@shared/components/ui/Table';
import { Pagination } from '@shared/components/ui/Pagination';
import { Modal } from '@shared/components/ui/Modal';
import { DateRangePicker } from '@shared/components/ui/DateRangePicker';
import { TransactionForm } from '@features/finance/TransactionForm';
import type { Transaction, PaginationMeta } from '@shared/types';
import { formatCurrency, formatDateTime } from '@shared/utils/format';

const PAGE_SIZE = 10;

const INITIAL_INCOMES: Transaction[] = [
  { id: '1', type: 'income', amount: 2200000, currency: "so'm", paymentMethod: 'cash', category: 'sale', description: 'Guruch sotuv', transactionDate: '2025-03-25T10:00:00Z', createdBy: 'Operator', createdAt: '2025-03-25T10:00:00Z' },
  { id: '2', type: 'income', amount: 1400000, currency: "so'm", paymentMethod: 'card', category: 'sale', description: "Yog' sotuv", transactionDate: '2025-03-25T11:30:00Z', createdBy: 'Operator', createdAt: '2025-03-25T11:30:00Z' },
  { id: '3', type: 'income', amount: 1250000, currency: "so'm", paymentMethod: 'transfer', category: 'sale', description: 'Makaron sotuv', transactionDate: '2025-03-24T09:00:00Z', createdBy: 'Operator', createdAt: '2025-03-24T09:00:00Z' },
];

const paymentMethodLabels: Record<string, string> = { cash: 'Naqd', card: 'Karta', transfer: "O'tkazma", debt: 'Qarz' };
const categoryLabels: Record<string, string> = { sale: 'Sotuv', salary: 'Ish haqi', rent: 'Ijara', other: 'Boshqa' };

export function FinanceIncomePage() {
  const { t } = useTranslation();
  const [incomes, setIncomes] = useState<Transaction[]>(INITIAL_INCOMES);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Transaction | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const filtered = incomes.filter(r =>
    !search || r.description?.toLowerCase().includes(search.toLowerCase()),
  );
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const meta: PaginationMeta = { page, limit: PAGE_SIZE, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) };

  const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);

  const summaryRow = {
    __num: '',
    transactionDate: <span className="text-xs font-bold theme-text-muted uppercase tracking-wider">Jami: {incomes.length} ta</span>,
    description: '',
    category: '',
    paymentMethod: '',
    amount: <span className="text-success font-bold text-base">+{formatCurrency(totalIncome)}</span>,
    actions: '',
  };

  const columns: TableColumn<Transaction>[] = [
    {
      key: '__num',
      title: '#',
      width: '44px',
      render: (_, __, index) => (
        <span className="text-xs theme-text-muted">{(page - 1) * PAGE_SIZE + index + 1}</span>
      ),
    },
    {
      key: 'transactionDate',
      title: 'Sana',
      className: 'hidden sm:table-cell',
      render: (_, row) => <span className="theme-text-muted text-xs">{formatDateTime(row.transactionDate)}</span>,
      width: '140px',
    },
    {
      key: 'description',
      title: 'Tavsif',
      render: (_, row) => <span className="theme-text">{row.description}</span>,
    },
    {
      key: 'category',
      title: 'Kategoriya',
      className: 'hidden md:table-cell',
      render: (_, row) => <span className="text-sm theme-text-muted">{categoryLabels[row.category] || row.category}</span>,
    },
    {
      key: 'paymentMethod',
      title: "To'lov usuli",
      className: 'hidden md:table-cell',
      render: (_, row) => <span className="text-sm theme-text-muted">{paymentMethodLabels[row.paymentMethod] || row.paymentMethod}</span>,
    },
    {
      key: 'amount',
      title: 'Summa',
      align: 'right',
      render: (_, row) => <span className="text-success font-semibold text-base">+{formatCurrency(row.amount)}</span>,
    },
    {
      key: 'actions',
      title: '',
      width: '80px',
      align: 'right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); setEditingIncome(row); setIsModalOpen(true); }}
            className="p-1.5 rounded-lg theme-text-muted hover:text-brand-400 hover:bg-brand-600/10 transition-colors"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setDeletingId(row.id); }}
            className="p-1.5 rounded-lg theme-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  const handleSave = (data: unknown) => {
    const d = data as Partial<Transaction>;
    if (editingIncome) {
      setIncomes(prev => prev.map(i => i.id === editingIncome.id ? { ...i, ...d } : i));
      toast.success('Kirim yangilandi');
    } else {
      setIncomes(prev => [...prev, {
        id: String(Date.now()),
        type: 'income',
        currency: "so'm",
        createdAt: new Date().toISOString(),
        createdBy: 'Operator',
        transactionDate: new Date().toISOString(),
        ...d,
      } as Transaction]);
      toast.success("Kirim qo'shildi");
    }
    setIsModalOpen(false);
    setEditingIncome(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold theme-text">{t('finance.income')}</h1>
          <p className="text-sm theme-text-muted mt-0.5">Kirimlar ro'yxati</p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={() => { setEditingIncome(null); setIsModalOpen(true); }}>
          Kirim qo'shish
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-success/15 flex items-center justify-center">
            <TrendingUp size={22} className="text-success" />
          </div>
          <div>
            <p className="text-sm theme-text-muted">Jami kirim</p>
            <p className="text-xl font-bold text-success">{formatCurrency(totalIncome)}</p>
          </div>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-5">
          <p className="text-sm theme-text-muted">Tranzaksiyalar soni</p>
          <p className="text-xl font-bold theme-text mt-1">{incomes.length} ta</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-5">
          <p className="text-sm theme-text-muted">O'rtacha kirim</p>
          <p className="text-xl font-bold theme-text mt-1">{incomes.length > 0 ? formatCurrency(Math.round(totalIncome / incomes.length)) : '—'}</p>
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
          rowKey="id"
          summaryRow={summaryRow}
          summaryRowTitles={{ transactionDate: `Jami: ${incomes.length} ta tranzaksiya` }}
        />
        <Pagination meta={meta} onPageChange={p => setPage(p)} />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingIncome(null); }}
        title={editingIncome ? "Kirimni tahrirlash" : "Kirim qo'shish"}
        size="md"
      >
        <TransactionForm
          type="income"
          onSave={handleSave}
          onCancel={() => { setIsModalOpen(false); setEditingIncome(null); }}
        />
      </Modal>

      {/* Delete confirmation */}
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
        <p className="theme-text-secondary text-sm">Bu kirimni o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.</p>
      </Modal>
    </div>
  );
}
