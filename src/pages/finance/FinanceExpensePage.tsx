import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Table, TableColumn } from '@shared/components/ui/Table';
import { Pagination } from '@shared/components/ui/Pagination';
import { Modal } from '@shared/components/ui/Modal';
import { DateRangePicker } from '@shared/components/ui/DateRangePicker';
import { TransactionForm } from '@features/finance/TransactionForm';
import type { Transaction, PaginationMeta } from '@shared/types';
import { formatCurrency, formatDateTime } from '@shared/utils/format';

const PAGE_SIZE = 10;

const INITIAL_EXPENSES: Transaction[] = [
  { id: '1', type: 'expense', amount: 800000,  currency: "so'm", paymentMethod: 'transfer', category: 'rent',      description: "Ijara to'lovi — Mart 2025", transactionDate: '2025-03-01T09:00:00Z', createdBy: 'Buxgalter', createdAt: '2025-03-01T09:00:00Z' },
  { id: '2', type: 'expense', amount: 3500000, currency: "so'm", paymentMethod: 'cash',     category: 'salary',    description: 'Ish haqi — Mart 2025',       transactionDate: '2025-03-05T10:00:00Z', createdBy: 'Buxgalter', createdAt: '2025-03-05T10:00:00Z' },
  { id: '3', type: 'expense', amount: 150000,  currency: "so'm", paymentMethod: 'cash',     category: 'utilities', description: 'Elektr energiya',            transactionDate: '2025-03-10T11:00:00Z', createdBy: 'Buxgalter', createdAt: '2025-03-10T11:00:00Z' },
  { id: '4', type: 'expense', amount: 350000,  currency: "so'm", paymentMethod: 'cash',     category: 'marketing', description: 'Reklama xarajati',           transactionDate: '2025-03-15T14:00:00Z', createdBy: 'Buxgalter', createdAt: '2025-03-15T14:00:00Z' },
];

const INITIAL_DAILY: Transaction[] = [
  { id: 'd1', type: 'expense', amount: 45000,  currency: "so'm", paymentMethod: 'cash', category: 'food',      description: 'Tushlik xarajati',       transactionDate: '2025-03-25T12:00:00Z', createdBy: 'Sardor',  createdAt: '2025-03-25T12:00:00Z' },
  { id: 'd2', type: 'expense', amount: 25000,  currency: "so'm", paymentMethod: 'cash', category: 'transport', description: 'Taksi — omborgacha',      transactionDate: '2025-03-25T09:30:00Z', createdBy: 'Sardor',  createdAt: '2025-03-25T09:30:00Z' },
  { id: 'd3', type: 'expense', amount: 18000,  currency: "so'm", paymentMethod: 'cash', category: 'office',    description: "Qog'oz va ruchka",        transactionDate: '2025-03-24T14:00:00Z', createdBy: 'Dilnoza', createdAt: '2025-03-24T14:00:00Z' },
  { id: 'd4', type: 'expense', amount: 120000, currency: "so'm", paymentMethod: 'cash', category: 'fuel',      description: "Yoqilg'i — avtomobil",    transactionDate: '2025-03-24T10:00:00Z', createdBy: 'Anvar',   createdAt: '2025-03-24T10:00:00Z' },
  { id: 'd5', type: 'expense', amount: 35000,  currency: "so'm", paymentMethod: 'cash', category: 'food',      description: 'Ertalabki choy-nonushta', transactionDate: '2025-03-23T08:30:00Z', createdBy: 'Sardor',  createdAt: '2025-03-23T08:30:00Z' },
];

const mainCategoryLabels: Record<string, string> = {
  salary: 'Ish haqi', rent: 'Ijara', utilities: 'Kommunal',
  marketing: 'Marketing', purchase: 'Xarid', other: 'Boshqa',
};

const dailyCategoryLabels: Record<string, string> = {
  food: 'Ovqat', transport: 'Transport', office: 'Ofis',
  fuel: "Yoqilg'i", other: 'Boshqa',
};

const pmLabels: Record<string, string> = {
  cash: 'Naqd', card: 'Karta', transfer: "O'tkazma", debt: 'Qarz',
};

