export const CURRENCY_SYMBOL = '₹';
export const CURRENCY_CODE = 'INR';

/**
 * Formats an amount into standard Indian Rupee notation (₹ 1,499)
 */
export const formatPrice = (amount: number): string => {
  return `${CURRENCY_SYMBOL}${Math.round(amount).toLocaleString('en-IN')}`;
};

/**
 * Public live application URLs
 */
export const PUBLIC_APP_URL = 'https://ais-pre-smkjsf4yelxsamzxv4oe3d-279998342858.asia-southeast1.run.app';
export const DEV_APP_URL = 'https://ais-dev-smkjsf4yelxsamzxv4oe3d-279998342858.asia-southeast1.run.app';
