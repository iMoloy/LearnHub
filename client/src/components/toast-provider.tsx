"use client";

import { createContext, useCallback, useContext, useState } from "react";

type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, tone: ToastTone = "info") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((curr) => [...curr, { id, message, tone }]);
    setTimeout(() => {
      setToasts((curr) => curr.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-4 z-[70] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const style =
            toast.tone === "success"
              ? "bg-emerald-950/95 text-emerald-100 border-emerald-700/60"
              : toast.tone === "error"
              ? "bg-rose-950/95 text-rose-100 border-rose-700/60"
              : "bg-gray-900/95 dark:bg-neutral-900/95 text-white border-gray-700 dark:border-neutral-700";

          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg text-xs font-medium backdrop-blur-sm ${style}`}
            >
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() =>
                  setToasts((curr) => curr.filter((t) => t.id !== toast.id))
                }
                aria-label="Dismiss notification"
                className="opacity-70 hover:opacity-100"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => {},
    };
  }
  return ctx;
}
