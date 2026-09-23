/**
 * Utility functions for Indian UPI (Unified Payments Interface) deep-links, 
 * QR code generation, and payment intent routing.
 */

export interface UpiPaymentIntentParams {
  merchantUpiId: string;
  payeeName: string;
  amount: number;
  orderNumber: string;
  transactionNote?: string;
}

/**
 * Standard NPCI UPI URI format compliant with all Indian banking apps
 * Spec: upi://pay?pa={VPA}&pn={PayeeName}&am={Amount}&cu=INR&tn={TransactionNote}
 */
export function buildUpiUri({
  merchantUpiId,
  payeeName,
  amount,
  orderNumber,
  transactionNote
}: UpiPaymentIntentParams): string {
  const cleanUpi = merchantUpiId.trim();
  const cleanName = payeeName.trim() || 'Atelier Homme Menswear';
  const cleanNote = transactionNote || `Payment for Order ${orderNumber}`;
  const formattedAmount = Math.round(amount).toString();

  const params = new URLSearchParams({
    pa: cleanUpi,
    pn: cleanName,
    am: formattedAmount,
    cu: 'INR',
    tn: cleanNote,
    tr: orderNumber
  });

  return `upi://pay?${params.toString()}`;
}

/**
 * Dynamic QR Code generator pointing to the UPI payment URI
 */
export function buildUpiQrCodeUrl(upiUri: string, size = 280): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=10&data=${encodeURIComponent(
    upiUri
  )}`;
}

/**
 * App-specific deep links with intent schemes for popular Indian UPI apps
 */
export function getAppSpecificUpiLinks(params: UpiPaymentIntentParams) {
  const standardUri = buildUpiUri(params);
  const encodedQuery = standardUri.replace('upi://pay?', '');

  return {
    genericUpi: standardUri,
    googlePay: `tez://upi/pay?${encodedQuery}`,
    phonePe: `phonepe://pay?${encodedQuery}`,
    paytm: `paytmmp://pay?${encodedQuery}`,
    bhim: `bhim://pay?${encodedQuery}`,
    cred: `cred://upi/pay?${encodedQuery}`
  };
}

/**
 * Generate a WhatsApp confirmation link that customer can click to send payment proof/UTR directly to merchant
 */
export function buildWhatsAppPaymentProofUrl(
  merchantPhone: string,
  orderNumber: string,
  amount: number,
  utrNumber: string,
  customerName: string
): string {
  const cleanPhone = merchantPhone.replace(/[^0-9]/g, '');
  const text = 
`Hello Atelier Homme, 
I have completed payment for Order *#${orderNumber}*.

*Payment Details:*
• Amount: ₹${amount.toLocaleString('en-IN')}
• Customer: ${customerName}
• UPI UTR / Transaction Ref: ${utrNumber || 'Attached in screenshot'}
• Status: Paid via UPI

Please verify and confirm my order!`;

  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`;
}
