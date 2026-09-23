import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { MerchantPaymentSettings } from '../types';
import { formatPrice } from '../utils/currency';
import { buildUpiUri, buildUpiQrCodeUrl } from '../utils/upi';
import { 
  Building2, 
  Smartphone, 
  Check, 
  Copy, 
  QrCode, 
  ShieldCheck, 
  Save, 
  RotateCcw, 
  ExternalLink,
  MessageCircle,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AdminPaymentSettings: React.FC = () => {
  const { 
    merchantSettings, 
    updateMerchantSettings, 
    orders, 
    verifyOrderPayment 
  } = useShop();

  const [formState, setFormState] = useState<MerchantPaymentSettings>({
    ...merchantSettings
  });

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [testAmount, setTestAmount] = useState(3499);

  // Generate test UPI link for owner to preview
  const testUpiUri = buildUpiUri({
    merchantUpiId: formState.upiId,
    payeeName: formState.payeeName,
    amount: testAmount,
    orderNumber: 'TEST-PREVIEW',
    transactionNote: 'Test Payment Preview'
  });

  const testQrCodeUrl = buildUpiQrCodeUrl(testUpiUri, 260);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMerchantSettings(formState);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(formState.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // Filter UPI & Bank Transfer Orders
  const upiOrders = orders.filter(
    (o) => o.paymentMethod === 'upi' || o.paymentMethod === 'net_banking'
  );

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* Top Banner Guide */}
      <div className="bg-gradient-to-r from-neutral-900 to-stone-800 text-white p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
              <Building2 className="w-4 h-4" />
            </span>
            <h3 className="font-serif font-bold text-base tracking-wide">
              Payout & Receiving Account Feed
            </h3>
          </div>
          <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
            Feed your UPI ID (VPA) and bank account details below. When customers pay using Google Pay, PhonePe, Paytm, or Net Banking, payments route directly to your account.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            UPI Direct Receiving Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Account Details Form */}
        <form onSubmit={handleSave} className="lg:col-span-7 bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
            <h4 className="font-serif font-bold text-sm text-neutral-900 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-neutral-700" />
              <span>Receiving UPI & Banking Credentials</span>
            </h4>
            {saveSuccess && (
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md flex items-center gap-1 animate-fadeIn">
                <Check className="w-3.5 h-3.5" />
                Saved to Storefront!
              </span>
            )}
          </div>

          {/* UPI ID (VPA) */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="font-semibold text-neutral-900 block">
                Your Merchant UPI ID / VPA *
              </label>
              <span className="text-[10px] text-neutral-500 font-mono">e.g. mobile@okaxis, id@upi</span>
            </div>
            <input
              type="text"
              required
              value={formState.upiId}
              onChange={(e) => setFormState({ ...formState, upiId: e.target.value })}
              placeholder="e.g. 8396000289-2@axl"
              className="w-full text-xs font-mono p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900 font-medium"
            />
            <p className="text-[10px] text-neutral-500">
              Payments made by customers via Google Pay, PhonePe, Paytm, or BHIM will deposit to this UPI address.
            </p>
          </div>

          {/* Payee / Business Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-neutral-900 block">
                Payee / Store Display Name *
              </label>
              <input
                type="text"
                required
                value={formState.payeeName}
                onChange={(e) => setFormState({ ...formState, payeeName: e.target.value })}
                placeholder="e.g. Atelier Homme Menswear"
                className="w-full text-xs p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
              />
              <p className="text-[10px] text-neutral-500">
                Shown to buyers when confirming payment in their UPI app.
              </p>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-neutral-900 block">
                Merchant WhatsApp / Mobile (+91) *
              </label>
              <input
                type="text"
                required
                value={formState.merchantPhone}
                onChange={(e) => setFormState({ ...formState, merchantPhone: e.target.value })}
                placeholder="+91 8396000289"
                className="w-full text-xs font-mono p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
              />
              <p className="text-[10px] text-neutral-500">
                Buyers can click a 1-tap WhatsApp button to send you payment receipts.
              </p>
            </div>
          </div>

          {/* Bank Account Section for Net Banking / IMPS */}
          <div className="pt-2 border-t border-neutral-100 space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-neutral-600" />
              <span className="font-semibold text-neutral-900 text-xs uppercase tracking-wider">
                Direct Bank Account Details (for Net Banking & IMPS/NEFT)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-medium text-neutral-700 block">Bank Name *</label>
                <input
                  type="text"
                  required
                  value={formState.bankName}
                  onChange={(e) => setFormState({ ...formState, bankName: e.target.value })}
                  placeholder="e.g. HDFC Bank / State Bank of India"
                  className="w-full text-xs p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-neutral-700 block">Account Holder Full Name *</label>
                <input
                  type="text"
                  required
                  value={formState.accountHolderName}
                  onChange={(e) => setFormState({ ...formState, accountHolderName: e.target.value })}
                  placeholder="e.g. Atelier Homme Retail Pvt Ltd"
                  className="w-full text-xs p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-medium text-neutral-700 block">Account Number *</label>
                <input
                  type="text"
                  required
                  value={formState.bankAccountNumber}
                  onChange={(e) => setFormState({ ...formState, bankAccountNumber: e.target.value })}
                  placeholder="50200084920193"
                  className="w-full text-xs font-mono p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-neutral-700 block">IFSC Code *</label>
                <input
                  type="text"
                  required
                  value={formState.ifscCode}
                  onChange={(e) => setFormState({ ...formState, ifscCode: e.target.value.toUpperCase() })}
                  placeholder="HDFC0000123"
                  className="w-full text-xs font-mono p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900 uppercase font-bold"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-medium text-neutral-700 block">Bank Branch / Location</label>
              <input
                type="text"
                value={formState.branchName || ''}
                onChange={(e) => setFormState({ ...formState, branchName: e.target.value })}
                placeholder="e.g. Bandra West, Mumbai"
                className="w-full text-xs p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          {/* Payment Method Activation Toggles */}
          <div className="pt-2 border-t border-neutral-100 space-y-3">
            <span className="font-semibold text-neutral-900 text-xs uppercase tracking-wider block">
              Active Storefront Payment Methods
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <label className="flex items-center gap-2 p-2.5 bg-neutral-50 rounded-lg border border-neutral-200 cursor-pointer hover:bg-neutral-100">
                <input
                  type="checkbox"
                  checked={formState.allowNetBanking}
                  onChange={(e) => setFormState({ ...formState, allowNetBanking: e.target.checked })}
                  className="rounded text-neutral-900"
                />
                <span className="font-medium text-neutral-800 text-[11px]">Net Banking</span>
              </label>

              <label className="flex items-center gap-2 p-2.5 bg-neutral-50 rounded-lg border border-neutral-200 cursor-pointer hover:bg-neutral-100">
                <input
                  type="checkbox"
                  checked={formState.allowCod}
                  onChange={(e) => setFormState({ ...formState, allowCod: e.target.checked })}
                  className="rounded text-neutral-900"
                />
                <span className="font-medium text-neutral-800 text-[11px]">Cash on Delivery</span>
              </label>

              <label className="flex items-center gap-2 p-2.5 bg-neutral-50 rounded-lg border border-neutral-200 cursor-pointer hover:bg-neutral-100">
                <input
                  type="checkbox"
                  checked={formState.allowCard}
                  onChange={(e) => setFormState({ ...formState, allowCard: e.target.checked })}
                  className="rounded text-neutral-900"
                />
                <span className="font-medium text-neutral-800 text-[11px]">Credit/Debit Cards</span>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-neutral-200 flex items-center justify-end gap-3">
            <button
              type="submit"
              className="bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs px-6 py-3 rounded-xl shadow flex items-center gap-2 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Receiving Account Details</span>
            </button>
          </div>
        </form>

        {/* Right Column: Live Customer Preview & Simulator */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live QR Preview Box */}
          <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <span className="font-serif font-bold text-sm text-neutral-900 flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-neutral-700" />
                <span>Live Customer UPI QR Preview</span>
              </span>
              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                Dynamic NPCI
              </span>
            </div>

            <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 flex flex-col items-center text-center space-y-3">
              <div className="p-2 bg-white rounded-xl shadow-xs border border-neutral-200">
                <img
                  src={testQrCodeUrl}
                  alt="Live UPI QR"
                  className="w-44 h-44 object-contain rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <p className="font-bold text-neutral-900 text-sm">
                  {formState.payeeName || 'Atelier Homme Menswear'}
                </p>
                <div className="flex items-center justify-center gap-1.5">
                  <span className="font-mono text-xs font-semibold text-neutral-700 select-all">
                    {formState.upiId}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="p-1 hover:bg-neutral-200 rounded text-neutral-600 transition-colors"
                    title="Copy UPI ID"
                  >
                    {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[11px] text-neutral-500">
                  Amount: <strong>{formatPrice(testAmount)}</strong>
                </p>
              </div>

              <div className="w-full pt-2 border-t border-neutral-200/70">
                <a
                  href={testUpiUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Test Launch UPI App
                </a>
              </div>
            </div>

            <div className="p-3 bg-neutral-50 rounded-xl text-[11px] text-neutral-600 space-y-1">
              <span className="font-semibold text-neutral-900 block">How Customer Payments Work:</span>
              <p>1. Buyer selects UPI at checkout and taps their app (Google Pay, PhonePe, Paytm) or scans the dynamic QR.</p>
              <p>2. Money is immediately sent directly from buyer's bank to your UPI ID.</p>
              <p>3. Buyer submits their 12-digit UTR/Ref number, which displays in your Orders pipeline below for 1-click verification.</p>
            </div>
          </div>
        </div>
      </div>

      {/* UPI & Bank Orders Incoming Log */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h4 className="font-serif font-bold text-sm text-neutral-900">
              UPI & Bank Transfer Payment Log ({upiOrders.length})
            </h4>
          </div>
          <span className="text-[11px] text-neutral-500">
            Real-time verification of incoming bank settlements
          </span>
        </div>

        {upiOrders.length === 0 ? (
          <div className="text-center py-8 text-neutral-400">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p>No UPI or Bank Transfer orders yet.</p>
            <p className="text-[11px]">Orders placed by customers via UPI will appear here with their 12-digit UTR.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-neutral-200 text-[11px] text-neutral-500 uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3">Order Ref</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">UTR / Ref Number</th>
                  <th className="py-2.5 px-3">Payment Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {upiOrders.map((order) => {
                  const isVerified = order.paymentDetails?.paymentStatus === 'Payment Verified';
                  return (
                    <tr key={order.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-neutral-900">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-neutral-900">{order.customer.fullName}</div>
                        <div className="text-[10px] text-neutral-500 font-mono">{order.customer.phone}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="uppercase font-semibold text-neutral-800 text-[10px]">
                          {order.paymentMethod === 'upi' ? `UPI (${order.paymentDetails?.upiApp || 'UPI'})` : 'Bank Transfer'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-neutral-900">
                        {formatPrice(order.total)}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-mono text-xs font-bold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded">
                          {order.paymentDetails?.transactionRef || 'Pending Ref'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Payment Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            <Clock className="w-3 h-3 text-amber-600" />
                            Awaiting Verification
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isVerified && (
                            <button
                              onClick={() => verifyOrderPayment(order.id, 'Payment Verified')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-md shadow-xs transition-colors"
                            >
                              Verify Received
                            </button>
                          )}
                          <a
                            href={`https://api.whatsapp.com/send?phone=${order.customer.phone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(
                              `Hello ${order.customer.fullName}, thank you for ordering from Atelier Homme (Order #${order.orderNumber}). We have received your payment reference ${order.paymentDetails?.transactionRef || ''}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 hover:bg-neutral-200 rounded text-neutral-700 transition-colors"
                            title="WhatsApp Customer"
                          >
                            <MessageCircle className="w-4 h-4 text-emerald-600" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
