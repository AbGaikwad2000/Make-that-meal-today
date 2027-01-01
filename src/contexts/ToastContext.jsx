import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timeoutRef = useRef(null);

  const dismissToast = useCallback(() => {
    setToast(null);
    timeoutRef.current = null;
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    setToast({ message, type });
    timeoutRef.current = window.setTimeout(dismissToast, 2800);
  }, [dismissToast]);

  useEffect(() => () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/25 p-4 backdrop-blur-[2px]">
          <div
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`w-full max-w-sm rounded-2xl border bg-white p-6 text-center shadow-2xl ${
              toast.type === 'error' ? 'border-rose-200' : 'border-emerald-200'
            }`}
          >
            <span className={`mx-auto flex size-14 items-center justify-center rounded-full text-2xl font-bold ${
              toast.type === 'error' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'
            }`}>
              {toast.type === 'error' ? '!' : '✓'}
            </span>
            <p className="mt-4 font-semibold text-slate-800">{toast.message}</p>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error('useToast must be used inside ToastProvider.');
  return showToast;
}
