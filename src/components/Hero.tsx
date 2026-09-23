import React from 'react';
import { useShop } from '../context/ShopContext';
import { ArrowRight, Sparkles, Shield, Truck, RefreshCw } from 'lucide-react';

export const Hero: React.FC = () => {
  const { setSelectedCategory, setIsAuthOpen, setAuthModalMode, user } = useShop();

  return (
    <section className="relative overflow-hidden bg-[#121212] text-white">
      {/* Background Editorial Image with refined gradient overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?auto=format&fit=crop&w=2000&q=85"
          alt="Men's Luxury Fashion Lookbook"
          className="w-full h-full object-cover object-center opacity-45 scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
        <div className="max-w-2xl space-y-6">
          {/* Subtle Tagline */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs uppercase tracking-[0.2em] font-medium text-neutral-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Autumn / Winter Capsule Edition</span>
          </div>

          {/* Main Display Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light tracking-tight text-white leading-[1.1]">
            Elevated Essentials for the <span className="italic font-normal font-serif text-amber-200">Modern Man</span>
          </h1>

          <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-lg font-light">
            Meticulously engineered garments, from raw selvedge denim to Super 150s tailored evening wear. Curated across 12 signature styling disciplines.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              id="hero-explore-collection-btn"
              onClick={() => {
                const el = document.getElementById('products-section');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-white text-neutral-900 hover:bg-neutral-100 font-semibold px-6 py-3.5 rounded-full text-xs uppercase tracking-widest transition-all duration-200 flex items-center gap-2 shadow-lg shadow-black/20 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {!user && (
              <button
                id="hero-signup-cta-btn"
                onClick={() => {
                  setAuthModalMode('signup');
                  setIsAuthOpen(true);
                }}
                className="bg-neutral-800/80 hover:bg-neutral-800 text-white font-medium px-6 py-3.5 rounded-full text-xs uppercase tracking-widest border border-white/20 backdrop-blur-sm transition-all duration-200 hover:border-white/50"
              >
                Sign Up • Get 15% Off
              </button>
            )}
          </div>

          {/* Quick Category Jump Badges */}
          <div className="pt-6 border-t border-white/15">
            <span className="text-[11px] uppercase tracking-widest text-neutral-400 block mb-3 font-semibold">
              Trending Categories:
            </span>
            <div className="flex flex-wrap gap-2">
              {['Smart Casual', 'Street Style', 'Formal', 'Winter', 'Denim'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat as any);
                    const el = document.getElementById('products-section');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-neutral-200 border border-white/10 transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Value Proposition Strip */}
      <div className="relative z-10 border-t border-white/10 bg-black/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 text-xs text-neutral-300">
              <Truck className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Complimentary express delivery in India over ₹2,999 • UPI & Net Banking</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-3 text-xs text-neutral-300">
              <RefreshCw className="w-4 h-4 text-amber-300 shrink-0" />
              <span>30-Day effortless exchanges & complimentary home pickup</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-3 text-xs text-neutral-300">
              <Shield className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Crafted from certified sustainable European & Japanese mills</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
