import { ReactNode, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { X } from 'lucide-react';

type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  closeOnOverlayClick?: boolean;
}

const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl', full: 'max-w-5xl',
};

export function Modal({ isOpen, onClose, title, description, children, footer, size = 'md', closeOnOverlayClick = true }: ModalProps) {
  const handleEscape = useCallback((e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeOnOverlayClick ? onClose : undefined} />
      <div
        className={clsx(
          'relative w-full theme-bg-card rounded-2xl shadow-modal border border-[var(--border)]',
          'flex flex-col max-h-[90vh]',
          sizeClasses[size],
        )}
        role="dialog" aria-modal="true" aria-labelledby={title ? 'modal-title' : undefined}
      >
        {(title || description) && (
          <div className="flex items-start justify-between p-6 border-b border-[var(--border)] shrink-0">
            <div>
              {title && <h2 id="modal-title" className="text-lg font-semibold theme-text">{title}</h2>}
              {description && <p className="mt-1 text-sm theme-text-secondary">{description}</p>}
            </div>
            <button onClick={onClose} className="ml-4 p-1.5 rounded-lg theme-text-muted hover:theme-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-3 p-6 border-t border-[var(--border)] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
