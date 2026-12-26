import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  Product,
  ProductCategory,
  CartItem,
  Order,
  CustomerDetails,
  UserAccount,
  MerchantPaymentSettings,
} from '../types';
import { INITIAL_PRODUCTS } from '../data/initialProducts';
import { auth, db, googleProvider, BOOTSTRAPPED_ADMIN_EMAIL } from '../firebase';
import {
  fetchProductsFromCloud,
  saveProductToCloud,
  deleteProductFromCloud,
  seedProductsToCloud,
  fetchStorePaymentSettings,
  saveStorePaymentSettings,
  createOrderInCloud,
  updateOrderInCloud,
  subscribeToOrders,
} from '../services/firestoreStore';

export const DEFAULT_MERCHANT_SETTINGS: MerchantPaymentSettings = {
  upiId: '8396000289-2@axl',
  payeeName: 'Atelier Homme Menswear',
  merchantPhone: '+91 8396000289',
  bankAccountNumber: '50200084920193',
  accountHolderName: 'Atelier Homme Retail Pvt Ltd',
  bankName: 'Axis Bank',
  ifscCode: 'UTIB0000001',
  branchName: 'Main Branch',
  instructionsNote:
    'Please pay using your UPI app (Google Pay, PhonePe, Paytm, BHIM) to 8396000289-2@axl and submit your 12-digit UPI UTR number.',
  allowCod: true,
  allowCard: true,
  allowNetBanking: true,
};

interface ShopContextType {
  // Products
  products: Product[];
  isCloudCatalogSynced: boolean;
  syncDefaultCatalogToCloud: () => Promise<void>;
  addProduct: (newProd: Omit<Product, 'id' | 'rating' | 'reviewsCount'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  resetProductsToDefault: () => Promise<void>;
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

  // Orders (Cloud-backed Firestore)
  orders: Order[];
  isOrdersLoading: boolean;
  cloudSyncError: string | null;
  placeOrder: (
    customer: CustomerDetails,
    paymentMethod: Order['paymentMethod'],
    paymentDetails?: Order['paymentDetails']
  ) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  verifyOrderPayment: (orderId: string, status: 'Payment Verified' | 'Payment Failed') => Promise<void>;

  // Merchant Account & Payout Feed
  merchantSettings: MerchantPaymentSettings;
  updateMerchantSettings: (updates: Partial<MerchantPaymentSettings>) => Promise<void>;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  // User Auth (Firebase Google Auth)
  user: UserAccount | null;
  authReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signUp: (fullName: string, email: string) => void;
  signIn: (email: string) => void;
  logout: () => Promise<void>;

  // Admin
  isAdminAuthenticated: boolean;
  adminLogin: () => Promise<boolean>;
  adminLogout: () => Promise<void>;

  // Modals & Navigation
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;
  authModalMode: 'signup' | 'signin';
  setAuthModalMode: (mode: 'signup' | 'signin') => void;
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  isMyOrdersOpen: boolean;
  setIsMyOrdersOpen: (open: boolean) => void;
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

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Products (Cloud Firestore with starter catalog fallback)
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [isCloudCatalogSynced, setIsCloudCatalogSynced] = useState(false);

  // 2. Selected Category & Search
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // 3. Cart with LocalStorage (per-device shopping bag)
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
  const [discountRate, setDiscountRate] = useState(0);

  // 4. Orders (Real-time Firestore sync)
  const [orders, setOrders] = useState<Order[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);

  // 5. Wishlist (local preference)
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('atelier_wishlist');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('atelier_wishlist', JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist]);

  // 6. Firebase Auth & Admin role state
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [user, setUser] = useState<UserAccount | null>(null);

  // 7. Merchant Payment Settings (Firestore with local defaults)
  const [merchantSettings, setMerchantSettings] = useState<MerchantPaymentSettings>(
    DEFAULT_MERCHANT_SETTINGS
  );

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        let isAdmin =
          Boolean(fbUser.emailVerified) &&
          fbUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

