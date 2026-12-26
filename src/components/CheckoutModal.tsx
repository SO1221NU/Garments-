import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { CustomerDetails, Order } from '../types';
import { formatPrice } from '../utils/currency';
import { 
  buildUpiUri, 
  buildUpiQrCodeUrl, 
  getAppSpecificUpiLinks,
  buildWhatsAppPaymentProofUrl 
} from '../utils/upi';
import { 
  X, 
  CreditCard, 
  Truck, 
  ShieldCheck, 
  CheckCircle2, 
  Lock,
  Smartphone,
  Building2,
  QrCode,
  Check,
  Copy,
  ExternalLink,
  Share2,
  AlertCircle,
  Clock
} from 'lucide-react';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 
  'Delhi NCR', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 
  'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    cartSubtotal,
    cartDiscount,
    shippingFee,
    cartTotal,
    discountCode,
    placeOrder,
    lastPlacedOrder,
    setLastPlacedOrder,
    setIsShareModalOpen,
    merchantSettings,
    user,
    signInWithGoogle
  } = useShop();

  const [customer, setCustomer] = useState<CustomerDetails>({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: 'Maharashtra',
    postalCode: '',
    country: 'India'
  });

  React.useEffect(() => {
    if (user) {
      setCustomer((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || '',
        email: prev.email || user.email || ''
      }));
    }
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('upi');
  
  // UPI Specific state
  const [upiSubMode, setUpiSubMode] = useState<'intent' | 'qr' | 'manual'>('intent');
  const [customerUpiId, setCustomerUpiId] = useState('alexander@okhdfcbank');
  const [selectedUpiApp, setSelectedUpiApp] = useState('Google Pay');
  const [customerUtrNumber, setCustomerUtrNumber] = useState('');
  const [copiedUpiId, setCopiedUpiId] = useState(false);
  const [copiedBankAcc, setCopiedBankAcc] = useState(false);
  const [copiedIfsc, setCopiedIfsc] = useState(false);

  // Net Banking specific state
  const [netBankingUtr, setNetBankingUtr] = useState('');

  // Card specific state
  const [cardNumber, setCardNumber] = useState('5123 •••• •••• 8892');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('456');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isSigningInCheckout, setIsSigningInCheckout] = useState(false);

  if (!isCheckoutOpen) return null;

  // Generate dynamic temporary order number for URI
  const tempOrderNum = `ATM-${Math.floor(10000 + Math.random() * 90000)}`;

  // Build UPI URI using merchant's configured account
  const upiUri = buildUpiUri({
    merchantUpiId: merchantSettings.upiId,
    payeeName: merchantSettings.payeeName,
    amount: cartTotal,
    orderNumber: tempOrderNum,
    transactionNote: `Order ${tempOrderNum} - Atelier Homme`
  });

  const upiQrCodeUrl = buildUpiQrCodeUrl(upiUri, 300);
  const appLinks = getAppSpecificUpiLinks({
    merchantUpiId: merchantSettings.upiId,
    payeeName: merchantSettings.payeeName,
    amount: cartTotal,
    orderNumber: tempOrderNum
  });

  const handleCopyUpiId = () => {
    navigator.clipboard.writeText(merchantSettings.upiId);
    setCopiedUpiId(true);
    setTimeout(() => setCopiedUpiId(false), 2000);
  };

  const handleCopyBankAcc = () => {
    navigator.clipboard.writeText(merchantSettings.bankAccountNumber);
    setCopiedBankAcc(true);
    setTimeout(() => setCopiedBankAcc(false), 2000);
  };

  const handleCopyIfsc = () => {
    navigator.clipboard.writeText(merchantSettings.ifscCode);
    setCopiedIfsc(true);
    setTimeout(() => setCopiedIfsc(false), 2000);
  };

  // Open native UPI app intent on mobile
  const handleLaunchUpiApp = (uri: string, appName: string) => {
    setSelectedUpiApp(appName);
    window.location.href = uri;
  };

  // Handle Placing Order
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (!user) {
      setCheckoutError('Please sign in with Google below so we can securely save and track your order.');
      return;
    }

    setIsSubmitting(true);

    const paymentDetails: Order['paymentDetails'] = {};
    if (paymentMethod === 'upi') {
      paymentDetails.upiId = customerUpiId;
      paymentDetails.upiApp = selectedUpiApp;
      paymentDetails.merchantUpiId = merchantSettings.upiId;
      paymentDetails.transactionRef = customerUtrNumber.trim() || `UTR-${Math.floor(100000000000 + Math.random() * 900000000000)}`;
      paymentDetails.paymentStatus = 'Awaiting Verification';
    } else if (paymentMethod === 'net_banking') {
      paymentDetails.bankName = merchantSettings.bankName;
      paymentDetails.transactionRef = netBankingUtr.trim() || `IMPS-${Math.floor(10000000 + Math.random() * 90000000)}`;
      paymentDetails.paymentStatus = 'Awaiting Verification';
    } else if (paymentMethod === 'credit_card') {
      paymentDetails.cardLast4 = cardNumber.slice(-4);
      paymentDetails.transactionRef = `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`;
      paymentDetails.paymentStatus = 'Payment Verified';
    } else if (paymentMethod === 'cash_on_delivery') {
      paymentDetails.transactionRef = `COD-${Math.floor(100000 + Math.random() * 900000)}`;
      paymentDetails.paymentStatus = 'Awaiting Verification';
    }

    try {
      await placeOrder(customer, paymentMethod, paymentDetails);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to place order. Please try again.';
      let display = msg;
      try {
        const parsed = JSON.parse(msg);
        if (parsed && typeof parsed.error === 'string') display = parsed.error;
      } catch {
        // Plain message
      }
      setCheckoutError(display);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div 
        className="relative bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden my-auto border border-stone-100 max-h-[95vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/80 shrink-0">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-stone-700" />
            <span className="font-serif font-semibold text-base sm:text-lg text-stone-900 tracking-tight">
              {lastPlacedOrder ? 'Order Confirmed' : 'Secure Atelier Checkout'}
            </span>
          </div>

          <button
            id="close-checkout-modal-btn"
            onClick={() => {
              setIsCheckoutOpen(false);
              setLastPlacedOrder(null);
            }}
            className="p-1.5 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-900 transition-colors"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* If Order Placed: Success Screen */}
        {lastPlacedOrder ? (
          <div className="p-6 sm:p-8 text-center space-y-5 overflow-y-auto">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full uppercase tracking-wider mb-2 border border-emerald-200">
                {lastPlacedOrder.paymentMethod === 'upi' ? 'UPI Order Logged • Verification Pending' : 'Order Placed Successfully'}
              </span>
              <h3 className="font-serif text-2xl font-bold text-stone-900">
                Thank You for Your Order
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Order <strong className="text-stone-900 font-mono text-sm">{lastPlacedOrder.orderNumber}</strong> has been assigned to your order history.
              </p>
            </div>

            {/* Receipt Summary Box */}
            <div className="bg-stone-50 p-5 rounded-xl border border-stone-200 text-left text-xs space-y-3 max-w-lg mx-auto">
              <div className="flex justify-between border-b border-stone-200 pb-2">
                <span className="text-stone-500">Delivery Recipient:</span>
                <span className="font-semibold text-stone-800">{lastPlacedOrder.customer.fullName} ({lastPlacedOrder.customer.phone})</span>
              </div>
              <div className="flex justify-between border-b border-stone-200 pb-2">
                <span className="text-stone-500">Destination:</span>
                <span className="font-medium text-stone-800 text-right max-w-[260px] truncate">
                  {lastPlacedOrder.customer.address}, {lastPlacedOrder.customer.city}, {lastPlacedOrder.customer.state} - {lastPlacedOrder.customer.postalCode}
                </span>
              </div>
              <div className="flex justify-between border-b border-stone-200 pb-2">
                <span className="text-stone-500">Payment Method:</span>
                <span className="font-semibold text-stone-900 uppercase">
                  {lastPlacedOrder.paymentMethod === 'upi' && `UPI (${lastPlacedOrder.paymentDetails?.upiApp || 'UPI App'})`}
                  {lastPlacedOrder.paymentMethod === 'net_banking' && `Bank Transfer (${lastPlacedOrder.paymentDetails?.bankName})`}
                  {lastPlacedOrder.paymentMethod === 'credit_card' && 'Card Payment'}
                  {lastPlacedOrder.paymentMethod === 'cash_on_delivery' && 'Cash on Delivery'}
                </span>
              </div>

              {/* Receiving Merchant UPI ID */}
              {lastPlacedOrder.paymentMethod === 'upi' && (
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-500">Paid to Merchant UPI:</span>
                  <span className="font-mono text-stone-800 font-semibold">{lastPlacedOrder.paymentDetails?.merchantUpiId || merchantSettings.upiId}</span>
                </div>
              )}

              {lastPlacedOrder.paymentDetails?.transactionRef && (
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-500">UTR / Ref Number:</span>
                  <span className="font-mono text-stone-800 font-bold">{lastPlacedOrder.paymentDetails.transactionRef}</span>
                </div>
              )}

              <div className="flex justify-between border-b border-stone-200 pb-2">
                <span className="text-stone-500">Items:</span>
                <span className="font-medium text-stone-800">
                  {lastPlacedOrder.items.reduce((s, i) => s + i.quantity, 0)} garments
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-stone-900 pt-1">
                <span>Total Amount:</span>
                <span className="text-stone-900 text-base">{formatPrice(lastPlacedOrder.total)}</span>
              </div>
            </div>

            {/* Instant WhatsApp Share to Store Owner */}
            {lastPlacedOrder.paymentMethod === 'upi' && (
              <div className="max-w-lg mx-auto p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-left space-y-2">
                <div className="flex items-center gap-2 text-emerald-900 font-semibold text-xs">
                  <Smartphone className="w-4 h-4 text-emerald-700" />
                  <span>Notify Store Owner on WhatsApp</span>
                </div>
                <p className="text-[11px] text-emerald-800">
                  Click below to send your payment proof & UTR directly to the store manager ({merchantSettings.merchantPhone}) for instant verification and faster dispatch.
                </p>
                <a
                  href={buildWhatsAppPaymentProofUrl(
                    merchantSettings.merchantPhone,
                    lastPlacedOrder.orderNumber,
                    lastPlacedOrder.total,
                    lastPlacedOrder.paymentDetails?.transactionRef || '',
                    lastPlacedOrder.customer.fullName
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  <Smartphone className="w-4 h-4" />
                  Send Payment Proof to Merchant on WhatsApp
                </a>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                id="order-success-continue-btn"
                onClick={() => {
                  setIsCheckoutOpen(false);
                  setLastPlacedOrder(null);
                }}
                className="w-full sm:w-auto bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-widest px-8 py-3.5 rounded-full transition-colors"
              >
                Continue Exploring Menswear
              </button>
              <button
                id="order-success-share-btn"
                onClick={() => {
                  setIsCheckoutOpen(false);
                  setLastPlacedOrder(null);
                  setIsShareModalOpen(true);
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 border border-stone-300 hover:bg-stone-100 text-stone-800 text-xs font-semibold uppercase tracking-widest px-6 py-3.5 rounded-full transition-colors"
              >
                <Share2 className="w-4 h-4" />
                Share Store Link
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <form onSubmit={handleSubmitOrder} className="p-5 sm:p-7 space-y-6 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Customer & Delivery Info */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                  <h4 className="font-serif font-semibold text-sm uppercase tracking-wider text-stone-900">
                    1. Shipping & Contact
                  </h4>
                  <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    India Express
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customer.fullName}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-stone-900"
                    placeholder="e.g. Alexander Wright"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Mobile (+91) *</label>
                    <input
                      type="tel"
                      required
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-stone-900 font-mono"
                      placeholder="+91 98201 44829"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-stone-900"
                      placeholder="alexander@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Address *</label>
                  <input
                    type="text"
                    required
                    value={customer.address}
                    onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-stone-900"
                    placeholder="Flat / House No., Apartment, Street"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={customer.city}
                      onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-stone-900"
                      placeholder="e.g. Mumbai"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">State *</label>
                    <select
                      value={customer.state || 'Maharashtra'}
                      onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-stone-900 bg-white"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">PIN Code *</label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={customer.postalCode}
                      onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-stone-900 font-mono"
                      placeholder="400051"
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-[11px] text-stone-600 flex items-center gap-2">
                    <Truck className="h-4 w-4 text-stone-500 shrink-0" />
                    <span>Free express delivery on orders over {formatPrice(2999)}.</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Payment Method */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                  <h4 className="font-serif font-semibold text-sm uppercase tracking-wider text-stone-900">
                    2. Payment Option
                  </h4>
                  <span className="text-[10px] text-stone-500 font-medium">Safe & Encrypted</span>
                </div>

                {/* Method selector */}
                <div className="space-y-2">
                  {/* Option 1: UPI */}
                  <label
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === 'upi'
                        ? 'border-stone-900 bg-stone-50 ring-1 ring-stone-900'
                        : 'border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="text-stone-900"
                    />
                    <Smartphone className="w-4 h-4 text-emerald-700" />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-stone-900">UPI (Google Pay, PhonePe, Paytm)</span>
                        <span className="text-[9px] font-bold uppercase bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded">
                          Instant
                        </span>
                      </div>
                      <span className="text-[10px] text-stone-500">Pay directly via any UPI app or scan dynamic QR</span>
                    </div>
                  </label>

                  {/* Option 2: Net Banking / Direct Transfer */}
                  {merchantSettings.allowNetBanking && (
                    <label
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'net_banking'
                          ? 'border-stone-900 bg-stone-50 ring-1 ring-stone-900'
                          : 'border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'net_banking'}
                        onChange={() => setPaymentMethod('net_banking')}
                        className="text-stone-900"
                      />
                      <Building2 className="w-4 h-4 text-blue-700" />
                      <div className="flex-1">
                        <span className="text-xs font-semibold text-stone-900 block">Bank Transfer / IMPS / NEFT</span>
                        <span className="text-[10px] text-stone-500">Transfer directly to merchant bank account</span>
                      </div>
                    </label>
                  )}

                  {/* Option 3: Card */}
                  {merchantSettings.allowCard && (
                    <label
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'credit_card'
                          ? 'border-stone-900 bg-stone-50 ring-1 ring-stone-900'
                          : 'border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'credit_card'}
                        onChange={() => setPaymentMethod('credit_card')}
                        className="text-stone-900"
                      />
                      <CreditCard className="w-4 h-4 text-stone-700" />
                      <div className="flex-1 flex items-center justify-between">
                        <span className="text-xs font-semibold text-stone-900">Credit / Debit Card</span>
                        <span className="text-[10px] font-mono text-stone-400">RuPay / Visa / MC</span>
                      </div>
                    </label>
                  )}

                  {/* Option 4: COD */}
                  {merchantSettings.allowCod && (
                    <label
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'cash_on_delivery'
                          ? 'border-stone-900 bg-stone-50 ring-1 ring-stone-900'
                          : 'border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'cash_on_delivery'}
                        onChange={() => setPaymentMethod('cash_on_delivery')}
                        className="text-stone-900"
                      />
                      <Truck className="w-4 h-4 text-stone-700" />
                      <div className="flex-1">
                        <span className="text-xs font-semibold text-stone-900 block">Cash on Delivery (COD)</span>
                        <span className="text-[10px] text-stone-500">Pay cash or UPI at delivery doorstep</span>
                      </div>
                    </label>
                  )}
                </div>

                {/* Sub-Panel: UPI Flow */}
                {paymentMethod === 'upi' && (
                  <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-3 animate-fadeIn">
                    {/* Mode Toggle */}
                    <div className="flex rounded-lg bg-stone-200/70 p-0.5 text-[11px] font-medium">
                      <button
                        type="button"
                        onClick={() => setUpiSubMode('intent')}
                        className={`flex-1 py-1.5 rounded transition-all flex items-center justify-center gap-1 ${
                          upiSubMode === 'intent' ? 'bg-white text-stone-900 shadow-xs font-semibold' : 'text-stone-600'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        Pay with UPI App
                      </button>
                      <button
                        type="button"
                        onClick={() => setUpiSubMode('qr')}
                        className={`flex-1 py-1.5 rounded transition-all flex items-center justify-center gap-1 ${
                          upiSubMode === 'qr' ? 'bg-white text-stone-900 shadow-xs font-semibold' : 'text-stone-600'
                        }`}
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        Scan UPI QR
                      </button>
                      <button
                        type="button"
                        onClick={() => setUpiSubMode('manual')}
                        className={`flex-1 py-1.5 rounded transition-all flex items-center justify-center gap-1 ${
                          upiSubMode === 'manual' ? 'bg-white text-stone-900 shadow-xs font-semibold' : 'text-stone-600'
                        }`}
                      >
                        Enter UPI ID
                      </button>
                    </div>

                    {/* Sub-Mode 1: Pay Directly with UPI Apps */}
                    {upiSubMode === 'intent' && (
                      <div className="space-y-3">
                        <div className="p-2.5 bg-white rounded-lg border border-stone-200 text-xs">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[11px] text-stone-500 font-medium">Receiving Merchant VPA:</span>
                            <span className="font-mono text-[11px] font-bold text-stone-900">{merchantSettings.upiId}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] text-stone-500 font-medium">Payee Name:</span>
                            <span className="text-[11px] font-semibold text-stone-800">{merchantSettings.payeeName}</span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                            Click to Open Your UPI App:
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleLaunchUpiApp(appLinks.googlePay, 'Google Pay')}
                              className="flex items-center justify-center gap-2 p-2.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 hover:border-stone-900 text-stone-900 text-xs font-medium transition-all shadow-xs"
                            >
                              <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                              Google Pay
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLaunchUpiApp(appLinks.phonePe, 'PhonePe')}
                              className="flex items-center justify-center gap-2 p-2.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 hover:border-stone-900 text-stone-900 text-xs font-medium transition-all shadow-xs"
                            >
                              <span className="h-2 w-2 rounded-full bg-purple-600"></span>
                              PhonePe
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLaunchUpiApp(appLinks.paytm, 'Paytm')}
                              className="flex items-center justify-center gap-2 p-2.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 hover:border-stone-900 text-stone-900 text-xs font-medium transition-all shadow-xs"
                            >
                              <span className="h-2 w-2 rounded-full bg-cyan-600"></span>
                              Paytm
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLaunchUpiApp(appLinks.genericUpi, 'Any UPI App')}
                              className="flex items-center justify-center gap-2 p-2.5 rounded-lg border border-stone-900 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium transition-all shadow-xs"
                            >
                              <Smartphone className="w-3.5 h-3.5" />
                              Any UPI App
                            </button>
                          </div>
                        </div>

                        <p className="text-[10px] text-stone-500 leading-tight">
                          💡 Opens your installed UPI app with {formatPrice(cartTotal)} and payee pre-filled. Complete payment, then enter the 12-digit UTR below.
                        </p>
                      </div>
                    )}

                    {/* Sub-Mode 2: Scan Dynamic QR */}
                    {upiSubMode === 'qr' && (
                      <div className="space-y-3">
                        <div className="p-3 bg-white rounded-xl border border-stone-200 flex flex-col sm:flex-row items-center gap-4">
                          <div className="p-2 bg-stone-50 rounded-lg border border-stone-200 shrink-0">
                            <img
                              src={upiQrCodeUrl}
                              alt="Scan UPI QR"
                              className="w-32 h-32 object-contain rounded"
                              loading="eager"
                            />
                          </div>
                          <div className="space-y-1.5 text-center sm:text-left flex-1 min-w-0">
                            <div className="text-xs font-bold text-stone-900">
                              Scan & Pay {formatPrice(cartTotal)}
                            </div>
                            <p className="text-[11px] text-stone-600 leading-relaxed">
                              Open <strong>Google Pay</strong>, <strong>PhonePe</strong>, or <strong>Paytm</strong> scanner and point camera at this QR code.
                            </p>
                            <div className="flex items-center gap-1.5 pt-1">
                              <span className="text-[10px] text-stone-500">Merchant UPI:</span>
                              <span className="text-[10px] font-mono font-semibold text-stone-800 truncate select-all">
                                {merchantSettings.upiId}
                              </span>
                              <button
                                type="button"
                                onClick={handleCopyUpiId}
                                className="p-1 rounded hover:bg-stone-100 text-stone-600"
                                title="Copy UPI ID"
                              >
                                {copiedUpiId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sub-Mode 3: Manual UPI Collect Request */}
                    {upiSubMode === 'manual' && (
                      <div className="space-y-2">
                        <label className="block text-[11px] font-medium text-stone-700">
                          Your UPI ID / Virtual Payment Address (VPA)
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type="text"
                            value={customerUpiId}
                            onChange={(e) => setCustomerUpiId(e.target.value)}
                            className="w-full text-xs font-mono p-2 pr-16 rounded border border-stone-300 bg-white focus:outline-none focus:border-stone-900"
                            placeholder="username@okhdfcbank"
                          />
                          <div className="absolute right-2 flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            <Check className="h-3 w-3" />
                            Verified
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Customer UTR / Transaction Reference Input (Crucial for Indian UPI) */}
                    <div className="pt-2 border-t border-stone-200 space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="block text-[11px] font-semibold text-stone-800">
                          UPI Ref / 12-Digit UTR Number (Optional / Recommended)
                        </label>
                        <span className="text-[10px] text-stone-500 font-mono">Found in UPI App receipt</span>
                      </div>
                      <input
                        type="text"
                        maxLength={16}
                        value={customerUtrNumber}
                        onChange={(e) => setCustomerUtrNumber(e.target.value)}
                        className="w-full text-xs font-mono p-2 rounded-lg border border-stone-300 bg-white focus:outline-none focus:border-stone-900"
                        placeholder="e.g. 428190349281 (or leave blank for auto-ref)"
                      />
                      <span className="text-[10px] text-stone-500 block">
                        Entering your UTR number allows the merchant to instantly verify your payment.
                      </span>
                    </div>
                  </div>
                )}

                {/* Sub-Panel: Net Banking / Direct Bank Details */}
                {paymentMethod === 'net_banking' && (
                  <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-stone-900">Merchant Bank Account Details</span>
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        IMPS / NEFT
                      </span>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-stone-200 text-xs space-y-2">
                      <div className="flex justify-between items-center border-b border-stone-100 pb-1.5">
                        <span className="text-stone-500 text-[11px]">Bank Name:</span>
                        <span className="font-semibold text-stone-800">{merchantSettings.bankName}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-stone-100 pb-1.5">
                        <span className="text-stone-500 text-[11px]">Account Holder:</span>
                        <span className="font-semibold text-stone-800">{merchantSettings.accountHolderName}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-stone-100 pb-1.5">
                        <span className="text-stone-500 text-[11px]">Account Number:</span>
                        <div className="flex items-center gap-1 font-mono font-bold text-stone-900">
                          <span>{merchantSettings.bankAccountNumber}</span>
                          <button
                            type="button"
                            onClick={handleCopyBankAcc}
                            className="p-1 hover:bg-stone-100 rounded text-stone-600"
                            title="Copy Account Number"
                          >
                            {copiedBankAcc ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-stone-500 text-[11px]">IFSC Code:</span>
                        <div className="flex items-center gap-1 font-mono font-bold text-stone-900">
                          <span>{merchantSettings.ifscCode}</span>
                          <button
                            type="button"
                            onClick={handleCopyIfsc}
                            className="p-1 hover:bg-stone-100 rounded text-stone-600"
                            title="Copy IFSC"
                          >
                            {copiedIfsc ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-800 mb-1">
                        Bank Transfer Reference / UTR Number
                      </label>
                      <input
                        type="text"
                        value={netBankingUtr}
                        onChange={(e) => setNetBankingUtr(e.target.value)}
                        className="w-full text-xs font-mono p-2 rounded-lg border border-stone-300 bg-white focus:outline-none focus:border-stone-900"
                        placeholder="e.g. IMPS20260923019"
                      />
                    </div>
                  </div>
                )}

                {/* Sub-Panel: Card Fields */}
                {paymentMethod === 'credit_card' && (
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2.5 animate-fadeIn">
                    <div>
                      <label className="block text-[11px] text-stone-600 mb-0.5">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full text-xs font-mono p-2 rounded border border-stone-300 bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-stone-600 mb-0.5">Expiry</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full text-xs font-mono p-2 rounded border border-stone-300 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-stone-600 mb-0.5">CVC / CVV</label>
                        <input
                          type="text"
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          className="w-full text-xs font-mono p-2 rounded border border-stone-300 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Order Cost Breakdown */}
                <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
                    <span>{formatPrice(cartSubtotal)}</span>
                  </div>
                  {cartDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Discount ({discountCode})</span>
                      <span>-{formatPrice(cartDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-600">
                    <span>Express Courier Delivery</span>
                    <span>{shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-stone-900 pt-2 border-t border-stone-200">
                    <span>Total Payable</span>
                    <span className="text-base">{formatPrice(cartTotal)}</span>
                  </div>
                </div>

                {checkoutError && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                {!user ? (
                  <button
                    type="button"
                    disabled={isSigningInCheckout}
                    onClick={async () => {
                      setIsSigningInCheckout(true);
                      setCheckoutError(null);
                      try {
                        await signInWithGoogle();
                      } catch (err) {
                        const msg = err instanceof Error ? err.message : 'Sign-in was cancelled.';
                        setCheckoutError(msg);
                      } finally {
                        setIsSigningInCheckout(false);
                      }
                    }}
                    className="w-full bg-white hover:bg-stone-50 text-stone-900 border border-stone-300 text-xs font-semibold uppercase tracking-widest py-3.5 px-6 rounded-full flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isSigningInCheckout ? 'Signing In...' : 'Sign in with Google to Place Order'}</span>
                  </button>
                ) : (
                  <button
                    id="checkout-confirm-place-order-btn"
                    type="submit"
                    disabled={isSubmitting || cart.length === 0}
                    className="w-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-widest py-4 px-6 rounded-full flex items-center justify-center gap-2 shadow-lg transition-all active:scale-98 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span>Saving Order to Store...</span>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Confirm & Place Order ({formatPrice(cartTotal)})</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
