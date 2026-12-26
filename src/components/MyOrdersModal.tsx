import React from 'react';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/currency';
import { X, Package, ShoppingBag, Clock, CheckCircle2, Truck } from 'lucide-react';

export const MyOrdersModal: React.FC = () => {
  const {
    isMyOrdersOpen,
    setIsMyOrdersOpen,
    orders,
    isOrdersLoading,
    user,
    setIsAuthOpen,
    setAuthModalMode,
  } = useShop();

  if (!isMyOrdersOpen) return null;

  const myOrders = user ? orders.filter((o) => !o.customerUid || o.customerUid === user.id) : [];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Shipped':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-amber-50 text-amber-800 border-amber-200';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={() => setIsMyOrdersOpen(false)}
    >
      <div
        className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-neutral-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="font-serif font-bold text-base">My Orders</h3>
              <p className="text-[11px] text-neutral-400">Live delivery & payment status</p>
            </div>
          </div>
          <button
            onClick={() => setIsMyOrdersOpen(false)}
            className="p-1.5 rounded-full hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
            aria-label="Close My Orders"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {!user ? (
            <div className="text-center py-12 space-y-3">
              <ShoppingBag className="w-10 h-10 text-neutral-300 mx-auto" />
              <p className="text-sm font-semibold text-neutral-800">Sign in to view your orders</p>
              <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                Sign in with the Google account you used during checkout to track every item you ordered.
              </p>
              <button
                onClick={() => {
                  setIsMyOrdersOpen(false);
                  setAuthModalMode('signin');
                  setIsAuthOpen(true);
                }}
                className="px-5 py-2.5 rounded-full bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
              >
                Sign In with Google
              </button>
            </div>
          ) : isOrdersLoading ? (
            <div className="text-center py-12 text-xs text-neutral-500">Loading your orders...</div>
          ) : myOrders.length === 0 ? (
            <div className="text-center py-12 space-y-2 bg-neutral-50 rounded-xl border border-neutral-200">
              <Package className="w-10 h-10 text-neutral-300 mx-auto" />
              <p className="text-sm font-semibold text-neutral-800">No orders yet</p>
              <p className="text-xs text-neutral-500">Once you place an order, it will appear here automatically.</p>
            </div>
          ) : (
            myOrders.map((order) => (
              <div
                key={order.id}
                className="border border-neutral-200 rounded-xl p-4 space-y-3 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-neutral-100">
                  <div>
                    <span className="font-mono font-bold text-sm text-neutral-900">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-neutral-400 ml-2">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusStyle(order.status)}`}
                  >
                    {order.status === 'Delivered' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : order.status === 'Shipped' ? (
                      <Truck className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    {order.status}
                  </span>
                </div>

                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-xs">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-12 object-cover rounded bg-neutral-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-neutral-900 truncate">{item.product.name}</p>
                        <p className="text-neutral-500">
                          Size {item.selectedSize} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold text-neutral-900 tabular-nums shrink-0">
                        {formatPrice(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs">
                  <span className="text-neutral-500">
                    Delivering to {order.customer.city} · {order.paymentMethod.replace(/_/g, ' ').toUpperCase()}
                  </span>
                  <span className="font-bold text-neutral-900 text-sm tabular-nums">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
