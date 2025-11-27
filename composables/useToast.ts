type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

const TOAST_DURATION = 3000; // ms

export const useToastState = () =>
  useState<ToastItem[]>('toasts', () => []);

export const useToast = () => {
  const toasts = useToastState();

  const push = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.random();
    toasts.value.push({ id, message, type });

    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id);
    }, TOAST_DURATION);
  };

  return {
    success: (msg: string) => push(msg, 'success'),
    error: (msg: string) => push(msg, 'error'),
    warning: (msg: string) => push(msg, 'warning'),
    info: (msg: string) => push(msg, 'info')
  };
};
