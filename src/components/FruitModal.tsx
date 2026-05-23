import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Star, Plus, Minus, Check, MapPin, Sparkles, Scale, Percent } from 'lucide-react';
import { Fruit } from '../types';

interface FruitModalProps {
  fruit: Fruit | null;
  onClose: () => void;
  onAddToCart: (quantity: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
}

export default function FruitModal({
  fruit,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist
}: FruitModalProps) {
  if (!fruit) return null;

  const [quantity, setQuantity] = useState(1);

  const handleIncrement = () => {
    if (quantity < fruit.stock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddWithQty = () => {
    onAddToCart(quantity);
    onClose();
  };

  const hasDiscount = fruit.discount && fruit.discount > 0;
  const originalPrice = fruit.originalPrice || (hasDiscount ? Number((fruit.price / (1 - (fruit.discount || 0) / 100)).toFixed(2)) : undefined);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" id="fruit-modal-overlay">
      {/* Blurred overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-brand-charcoal/60 backdrop-blur-sm"
      />

      {/* Modal Card content wrapper */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className="relative bg-white rounded-3xl overflow-hidden shadow-2xl max-w-4xl w-full z-10 border border-brand-border flex flex-col md:flex-row max-h-[90vh] md:max-h-auto overflow-y-auto md:overflow-visible"
        id="fruit-modal-container"
      >
        {/* Close Button absolute placed */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-white/80 backdrop-blur-md border border-brand-border hover:bg-brand-red hover:text-white text-brand-charcoal transition-all cursor-pointer shadow-sm"
          id="fruit-modal-close-btn"
        >
          <X className="w-4 h-4" />
        </button>

        {/* 1. Left Graphic Panel with High Resolution Fruit Pic */}
        <div className="w-full md:w-1/2 relative bg-brand-cream aspect-video md:aspect-auto min-h-[300px] md:min-h-[480px]">
          <picture className="w-full h-full block">
            <img
              src={fruit.imageUrl}
              alt={fruit.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

          {/* Sourcing Location info card */}
          <div className="absolute bottom-6 left-6 right-6 space-y-1 text-white">
            <div className="flex items-center gap-1.5 text-xs text-brand-gold font-bold uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5" />
              <span>Sourced Region</span>
            </div>
            <h4 className="font-display font-black text-xl tracking-tight uppercase">
              {fruit.origin}
            </h4>
          </div>

          {/* Discount Tag floating */}
          {hasDiscount && (
            <div className="absolute top-6 left-6 bg-brand-red text-white py-1.5 px-3.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg flex items-center gap-1">
              <Percent className="w-3.5 h-3.5 animate-pulse" />
              <span>{fruit.discount}% Off Season Deal</span>
            </div>
          )}
        </div>

        {/* 2. Right Description & Selection Multiplier Panel */}
        <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            {/* Header segment with name & specs */}
            <div className="space-y-1.5">
              <span className="font-mono text-[10px] text-brand-muted uppercase tracking-[0.2em] font-bold block">
                {fruit.category} Produce Group
              </span>
              <h2 className="font-display font-extrabold text-[#112A1D] text-2xl sm:text-3xl uppercase leading-tight tracking-tight">
                {fruit.name}
              </h2>

              {/* Stars ratings and counters */}
              <div className="flex items-center gap-2 pt-1">
                <div className="flex items-center text-brand-gold">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(fruit.rating) 
                          ? 'fill-brand-gold text-brand-gold' 
                          : 'text-brand-border'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-brand-charcoal font-mono">
                  {fruit.rating} ({fruit.reviewsCount} customer reviews)
                </span>
              </div>
            </div>

            {/* Narrative Case Profile */}
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#112A1D] uppercase tracking-wider">Product Backstory & Grade</p>
              <p className="text-xs text-brand-muted leading-relaxed uppercase tracking-wide">
                {fruit.longDescription}
              </p>
            </div>

            {/* Nutritional Index Layout in grid format */}
            {fruit.nutrition && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1 text-brand-green">
                  <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-green">Health & Vitality Metrics (Per 100g)</span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono font-bold uppercase">
                  <div className="bg-[#EEF6F2] p-2rounded border border-brand-green/5 text-brand-green">
                    <p className="text-[8px] text-brand-muted leading-none">Calories</p>
                    <p className="text-sm mt-1">{fruit.calories || 120} kcal</p>
                  </div>
                  <div className="bg-[#EEF6F2] p-2 rounded border border-brand-green/5 text-brand-green">
                    <p className="text-[8px] text-brand-muted leading-none">Carbs</p>
                    <p className="text-sm mt-1">{fruit.nutrition.carbs}</p>
                  </div>
                  <div className="bg-[#EEF6F2] p-2 rounded border border-brand-green/5 text-brand-green">
                    <p className="text-[8px] text-brand-muted leading-none">Water Ratio</p>
                    <p className="text-sm mt-1">{fruit.nutrition.water}</p>
                  </div>
                  <div className="bg-[#EEF6F2] p-2 rounded border border-brand-green/5 text-brand-green">
                    <p className="text-[8px] text-brand-muted leading-none">Vitamin C</p>
                    <p className="text-sm mt-1">{fruit.nutrition.vitaminC}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Core Benefits checks */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-muted block">Direct Medical & Dietary Benefits</span>
              <div className="grid grid-cols-1 gap-2">
                {fruit.benefits.map((ben, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <div className="w-4 h-4 rounded bg-brand-green/10 text-brand-green flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-brand-green stroke-[3px]" />
                    </div>
                    <span className="text-brand-charcoal font-medium uppercase tracking-wide text-[11px] leading-tight">{ben}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Pricing multiplier, quantity controls, and Cart additions footer */}
          <div className="pt-6 border-t border-brand-border mt-6">
            {/* Display pricing */}
            <div className="flex items-center justify-between pb-4">
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#112A1D]/60">Purchase price</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl font-black text-brand-green">
                    ₦{fruit.price.toLocaleString()}
                  </span>
                  <span className="text-xs text-brand-muted font-bold block">
                    /{fruit.unit}
                  </span>
                  {hasDiscount && originalPrice && (
                    <span className="font-mono text-xs text-brand-muted line-through ml-2">
                      ₦{originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              {/* Stock Warning details */}
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#112A1D]/60 block">Availability</span>
                {fruit.stock > 0 ? (
                  <span className="text-xs font-bold text-brand-green uppercase tracking-wide bg-brand-green/5 px-2.5 py-1 rounded inline-block">
                    {fruit.stock} Items left in inventory
                  </span>
                ) : (
                  <span className="text-xs font-bold text-brand-red uppercase tracking-wide bg-brand-red/5 px-2.5 py-1 rounded inline-block">
                    Sold Out
                  </span>
                )}
              </div>
            </div>

            {/* Shopping quantitier increment button and Add trigger */}
            <div className="flex gap-4">
              <div className="flex items-center border border-brand-border bg-[#FAF8F5] rounded-xl px-2 h-12">
                <button
                  onClick={handleDecrement}
                  disabled={quantity <= 1 || fruit.stock === 0}
                  className="p-1.5 rounded-lg text-brand-muted hover:text-brand-green disabled:opacity-35 cursor-pointer"
                  id="modal-qty-dec"
                >
                  <Minus className="w-4.5 h-4.5" />
                </button>
                <span className="w-10 text-center font-mono font-bold text-sm text-brand-charcoal">
                  {quantity}
                </span>
                <button
                  onClick={handleIncrement}
                  disabled={quantity >= fruit.stock || fruit.stock === 0}
                  className="p-1.5 rounded-lg text-brand-muted hover:text-brand-green disabled:opacity-35 cursor-pointer"
                  id="modal-qty-inc"
                >
                  <Plus className="w-4.5 h-4.5" />
                </button>
              </div>

              <button
                onClick={handleAddWithQty}
                disabled={fruit.stock === 0}
                className={`flex-grow h-12 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer shadow-sm ${
                  fruit.stock === 0
                    ? 'bg-brand-border text-brand-muted cursor-not-allowed'
                    : 'bg-brand-green hover:bg-brand-green-light text-white'
                }`}
                id="modal-add-to-cart-submit"
              >
                Add {quantity} {quantity > 1 ? 'Units' : 'Unit'} To Basket — ₦{(fruit.price * quantity).toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
