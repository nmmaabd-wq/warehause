import { clsx } from 'clsx';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
  width?: string | number;
  height?: string | number;
  lines?: number;
}

export function Skeleton({ className, variant = 'rect', width, height, lines = 1 }: SkeletonProps) {
  const baseClasses = 'bg-dark-100 animate-pulse';

  if (variant === 'circle') {
    return (
      <div
        className={clsx(baseClasses, 'rounded-full', className)}
        style={{ width, height }}
      />
    );
  }

  if (variant === 'text' && lines > 1) {
    return (
      <div className={clsx('flex flex-col gap-2', className)}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={clsx(baseClasses, 'rounded h-4')}
            style={{ width: i === lines - 1 ? '70%' : '100%' }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={clsx(
        baseClasses,
        variant === 'text' ? 'rounded h-4' : 'rounded-xl',
        className,
      )}
      style={{ width, height }}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-dark-200 border border-white/[0.08] rounded-2xl p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <Skeleton variant="text" width="40%" className="mb-3" />
          <Skeleton height={32} width="60%" />
        </div>
        <Skeleton variant="circle" width={44} height={44} />
      </div>
    </div>
  );
}