function makeColumns(
  pageNum: number,
  catLabels: Record<string, string>,
  amountColor: string,
  onEdit: (row: Transaction) => void,
  onDelete: (id: string) => void,
): TableColumn<Transaction>[] {
  return [
    {
      key: '__num',
      title: '#',
      width: '44px',
      render: (_, __, index) => (
        <span className="text-xs theme-text-muted">{(pageNum - 1) * PAGE_SIZE + index + 1}</span>
      ),
    },
    {
      key: 'transactionDate',
      title: 'Sana',
      className: 'hidden sm:table-cell',
      render: (_, row) => <span className="text-xs theme-text-muted">{formatDateTime(row.transactionDate)}</span>,
      width: '140px',
    },
    {
      key: 'description',
      title: 'Tavsif',
      render: (_, row) => <span className="theme-text text-sm">{row.description}</span>,
    },
    {
      key: 'category',
      title: 'Kategoriya',
      className: 'hidden md:table-cell',
      render: (_, row) => <span className="text-sm theme-text-muted">{catLabels[row.category] || row.category}</span>,
    },
    {
      key: 'paymentMethod',
      title: "To'lov usuli",
      className: 'hidden md:table-cell',
      render: (_, row) => <span className="text-sm theme-text-muted">{pmLabels[row.paymentMethod] || row.paymentMethod}</span>,
    },
    {
      key: 'amount',
      title: 'Summa',
      align: 'right',
      render: (_, row) => <span className={`font-semibold text-sm ${amountColor}`}>{formatCurrency(row.amount)}</span>,
    },
    {
      key: 'actions',
      title: '',
      width: '80px',
      align: 'right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(row); }}
            className="p-1.5 rounded-lg theme-text-muted hover:text-brand-400 hover:bg-brand-600/10 transition-colors"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(row.id); }}
            className="p-1.5 rounded-lg theme-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];
}

