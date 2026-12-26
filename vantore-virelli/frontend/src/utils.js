export const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number(value || 0));

export const formatDate = (value) => value ? new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value)) : '—';

export const firstError = (error) => {
  const messages = Object.values(error?.errors || {}).flat();
  return messages[0] || error?.message || 'Something went wrong. Please try again.';
};
