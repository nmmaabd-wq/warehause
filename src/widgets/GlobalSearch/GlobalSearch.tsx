import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, X, Package, Users, Handshake, DollarSign } from 'lucide-react';
import { useUIStore } from '@shared/store/uiStore';
import { createPortal } from 'react-dom';

const QUICK_LINKS = [
  { label: 'Mahsulotlar',    path: '/warehouse/products', icon: <Package size={16} /> },
  { label: 'Xodimlar',       path: '/employees',          icon: <Users size={16} /> },
  { label: 'Kontragentlar',  path: '/counterparties',     icon: <Handshake size={16} /> },
  { label: 'Moliya',         path: '/finance/income',     icon: <DollarSign size={16} /> },
];

export function GlobalSearch() {
  const { globalSearchOpen, setGlobalSearchOpen, setGlobalSearchQuery } = useUIStore();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const close = useCallback(() => {
    setGlobalSearchOpen(false);
    setQuery('');
    setGlobalSearchQuery('');
  }, [setGlobalSearchOpen, setGlobalSearchQuery]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setGlobalSearchOpen(true); }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [setGlobalSearchOpen]);

  if (!globalSearchOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={close} />
      <div className="relative w-full max-w-xl theme-bg-card border border-[var(--border)] rounded-2xl shadow-modal overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)]">
          <Search size={18} className="theme-text-muted shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => { setQuery(e.target.value); setGlobalSearchQuery(e.target.value); }}
            onKeyDown={(e) => e.key === 'Escape' && close()}
            placeholder={t('common.search') + '...'}
            className="flex-1 bg-transparent theme-text placeholder-[var(--text-muted)] text-sm focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="theme-text-muted hover:theme-text"><X size={16} /></button>
          )}
          <kbd className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 text-xs theme-bg-muted theme-text-muted rounded border border-[var(--border)]">ESC</kbd>
        </div>
        <div className="py-2">
          {!query && (
            <>
              <p className="px-4 py-1.5 text-xs font-semibold theme-text-muted uppercase tracking-wider">Tez havolalar</p>
              {QUICK_LINKS.map((link) => (
                <button
                  key={link.path}
                  onClick={() => { navigate(link.path); close(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm theme-text-secondary hover:theme-text hover:theme-bg-muted transition-colors"
                >
                  <span className="theme-text-muted">{link.icon}</span>
                  {link.label}
                </button>
              ))}
            </>
          )}
          {query && (
            <div className="px-4 py-8 text-center theme-text-muted text-sm">
              "{query}" bo'yicha qidirish...
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
