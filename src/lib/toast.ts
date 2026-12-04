import toast from 'react-hot-toast';

export const notify = {
  success: (message: string) => toast.success(message),
  error: (message: string) => toast.error(message),
  info: (message: string) => toast(message, { icon: 'ℹ️' }),
  welcome: (message: string) => toast(message, { icon: '👋', duration: 4000 }),
  loading: (message: string) => toast.loading(message),
};

// Helper para cerrar loading
export const dismiss = (toastId: string) => toast.dismiss(toastId);