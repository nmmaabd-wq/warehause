import { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

type BadgeVariant = 'default' | 'success' | 'danger' | 'warning' | 'info' | 'purple';
type BadgeSize = 'sm' | 'md';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-white/10 text-gray-300',
  success: 'bg-success/15 text-emerald-400',
  danger: 'bg-danger/15 text-red-400',
  warning: 'bg-warning/15 text-amber-400',
  info: 'bg-brand-500/15 text-blue-400',
  purple: 'bg-purple-500/15 text-purple-400',
};

const dotVariantClasses: Record<BadgeVariant, string> = {
  default: 'bg-gray-400',
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning',
  info: 'bg-brand-500',
  purple: 'bg-purple-500',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-xs px-2 py-0.5 rounded-md',
  md: 'text-sm px-2.5 py-1 rounded-lg',
};

export function Badge({
  variant = 'default',
  size = 'sm',
  dot = false,
  children,
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 font-medium',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={clsx('w-1.5 h-1.5 rounded-full shrink-0', dotVariantClasses[variant])}
        />
      )}
      {children}
    </span>
  );
}
