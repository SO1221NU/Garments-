import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Product, 
  ProductCategory, 
  CartItem, 
  Order, 
  CustomerDetails, 
  UserAccount,
  MerchantPaymentSettings 
} from '../types';
import { INITIAL_PRODUCTS } from '../data/initialProducts';

export const DEFAULT_MERCHANT_SETTINGS: MerchantPaymentSettings = {
  upiId: '8396000289-2@axl',
  payeeName: 'Atelier Homme Menswear',
  merchantPhone: '+91 8396000289',
  bankAccountNumber: '50200084920193',
  accountHolderName: 'Atelier Homme Retail Pvt Ltd',
  bankName: 'Axis Bank',
  ifscCode: 'UTIB0000001',
  branchName: 'Main Branch',
  instructionsNote: 'Please pay using your UPI app (Google Pay, PhonePe, Paytm, BHIM) to 8396000289-2@axl and submit your 12-digit UPI UTR number.',
  allowCod: true,
  allowCard: true,
  allowNetBanking: true,
};

interface ShopContextType {
  // Products
  products: Product[];
  addProduct: (newProd: Omit<Product, 'id' | 'rating' | 'reviewsCount'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  resetProductsToDefault: () => void;
  selectedCategory: ProductCategory | 'All';
  setSelectedCategory: (cat: ProductCategory | 'All') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, size: string, quantity?: number) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartDiscount: number;
  discountCode: string;
  applyDiscountCode: (code: string) => { success: boolean; message: string };
  removeDiscountCode: () => void;
  shippingFee: number;
  cartTotal: number;
  freeShippingThreshold: number;

  // Orders
  orders: Order[];
  placeOrder: (
    customer: CustomerDetails, 
    paymentMethod: Order['paymentMethod'],
    paymentDetails?: Order['paymentDetails']
  ) => Order | null;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  verifyOrderPayment: (orderId: string, status: 'Payment Verified' | 'Payment Failed') => void;

  // Merchant Account & Payout Feed
  merchantSettings: MerchantPaymentSettings;
  updateMerchantSettings: (updates: Partial<MerchantPaymentSettings>) => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  // User Auth
  user: UserAccount | null;
  signUp: (fullName: string, email: string) => void;
  signIn: (email: string) => void;
  logout: () => void;

  // Admin
  isAdminAuthenticated: boolean;
  adminLogin: (passcode: string) => boolean;
  adminLogout: () => void;

