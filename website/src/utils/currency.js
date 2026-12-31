export const CURRENCY_SYMBOLS = { AFN: '؋', USD: '$', PKR: '₨', AED: 'د.إ' };

export const getCurrencySymbol = (currency = 'AFN') => {
  const code = String(currency || 'AFN').trim().toUpperCase();
  return CURRENCY_SYMBOLS[code] || code;
};

export const formatCurrency = (amount, currency = 'AFN') => {
  const num = Number(amount) || 0;
  const code = String(currency || 'AFN').trim().toUpperCase();
  const formatted = num.toLocaleString('en-US');
  if (code === 'USD') return `$${formatted}`;
  if (code === 'AFN') return `${formatted}\u00A0AFN`;
  if (code === 'PKR') return `PKR\u00A0${formatted}`;
  return `${formatted}\u00A0${getCurrencySymbol(code)}`;
};
