import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '@shared/types';

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  const { t } = useTranslation();
  const { page, totalPages, total, limit } = meta;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  const pages: (number | '...')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-[var(--border)]">
      <p className="text-xs sm:text-sm theme-text-muted whitespace-nowrap">
        <span className="hidden sm:inline">{from}–{to} / {total} {t('common.rows')}</span>
        <span className="sm:hidden">{page}/{totalPages}</span>
      </p>
      <div className="flex items-center gap-0.5">
        <button onClick={() => onPageChange(page - 1)} disabled={page === 1}
          className="p-2 rounded-lg theme-text-muted hover:theme-text hover:theme-bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <ChevronLeft size={15} />
        </button>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`e-${i}`} className="w-7 text-center text-sm theme-text-muted hidden sm:inline">…</span>
          ) : (
            <button key={p} onClick={() => onPageChange(p as number)}
              className={clsx(
                'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                p === page ? 'bg-brand-600 text-white' : 'theme-text-muted hover:theme-text hover:theme-bg-muted',
                typeof p === 'number' && Math.abs(p - page) > 1 && p !== 1 && p !== totalPages && 'hidden sm:inline-flex items-center justify-center',
              )}>
              {p}
            </button>
          ),
        )}
        <button onClick={() => onPageChange(page + 1)} disabled={page === totalPages}
          className="p-2 rounded-lg theme-text-muted hover:theme-text hover:theme-bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
