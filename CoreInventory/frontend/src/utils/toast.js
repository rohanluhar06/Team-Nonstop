import toast from 'react-hot-toast';

export const showToast = {
  success: (message) => toast.success(message, { duration: 3000 }),
  error: (message) => toast.error(message, { duration: 4000 }),
  loading: (message) => toast.loading(message),
  dismiss: (toastId) => toast.dismiss(toastId)
};
