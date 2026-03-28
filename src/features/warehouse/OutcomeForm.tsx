import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Button } from '@shared/components/ui/Button';
import { ProductSearchSelect, ProductOption } from '@shared/components/ui/ProductSearchSelect';

interface OutcomeFormData {
  productId: string;
  customerId: string;
  quantity: string;
  salePrice: string;
  stockMethod: 'FIFO' | 'LIFO';
  paymentMethod: string;
  paymentStatus: string;
  outcomeDate: string;
  notes: string;
}

interface OutcomeFormProps {
  onSave: (data: OutcomeFormData) => void;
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

const CUSTOMER_OPTIONS = [
  { value: '',   label: "Noma'lum mijoz" },
  { value: 'C1', label: 'Azimov Alisher' },
  { value: 'C2', label: 'Karimova Nilufar' },
  { value: 'C3', label: 'Yusupov Jahongir' },
];

const PAYMENT_OPTIONS = [
  { value: 'cash',     label: 'Naqd' },
  { value: 'card',     label: 'Karta' },
  { value: 'transfer', label: "O'tkazma" },
  { value: 'debt',     label: 'Qarz' },
];

const STOCK_METHOD_OPTIONS = [
  { value: 'FIFO', label: 'FIFO (birinchi kirgan — birinchi chiqadi)' },
  { value: 'LIFO', label: 'LIFO (oxirgi kirgan — birinchi chiqadi)' },
];

export function OutcomeForm({ onSave, onCancel }: OutcomeFormProps) {
  const { t } = useTranslation();
  const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(null);
  const [form, setForm] = useState<OutcomeFormData>({
    productId: '',
    customerId: '',
    quantity: '',
    salePrice: '',
    stockMethod: 'FIFO',
    paymentMethod: 'cash',
    paymentStatus: 'paid',
    outcomeDate: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<OutcomeFormData>>({});

  const update = (field: keyof OutcomeFormData, value: string) => {
    setForm(p => ({ ...p, [field]: value }));
    setErrors(p => ({ ...p, [field]: undefined }));
  };

  const handleProductSelect = (product: ProductOption) => {
    setSelectedProduct(product.id ? product : null);
    update('productId', product.id);
    if (product.salePrice) update('salePrice', String(product.salePrice));
  };

  const totalRevenue = Number(form.quantity) * Number(form.salePrice);
  const purchasePrice = selectedProduct?.purchasePrice ?? 0;
  const totalCost = Number(form.quantity) * purchasePrice;
  const profit = totalRevenue - totalCost;

  const validate = () => {
    const e: Partial<OutcomeFormData> = {};
    if (!form.productId) e.productId = 'Mahsulot tanlang';
    if (!form.quantity || Number(form.quantity) <= 0) e.quantity = "To'g'ri miqdor kiriting";
    if (!form.salePrice || Number(form.salePrice) <= 0) e.salePrice = "To'g'ri narx kiriting";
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
            <p className="theme-text-muted mb-0.5">Qoldiq</p>
            <p className={`font-semibold ${selectedProduct.currentStock === 0 ? 'text-danger' : selectedProduct.currentStock <= 10 ? 'text-warning' : 'text-success'}`}>
              {selectedProduct.currentStock} {selectedProduct.unit}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Mijoz"
          value={form.customerId}
          onChange={e => update('customerId', e.target.value)}
          options={CUSTOMER_OPTIONS}
          containerClassName="sm:col-span-2"
        />
        <Input
          label="Miqdor"
          type="number"
          value={form.quantity}
          onChange={e => update('quantity', e.target.value)}
          error={errors.quantity}
          placeholder="100"
          min="0.001"
          step="0.001"
          required
        />
        <Input
          label="Sotuv narxi (so'm)"
          type="number"
          value={form.salePrice}
          onChange={e => update('salePrice', e.target.value)}
          error={errors.salePrice}
          placeholder="22000"
          min="0"
          required
        />
        <Select
          label="Inventar usuli"
          value={form.stockMethod}
          onChange={e => update('stockMethod', e.target.value as 'FIFO' | 'LIFO')}
          options={STOCK_METHOD_OPTIONS}
        />
        <Select
          label="To'lov usuli"
          value={form.paymentMethod}
          onChange={e => update('paymentMethod', e.target.value)}
          options={PAYMENT_OPTIONS}
        />
        <Input
          label="Sotuv sanasi"
          type="date"
          value={form.outcomeDate}
          onChange={e => update('outcomeDate', e.target.value)}
          required
        />
      </div>

      <Input
        label="Izoh"
        value={form.notes}
        onChange={e => update('notes', e.target.value)}
        placeholder="Qo'shimcha ma'lumot..."
      />

      {totalRevenue > 0 && (
        <div className="p-4 theme-bg-muted rounded-xl border border-[var(--border)] space-y-2">
          <div className="flex justify-between text-sm">
            <span className="theme-text-muted">Jami daromad:</span>
            <span className="text-success font-semibold">{totalRevenue.toLocaleString()} so'm</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="theme-text-muted">Jami tannarx:</span>
            <span className="theme-text-secondary">{totalCost.toLocaleString()} so'm</span>
          </div>
          <div className="flex justify-between text-sm border-t border-[var(--border)] pt-2 mt-2">
            <span className="theme-text-muted font-semibold">Foyda:</span>
            <span className={`font-bold ${profit >= 0 ? 'text-brand-400' : 'text-danger'}`}>
              {profit.toLocaleString()} so'm
              {totalRevenue > 0 && ` (${((profit / totalRevenue) * 100).toFixed(1)}%)`}
            </span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>
        <Button type="submit">Sotuvni qo'shish</Button>
      </div>
    </form>
  );
}