        if (!isAdmin && fbUser.emailVerified) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
            isAdmin = adminSnap.exists();
          } catch {
            isAdmin = false;
          }
        }

        setIsAdminAuthenticated(isAdmin);
        setUser({
          id: fbUser.uid,
          fullName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Customer',
          email: fbUser.email || '',
          role: isAdmin ? 'admin' : 'customer',
          joinedAt: fbUser.metadata.creationTime || new Date().toISOString(),
        });
      } else {
        setIsAdminAuthenticated(false);
        setUser(null);
        setOrders([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public catalog & payment settings from Firestore once on startup
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const cloudProducts = await fetchProductsFromCloud();
        if (!cancelled && cloudProducts && cloudProducts.length > 0) {
          setProducts(cloudProducts);
          setIsCloudCatalogSynced(true);
        }
      } catch (err) {
        console.warn('Could not load cloud catalog, using starter catalog:', err);
      }

      try {
        const cloudSettings = await fetchStorePaymentSettings();
        if (!cancelled && cloudSettings && cloudSettings.upiId) {
          setMerchantSettings({ ...DEFAULT_MERCHANT_SETTINGS, ...cloudSettings });
        }
      } catch (err) {
        console.warn('Could not load cloud payment settings, using defaults:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Live subscription to orders once auth is ready & user is signed in
  const currentUid = firebaseUser?.uid;
  useEffect(() => {
    if (!authReady || !currentUid) {
      setOrders([]);
      setIsOrdersLoading(false);
      return;
    }

    setIsOrdersLoading(true);
    setCloudSyncError(null);

    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = subscribeToOrders(
        { isAdmin: isAdminAuthenticated, uid: currentUid },
        (liveOrders) => {
          setOrders(liveOrders);
          setIsOrdersLoading(false);
        },
        (err) => {
          setCloudSyncError(err.message);
          setIsOrdersLoading(false);
        }
      );
    } catch (err) {
      setCloudSyncError(err instanceof Error ? err.message : 'Unable to sync orders.');
      setIsOrdersLoading(false);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [authReady, currentUid, isAdminAuthenticated]);

  // Modal States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signup' | 'signin'>('signup');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedProductForModal, setSelectedProductForModalState] = useState<Product | null>(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  const setSelectedProductForModal = useCallback((prod: Product | null) => {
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
  }, []);

  // Deep linking for shared product URLs
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      let prodId = urlParams.get('product') || urlParams.get('p');

      if (!prodId && window.location.hash.includes('product=')) {
        const match = window.location.hash.match(/product=([^&]+)/);
        if (match) prodId = match[1];
      }

      if (prodId && products.length > 0) {
        const targetProd = products.find((p) => p.id === prodId);
        if (targetProd) {
          setSelectedProductForModalState(targetProd);
        }
      }
    } catch {
      // Ignore
    }
  }, [products]);

  // Cart Calculations
  const freeShippingThreshold = 2999;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartDiscount = Math.round(cartSubtotal * discountRate);
  const subtotalAfterDiscount = cartSubtotal - cartDiscount;
  const shippingFee = cart.length === 0 ? 0 : subtotalAfterDiscount >= freeShippingThreshold ? 0 : 199;
  const cartTotal = Math.max(0, subtotalAfterDiscount + shippingFee);

  const addToCart = (product: Product, size: string, quantity = 1) => {
    const itemId = `${product.id}_${size}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) =>
          i.id === itemId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { id: itemId, product, selectedSize: size, quantity }];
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
      prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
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
      setDiscountRate(0.2);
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

  // Auth Actions
  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    setIsAuthOpen(false);
  };

  const signUp = () => {
    void signInWithGoogle();
  };

  const signIn = () => {
    void signInWithGoogle();
  };

  const logout = async () => {
    await firebaseSignOut(auth);
  };

  const adminLogin = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const fbUser = cred.user;
    if (
      fbUser.emailVerified &&
      fbUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
    ) {
      setIsAdminAuthenticated(true);
      return true;
    }
    if (fbUser.emailVerified) {
      try {
        const snap = await getDoc(doc(db, 'admins', fbUser.uid));
        if (snap.exists()) {
          setIsAdminAuthenticated(true);
          return true;
        }
      } catch {
        // Not admin
      }
    }
    return false;
  };

  const adminLogout = async () => {
    await firebaseSignOut(auth);
    setIsAdminAuthenticated(false);
  };

  // Merchant Settings (Cloud-backed when admin)
  const updateMerchantSettings = async (updates: Partial<MerchantPaymentSettings>) => {
    const merged = { ...merchantSettings, ...updates };
    setMerchantSettings(merged);
    if (isAdminAuthenticated) {
      await saveStorePaymentSettings(merged);
    }
  };

  // Product Operations (Admin Cloud Sync)
  const syncDefaultCatalogToCloud = async () => {
    if (!isAdminAuthenticated) return;
    await seedProductsToCloud(products);
    setIsCloudCatalogSynced(true);
  };

  const addProduct = async (newProd: Omit<Product, 'id' | 'rating' | 'reviewsCount'>) => {
    const created: Product = {
      ...newProd,
      id: `prod-custom-${Date.now()}`,
      rating: 5.0,
      reviewsCount: 1,
    };
    setProducts((prev) => [created, ...prev]);
    if (isAdminAuthenticated) {
      await saveProductToCloud(created);
      setIsCloudCatalogSynced(true);
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    let updatedItem: Product | undefined;
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          updatedItem = { ...item, ...updates };
          return updatedItem;
        }
        return item;
      })
    );
    if (isAdminAuthenticated && updatedItem) {
      await saveProductToCloud(updatedItem);
    }
  };

  const deleteProduct = async (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    setCart((prev) => prev.filter((item) => item.product.id !== id));
    if (isAdminAuthenticated) {
      await deleteProductFromCloud(id);
    }
  };

  const resetProductsToDefault = async () => {
    setProducts(INITIAL_PRODUCTS);
    if (isAdminAuthenticated) {
      await seedProductsToCloud(INITIAL_PRODUCTS);
      setIsCloudCatalogSynced(true);
    }
  };

  // Checkout & Place Order (Writes directly to Firestore)
  const placeOrder = async (
    customer: CustomerDetails,
    paymentMethod: Order['paymentMethod'],
    paymentDetails?: Order['paymentDetails']
  ): Promise<Order | null> => {
    if (cart.length === 0) return null;
    if (!auth.currentUser) {
      throw new Error('Please sign in with Google before placing your order.');
    }

    const orderNumber = `ATM-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerUid: auth.currentUser.uid,
      createdAt: new Date().toISOString(),
      customer: {
        ...customer,
        email: customer.email || auth.currentUser.email || '',
      },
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
        paymentStatus: paymentMethod === 'upi' ? 'Awaiting Verification' : 'Payment Verified',
      },
    };

    await createOrderInCloud(newOrder);

    // Update stock locally (and persist to cloud when admin places a test order)
    const updatedProducts = products.map((prod) => {
      const matchingCartItems = cart.filter((c) => c.product.id === prod.id);
      if (matchingCartItems.length > 0) {
        const totalBought = matchingCartItems.reduce((sum, it) => sum + it.quantity, 0);
        return { ...prod, stock: Math.max(0, prod.stock - totalBought) };
      }
      return prod;
    });
    setProducts(updatedProducts);

    if (isAdminAuthenticated) {
      for (const prod of updatedProducts) {
        if (cart.some((c) => c.product.id === prod.id)) {
          await saveProductToCloud(prod);
        }
      }
    }

    setLastPlacedOrder(newOrder);
    clearCart();
    return newOrder;
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
    if (isAdminAuthenticated) {
      await updateOrderInCloud(orderId, { status });
    }
  };

  const verifyOrderPayment = async (
    orderId: string,
    paymentStatus: 'Payment Verified' | 'Payment Failed'
  ) => {
    const newStatus: Order['status'] =
      paymentStatus === 'Payment Verified' ? 'Processing' : 'Cancelled';
    const targetOrder = orders.find((o) => o.id === orderId);
    const updatedPd = {
      ...targetOrder?.paymentDetails,
      paymentStatus,
      paidAt: paymentStatus === 'Payment Verified' ? new Date().toISOString() : undefined,
    };

    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, status: newStatus, paymentDetails: updatedPd }
          : order
      )
    );
    if (isAdminAuthenticated) {
      await updateOrderInCloud(orderId, { status: newStatus, paymentDetails: updatedPd });
    }
  };

  return (
    <ShopContext.Provider
      value={{
        products,
        isCloudCatalogSynced,
        syncDefaultCatalogToCloud,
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
        isOrdersLoading,
        cloudSyncError,
        placeOrder,
        updateOrderStatus,
        verifyOrderPayment,
        merchantSettings,
        updateMerchantSettings,
        wishlist,
        toggleWishlist,
        user,
        authReady,
        signInWithGoogle,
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
        isMyOrdersOpen,
        setIsMyOrdersOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isShareModalOpen,
        setIsShareModalOpen,
        selectedProductForModal,
        setSelectedProductForModal,
        lastPlacedOrder,
        setLastPlacedOrder,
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
