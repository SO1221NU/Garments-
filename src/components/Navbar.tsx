import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { ALL_CATEGORIES, ProductCategory } from '../types';
import { formatPrice } from '../utils/currency';
import { 
  ShoppingBag, 
  Search, 
  User as UserIcon, 
  ShieldCheck, 
  Heart, 
  Menu, 
  X, 
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Share2,
  Globe
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    cartCount,
    setIsCartOpen,
    user,
    setIsAuthOpen,
    setAuthModalMode,
    logout,
    isAdminAuthenticated,
    setIsAdminOpen,
    setIsMyOrdersOpen,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    wishlist,
    products,
    setSelectedProductForModal,
    setIsShareModalOpen
  } = useShop();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Search filtered suggestions
  const searchSuggestions = searchQuery.trim().length > 1
    ? products
        .filter((p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 4)
    : [];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-neutral-200 transition-all duration-200">
      {/* 1. Announcement Bar */}
      <div className="bg-stone-900 text-stone-200 text-xs py-2 px-4 text-center tracking-widest uppercase font-medium flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
        <span className="opacity-80">Free Express Delivery in India over {formatPrice(2999)}</span>
        <span className="hidden sm:inline text-stone-600">•</span>
        <span className="text-stone-300 hidden md:inline">Instant UPI & Net Banking</span>
        <span className="hidden sm:inline text-stone-600">•</span>
        <span className="flex items-center gap-1 text-amber-400 font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          Code: <span className="underline decoration-amber-400 font-mono">ATELIER15</span> (15% Off)
        </span>
      </div>

      {/* 2. Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Left: Mobile hamburger & Categories toggle */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-neutral-800 hover:text-black focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Brand Logo */}
          <div className="flex flex-col items-start cursor-pointer" onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}>
            <span className="tracking-[0.25em] text-2xl font-bold text-neutral-900 font-serif uppercase">
              ATELIER HOMME
            </span>
            <span className="text-[10px] tracking-[0.35em] text-neutral-500 uppercase -mt-0.5">
              Modern Menswear • India
            </span>
          </div>

          {/* Middle: Integrated Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md mx-6 relative">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="navbar-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 250)}
                placeholder="Search linen shirts, jackets, suits, denim..."
                className="w-full bg-neutral-100/80 hover:bg-neutral-100 focus:bg-white text-sm text-neutral-900 pl-10 pr-8 py-2 rounded-full border border-neutral-200 focus:border-neutral-900 focus:outline-none transition-all placeholder:text-neutral-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 text-xs"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Live Search Quick Results Dropdown */}
            {isSearchFocused && searchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-neutral-200 p-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                  Matching Products ({searchSuggestions.length})
                </div>
                {searchSuggestions.map((prod) => (
                  <div
                    key={prod.id}
                    onMouseDown={() => {
                      setSelectedProductForModal(prod);
                      setIsSearchFocused(false);
                    }}
                    className="flex items-center gap-3 p-2 hover:bg-neutral-50 rounded-lg cursor-pointer transition-colors"
                  >
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      className="w-10 h-10 object-cover rounded-md"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900 truncate">{prod.name}</p>
                      <p className="text-xs text-neutral-500">{prod.category} • {formatPrice(prod.price)}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Icons & Visible Sign Up Button & Public Link */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Public Link / Share Store Button */}
            <button
              id="navbar-share-store-btn"
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-stone-300 bg-stone-100/80 hover:bg-stone-200 text-stone-800 transition-all shadow-2xs"
              title="Get Public Store Link"
            >
              <Globe className="w-3.5 h-3.5 text-stone-700" />
              <span className="hidden sm:inline">Public Link</span>
            </button>

            {/* Admin Panel & Payout Feed Button */}
            <button
              id="navbar-admin-btn"
              onClick={() => setIsAdminOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${
                isAdminAuthenticated
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                  : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-900 hover:text-neutral-900'
              }`}
              title="Configure Your Receiving Account & Manage Store"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Admin / Payouts</span>
            </button>

            {/* Customer Auth / Visible Sign Up Button */}
            {user ? (
              <div className="relative group">
                <button
                  id="navbar-user-profile-btn"
                  className="flex items-center gap-2 text-xs font-medium text-neutral-800 hover:text-black py-1.5 px-2 rounded-lg hover:bg-neutral-100 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-neutral-900 text-white flex items-center justify-center font-bold text-xs">
                    {user.fullName.charAt(0)}
                  </div>
                  <span className="hidden md:inline max-w-[90px] truncate">{user.fullName}</span>
                </button>
                {/* User Dropdown */}
                <div className="absolute right-0 mt-1 w-48 bg-white border border-neutral-200 rounded-xl shadow-xl py-2 hidden group-hover:block z-50">
                  <div className="px-4 py-2 border-b border-neutral-100">
                    <p className="text-xs font-semibold text-neutral-900">{user.fullName}</p>
                    <p className="text-[11px] text-neutral-500 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => setIsMyOrdersOpen(true)}
                    className="w-full text-left px-4 py-2 text-xs text-neutral-800 hover:bg-neutral-50 transition-colors"
                  >
                    My Orders
                  </button>
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Sign In link */}
                <button
                  id="navbar-signin-btn"
                  onClick={() => {
                    setAuthModalMode('signin');
                    setIsAuthOpen(true);
                  }}
                  className="hidden md:inline-block text-xs font-semibold text-neutral-700 hover:text-neutral-950 px-2 py-1.5 transition-colors"
                >
                  Sign In
                </button>

                {/* Explicit Visible "Sign Up" Button as requested */}
                <button
                  id="navbar-signup-btn"
                  onClick={() => {
                    setAuthModalMode('signup');
                    setIsAuthOpen(true);
                  }}
                  className="bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium tracking-wide uppercase px-3 sm:px-4 py-2 rounded-full transition-all shadow-sm hover:shadow active:scale-95 flex items-center gap-1.5"
                >
                  <span>Sign Up</span>
                  <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
                </button>
              </div>
            )}

            {/* Shopping Cart Drawer Trigger */}
            <button
              id="navbar-cart-btn"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 text-neutral-800 hover:text-black rounded-full hover:bg-neutral-100 transition-colors"
              aria-label="View Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-neutral-900 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-scaleIn">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* 3. Horizontal Categories Bar (Desktop) */}
        <div className="hidden lg:flex items-center justify-between border-t border-neutral-100 py-3 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <button
              id="cat-btn-all"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-1 text-xs uppercase tracking-wider font-semibold rounded-full transition-all whitespace-nowrap ${
                selectedCategory === 'All'
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
              }`}
            >
              All Menswear
            </button>

            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                id={`cat-btn-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 text-xs uppercase tracking-wider font-medium rounded-full transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Quick Filter Info */}
          {selectedCategory !== 'All' && (
            <button
              onClick={() => setSelectedCategory('All')}
              className="text-xs text-neutral-400 hover:text-neutral-700 pl-4 whitespace-nowrap"
            >
              Reset Category
            </button>
          )}
        </div>
      </div>

      {/* 4. Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-neutral-200 px-4 py-4 space-y-4 max-h-[85vh] overflow-y-auto">
          {/* Mobile Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search men's fashion..."
              className="w-full bg-neutral-100 text-sm pl-9 pr-4 py-2 rounded-lg border border-neutral-200 focus:outline-none focus:border-neutral-900"
            />
          </div>

          {/* Categories in Mobile */}
          <div>
            <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
              Browse Categories
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setIsMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2 text-xs rounded-lg font-medium transition-colors ${
                  selectedCategory === 'All' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-800'
                }`}
              >
                All Menswear
              </button>
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`text-left px-3 py-2 text-xs rounded-lg font-medium transition-colors ${
                    selectedCategory === cat ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Auth actions */}
          <div className="pt-2 border-t border-neutral-100 flex flex-col gap-2">
            {user ? (
              <button
                onClick={() => {
                  setIsMyOrdersOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full bg-neutral-900 text-white py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider"
              >
                My Orders
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthModalMode('signup');
                  setIsAuthOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full bg-neutral-900 text-white py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider"
              >
                Sign Up Now (15% Off)
              </button>
            )}
            <button
              onClick={() => {
                setIsAdminOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className="w-full border border-neutral-300 text-neutral-800 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-neutral-600" />
              Admin Portal
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
