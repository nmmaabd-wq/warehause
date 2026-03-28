import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Edit2, Trash2, AlertCircle, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Table, TableColumn } from '@shared/components/ui/Table';
import { Pagination } from '@shared/components/ui/Pagination';
import { Modal } from '@shared/components/ui/Modal';
import { CounterpartyForm } from '@features/counterparties/CounterpartyForm';
import type { Counterparty, PaginationMeta } from '@shared/types';
import { formatCurrency } from '@shared/utils/format';

const PAGE_SIZE = 10;

/* ─── Types ─────────────────────────────────── */
type TxDirection = 'give' | 'take';
type TxPurpose = 'avans' | 'qarz' | 'tolash' | 'boshqa';

/* ─── Mock data ──────────────────────────────── */
const INITIAL_COUNTERPARTIES: Counterparty[] = [
  { id: '1', name: "O'rta Osiyo Savdo",  type: 'supplier', phone: '+998901234567', inn: '123456789', creditLimit: 50000000,  totalDebt: 0,       totalPaid: 45000000,  status: 'active',  createdAt: '2024-01-01' },
  { id: '2', name: "Yug' Mahsulotlari",  type: 'supplier', phone: '+998901234568', inn: '234567890', creditLimit: 30000000,  totalDebt: 5000000,  totalPaid: 15000000,  status: 'active',  createdAt: '2024-02-01' },
  { id: '3', name: 'Azimov Alisher',     type: 'customer', phone: '+998901234569', pinfl: '12345678901234', creditLimit: 10000000,  totalDebt: 2500000,  totalPaid: 8000000,   status: 'active',  createdAt: '2024-01-15' },
  { id: '4', name: 'Karimova Nilufar',   type: 'customer', phone: '+998901234570', pinfl: '23456789012345', creditLimit: 5000000,   totalDebt: 4800000,  totalPaid: 3000000,   status: 'active',  createdAt: '2024-03-01' },
  { id: '5', name: 'Baraka Distribyutor',type: 'both',     phone: '+998901234571', inn: '987654321', creditLimit: 100000000, totalDebt: 0,       totalPaid: 120000000, status: 'active',  createdAt: '2023-12-01' },
  { id: '6', name: 'Yusupov Jahongir',   type: 'customer', phone: '+998901234572', pinfl: '34567890123456', creditLimit: 3000000,   totalDebt: 3000000,  totalPaid: 1500000,   status: 'blocked', createdAt: '2024-04-01' },
];

/* ─── Lookup tables ──────────────────────────── */
const typeConfig = {
  supplier: { label: 'Yetkazib beruvchi', variant: 'info'    as const },
  customer: { label: 'Mijoz',             variant: 'success' as const },
  both:     { label: 'Ikkalasi',          variant: 'purple'  as const },
};


const PURPOSE_OPTIONS = [
  { value: 'avans',  label: 'Avans' },
  { value: 'qarz',   label: 'Qarz berish/olish' },
  { value: 'tolash', label: "Qarz to'lash" },
  { value: 'boshqa', label: 'Boshqa' },
];
const PM_OPTIONS = [
  { value: 'cash',     label: 'Naqd' },
  { value: 'card',     label: 'Karta' },
  { value: 'transfer', label: "O'tkazma" },
];

/* ─── Transaction modal form ─────────────────── */
interface TxFormState {
  direction: TxDirection;
  purpose: TxPurpose;
  amount: string;
  paymentMethod: string;
  note: string;
  date: string;
}

