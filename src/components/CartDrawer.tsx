import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight, ShieldCheck } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout
}: CartDrawerProps) {
  if (!isOpen) return null;

  // Compute subtotal
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const freeShippingThreshold = 50000;
  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 5000;
  const grandTotal = subtotal + shippingFee;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="cart-drawer-root">
      {/* Background overlay with fade */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-brand-charcoal/60 backdrop-blur-xs transition-opacity"
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="w-screen max-w-md bg-white flex flex-col shadow-2xl border-l border-brand-border h-full"
          id="cart-drawer-container"
        >
          {/* Header of Drawer */}
          <div className="py-5 px-6 border-b border-brand-border flex items-center justify-between bg-[#1E4E36] text-white">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-gold fill-brand-gold" />
              <h2 className="font-display font-black text-lg uppercase tracking-tight">Your Fresh Basket</h2>
              <span className="bg-brand-gold text-brand-green font-mono text-[10px] uppercase font-black px-2 py-0.5 rounded-full">
                {cartItems.reduce((acc, item) => acc + item.quantity, 0)} Items
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/15 text-white transition-colors cursor-pointer"
              id="cart-drawer-close-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Core scrollable listings */}
          <div className="flex-1 overflow-y-auto py-5 px-6 divide-y divide-brand-border select-none">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#EEF6F2] flex items-center justify-center text-[#1E4E36]">
                  <ShoppingBag className="w-8 h-8 text-[#1E4E36]" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display font-black text-lg uppercase tracking-tight text-brand-charcoal">Basket Is Empty</h3>
                  <p className="text-xs text-brand-muted max-w-xs uppercase tracking-wide">
                    Add succulent mangoes, berries, or citrus fruits to fill your cart today!
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="bg-[#1E4E36] hover:bg-brand-green-light text-white text-[11px] font-black uppercase tracking-widest py-3 px-6 rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cartItems.map((item) => {
                const itemTotal = item.product.price * item.quantity;
                return (
                  <div key={item.product.id} className="py-4 flex gap-4 items-start" id={`cart-item-${item.product.id}`}>
                    {/* Item picture preview */}
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-brand-border flex-shrink-0 bg-brand-cream bg-cover">
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Quantitier description items and price */}
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between gap-2">
                        <h4 className="font-display font-semibold text-[#1C3224] text-sm uppercase tracking-tight leading-tight line-clamp-1">
                          {item.product.name}
                        </h4>
                        <span className="font-mono text-sm font-bold text-brand-charcoal">₦{itemTotal.toLocaleString()}</span>
                      </div>
                      <p className="text-[10px] text-brand-muted font-bold tracking-wider uppercase">Unit: {item.product.unit} (Sourced {item.product.origin})</p>

                      <div className="flex items-center justify-between pt-1">
                        {/* Incrementor and Decrementor */}
                        <div className="flex items-center border border-brand-border bg-[#FAF8F5] rounded-lg px-1 py-0.5">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            className="p-1 rounded text-brand-muted hover:text-brand-green cursor-pointer"
                            id={`drawer-qty-dec-${item.product.id}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono font-bold text-xs text-brand-charcoal">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => {
                              if (item.quantity < item.product.stock) {
                                onUpdateQuantity(item.product.id, item.quantity + 1);
                              }
                            }}
                            disabled={item.quantity >= item.product.stock}
                            className="p-1 rounded text-brand-muted hover:text-brand-green disabled:opacity-30 cursor-pointer"
                            id={`drawer-qty-inc-${item.product.id}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Trash deletion icon button */}
                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-brand-muted hover:text-brand-red p-1 cursor-pointer transition-colors"
                          title="Remove item"
                          id={`drawer-remove-item-${item.product.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Summary values billing segments */}
          {cartItems.length > 0 && (
            <div className="py-6 px-6 border-t border-brand-border bg-brand-cream/40 space-y-4">
              {/* Shipping progress bar notifier */}
              <div className="space-y-1.5 text-xs text-brand-muted font-medium">
                {subtotal < freeShippingThreshold ? (
                  <p>
                    Add <strong className="text-brand-green font-mono">₦{(freeShippingThreshold - subtotal).toLocaleString()}</strong> more to unlock <strong className="text-brand-green uppercase">Free Delivery!</strong>
                  </p>
                ) : (
                  <p className="text-brand-green font-bold flex items-center gap-1.5 uppercase">
                    🎉 Outstanding! Free Shipping Unlocked on this dispatch!
                  </p>
                )}
                <div className="w-full bg-brand-border h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-brand-green h-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Invoicing list */}
              <div className="space-y-2 text-xs font-semibold uppercase text-brand-charcoal">
                <div className="flex justify-between">
                  <span className="text-brand-muted">Items Subtotal</span>
                  <span className="font-mono text-sm">₦{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-brand-muted">Home Shipping Fee</span>
                  <span className="font-mono text-sm">
                    {shippingFee === 0 ? 'FREE' : `₦${shippingFee.toLocaleString()}`}
                  </span>
                </div>
                <div className="border-t border-brand-border pt-3 flex justify-between text-base font-black text-brand-green">
                  <span>Grand Total</span>
                  <span className="font-mono text-lg">₦{grandTotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Secure Trust logo details */}
              <div className="flex items-center justify-center gap-1.5 text-[9px] text-[#2C5E43] font-black uppercase tracking-widest bg-brand-green/5 py-1.5 rounded-lg">
                <ShieldCheck className="w-4 h-4 text-[#2C5E43]" />
                <span>Secure SSL Checkout Integration Active</span>
              </div>

              {/* Action Buttons */}
              <button
                onClick={onCheckout}
                className="w-full bg-[#1E4E36] hover:bg-brand-green-light text-white text-xs font-black uppercase tracking-widest py-4.5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md group"
                id="drawer-checkout-btn"
              >
                <span>Proceed To Secure Checkout</span>
                <ArrowRight className="w-4 h-4 text-brand-gold group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
