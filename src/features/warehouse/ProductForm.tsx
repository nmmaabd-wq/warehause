import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Button } from '@shared/components/ui/Button';
import type { Product } from '@shared/types';

interface ProductFormProps {
  product?: Product | null;
  onSave: (data: Partial<Product>) => void;
  onCancel: () => void;
}

const UNIT_OPTIONS = [
  { value: 'kg', label: 'kg' },
  { value: 'dona', label: 'dona' },
  { value: 'litr', label: 'litr' },
  { value: 'metr', label: 'metr' },
  { value: 'quti', label: 'quti' },
];

const CATEGORY_OPTIONS = [
  { value: '1', label: 'Oziq-ovqat' },
  { value: '2', label: "Moylar va yog'lar" },
  { value: '3', label: 'Makaron mahsulotlari' },
  { value: '4', label: 'Ichimliklar' },
  { value: '5', label: 'Boshqalar' },
];

export function ProductForm({ product, onSave, onCancel }: ProductFormProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    mxik: product?.mxik || '',
    categoryId: product?.categoryId || '',
    unit: product?.unit || 'kg',
    purchasePrice: String(product?.purchasePrice || ''),
    salePrice: String(product?.salePrice || ''),
    minStock: String(product?.minStock || '10'),
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const update = (field: keyof typeof form, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const validate = () => {
    const e: Partial<typeof form> = {};
    if (!form.name.trim()) e.name = 'Majburiy maydon';
    if (!form.sku.trim()) e.sku = 'Majburiy maydon';
    if (!form.categoryId) e.categoryId = 'Kategoriya tanlang';
    if (!form.purchasePrice || Number(form.purchasePrice) <= 0) e.purchasePrice = "To'g'ri narx kiriting";
    if (!form.salePrice || Number(form.salePrice) <= 0) e.salePrice = "To'g'ri narx kiriting";
    if (Number(form.salePrice) < Number(form.purchasePrice)) e.salePrice = 'Sotuv narxi katta bo\'lishi kerak';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      purchasePrice: Number(form.purchasePrice),
      salePrice: Number(form.salePrice),
      minStock: Number(form.minStock),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t('warehouse.productName')}
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          error={errors.name}
          placeholder="Masalan: Guruch Premium"
          required
          containerClassName="sm:col-span-2"
        />
        <Input
          label={t('warehouse.sku')}
          value={form.sku}
          onChange={(e) => update('sku', e.target.value)}
          error={errors.sku}
          placeholder="GUR-001"
          required
        />
        <Input
          label={t('warehouse.mxik')}
          value={form.mxik}
          onChange={(e) => update('mxik', e.target.value)}
          error={errors.mxik}
          placeholder="10061000"
        />
        <Select
          label={t('warehouse.category')}
          value={form.categoryId}
          onChange={(e) => update('categoryId', e.target.value)}
          options={CATEGORY_OPTIONS}
          placeholder="Kategoriya tanlang"
          error={errors.categoryId}
          required
        />
        <Select
          label={t('warehouse.unit')}
          value={form.unit}
          onChange={(e) => update('unit', e.target.value)}
          options={UNIT_OPTIONS}
          required
        />
        <Input
          label={t('warehouse.purchasePrice')}
          type="number"
          value={form.purchasePrice}
          onChange={(e) => update('purchasePrice', e.target.value)}
          error={errors.purchasePrice}
          placeholder="18000"
          min="0"
          required
        />
        <Input
          label={t('warehouse.salePrice')}
          type="number"
          value={form.salePrice}
          onChange={(e) => update('salePrice', e.target.value)}
          error={errors.salePrice}
          placeholder="22000"
          min="0"
          required
        />
        <Input
          label={t('warehouse.minStock')}
          type="number"
          value={form.minStock}
          onChange={(e) => update('minStock', e.target.value)}
          placeholder="50"
          min="0"
        />
      </div>

      {/* Margin preview */}
      {form.purchasePrice && form.salePrice && Number(form.salePrice) > Number(form.purchasePrice) && (
        <div className="p-3 bg-success/10 border border-success/20 rounded-xl text-sm">
          <span className="text-success">
            Marja: {formatMargin(Number(form.purchasePrice), Number(form.salePrice))}
          </span>
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>
        <Button type="submit">{product ? t('common.update') : t('common.create')}</Button>
      </div>
    </form>
  );
}

function formatMargin(purchase: number, sale: number): string {
  const margin = ((sale - purchase) / purchase * 100).toFixed(1);
  const profit = (sale - purchase).toLocaleString();
  return `${profit} so'm (${margin}%)`;
}
