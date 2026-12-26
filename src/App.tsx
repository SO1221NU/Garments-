import React from 'react';
import { ShopProvider } from './context/ShopContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CategoryPills } from './components/CategoryPills';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AuthModal } from './components/AuthModal';
import { AdminPanel } from './components/AdminPanel';
import { MyOrdersModal } from './components/MyOrdersModal';
import { ShareStoreModal } from './components/ShareStoreModal';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <ErrorBoundary>
      <ShopProvider>
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-neutral-900 selection:bg-neutral-900 selection:text-white font-sans">
          {/* Navigation Bar with Visible Sign Up & Cart */}
          <Navbar />

          {/* Main Content Area */}
          <main className="flex-1">
            {/* Editorial Menswear Hero */}
            <Hero />

            {/* Curated Category Disciplines */}
            <CategoryPills />

            {/* Product Catalog with Filtering, Sorting & Quick Add */}
            <ProductCatalog />
          </main>

          {/* Brand Footer */}
          <Footer />

          {/* Interactive Overlays & Modals */}
          <ProductModal />
          <CartDrawer />
          <CheckoutModal />
          <AuthModal />
          <MyOrdersModal />
          <AdminPanel />
          <ShareStoreModal />
        </div>
      </ShopProvider>
    </ErrorBoundary>
  );
}
