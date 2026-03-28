import { ReactNode } from 'react';
import { clsx } from 'clsx';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface TableColumn<T> {
  key: string;
  title: string;
  render?: (value: unknown, row: T, index: number) => ReactNode;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

interface SortState { key: string; direction: 'asc' | 'desc'; }

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  rowKey?: keyof T | ((row: T) => string);
  onRowClick?: (row: T) => void;
  sort?: SortState;
  onSort?: (key: string) => void;
  emptyText?: string;
  className?: string;
  summaryRow?: Record<string, ReactNode>;
  summaryRowTitles?: Record<string, string>;
}

function SkeletonRow({ columns }: { columns: number }) {
  return (
    <tr className="border-b border-[var(--border)]">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 theme-bg-muted rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

export function Table<T extends object>({ columns, data, loading, rowKey, onRowClick, sort, onSort, emptyText, className, summaryRow, summaryRowTitles }: TableProps<T>) {
  const { t } = useTranslation();

  const getRowKey = (row: T, index: number): string => {
    if (!rowKey) return String(index);
    if (typeof rowKey === 'function') return rowKey(row);
    return String(row[rowKey]);
  };

  const getCellValue = (row: T, key: string): unknown =>
    key.split('.').reduce((obj, k) => (obj as Record<string, unknown>)?.[k], row as unknown);

  const renderSortIcon = (key: string) => {
    if (!sort || sort.key !== key) return <ChevronsUpDown size={14} className="theme-text-muted" />;
    return sort.direction === 'asc' ? <ChevronUp size={14} className="text-brand-400" /> : <ChevronDown size={14} className="text-brand-400" />;
  };

  return (
    <div className={clsx('overflow-x-auto', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {columns.map((col) => (
              <th
                key={col.key}
                style={{ width: col.width }}
                className={clsx(
                  'px-4 py-3 text-left text-xs font-semibold theme-text-muted uppercase tracking-wider whitespace-nowrap',
                  col.align === 'center' && 'text-center',
                  col.align === 'right' && 'text-right',
                  col.sortable && onSort && 'cursor-pointer select-none hover:theme-text',
                  col.className,
                )}
                onClick={col.sortable && onSort ? () => onSort(col.key) : undefined}
              >
                <div className={clsx('flex items-center gap-1', col.align === 'center' && 'justify-center', col.align === 'right' && 'justify-end')}>
                  {col.title}
                  {col.sortable && onSort && renderSortIcon(col.key)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {summaryRow && !loading && (
            <tr className="border-b-2 border-brand-600/20 bg-brand-600/[0.06]">
              {columns.map((col) => {
                const cell = summaryRow[col.key];
                const isTextNode = typeof cell === 'string' || typeof cell === 'number';
                return (
                  <td
                    key={col.key}
                    title={summaryRowTitles?.[col.key] ?? (isTextNode ? String(cell) : undefined)}
                    className={clsx(
                      'px-4 py-2.5 text-sm font-semibold theme-text overflow-hidden',
                      col.align === 'center' && 'text-center',
                      col.align === 'right' && 'text-right',
                      col.className,
                    )}
                    style={{ maxWidth: col.width ?? '1px' }}
                  >
                    <div className="truncate min-w-0">{cell ?? ''}</div>
                  </td>
                );
              })}
            </tr>
          )}
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} columns={columns.length} />)
            : data.length === 0
            ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-12 theme-text-muted">{emptyText || t('common.noData')}</td>
              </tr>
            )
            : data.map((row, index) => (
              <tr
                key={getRowKey(row, index)}
                className={clsx(
                  'border-b border-[var(--border)] transition-colors',
                  onRowClick ? 'cursor-pointer hover:theme-bg-muted' : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.02]',
                )}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={clsx('px-4 py-3 theme-text-secondary', col.align === 'center' && 'text-center', col.align === 'right' && 'text-right', col.className)}
                  >
                    {col.render ? col.render(getCellValue(row, col.key), row, index) : String(getCellValue(row, col.key) ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