function TransactionModal({
  counterparty,
  initialDirection,
  onClose,
}: {
  counterparty: Counterparty;
  initialDirection: TxDirection;
  onClose: () => void;
}) {
  const [form, setForm] = useState<TxFormState>({
    direction: initialDirection,
    purpose: 'avans',
    amount: '',
    paymentMethod: 'cash',
    note: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [errors, setErrors] = useState<Partial<Record<keyof TxFormState, string>>>({});

  const set = (k: keyof TxFormState, v: string) => {
    setForm(p => ({ ...p, [k]: v }));
    setErrors(p => ({ ...p, [k]: undefined }));
  };

  const validate = () => {
    const e: typeof errors = {};
    if (!form.amount || Number(form.amount) <= 0) e.amount = "To'g'ri summa kiriting";
    if (!form.note.trim()) e.note = 'Izoh kiriting';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const label = form.direction === 'give' ? 'Berildi' : 'Olindi';
    toast.success(`${label}: ${formatCurrency(Number(form.amount))}`);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Direction toggle */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => set('direction', 'give')}
          className={clsx(
            'flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-all',
            form.direction === 'give'
              ? 'bg-danger/10 border-danger/40 text-danger'
              : 'theme-bg-input border-[var(--border)] theme-text-muted hover:theme-text',
          )}
        >
          <ArrowUpRight size={16} />
          Pul berish
        </button>
        <button
          type="button"
          onClick={() => set('direction', 'take')}
          className={clsx(
            'flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-all',
            form.direction === 'take'
              ? 'bg-success/10 border-success/40 text-success'
              : 'theme-bg-input border-[var(--border)] theme-text-muted hover:theme-text',
          )}
        >
          <ArrowDownLeft size={16} />
          Pul olish
        </button>
      </div>

      {/* Kontragent info */}
      <div className="px-4 py-3 theme-bg-muted rounded-xl flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand-600/20 border border-brand-600/20 flex items-center justify-center shrink-0">
          <span className="text-brand-400 font-bold text-sm">{counterparty.name.charAt(0)}</span>
        </div>
        <div>
          <p className="text-sm font-semibold theme-text">{counterparty.name}</p>
          <p className="text-xs theme-text-muted">{typeConfig[counterparty.type].label} · {counterparty.phone}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Maqsad"
          value={form.purpose}
          onChange={e => set('purpose', e.target.value)}
          options={PURPOSE_OPTIONS}
          required
        />
        <Select
          label="To'lov usuli"
          value={form.paymentMethod}
          onChange={e => set('paymentMethod', e.target.value)}
          options={PM_OPTIONS}
          required
        />
      </div>

      <Input
        label="Summa (so'm)"
        type="number"
        value={form.amount}
        onChange={e => set('amount', e.target.value)}
        error={errors.amount}
        placeholder="1 000 000"
        min="0"
        required
      />

      <Input
        label="Izoh"
        value={form.note}
        onChange={e => set('note', e.target.value)}
        error={errors.note}
        placeholder="Masalan: Mart oyi uchun avans to'lovi"
        required
      />

      <Input
        label="Sana"
        type="date"
        value={form.date}
        onChange={e => set('date', e.target.value)}
        required
      />

      {/* Preview */}
      {form.amount && Number(form.amount) > 0 && (
        <div className={clsx(
          'px-4 py-3 rounded-xl border flex items-center justify-between',
          form.direction === 'give' ? 'bg-danger/8 border-danger/20' : 'bg-success/8 border-success/20',
        )}>
          <span className="text-sm theme-text-muted">
            {form.direction === 'give' ? `${counterparty.name} ga beriladi` : `${counterparty.name} dan olinadi`}
          </span>
          <span className={clsx('text-base font-bold', form.direction === 'give' ? 'text-danger' : 'text-success')}>
            {form.direction === 'give' ? '−' : '+'}{formatCurrency(Number(form.amount))}
          </span>
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-1">
        <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
        <Button
          type="submit"
          variant={form.direction === 'give' ? 'danger' : 'success'}
          leftIcon={form.direction === 'give' ? <ArrowUpRight size={15} /> : <ArrowDownLeft size={15} />}
        >
          {form.direction === 'give' ? 'Berish' : 'Olish'}
        </Button>
      </div>
    </form>
  );
}

type DebtFilter = 'all' | 'debtors' | 'creditors';

/* ─── Main page ──────────────────────────────── */
export function CounterpartiesPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'supplier' | 'customer' | 'both'>('all');
  const [debtFilter, setDebtFilter] = useState<DebtFilter>('all');
  const [counterparties, setCounterparties] = useState<Counterparty[]>(INITIAL_COUNTERPARTIES);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCP, setEditingCP] = useState<Counterparty | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [txCP, setTxCP] = useState<Counterparty | null>(null);
  const [txDirection, setTxDirection] = useState<TxDirection>('give');
  const [page, setPage] = useState(1);
  const openTx = (cp: Counterparty, dir: TxDirection, e: React.MouseEvent) => {
    e.stopPropagation();
    setTxCP(cp);
    setTxDirection(dir);
  };

  // Qarzdorlar = mijozlar bizga qarz (customer totalDebt > 0)
  // Haqdorlar  = biz ularga qarz (supplier totalDebt > 0)
  const debtors   = counterparties.filter(c => c.type === 'customer' && c.totalDebt > 0);
  const creditors = counterparties.filter(c => c.type === 'supplier' && c.totalDebt > 0);
  const debtorsTotal   = debtors.reduce((s, c) => s + c.totalDebt, 0);
  const creditorsTotal = creditors.reduce((s, c) => s + c.totalDebt, 0);

  const handleStatClick = (f: DebtFilter) => {
    setDebtFilter(prev => prev === f ? 'all' : f);
    setTypeFilter('all');
  };

  const filtered = counterparties.filter(cp => {
    const matchSearch = cp.name.toLowerCase().includes(search.toLowerCase()) || cp.phone.includes(search);
    const matchType = typeFilter === 'all' || cp.type === typeFilter;
    const matchDebt =
      debtFilter === 'all' ? true :
      debtFilter === 'debtors'   ? (cp.type === 'customer' && cp.totalDebt > 0) :
      /* creditors */               (cp.type === 'supplier' && cp.totalDebt > 0);
    return matchSearch && matchType && matchDebt;
  });

  const totalCreditLimit = filtered.reduce((s, c) => s + c.creditLimit, 0);
  const totalFilteredDebt = filtered.reduce((s, c) => s + c.totalDebt, 0);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const meta: PaginationMeta = { page, limit: PAGE_SIZE, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) };

  const summaryRow = {
    __num: '',
    name: <span className="text-xs font-bold theme-text-muted uppercase tracking-wider">Jami: {filtered.length} ta</span>,
    type: '',
    phone: '',
    totalDebt: totalFilteredDebt > 0
      ? <span className="text-danger font-bold">{formatCurrency(totalFilteredDebt)}</span>
      : <span className="text-success text-sm font-semibold">Qarz yo'q</span>,
    creditLimit: <span className="theme-text-muted font-semibold">{formatCurrency(totalCreditLimit)}</span>,
    actions: '',
  };

  const columns: TableColumn<Counterparty>[] = [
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
      title: 'Nomi',
      render: (_, row) => (
        <div>
          <p className="font-medium theme-text text-sm">{row.name}</p>
          {row.inn
            ? <p className="text-xs font-mono theme-text-muted mt-0.5">INN: {row.inn}</p>
            : row.pinfl
            ? <p className="text-xs font-mono theme-text-muted mt-0.5">PINFL: {row.pinfl}</p>
            : null}
        </div>
      ),
    },
    {
      key: 'type',
      title: 'Turi',
      className: 'hidden sm:table-cell',
      render: (_, row) => <span className="text-sm theme-text-muted">{typeConfig[row.type].label}</span>,
    },
    {
      key: 'phone',
      title: 'Telefon',
      className: 'hidden sm:table-cell',
      render: (_, row) => <span className="text-sm theme-text-muted">{row.phone}</span>,
    },
    {
      key: 'totalDebt',
      title: 'Qarz',
      render: (_, row) => (
        row.totalDebt > 0
          ? <span className="text-danger font-medium text-sm">{formatCurrency(row.totalDebt)}</span>
          : <span className="text-sm theme-text-muted">—</span>
      ),
    },
    {
      key: 'creditLimit',
      title: 'Kredit limiti',
      className: 'hidden md:table-cell',
      render: (_, row) => <span className="theme-text-muted">{formatCurrency(row.creditLimit)}</span>,
    },
    {
      key: 'actions',
      title: '',
      width: '150px',
      align: 'right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={e => openTx(row, 'give', e)}
            title="Pul berish"
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-danger hover:bg-danger/10 transition-colors"
          >
            <ArrowUpRight size={13} />
            <span className="hidden sm:inline">Berish</span>
          </button>
          <button
            onClick={e => openTx(row, 'take', e)}
            title="Pul olish"
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-success hover:bg-success/10 transition-colors"
          >
            <ArrowDownLeft size={13} />
            <span className="hidden sm:inline">Olish</span>
          </button>
          <button
            onClick={e => { e.stopPropagation(); setEditingCP(row); setIsFormOpen(true); }}
            className="p-1.5 rounded-lg theme-text-muted hover:text-brand-400 hover:bg-brand-600/10 transition-colors"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); setDeletingId(row.id); }}
            className="p-1.5 rounded-lg theme-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold theme-text">{t('counterparties.title')}</h1>
          <p className="text-sm theme-text-muted mt-0.5">{filtered.length} ta kontragent</p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={() => { setEditingCP(null); setIsFormOpen(true); }}>
          {t('counterparties.addCounterparty')}
        </Button>
      </div>

      {/* Stats — bosilganda jadvalga filtr tushadi */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Jami */}
        <button
          onClick={() => handleStatClick('all')}
          className={clsx(
            'text-left theme-bg-card border rounded-xl p-4 transition-all hover:shadow-card-hover',
            debtFilter === 'all'
              ? 'border-brand-500 ring-2 ring-brand-500/20'
              : 'border-[var(--border)] hover:border-[var(--border-hover)]',
          )}
        >
          <p className="text-xs theme-text-muted mb-1">Jami kontragentlar</p>
          <p className="text-2xl font-bold theme-text">{counterparties.length}</p>
          <p className="text-xs theme-text-muted mt-1">
            {counterparties.filter(c => c.type !== 'customer').length} ta yetkazib beruvchi ·{' '}
            {counterparties.filter(c => c.type === 'customer').length} ta mijoz
          </p>
          {debtFilter === 'all' && (
            <span className="inline-block mt-2 text-xs text-brand-400 font-medium">● Aktiv filtr</span>
          )}
        </button>

        {/* Qarzdorlar (bizga qarz) */}
        <button
          onClick={() => handleStatClick('debtors')}
          className={clsx(
            'text-left theme-bg-card border rounded-xl p-4 transition-all hover:shadow-card-hover',
            debtFilter === 'debtors'
              ? 'border-danger ring-2 ring-danger/20'
              : 'border-[var(--border)] hover:border-danger/40',
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs theme-text-muted">Qarzdorlar</p>
            <AlertCircle size={14} className="text-danger" />
          </div>
          <p className="text-2xl font-bold text-danger">{debtors.length} ta</p>
          <p className="text-sm font-semibold text-danger/80 mt-0.5">{formatCurrency(debtorsTotal)}</p>
          <p className="text-xs theme-text-muted mt-1">Mijozlar bizga qarz</p>
          {debtFilter === 'debtors' && (
            <span className="inline-block mt-2 text-xs text-danger font-medium">● Aktiv filtr</span>
          )}
        </button>

        {/* Haqdorlar (biz ularga qarz) */}
        <button
          onClick={() => handleStatClick('creditors')}
          className={clsx(
            'text-left theme-bg-card border rounded-xl p-4 transition-all hover:shadow-card-hover',
            debtFilter === 'creditors'
              ? 'border-warning ring-2 ring-warning/20'
              : 'border-[var(--border)] hover:border-warning/40',
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs theme-text-muted">Haqdorlar</p>
            <AlertCircle size={14} className="text-warning" />
          </div>
          <p className="text-2xl font-bold text-warning">{creditors.length} ta</p>
          <p className="text-sm font-semibold text-warning/80 mt-0.5">{formatCurrency(creditorsTotal)}</p>
          <p className="text-xs theme-text-muted mt-1">Biz ularga qarz</p>
          {debtFilter === 'creditors' && (
            <span className="inline-block mt-2 text-xs text-warning font-medium">● Aktiv filtr</span>
          )}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Qidirish..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          leftIcon={<Search size={15} />}
          containerClassName="flex-1 max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          {(['all', 'supplier', 'customer', 'both'] as const).map(f => (
            <button
              key={f}
              onClick={() => setTypeFilter(f)}
              className={clsx(
                'px-3 py-2 rounded-xl text-sm font-medium border transition-colors',
                typeFilter === f
                  ? 'bg-brand-600/15 text-brand-400 border-brand-600/30'
                  : 'theme-text-muted border-[var(--border)] hover:theme-text-secondary',
              )}
            >
              {f === 'all' ? 'Hammasi' : f === 'supplier' ? 'Yetkazib beruvchi' : f === 'customer' ? 'Mijoz' : 'Ikkalasi'}
            </button>
          ))}
        </div>
      </div>

      {/* Counterparties table */}
      <div className="theme-bg-card border border-[var(--border)] rounded-2xl overflow-hidden">
        <Table
          columns={columns}
          data={paginated}
          rowKey="id"
          summaryRow={summaryRow}
          summaryRowTitles={{ name: `Jami: ${filtered.length} ta kontragent` }}
        />
        <Pagination meta={meta} onPageChange={p => setPage(p)} />
      </div>

      {/* Add/Edit modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingCP(null); }}
        title={editingCP ? t('counterparties.editCounterparty') : t('counterparties.addCounterparty')}
        size="md"
      >
        <CounterpartyForm
          counterparty={editingCP}
          onSave={(data) => {
            if (editingCP) {
              setCounterparties(prev => prev.map(c => c.id === editingCP.id ? { ...c, ...data } : c));
              toast.success('Kontragent yangilandi');
            } else {
              setCounterparties(prev => [...prev, {
                id: String(Date.now()),
                totalDebt: 0,
                totalPaid: 0,
                creditLimit: 0,
                createdAt: new Date().toISOString(),
                ...data,
              } as Counterparty]);
              toast.success("Kontragent qo'shildi");
            }
            setIsFormOpen(false);
            setEditingCP(null);
          }}
          onCancel={() => { setIsFormOpen(false); setEditingCP(null); }}
        />
      </Modal>

      {/* Delete modal */}
      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Kontragentni o'chirish"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeletingId(null)}>{t('common.cancel')}</Button>
            <Button variant="danger" onClick={() => { setCounterparties(prev => prev.filter(c => c.id !== deletingId)); toast.success("Kontragent o'chirildi"); setDeletingId(null); }}>
              {t('common.delete')}
            </Button>
          </>
        }
      >
        <p className="theme-text-secondary text-sm">Bu kontragentni o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.</p>
      </Modal>

      {/* Transaction modal */}
      {txCP && (
        <Modal
          isOpen={!!txCP}
          onClose={() => setTxCP(null)}
          title={txDirection === 'give' ? `Pul berish — ${txCP.name}` : `Pul olish — ${txCP.name}`}
          size="sm"
        >
          <TransactionModal
            counterparty={txCP}
            initialDirection={txDirection}
            onClose={() => setTxCP(null)}
          />
        </Modal>
      )}
    </div>
  );
}
