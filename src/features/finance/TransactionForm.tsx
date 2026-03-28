import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Button } from '@shared/components/ui/Button';

const INCOME_CATEGORIES = [
  { value: 'sale', label: 'Sotuv' },
  { value: 'other', label: 'Boshqa' },
];

const EXPENSE_CATEGORIES = [
  { value: 'salary', label: 'Ish haqi' },
  { value: 'rent', label: 'Ijara' },
  { value: 'utilities', label: 'Kommunal' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'purchase', label: 'Xarid (boshqa)' },
  { value: 'other', label: 'Boshqa' },
];

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Naqd' },
  { value: 'card', label: 'Karta' },
  { value: 'transfer', label: "O'tkazma" },
  { value: 'debt', label: 'Qarz' },
];

interface TransactionFormProps {
  type: 'income' | 'expense';
  onSave: (data: unknown) => void;
  onCancel: () => void;
}

export function TransactionForm({ type, onSave, onCancel }: TransactionFormProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    amount: '',
    category: '',
    paymentMethod: 'cash',
    description: '',
    transactionDate: new Date().toISOString().split('T')[0],
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const update = (field: keyof typeof form, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const validate = () => {
    const e: Partial<typeof form> = {};
    if (!form.amount || Number(form.amount) <= 0) e.amount = "To'g'ri summa kiriting";
    if (!form.category) e.category = 'Kategoriya tanlang';
    if (!form.description.trim()) e.description = 'Tavsif kiriting';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({ ...form, type, amount: Number(form.amount) });
  };

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Summa (so'm)"
        type="number"
        value={form.amount}
        onChange={(e) => update('amount', e.target.value)}
        error={errors.amount}
        placeholder="1000000"
        min="0"
        required
      />
      <Select
        label="Kategoriya"
        value={form.category}
        onChange={(e) => update('category', e.target.value)}
        options={categories}
        placeholder="Kategoriya tanlang"
        error={errors.category}
        required
      />
      <Select
        label="To'lov usuli"
        value={form.paymentMethod}
        onChange={(e) => update('paymentMethod', e.target.value)}
        options={PAYMENT_METHODS}
        required
      />
      <Input
        label="Tavsif"
        value={form.description}
        onChange={(e) => update('description', e.target.value)}
        error={errors.description}
        placeholder="Masalan: Mart oyi ijara to'lovi"
        required
      />
      <Input
        label="Sana"
        type="date"
        value={form.transactionDate}
        onChange={(e) => update('transactionDate', e.target.value)}
        required
      />
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>
        <Button type="submit" variant={type === 'expense' ? 'danger' : 'primary'}>
          {type === 'income' ? "Kirim qo'shish" : "Xarajat qo'shish"}
        </Button>
      </div>
    </form>
  );
}
