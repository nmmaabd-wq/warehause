import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Filter, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Badge } from '@shared/components/ui/Badge';
import { Table, TableColumn } from '@shared/components/ui/Table';
import { Modal } from '@shared/components/ui/Modal';
import { Pagination } from '@shared/components/ui/Pagination';
import { ProductForm } from '@features/warehouse/ProductForm';
import type { Product, PaginationMeta } from '@shared/types';
import { formatCurrency, formatNumber } from '@shared/utils/format';

// Mock data
const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: 'Guruch Premium', sku: 'GUR-001', mxik: '10061000', categoryId: '1', unit: 'kg', purchasePrice: 18000, salePrice: 22000, minStock: 50, currentStock: 120, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '2', name: "Yog' \"Kumush\"", sku: 'YOG-001', mxik: '15171200', categoryId: '2', unit: 'dona', purchasePrice: 25000, salePrice: 28000, minStock: 30, currentStock: 15, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '3', name: 'Un 1-sort', sku: 'UN-001', mxik: '11010000', categoryId: '1', unit: 'kg', purchasePrice: 9000, salePrice: 11000, minStock: 100, currentStock: 0, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '4', name: 'Shakar', sku: 'SHA-001', mxik: '17011490', categoryId: '1', unit: 'kg', purchasePrice: 11000, salePrice: 14000, minStock: 80, currentStock: 250, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '5', name: 'Makaron', sku: 'MAK-001', mxik: '19021900', categoryId: '3', unit: 'dona', purchasePrice: 7000, salePrice: 9000, minStock: 60, currentStock: 40, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
  { id: '6', name: 'Tuz', sku: 'TUZ-001', mxik: '25010000', categoryId: '1', unit: 'kg', purchasePrice: 2000, salePrice: 3000, minStock: 50, currentStock: 8, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-03-20' },
];

const getStockStatus = (product: Product) => {
  if (product.currentStock === 0) return { label: "Tugagan", variant: 'danger' as const };
  if (product.currentStock <= product.minStock) return { label: "Kam qoldiq", variant: 'warning' as const };
  return { label: "Normal", variant: 'success' as const };
};

