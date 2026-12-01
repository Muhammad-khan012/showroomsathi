import * as React from 'react';
import { AlertTriangle, Bell, CheckCircle, X } from 'lucide-react';

const TOAST_LIMIT = 5;
type ToastAction = React.ReactNode;
type ToastVariant = 'default' | 'destructive' | 'success';

interface ToastItem {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  action?: ToastAction;
  duration?: number;
}

let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

type ToastState = {
  toasts: ToastItem[];
};

let state: ToastState = { toasts: [] };

const listeners = new Set<(state: ToastState) => void>();

function dispatch() {
  listeners.forEach((listener) => listener(state));
}

function toast({ title, description, variant = 'default', duration = 4000 }: ToastItem) {
  const id = genId();

  state = { toasts: [...state.toasts, { id, title, description, variant, duration }] };
  dispatch();

  const timeout = setTimeout(() => {
    dismiss(id);
  }, duration);
  toastTimeouts.set(id, timeout);

  return {
    id,
    dismiss: () => dismiss(id),
    update: (updates: Partial<ToastItem>) => {
      state = {
        toasts: state.toasts.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      };
      dispatch();
    },
  };
}

function dismiss(id: string) {
  const timeout = toastTimeouts.get(id);
  if (timeout) clearTimeout(timeout);
  toastTimeouts.delete(id);
  state = { toasts: state.toasts.filter((t) => t.id !== id) };
  dispatch();
}

function useToast() {
  const [toastState, setToastState] = React.useState<ToastState>(state);

  React.useEffect(() => {
    listeners.add(setToastState);
    return () => {
      listeners.delete(setToastState);
    };
  }, []);

  return { toast, toasts: toastState.toasts, dismiss };
}

const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {state.toasts.map((t) => {
          const icons: Record<string, React.ElementType> = {
            default: Bell,
            destructive: AlertTriangle,
            success: CheckCircle,
          };
          const Icon = icons[t.variant || 'default'];
          return (
            <div
              key={t.id}
              className="pointer-events-auto w-full max-w-xs rounded-xl border bg-white p-4 shadow-lg animate-in slide-in-from-right-4 duration-200"
            >
              <div className="flex gap-3">
                <Icon className="h-5 w-5 shrink-0" />
                <div className="flex-1">
                  {t.title && <h4 className="font-semibold text-[#0F172A]">{t.title}</h4>}
                  {t.description && <p className="text-sm text-gray-600">{t.description}</p>}
                </div>
                <button
                  onClick={() => dismiss(t.id)}
                  className="ml-2 text-gray-400 hover:text-gray-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {children}
    </>
  );
};

export { ToastProvider, useToast, toast, TOAST_LIMIT };
