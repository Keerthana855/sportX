export const formatCurrency = (amount, currency = 'INR', locale = 'en-IN') => {
  return new Intl.NumberFormat(locale, {
    style:    'currency',
    currency,
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatINR = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;