  // Modals & Navigation
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;
  authModalMode: 'signup' | 'signin';
  setAuthModalMode: (mode: 'signup' | 'signin') => void;
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isShareModalOpen: boolean;
  setIsShareModalOpen: (open: boolean) => void;
  selectedProductForModal: Product | null;
  setSelectedProductForModal: (p: Product | null) => void;
  lastPlacedOrder: Order | null;
  setLastPlacedOrder: (order: Order | null) => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

const ADMIN_PASSCODE = '@Sonu9955101221#';

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Products with LocalStorage (using INR key to prevent stale USD caches)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('atelier_products_v2_inr');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.price >= 500) {
          return parsed;
        }
      }
    } catch {
      // Ignore fallback
    }
    return INITIAL_PRODUCTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('atelier_products_v2_inr', JSON.stringify(products));
    } catch {
      // Ignore
    }
  }, [products]);

  // 2. Selected Category & Search
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // 3. Cart with LocalStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('atelier_cart_v2_inr');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('atelier_cart_v2_inr', JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart]);

  // Discount code
  const [discountCode, setDiscountCode] = useState('');
  const [discountRate, setDiscountRate] = useState(0); // 0.15 = 15%

  // 4. Orders with LocalStorage
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('atelier_orders_v2_inr');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return [
      {
        id: 'ord-1001',
        orderNumber: 'ATM-84920',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        customer: {
          fullName: 'Arjun Mehta',
          email: 'arjun.mehta@example.com',
          phone: '+91 98201 44829',
          address: 'Flat 1402, Signature Towers, Bandra Kurla Complex',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400051',
          country: 'India'
        },
        items: [
          {
            id: 'prod-casual-1_M',
            product: INITIAL_PRODUCTS[0],
            selectedSize: 'M',
            quantity: 1
          },
          {
            id: 'prod-street-1_L',
            product: INITIAL_PRODUCTS[2],
            selectedSize: 'L',
            quantity: 1
          }
        ],
        subtotal: 9498,
        discount: 1424,
        discountCode: 'ATELIER15',
        shippingFee: 0,
        total: 8074,
        status: 'Processing',
        paymentMethod: 'upi',
        paymentDetails: {
          upiId: 'arjun.mehta@okaxis',
          upiApp: 'Google Pay',
          transactionRef: 'UPI-9284102983'
        }
      }
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('atelier_orders_v2_inr', JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  // 5. Wishlist
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('atelier_wishlist');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return ['prod-casual-1', 'prod-denim-1'];
  });

  useEffect(() => {
    try {
      localStorage.setItem('atelier_wishlist', JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist]);

  // 6. User Auth
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('atelier_user');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('atelier_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('atelier_user');
      }
    } catch {
      // Ignore
    }
  }, [user]);

  // 7. Admin Auth
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('atelier_admin_auth') === 'true';
    } catch {
      return false;
    }
  });

  // 8. Merchant Payment Settings & Receiving Account Feed
  const [merchantSettings, setMerchantSettings] = useState<MerchantPaymentSettings>(() => {
    try {
      const saved = localStorage.getItem('atelier_merchant_settings_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Automatically upgrade if it was previously set to any placeholder
        if (!parsed.upiId || parsed.upiId === 'sk0872839@okhdfcbank' || parsed.upiId.includes('okhdfcbank')) {
          parsed.upiId = '8396000289-2@axl';
          parsed.merchantPhone = '+91 8396000289';
          try {
            localStorage.setItem('atelier_merchant_settings_v1', JSON.stringify({ ...DEFAULT_MERCHANT_SETTINGS, ...parsed }));
          } catch {
            // Ignore
          }
        }
        return { ...DEFAULT_MERCHANT_SETTINGS, ...parsed };
      }
    } catch {
      // Ignore
    }
    return DEFAULT_MERCHANT_SETTINGS;
  });

  const updateMerchantSettings = (updates: Partial<MerchantPaymentSettings>) => {
    setMerchantSettings((prev) => {
      const merged = { ...prev, ...updates };
      try {
        localStorage.setItem('atelier_merchant_settings_v1', JSON.stringify(merged));
      } catch (err) {
        console.error('Failed to save merchant settings', err);
      }
      return merged;
    });
  };

  const verifyOrderPayment = (orderId: string, status: 'Payment Verified' | 'Payment Failed') => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          return {
            ...order,
            status: status === 'Payment Verified' ? ('Processing' as const) : ('Cancelled' as const),
            paymentDetails: {
              ...order.paymentDetails,
              paymentStatus: status,
              paidAt: status === 'Payment Verified' ? new Date().toISOString() : undefined
            }
          };
        }
        return order;
      })
    );
  };

  const adminLogin = (passcode: string) => {
    if (passcode.trim() === ADMIN_PASSCODE) {
      setIsAdminAuthenticated(true);
      try {
        localStorage.setItem('atelier_admin_auth', 'true');
      } catch {
        // Ignore
      }
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    try {
      localStorage.removeItem('atelier_admin_auth');
    } catch {
      // Ignore
    }
  };

  // Modal States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signup' | 'signin'>('signup');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedProductForModal, setSelectedProductForModalState] = useState<Product | null>(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  // Sync URL when selected product modal changes
  const setSelectedProductForModal = (prod: Product | null) => {
    setSelectedProductForModalState(prod);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        if (prod) {
          url.searchParams.set('product', prod.id);
        } else {
          url.searchParams.delete('product');
          url.searchParams.delete('p');
        }
        window.history.replaceState({}, '', url.pathname + (url.search ? url.search : '') + url.hash);
      } catch {
        // Ignore in restricted environments
      }
    }
  };

  // Deep linking: Automatically open product modal if ?product=ID or #product=ID is present in URL
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkUrlForProduct = () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        let targetId = urlParams.get('product') || urlParams.get('p');

        if (!targetId && window.location.hash) {
          const hash = window.location.hash.replace(/^#/, '');
          if (hash.startsWith('product=')) {
            targetId = hash.replace('product=', '');
          } else if (hash.includes('product=')) {
            const hashParams = new URLSearchParams(hash);
            targetId = hashParams.get('product');
          }
        }

        if (targetId) {
          const cleaned = decodeURIComponent(targetId).trim().toLowerCase();
          const found = products.find(
            (p) =>
              p.id.toLowerCase() === cleaned ||
              p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleaned
          );
          if (found) {
            setSelectedProductForModalState(found);
          }
        }
      } catch (err) {
        console.error('Failed to parse product deep link', err);
      }
    };

    checkUrlForProduct();
    window.addEventListener('popstate', checkUrlForProduct);
    return () => window.removeEventListener('popstate', checkUrlForProduct);
  }, [products]);

  // Cart Calculations (Indian Rupee)
  const freeShippingThreshold = 2999;
  const standardShippingFee = 199;
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartDiscount = Math.round(cartSubtotal * discountRate);
  const shippingFee = cartSubtotal === 0 || (cartSubtotal - cartDiscount) >= freeShippingThreshold ? 0 : standardShippingFee;
  const cartTotal = Math.max(0, cartSubtotal - cartDiscount + shippingFee);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  // Cart Operations
  const addToCart = (product: Product, size: string, quantity = 1) => {
    const itemKey = `${product.id}_${size}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === itemKey);
      if (existing) {
        return prev.map((item) =>
          item.id === itemKey
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
            : item
        );
      }
      return [
        ...prev,
        {
          id: itemKey,
          product,
          selectedSize: size,
          quantity: Math.min(quantity, product.stock)
        }
      ];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const clamped = Math.min(quantity, item.product.stock);
          return { ...item, quantity: clamped };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setDiscountCode('');
    setDiscountRate(0);
  };

  const applyDiscountCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'ATELIER15' || normalized === 'WELCOME15') {
      setDiscountCode(normalized);
      setDiscountRate(0.15);
      return { success: true, message: 'Promo code applied! 15% discount granted.' };
    }
    if (normalized === 'VIP20') {
      setDiscountCode(normalized);
      setDiscountRate(0.20);
      return { success: true, message: 'VIP Promo applied! 20% discount granted.' };
    }
    return { success: false, message: 'Invalid promo code. Try "ATELIER15" or "VIP20".' };
  };

  const removeDiscountCode = () => {
    setDiscountCode('');
    setDiscountRate(0);
  };

  // Wishlist
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // Product Operations (Admin)
  const addProduct = (newProd: Omit<Product, 'id' | 'rating' | 'reviewsCount'>) => {
    const created: Product = {
      ...newProd,
      id: `prod-custom-${Date.now()}`,
      rating: 5.0,
      reviewsCount: 1
    };
    setProducts((prev) => [created, ...prev]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    // Also remove from cart if present
    setCart((prev) => prev.filter((item) => item.product.id !== id));
  };

  const resetProductsToDefault = () => {
    setProducts(INITIAL_PRODUCTS);
    try {
      localStorage.setItem('atelier_products_v2_inr', JSON.stringify(INITIAL_PRODUCTS));
    } catch {
      // Ignore
    }
  };

  // Checkout & Place Order
  const placeOrder = (
    customer: CustomerDetails, 
    paymentMethod: Order['paymentMethod'],
    paymentDetails?: Order['paymentDetails']
  ): Order | null => {
    if (cart.length === 0) return null;

    const orderNumber = `ATM-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      createdAt: new Date().toISOString(),
      customer,
      items: [...cart],
      subtotal: cartSubtotal,
      discount: cartDiscount,
      discountCode: discountCode || undefined,
      shippingFee,
      total: cartTotal,
      status: paymentMethod === 'upi' ? 'Pending' : 'Processing',
      paymentMethod,
      paymentDetails: {
        ...paymentDetails,
        merchantUpiId: merchantSettings.upiId,
        paymentStatus: paymentMethod === 'upi' ? 'Awaiting Verification' : 'Payment Verified'
      }
    };

    // Deduct stock from products
    setProducts((prev) =>
      prev.map((prod) => {
        const matchingCartItems = cart.filter((c) => c.product.id === prod.id);
        if (matchingCartItems.length > 0) {
          const totalBought = matchingCartItems.reduce((sum, it) => sum + it.quantity, 0);
          return {
            ...prod,
            stock: Math.max(0, prod.stock - totalBought)
          };
        }
        return prod;
      })
    );

    // Save order
    setOrders((prev) => [newOrder, ...prev]);
    setLastPlacedOrder(newOrder);
    clearCart();
    setIsCheckoutOpen(false);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  // User Auth
  const signUp = (fullName: string, email: string) => {
    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      fullName,
      email,
      role: 'customer',
      joinedAt: new Date().toISOString()
    };
    setUser(newUser);
    setIsAuthOpen(false);
  };

  const signIn = (email: string) => {
    const existingName = email.split('@')[0];
    const formattedName = existingName.charAt(0).toUpperCase() + existingName.slice(1);
    const existingUser: UserAccount = {
      id: `usr-${Date.now()}`,
      fullName: formattedName || 'Valued Member',
      email,
      role: 'customer',
      joinedAt: new Date().toISOString()
    };
    setUser(existingUser);
    setIsAuthOpen(false);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <ShopContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        resetProductsToDefault,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        cartDiscount,
        discountCode,
        applyDiscountCode,
        removeDiscountCode,
        shippingFee,
        cartTotal,
        freeShippingThreshold,
        orders,
        placeOrder,
        updateOrderStatus,
        verifyOrderPayment,
        merchantSettings,
        updateMerchantSettings,
        wishlist,
        toggleWishlist,
        user,
        signUp,
        signIn,
        logout,
        isAdminAuthenticated,
        adminLogin,
        adminLogout,
        isCartOpen,
        setIsCartOpen,
        isAuthOpen,
        setIsAuthOpen,
        authModalMode,
        setAuthModalMode,
        isAdminOpen,
        setIsAdminOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isShareModalOpen,
        setIsShareModalOpen,
        selectedProductForModal,
        setSelectedProductForModal,
        lastPlacedOrder,
        setLastPlacedOrder
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
