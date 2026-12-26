export type ProductCategory = 
  | 'Casual'
  | 'Street Style'
  | 'Smart Casual'
  | 'Office'
  | 'Travel'
  | 'Date Night'
  | 'Winter'
  | 'Summer'
  | 'Gym'
  | 'Denim'
  | 'Formal'
  | 'Everyday';

export const ALL_CATEGORIES: ProductCategory[] = [
  'Casual',
  'Street Style',
  'Smart Casual',
  'Office',
  'Travel',
  'Date Night',
  'Winter',
  'Summer',
  'Gym',
  'Denim',
  'Formal',
  'Everyday'
];

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  description: string;
  images: string[];
  sizes: string[];
  stock: number;
  rating: number;
  reviewsCount: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  material: string;
  careInstructions: string;
  fit: string;
}

export interface CartItem {
  id: string; // unique item id: productId_size
  product: Product;
  selectedSize: string;
  quantity: number;
}

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

export interface OrderPaymentDetails {
  upiId?: string;
  upiApp?: string;
  bankName?: string;
  cardLast4?: string;
  transactionRef?: string;
  merchantUpiId?: string;
  paymentStatus?: 'Awaiting Verification' | 'Payment Verified' | 'Payment Failed';
  paymentReceiptUrl?: string;
  paidAt?: string;
}

export interface MerchantPaymentSettings {
  upiId: string; // Merchant VPA e.g. "sk0872839@okhdfcbank"
  payeeName: string; // Business/Payee name displayed in UPI app
  merchantPhone: string; // WhatsApp / Phone for customer proof
  bankAccountNumber: string; // Merchant Bank Account Number
  accountHolderName: string; // Account holder full name
  bankName: string; // Bank Name (e.g. HDFC Bank, SBI, etc.)
  ifscCode: string; // IFSC Code (e.g. HDFC0000123)
  branchName?: string; // Branch name
  instructionsNote?: string; // Instructions for buyers
  customQrUrl?: string; // Optional custom QR code image
  allowCod: boolean;
  allowCard: boolean;
  allowNetBanking: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerUid?: string;
  createdAt: string;
  customer: CustomerDetails;
  items: CartItem[];
  subtotal: number;
  discount: number;
  discountCode?: string;
  shippingFee: number;
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentMethod: 'upi' | 'net_banking' | 'credit_card' | 'cash_on_delivery' | 'apple_pay';
  paymentDetails?: OrderPaymentDetails;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  role: 'customer' | 'admin';
  joinedAt: string;
}
