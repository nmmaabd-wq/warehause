import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Package, X } from 'lucide-react';
import { clsx } from 'clsx';

export interface ProductOption {
  id: string;
  name: string;
  sku: string;
  mxik?: string;
  unit: string;
  purchasePrice: number;
  salePrice: number;
  currentStock: number;
}

interface ProductSearchSelectProps {
  products: ProductOption[];
  value: string;
  onChange: (product: ProductOption) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  containerClassName?: string;
}

export function ProductSearchSelect({
  products,
  value,
  onChange,
  label,
  placeholder = 'Mahsulot qidirish...',
  error,
  required,
  containerClassName,
}: ProductSearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = products.find(p => p.id === value) ?? null;

  // close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = query.trim()
    ? products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.sku.toLowerCase().includes(query.toLowerCase()) ||
        (p.mxik && p.mxik.includes(query)),
      )
    : products;

  const handleOpen = () => {
    setOpen(true);
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleSelect = (p: ProductOption) => {
    onChange(p);
    setOpen(false);
    setQuery('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange({ id: '', name: '', sku: '', unit: '', purchasePrice: 0, salePrice: 0, currentStock: 0 });
  };

  const stockColor = (p: ProductOption) =>
    p.currentStock === 0 ? 'text-danger' :
    p.currentStock <= 10 ? 'text-warning' : 'text-success';

  return (
    <div className={clsx('flex flex-col gap-1', containerClassName)}>
      {label && (
        <label className="text-xs font-medium theme-text-secondary">
          {label}{required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}

      <div ref={ref} className="relative">
        {/* Trigger */}
        <button
          type="button"
          onClick={handleOpen}
          className={clsx(
            'w-full flex items-center gap-2 h-10 px-3 rounded-xl border text-sm text-left transition-all',
            'theme-bg-input theme-text',
            error
              ? 'border-danger focus:ring-danger/20'
              : open
              ? 'border-brand-500 ring-2 ring-brand-500/20'
              : 'border-[var(--border)] hover:border-[var(--border-hover)]',
          )}
        >
          {selected ? (
            <>
              <Package size={14} className="text-brand-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="font-medium truncate block">{selected.name}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-xs theme-text-muted">{selected.sku}</span>
                {selected.mxik && (
                  <span className="text-xs bg-brand-600/10 text-brand-400 px-1.5 py-0.5 rounded font-mono">
                    {selected.mxik}
                  </span>
                )}
                <button onClick={handleClear} className="p-0.5 theme-text-muted hover:text-danger transition-colors">
                  <X size={13} />
                </button>
              </div>
            </>
          ) : (
            <>
              <Search size={14} className="theme-text-muted shrink-0" />
              <span className="theme-text-muted flex-1">{placeholder}</span>
              <ChevronDown size={14} className="theme-text-muted shrink-0" />
            </>
          )}
        </button>

        {/* Dropdown */}
        {open && (
          <div className="absolute top-full left-0 right-0 mt-1.5 z-50 theme-bg-card border border-[var(--border)] rounded-xl shadow-modal overflow-hidden">
            {/* Search input */}
            <div className="p-2 border-b border-[var(--border)]">
              <div className="flex items-center gap-2 h-9 px-3 theme-bg-muted rounded-lg">
                <Search size={13} className="theme-text-muted shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Nomi, SKU yoki MXIK bo'yicha..."
                  className="flex-1 bg-transparent text-sm theme-text placeholder-[var(--text-muted)] outline-none"
                />
                {query && (
                  <button onClick={() => setQuery('')} className="theme-text-muted hover:theme-text">
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Options */}
            <div className="max-h-56 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="text-center py-6 text-sm theme-text-muted">Mahsulot topilmadi</p>
              ) : (
                filtered.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelect(p)}
                    className={clsx(
                      'w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors hover:theme-bg-muted',
                      value === p.id && 'bg-brand-600/10',
                    )}
                  >
                    <div className="w-7 h-7 rounded-lg theme-bg-muted flex items-center justify-center shrink-0">
                      <Package size={13} className="theme-text-muted" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={clsx('text-sm font-medium theme-text', value === p.id && 'text-brand-400')}>
                          {p.name}
                        </span>
                        <span className="text-xs theme-text-muted">{p.sku}</span>
                        {p.mxik ? (
                          <span className="text-xs font-mono bg-brand-600/10 text-brand-400 px-1.5 py-0.5 rounded">
                            {p.mxik}
                          </span>
                        ) : (
                          <span className="text-xs theme-text-muted italic">MXIK yo'q</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={clsx('text-xs font-medium', stockColor(p))}>
                          {p.currentStock} {p.unit} mavjud
                        </span>
                        <span className="text-xs theme-text-muted">·</span>
                        <span className="text-xs theme-text-muted">{p.salePrice.toLocaleString()} so'm</span>
                      </div>
                    </div>
                    {value === p.id && (
                      <span className="text-brand-400 text-xs font-bold shrink-0">✓</span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-danger mt-0.5">{error}</p>}
    </div>
  );
}
