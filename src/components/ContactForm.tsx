import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Send, CheckCircle2, Leaf, Mail, Globe, CalendarRange } from 'lucide-react';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'bulk-order',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please provide your name, email, and detailed message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    setIsSubmitting(true);

    // Simulate sending message to L.F.A fresh team
    setTimeout(() => {
      try {
        const storedInqs = localStorage.getItem('ecolive_customer_messages') || '[]';
        const inqs = JSON.parse(storedInqs);
        inqs.push({
          ...formData,
          id: 'msg_' + Math.random().toString(36).substr(2, 9),
          createdAt: Date.now()
        });
        localStorage.setItem('ecolive_customer_messages', JSON.stringify(inqs));

        setSubmitted(true);
        setFormData({ name: '', email: '', subject: 'bulk-order', message: '' });
      } catch (err: any) {
        setErrorMessage('There was a connection error. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    }, 800);
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-brand-cream p-10 md:p-14 border border-brand-border text-center max-w-2xl mx-auto space-y-5 rounded-2xl"
      >
        <div className="w-14 h-14 bg-brand-green/10 text-brand-green rounded-full flex items-center justify-center mb-4 mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-display font-black text-2xl text-brand-green uppercase tracking-tight">
          Inquiry Logged Securely
        </h3>
        <p className="text-xs text-brand-muted max-w-md leading-relaxed mx-auto uppercase tracking-wide">
          Your custom wholesale request or inquiry has been received by L.F.A fresh curators. We will review organic supply sheets and reply within 12 business hours.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="bg-brand-green hover:bg-brand-green-light text-white uppercase font-bold text-xs tracking-widest px-8 py-4 rounded-xl transition-all cursor-pointer shadow-sm"
        >
          Submit Another Request
        </button>
      </motion.div>
    );
  }

  return (
    <div className="bg-white border border-brand-border rounded-3xl p-6 sm:p-10 max-w-3xl mx-auto shadow-sm" id="customer-query-form">
      <div className="mb-8 pb-5 border-b border-brand-border text-center sm:text-left select-none">
        <h3 className="font-display font-extrabold text-2xl text-brand-green uppercase tracking-tight mb-2">
          Custom requests & bulk orders
        </h3>
        <p className="text-xs text-brand-muted uppercase tracking-wider font-semibold">
          Planning corporate caterings, wedding fruit boards, or wholesale accounts? Get in touch!
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Name / Email Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-[10px] uppercase font-bold tracking-widest text-[#112A1D]/60 mb-2">
              Your Full Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Alex Rivera"
              className="w-full text-xs p-3 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none focus:ring-1 focus:ring-brand-green"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold tracking-widest text-[#112A1D]/60 mb-2">
              Your Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. alex@example.com"
              className="w-full text-xs p-3 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none focus:ring-1 focus:ring-brand-green placeholder:lowercase"
              required
            />
          </div>
        </div>

        {/* Request Subject Selection */}
        <div>
          <label className="block text-[10px] uppercase font-bold tracking-widest text-[#112A1D]/60 mb-2">
            Inquiry Subject & Sourcing Focus
          </label>
          <select
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            className="w-full text-xs p-3 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none focus:ring-1 focus:ring-brand-green uppercase font-semibold text-brand-charcoal"
          >
            <option value="bulk-order">Bulk Event & Fruit Platters Sourcing</option>
            <option value="wholesale">Wholesale Grocery / Restaurant Supply</option>
            <option value="organic-audit">Organic Origin & Certifications Check</option>
            <option value="other">Special Customs & Seasonal Gifting Cases</option>
          </select>
        </div>

        {/* Specific request message */}
        <div>
          <label className="block text-[10px] uppercase font-bold tracking-widest text-[#112A1D]/60 mb-2">
            Describe your specific request coordinates *
          </label>
          <textarea
            name="message"
            rows={4}
            value={formData.message}
            onChange={handleChange}
            placeholder="Tell us about your estimated delivery dates, wholesale volume needs, packaging boxes, or any seasonal preferences..."
            className="w-full text-xs p-3 border border-brand-border rounded-xl focus:border-brand-green bg-[#FAF8F5]/30 focus:outline-none focus:ring-1 focus:ring-brand-green"
            required
          />
        </div>

        {/* Error notification */}
        {errorMessage && (
          <p className="text-xs text-brand-red font-bold uppercase tracking-wider">
            ⚠️ {errorMessage}
          </p>
        )}

        {/* Submit */}
        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full h-12 bg-[#1E4E36] hover:bg-brand-green-light text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 ${
              isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Transmitting Inquiry Signal...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-brand-gold" />
                <span>Submit Sourcing Inquiry Sheet</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
