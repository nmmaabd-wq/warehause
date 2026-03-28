import { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
}

const paddingClasses = { none: '', sm: 'p-4', md: 'p-5', lg: 'p-6' };

export function Card({ title, subtitle, action, padding = 'md', hover = false, children, className, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        'theme-bg-card border border-[var(--border)] rounded-2xl shadow-card',
        hover && 'transition-shadow duration-200 hover:shadow-card-hover hover:border-[var(--border-hover)]',
        className,
      )}
      {...props}
    >
      {(title || action) && (
        <div className="flex items-center justify-between px-5 pt-5 pb-0">
          <div>
            {title && <h3 className="text-base font-semibold theme-text">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-sm theme-text-secondary">{subtitle}</p>}
          </div>
          {action && <div className="ml-4">{action}</div>}
        </div>
      )}
      <div className={paddingClasses[padding]}>{children}</div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: ReactNode;
  iconColor?: string;
  loading?: boolean;
}

export function StatCard({ title, value, change, changeLabel, icon, iconColor, loading }: StatCardProps) {
  const isPositive = change !== undefined && change >= 0;
  return (
    <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-5 shadow-card hover:shadow-card-hover hover:border-[var(--border-hover)] transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm theme-text-secondary font-medium truncate">{title}</p>
          {loading ? (
            <div className="mt-2 h-8 w-28 theme-bg-muted rounded-lg animate-pulse" />
          ) : (
            <p className="mt-1.5 text-2xl font-bold theme-text truncate">{value}</p>
          )}
          {change !== undefined && !loading && (
            <div className="mt-2 flex items-center gap-1.5">
              <span className={clsx('text-xs font-medium', isPositive ? 'text-success' : 'text-danger')}>
                {isPositive ? '+' : ''}{change}%
              </span>
              {changeLabel && <span className="text-xs theme-text-muted">{changeLabel}</span>}
            </div>
          )}
        </div>
        {icon && (
          <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ml-3', iconColor || 'bg-brand-600/20 text-brand-400')}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
