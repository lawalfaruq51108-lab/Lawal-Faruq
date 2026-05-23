import React from 'react';
import { motion } from 'motion/react';
import { 
  ShoppingBag, 
  Heart, 
  Search, 
  PhoneCall, 
  LayoutDashboard, 
  Store, 
  Leaf, 
  Info,
  BadgePercent,
  Clock
} from 'lucide-react';
import { FruitCategory } from '../types';

interface HeaderProps {
  currentView: 'store' | 'admin' | 'orders';
  setView: (view: 'store' | 'admin' | 'orders') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  cartCount: number;
  cartTotal: number;
  wishlistCount: number;
  onCartClick: () => void;
  onWishlistClick: () => void;
}

export default function Header({
  currentView,
  setView,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  cartCount,
  cartTotal,
  wishlistCount,
  onCartClick,
  onWishlistClick
}: HeaderProps) {
  const categories: { label: string; value: string }[] = [
    { label: 'All Products', value: 'All' },
    { label: 'Fresh Citrus', value: 'Citrus' },
    { label: 'Golden Tropical', value: 'Tropical' },
    { label: 'Organic Berries', value: 'Berries' },
    { label: 'Farmed Greens', value: 'Produce' },
    { label: 'Premium Organic', value: 'Organic' },
  ];

  return (
    <header className="w-full flex flex-col z-40 bg-white" id="ecolive-header">
      {/* 1. Promotional Ticker / Banner Strip */}
      <div className="w-full bg-brand-green text-brand-gold py-2.5 px-6 flex justify-between items-center text-xs font-semibold tracking-wide border-b border-brand-green-light/20">
        <div className="flex items-center gap-2">
          <BadgePercent className="w-4 h-4 text-brand-gold animate-bounce" />
          <span>Special Offers Available! Get up to <strong className="text-white">40% Off</strong> Organic Berry baskets & Melons this week!</span>
        </div>
        <div className="hidden md:flex items-center gap-4 text-white/90 text-[11px] uppercase tracking-widest font-mono">
          <span>📅 Dispatch Active: 24/7 Delivery</span>
          <span className="text-brand-gold">|</span>
          <span>⭐ Rated 4.9/5 by Fruit Lovers</span>
        </div>
      </div>

      {/* 2. Primary Layout Contact & Badge Strip */}
      <div className="w-full border-b border-brand-border py-4 px-6 md:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Telephone Call Support */}
        <div className="flex items-center gap-2.5 text-brand-muted text-xs sm:text-sm font-medium">
          <div className="w-8 h-8 rounded-full bg-brand-green/5 text-brand-green flex items-center justify-center">
            <PhoneCall className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-brand-muted">Hotline Support</p>
            <p className="font-mono text-brand-charcoal font-bold tracking-tight">09041856373</p>
          </div>
        </div>

        {/* L.F.A fresh Brand Logo */}
        <div 
          onClick={() => { setView('store'); setSelectedCategory('All'); }}
          className="flex items-center gap-2 cursor-pointer group select-none py-1"
        >
          <div className="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-white shadow-sm group-hover:bg-brand-green-light transition-all duration-300">
            <Leaf className="w-5.5 h-5.5 text-brand-gold fill-brand-gold animate-pulse duration-1000" />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="font-display font-extrabold text-2xl tracking-tighter text-brand-green flex items-center gap-1">
              L.F.A<span className="text-brand-gold italic font-semibold text-lg">fresh</span>
            </h1>
            <p className="font-mono text-[9px] text-brand-muted uppercase tracking-[0.25em] -mt-1 font-bold">
              PREMIUM ORGANICS
            </p>
          </div>
        </div>

        {/* Wishlist, Cart & Admin Portals */}
        <div className="flex items-center gap-4">
          {/* Wishlist Badger */}
          <button 
            onClick={onWishlistClick}
            className="relative p-2 text-brand-muted hover:text-brand-red transition-all cursor-pointer"
            id="header-wishlist-trigger"
            title="View Wishlist"
          >
            <Heart className={`w-5.5 h-5.5 ${wishlistCount > 0 ? 'fill-brand-red text-brand-red' : ''}`} />
            {wishlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-brand-red text-white text-[9px] font-bold rounded-full w-4.5 h-4.5 flex items-center justify-center shadow-sm">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Interactive Shopping Cart Trigger */}
          <button 
            onClick={onCartClick}
            className="flex items-center gap-2.5 bg-brand-green hover:bg-brand-green-light text-white pl-3.5 pr-4 py-2 rounded-full transition-all cursor-pointer shadow-sm group"
            id="header-cart-trigger"
          >
            <div className="relative">
              <ShoppingBag className="w-4.5 h-4.5 text-brand-gold group-hover:scale-110 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-2.5 -right-2 bg-brand-gold text-brand-green text-[9px] font-extrabold rounded-full w-4 h-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <div className="text-left hidden xs:block">
              <p className="text-[8px] uppercase tracking-wider text-white/70 font-bold leading-none">Your Cart</p>
              <p className="font-mono text-xs font-bold leading-none text-brand-gold mt-0.5">₦{cartTotal.toLocaleString()}</p>
            </div>
          </button>

          {/* Interactive Past Purchases & Order Tracker Trigger */}
          <button 
            onClick={() => setView(currentView === 'orders' ? 'store' : 'orders')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full font-display text-xs font-bold transition-all cursor-pointer shadow-sm ${
              currentView === 'orders'
                ? 'bg-brand-gold text-brand-green border border-brand-gold/20'
                : 'bg-brand-cream text-brand-green hover:bg-brand-border border border-brand-green/10'
            }`}
            id="header-orders-trigger"
            title="Track past purchases & checkout history"
          >
            <Clock className="w-4 h-4" />
            <span>Track Orders</span>
          </button>

          <div className="w-px h-6 bg-brand-border"></div>

          {/* Swap layout View: Store vs Admin panel */}
          <button
            onClick={() => setView(currentView === 'store' ? 'admin' : 'store')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full font-display text-xs font-bold transition-all cursor-pointer shadow-sm ${
              currentView === 'admin'
                ? 'bg-brand-gold text-brand-green hover:bg-brand-gold/90'
                : 'bg-brand-cream text-brand-green hover:bg-brand-border border border-brand-green/10'
            }`}
            id="view-toggle-btn"
          >
            {currentView === 'admin' ? (
              <>
                <Store className="w-4 h-4 text-brand-green" />
                <span>Visit Store</span>
              </>
            ) : (
              <>
                <LayoutDashboard className="w-4 h-4 text-brand-green" />
                <span>Seller Desk</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3. Category Bar & Search Field (Only displayed in Frontend Mode) */}
      {currentView === 'store' && (
        <div className="w-full bg-brand-cream/60 border-b border-brand-border px-6 md:px-12 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Group Category Tabs */}
          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`py-1.5 px-3.5 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all duration-300 cursor-pointer ${
                  selectedCategory === cat.value
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'bg-white text-brand-muted hover:text-brand-green hover:bg-brand-green/5'
                }`}
                id={`cat-tab-${cat.value}`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Instant Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-brand-muted" />
            <input 
              type="text"
              placeholder="SEARCH SECURE FRESH FRUITS..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs text-brand-charcoal bg-white border border-brand-border focus:border-brand-green rounded-full py-2.5 pl-10 pr-4 focus:outline-none transition-all placeholder:text-brand-muted/50 font-medium whitespace-nowrap tracking-wide uppercase shadow-inner"
              id="global-search-input"
            />
          </div>
        </div>
      )}
    </header>
  );
}
