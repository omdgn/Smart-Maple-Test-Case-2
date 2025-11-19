import toast from 'react-hot-toast';

/**
 * Toast notification utility
 * Centralized toast configuration and helpers
 */

// Custom toast styles
const toastOptions = {
  success: {
    duration: 3000,
    style: {
      background: '#10b981',
      color: '#fff',
      fontWeight: '500',
    },
    iconTheme: {
      primary: '#fff',
      secondary: '#10b981',
    },
  },
  error: {
    duration: 4000,
    style: {
      background: '#ef4444',
      color: '#fff',
      fontWeight: '500',
    },
    iconTheme: {
      primary: '#fff',
      secondary: '#ef4444',
    },
  },
  loading: {
    style: {
      background: '#3b82f6',
      color: '#fff',
      fontWeight: '500',
    },
  },
} as const;

/**
 * Show success toast
 */
export const showSuccess = (message: string) => {
  toast.success(message, toastOptions.success);
};

/**
 * Show error toast
 */
export const showError = (message: string) => {
  toast.error(message, toastOptions.error);
};

/**
 * Show loading toast (returns ID for dismissal)
 */
export const showLoading = (message: string) => {
  return toast.loading(message, toastOptions.loading);
};

/**
 * Dismiss specific toast by ID
 */
export const dismissToast = (toastId: string) => {
  toast.dismiss(toastId);
};

/**
 * Dismiss all toasts
 */
export const dismissAll = () => {
  toast.dismiss();
};

/**
 * Custom toast with promise (auto success/error)
 */
export const showPromise = <T,>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string;
    error: string;
  }
) => {
  return toast.promise(promise, messages, {
    loading: toastOptions.loading,
    success: toastOptions.success,
    error: toastOptions.error,
  });
};

// Export toast instance for direct usage
export { toast };
