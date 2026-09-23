import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/currency';
import { 
  X, 
  Trash2, 
  ShoppingBag, 
  ArrowRight, 
  Truck, 
  Tag, 
  Check, 
  AlertCircle 
} from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    removeFromCart,
    updateCartQuantity,
    cartCount,
    cartSubtotal,
    cartDiscount,
    discountCode,
    applyDiscountCode,
    removeDiscountCode,
    shippingFee,
    cartTotal,
    freeShippingThreshold,
    setIsCheckoutOpen
  } = useShop();

  const [inputCode, setInputCode] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ text: string; isError: boolean } | null>(null);

  if (!isCartOpen) return null;

  const freeShippingRemaining = Math.max(0, freeShippingThreshold - (cartSubtotal - cartDiscount));
  const shippingProgressPct = Math.min(100, Math.round(((cartSubtotal - cartDiscount) / freeShippingThreshold) * 100));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const res = applyDiscountCode(inputCode);
    setPromoMessage({ text: res.message, isError: !res.success });
    if (res.success) {
      setInputCode('');
    }
  };

  const handleProceedCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end transition-opacity duration-300">
      <div 
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-slideLeft"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-neutral-800" />
            <span className="font-serif font-semibold text-lg text-neutral-900 tracking-tight">
              Your Wardrobe Bag
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600">
              {cartCount} {cartCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <button
            id="cart-drawer-close-btn"
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-full hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900 transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Indicator */}
        <div className="bg-neutral-50 px-5 py-3 border-b border-neutral-100">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="flex items-center gap-1.5 text-neutral-700 font-medium">
              <Truck className="w-3.5 h-3.5 text-neutral-900" />
              {freeShippingRemaining === 0 ? (
                <span className="text-emerald-700 font-semibold">You've unlocked Complimentary Express Delivery!</span>
              ) : (
                <span>Add <strong className="text-neutral-900">{formatPrice(freeShippingRemaining)}</strong> more for free delivery</span>
              )}
            </span>
            <span className="text-[11px] font-semibold text-neutral-500">{shippingProgressPct}%</span>
          </div>
          <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                shippingProgressPct >= 100 ? 'bg-emerald-600' : 'bg-neutral-900'
              }`}
              style={{ width: `${shippingProgressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-5 divide-y divide-neutral-100">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="font-serif text-lg font-semibold text-neutral-800">Your bag is currently empty</p>
              <p className="text-xs text-neutral-500 mt-1 max-w-xs">
                Explore our Autumn/Winter capsule and curated styling categories to discover signature menswear.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="mt-6 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-widest px-6 py-3 rounded-full hover:bg-neutral-800 transition-colors"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="py-4 flex gap-4 first:pt-0 last:pb-0">
                {/* Thumbnail */}
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-20 h-24 object-cover rounded-lg bg-neutral-100 shrink-0 border border-neutral-100"
                />

                {/* Info */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-xs font-medium text-neutral-900 line-clamp-1">
                        {item.product.name}
                      </h4>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-neutral-400 hover:text-rose-600 transition-colors p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Category: {item.product.category}
                    </p>

                    <div className="inline-block mt-1 bg-neutral-100 text-neutral-700 text-[10px] font-semibold uppercase px-2 py-0.5 rounded">
                      Size: {item.selectedSize}
                    </div>
                  </div>

                  {/* Quantity & Item Subtotal */}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-50">
                    <div className="flex items-center border border-neutral-200 rounded-md bg-white">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="px-2 py-0.5 text-xs text-neutral-600 hover:bg-neutral-100"
                      >
                        -
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-neutral-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="px-2 py-0.5 text-xs text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-xs font-bold text-neutral-900">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer with Promo & Summary */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-neutral-200 bg-neutral-50/50 space-y-4">
            {/* Promo Code Form */}
            <form onSubmit={handleApplyPromo} className="space-y-1">
              {discountCode ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg text-xs">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <Tag className="w-3.5 h-3.5" />
                    <span className="font-semibold">{discountCode} Applied</span>
                    <span className="text-[11px] text-emerald-600 font-mono">
                      (-{formatPrice(cartDiscount)})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeDiscountCode}
                    className="text-neutral-400 hover:text-neutral-700 text-xs font-medium"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    placeholder="Promo Code (e.g. ATELIER15)"
                    className="flex-1 bg-white border border-neutral-200 text-xs px-3 py-2 rounded-lg uppercase tracking-wider focus:outline-none focus:border-neutral-900"
                  />
                  <button
                    type="submit"
                    className="bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors"
                  >
                    Apply
                  </button>
                </div>
              )}

              {promoMessage && !discountCode && (
                <p className={`text-[11px] flex items-center gap-1 mt-1 ${promoMessage.isError ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {promoMessage.isError ? <AlertCircle className="w-3 h-3" /> : <Check className="w-3 h-3" />}
                  {promoMessage.text}
                </p>
              )}
            </form>

            {/* Calculations Breakdown */}
            <div className="space-y-1.5 text-xs text-neutral-600 border-t border-neutral-200 pt-3">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-neutral-900">{formatPrice(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span>-{formatPrice(cartDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Express Courier Delivery</span>
                <span>
                  {shippingFee === 0 ? (
                    <span className="text-emerald-600 font-semibold">FREE</span>
                  ) : (
                    formatPrice(shippingFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-neutral-900 pt-2 border-t border-neutral-200">
                <span>Estimated Total</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
            </div>

            {/* Proceed to Checkout Button */}
            <button
              id="cart-proceed-checkout-btn"
              onClick={handleProceedCheckout}
              className="w-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-widest py-3.5 px-4 rounded-full flex items-center justify-center gap-2 shadow-lg transition-all active:scale-98"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
