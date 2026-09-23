export const PUBLIC_APP_URL = 'https://ais-pre-smkjsf4yelxsamzxv4oe3d-279998342858.asia-southeast1.run.app';

/**
 * Returns the verified public URL that anyone can open without Google login.
 * Guarantees that internal google.com or ais-dev URLs are never shared.
 */
export function getPublicStoreUrl(): string {
  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    // If we're already running on the public pre/prod URL, use it;
    // Otherwise fallback to the verified public shared app URL
    if (origin.includes('ais-pre-') || (!origin.includes('aistudio.google.com') && !origin.includes('ais-dev-') && !origin.includes('localhost') && origin.includes('.run.app'))) {
      return origin;
    }
  }
  return PUBLIC_APP_URL;
}

/**
 * Generates a public deep-link for a specific product
 */
export function getProductShareUrl(productId: string): string {
  const baseUrl = getPublicStoreUrl();
  return `${baseUrl}/?product=${encodeURIComponent(productId)}`;
}

/**
 * Generates WhatsApp share URL with prefilled text
 */
export function getWhatsAppShareUrl(text: string, url: string): string {
  const message = `${text}\n${url}`;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
}
