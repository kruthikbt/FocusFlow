import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  message?: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-zinc-900/95 dark:bg-zinc-100/95 text-white dark:text-zinc-900 shadow-2xl backdrop-blur-md border border-zinc-800 dark:border-zinc-200 text-xs sm:text-sm max-w-sm">
        {toast.type === 'success' && (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
        )}
        {toast.type === 'warning' && (
          <AlertCircle className="w-4 h-4 text-amber-400 dark:text-amber-600 shrink-0" />
        )}
        {toast.type === 'info' && (
          <Info className="w-4 h-4 text-indigo-400 dark:text-indigo-600 shrink-0" />
        )}

        <div className="flex-1 min-w-0">
          <p className="font-bold leading-tight">{toast.title}</p>
          {toast.message && (
            <p className="text-[11px] text-zinc-300 dark:text-zinc-600 mt-0.5 leading-snug">
              {toast.message}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors text-zinc-400 dark:text-zinc-600 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
