import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Product, ProductCategory, ALL_CATEGORIES, Order } from '../types';
import { formatPrice } from '../utils/currency';
import { AdminPaymentSettings } from './AdminPaymentSettings';
import { 
  ShieldCheck, 
  X, 
  Plus, 
  Edit3, 
  Trash2, 
  Package, 
  DollarSign, 
  ShoppingBag, 
  AlertTriangle, 
  Check, 
  Search, 
  Image as ImageIcon,
  RotateCcw,
  ExternalLink,
  ChevronDown,
  Smartphone,
  Building2,
  Copy,
  MessageCircle,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff
} from 'lucide-react';

const PRESET_MENSWEAR_IMAGES = [
  { label: 'Tailored Wool Coat', url: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Linen Button-down', url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Raw Selvedge Denim', url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Executive Poplin Shirt', url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Urban Streetwear Hoodie', url: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Bespoke Tuxedo Dinner Suit', url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80' }
];

const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36', '38R', '40R', '42R', '44R'];

export const AdminPanel: React.FC = () => {
  const {
    isAdminOpen,
    setIsAdminOpen,
    isAdminAuthenticated,
    adminLogin,
    adminLogout,
    products,
    isCloudCatalogSynced,
    syncDefaultCatalogToCloud,
    addProduct,
    updateProduct,
    deleteProduct,
    resetProductsToDefault,
    orders,
    isOrdersLoading,
    cloudSyncError,
    updateOrderStatus,
    verifyOrderPayment,
    merchantSettings,
    user
  } = useShop();

  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isSyncingCatalog, setIsSyncingCatalog] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'metrics' | 'payouts'>('orders');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [adminSearch, setAdminSearch] = useState('');
  const [copiedUtrMap, setCopiedUtrMap] = useState<Record<string, boolean>>({});
  const [adminCatFilter, setAdminCatFilter] = useState<string>('All');

  // Form State for Add / Edit
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const initialFormState = {
    name: '',
    category: 'Casual' as ProductCategory,
    price: 3499,
    originalPrice: 4299,
    stock: 25,
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: PRESET_MENSWEAR_IMAGES[0].url,
    description: '',
    material: '100% Organic Cotton',
    fit: 'Contemporary tailored regular fit',
    careInstructions: 'Machine wash cold. Hang dry.',
    isBestSeller: false,
    isNewArrival: true
  };

  const [formData, setFormData] = useState(initialFormState);

  if (!isAdminOpen) return null;

  // Handle Admin Google Login
  const handleLogin = async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      const success = await adminLogin();
      if (!success) {
        setAuthError('This Google account is not authorized as the store admin. Please sign in with your owner email (sk0872839@gmail.com).');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setAuthError(msg.includes('popup-closed') ? 'Sign-in popup was closed. Please try again.' : msg);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSyncCatalog = async () => {
    setIsSyncingCatalog(true);
    try {
      await syncDefaultCatalogToCloud();
    } finally {
      setIsSyncingCatalog(false);
    }
  };

  // Open Form for Adding New Product
  const handleOpenAddForm = () => {
    setEditingProductId(null);
    setFormData(initialFormState);
    setIsFormOpen(true);
  };

  // Open Form for Editing Product
  const handleOpenEditForm = (prod: Product) => {
    setEditingProductId(prod.id);
    setFormData({
      name: prod.name,
      category: prod.category,
      price: prod.price,
      originalPrice: prod.originalPrice || 0,
      stock: prod.stock,
      sizes: [...prod.sizes],
      imageUrl: prod.images[0] || PRESET_MENSWEAR_IMAGES[0].url,
      description: prod.description,
      material: prod.material,
      fit: prod.fit,
      careInstructions: prod.careInstructions,
      isBestSeller: !!prod.isBestSeller,
      isNewArrival: !!prod.isNewArrival
    });
    setIsFormOpen(true);
  };

  // Submit Product Add / Edit
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingProductId) {
      // Update existing
      updateProduct(editingProductId, {
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        stock: Number(formData.stock),
        sizes: formData.sizes,
        images: [formData.imageUrl, formData.imageUrl],
        description: formData.description || 'Premium craftsmanship crafted for modern comfort.',
        material: formData.material,
        fit: formData.fit,
        careInstructions: formData.careInstructions,
        isBestSeller: formData.isBestSeller,
        isNewArrival: formData.isNewArrival
      });
    } else {
      // Add new
      addProduct({
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        stock: Number(formData.stock),
        sizes: formData.sizes.length > 0 ? formData.sizes : ['M', 'L'],
        images: [formData.imageUrl, formData.imageUrl],
        description: formData.description || 'Hand-finished garment tailored to pristine specifications.',
        material: formData.material,
        fit: formData.fit,
        careInstructions: formData.careInstructions,
        isBestSeller: formData.isBestSeller,
        isNewArrival: formData.isNewArrival
      });
    }

    setIsFormOpen(false);
  };

  const toggleFormSize = (sz: string) => {
    setFormData((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz)
        ? prev.sizes.filter((s) => s !== sz)
        : [...prev.sizes, sz]
    }));
  };

  // Metrics
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const lowStockCount = products.filter((p) => p.stock <= 10).length;

  // Filtered Products for Admin Table
  const filteredAdminProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(adminSearch.toLowerCase()) || p.id.includes(adminSearch);
    const matchesCat = adminCatFilter === 'All' || p.category === adminCatFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div 
        className="relative bg-white w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-neutral-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/10 text-amber-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base tracking-wide flex items-center gap-2">
                <span>Atelier Administration Portal</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Inventory & Orders
                </span>
              </h3>
              <p className="text-xs text-neutral-400">
                Secure management system for products, stock, categories, and customer orders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAdminAuthenticated && (
              <button
                onClick={adminLogout}
                className="text-xs text-neutral-300 hover:text-white px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 transition-colors"
              >
                Lock Portal
              </button>
            )}
            <button
              onClick={() => setIsAdminOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
              aria-label="Close Admin"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Not Authenticated: Security Gateway */}
        {!isAdminAuthenticated ? (
          <div className="p-8 sm:p-12 max-w-md mx-auto text-center space-y-6">
            <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-neutral-900 shadow-inner">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div>
              <h4 className="font-serif text-xl font-bold text-neutral-900">
                Store Admin Sign-In
              </h4>
              <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
                Sign in with your verified store owner Google account to view real-time customer orders, verify UPI payments, and manage your catalog from any device.
              </p>
              {user && !isAdminAuthenticated && (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3">
                  Signed in as <strong>{user.email}</strong> (customer account). Switch to the store owner email to access admin orders.
                </p>
              )}
            </div>

            {authError && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 text-center">
                {authError}
              </p>
            )}

            <button
              type="button"
              disabled={isAuthenticating}
              onClick={handleLogin}
              className="w-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-widest py-3.5 px-4 rounded-xl shadow transition-colors cursor-pointer disabled:opacity-60"
            >
              {isAuthenticating ? 'Verifying Account...' : 'Sign In with Google (Admin)'}
            </button>
          </div>
        ) : (
          /* Authenticated Admin Dashboard */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Top Stats Overview & Navigation Tabs */}
            <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-4">
              {/* Tab Switcher */}
              <div className="flex bg-white rounded-xl border border-neutral-200 p-1 text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('products')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    activeTab === 'products'
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Products Catalog ({products.length})
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    activeTab === 'orders'
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Orders Pipeline ({orders.length})
                </button>
                <button
                  onClick={() => setActiveTab('metrics')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    activeTab === 'metrics'
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Store Analytics
                </button>
                <button
                  onClick={() => setActiveTab('payouts')}
                  className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 ${
                    activeTab === 'payouts'
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                  Bank & UPI Feed
                </button>
              </div>

              {/* Quick Metrics Badges */}
              <div className="flex items-center gap-4 text-xs">
                <div className="bg-white px-3 py-1.5 rounded-lg border border-neutral-200 flex items-center gap-2">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-neutral-500">Gross Sales:</span>
                  <span className="font-bold text-neutral-900">{formatPrice(totalRevenue)}</span>
                </div>
                <div className="bg-white px-3 py-1.5 rounded-lg border border-neutral-200 flex items-center gap-2">
                  <Package className="w-3.5 h-3.5 text-neutral-600" />
                  <span className="text-neutral-500">Active Items:</span>
                  <span className="font-bold text-neutral-900">{products.length}</span>
                </div>
                {lowStockCount > 0 && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{lowStockCount} Low Stock</span>
                  </div>
                )}
              </div>
            </div>

            {/* TAB 1: PRODUCT CATALOG MANAGEMENT */}
            {activeTab === 'products' && (
              <div className="flex-1 flex flex-col p-6 overflow-hidden space-y-4">
                {/* Product Actions Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 max-w-md">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={adminSearch}
                        onChange={(e) => setAdminSearch(e.target.value)}
                        placeholder="Search by product name or SKU..."
                        className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-neutral-200 focus:outline-none focus:border-neutral-900 bg-neutral-50"
                      />
                    </div>
                    <select
                      value={adminCatFilter}
                      onChange={(e) => setAdminCatFilter(e.target.value)}
                      className="text-xs p-2 rounded-lg border border-neutral-200 bg-neutral-50 font-medium text-neutral-700"
                    >
                      <option value="All">All Categories</option>
                      {ALL_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isCloudCatalogSynced && (
                      <button
                        onClick={handleSyncCatalog}
                        disabled={isSyncingCatalog}
                        className="text-xs text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 px-3 py-2 rounded-lg font-semibold transition-colors disabled:opacity-60"
                        title="Upload starter catalog to your live cloud database"
                      >
                        {isSyncingCatalog ? 'Syncing...' : 'Sync Catalog to Cloud'}
                      </button>
                    )}
                    <button
                      onClick={resetProductsToDefault}
                      className="text-xs text-neutral-600 hover:text-neutral-900 border border-neutral-200 hover:bg-neutral-50 px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
                      title="Reset catalog back to curated default products"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Defaults</span>
                    </button>
                    <button
                      id="admin-add-product-btn"
                      onClick={handleOpenAddForm}
                      className="bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 shadow transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Product</span>
                    </button>
                  </div>
                </div>

                {/* Products Table */}
                <div className="flex-1 overflow-auto border border-neutral-200 rounded-xl bg-white shadow-xs">
                  <table className="w-full text-left text-xs text-neutral-600 divide-y divide-neutral-200">
                    <thead className="bg-neutral-50 text-neutral-700 font-semibold uppercase tracking-wider text-[11px] sticky top-0 z-10">
                      <tr>
                        <th className="py-3 px-4">Item & Image</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Sizes</th>
                        <th className="py-3 px-4">Stock</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {filteredAdminProducts.map((p) => {
                        const isLow = p.stock > 0 && p.stock <= 10;
                        const isOut = p.stock === 0;
                        return (
                          <tr key={p.id} className="hover:bg-neutral-50/80 transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={p.images[0]}
                                  alt={p.name}
                                  className="w-12 h-14 object-cover rounded-md bg-neutral-100 shrink-0 border border-neutral-100"
                                />
                                <div>
                                  <p className="font-semibold text-neutral-900">{p.name}</p>
                                  <p className="text-[10px] text-neutral-400 font-mono">ID: {p.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-medium text-neutral-800">
                              <span className="px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 text-[10px]">
                                {p.category}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-bold text-neutral-900">
                              {formatPrice(p.price)}
                              {p.originalPrice && (
                                <span className="text-[10px] font-normal text-neutral-400 line-through ml-1">
                                  {formatPrice(p.originalPrice)}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex flex-wrap gap-1 max-w-[120px]">
                                {p.sizes.map((s) => (
                                  <span key={s} className="px-1 py-0.5 rounded bg-neutral-100 text-[9px] font-mono">
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <span className={`font-semibold ${
                                  isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-emerald-700'
                                }`}>
                                  {p.stock} units
                                </span>
                                <div className="flex flex-col gap-0.5">
                                  <button
                                    onClick={() => updateProduct(p.id, { stock: p.stock + 5 })}
                                    className="text-[9px] px-1 bg-neutral-100 hover:bg-neutral-200 rounded text-neutral-700"
                                    title="Add 5 units"
                                  >
                                    +5
                                  </button>
                                  <button
                                    onClick={() => updateProduct(p.id, { stock: Math.max(0, p.stock - 1) })}
                                    className="text-[9px] px-1 bg-neutral-100 hover:bg-neutral-200 rounded text-neutral-700"
                                    title="Reduce 1 unit"
                                  >
                                    -1
                                  </button>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleOpenEditForm(p)}
                                  className="p-1.5 rounded-md hover:bg-neutral-200 text-neutral-700 transition-colors"
                                  title="Edit Product"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Are you sure you want to delete "${p.name}"?`)) {
                                      deleteProduct(p.id);
                                    }
                                  }}
                                  className="p-1.5 rounded-md hover:bg-rose-100 text-rose-600 transition-colors"
                                  title="Delete Product"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: ORDERS MANAGEMENT */}
            {activeTab === 'orders' && (
              <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-serif font-semibold text-sm text-neutral-900">
                      Customer Orders Log ({orders.length} placed)
                    </h4>
                    <span className="text-xs text-emerald-700 font-medium">
                      Live cloud sync active — orders from every phone and browser appear here
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setOrderStatusFilter(st)}
                        className={`text-[11px] px-2.5 py-1 rounded-md font-medium border transition-colors ${
                          orderStatusFilter === st
                            ? 'bg-neutral-900 text-white border-neutral-900'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {cloudSyncError && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    Cloud sync error: {cloudSyncError}
                  </div>
                )}

                {isOrdersLoading ? (
                  <div className="text-center py-12 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-500">
                    Syncing live customer orders...
                  </div>
                ) : orders.filter((o) => orderStatusFilter === 'All' || o.status === orderStatusFilter).length === 0 ? (
                  <div className="text-center py-12 bg-neutral-50 rounded-xl border border-neutral-200">
                    <ShoppingBag className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-neutral-700">
                      {orderStatusFilter === 'All' ? 'No customer orders yet' : `No ${orderStatusFilter.toLowerCase()} orders`}
                    </p>
                    <p className="text-xs text-neutral-400 mt-1">
                      When any customer checks out on your store, their items, address, and payment proof appear here in real time.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders
                      .filter((o) => orderStatusFilter === 'All' || o.status === orderStatusFilter)
                      .map((order) => (
                      <div
                        key={order.id}
                        className="bg-white border border-neutral-200 rounded-xl p-5 shadow-xs hover:border-neutral-300 transition-all space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-sm text-neutral-900 bg-neutral-100 px-2.5 py-1 rounded">
                              {order.orderNumber}
                            </span>
                            <span className="text-xs text-neutral-400">
                              {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-xs text-neutral-500">Fulfillment Status:</span>
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value as Order['status'])}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                                order.status === 'Delivered'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  : order.status === 'Shipped'
                                  ? 'bg-blue-50 text-blue-800 border-blue-300'
                                  : order.status === 'Cancelled'
                                  ? 'bg-rose-50 text-rose-800 border-rose-300'
                                  : 'bg-amber-50 text-amber-800 border-amber-300'
                              }`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>
                        </div>

                        {/* Customer & Item details */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                          <div>
                            <span className="font-semibold text-neutral-800 uppercase tracking-wider text-[10px] block mb-1">
                              Customer Information
                            </span>
                            <p className="font-medium text-neutral-900">{order.customer.fullName}</p>
                            <p className="text-neutral-500">{order.customer.email}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-neutral-500 font-mono">{order.customer.phone}</span>
                              <a
                                href={`https://api.whatsapp.com/send?phone=${order.customer.phone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(
                                  `Hello ${order.customer.fullName}, contacting you from Atelier Homme regarding Order #${order.orderNumber}.`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 rounded hover:bg-neutral-100 text-emerald-600 transition-colors"
                                title="Chat on WhatsApp"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>

                          <div>
                            <span className="font-semibold text-neutral-800 uppercase tracking-wider text-[10px] block mb-1">
                              Shipping Destination
                            </span>
                            <p className="text-neutral-700">{order.customer.address}</p>
                            <p className="text-neutral-500">
                              {order.customer.city}, {order.customer.postalCode} • {order.customer.country}
                            </p>
                          </div>

                          <div>
                            <span className="font-semibold text-neutral-800 uppercase tracking-wider text-[10px] block mb-1">
                              Payment & Financials
                            </span>
                            <div className="mb-2 text-[11px] space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-neutral-900 uppercase">
                                  {order.paymentMethod === 'upi' && `UPI (${order.paymentDetails?.upiApp || 'UPI App'})`}
                                  {order.paymentMethod === 'net_banking' && `Bank Transfer (${order.paymentDetails?.bankName})`}
                                  {order.paymentMethod === 'credit_card' && 'Credit / Debit Card'}
                                  {order.paymentMethod === 'cash_on_delivery' && 'Cash on Delivery'}
                                  {order.paymentMethod === 'apple_pay' && 'Apple Pay'}
                                </span>

                                {/* Verification Status */}
                                {order.paymentDetails?.paymentStatus === 'Payment Verified' ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    Verified
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                    <Clock className="w-3 h-3 text-amber-600" />
                                    Awaiting Verif.
                                  </span>
                                )}
                              </div>

                              {order.paymentDetails?.merchantUpiId && (
                                <p className="font-mono text-neutral-500 text-[10px]">
                                  Merchant UPI: <span className="font-semibold text-neutral-800">{order.paymentDetails.merchantUpiId}</span>
                                </p>
                              )}

                              {order.paymentDetails?.transactionRef && (
                                <div className="flex items-center justify-between bg-neutral-100 p-1.5 rounded font-mono text-[11px]">
                                  <span className="text-neutral-700 font-semibold truncate mr-1">
                                    UTR: {order.paymentDetails.transactionRef}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(order.paymentDetails?.transactionRef || '');
                                      setCopiedUtrMap((prev) => ({ ...prev, [order.id]: true }));
                                      setTimeout(() => {
                                        setCopiedUtrMap((prev) => ({ ...prev, [order.id]: false }));
                                      }, 2000);
                                    }}
                                    className="p-0.5 hover:bg-neutral-200 rounded text-neutral-600"
                                    title="Copy UTR Reference"
                                  >
                                    {copiedUtrMap[order.id] ? (
                                      <Check className="w-3 h-3 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              )}

                              {/* Quick verification button for admin */}
                              {order.paymentDetails?.paymentStatus !== 'Payment Verified' && (
                                <button
                                  type="button"
                                  onClick={() => verifyOrderPayment(order.id, 'Payment Verified')}
                                  className="w-full mt-1.5 py-1 px-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold rounded flex items-center justify-center gap-1 transition-colors"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  Confirm Money Received in Bank
                                </button>
                              )}
                            </div>
                            <p className="flex justify-between text-neutral-600">
                              <span>Subtotal:</span>
                              <span>{formatPrice(order.subtotal)}</span>
                            </p>
                            {order.discount > 0 && (
                              <p className="flex justify-between text-emerald-600">
                                <span>Discount ({order.discountCode}):</span>
                                <span>-{formatPrice(order.discount)}</span>
                              </p>
                            )}
                            <p className="flex justify-between text-neutral-600">
                              <span>Shipping:</span>
                              <span>{order.shippingFee === 0 ? 'FREE' : formatPrice(order.shippingFee)}</span>
                            </p>
                            <p className="flex justify-between font-bold text-neutral-900 pt-1 border-t border-neutral-100 text-sm">
                              <span>Total:</span>
                              <span>{formatPrice(order.total)}</span>
                            </p>
                          </div>
                        </div>

                        {/* Line Items */}
                        <div className="bg-neutral-50 p-3 rounded-lg flex flex-wrap gap-3">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded border border-neutral-200 text-xs">
                              <img src={it.product.images[0]} alt="" className="w-6 h-7 object-cover rounded" />
                              <span className="font-medium text-neutral-900">{it.product.name}</span>
                              <span className="text-[10px] text-neutral-500">Size: {it.selectedSize}</span>
                              <span className="font-semibold text-neutral-700">×{it.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: STORE ANALYTICS */}
            {activeTab === 'metrics' && (
              <div className="flex-1 p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-neutral-200">
                    <span className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Total Revenue</span>
                    <p className="text-2xl font-bold text-neutral-900 mt-2">{formatPrice(totalRevenue)}</p>
                    <span className="text-[11px] text-emerald-600 font-medium">From {orders.length} orders</span>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-neutral-200">
                    <span className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Catalog Density</span>
                    <p className="text-2xl font-bold text-neutral-900 mt-2">{products.length} Garments</p>
                    <span className="text-[11px] text-neutral-500">Spread across 12 disciplines</span>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-neutral-200">
                    <span className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Average Order Value</span>
                    <p className="text-2xl font-bold text-neutral-900 mt-2">
                      {formatPrice(orders.length > 0 ? totalRevenue / orders.length : 0)}
                    </p>
                    <span className="text-[11px] text-neutral-500">Cart conversion metrics</span>
                  </div>
                </div>

                {/* Category Inventory Breakdown */}
                <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-4">
                  <h4 className="font-serif font-semibold text-sm text-neutral-900">
                    Category Inventory & Units Allocation
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {ALL_CATEGORIES.map((cat) => {
                      const catProducts = products.filter((p) => p.category === cat);
                      const catStock = catProducts.reduce((sum, p) => sum + p.stock, 0);
                      return (
                        <div key={cat} className="p-3 bg-neutral-50 rounded-lg border border-neutral-100 text-xs">
                          <p className="font-semibold text-neutral-900">{cat}</p>
                          <p className="text-neutral-500 text-[11px] mt-0.5">
                            {catProducts.length} styles • {catStock} in stock
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: MERCHANT PAYOUT & RECEIVING FEED */}
            {activeTab === 'payouts' && (
              <AdminPaymentSettings />
            )}
          </div>
        )}

        {/* ADD / EDIT PRODUCT MODAL OVERLAY */}
        {isFormOpen && (
          <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-6 overflow-y-auto max-h-[90vh] space-y-5 animate-scaleIn">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <h4 className="font-serif font-bold text-lg text-neutral-900">
                  {editingProductId ? 'Edit Product Details' : 'Add New Menswear Garment'}
                </h4>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="p-1 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                {/* Product Name */}
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Italian Wool Melange Coat"
                    className="w-full p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
                  />
                </div>

                {/* Category & Pricing */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-medium text-neutral-700 mb-1">Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value as ProductCategory })}
                      className="w-full p-2.5 rounded-lg border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900 font-medium"
                    >
                      {ALL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium text-neutral-700 mb-1">Price (₹ INR) *</label>
                    <input
                      type="number"
                      required
                      min="100"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                      className="w-full p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-neutral-700 mb-1">Stock Quantity *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                      className="w-full p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                {/* Image URL & Presets */}
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Product Image URL *</label>
                  <input
                    type="url"
                    required
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900 font-mono text-[11px]"
                  />

                  {/* Quick Preset Selector */}
                  <div className="mt-2">
                    <span className="text-[11px] text-neutral-500 font-medium block mb-1">
                      Quick Pick Menswear Photography Preset:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_MENSWEAR_IMAGES.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setFormData({ ...formData, imageUrl: preset.url })}
                          className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                            formData.imageUrl === preset.url
                              ? 'bg-neutral-900 text-white border-neutral-900'
                              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100 border-neutral-200'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sizes Multi-Select */}
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Available Sizes *</label>
                  <div className="flex flex-wrap gap-1.5">
                    {AVAILABLE_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleFormSize(sz)}
                        className={`px-3 py-1 rounded border text-xs font-semibold transition-all ${
                          formData.sizes.includes(sz)
                            ? 'bg-neutral-900 text-white border-neutral-900 shadow-xs'
                            : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description, Material & Fit */}
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Provide tailoring and material notes..."
                    className="w-full p-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-neutral-700 mb-1">Fabric Composition</label>
                    <input
                      type="text"
                      value={formData.material}
                      onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                      className="w-full p-2 rounded-lg border border-neutral-300"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-neutral-700 mb-1">Fit Silhouette</label>
                    <input
                      type="text"
                      value={formData.fit}
                      onChange={(e) => setFormData({ ...formData, fit: e.target.value })}
                      className="w-full p-2 rounded-lg border border-neutral-300"
                    />
                  </div>
                </div>

                {/* Badges */}
                <div className="flex items-center gap-6 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isBestSeller}
                      onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })}
                      className="rounded text-neutral-900"
                    />
                    <span className="font-medium text-neutral-700">Flag as Bestseller</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isNewArrival}
                      onChange={(e) => setFormData({ ...formData, isNewArrival: e.target.checked })}
                      className="rounded text-neutral-900"
                    />
                    <span className="font-medium text-neutral-700">Flag as New Arrival</span>
                  </label>
                </div>

                {/* Submit & Cancel */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2.5 rounded-lg border border-neutral-300 hover:bg-neutral-100 text-neutral-700 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold shadow transition-colors"
                  >
                    {editingProductId ? 'Save Changes' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
