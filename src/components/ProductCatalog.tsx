import React, { useState, useMemo } from 'react';
import { useShop } from '../context/ShopContext';
import { ProductCard } from './ProductCard';
import { ALL_CATEGORIES, ProductCategory } from '../types';
import { formatPrice } from '../utils/currency';
import { 
  SlidersHorizontal, 
  ArrowUpDown, 
  X, 
  RotateCcw, 
  Sparkles,
  Check
} from 'lucide-react';

export const ProductCatalog: React.FC = () => {
  const { 
    products, 
    selectedCategory, 
    setSelectedCategory, 
    searchQuery, 
    setSearchQuery 
  } = useShop();

  // Filters State
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'>('featured');
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<string | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceMax, setPriceMax] = useState<number>(30000);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Category filter
        if (selectedCategory !== 'All' && product.category !== selectedCategory) {
          return false;
        }
        // Search query
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchName = product.name.toLowerCase().includes(query);
          const matchCat = product.category.toLowerCase().includes(query);
          const matchDesc = product.description.toLowerCase().includes(query);
          if (!matchName && !matchCat && !matchDesc) return false;
        }
        // Size filter
        if (selectedSizeFilter && !product.sizes.includes(selectedSizeFilter)) {
          return false;
        }
        // In Stock only
        if (inStockOnly && product.stock <= 0) {
          return false;
        }
        // Price Max
        if (product.price > priceMax) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'newest') return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
        // Default featured: bestsellers first
        return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
      });
  }, [products, selectedCategory, searchQuery, selectedSizeFilter, inStockOnly, priceMax, sortBy]);

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSelectedSizeFilter(null);
    setInStockOnly(false);
    setPriceMax(30000);
    setSortBy('featured');
  };

  const hasActiveFilters = selectedCategory !== 'All' || searchQuery !== '' || selectedSizeFilter !== null || inStockOnly || priceMax < 30000;

  return (
    <section id="products-section" className="py-6 sm:py-12 px-2.5 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24">
      {/* Section Header with Category Title & Result Count */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 px-1.5 sm:px-0 pb-4 sm:pb-6 border-b border-neutral-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] sm:text-xs uppercase tracking-widest text-neutral-400 font-semibold">
              The Atelier Wardrobe
            </span>
            {selectedCategory !== 'All' && (
              <span className="text-xs text-neutral-400">/</span>
            )}
            {selectedCategory !== 'All' && (
              <span className="text-[11px] sm:text-xs uppercase tracking-widest text-neutral-900 font-bold">
                {selectedCategory}
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-3xl font-serif font-bold text-neutral-900 mt-1">
            {selectedCategory === 'All' ? 'All Menswear Garments' : `${selectedCategory} Collection`}
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Showing {filteredProducts.length} handcrafted garments
            {searchQuery && ` matching "${searchQuery}"`}
          </p>
        </div>

        {/* Filter / Sort Control Strip */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-800 shadow-xs"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-neutral-900" />
            )}
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-neutral-200 text-xs shadow-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500" />
            <span className="text-neutral-500 hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent font-semibold text-neutral-800 focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured Curations</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">New Arrivals</option>
            </select>
          </div>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <button
              onClick={resetAllFilters}
              className="flex items-center gap-1.5 px-3 py-2 text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Expandable Filter Tray */}
      {isFilterDrawerOpen && (
        <div className="my-6 p-5 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-5 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3">
            <span className="font-serif font-bold text-xs uppercase tracking-wider text-neutral-900">
              Refine Garment Selection
            </span>
            <button
              onClick={() => setIsFilterDrawerOpen(false)}
              className="text-neutral-400 hover:text-neutral-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            {/* Size Filter */}
            <div>
              <span className="font-semibold text-neutral-800 block mb-2">Filter by Size:</span>
              <div className="flex flex-wrap gap-1.5">
                {['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36', '40R', '42R'].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSizeFilter(selectedSizeFilter === sz ? null : sz)}
                    className={`px-2.5 py-1 rounded border transition-all ${
                      selectedSizeFilter === sz
                        ? 'bg-neutral-900 text-white border-neutral-900 font-bold'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Max Slider */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="font-semibold text-neutral-800">Maximum Price:</span>
                <span className="font-mono font-bold text-neutral-900">{formatPrice(priceMax)}</span>
              </div>
              <input
                type="range"
                min="1500"
                max="30000"
                step="500"
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
                className="w-full accent-neutral-900"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 mt-1">
                <span>{formatPrice(1500)}</span>
                <span>{formatPrice(15000)}</span>
                <span>{formatPrice(30000)}+</span>
              </div>
            </div>

            {/* In Stock & Availability */}
            <div className="space-y-3">
              <span className="font-semibold text-neutral-800 block mb-2">Availability:</span>
              <label className="flex items-center gap-2 cursor-pointer text-neutral-700">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-neutral-900"
                />
                <span>Ready to Ship (In Stock only)</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-neutral-50/50 rounded-2xl border border-dashed border-neutral-300 mt-6">
          <p className="font-serif text-lg font-semibold text-neutral-800">No items match your criteria</p>
          <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search keywords, clearing size restrictions, or switching categories.
          </p>
          <button
            onClick={resetAllFilters}
            className="mt-4 bg-neutral-900 text-white text-xs font-semibold px-6 py-2.5 rounded-full hover:bg-neutral-800 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-6 lg:gap-8 mt-4 sm:mt-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};
