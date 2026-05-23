import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, ShieldCheck, CreditCard, ShoppingBag, Landmark, ArrowLeft, Receipt } from 'lucide-react';
import { CartItem, Order } from '../types';
import { db } from '../lib/db';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onOrderSuccess: (placedOrder: Order) => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  onOrderSuccess
}: CheckoutModalProps) {
  if (!isOpen) return null;

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    zip: '',
    notes: '',
    paymentMethod: 'card' as 'card' | 'cod' | 'bank'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const freeShippingThreshold = 50000;
  const shippingFee = subtotal >= freeShippingThreshold ? 0 : 5000;
  const total = subtotal + shippingFee;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.street || !form.city) {
      alert('Please fill out all required shipping fields.');
      return;
    }

    setIsSubmitting(true);

    // Simulate database deployment
    setTimeout(() => {
      const orderItems = cartItems.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        quantity: item.quantity,
        priceOnOrder: item.product.price
      }));

      const newOrder = db.addOrder({
        customerName: form.name,
        customerEmail: form.email,
        phoneNumber: form.phone,
        deliveryAddress: `${form.street}, ${form.city}, ${form.zip}`,
        notes: form.notes || undefined,
        items: orderItems,
        subtotal,
        shippingFee,
        total
      });

      setIsSubmitting(false);
      setSuccessOrder(newOrder);
      onOrderSuccess(newOrder);
    }, 1200); // realistic payment gateway dispatch latency
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" id="checkout-overlay">
      {/* Blurred background */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-brand-charcoal/60 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 15 }}
        className="relative bg-white rounded-3xl overflow-hidden shadow-2xl max-w-4xl w-full z-10 border border-brand-border flex flex-col md:flex-row max-h-[90vh]"
        id="checkout-modal-container"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-white/80 backdrop-blur-md border border-brand-border hover:bg-brand-red hover:text-white text-brand-charcoal transition-all cursor-pointer shadow-sm"
          id="checkout-close-btn"
        >
          <X className="w-4 h-4" />
        </button>

        {/* ORDER SUCCESS INVOICE VIEW */}
        <AnimatePresence mode="wait">
          {successOrder ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full p-6 md:p-12 text-center space-y-8 overflow-y-auto"
              id="checkout-success-view"
            >
              <div className="space-y-3">
                <div className="w-16 h-16 bg-brand-green/10 text-brand-green rounded-full flex items-center justify-center mx-auto mb-2">
                  <CheckCircle className="w-10 h-10 animate-scale-up" />
                </div>
                <h2 className="font-display font-black text-2xl md:text-3xl text-brand-green uppercase tracking-tight">Order Placed Successfully!</h2>
                <p className="text-xs text-brand-muted max-w-lg mx-auto uppercase tracking-wider">
                  Sourcing has commenced! Your premium hand-picked fresh fruits are being selected from our eco-orchards and prepared for speedy delivery.
                </p>
              </div>

              {/* Order Invoice sheet */}
              <div className="bg-brand-cream border border-brand-border rounded-2xl p-6 text-left max-w-xl mx-auto space-y-5 shadow-inner">
                <div className="flex justify-between items-center border-b border-brand-border pb-3.5">
                  <div>
                    <span className="text-[10px] font-mono text-brand-muted uppercase tracking-wider block font-bold">Invoiced Order</span>
                    <strong className="font-mono text-xs text-brand-green font-black">{successOrder.id}</strong>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-brand-muted uppercase tracking-wider block font-bold">Estimated Dispatch</span>
                    <strong className="text-xs text-brand-charcoal uppercase font-bold tracking-wide">Within 2 Hours</strong>
                  </div>
                </div>

                {/* Delivery details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold uppercase text-brand-charcoal border-b border-brand-border pb-4">
                  <div>
                    <span className="text-[9px] text-brand-muted block font-bold pb-0.5">Delivery Location</span>
                    <p className="font-medium text-brand-charcoal">{successOrder.deliveryAddress}</p>
                  </div>
                  <div>
                    <span className="text-[9px] text-brand-muted block font-bold pb-0.5">Recipients Info</span>
                    <p className="font-medium text-brand-charcoal">{successOrder.customerName}</p>
                    <p className="font-mono text-brand-muted lowercase text-[11px] font-normal leading-relaxed">{successOrder.customerEmail} | {successOrder.phoneNumber}</p>
                  </div>
                </div>

                {/* Purchased items catalog list */}
                <div className="space-y-2 border-b border-brand-border pb-4 max-h-[140px] overflow-y-auto pr-1">
                  <span className="text-[9px] text-brand-muted block font-extrabold uppercase tracking-widest pb-1">Items Dispatched</span>
                  {successOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-xs font-semibold uppercase tracking-wide">
                      <span className="text-brand-charcoal leading-relaxed">
                        {it.name} <strong className="font-mono text-brand-green">x{it.quantity}</strong>
                      </span>
                      <span className="font-mono text-brand-muted">₦{(it.priceOnOrder * it.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                {/* Grand Subtotals */}
                <div className="text-xs font-semibold uppercase text-brand-charcoal space-y-1.5 pt-1">
                  <div className="flex justify-between text-brand-muted">
                    <span>Products Subtotal</span>
                    <span className="font-mono">₦{successOrder.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-brand-muted">
                    <span>Express Shipping Courier</span>
                    <span className="font-mono">{successOrder.shippingFee === 0 ? 'FREE' : `₦${successOrder.shippingFee.toLocaleString()}`}</span>
                  </div>
                  <div className="flex justify-between pt-2.5 text-base font-black text-brand-green border-t border-brand-border">
                    <span>Billing Paid</span>
                    <span className="font-mono text-lg">₦{successOrder.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={onClose}
                  className="bg-[#1E4E36] hover:bg-brand-green-light text-white text-xs font-black uppercase tracking-widest py-4 px-8 rounded-xl transition-all cursor-pointer shadow-md"
                >
                  Continue Browsing Fresh Produce
                </button>
              </div>
            </motion.div>
          ) : (
            <>
              {/* 1. Left Invoice List Preview */}
              <div className="w-full md:w-5/12 bg-brand-cream p-6 md:p-8 flex flex-col justify-between border-r border-brand-border overflow-y-auto">
                <div className="space-y-5">
                  <div className="flex items-center gap-2 pb-3 border-b border-brand-border select-none">
                    <ShoppingBag className="w-5 h-5 text-brand-green" />
                    <h3 className="font-display font-extrabold text-[#112A1D] text-lg uppercase tracking-tight">Your Order Checkout</h3>
                  </div>

                  {/* Items scroll list */}
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                    {cartItems.map((item) => (
                      <div key={item.product.id} className="flex items-center gap-3 justify-between text-xs uppercase tracking-wide">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-lg overflow-hidden border border-brand-border flex-shrink-0 bg-white">
                            <img src={item.product.imageUrl} alt={item.product.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <h4 className="font-display font-semibold text-brand-charcoal line-clamp-1 max-w-[130px]">{item.product.name}</h4>
                            <p className="text-[10px] text-brand-muted font-bold font-mono">Qty: {item.quantity} x ₦{item.product.price.toLocaleString()}</p>
                          </div>
                        </div>
                        <span className="font-mono text-brand-charcoal font-bold">₦{(item.product.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Totals panel */}
                <div className="border-t border-brand-border pt-6 mt-6 space-y-2.5 text-xs font-semibold uppercase text-brand-charcoal">
                  <div className="flex justify-between text-brand-muted">
                    <span>Standard Subtotal</span>
                    <span className="font-mono">₦{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-brand-muted">
                    <span>Express Logistics</span>
                    <span className="font-mono">{shippingFee === 0 ? 'FREE' : `₦${shippingFee.toLocaleString()}`}</span>
                  </div>
                  <div className="border-t border-brand-border/60 pt-3.5 flex justify-between text-base font-black text-brand-green">
                    <span>Estimated Total</span>
                    <span className="font-mono text-lg font-black">₦{total.toLocaleString()}</span>
                  </div>

                  {/* Trust footer banner */}
                  <div className="flex items-center gap-1.5 text-[9px] text-brand-muted font-bold tracking-widest pt-4">
                    <ShieldCheck className="w-4 h-4 text-brand-green" />
                    <span>256-bit Secure Gateway Connection Active</span>
                  </div>
                </div>
              </div>

              {/* 2. Right Delivery Coordinates form */}
              <div className="w-full md:w-7/12 p-6 md:p-8 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-4">
                  <div className="space-y-1 select-none text-center sm:text-left">
                    <span className="text-[9px] uppercase font-bold tracking-widest text-[#112A1D]/60">Check-out Coordinates</span>
                    <h3 className="font-display font-black text-xl text-brand-green uppercase tracking-tight">Dispatch Location</h3>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleFormSubmit} className="space-y-4 font-sans">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-mono text-brand-muted uppercase font-bold tracking-wider mb-1">Your Full Name *</label>
                        <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g. John Doe"
                          className="w-full text-xs p-2.5 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-mono text-brand-muted uppercase font-bold tracking-wider mb-1">Email Addressee *</label>
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g. name@domain.com"
                          className="w-full text-xs p-2.5 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none placeholder:lowercase"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-mono text-brand-muted uppercase font-bold tracking-wider mb-1">Telephone Line *</label>
                        <input
                          type="tel"
                          name="phone"
                          value={form.phone}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g. +1 555-555-5555"
                          className="w-full text-xs p-2.5 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-mono text-brand-muted uppercase font-bold tracking-wider mb-1">Zip / Postal Code</label>
                        <input
                          type="text"
                          name="zip"
                          value={form.zip}
                          onChange={handleInputChange}
                          placeholder="e.g. 90210"
                          className="w-full text-xs p-2.5 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-[9px] font-mono text-brand-muted uppercase font-bold tracking-wider mb-1">Complete Street / Apt Address *</label>
                        <input
                          type="text"
                          name="street"
                          value={form.street}
                          onChange={handleInputChange}
                          required
                          placeholder="Street, Building name, Apt Number"
                          className="w-full text-xs p-2.5 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] font-mono text-brand-muted uppercase font-bold tracking-wider mb-1">City / Municipality *</label>
                      <input
                        type="text"
                        name="city"
                        value={form.city}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g. New York City"
                        className="w-full text-xs p-2.5 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none"
                      />
                    </div>

                    {/* Pay Channel methods selection */}
                    <div className="space-y-2">
                      <span className="text-[9px] font-mono text-brand-muted uppercase font-bold tracking-wider block">Logistics Payment Method</span>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <button
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, paymentMethod: 'card' }))}
                          className={`p-2 border rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer text-[10px] uppercase font-bold tracking-wide transition-all ${
                            form.paymentMethod === 'card'
                              ? 'border-brand-green bg-brand-green/5 text-brand-green'
                              : 'border-brand-border text-brand-muted hover:border-brand-green'
                          }`}
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Pay Card</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, paymentMethod: 'cod' }))}
                          className={`p-2 border rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer text-[10px] uppercase font-bold tracking-wide transition-all ${
                            form.paymentMethod === 'cod'
                              ? 'border-brand-green bg-brand-green/5 text-brand-green'
                              : 'border-brand-border text-brand-muted hover:border-brand-green'
                          }`}
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>On Delivery</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, paymentMethod: 'bank' }))}
                          className={`p-2 border rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer text-[10px] uppercase font-bold tracking-wide transition-all ${
                            form.paymentMethod === 'bank'
                              ? 'border-brand-green bg-brand-green/5 text-brand-green'
                              : 'border-brand-border text-brand-muted hover:border-brand-green'
                          }`}
                        >
                          <Landmark className="w-4 h-4" />
                          <span>Bank Wire</span>
                        </button>
                      </div>

                      {/* Payment Detail Context Boxes (Naira Specific) */}
                      <div className="mt-2 text-xs font-semibold uppercase tracking-wide">
                        {form.paymentMethod === 'card' && (
                          <div className="bg-brand-green/5 border border-brand-green/20 p-3 rounded-xl space-y-2 text-brand-charcoal text-[11px]">
                            <p className="text-brand-green font-bold text-[9px] tracking-wider uppercase flex items-center gap-1">
                              💳 Secure Card Gateway (Naira Powered)
                            </p>
                            <p className="text-brand-muted mb-2 font-medium normal-case">
                              Processed securely via our verified local Paystack integration. Your payment will be logged in Naira (NGN).
                            </p>
                            <div className="space-y-1.5">
                              <input
                                type="text"
                                placeholder="CARD NUMBER"
                                maxLength={19}
                                defaultValue="5061 2345 6789 0123"
                                className="w-full text-[10px] uppercase font-mono px-2 py-1.5 border border-brand-border rounded bg-white focus:outline-none focus:border-brand-green"
                              />
                              <div className="grid grid-cols-2 gap-1.5">
                                <input
                                  type="text"
                                  placeholder="MM/YY"
                                  maxLength={5}
                                  defaultValue="12/28"
                                  className="w-full text-[10px] uppercase font-mono px-2 py-1.5 border border-brand-border rounded bg-white focus:outline-none focus:border-brand-green text-center"
                                />
                                <input
                                  type="password"
                                  placeholder="CVV"
                                  maxLength={3}
                                  defaultValue="123"
                                  className="w-full text-[10px] uppercase font-mono px-2 py-1.5 border border-brand-border rounded bg-white focus:outline-none focus:border-brand-green text-center"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {form.paymentMethod === 'bank' && (
                          <div className="bg-brand-cream border border-brand-border p-3.5 rounded-xl space-y-1.5 text-brand-charcoal text-[11px] normal-case font-medium">
                            <p className="text-brand-green font-extrabold text-[9px] tracking-wider uppercase flex items-center gap-1">
                              🏦 Direct Bank Transfer (Nigeria Local)
                            </p>
                            <p className="text-brand-muted text-[10px]">
                              Make a quick transfer of <strong className="font-mono text-brand-charcoal text-xs font-bold">₦{total.toLocaleString()}</strong> to our official collection account below:
                            </p>
                            <div className="bg-white/80 border border-brand-border/60 p-2.5 rounded-lg space-y-1 font-mono text-[10px] font-bold text-brand-charcoal uppercase">
                              <div className="flex justify-between">
                                <span className="text-brand-muted">Bank Name:</span>
                                <span>Guaranty Trust Bank (GTBank)</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-brand-muted">Account No:</span>
                                <span className="text-[#1C3224] tracking-wider select-all">0123456789</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-brand-muted">Account Name:</span>
                                <span>L.F.A fresh Fruit Supply Ltd</span>
                              </div>
                            </div>
                            <p className="text-[9px] text-brand-muted italic pt-1 leading-normal">
                              * After making the wire transfer, click the "Place Secure Order" button. We will confirm your payment within minutes.
                            </p>
                          </div>
                        )}

                        {form.paymentMethod === 'cod' && (
                          <div className="bg-[#FAF8F5] border border-brand-border p-3 rounded-xl text-brand-charcoal text-[11px] normal-case font-medium">
                            <p className="text-[#A27B3C] font-extrabold text-[9px] tracking-wider uppercase flex items-center gap-1 mb-1">
                              🚚 Cash / POS Terminal on Delivery
                            </p>
                            <p className="text-brand-muted">
                              Our delivery executive will arrive with your order pack and a secure mobile POS machine. You may pay with Naira Cash, local cards, or a direct transfer to the delivery agent.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Special notes */}
                    <div>
                      <label className="block text-[9px] font-mono text-brand-muted uppercase font-bold tracking-wider mb-1">Special dispatch notes</label>
                      <textarea
                        name="notes"
                        rows={2}
                        value={form.notes}
                        onChange={handleInputChange}
                        placeholder="e.g. Ring the doorbell, leave near side porch garden steps"
                        className="w-full text-xs p-2.5 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-12 bg-[#1E4E36] hover:bg-brand-green-light text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 mt-4"
                      id="submit-payment-btn"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Negotiating Secure Payment Gateway...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4.5 h-4.5 text-brand-gold" />
                          <span>Place Secure Order — ₦{total.toLocaleString()}</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
