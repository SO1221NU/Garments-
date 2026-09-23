import React from 'react';
import { useShop } from '../context/ShopContext';
import { ALL_CATEGORIES, ProductCategory } from '../types';
import { 
  Sparkles, 
  Shirt, 
  Briefcase, 
  Compass, 
  Moon, 
  CloudSnow, 
  Sun, 
  Dumbbell, 
  Layers, 
  Crown, 
  Coffee,
  Flame
} from 'lucide-react';

const CATEGORY_ICONS: Record<ProductCategory, React.ReactNode> = {
  'Casual': <Shirt className="w-3.5 h-3.5" />,
  'Street Style': <Flame className="w-3.5 h-3.5" />,
  'Smart Casual': <Sparkles className="w-3.5 h-3.5" />,
  'Office': <Briefcase className="w-3.5 h-3.5" />,
  'Travel': <Compass className="w-3.5 h-3.5" />,
  'Date Night': <Moon className="w-3.5 h-3.5" />,
  'Winter': <CloudSnow className="w-3.5 h-3.5" />,
  'Summer': <Sun className="w-3.5 h-3.5" />,
  'Gym': <Dumbbell className="w-3.5 h-3.5" />,
  'Denim': <Layers className="w-3.5 h-3.5" />,
  'Formal': <Crown className="w-3.5 h-3.5" />,
  'Everyday': <Coffee className="w-3.5 h-3.5" />
};

export const CategoryPills: React.FC = () => {
  const { selectedCategory, setSelectedCategory, products } = useShop();

  // Calculate count for each category
  const getCategoryCount = (category: ProductCategory | 'All') => {
    if (category === 'All') return products.length;
    return products.filter((p) => p.category === category).length;
  };

  return (
    <section className="py-8 bg-neutral-50/70 border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-serif font-semibold text-neutral-900 tracking-tight">
              Curated Collections
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Select an aesthetic discipline to narrow your wardrobe exploration
            </p>
          </div>

          <button
            onClick={() => setSelectedCategory('All')}
            className={`text-xs font-semibold uppercase tracking-wider transition-colors ${
              selectedCategory === 'All' ? 'text-neutral-900 underline' : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Show All ({products.length})
          </button>
        </div>

        {/* Categories Horizontal Scroll */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-neutral-300">
          <button
            id="pill-cat-all"
            onClick={() => setSelectedCategory('All')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              selectedCategory === 'All'
                ? 'bg-neutral-900 text-white shadow-md'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <span>All Items</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              selectedCategory === 'All' ? 'bg-neutral-700 text-white' : 'bg-neutral-100 text-neutral-500'
            }`}>
              {getCategoryCount('All')}
            </span>
          </button>

          {ALL_CATEGORIES.map((cat) => {
            const count = getCategoryCount(cat);
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                id={`pill-cat-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSelectedCategory(cat)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-neutral-900 text-white shadow-md'
                    : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
                }`}
              >
                <span className={isSelected ? 'text-amber-300' : 'text-neutral-500'}>
                  {CATEGORY_ICONS[cat]}
                </span>
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isSelected ? 'bg-neutral-700 text-white' : 'bg-neutral-100 text-neutral-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
