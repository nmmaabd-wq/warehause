import { format, parseISO, isValid } from 'date-fns';

export function formatCurrency(
  amount: number,
  currency = "so'm",
  locale = 'uz-UZ',
): string {
  try {
    const formatted = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
    return `${formatted} ${currency}`;
  } catch {
    return `${amount.toLocaleString()} ${currency}`;
  }
}

export function formatNumber(value: number, locale = 'uz-UZ'): string {
  try {
    return new Intl.NumberFormat(locale).format(value);
  } catch {
    return value.toLocaleString();
  }
}

export function formatDate(dateString: string, dateFormat = 'dd.MM.yyyy'): string {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return dateString;
    return format(date, dateFormat);
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string): string {
  return formatDate(dateString, 'dd.MM.yyyy HH:mm');
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function truncate(str: string, maxLength = 30): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '...';
}