export function ProductsPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [loading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()),
  );

  const paginated = filtered.slice((page - 1) * 10, page * 10);
  const meta: PaginationMeta = {
    page,
    limit: 10,
    total: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / 10)),
  };

  const columns: TableColumn<Product>[] = [
    {
      key: '__num',
      title: '#',
      width: '44px',
      render: (_, __, index) => (
        <span className="text-xs theme-text-muted">{(page - 1) * 10 + index + 1}</span>
      ),
    },
    {
      key: 'name',
      title: t('warehouse.productName'),
      render: (_, row) => (
        <div>
          <p className="font-medium theme-text text-sm">{row.name}</p>
          <p className="text-xs theme-text-muted font-mono">{row.sku}</p>
        </div>
      ),
    },
    {
      key: 'mxik',
      title: 'MXIK',
      className: 'hidden sm:table-cell',
      render: (_, row) => row.mxik
        ? <span className="font-mono text-xs theme-text-muted">{row.mxik}</span>
        : <span className="text-xs theme-text-muted">—</span>,
    },
    {
      key: 'currentStock',
      title: t('warehouse.currentStock'),
      render: (_, row) => (
        <div>
          <span className={row.currentStock <= row.minStock ? 'text-warning font-semibold' : 'theme-text'}>
            {formatNumber(row.currentStock)}
          </span>
          <span className="theme-text-muted text-xs ml-1">{row.unit}</span>
        </div>
      ),
    },
    {
      key: 'minStock',
      title: 'Min. qoldiq',
      render: (_, row) => (
        <span className="theme-text-muted text-sm">{formatNumber(row.minStock)} {row.unit}</span>
      ),
    },
    {
      key: 'purchasePrice',
      title: t('warehouse.purchasePrice'),
      render: (_, row) => <span className="theme-text-secondary">{formatCurrency(row.purchasePrice)}</span>,
    },
    {
      key: 'salePrice',
      title: t('warehouse.salePrice'),
      render: (_, row) => <span className="theme-text font-medium">{formatCurrency(row.salePrice)}</span>,
    },
    {
      key: 'status',
      title: t('common.status'),
      render: (_, row) => {
        const st = getStockStatus(row);
        return (
          <span className={clsx(
            'text-sm font-medium',
            st.variant === 'success' ? 'text-success' :
            st.variant === 'danger' ? 'text-danger' : 'text-warning',
          )}>{st.label}</span>
        );
      },
    },
    {
      key: 'actions',
      title: '',
      width: '100px',
      align: 'right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); setEditingProduct(row); setIsModalOpen(true); }}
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

  const totalStock = filtered.reduce((s, p) => s + p.currentStock, 0);
  const totalPurchaseValue = filtered.reduce((s, p) => s + p.currentStock * p.purchasePrice, 0);
  const totalSaleValue = filtered.reduce((s, p) => s + p.currentStock * p.salePrice, 0);

  const summaryRow = {
    __num: '',
    name: <span className="text-xs font-bold theme-text-muted uppercase tracking-wider">Jami: {filtered.length} ta mahsulot</span>,
    mxik: '',
    currentStock: <span className="font-bold theme-text">{formatNumber(totalStock)}</span>,
    minStock: '',
    purchasePrice: <span className="font-bold theme-text-secondary">{formatCurrency(totalPurchaseValue)}</span>,
    salePrice: <span className="font-bold theme-text">{formatCurrency(totalSaleValue)}</span>,
    status: '',
    actions: '',
  };

  const handleSave = (data: Partial<Product>) => {
    if (editingProduct) {
      setProducts(prev =>
        prev.map(p => p.id === editingProduct.id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p),
      );
      toast.success('Mahsulot yangilandi');
    } else {
      const newProduct: Product = {
        id: String(Date.now()),
        currentStock: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data,
      } as Product;
      setProducts(prev => [...prev, newProduct]);
      toast.success("Mahsulot qo'shildi");
    }
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleDelete = () => {
    setProducts(prev => prev.filter(p => p.id !== deletingId));
    toast.success("Mahsulot o'chirildi");
    setDeletingId(null);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold theme-text">{t('warehouse.products')}</h1>
          <p className="text-sm theme-text-muted mt-0.5">{filtered.length} ta mahsulot</p>
        </div>
        <Button
          leftIcon={<Plus size={16} />}
          onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
        >
          {t('warehouse.addProduct')}
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder={t('common.search') + '...'}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search size={15} />}
          containerClassName="flex-1 max-w-sm"
        />
        <Button variant="outline" leftIcon={<Filter size={15} />} size="md">
          {t('common.filter')}
        </Button>
        {/* Low stock badge */}
        <div className="flex items-center">
          <Badge variant="warning" dot>
            {products.filter((p) => p.currentStock <= p.minStock).length} ta kam qoldiq
          </Badge>
        </div>
      </div>

      {/* Table */}
      <div className="theme-bg-card border border-[var(--border)] rounded-2xl overflow-hidden">
        <Table
          columns={columns}
          data={paginated}
          loading={loading}
          rowKey="id"
          summaryRow={summaryRow}
          summaryRowTitles={{ name: `Jami: ${filtered.length} ta mahsulot` }}
        />
        <Pagination meta={meta} onPageChange={setPage} />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingProduct(null); }}
        title={editingProduct ? t('warehouse.editProduct') : t('warehouse.addProduct')}
        size="lg"
      >
        <ProductForm
          product={editingProduct}
          onSave={handleSave}
          onCancel={() => { setIsModalOpen(false); setEditingProduct(null); }}
        />
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Mahsulotni o'chirish"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeletingId(null)}>{t('common.cancel')}</Button>
            <Button variant="danger" onClick={handleDelete}>{t('common.delete')}</Button>
          </>
        }
      >
        <p className="theme-text-secondary text-sm">
          Bu mahsulotni o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.
        </p>
      </Modal>
    </div>
  );
}
