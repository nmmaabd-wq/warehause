import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Button } from '@shared/components/ui/Button';
import { ProductSearchSelect, ProductOption } from '@shared/components/ui/ProductSearchSelect';

interface IncomeFormData {
  productId: string;
  supplierId: string;
  quantity: string;
  purchasePrice: string;
  paymentMethod: string;
  paymentStatus: string;
  expiryDate: string;
  incomeDate: string;
  notes: string;
}

interface IncomeFormProps {
  onSave: (data: IncomeFormData) => void;
  onCancel: () => void;
}

const MOCK_PRODUCTS: ProductOption[] = [
  { id: '1', name: 'Guruch Premium',    sku: 'GUR-001', mxik: '10061000', unit: 'kg',   purchasePrice: 18000, salePrice: 22000, currentStock: 120 },
  { id: '2', name: "Yog' \"Kumush\"",   sku: 'YOG-001', mxik: '15171200', unit: 'dona', purchasePrice: 25000, salePrice: 28000, currentStock: 15  },
  { id: '3', name: 'Un 1-sort',         sku: 'UN-001',  mxik: '11010000', unit: 'kg',   purchasePrice:  9000, salePrice: 11000, currentStock: 0   },
  { id: '4', name: 'Shakar',            sku: 'SHA-001', mxik: '17011490', unit: 'kg',   purchasePrice: 11000, salePrice: 14000, currentStock: 250 },
  { id: '5', name: 'Makaron',           sku: 'MAK-001', mxik: '19021900', unit: 'dona', purchasePrice:  7000, salePrice:  9000, currentStock: 40  },
  { id: '6', name: 'Tuz',               sku: 'TUZ-001', mxik: '25010000', unit: 'kg',   purchasePrice:  2000, salePrice:  3000, currentStock: 8   },
];

const SUPPLIER_OPTIONS = [
  { value: 'S1', label: "O'rta Osiyo Savdo" },
  { value: 'S2', label: "Yug' Mahsulotlari" },
  { value: 'S3', label: 'Baraka Distribyutor' },
];

const PAYMENT_METHOD_OPTIONS = [
  { value: 'cash',     label: 'Naqd' },
  { value: 'card',     label: 'Karta' },
  { value: 'transfer', label: "O'tkazma" },
  { value: 'debt',     label: 'Qarz' },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'paid',    label: "To'langan" },
  { value: 'partial', label: 'Qisman' },
  { value: 'debt',    label: "To'lanmagan" },
];

export function IncomeForm({ onSave, onCancel }: IncomeFormProps) {
  const { t } = useTranslation();
  const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(null);
  const [form, setForm] = useState<IncomeFormData>({
    productId: '',
    supplierId: '',
    quantity: '',
    purchasePrice: '',
    paymentMethod: 'cash',
    paymentStatus: 'paid',
    expiryDate: '',
    incomeDate: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<IncomeFormData>>({});

  const update = (field: keyof IncomeFormData, value: string) => {
    setForm(p => ({ ...p, [field]: value }));
    setErrors(p => ({ ...p, [field]: undefined }));
  };

  const handleProductSelect = (product: ProductOption) => {
    setSelectedProduct(product.id ? product : null);
    update('productId', product.id);
    if (product.purchasePrice) update('purchasePrice', String(product.purchasePrice));
  };

  const totalCost = Number(form.quantity) * Number(form.purchasePrice);

  const validate = () => {
    const e: Partial<IncomeFormData> = {};
    if (!form.productId) e.productId = 'Mahsulot tanlang';
    if (!form.supplierId) e.supplierId = 'Yetkazib beruvchi tanlang';
    if (!form.quantity || Number(form.quantity) <= 0) e.quantity = "To'g'ri miqdor kiriting";
    if (!form.purchasePrice || Number(form.purchasePrice) <= 0) e.purchasePrice = "To'g'ri narx kiriting";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Mahsulot qidirish */}
      <ProductSearchSelect
        products={MOCK_PRODUCTS}
        value={form.productId}
        onChange={handleProductSelect}
        label="Mahsulot"
        placeholder="Nomi, SKU yoki MXIK bo'yicha qidiring..."
        error={errors.productId}
        required
      />

      {/* Tanlangan mahsulot info */}
      {selectedProduct && (
        <div className="px-3 py-2.5 theme-bg-muted rounded-xl border border-[var(--border)] grid grid-cols-3 gap-3 text-xs">
          <div>
            <p className="theme-text-muted mb-0.5">SKU</p>
            <p className="font-mono font-medium theme-text">{selectedProduct.sku}</p>
          </div>
          <div>
            <p className="theme-text-muted mb-0.5">MXIK</p>
            <p className="font-mono font-medium text-brand-400">{selectedProduct.mxik || '—'}</p>
          </div>
          <div>
            <p className="theme-text-muted mb-0.5">Birlik</p>
            <p className="font-medium theme-text">{selectedProduct.unit}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Yetkazib beruvchi"
          value={form.supplierId}
          onChange={e => update('supplierId', e.target.value)}
          options={SUPPLIER_OPTIONS}
          placeholder="Yetkazib beruvchi tanlang"
          error={errors.supplierId}
          required
          containerClassName="sm:col-span-2"
        />
        <Input
          label="Miqdor"
          type="number"
          value={form.quantity}
          onChange={e => update('quantity', e.target.value)}
          error={errors.quantity}
          placeholder="500"
          min="0.001"
          step="0.001"
          required
        />
        <Input
          label="Sotib olish narxi (so'm)"
          type="number"
          value={form.purchasePrice}
          onChange={e => update('purchasePrice', e.target.value)}
          error={errors.purchasePrice}
          placeholder="18000"
          min="0"
          required
        />
        <Select
          label="To'lov usuli"
          value={form.paymentMethod}
          onChange={e => update('paymentMethod', e.target.value)}
          options={PAYMENT_METHOD_OPTIONS}
          required
        />
        <Select
          label="To'lov holati"
          value={form.paymentStatus}
          onChange={e => update('paymentStatus', e.target.value)}
          options={PAYMENT_STATUS_OPTIONS}
          required
        />
        <Input
          label="Kirim sanasi"
          type="date"
          value={form.incomeDate}
          onChange={e => update('incomeDate', e.target.value)}
          required
        />
        <Input
          label="Yaroqlilik muddati"
          type="date"
          value={form.expiryDate}
          onChange={e => update('expiryDate', e.target.value)}
          hint="Ixtiyoriy"
        />
      </div>

      <Input
        label="Izoh"
        value={form.notes}
        onChange={e => update('notes', e.target.value)}
        placeholder="Qo'shimcha ma'lumotlar..."
      />

      {totalCost > 0 && (
        <div className="p-4 theme-bg-muted rounded-xl border border-[var(--border)]">
          <div className="flex items-center justify-between">
            <span className="text-sm theme-text-muted">Jami tannarx:</span>
            <span className="text-lg font-bold theme-text">{totalCost.toLocaleString()} so'm</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs theme-text-muted">Partiya raqami avtomatik beriladi</span>
            <span className="text-xs text-brand-400">FIFO tartibida</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>
        <Button type="submit" leftIcon={<span>+</span>}>Kirim qo'shish</Button>
      </div>
    </form>
  );
}
