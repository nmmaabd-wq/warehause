import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Button } from '@shared/components/ui/Button';
import type { Counterparty } from '@shared/types';

interface CounterpartyFormProps {
  counterparty?: Counterparty | null;
  onSave: (data: Partial<Counterparty>) => void;
  onCancel: () => void;
}

const TYPE_OPTIONS = [
  { value: 'supplier', label: 'Yetkazib beruvchi' },
  { value: 'customer', label: 'Mijoz' },
  { value: 'both', label: 'Ikkalasi' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Faol' },
  { value: 'blocked', label: 'Bloklangan' },
];

export function CounterpartyForm({ counterparty, onSave, onCancel }: CounterpartyFormProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: counterparty?.name || '',
    type: counterparty?.type || 'customer',
    phone: counterparty?.phone || '',
    email: counterparty?.email || '',
    address: counterparty?.address || '',
    inn: counterparty?.inn || '',
    pinfl: counterparty?.pinfl || '',
    creditLimit: String(counterparty?.creditLimit || ''),
    status: counterparty?.status || 'active',
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const update = (field: keyof typeof form, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const validate = () => {
    const e: Partial<typeof form> = {};
    if (!form.name.trim()) e.name = 'Majburiy';
    if (!form.phone.trim()) e.phone = 'Majburiy';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({ ...form, creditLimit: Number(form.creditLimit) || 0 });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nomi"
        value={form.name}
        onChange={(e) => update('name', e.target.value)}
        error={errors.name}
        placeholder="Kompaniya yoki shaxs nomi"
        required
      />
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Turi"
          value={form.type}
          onChange={(e) => update('type', e.target.value)}
          options={TYPE_OPTIONS}
          required
        />
        <Select
          label="Status"
          value={form.status}
          onChange={(e) => update('status', e.target.value)}
          options={STATUS_OPTIONS}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label={t('common.phone')}
          value={form.phone}
          onChange={(e) => update('phone', e.target.value)}
          error={errors.phone}
          placeholder="+998901234567"
          required
        />
        <Input
          label={t('common.email')}
          type="email"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          placeholder="info@company.uz"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="INN (Yuridik shaxs)"
          value={form.inn}
          onChange={(e) => update('inn', e.target.value.replace(/\D/g, '').slice(0, 9))}
          placeholder="123456789"
          maxLength={9}
        />
        <Input
          label="PINFL (Jismoniy shaxs)"
          value={form.pinfl}
          onChange={(e) => update('pinfl', e.target.value.replace(/\D/g, '').slice(0, 14))}
          placeholder="12345678901234"
          maxLength={14}
        />
      </div>
      <Input
        label={t('common.address')}
        value={form.address}
        onChange={(e) => update('address', e.target.value)}
        placeholder="Toshkent sh., Mirzo Ulugbek t."
      />
      <Input
        label={`${t('counterparties.creditLimit')} (so'm)`}
        type="number"
        value={form.creditLimit}
        onChange={(e) => update('creditLimit', e.target.value)}
        placeholder="10000000"
        min="0"
      />

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>
        <Button type="submit">{counterparty ? t('common.update') : t('common.create')}</Button>
      </div>
    </form>
  );
}
