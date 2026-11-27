import { useCallback, useEffect, useState, type ReactNode } from 'react';

import { ToastContext } from '../hooks/useToast';

export interface ToastProps {
  message: string;
  visible?: boolean;
  inline?: boolean;
}

export function Toast({ message, visible = true, inline = false }: ToastProps) {
  if (!visible || !message) {
    return null;
  }

  if (inline) {
    return (
      <div className="tt-toast tt-toast--inline" role="status" aria-live="polite">
        {message}
      </div>
    );
  }

  return (
    <div className="tt-toast-region" role="status" aria-live="polite">
      <div className="tt-toast">{message}</div>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string>('');
  const [visible, setVisible] = useState(false);

  const showToast = useCallback((nextMessage: string) => {
    setMessage(nextMessage);
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!visible) {
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [visible, message]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Toast message={message} visible={visible} />
    </ToastContext.Provider>
  );
}
