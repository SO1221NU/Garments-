import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { ALL_CATEGORIES } from '../types';
import { Sparkles, ArrowRight, ShieldCheck, Mail, Check } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setSelectedCategory, setIsAuthOpen, setAuthModalMode, setIsAdminOpen } = useShop();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setIsSubscribed(true);
    setNewsletterEmail('');
    setTimeout(() => setIsSubscribed(false), 4000);
  };

  return (
    <footer className="bg-[#111111] text-white border-t border-neutral-800">
      {/* Newsletter Strip */}
      <div className="border-b border-neutral-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-amber-300 font-semibold block mb-1">
                Atelier Society
              </span>
              <h3 className="font-serif text-2xl font-bold tracking-tight text-white">
                Receive Private Capsule Invitations & 15% Off
              </h3>
              <p className="text-xs text-neutral-400 mt-1 max-w-md">
                Subscribers gain priority access to limited edition drops, seasonal lookbooks, and private previews.
              </p>
            </div>

            {/* Newsletter Input Form */}
            <form onSubmit={handleSubscribe} className="w-full md:w-auto flex-1 max-w-md">
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  className="w-full bg-neutral-900 border border-neutral-700 text-xs px-4 py-3 rounded-full text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-300"
                />
                <button
                  type="submit"
                  className="bg-white text-neutral-900 hover:bg-neutral-200 text-xs font-semibold uppercase tracking-widest px-6 py-3 rounded-full shrink-0 transition-colors flex items-center gap-1.5"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {isSubscribed && (
                <p className="text-xs text-emerald-400 flex items-center gap-1 mt-2">
                  <Check className="w-3.5 h-3.5" /> Welcome to Atelier Society. Your 15% code is ATELIER15.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Categories Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 text-xs">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="space-y-1">
              <span className="tracking-[0.25em] text-2xl font-bold font-serif uppercase text-white">
                ATELIER HOMME
              </span>
              <p className="text-[11px] tracking-[0.3em] uppercase text-neutral-400">
                Haute Confection • Established 2026
              </p>
            </div>
            <p className="text-neutral-400 leading-relaxed max-w-sm">
              Contemporary menswear engineered from finest natural fibers: Normandy flax linen, Japanese Okayama selvedge denim, and Super 150s Australian wool.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setIsAdminOpen(true)}
                className="text-[11px] text-neutral-500 hover:text-amber-300 flex items-center gap-1.5 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Management Portal</span>
              </button>
            </div>
          </div>

          {/* Categories Col 1 */}
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-white mb-4">
              Disciplines I
            </h4>
            <ul className="space-y-2.5 text-neutral-400">
              {ALL_CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => {
                      setSelectedCategory(cat);
                      window.scrollTo({ top: 500, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories Col 2 */}
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-white mb-4">
              Disciplines II
            </h4>
            <ul className="space-y-2.5 text-neutral-400">
              {ALL_CATEGORIES.slice(6).map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => {
                      setSelectedCategory(cat);
                      window.scrollTo({ top: 500, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-white mb-4">
              Concierge
            </h4>
            <ul className="space-y-2.5 text-neutral-400">
              <li>
                <button
                  onClick={() => {
                    setAuthModalMode('signup');
                    setIsAuthOpen(true);
                  }}
                  className="hover:text-white transition-colors font-medium text-amber-200"
                >
                  Sign Up for Membership
                </button>
              </li>
              <li><span className="hover:text-white cursor-pointer">Complimentary Exchanges</span></li>
              <li><span className="hover:text-white cursor-pointer">Bespoke Fitting Services</span></li>
              <li><span className="hover:text-white cursor-pointer">Sustainable Fabric Sourcing</span></li>
              <li><span className="hover:text-white cursor-pointer">Worldwide Express Tracking</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="mt-12 pt-8 border-t border-neutral-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
          <p>© 2026 Atelier Homme Menswear Corp. All rights reserved.</p>
          
          <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] text-neutral-400">
            <span className="font-semibold text-neutral-300">Accepted in India:</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 font-mono text-amber-300">UPI / QR</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 font-mono">GPay</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 font-mono">PhonePe</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 font-mono">Paytm</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 font-mono">Net Banking (50+ Banks)</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 font-mono">RuPay / Cards</span>
          </div>

          <div className="flex items-center gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Garment Care Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
