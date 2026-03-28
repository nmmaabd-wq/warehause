import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Button } from '@shared/components/ui/Button';
import type { Employee } from '@shared/types';

interface EmployeeFormProps {
  employee?: Employee | null;
  onSave: (data: Partial<Employee>) => void;
  onCancel: () => void;
}

const DEPARTMENTS = [
  { value: 'Ombor', label: 'Ombor' },
  { value: 'Moliya', label: 'Moliya' },
  { value: 'Sotuv', label: 'Sotuv' },
  { value: 'Logistika', label: 'Logistika' },
  { value: 'Boshqaruv', label: 'Boshqaruv' },
];

const SALARY_TYPES = [
  { value: 'fixed', label: 'Belgilangan' },
  { value: 'hourly', label: 'Soatbay' },
  { value: 'percent', label: "Foizli (sotuvdan %)" },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Faol' },
  { value: 'inactive', label: 'Nofaol' },
  { value: 'on_leave', label: "Ta'tilda" },
];

export function EmployeeForm({ employee, onSave, onCancel }: EmployeeFormProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    fullName: employee?.fullName || '',
    position: employee?.position || '',
    department: employee?.department || '',
    phone: employee?.phone || '',
    email: employee?.email || '',
    pinfl: employee?.pinfl || '',
    passportSeries: employee?.passportSeries || '',
    passportNumber: employee?.passportNumber || '',
    address: employee?.address || '',
    salary: String(employee?.salary || ''),
    salaryType: employee?.salaryType || 'fixed',
    hireDate: employee?.hireDate || new Date().toISOString().split('T')[0],
    status: employee?.status || 'active',
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const update = (field: keyof typeof form, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const validate = () => {
    const e: Partial<typeof form> = {};
    if (!form.fullName.trim()) e.fullName = 'Majburiy';
    if (!form.position.trim()) e.position = 'Majburiy';
    if (!form.department) e.department = 'Majburiy';
    if (!form.phone.trim()) e.phone = 'Majburiy';
    if (!form.salary || Number(form.salary) <= 0) e.salary = "To'g'ri ish haqi kiriting";
    if (form.pinfl && form.pinfl.length !== 14) e.pinfl = 'PINFL 14 ta raqam';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({ ...form, salary: Number(form.salary) });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Asosiy ma'lumotlar */}
      <p className="text-xs font-semibold theme-text-muted uppercase tracking-wider">Asosiy ma'lumotlar</p>
      <Input
        label={t('employees.fullName')}
        value={form.fullName}
        onChange={(e) => update('fullName', e.target.value)}
        error={errors.fullName}
        placeholder="Ivanov Ivan Ivanovich"
        required
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label={t('employees.position')}
          value={form.position}
          onChange={(e) => update('position', e.target.value)}
          error={errors.position}
          placeholder="Operator"
          required
        />
        <Select
          label={t('employees.department')}
          value={form.department}
          onChange={(e) => update('department', e.target.value)}
          options={DEPARTMENTS}
          placeholder="Bo'lim tanlang"
          error={errors.department}
          required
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
          placeholder="work@email.com"
        />
      </div>

      {/* Shaxsiy hujjatlar */}
      <p className="text-xs font-semibold theme-text-muted uppercase tracking-wider pt-1">Shaxsiy hujjatlar</p>
      <Input
        label="PINFL (Shaxsiy identifikatsion raqam)"
        value={form.pinfl}
        onChange={(e) => update('pinfl', e.target.value.replace(/\D/g, '').slice(0, 14))}
        error={errors.pinfl}
        placeholder="12345678901234"
        maxLength={14}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Pasport seriyasi"
          value={form.passportSeries}
          onChange={(e) => update('passportSeries', e.target.value.toUpperCase().slice(0, 2))}
          placeholder="AA"
          maxLength={2}
        />
        <Input
          label="Pasport raqami"
          value={form.passportNumber}
          onChange={(e) => update('passportNumber', e.target.value.replace(/\D/g, '').slice(0, 7))}
          placeholder="1234567"
          maxLength={7}
        />
      </div>
      <Input
        label="Yashash manzili"
        value={form.address}
        onChange={(e) => update('address', e.target.value)}
        placeholder="Toshkent sh., Chilonzor t., 5-uy, 12-xonadon"
      />

      {/* Ish shartnomasi */}
      <p className="text-xs font-semibold theme-text-muted uppercase tracking-wider pt-1">Ish shartnomasi</p>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label={t('employees.salary') + " (so'm)"}
          type="number"
          value={form.salary}
          onChange={(e) => update('salary', e.target.value)}
          error={errors.salary}
          placeholder="2500000"
          min="0"
          required
        />
        <Select
          label={t('employees.salaryType')}
          value={form.salaryType}
          onChange={(e) => update('salaryType', e.target.value)}
          options={SALARY_TYPES}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label={t('employees.hireDate')}
          type="date"
          value={form.hireDate}
          onChange={(e) => update('hireDate', e.target.value)}
          required
        />
        <Select
          label={t('common.status')}
          value={form.status}
          onChange={(e) => update('status', e.target.value)}
          options={STATUS_OPTIONS}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>
        <Button type="submit">{employee ? t('common.update') : t('common.create')}</Button>
      </div>
    </form>
  );
}
