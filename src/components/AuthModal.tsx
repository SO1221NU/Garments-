import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { X, Sparkles, Shield, User, Mail, Lock, ArrowRight } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    isAuthOpen,
    setIsAuthOpen,
    authModalMode,
    setAuthModalMode,
    signUp,
    signIn
  } = useShop();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [optInNewsletter, setOptInNewsletter] = useState(true);

  if (!isAuthOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authModalMode === 'signup') {
      signUp(fullName || 'Julian Montgomery', email || 'julian.m@example.com');
    } else {
      signIn(email || 'julian.m@example.com');
    }
  };

  const handleQuickDemoFill = () => {
    setFullName('Marcus Sterling');
    setEmail('marcus.sterling@atelier.com');
    setPassword('menswear2026');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scaleIn my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setIsAuthOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-800 transition-colors z-10"
          aria-label="Close auth dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Hero Banner */}
        <div className="bg-neutral-900 text-white p-6 text-center relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-semibold uppercase tracking-widest text-amber-200 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Atelier Society Privileges</span>
          </div>

          <h3 className="font-serif text-2xl font-bold tracking-tight">
            {authModalMode === 'signup' ? 'Create Your Account' : 'Welcome Back'}
          </h3>
          <p className="text-xs text-neutral-300 mt-1 max-w-xs mx-auto">
            {authModalMode === 'signup'
              ? 'Join our private circle to unlock 15% off your first capsule order and express concierge service.'
              : 'Sign in to access your order history, saved sizing, and curated preferences.'}
          </p>
        </div>

        {/* Tabs: Sign Up vs Sign In */}
        <div className="flex border-b border-neutral-200 text-xs font-semibold uppercase tracking-wider">
          <button
            id="auth-tab-signup"
            onClick={() => setAuthModalMode('signup')}
            className={`flex-1 py-3 text-center border-b-2 transition-all ${
              authModalMode === 'signup'
                ? 'border-neutral-900 text-neutral-900 bg-neutral-50'
                : 'border-transparent text-neutral-400 hover:text-neutral-700'
            }`}
          >
            Sign Up
          </button>
          <button
            id="auth-tab-signin"
            onClick={() => setAuthModalMode('signin')}
            className={`flex-1 py-3 text-center border-b-2 transition-all ${
              authModalMode === 'signin'
                ? 'border-neutral-900 text-neutral-900 bg-neutral-50'
                : 'border-transparent text-neutral-400 hover:text-neutral-700'
            }`}
          >
            Sign In
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {authModalMode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-fullname-input"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Julian Montgomery"
                  className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="auth-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="auth-password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          {authModalMode === 'signup' && (
            <label className="flex items-start gap-2 text-xs text-neutral-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={optInNewsletter}
                onChange={(e) => setOptInNewsletter(e.target.checked)}
                className="mt-0.5 rounded text-neutral-900"
              />
              <span>Subscribe to private drop alerts & receive your 15% promotional voucher immediately.</span>
            </label>
          )}

          {/* Submit Button */}
          <button
            id="auth-submit-btn"
            type="submit"
            className="w-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-widest py-3.5 rounded-full flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
          >
            <span>{authModalMode === 'signup' ? 'Create My Account' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Demo Fill Helper */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={handleQuickDemoFill}
              className="text-[11px] text-neutral-500 hover:text-neutral-900 underline"
            >
              Fill with Demo Credentials
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
