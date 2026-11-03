import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Info,
  X,
  HelpCircle,
} from 'lucide-react';
import { Button } from '../components/common/Button';

export type DialogVariant = 'primary' | 'danger' | 'warning' | 'info' | 'success';

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'primary' | 'danger' | 'warning';
}

interface AlertOptions {
  title?: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  confirmText?: string;
}

interface PromptOptions {
  title?: string;
  message: string;
  placeholder?: string;
  defaultValue?: string;
  confirmText?: string;
  cancelText?: string;
}

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface DialogContextType {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  alert: (options: AlertOptions | string) => Promise<void>;
  prompt: (options: PromptOptions) => Promise<string | null>;
  toast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export const DialogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Confirm State
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    options: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  // Alert State
  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    options: AlertOptions;
    resolve: () => void;
  } | null>(null);

  // Prompt State
  const [promptState, setPromptState] = useState<{
    isOpen: boolean;
    options: PromptOptions;
    inputValue: string;
    resolve: (value: string | null) => void;
  } | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // 1. Confirm dialog
  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmState({
        isOpen: true,
        options,
        resolve,
      });
    });
  }, []);

  const handleConfirmClose = (result: boolean) => {
    if (confirmState) {
      confirmState.resolve(result);
      setConfirmState(null);
    }
  };

  // 2. Alert dialog
  const showAlert = useCallback((options: AlertOptions | string): Promise<void> => {
    const opts: AlertOptions =
      typeof options === 'string'
        ? { message: options, type: 'info' }
        : options;

    return new Promise((resolve) => {
      setAlertState({
        isOpen: true,
        options: opts,
        resolve,
      });
    });
  }, []);

  const handleAlertClose = () => {
    if (alertState) {
      alertState.resolve();
      setAlertState(null);
    }
  };

  // 3. Prompt dialog
  const showPrompt = useCallback((options: PromptOptions): Promise<string | null> => {
    return new Promise((resolve) => {
      setPromptState({
        isOpen: true,
        options,
        inputValue: options.defaultValue || '',
        resolve,
      });
    });
  }, []);

  const handlePromptClose = (submit: boolean) => {
    if (promptState) {
      promptState.resolve(submit ? promptState.inputValue : null);
      setPromptState(null);
    }
  };

  // 4. Toast Notification
  const toast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <DialogContext.Provider
      value={{
        confirm,
        alert: showAlert,
        prompt: showPrompt,
        toast,
      }}
    >
      {children}

      {/* Modern Confirm Dialog Modal */}
      {confirmState &&
        createPortal(
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
              onClick={() => handleConfirmClose(false)}
            />
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <div
                className="w-full max-w-sm transform overflow-hidden rounded-3xl bg-white p-6 text-left shadow-2xl transition-all border border-slate-100"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-3.5 mb-3">
                  <div
                    className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      confirmState.options.variant === 'danger'
                        ? 'bg-rose-50 text-rose-600'
                        : confirmState.options.variant === 'warning'
                        ? 'bg-amber-50 text-amber-600'
                        : 'bg-[#435B48]/10 text-[#435B48]'
                    }`}
                  >
                    {confirmState.options.variant === 'danger' ? (
                      <AlertTriangle className="h-6 w-6" />
                    ) : confirmState.options.variant === 'warning' ? (
                      <AlertCircle className="h-6 w-6" />
                    ) : (
                      <HelpCircle className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {confirmState.options.title || 'Konfirmasi Tindakan'}
                    </h3>
                    <span className="text-xs text-slate-400">SantriQ System</span>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed mt-2 mb-6">
                  {confirmState.options.message}
                </p>

                <div className="flex items-center justify-end gap-2.5">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => handleConfirmClose(false)}
                  >
                    {confirmState.options.cancelText || 'Batal'}
                  </Button>
                  <Button
                    variant={
                      confirmState.options.variant === 'danger'
                        ? 'danger'
                        : confirmState.options.variant === 'warning'
                        ? 'secondary'
                        : 'primary'
                    }
                    size="md"
                    onClick={() => handleConfirmClose(true)}
                  >
                    {confirmState.options.confirmText || 'Ya, Lanjutkan'}
                  </Button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Modern Alert Dialog Modal */}
      {alertState &&
        createPortal(
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
              onClick={handleAlertClose}
            />
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <div
                className="w-full max-w-sm transform overflow-hidden rounded-3xl bg-white p-6 text-left shadow-2xl transition-all border border-slate-100"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-3.5 mb-3">
                  <div
                    className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      alertState.options.type === 'error'
                        ? 'bg-rose-50 text-rose-600'
                        : alertState.options.type === 'success'
                        ? 'bg-emerald-50 text-emerald-600'
                        : alertState.options.type === 'warning'
                        ? 'bg-amber-50 text-amber-600'
                        : 'bg-sky-50 text-sky-600'
                    }`}
                  >
                    {alertState.options.type === 'error' ? (
                      <AlertTriangle className="h-6 w-6" />
                    ) : alertState.options.type === 'success' ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : alertState.options.type === 'warning' ? (
                      <AlertCircle className="h-6 w-6" />
                    ) : (
                      <Info className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {alertState.options.title ||
                        (alertState.options.type === 'error'
                          ? 'Pemberitahuan'
                          : alertState.options.type === 'success'
                          ? 'Berhasil'
                          : 'Informasi')}
                    </h3>
                    <span className="text-xs text-slate-400">SantriQ System</span>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed mt-2 mb-6">
                  {alertState.options.message}
                </p>

                <div className="flex items-center justify-end">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={handleAlertClose}
                    className="w-full sm:w-auto"
                  >
                    {alertState.options.confirmText || 'Mengerti'}
                  </Button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Modern Prompt Dialog Modal */}
      {promptState &&
        createPortal(
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
              onClick={() => handlePromptClose(false)}
            />
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <div
                className="w-full max-w-sm transform overflow-hidden rounded-3xl bg-white p-6 text-left shadow-2xl transition-all border border-slate-100"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-base font-bold text-slate-900 mb-1">
                  {promptState.options.title || 'Input Diperlukan'}
                </h3>
                <p className="text-xs text-slate-500 mb-3">
                  {promptState.options.message}
                </p>

                <textarea
                  rows={3}
                  autoFocus
                  value={promptState.inputValue}
                  onChange={(e) =>
                    setPromptState((prev) =>
                      prev ? { ...prev, inputValue: e.target.value } : null
                    )
                  }
                  placeholder={promptState.options.placeholder || 'Tulis keterangan di sini...'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48] mb-5"
                />

                <div className="flex items-center justify-end gap-2.5">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => handlePromptClose(false)}
                  >
                    {promptState.options.cancelText || 'Batal'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => handlePromptClose(true)}
                  >
                    {promptState.options.confirmText || 'Kirim'}
                  </Button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Toast Notification Container (Floating) */}
      {createPortal(
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-2xl shadow-lg border backdrop-blur-md transition-all animate-in slide-in-from-bottom-3 ${
                t.type === 'success'
                  ? 'bg-emerald-800/95 text-white border-emerald-700'
                  : t.type === 'error'
                  ? 'bg-rose-800/95 text-white border-rose-700'
                  : 'bg-slate-900/95 text-white border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                {t.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
                ) : t.type === 'error' ? (
                  <AlertTriangle className="h-4 w-4 text-rose-300 shrink-0" />
                ) : (
                  <Info className="h-4 w-4 text-sky-300 shrink-0" />
                )}
                <span>{t.message}</span>
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="text-white/70 hover:text-white p-1"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>,
        document.body
      )}
    </DialogContext.Provider>
  );
};

export const useDialog = () => {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog must be used within a DialogProvider');
  }
  return context;
};

