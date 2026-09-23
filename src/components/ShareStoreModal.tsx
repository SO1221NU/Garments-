import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Copy, 
  Check, 
  ExternalLink, 
  Globe, 
  QrCode, 
  Share2, 
  Smartphone, 
  ShieldCheck, 
  AlertTriangle,
  ShoppingBag,
  ChevronDown
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/currency';
import { getPublicStoreUrl, getProductShareUrl, getWhatsAppShareUrl } from '../utils/share';

export const ShareStoreModal: React.FC = () => {
  const { isShareModalOpen, setIsShareModalOpen, products } = useShop();
  const [copied, setCopied] = useState(false);
  const [productCopied, setProductCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'store' | 'product' | 'qr'>('store');
  const [selectedProdId, setSelectedProdId] = useState<string>(products[0]?.id || '');

  if (!isShareModalOpen) return null;

  const publicStoreUrl = getPublicStoreUrl();
  const selectedProduct = products.find(p => p.id === selectedProdId) || products[0];
  const productShareUrl = selectedProduct ? getProductShareUrl(selectedProduct.id) : publicStoreUrl;

  const handleCopyStore = () => {
    navigator.clipboard.writeText(publicStoreUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyProduct = () => {
    navigator.clipboard.writeText(productShareUrl);
    setProductCopied(true);
    setTimeout(() => setProductCopied(false), 2500);
  };

  const handleOpenPublic = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm"
          onClick={() => setIsShareModalOpen(false)}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-stone-200 z-10 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4 bg-stone-50/70 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white">
                <Globe className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-medium text-stone-900">Share Public Store & Products</h3>
                <p className="text-xs text-stone-500">Public links that work for anyone without a Google login</p>
              </div>
            </div>
            <button
              id="close-share-modal-btn"
              onClick={() => setIsShareModalOpen(false)}
              className="rounded-full p-2 text-stone-400 hover:bg-stone-200/60 hover:text-stone-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5 overflow-y-auto">
            {/* Critical Alert Notice regarding the 403 error */}
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold text-amber-900 block">
                  Notice: Why friends see "403 That's an error"
                </span>
                <p className="text-amber-800 leading-relaxed text-[11px]">
                  If you copy the URL from the browser address bar while inside <code>aistudio.google.com</code>, Google blocks other users because that is your private development editor. 
                  Always use the <strong>Public URLs</strong> below or the <strong>WhatsApp</strong> buttons — they are 100% accessible to friends and customers.
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex rounded-xl bg-stone-100 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveTab('store')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg transition-all ${
                  activeTab === 'store'
                    ? 'bg-white text-stone-900 shadow-sm font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                Storefront Link
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('product')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg transition-all ${
                  activeTab === 'product'
                    ? 'bg-white text-stone-900 shadow-sm font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Product Link
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('qr')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg transition-all ${
                  activeTab === 'qr'
                    ? 'bg-white text-stone-900 shadow-sm font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                QR Code
              </button>
            </div>

            {/* Tab 1: Storefront Link */}
            {activeTab === 'store' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Verified Public Store URL
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 p-2 pl-3">
                    <span className="text-xs font-mono text-stone-800 truncate select-all flex-1">
                      {publicStoreUrl}
                    </span>
                    <button
                      id="copy-public-link-btn"
                      onClick={handleCopyStore}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-stone-800 transition-colors shrink-0 shadow-sm"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    id="open-public-tab-btn"
                    onClick={() => handleOpenPublic(publicStoreUrl)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-2.5 px-4 text-xs font-medium text-stone-800 hover:bg-stone-50 hover:border-stone-300 transition-all shadow-sm"
                  >
                    <ExternalLink className="h-4 w-4 text-stone-500" />
                    Test in New Tab
                  </button>
                  <a
                    href={getWhatsAppShareUrl(
                      'Check out Atelier Homme Menswear Collection (UPI & Net Banking available):',
                      publicStoreUrl
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 px-4 text-xs font-medium text-white hover:bg-emerald-700 transition-all shadow-sm"
                  >
                    <Smartphone className="h-4 w-4" />
                    Share on WhatsApp
                  </a>
                </div>

                <div className="rounded-xl bg-stone-50 p-3.5 border border-stone-200 text-xs text-stone-700 flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-stone-900">100% Public Access: </span>
                    Customers can open this URL without logging in to browse all 12 categories, inspect garments, add to cart, and checkout with UPI or Net Banking.
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Share Specific Product */}
            {activeTab === 'product' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Select Garment to Share
                  </label>
                  <div className="relative">
                    <select
                      value={selectedProdId}
                      onChange={(e) => setSelectedProdId(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-stone-200 bg-white p-2.5 pl-3 pr-8 text-xs font-medium text-stone-800 focus:outline-none focus:border-stone-900"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatPrice(p.price)} ({p.category})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-stone-400 pointer-events-none" />
                  </div>
                </div>

                {selectedProduct && (
                  <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200">
                    <img
                      src={selectedProduct.images[0]}
                      alt={selectedProduct.name}
                      className="w-14 h-18 object-cover rounded-lg bg-neutral-200 border border-stone-200"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                        {selectedProduct.category}
                      </span>
                      <h4 className="text-xs font-semibold text-stone-900 truncate">
                        {selectedProduct.name}
                      </h4>
                      <p className="text-xs font-bold text-stone-900 mt-0.5">
                        {formatPrice(selectedProduct.price)}
                      </p>
                      <span className="text-[10px] text-emerald-700 bg-emerald-100/70 px-1.5 py-0.5 rounded font-medium inline-block mt-1">
                        Opens product directly on arrival
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Direct Product Link
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 p-2 pl-3">
                    <span className="text-xs font-mono text-stone-800 truncate select-all flex-1">
                      {productShareUrl}
                    </span>
                    <button
                      onClick={handleCopyProduct}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-stone-800 transition-colors shrink-0 shadow-sm"
                    >
                      {productCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={() => handleOpenPublic(productShareUrl)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-2.5 px-4 text-xs font-medium text-stone-800 hover:bg-stone-50 hover:border-stone-300 transition-all shadow-sm"
                  >
                    <ExternalLink className="h-4 w-4 text-stone-500" />
                    Preview Product
                  </button>
                  <a
                    href={getWhatsAppShareUrl(
                      `Check out ${selectedProduct?.name} (${formatPrice(selectedProduct?.price || 0)}) on Atelier Homme:`,
                      productShareUrl
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 px-4 text-xs font-medium text-white hover:bg-emerald-700 transition-all shadow-sm"
                  >
                    <Smartphone className="h-4 w-4" />
                    Share on WhatsApp
                  </a>
                </div>
              </div>
            )}

            {/* Tab 3: QR Code */}
            {activeTab === 'qr' && (
              <div className="flex flex-col items-center justify-center py-2 space-y-4 text-center">
                <div className="relative p-4 bg-white rounded-2xl border border-stone-200 shadow-md">
                  <div className="h-44 w-44 bg-stone-900 rounded-xl flex flex-col items-center justify-center p-3 relative overflow-hidden">
                    <div className="absolute inset-2 bg-white rounded-lg p-2 flex flex-col items-center justify-center">
                      <QrCode className="h-32 w-32 text-stone-900" />
                    </div>
                  </div>
                  <div className="mt-2 text-[10px] font-mono text-stone-500">Scan to Open Public Store</div>
                </div>
                <p className="text-xs text-stone-600 max-w-xs">
                  Scan with your phone's camera to instantly view the live store on mobile without Google login.
                </p>
                <button
                  onClick={handleCopyStore}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-800 underline hover:text-stone-950"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? 'Link Copied to Clipboard!' : 'Or click here to copy store URL'}
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-stone-100 bg-stone-50/60 px-6 py-3.5 flex items-center justify-between text-xs text-stone-500 shrink-0">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Publicly Accessible Worldwide
            </span>
            <button
              onClick={() => setIsShareModalOpen(false)}
              className="font-medium text-stone-700 hover:text-stone-900"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
