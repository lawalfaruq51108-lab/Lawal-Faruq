import React from 'react';
import { motion } from 'motion/react';
import { ShoppingCart, Star, Heart, Flame } from 'lucide-react';
import { Fruit } from '../types';

interface FruitCardProps {
  key?: string;
  fruit: Fruit;
  isWishlisted: boolean;
  onAddToCart: () => void;
  onToggleWishlist: () => void;
  onClick: () => void;
}

export default function FruitCard({
  fruit,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
  onClick
}: FruitCardProps) {
  // Compute prices
  const hasDiscount = fruit.discount && fruit.discount > 0;
  const originalPrice = fruit.originalPrice || (hasDiscount ? Number((fruit.price / (1 - (fruit.discount || 0) / 100)).toFixed(2)) : undefined);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl border border-brand-border overflow-hidden select-none flex flex-col justify-between group shadow-sm hover:shadow-md transition-shadow cursor-pointer"
      id={`fruit-card-${fruit.id}`}
    >
      {/* Product Image and Overlay Tools */}
      <div className="relative aspect-[4/3] w-full bg-[#FAF8F5] overflow-hidden">
        {/* Banner Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          {hasDiscount && (
            <span className="bg-brand-red text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm">
              -{fruit.discount}% Off
            </span>
          )}
          {fruit.isBestSeller && (
            <span className="bg-brand-green text-brand-gold text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm flex items-center gap-1">
              <Flame className="w-3 h-3 fill-brand-gold text-brand-gold animate-pulse" />
              Best Seller
            </span>
          )}
          {fruit.stock === 0 && (
            <span className="bg-brand-charcoal text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm">
              Out of stock
            </span>
          )}
        </div>

        {/* Wishlist Add Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist();
          }}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full border border-brand-border/10 backdrop-blur-md shadow-sm transition-all cursor-pointer ${
            isWishlisted 
              ? 'bg-brand-red text-white hover:bg-brand-red/90' 
              : 'bg-white/80 text-brand-muted hover:text-brand-red'
          }`}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          id={`wishlist-btn-${fruit.id}`}
        >
          <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Full Image */}
        <img
          src={fruit.imageUrl}
          alt={fruit.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
          onClick={onClick}
        />
      </div>

      {/* Description Content Section */}
      <div className="p-5 flex-grow flex flex-col justify-between bg-white" onClick={onClick}>
        <div className="space-y-1.5">
          {/* Category Label */}
          <span className="text-[10px] font-mono text-brand-muted uppercase tracking-[0.2em] block font-bold">
            {fruit.category} Produce
          </span>

          {/* Product Title */}
          <h3 className="font-display font-bold text-[#1C3224] text-lg leading-tight uppercase tracking-tight group-hover:text-brand-green transition-colors">
            {fruit.name}
          </h3>

          {/* Unit Scale Indicator */}
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-muted">
            <span className="bg-brand-cream border border-brand-border/60 px-2 py-0.5 rounded-md text-[10px]">
              Unit: {fruit.unit}
            </span>
            <span>•</span>
            <span className={fruit.stock > 0 ? 'text-brand-green' : 'text-brand-red'}>
              {fruit.stock > 0 ? `${fruit.stock} in stock` : 'Restocking soon'}
            </span>
          </div>

          {/* Brief teaser description */}
          <p className="text-xs text-brand-muted leading-relaxed line-clamp-2 pt-1 font-normal">
            {fruit.description}
          </p>
        </div>

        {/* Purchase Pricing & Direct Add Footer */}
        <div className="flex items-center justify-between pt-5 border-t border-brand-border mt-4">
          <div className="space-y-0.5">
            {hasDiscount && originalPrice && (
              <span className="font-mono text-xs text-brand-muted line-through">
                ₦{originalPrice.toLocaleString()}
              </span>
            )}
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-xl font-bold text-[#1C3224] tracking-tight">
                ₦{fruit.price.toLocaleString()}
              </span>
              <span className="text-[10px] text-brand-muted font-bold lowercase">
                /{fruit.unit.replace(/[\d ]/g, '') || 'unit'}
              </span>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              if (fruit.stock > 0) onAddToCart();
            }}
            disabled={fruit.stock === 0}
            className={`flex items-center justify-center p-3 rounded-xl transition-all shadow-sm cursor-pointer ${
              fruit.stock === 0
                ? 'bg-brand-border text-brand-muted cursor-not-allowed'
                : 'bg-brand-green hover:bg-brand-green-light text-brand-gold group-hover:scale-105'
            }`}
            id={`add-cart-icon-${fruit.id}`}
            title="Add to Cart"
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
