export type Currency = 'INR' | 'USD' | 'AED' | 'GBP';

export interface CurrencyInfo {
  code: Currency;
  symbol: string;
  name: string;
  rate: number;
}

export const CURRENCY_RATES: Record<Currency, number> = {
  INR: 1,
  USD: 0.012,
  AED: 0.044,
  GBP: 0.0095,
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: '₹',
  USD: '$',
  AED: 'د.إ',
  GBP: '£',
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  INR: 'Indian Rupee',
  USD: 'US Dollar',
  AED: 'UAE Dirham',
  GBP: 'British Pound',
};

export const COUNTRY_CURRENCY_MAP: Record<string, Currency> = {
  IN: 'INR',
  US: 'USD',
  AE: 'AED',
  GB: 'GBP',
  UK: 'GBP',
};

export function convertPrice(priceInr: number, targetCurrency: Currency): number {
  const rate = CURRENCY_RATES[targetCurrency];
  const converted = priceInr * rate;

  if (targetCurrency === 'INR') {
    return Math.round(converted);
  }

  if (targetCurrency === 'USD' || targetCurrency === 'GBP') {
    return Math.ceil(converted / 5) * 5;
  }

  if (targetCurrency === 'AED') {
    return Math.ceil(converted / 5) * 5;
  }

  return Math.round(converted);
}

export function formatPrice(amount: number, currency: Currency): string {
  const symbol = CURRENCY_SYMBOLS[currency];

  if (currency === 'INR') {
    return `${symbol}${amount.toLocaleString('en-IN')}`;
  }

  if (currency === 'AED') {
    return `${symbol} ${amount.toLocaleString('en-US')}`;
  }

  return `${symbol}${amount.toLocaleString('en-US')}`;
}

export function detectCurrencyFromCountry(countryCode: string): Currency {
  return COUNTRY_CURRENCY_MAP[countryCode.toUpperCase()] || 'INR';
}

export async function detectUserCurrency(): Promise<Currency> {
  try {
    const response = await fetch('https://ipapi.co/json/');
    const data = await response.json();
    return detectCurrencyFromCountry(data.country_code);
  } catch {
    const browserLang = navigator.language;
    if (browserLang.includes('en-US')) return 'USD';
    if (browserLang.includes('en-GB')) return 'GBP';
    if (browserLang.includes('ar-AE')) return 'AED';
    return 'INR';
  }
}

export function getCurrencyInfo(currency: Currency): CurrencyInfo {
  return {
    code: currency,
    symbol: CURRENCY_SYMBOLS[currency],
    name: CURRENCY_NAMES[currency],
    rate: CURRENCY_RATES[currency],
  };
}
