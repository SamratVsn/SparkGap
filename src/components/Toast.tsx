import { useEffect } from 'react';
import { Check, CircleAlert, X } from 'lucide-react';
import type { ToastMessage } from '../types';
import { cn } from '../lib/utils';

interface ToastProps {
  toast: ToastMessage;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    const timeout = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(timeout);
  }, [toast.id, onDismiss]);

  const isError = toast.tone === 'error';
  const Icon = isError ? CircleAlert : Check;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      <div
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
        className={cn(
          'toast-enter pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-lg border bg-panel/95 px-4 py-3.5 shadow-[0_18px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur',
          isError ? 'border-watch/30' : 'border-accent/30',
        )}
      >
        <span
          className={cn(
            'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
            isError ? 'bg-watch/10 text-watch' : 'bg-accent/10 text-accent',
          )}
        >
          <Icon size={13} strokeWidth={2} aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium leading-5 text-ink">{toast.title}</p>
          {toast.description ? (
            <p className="mt-0.5 text-[12px] leading-5 text-muted">{toast.description}</p>
          ) : null}
          {toast.action ? (
            <button
              type="button"
              onClick={() => {
                toast.action?.onClick();
                onDismiss();
              }}
              className="mt-1.5 text-[12px] font-medium text-accent transition-colors hover:text-[#6ee7b7]"
            >
              {toast.action.label}
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="-mr-1 mt-0.5 rounded p-1 text-muted/70 transition-colors hover:text-ink"
        >
          <X size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
