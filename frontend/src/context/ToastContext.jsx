import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const ToastContext = createContext({
  showSuccess: () => {},
  showError: () => {},
  hideToast: () => {},
});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    ({ type = 'success', title, message, duration }) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setToast({
        type,
        title: title || (type === 'error' ? 'Failed to Save' : 'Saved Successfully'),
        message,
      });

      const ms = duration ?? (type === 'error' ? 5000 : 2600);
      if (ms > 0) {
        timerRef.current = setTimeout(() => {
          setToast(null);
          timerRef.current = null;
        }, ms);
      }
    },
    [],
  );

  const showSuccess = useCallback(
    (message, title = 'Saved Successfully') => {
      showToast({ type: 'success', title, message });
    },
    [showToast],
  );

  const showError = useCallback(
    (message, title = 'Action Failed') => {
      showToast({ type: 'error', title, message });
    },
    [showToast],
  );

  useEffect(() => {
    if (!toast) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') hideToast();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toast, hideToast]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const isError = toast?.type === 'error';

  return (
    <ToastContext.Provider value={{ showSuccess, showError, hideToast }}>
      {children}

      {toast && (
        <div
          role="dialog"
          aria-live="assertive"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 px-4 backdrop-blur-[2px]"
          onClick={hideToast}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-xl border border-line bg-surface p-6 text-center shadow-2xl dark:border-line-dark dark:bg-ink-surface"
          >
            <button
              type="button"
              onClick={hideToast}
              aria-label="Close notification"
              className="absolute right-3 top-3 rounded-md p-1 text-muted transition-colors hover:text-ink dark:text-muted-dark dark:hover:text-paper"
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                isError
                  ? 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                  : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
              }`}
            >
              {isError ? <AlertCircle className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
            </div>

            <h3 className="mt-3 font-display text-lg font-bold text-ink dark:text-paper">
              {toast.title}
            </h3>
            {toast.message && (
              <p className="mt-1.5 text-sm leading-relaxed text-muted dark:text-muted-dark">
                {toast.message}
              </p>
            )}

            <button
              type="button"
              onClick={hideToast}
              className={`mt-5 inline-flex min-w-[96px] items-center justify-center rounded-md px-4 py-2 text-xs font-semibold text-white transition-colors ${
                isError ? 'bg-red-600 hover:bg-red-700' : 'bg-accent hover:bg-accent-hover'
              }`}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  return useContext(ToastContext);
}