export function FinanceExpensePage() {
  const { t } = useTranslation();

  const [expenses, setExpenses] = useState<Transaction[]>(INITIAL_EXPENSES);
  const [search1, setSearch1] = useState('');
  const [isModal1Open, setIsModal1Open] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Transaction | null>(null);
  const [deletingId1, setDeletingId1] = useState<string | null>(null);
  const [page1, setPage1] = useState(1);

  const [dailyExpenses, setDailyExpenses] = useState<Transaction[]>(INITIAL_DAILY);
  const [search2, setSearch2] = useState('');
  const [page2, setPage2] = useState(1);
  const [showDailyForm, setShowDailyForm] = useState(false);
  const [editingDaily, setEditingDaily] = useState<Transaction | null>(null);
  const [deletingId2, setDeletingId2] = useState<string | null>(null);
  const [dailyForm, setDailyForm] = useState({
    description: '', amount: '', category: 'food', paymentMethod: 'cash',
  });

  /* ── Section 1 ── */
  const filtered1 = expenses.filter(r =>
    !search1 || r.description.toLowerCase().includes(search1.toLowerCase()),
  );
  const paginated1 = filtered1.slice((page1 - 1) * PAGE_SIZE, page1 * PAGE_SIZE);
  const meta1: PaginationMeta = { page: page1, limit: PAGE_SIZE, total: filtered1.length, totalPages: Math.max(1, Math.ceil(filtered1.length / PAGE_SIZE)) };
  const totalMain = expenses.reduce((s, r) => s + r.amount, 0);

  const columns1 = makeColumns(
    page1, mainCategoryLabels, 'text-danger',
    (row) => { setEditingExpense(row); setIsModal1Open(true); },
    (id) => setDeletingId1(id),
  );
  const summaryRow1 = {
    __num: '', transactionDate: '',
    description: <span className="text-xs font-bold theme-text-muted uppercase tracking-wider">Jami: {expenses.length} ta xarajat</span>,
    category: '', paymentMethod: '',
    amount: <span className="text-danger font-bold">{formatCurrency(totalMain)}</span>,
    actions: '',
  };

  /* ── Section 2 ── */
  const filtered2 = dailyExpenses.filter(r =>
    !search2 || r.description.toLowerCase().includes(search2.toLowerCase()),
  );
  const paginated2 = filtered2.slice((page2 - 1) * PAGE_SIZE, page2 * PAGE_SIZE);
  const meta2: PaginationMeta = { page: page2, limit: PAGE_SIZE, total: filtered2.length, totalPages: Math.max(1, Math.ceil(filtered2.length / PAGE_SIZE)) };
  const totalDaily = dailyExpenses.reduce((s, r) => s + r.amount, 0);

  const columns2 = makeColumns(
    page2, dailyCategoryLabels, 'text-danger',
    (row) => {
      setEditingDaily(row);
      setDailyForm({ description: row.description || '', amount: String(row.amount), category: row.category, paymentMethod: row.paymentMethod });
      setShowDailyForm(true);
    },
    (id) => setDeletingId2(id),
  );
  const summaryRow2 = {
    __num: '', transactionDate: '',
    description: <span className="text-xs font-bold theme-text-muted uppercase tracking-wider">Jami: {dailyExpenses.length} ta yozuv</span>,
    category: '', paymentMethod: '',
    amount: <span className="text-danger font-bold">{formatCurrency(totalDaily)}</span>,
    actions: '',
  };

  const handleMainSave = (data: unknown) => {
    const d = data as Partial<Transaction>;
    if (editingExpense) {
      setExpenses(prev => prev.map(e => e.id === editingExpense.id ? { ...e, ...d } : e));
      toast.success('Xarajat yangilandi');
    } else {
      setExpenses(prev => [...prev, {
        id: String(Date.now()),
        type: 'expense',
        currency: "so'm",
        createdAt: new Date().toISOString(),
        createdBy: 'Buxgalter',
        transactionDate: new Date().toISOString(),
        ...d,
      } as Transaction]);
      toast.success("Xarajat qo'shildi");
    }
    setIsModal1Open(false);
    setEditingExpense(null);
  };

  const handleDailySubmit = () => {
    if (!dailyForm.description.trim() || !dailyForm.amount) {
      toast.error("Iltimos, maydonlarni to'ldiring");
      return;
    }
    if (editingDaily) {
      setDailyExpenses(prev => prev.map(e => e.id === editingDaily.id
        ? { ...e, description: dailyForm.description, amount: Number(dailyForm.amount), category: dailyForm.category, paymentMethod: dailyForm.paymentMethod as import('@shared/types').PaymentMethod }
        : e,
      ));
      toast.success('Kunlik xarajat yangilandi');
    } else {
      setDailyExpenses(prev => [...prev, {
        id: String(Date.now()),
        type: 'expense',
        currency: "so'm",
        description: dailyForm.description,
        amount: Number(dailyForm.amount),
        category: dailyForm.category,
        paymentMethod: dailyForm.paymentMethod,
        transactionDate: new Date().toISOString(),
        createdBy: 'Operator',
        createdAt: new Date().toISOString(),
      } as Transaction]);
      toast.success("Kunlik xarajat qo'shildi");
    }
    setDailyForm({ description: '', amount: '', category: 'food', paymentMethod: 'cash' });
    setEditingDaily(null);
    setShowDailyForm(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold theme-text">{t('finance.expense')}</h1>
        <p className="text-sm theme-text-muted mt-0.5">Moliyaviy xarajatlar boshqaruvi</p>
      </div>

      {/* ═══ SECTION 1 ═══ */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold theme-text">Jami Xarajatlar Hisobi</h2>
            <p className="text-xs theme-text-muted mt-0.5">Oylik va doimiy xarajatlar</p>
          </div>
          <Button leftIcon={<Plus size={15} />} variant="danger" onClick={() => { setEditingExpense(null); setIsModal1Open(true); }}>
            Xarajat qo'shish
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
            <p className="text-xs theme-text-muted mb-1">Jami xarajat</p>
            <p className="text-xl font-bold text-danger">{formatCurrency(totalMain)}</p>
          </div>
          <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
            <p className="text-xs theme-text-muted mb-1">Tranzaksiyalar</p>
            <p className="text-xl font-bold theme-text">{expenses.length} ta</p>
          </div>
          <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
            <p className="text-xs theme-text-muted mb-1">O'rtacha</p>
            <p className="text-xl font-bold theme-text">{expenses.length > 0 ? formatCurrency(Math.round(totalMain / expenses.length)) : '—'}</p>
          </div>
          <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
            <p className="text-xs theme-text-muted mb-1">Eng katta</p>
            <p className="text-xl font-bold theme-text">{expenses.length > 0 ? formatCurrency(Math.max(...expenses.map(e => e.amount))) : '—'}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Qidirish..."
            value={search1}
            onChange={(e) => { setSearch1(e.target.value); setPage1(1); }}
            leftIcon={<Search size={15} />}
            containerClassName="flex-1 max-w-sm"
          />
          <DateRangePicker onChange={() => {}} />
        </div>

        <div className="theme-bg-card border border-[var(--border)] rounded-2xl overflow-hidden">
          <Table
            columns={columns1}
            data={paginated1}
            rowKey="id"
            summaryRow={summaryRow1}
            summaryRowTitles={{ description: `Jami: ${expenses.length} ta xarajat` }}
          />
          <Pagination meta={meta1} onPageChange={p => setPage1(p)} />
        </div>
      </div>

      <div className="border-t border-[var(--border)]" />

      {/* ═══ SECTION 2 ═══ */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold theme-text">Kunlik Xarajatlar Hisobi</h2>
            <p className="text-xs theme-text-muted mt-0.5">Kichik kundalik sarflar</p>
          </div>
          <Button
            leftIcon={<Plus size={15} />}
            variant="outline"
            onClick={() => {
              setEditingDaily(null);
              setDailyForm({ description: '', amount: '', category: 'food', paymentMethod: 'cash' });
              setShowDailyForm(v => !v);
            }}
          >
            Tez kiritish
          </Button>
        </div>

        {showDailyForm && (
          <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <Input
                placeholder="Xarajat nomi..."
                value={dailyForm.description}
                onChange={e => setDailyForm(f => ({ ...f, description: e.target.value }))}
              />
              <Input
                type="number"
                placeholder="Summa (so'm)"
                value={dailyForm.amount}
                onChange={e => setDailyForm(f => ({ ...f, amount: e.target.value }))}
                min="0"
              />
              <Select
                value={dailyForm.category}
                onChange={e => setDailyForm(f => ({ ...f, category: e.target.value }))}
                options={[
                  { value: 'food',      label: 'Ovqat' },
                  { value: 'transport', label: 'Transport' },
                  { value: 'office',    label: 'Ofis' },
                  { value: 'fuel',      label: "Yoqilg'i" },
                  { value: 'other',     label: 'Boshqa' },
                ]}
              />
              <Select
                value={dailyForm.paymentMethod}
                onChange={e => setDailyForm(f => ({ ...f, paymentMethod: e.target.value }))}
                options={[
                  { value: 'cash', label: 'Naqd' },
                  { value: 'card', label: 'Karta' },
                ]}
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="danger" size="sm" onClick={handleDailySubmit}>{editingDaily ? 'Yangilash' : 'Saqlash'}</Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowDailyForm(false);
                  setEditingDaily(null);
                  setDailyForm({ description: '', amount: '', category: 'food', paymentMethod: 'cash' });
                }}
              >
                Bekor
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
            <p className="text-xs theme-text-muted mb-1">Jami kunlik</p>
            <p className="text-xl font-bold text-danger">{formatCurrency(totalDaily)}</p>
          </div>
          <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
            <p className="text-xs theme-text-muted mb-1">Yozuvlar soni</p>
            <p className="text-xl font-bold theme-text">{dailyExpenses.length} ta</p>
          </div>
          <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
            <p className="text-xs theme-text-muted mb-1">O'rtacha</p>
            <p className="text-xl font-bold theme-text">{dailyExpenses.length > 0 ? formatCurrency(Math.round(totalDaily / dailyExpenses.length)) : '—'}</p>
          </div>
        </div>

        <Input
          placeholder="Qidirish..."
          value={search2}
          onChange={(e) => { setSearch2(e.target.value); setPage2(1); }}
          leftIcon={<Search size={15} />}
          containerClassName="max-w-sm"
        />

        <div className="theme-bg-card border border-[var(--border)] rounded-2xl overflow-hidden">
          <Table
            columns={columns2}
            data={paginated2}
            rowKey="id"
            summaryRow={summaryRow2}
            summaryRowTitles={{ description: `Jami: ${dailyExpenses.length} ta yozuv` }}
          />
          <Pagination meta={meta2} onPageChange={p => setPage2(p)} />
        </div>
      </div>

      {/* Modal — Section 1 */}
      <Modal
        isOpen={isModal1Open}
        onClose={() => { setIsModal1Open(false); setEditingExpense(null); }}
        title={editingExpense ? "Xarajatni tahrirlash" : "Xarajat qo'shish"}
        size="md"
      >
        <TransactionForm
          type="expense"
          onSave={handleMainSave}
          onCancel={() => { setIsModal1Open(false); setEditingExpense(null); }}
        />
      </Modal>

      {/* Delete modal — Section 1 */}
      <Modal
        isOpen={!!deletingId1}
        onClose={() => setDeletingId1(null)}
        title="Xarajatni o'chirish"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeletingId1(null)}>{t('common.cancel')}</Button>
            <Button variant="danger" onClick={() => { setExpenses(prev => prev.filter(e => e.id !== deletingId1)); toast.success("Xarajat o'chirildi"); setDeletingId1(null); }}>
              {t('common.delete')}
            </Button>
          </>
        }
      >
        <p className="theme-text-secondary text-sm">Bu xarajatni o'chirmoqchimisiz?</p>
      </Modal>

      {/* Delete modal — Section 2 */}
      <Modal
        isOpen={!!deletingId2}
        onClose={() => setDeletingId2(null)}
        title="Kunlik xarajatni o'chirish"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeletingId2(null)}>{t('common.cancel')}</Button>
            <Button variant="danger" onClick={() => { setDailyExpenses(prev => prev.filter(e => e.id !== deletingId2)); toast.success("O'chirildi"); setDeletingId2(null); }}>
              {t('common.delete')}
            </Button>
          </>
        }
      >
        <p className="theme-text-secondary text-sm">Bu kunlik xarajatni o'chirmoqchimisiz?</p>
      </Modal>
    </div>
  );
}
