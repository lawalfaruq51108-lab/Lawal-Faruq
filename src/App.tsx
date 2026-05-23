import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  Leaf, 
  ShoppingBag, 
  Heart, 
  Clock, 
  TrendingUp, 
  CheckCircle, 
  Award, 
  Flame, 
  Sparkles, 
  PhoneCall, 
  BadgePercent, 
  X,
  CreditCard,
  Package,
  ArrowRight,
  ShieldCheck,
  Percent,
  MessageSquare,
  Receipt,
  Copy
} from 'lucide-react';

import Header from './components/Header';
import FruitCard from './components/FruitCard';
import FruitModal from './components/FruitModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import ContactForm from './components/ContactForm';

import { db, FRUIT_IMAGES } from './lib/db';
import { Fruit, CartItem, Order, FruitCategory } from './types';

export default function App() {
  // Navigation & Slicing Views
  const [currentView, setView] = useState<'store' | 'admin' | 'orders'>('store');
  const [customerTrackEmail, setCustomerTrackEmail] = useState<string>(() => {
    return localStorage.getItem('ecolive_last_customer_email') || '';
  });
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | 'Pending' | 'Delivered' | 'Cancelled'>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Primary Datasets
  const [fruits, setFruits] = useState<Fruit[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customerMessages, setCustomerMessages] = useState<any[]>([]);

  // Cart & Wishlist states
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Modals & Panels Active state
  const [selectedFruit, setSelectedFruit] = useState<Fruit | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

  // Countdown timers for Special Deals
  const [timeLeft, setTimeLeft] = useState({ days: 8, hours: 14, minutes: 30, seconds: 59 });

  // Admin passcode authorization
  const [adminPasscode, setAdminPasscode] = useState('');
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState('');

  // Admin Inventory CRUD Form State
  const [isAddingFruit, setIsAddingFruit] = useState(false);
  const [editingFruit, setEditingFruit] = useState<Fruit | null>(null);
  const [fruitForm, setFruitForm] = useState({
    name: '',
    description: '',
    longDescription: '',
    price: 4.99,
    unit: '1 Kg',
    category: 'Produce' as FruitCategory,
    imageUrl: '',
    rating: 4.8,
    reviewsCount: 15,
    discount: 0,
    calories: 100,
    benefits: 'Supports vitality, Rich in nutrients',
    origin: 'Local Farms',
    stock: 20,
    isFeatured: true,
    isBestSeller: false
  });

  // Load datasets on startup
  useEffect(() => {
    setFruits(db.getFruits());
    setOrders(db.getOrders());

    // Recover cart state from previous sessions
    try {
      const savedCart = localStorage.getItem('ecolive_active_cart');
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWishlist = localStorage.getItem('ecolive_wishlist');
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

      const storedInqs = localStorage.getItem('ecolive_customer_messages');
      if (storedInqs) setCustomerMessages(JSON.parse(storedInqs));
    } catch (e) {
      console.error('Recovering local states failed', e);
    }
  }, []);

  // Sync cart adjustments to persistent storage
  const syncCart = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    localStorage.setItem('ecolive_active_cart', JSON.stringify(updatedCart));
  };

  const syncWishlist = (updatedWishlist: string[]) => {
    setWishlist(updatedWishlist);
    localStorage.setItem('ecolive_wishlist', JSON.stringify(updatedWishlist));
  };

  // Dynamic live countdown calculator
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        } else {
          return { days: 7, hours: 23, minutes: 59, seconds: 59 }; // wrap back
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Refresh catalogs
  const refreshCatalogs = () => {
    setFruits(db.getFruits());
    setOrders(db.getOrders());
    const storedInqs = localStorage.getItem('ecolive_customer_messages');
    if (storedInqs) setCustomerMessages(JSON.parse(storedInqs));
  };

  // Admin authorization
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasscode === '1234' || adminPasscode === '') {
      setIsAdminAuthorized(true);
      setAdminAuthError('');
    } else {
      setAdminAuthError('Invalid Master Access Code. Submit blank or 1234 to unlock.');
    }
  };

  // Add items directly to cart
  const handleAddToCart = (fruit: Fruit, qty: number = 1) => {
    if (fruit.stock <= 0) return;

    const existingIndex = cart.findIndex((item) => item.product.id === fruit.id);
    let updatedCart = [...cart];

    if (existingIndex >= 0) {
      const newQty = updatedCart[existingIndex].quantity + qty;
      // Cap quantity to stock level
      updatedCart[existingIndex].quantity = Math.min(fruit.stock, newQty);
    } else {
      updatedCart.push({ product: fruit, quantity: Math.min(fruit.stock, qty) });
    }

    syncCart(updatedCart);
  };

  // Wishlist controls
  const handleToggleWishlist = (fruitId: string) => {
    let updated = [...wishlist];
    if (updated.includes(fruitId)) {
      updated = updated.filter((id) => id !== fruitId);
    } else {
      updated.push(fruitId);
    }
    syncWishlist(updated);
  };

  // Cart Drawer modifications
  const handleUpdateCartQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    const updatedCart = cart.map((item) => {
      if (item.product.id === productId) {
        return { ...item, quantity: qty };
      }
      return item;
    });
    syncCart(updatedCart);
  };

  const handleRemoveCartItem = (productId: string) => {
    const updatedCart = cart.filter((item) => item.product.id !== productId);
    syncCart(updatedCart);
  };

  // Order success trigger
  const handleOrderSuccess = (placedOrder: Order) => {
    // Empty the shopping cart
    syncCart([]);
    refreshCatalogs();
    
    // Save customer email for tracking
    localStorage.setItem('ecolive_last_customer_email', placedOrder.customerEmail);
    setCustomerTrackEmail(placedOrder.customerEmail);
    
    // Navigate straight to orders tracker
    setView('orders');
  };

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedOrderId(id);
    setTimeout(() => setCopiedOrderId(null), 1500);
  };

  // CRUD inventory updates
  const handleSaveInventoryFruit = (e: React.FormEvent) => {
    e.preventDefault();
    const benefitsArray = fruitForm.benefits
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);

    const dataToSave = {
      name: fruitForm.name,
      description: fruitForm.description,
      longDescription: fruitForm.longDescription || fruitForm.description,
      price: Number(fruitForm.price),
      unit: fruitForm.unit,
      category: fruitForm.category,
      imageUrl: fruitForm.imageUrl.trim() || FRUIT_IMAGES.genericFruit,
      rating: Number(fruitForm.rating),
      reviewsCount: Number(fruitForm.reviewsCount),
      discount: Number(fruitForm.discount) || undefined,
      calories: Number(fruitForm.calories) || undefined,
      benefits: benefitsArray.length > 0 ? benefitsArray : ['Fresh Organic Produce'],
      origin: fruitForm.origin || 'L.F.A fresh Certified Farm',
      stock: Number(fruitForm.stock),
      isFeatured: fruitForm.isFeatured,
      isBestSeller: fruitForm.isBestSeller
    };

    if (editingFruit) {
      db.updateFruit(editingFruit.id, dataToSave);
      setEditingFruit(null);
    } else {
      db.addFruit(dataToSave);
    }

    // Reset Form
    setFruitForm({
      name: '',
      description: '',
      longDescription: '',
      price: 4.99,
      unit: '1 Kg',
      category: 'Produce',
      imageUrl: '',
      rating: 4.8,
      reviewsCount: 15,
      discount: 0,
      calories: 100,
      benefits: 'Supports vitality, Rich in nutrients',
      origin: 'Local Farms',
      stock: 20,
      isFeatured: true,
      isBestSeller: false
    });
    setIsAddingFruit(false);
    refreshCatalogs();
  };

  const handleEditFruit = (fr: Fruit) => {
    setEditingFruit(fr);
    setFruitForm({
      name: fr.name,
      description: fr.description,
      longDescription: fr.longDescription,
      price: fr.price,
      unit: fr.unit,
      category: fr.category,
      imageUrl: fr.imageUrl,
      rating: fr.rating,
      reviewsCount: fr.reviewsCount,
      discount: fr.discount || 0,
      calories: fr.calories || 80,
      benefits: fr.benefits.join(', '),
      origin: fr.origin,
      stock: fr.stock,
      isFeatured: fr.isFeatured,
      isBestSeller: fr.isBestSeller
    });
    setIsAddingFruit(true);
  };

  const handleDeleteFruit = (id: string) => {
    if (confirm('Are you sure you want to delete this fruit from listings? This action is permanent.')) {
      db.deleteFruit(id);
      refreshCatalogs();
    }
  };

  // Order queue management
  const handleOrderStatusToggle = (id: string, currentStatus: Order['status']) => {
    const nextStatusMap: Record<Order['status'], Order['status']> = {
      'Pending': 'Delivered',
      'Delivered': 'Cancelled',
      'Cancelled': 'Pending',
    };
    db.updateOrderStatus(id, nextStatusMap[currentStatus]);
    refreshCatalogs();
  };

  const handleDeleteOrderLog = (id: string) => {
    if (confirm('Delete order record from historic database?')) {
      db.deleteOrder(id);
      refreshCatalogs();
    }
  };

  // Filters computed logic for storefront
  const filteredFruits = fruits.filter((fr) => {
    const matchesCategory = selectedCategory === 'All' || fr.category === selectedCategory || (selectedCategory === 'Deals' && fr.discount && fr.discount > 0);
    const matchesSearch = 
      fr.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fr.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fr.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fr.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const bestSellerFruits = fruits.filter((fr) => fr.isBestSeller);
  const dealFruit = fruits.find((fr) => fr.id === 'fruit-blueberry') || fruits[0];

  // Cart total tallies
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  // Admin Dashboard Statistics Tallies
  const totalRevenue = orders
    .filter((ord) => ord.status === 'Delivered')
    .reduce((acc, ord) => acc + ord.total, 0);

  const pendingRevenue = orders
    .filter((ord) => ord.status === 'Pending')
    .reduce((acc, ord) => acc + ord.total, 0);

  const outOfStockCount = fruits.filter((f) => f.stock === 0).length;
  const lowStockCount = fruits.filter((f) => f.stock > 0 && f.stock <= 10).length;

  return (
    <div className="min-h-screen bg-brand-cream/40 flex flex-col text-brand-charcoal selection:bg-brand-green selection:text-white" id="ecolive-app-root">
      
      {/* 1. Header Navigation Component */}
      <Header 
        currentView={currentView}
        setView={setView}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        cartCount={cartCount}
        cartTotal={cartTotal}
        wishlistCount={wishlist.length}
        onCartClick={() => setIsCartOpen(true)}
        onWishlistClick={() => {
          setSelectedCategory('All');
          setView('store');
          // Filter to items matching wishlist items
          setSearchQuery('');
          // Toggle custom filter view using search query list
          alert(`Filter Mode: Currently displaying your ${wishlist.length} saved wishlist fruits!`);
          setFruits(db.getFruits().filter((f) => wishlist.includes(f.id)));
        }}
      />

      {/* CORE VIEWPORT CAROUSEL */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          
          {/* VIEW A: STOREFRONT SHOPPING HOME */}
          {currentView === 'store' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-12 pb-24"
            >
              
              {/* Promotion Slide Banners - Hero Showcase */}
              <section className="px-6 md:px-12 pt-8">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Big Left Banner (Fresh Mango Juice / Mangoes) */}
                  <div className="lg:col-span-8 bg-[#FAF1DF] rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col justify-between min-h-[380px] md:min-h-[440px] border border-brand-gold/15 group">
                    {/* Floating artwork background */}
                    <div className="absolute right-0 bottom-0 md:top-0 w-full sm:w-1/2 h-4/5 sm:h-full opacity-65 pointer-events-none transition-transform duration-700 group-hover:scale-103">
                      <img 
                        src={FRUIT_IMAGES.mango} 
                        alt="fresh mango slices" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-3xl sm:rounded-none sm:rounded-r-3xl"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#FAF1DF] via-[#FAF1DF]/70 to-transparent hidden sm:block" />
                    </div>

                    <div className="space-y-4 max-w-md relative z-10">
                      <div className="inline-flex items-center gap-1 bg-[#2C5E43] text-brand-gold px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5 fill-brand-gold" />
                        <span>100% Pure & Organic Sourcing</span>
                      </div>
                      <h2 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-5xl text-brand-green leading-[1.1] uppercase tracking-tight">
                        Fresh Mangoes &<br />
                        <span className="italic text-brand-gold font-semibold drop-shadow-xs">Tropical Slices</span>
                      </h2>
                      <p className="text-xs text-brand-muted leading-relaxed uppercase tracking-wider font-semibold">
                        Sourced straight from warm coastal orchards. Handpicked, sun-ripened, and dispatched within hours for peak cellular sweetness.
                      </p>
                      
                      <div className="flex items-baseline gap-1.5 pt-2">
                        <span className="text-xs uppercase font-extrabold text-brand-muted block">Seasonal price index</span>
                        <strong className="font-mono text-2xl font-black text-brand-green">₦22,500</strong>
                        <span className="text-xs text-brand-muted font-bold block">/ per Kg</span>
                      </div>
                    </div>

                    <div className="pt-6 relative z-10">
                      <button 
                        onClick={() => {
                          const mangoFruit = fruits.find((f) => f.id === 'fruit-mango');
                          if (mangoFruit) {
                            setSelectedFruit(mangoFruit);
                          } else {
                            setSelectedCategory('Tropical');
                          }
                        }}
                        className="bg-brand-green hover:bg-brand-green-light text-white font-black text-xs uppercase tracking-[0.15em] px-8 py-4.5 rounded-full shadow-md flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <span>Shop This Harvest</span>
                        <ArrowRight className="w-4 h-4 text-brand-gold" />
                      </button>
                    </div>
                  </div>

                  {/* Right hand stacking mini banners */}
                  <div className="lg:col-span-4 flex flex-col gap-6">
                    {/* First stacking banner (Antioxidant Blueberries 40% Off) */}
                    <div 
                      onClick={() => {
                        const blueberryFruit = fruits.find((f) => f.id === 'fruit-blueberry');
                        if (blueberryFruit) setSelectedFruit(blueberryFruit);
                      }}
                      className="bg-brand-green text-white rounded-3xl p-6 relative overflow-hidden flex-1 min-h-[195px] flex flex-col justify-between border border-brand-green-light/35 cursor-pointer group"
                    >
                      {/* background image slot */}
                      <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-30 pointer-events-none transition-transform duration-750 group-hover:scale-108">
                        <img src={FRUIT_IMAGES.blueberry} alt="blueberries" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>

                      <div className="space-y-1 z-10">
                        <span className="text-brand-gold text-[10px] font-bold uppercase tracking-wider block font-mono">Special Promotion Alert</span>
                        <h3 className="font-display font-black text-xl sm:text-2xl uppercase tracking-tight text-white leading-tight">
                          40% Off wild<br />antioxidants
                        </h3>
                        <p className="text-[10px] text-white/70 uppercase font-semibold">Native Maine Blueberries cups</p>
                      </div>

                      <div className="z-10 flex justify-between items-center text-xs font-bold pt-4">
                        <span className="text-brand-gold uppercase tracking-[0.15em] hover:underline flex items-center gap-1">
                          Buy Pack now <ArrowRight className="w-3 h-3" />
                        </span>
                        <span className="font-mono text-white/90 bg-brand-red text-[11px] px-2.5 py-1 rounded-md font-black">SAVE 40%</span>
                      </div>
                    </div>

                    {/* Second stacking banner (Healthy Avocados Pack) */}
                    <div 
                      onClick={() => {
                        const avoFruit = fruits.find((f) => f.id === 'fruit-avocado');
                        if (avoFruit) setSelectedFruit(avoFruit);
                      }}
                      className="bg-[#EDF5F1] text-brand-charcoal rounded-3xl p-6 relative overflow-hidden flex-1 min-h-[195px] flex flex-col justify-between border border-brand-border cursor-pointer group"
                    >
                      <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-25 pointer-events-none transition-transform duration-750 group-hover:scale-108">
                        <img src={FRUIT_IMAGES.avocado} alt="avocados" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>

                      <div className="space-y-1 z-10">
                        <span className="text-brand-green text-[10px] font-bold uppercase tracking-wider block font-mono">Superfoods Basket</span>
                        <h3 className="font-display font-black text-xl sm:text-2xl uppercase tracking-tight text-brand-green leading-tight">
                          Organic Hass<br />butter creams
                        </h3>
                        <p className="text-[10px] text-brand-muted uppercase font-semibold">100% Biodynamic Certified avocados</p>
                      </div>

                      <div className="z-10 flex justify-between items-center text-xs font-bold pt-4">
                        <span className="text-brand-green uppercase tracking-[0.15em] hover:underline flex items-center gap-1">
                          Add 3-Pack <ArrowRight className="w-3 h-3" />
                        </span>
                        <span className="font-mono text-brand-green bg-brand-green/10 text-[10px] px-2.5 py-1 rounded-md font-extrabold uppercase tracking-widest">Active Deal</span>
                      </div>
                    </div>
                  </div>

                </div>
              </section>

              {/* Shop by Visual Categories Rounded Panels */}
              <section className="px-6 md:px-12 select-none">
                <div className="max-w-7xl mx-auto space-y-4">
                  <h3 className="font-display font-bold text-center text-brand-green uppercase tracking-wide text-xs">Shop By Curated Category harvest</h3>
                  
                  <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                    {[
                      { name: 'Farmed Produce', value: 'Produce', img: FRUIT_IMAGES.banana },
                      { name: 'Organic Berries', value: 'Berries', img: FRUIT_IMAGES.strawberry },
                      { name: 'Sun Citrus', value: 'Citrus', img: FRUIT_IMAGES.lemon },
                      { name: 'Golden Tropical', value: 'Tropical', img: FRUIT_IMAGES.mango },
                      { name: 'Premium Organic', value: 'Organic', img: FRUIT_IMAGES.apple },
                      { name: 'Hot Offers', value: 'Deals', img: FRUIT_IMAGES.blueberry }
                    ].map((cat, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedCategory(cat.value)}
                        className={`flex flex-col items-center gap-2.5 p-3 rounded-2xl w-24 sm:w-28 transition-transform cursor-pointer ${
                          selectedCategory === cat.value ? 'scale-105 border border-brand-green/20 bg-brand-cream' : ''
                        }`}
                        id={`cat-circle-${cat.value}`}
                      >
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border border-brand-border bg-white shadow-sm ring-2 ring-transparent hover:ring-brand-green/20 transition-all flex items-center justify-center">
                          <img src={cat.img} alt={cat.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                        <span className="text-[10px] font-sans font-extrabold uppercase tracking-wide text-brand-charcoal text-center leading-none">
                          {cat.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* SECTION 1: PROMOTIONAL FEATURED PRODUCE GRID */}
              <section className="px-6 md:px-12" id="store-gallery">
                <div className="max-w-7xl mx-auto space-y-8">
                  
                  {/* Headline Title bar */}
                  <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 pb-4 border-b border-brand-border">
                    <div className="text-center sm:text-left">
                      <div className="flex items-center gap-2 text-[#2C5E43] justify-center sm:justify-start">
                        <Leaf className="w-4 h-4 text-brand-gold animate-bounce" />
                        <span className="font-mono text-[10px] tracking-widest uppercase font-black">Curated Organic Inventory</span>
                      </div>
                      <h2 className="font-display font-extrabold text-2xl sm:text-4.5xl uppercase tracking-tight text-brand-green leading-none pt-1">
                        Featured Fresh <span className="italic text-brand-gold font-semibold">Produce</span>
                      </h2>
                    </div>

                    <div className="text-xs font-semibold uppercase tracking-wider text-brand-muted font-mono bg-brand-green/5 py-1 px-3.5 rounded-md border border-brand-green/10">
                      Total Counted: {filteredFruits.length} Succulent Fruits
                    </div>
                  </div>

                  {/* Empty Search states */}
                  {filteredFruits.length === 0 ? (
                    <div className="py-20 text-center border-2 border-dashed border-brand-border/60 bg-white rounded-3xl space-y-4 shadow-sm max-w-xl mx-auto">
                      <ShoppingBag className="w-12 h-12 text-brand-muted/40 mx-auto" />
                      <div className="space-y-1">
                        <p className="font-display font-black text-lg text-brand-green uppercase tracking-tight">No Fresh Fruits matches criteria</p>
                        <p className="text-xs text-brand-muted uppercase tracking-wide">Adjust categories or clear search queries to discover orchards!</p>
                      </div>
                      <button 
                        onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setFruits(db.getFruits()); }}
                        className="bg-brand-green hover:bg-brand-green-light text-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl transition-all shadow-sm"
                      >
                        Reset catalog indexes
                      </button>
                    </div>
                  ) : (
                    /* Products display grid */
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                      {filteredFruits.map((fruit) => (
                        <FruitCard 
                          key={fruit.id}
                          fruit={fruit}
                          isWishlisted={wishlist.includes(fruit.id)}
                          onAddToCart={() => handleAddToCart(fruit, 1)}
                          onToggleWishlist={() => handleToggleWishlist(fruit.id)}
                          onClick={() => setSelectedFruit(fruit)}
                        />
                      ))}
                    </div>
                  )}

                </div>
              </section>

              {/* Secondary Promo Banners split layout container */}
              <section className="px-6 md:px-12">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Left Yellow/Orange Banner (Fresh fruit basket) */}
                  <div className="bg-[#FAF1DF] rounded-3xl p-8 relative overflow-hidden flex flex-col justify-between min-h-[220px] border border-brand-gold/10 group">
                    <div className="absolute right-0 top-0 bottom-0 w-2/5 opacity-55 pointer-events-none transition-transform duration-700 group-hover:scale-104">
                      <img src={FRUIT_IMAGES.apple} alt="fruit basket" referrerPolicy="no-referrer" className="w-full h-full object-cover rounded-r-3xl" />
                    </div>

                    <div className="space-y-2 max-w-xs z-10">
                      <span className="text-brand-gold text-[10px] font-bold uppercase tracking-widest font-mono">Artisanal Gatherings</span>
                      <h3 className="font-display font-extrabold text-[#112A1D] text-2xl uppercase tracking-tight leading-tight">
                        Fresh organic<br />Fruit basket
                      </h3>
                      <p className="text-[10px] text-brand-muted uppercase font-semibold">Packed to order & custom requests</p>
                    </div>

                    <div className="pt-4 z-10">
                      <button 
                        onClick={() => setSelectedCategory('All')}
                        className="bg-brand-green hover:bg-brand-green-light text-white text-[10px] font-black uppercase tracking-widest py-3 px-5 rounded-full transition-all cursor-pointer shadow-sm"
                      >
                        Enquire custom basket
                      </button>
                    </div>
                  </div>

                  {/* Right Dark Seafood/Salad banner styled */}
                  <div className="bg-[#1C2520] text-white rounded-3xl p-8 relative overflow-hidden flex flex-col justify-between min-h-[220px] border border-brand-green/20 group animate-pulse duration-4000">
                    <div className="absolute right-0 top-0 bottom-0 w-2/5 opacity-40 pointer-events-none transition-transform duration-700 group-hover:scale-104">
                      <img src={FRUIT_IMAGES.pineapple} alt="premium tropical" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>

                    <div className="space-y-2 max-w-xs z-10">
                      <span className="text-brand-gold text-[10px] font-bold uppercase tracking-widest font-mono">Premium import logs</span>
                      <h3 className="font-display font-extrabold text-white text-2xl uppercase tracking-tight leading-tight">
                        Best cuisine from<br />the tropics of Maui
                      </h3>
                      <p className="text-[10px] text-white/60 uppercase font-semibold">Pure Hawaiian gold low acidity pineapples</p>
                    </div>

                    <div className="pt-4 z-10">
                      <button 
                        onClick={() => setSelectedCategory('Tropical')}
                        className="bg-brand-gold hover:bg-brand-gold/90 text-brand-green text-[10px] font-black uppercase tracking-widest py-3 px-5 rounded-full transition-all cursor-pointer shadow-sm"
                      >
                        Explore Tropical Cargo
                      </button>
                    </div>
                  </div>

                </div>
              </section>

              {/* SECTION 2: BEST SELLER HARVEST SECTION */}
              <section className="px-6 md:px-12">
                <div className="max-w-7xl mx-auto space-y-8">
                  
                  {/* Section Title */}
                  <div className="text-center md:text-left pb-4 border-b border-brand-border">
                    <div className="flex items-center gap-1.5 text-brand-green justify-center md:justify-start">
                      <Flame className="w-4 h-4 text-brand-gold fill-brand-gold" />
                      <span className="font-mono text-[10px] tracking-widest uppercase font-black">Highly Sough After Picks</span>
                    </div>
                    <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#112A1D] uppercase tracking-tight">
                      Best Seller <span className="italic text-brand-gold font-semibold">Creams & Fruits</span>
                    </h2>
                  </div>

                  {/* Best seller items slide layout */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {bestSellerFruits.slice(0, 4).map((fruit) => (
                      <FruitCard 
                        key={fruit.id}
                        fruit={fruit}
                        isWishlisted={wishlist.includes(fruit.id)}
                        onAddToCart={() => handleAddToCart(fruit, 1)}
                        onToggleWishlist={() => handleToggleWishlist(fruit.id)}
                        onClick={() => setSelectedFruit(fruit)}
                      />
                    ))}
                  </div>

                </div>
              </section>

              {/* SECTION 3: DEAL OF THE MONTH ACTIVE COUNTDOWN TIMER */}
              <section className="px-6 md:px-12">
                <div className="max-w-7xl mx-auto bg-brand-green text-white rounded-3xl overflow-hidden shadow-xl border border-brand-green-light/40 relative grid grid-cols-1 lg:grid-cols-12 items-center">
                  
                  {/* Floating graphical lines */}
                  <div className="absolute inset-0 bg-radial-gradient from-brand-green-light/20 to-transparent pointer-events-none" />

                  {/* Countdown Timer elements Left side (span 7) */}
                  <div className="p-8 sm:p-12 lg:col-span-7 space-y-6 relative z-10 select-none text-center lg:text-left">
                    <span className="inline-block bg-brand-gold text-brand-green text-[10px] font-black uppercase tracking-[0.2em] py-1.5 px-3.5 rounded-md shadow-sm">
                      🕒 Deal Of The Month Harvest
                    </span>
                    
                    <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tighter leading-none">
                      Active Seasonal <span className="text-brand-gold italic font-semibold">Discount Pools</span>
                    </h2>
                    
                    <p className="text-xs text-white/80 max-w-xl mx-auto lg:mx-0 uppercase tracking-widest leading-relaxed">
                      Every month, we collaborate with our local biodynamic growers to highlight one incredibly dense organic pack at wholesale prices. Stock is restricted! Grab your quota before the countdown lapses.
                    </p>

                    {/* Active dynamic countdown boxes */}
                    <div className="flex items-center justify-center lg:justify-start gap-3 sm:gap-4 font-mono font-bold text-center uppercase">
                      <div className="bg-white/10 border border-white/10 p-3 sm:p-4 rounded-xl min-w-[70px] sm:min-w-[85px] backdrop-blur-md">
                        <p className="text-2xl sm:text-3.5xl text-brand-gold leading-none">{timeLeft.days}</p>
                        <p className="text-[9px] text-white/60 tracking-widest mt-1">Days</p>
                      </div>
                      <span className="text-xl sm:text-2xl text-brand-gold animate-pulse">:</span>
                      <div className="bg-white/10 border border-white/10 p-3 sm:p-4 rounded-xl min-w-[70px] sm:min-w-[85px] backdrop-blur-md">
                        <p className="text-2xl sm:text-3.5xl text-white leading-none">{timeLeft.hours}</p>
                        <p className="text-[9px] text-white/60 tracking-widest mt-1">Hrs</p>
                      </div>
                      <span className="text-xl sm:text-2xl text-brand-gold animate-pulse">:</span>
                      <div className="bg-white/10 border border-white/10 p-3 sm:p-4 rounded-xl min-w-[70px] sm:min-w-[85px] backdrop-blur-md">
                        <p className="text-2xl sm:text-3.5xl text-white leading-none">{timeLeft.minutes}</p>
                        <p className="text-[9px] text-white/60 tracking-widest mt-1">Min</p>
                      </div>
                      <span className="text-xl sm:text-2xl text-brand-gold animate-pulse">:</span>
                      <div className="bg-white/10 border border-white/10 p-3 sm:p-4 rounded-xl min-w-[70px] sm:min-w-[85px] backdrop-blur-md">
                        <p className="text-2xl sm:text-3.5xl text-brand-gold leading-none">{timeLeft.seconds}</p>
                        <p className="text-[9px] text-white/60 tracking-widest mt-1">Sec</p>
                      </div>
                    </div>
                  </div>

                  {/* Featured Product details Right Side (span 5) */}
                  <div className="lg:col-span-5 p-8 sm:p-12 relative z-10 bg-[#1C4731] border-t lg:border-t-0 lg:border-l border-brand-green-light/20 flex flex-col justify-between h-full">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/10 bg-white">
                          <img src={dealFruit?.imageUrl} alt={dealFruit?.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-bold text-white/60 font-mono tracking-wider">HARVEST SPECIALS</p>
                          <h4 className="font-display font-semibold text-white uppercase text-base tracking-tight leading-tight">{dealFruit?.name}</h4>
                        </div>
                      </div>

                      <div className="space-y-1.5 uppercase tracking-wide text-xs font-semibold text-white/80">
                        <div className="flex justify-between border-b border-white/10 pb-1.5">
                          <span className="text-white/60">Nutrition Score</span>
                          <span className="text-brand-gold">96% Vitamin C Vitality</span>
                        </div>
                        <div className="flex justify-between border-b border-white/10 pb-1.5">
                          <span className="text-white/60">Sourced Origin</span>
                          <span>{dealFruit?.origin}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/60">Original Value</span>
                          <span className="line-through text-white/50">₦{dealFruit?.originalPrice?.toLocaleString() || '19,900'}</span>
                        </div>
                      </div>

                      <div className="flex items-baseline gap-1.5 pt-3">
                        <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">Promo price</span>
                        <strong className="text-brand-gold text-2xl font-black font-mono">₦{dealFruit?.price.toLocaleString()}</strong>
                        <span className="text-xs text-white/70">/ {dealFruit?.unit}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddToCart(dealFruit, 1)}
                      className="w-full bg-brand-gold hover:bg-white text-brand-green hover:text-brand-green font-black text-xs uppercase tracking-widest py-4.5 rounded-xl transition-all cursor-pointer shadow-md mt-6"
                      id="timer-deal-btn"
                    >
                      Grab This Promo Deal — Save 40%
                    </button>
                  </div>

                </div>
              </section>

              {/* SECTION 4: INQUIRY BRIEF FOR CUSTOM SALES */}
              <section className="px-6 md:px-12 pt-12">
                <div className="max-w-7xl mx-auto space-y-12 bg-[#F6FBF8] py-16 px-6 sm:px-12 rounded-3xl border border-brand-green/5">
                  <div className="text-center space-y-3 max-w-2xl mx-auto">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#2C5E43]">
                      📬 L.F.A fresh Customer Concierge
                    </span>
                    <h2 className="font-display font-extrabold text-[#112A1D] text-3xl sm:text-4.5xl uppercase tracking-tight leading-none">
                      How Can We <span className="italic text-brand-gold font-semibold">Help You Today?</span>
                    </h2>
                    <p className="text-xs text-brand-muted uppercase tracking-wide leading-relaxed font-semibold">
                      Whether you require customized packaging weight, corporate catering supply, or organic source details, submit your query to connect with our curators.
                    </p>
                  </div>

                  {/* Customer query form */}
                  <ContactForm />
                </div>
              </section>

            </motion.div>
          )}

          {/* VIEW C: CUSTOMER ORDER HISTORY & INVOICE TRACKER */}
          {currentView === 'orders' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ duration: 0.3 }}
              className="py-12 px-6 md:px-12 max-w-7xl mx-auto w-full space-y-10"
              id="order-tracker-view"
            >
              {/* Tracker Banner */}
              <div className="bg-[#FAF1DF] border border-brand-gold/20 p-8 sm:p-10 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl relative z-10 text-center md:text-left">
                  <span className="inline-flex items-center gap-1.5 bg-[#2C5E43] text-brand-gold px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Secure Procurement Archive</span>
                  </span>
                  <h2 className="font-display font-black text-[#112A1D] text-3xl sm:text-4xl uppercase tracking-tight leading-none">
                    Track Your <span className="italic text-brand-gold font-semibold">Fresh Fruit Orders</span>
                  </h2>
                  <p className="text-xs text-brand-muted leading-relaxed uppercase tracking-wider font-semibold max-w-xl">
                    Check delivery status checkpoints, review items purchased with localized Naira (NGN) invoicing, cancel pending shipments, or replenish with one-click reordering.
                  </p>
                </div>
                
                <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto max-w-md">
                  <div className="relative w-full">
                    <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={customerTrackEmail}
                      onChange={(e) => setCustomerTrackEmail(e.target.value)}
                      placeholder="ENTER EMAIL OR ORDER ID..."
                      className="w-full pl-10 pr-4 py-3 bg-white border border-brand-border rounded-2xl text-xs font-bold tracking-wide uppercase focus:outline-none focus:border-brand-green shadow-sm"
                      id="order-tracker-search-input"
                    />
                  </div>
                  {customerTrackEmail && (
                    <button
                      onClick={() => setCustomerTrackEmail('')}
                      className="w-full sm:w-auto bg-brand-cream hover:bg-brand-border text-brand-green px-4 py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Status filter bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-brand-border pb-6">
                <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
                  {(['All', 'Pending', 'Delivered', 'Cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setOrderStatusFilter(status)}
                      className={`py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wide whitespace-nowrap transition-all duration-200 cursor-pointer ${
                        orderStatusFilter === status
                          ? 'bg-brand-green text-white shadow-sm'
                          : 'bg-white border border-brand-border text-brand-muted hover:text-brand-green hover:bg-brand-green/5'
                      }`}
                      id={`tracker-status-tab-${status}`}
                    >
                      {status === 'All' ? 'All Disbursements' : `${status} Orders`}
                    </button>
                  ))}
                </div>
                
                <div className="text-[10px] font-mono font-extrabold uppercase text-brand-muted tracking-widest text-right">
                  System Database: {orders.length} Global Logs Detected
                </div>
              </div>

              {/* Logs Catalog */}
              <div className="space-y-8">
                {orders.filter((ord) => {
                  // Email/ID filter
                  const matchesQuery = !customerTrackEmail.trim() || 
                    ord.customerEmail.toLowerCase().includes(customerTrackEmail.toLowerCase().trim()) ||
                    ord.id.toLowerCase().includes(customerTrackEmail.toLowerCase().trim());
                  
                  // Status filter
                  const matchesStatus = orderStatusFilter === 'All' || ord.status === orderStatusFilter;
                  
                  return matchesQuery && matchesStatus;
                }).length === 0 ? (
                  <div className="text-center py-20 bg-white border border-brand-border rounded-3xl space-y-4 shadow-xs select-none">
                    <div className="w-16 h-16 bg-brand-cream text-brand-green flex items-center justify-center rounded-full mx-auto">
                      <Receipt className="w-8 h-8 opacity-60" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display font-black text-brand-green uppercase text-lg">No Procurement Records Listed</h3>
                      <p className="text-xs text-brand-muted uppercase tracking-wider font-semibold max-w-sm mx-auto leading-relaxed">
                        We couldn't identify any orders matching your parameters. Check your search input or create a fresh delivery log from our store!
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={() => setView('store')}
                        className="bg-brand-green hover:bg-brand-green-light text-white text-xs font-black uppercase tracking-widest px-6 py-3.5 rounded-xl transition-all shadow-md"
                      >
                        Explore Store Catalog
                      </button>
                    </div>
                  </div>
                ) : (
                  orders
                    .filter((ord) => {
                      const matchesQuery = !customerTrackEmail.trim() || 
                        ord.customerEmail.toLowerCase().includes(customerTrackEmail.toLowerCase().trim()) ||
                        ord.id.toLowerCase().includes(customerTrackEmail.toLowerCase().trim());
                      const matchesStatus = orderStatusFilter === 'All' || ord.status === orderStatusFilter;
                      return matchesQuery && matchesStatus;
                    })
                    .map((ord) => {
                      // Determine estimated steps
                      const isPending = ord.status === 'Pending';
                      const isDelivered = ord.status === 'Delivered';
                      const isCancelled = ord.status === 'Cancelled';

                      return (
                        <div
                          key={ord.id}
                          className="bg-white border border-brand-border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                          id={`tracker-card-${ord.id}`}
                        >
                          {/* Upper invoice stripe */}
                          <div className="bg-[#FAF8F5]/80 px-6 py-5 border-b border-brand-border/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-3">
                                <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-brand-muted">Order ID:</span>
                                <span className="font-mono text-xs font-black text-brand-green bg-brand-green/5 px-2.5 py-1 rounded inline-flex items-center gap-1.5 uppercase">
                                  {ord.id}
                                  <button
                                    onClick={() => handleCopyId(ord.id)}
                                    className="p-0.5 hover:text-brand-gold transition-colors text-brand-muted/70 cursor-pointer"
                                    title="Copy Procurement ID"
                                  >
                                    {copiedOrderId === ord.id ? (
                                      <CheckCircle className="w-3 h-3 text-brand-green fill-brand-green/20" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </span>
                              </div>
                              <p className="text-[10px] text-brand-muted font-mono uppercase tracking-wider">
                                Logged: {new Date(ord.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                              </p>
                            </div>

                            <div className="flex sm:justify-end items-center gap-3">
                              {/* Status Badge */}
                              <span
                                className={`text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full uppercase border ${
                                  isPending
                                    ? 'bg-brand-gold/15 text-brand-gold border-brand-gold/25'
                                    : isDelivered
                                    ? 'bg-brand-green/15 text-brand-green border-brand-green/25'
                                    : 'bg-red-500/10 text-red-500 border-red-500/20'
                                }`}
                              >
                                {ord.status === 'Pending' ? '● Logistics Pending' : ord.status === 'Delivered' ? '✓ Dispatched & Arrived' : '✕ Cancelled Dispatch'}
                              </span>
                            </div>
                          </div>

                          {/* 2. Visual Delivery Stepper timeline */}
                          <div className="px-6 py-6 bg-brand-cream/10 border-b border-brand-border/50">
                            <div className="max-w-3xl mx-auto">
                              <div className="relative flex justify-between items-center z-10">
                                {/* Timeline bars behind circles */}
                                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-brand-border -z-10 rounded" />
                                <div
                                  className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 -z-10 rounded transition-all duration-500 ${
                                    isCancelled
                                      ? 'bg-brand-muted w-full opacity-40'
                                      : isDelivered
                                      ? 'bg-brand-green w-full'
                                      : 'bg-brand-gold w-[66%]'
                                  }`}
                                />

                                {/* Step 1: Placed */}
                                <div className="flex flex-col items-center gap-1 text-center">
                                  <div
                                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shadow-xs ${
                                      isCancelled
                                        ? 'bg-brand-muted/20 text-brand-muted border border-brand-muted animate-none'
                                        : 'bg-brand-green text-white'
                                    }`}
                                  >
                                    {isCancelled ? '✕' : '1'}
                                  </div>
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-charcoal pt-1">Placed</span>
                                  <span className="text-[8px] font-mono text-brand-muted uppercase leading-none">Order Logged</span>
                                </div>

                                {/* Step 2: Processing / Packing */}
                                <div className="flex flex-col items-center gap-1 text-center font-bold">
                                  <div
                                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shadow-xs transition-colors duration-300 ${
                                      isCancelled
                                        ? 'bg-brand-muted/20 text-brand-muted border border-brand-muted'
                                        : 'bg-brand-green text-white'
                                    }`}
                                  >
                                    {isCancelled ? '✕' : '2'}
                                  </div>
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-charcoal pt-1">Orchard Pick</span>
                                  <span className="text-[8px] font-mono text-brand-muted uppercase leading-none">Packed Fresh</span>
                                </div>

                                {/* Step 3: Out For Delivery */}
                                <div className="flex flex-col items-center gap-1 text-center">
                                  <div
                                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shadow-xs transition-colors duration-300 ${
                                      isCancelled
                                        ? 'bg-brand-muted/20 text-brand-muted border border-brand-muted'
                                        : isDelivered 
                                        ? 'bg-brand-green text-white'
                                        : isPending
                                        ? 'bg-brand-gold text-white animate-pulse'
                                        : 'bg-white border border-brand-border text-brand-muted'
                                    }`}
                                  >
                                    {isCancelled ? '✕' : '3'}
                                  </div>
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-charcoal pt-1">Logistics</span>
                                  <span className="text-[8px] font-mono text-brand-muted uppercase leading-none">
                                    {isCancelled ? 'Cancelled' : isPending ? 'Transit Active' : 'Transit Completed'}
                                  </span>
                                </div>

                                {/* Step 4: Arrived */}
                                <div className="flex flex-col items-center gap-1 text-center">
                                  <div
                                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shadow-xs transition-colors duration-300 ${
                                      isCancelled
                                        ? 'bg-brand-muted/20 text-brand-muted border border-brand-muted'
                                        : isDelivered
                                        ? 'bg-brand-green text-white'
                                        : 'bg-white border border-brand-border text-brand-muted'
                                    }`}
                                  >
                                    {isCancelled ? '✕' : '4'}
                                  </div>
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-charcoal pt-1">Handover</span>
                                  <span className="text-[8px] font-mono text-brand-muted uppercase leading-none">
                                    {isCancelled ? 'Halted' : isDelivered ? 'Secured Delivery' : 'Arriving Soon'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* 3. Main invoice grid content split */}
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
                            {/* Products summary list */}
                            <div className="lg:col-span-7 space-y-4">
                              <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-[#112A1D]/60 border-b border-brand-border pb-2.5">
                                Items Invoiced
                              </h4>
                              
                              <div className="space-y-3.5 max-h-[280px] overflow-y-auto pr-1">
                                {ord.items.map((it, idx) => {
                                  // Find the matched fruit for image/unit details
                                  const fruit = fruits.find((f) => f.id === it.productId);
                                  return (
                                    <div key={idx} className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-wide">
                                      <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-xl bg-brand-cream border border-brand-border/40 overflow-hidden flex-shrink-0">
                                          <img
                                            src={fruit?.imageUrl || FRUIT_IMAGES.genericFruit}
                                            alt={it.name}
                                            referrerPolicy="no-referrer"
                                            className="w-full h-full object-cover"
                                          />
                                        </div>
                                        <div>
                                          <h5 className="font-display font-bold text-brand-charcoal line-clamp-1 max-w-[200px]">
                                            {it.name}
                                          </h5>
                                          <p className="text-[9px] font-mono text-brand-muted font-bold lowercase">
                                            Qty: {it.quantity} x ₦{it.priceOnOrder.toLocaleString()} {fruit?.unit ? `/${fruit.unit}` : ''}
                                          </p>
                                        </div>
                                      </div>
                                      
                                      <span className="font-mono text-brand-charcoal font-bold bg-[#FAF8F5] px-2.5 py-1 rounded">
                                        ₦{(it.priceOnOrder * it.quantity).toLocaleString()}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Logistics & accounting info */}
                            <div className="lg:col-span-5 bg-brand-cream/40 p-5 rounded-2xl border border-brand-border/60 space-y-4 text-xs uppercase font-semibold">
                              <h4 className="text-[10px] font-extrabold tracking-widest text-[#112A1D]/60 border-b border-[#112A1D]/10 pb-2 flex items-center justify-between">
                                <span>Receipt Information</span>
                                <span className="font-mono bg-white/60 px-2 py-0.5 rounded text-[9px] font-bold text-brand-green">Naira</span>
                              </h4>

                              <div className="space-y-1.5 font-mono text-[10px] font-bold text-brand-muted">
                                <div className="flex justify-between">
                                  <span>Premium Products Subtotal:</span>
                                  <span className="text-brand-charcoal">₦{ord.subtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Courier Logistics Charge:</span>
                                  <span className="text-brand-charcoal">
                                    {ord.shippingFee === 0 ? 'FREE' : `₦${ord.shippingFee.toLocaleString()}`}
                                  </span>
                                </div>
                                <div className="border-t border-brand-border/60 pt-2 flex justify-between text-xs font-black text-brand-green uppercase font-display">
                                  <span>Gross Total Settled:</span>
                                  <span className="text-sm font-black font-mono">₦{ord.total.toLocaleString()}</span>
                                </div>
                              </div>

                              <div className="border-t border-brand-border/60 pt-3.5 space-y-2.5 normal-case font-medium text-brand-charcoal text-[11px]">
                                <div className="space-y-0.5">
                                  <span className="text-[9px] uppercase font-bold text-brand-muted block">Recipient Name</span>
                                  <p className="font-bold text-brand-charcoal">{ord.customerName}</p>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[9px] uppercase font-bold text-brand-muted block">Delivery Address</span>
                                  <p className="font-medium text-brand-muted text-[10.5px] leading-tight">{ord.deliveryAddress}</p>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[9px] uppercase font-bold text-brand-muted block">Contact Channels</span>
                                  <p className="font-mono text-brand-muted text-[10px]">{ord.customerEmail} | {ord.phoneNumber}</p>
                                </div>
                                {ord.notes && (
                                  <div className="bg-white/80 border border-brand-border p-2 rounded-lg italic text-[10.5px] text-brand-muted">
                                    " {ord.notes} "
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* 4. Action bar footer */}
                          <div className="bg-[#FAF8F5]/50 border-t border-brand-border/60 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 font-semibold text-xs tracking-wide">
                            <span className="text-[10px] text-brand-muted font-bold block uppercase pb-1 sm:pb-0">
                              🤝 Safely backed by our Organic freshness Guarantee
                            </span>

                            <div className="flex items-center gap-2 w-full sm:w-auto">
                              {/* Reorder Basket */}
                              <button
                                onClick={() => {
                                  // reorder basket items
                                  const itemsToAdd = ord.items.map((it) => {
                                    const fruit = fruits.find((f) => f.id === it.productId);
                                    return { product: fruit, quantity: it.quantity };
                                  }).filter(item => item.product !== undefined) as CartItem[];

                                  if (itemsToAdd.length === 0) {
                                    alert('Sorry, none of these fruits are currently available in our system data.');
                                    return;
                                  }

                                  let updatedCart = [...cart];
                                  itemsToAdd.forEach((toAdd) => {
                                    const existingIdx = updatedCart.findIndex(c => c.product.id === toAdd.product.id);
                                    if (existingIdx > -1) {
                                      updatedCart[existingIdx].quantity += toAdd.quantity;
                                    } else {
                                      updatedCart.push(toAdd);
                                    }
                                  });

                                  syncCart(updatedCart);
                                  setIsCartOpen(true);
                                }}
                                className="flex-grow sm:flex-grow-0 bg-brand-green hover:bg-brand-green-light text-white text-[11px] font-black uppercase tracking-wider px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition-all flex items-center justify-center gap-1.5"
                              >
                                <ShoppingBag className="w-3.5 h-3.5 text-brand-gold" />
                                <span>Reorder This Basket</span>
                              </button>

                              {/* Print mock invoice */}
                              <button
                                onClick={() => {
                                  alert(`
=== ECO-LIVE PRODUCE INVOICE ===
Order Ref: ${ord.id}
Client: ${ord.customerName}
Address: ${ord.deliveryAddress}
Contact: ${ord.phoneNumber}

Items Dispatched:
${ord.items.map(it => ` - ${it.name} [x${it.quantity}] @ ₦${it.priceOnOrder.toLocaleString()}`).join('\n')}

Products Subtotal: ₦${ord.subtotal.toLocaleString()}
Courier logistics: ${ord.shippingFee === 0 ? 'FREE' : `₦${ord.shippingFee.toLocaleString()}`}
Billing Settled:  ₦${ord.total.toLocaleString()}

Thank you for promoting pesticide-free community farming!
================================
`);
                                }}
                                className="bg-white hover:bg-brand-cream border border-brand-border text-brand-green px-3.5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all flex items-center gap-1.5"
                                title="Print Invoice / View Receipt"
                              >
                                <Receipt className="w-3.5 h-3.5" />
                                <span className="hidden md:inline">Print Memo</span>
                              </button>

                              {/* Cancel Shipment */}
                              {isPending && (
                                <button
                                  onClick={() => {
                                    const confirmCancel = window.confirm('Are you absolutely certain you want to cancel this fresh dispatch? Sourced produce will be unreserved.');
                                    if (!confirmCancel) return;
                                    
                                    // Update locally
                                    const newOrdersList = orders.map((o) => {
                                      if (o.id === ord.id) {
                                        return { ...o, status: 'Cancelled' as const };
                                      }
                                      return o;
                                    });
                                    setOrders(newOrdersList);

                                    // Update DB
                                    db.updateOrderStatus(ord.id, 'Cancelled');
                                    refreshCatalogs();
                                  }}
                                  className="bg-red-50 hover:bg-red-100/80 border border-red-200 text-red-500 px-3.5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all"
                                >
                                  Cancel Dispatch
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </motion.div>
          )}

          {/* VIEW B: SELLER CONTROL DESK */}
          {currentView === 'admin' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ duration: 0.3 }}
              className="py-12 px-6 md:px-12 max-w-7xl mx-auto w-full space-y-10"
            >
              
              {/* ADMIN LOGIN SHIFT */}
              {!isAdminAuthorized ? (
                <div className="max-w-md mx-auto py-16 px-8 bg-white border border-brand-border rounded-3xl shadow-lg mt-12 text-center select-none space-y-6">
                  <div className="w-14 h-14 bg-brand-green/10 text-brand-green flex items-center justify-center rounded-full mx-auto">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  
                  <div className="space-y-1">
                    <h2 className="font-display font-black text-2xl text-brand-green uppercase tracking-tight">Seller Control Center</h2>
                    <p className="text-xs text-brand-muted uppercase tracking-wider font-semibold">
                      Submit Master Access credentials below to access catalogs, restock levels, and track outgoing deliveries.
                    </p>
                  </div>

                  <form onSubmit={handleAdminLogin} className="space-y-4 font-sans text-left">
                    <div>
                      <label className="block text-[9px] font-mono text-brand-muted uppercase font-bold tracking-wider mb-2">Access PIN Key</label>
                      <input 
                        type="password"
                        placeholder="••••"
                        value={adminPasscode}
                        onChange={(e) => setAdminPasscode(e.target.value)}
                        className="w-full text-center text-lg font-mono tracking-widest p-3 bg-brand-cream border border-brand-border focus:border-brand-green rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-green placeholder:opacity-50"
                        autoFocus
                      />
                      <p className="text-[10px] text-brand-muted text-center mt-3 uppercase font-mono tracking-normal leading-relaxed">
                        Demo Sandbox Pin: <strong className="text-brand-green">Leaving Bank Key empty OR entering "1234"</strong> triggers portal access safely.
                      </p>
                    </div>

                    {adminAuthError && (
                      <p className="text-[10px] text-brand-red font-bold uppercase text-center">{adminAuthError}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-[#1E4E36] hover:bg-brand-green-light text-white text-xs font-black uppercase tracking-widest py-4.5 rounded-xl transition-all cursor-pointer shadow-sm"
                    >
                      Authorize Access Control
                    </button>
                  </form>
                </div>
              ) : (
                /* SELLER CONSOLE GATE */
                <div className="space-y-10">
                  
                  {/* Dashboard header values */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-brand-border">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-brand-green rounded-xl flex items-center justify-center text-brand-gold shadow-sm">
                        <Leaf className="w-6 h-6 fill-brand-gold text-brand-gold animate-bounce" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 select-none">
                          <h2 className="font-display font-black text-2xl text-brand-green uppercase tracking-tight">Seller Control Desk</h2>
                          <span className="bg-brand-gold text-[#1E4E36] font-mono text-[9px] uppercase font-black px-2.5 py-1 rounded-full">Owner Access</span>
                        </div>
                        <p className="text-xs text-brand-muted font-semibold uppercase tracking-wider mt-0.5">
                          Configure live stocks, update harvest values, and check customer delivery coordinates in real-time.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setIsAdminAuthorized(false);
                        setAdminPasscode('');
                      }}
                      className="text-xs font-bold text-brand-muted hover:text-brand-charcoal bg-white border border-brand-border hover:bg-brand-cream/60 py-2.5 px-4 rounded-xl transition-all cursor-pointer shadow-sm w-full md:w-auto"
                    >
                      Lock Session
                    </button>
                  </div>

                  {/* Active statistical indexes - bento grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 select-none font-sans">
                    {/* Stat card 1: Realized Sales */}
                    <div className="bg-white border border-brand-border p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                      <div className="w-12 h-12 bg-[#EEF6F2] rounded-xl flex items-center justify-center text-[#1E4E36] flex-shrink-0">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[9px] text-brand-muted uppercase font-bold tracking-widest leading-none pb-1">Realized Revenue</p>
                        <p className="font-mono text-2xl font-black text-[#1C3224] leading-none">₦{totalRevenue.toLocaleString()}</p>
                        <p className="text-[9px] text-brand-green font-bold mt-1 uppercase">From Delivered Logs</p>
                      </div>
                    </div>

                    {/* Stat card 2: Pending Pipeline */}
                    <div className="bg-white border border-brand-border p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                      <div className="w-12 h-12 bg-[#FCFAF0] rounded-xl flex items-center justify-center text-brand-gold flex-shrink-0">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[9px] text-brand-muted uppercase font-bold tracking-widest leading-none pb-1">In Pipeline Orders</p>
                        <p className="font-mono text-2xl font-black text-[#1C3224] leading-none">₦{pendingRevenue.toLocaleString()}</p>
                        <p className="text-[9px] text-brand-gold font-bold mt-1 uppercase">Pending checkout items</p>
                      </div>
                    </div>

                    {/* Stat card 3: Out of Stocks */}
                    <div className="bg-white border border-brand-border p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                      <div className="w-12 h-12 bg-[#FDECEE] rounded-xl flex items-center justify-center text-brand-red flex-shrink-0">
                        <X className="w-6 h-6 stroke-[3px]" />
                      </div>
                      <div>
                        <p className="text-[9px] text-brand-muted uppercase font-bold tracking-widest leading-none pb-1">Out Of Stock Fruits</p>
                        <p className="font-mono text-2xl font-black text-[#1C3224] leading-none">{outOfStockCount} Items</p>
                        <p className="text-[9px] text-brand-red font-bold mt-1 uppercase">Requires instant Sourcing</p>
                      </div>
                    </div>

                    {/* Stat card 4: Total logs count */}
                    <div className="bg-white border border-brand-border p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                      <div className="w-12 h-12 bg-[#EEF6F2] rounded-xl flex items-center justify-center text-[#1E4E36] flex-shrink-0">
                        <Package className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[9px] text-brand-muted uppercase font-bold tracking-widest leading-none pb-1">Total Checkout Logs</p>
                        <p className="font-mono text-2xl font-black text-[#1C3224] leading-none">{orders.length} orders</p>
                        <p className="text-[9px] text-brand-green font-bold mt-1 uppercase">Customer entries stored</p>
                      </div>
                    </div>
                  </div>

                  {/* Operational sections layout split */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    
                    {/* LEFT PANEL: HARVEST INVENTORY CRUD MANAGEMENT (Span 8) */}
                    <div className="lg:col-span-8 space-y-6">
                      
                      {/* Sub-Header panel controllers */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-brand-border select-none">
                        <div className="flex items-center gap-2">
                          <Package className="w-5 h-5 text-brand-green" />
                          <h3 className="font-display font-extrabold text-lg text-brand-green uppercase tracking-tight">Active Fruit Catalog inventory</h3>
                        </div>

                        {!isAddingFruit && (
                          <button
                            onClick={() => {
                              setEditingFruit(null);
                              setFruitForm({
                                name: '',
                                description: '',
                                longDescription: '',
                                price: 4.99,
                                unit: '1 Kg',
                                category: 'Produce',
                                imageUrl: '',
                                rating: 4.8,
                                reviewsCount: 15,
                                discount: 0,
                                calories: 100,
                                benefits: 'Vitamin C booster, Healthy fibers',
                                origin: 'L.F.A fresh Orchards',
                                stock: 25,
                                isFeatured: true,
                                isBestSeller: false
                              });
                              setIsAddingFruit(true);
                            }}
                            className="bg-brand-green hover:bg-brand-green-light text-white font-black text-[10px] uppercase tracking-widest py-3 px-5 rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-2"
                            id="add-fruit-trigger"
                          >
                            <Plus className="w-4 h-4 text-brand-gold stroke-[3px]" />
                            <span>Append New Fruit</span>
                          </button>
                        )}
                      </div>

                      {/* CREATE / EDIT STOCK FORM POP */}
                      {isAddingFruit && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white p-6 sm:p-8 rounded-3xl border border-brand-border shadow-md space-y-6"
                        >
                          <div className="flex items-center justify-between pb-3 border-b border-brand-border">
                            <h4 className="font-display font-black text-base text-brand-green uppercase tracking-tight flex items-center gap-2">
                              <Sparkles className="w-4.5 h-4.5 text-brand-gold fill-brand-gold animate-spin duration-3000" />
                              <span>{editingFruit ? `Modify Values: ${editingFruit.name}` : 'Append Fresh Fruit Sourcing'}</span>
                            </h4>
                            <button
                              onClick={() => {
                                setIsAddingFruit(false);
                                setEditingFruit(null);
                              }}
                              className="text-xs font-mono font-bold text-brand-muted hover:text-brand-charcoal"
                            >
                              [CANCEL]
                            </button>
                          </div>

                          <form onSubmit={handleSaveInventoryFruit} className="space-y-4 font-sans text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Fruit Name *</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Alphonso Mangoes"
                                  value={fruitForm.name}
                                  onChange={(e) => setFruitForm({ ...fruitForm, name: e.target.value })}
                                  className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none"
                                  required
                                />
                              </div>

                              <div>
                                <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Category Group *</label>
                                <select
                                  value={fruitForm.category}
                                  onChange={(e) => setFruitForm({ ...fruitForm, category: e.target.value as any })}
                                  className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none uppercase font-bold text-brand-charcoal"
                                >
                                  <option value="Produce">Farmed Greens & Produce</option>
                                  <option value="Berries">Organic Berries</option>
                                  <option value="Tropical">Golden Tropicals</option>
                                  <option value="Citrus">Zesty Citrus</option>
                                  <option value="Organic">Organic Specials</option>
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
                              <div>
                                <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Price (₦) *</label>
                                <input
                                  type="number"
                                  step="any"
                                  value={fruitForm.price}
                                  onChange={(e) => setFruitForm({ ...fruitForm, price: parseFloat(e.target.value) })}
                                  className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none font-bold"
                                  required
                                />
                              </div>

                              <div>
                                <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Unit scale *</label>
                                <input
                                  type="text"
                                  placeholder="e.g. 1 Kg, Piece, 3 Pack"
                                  value={fruitForm.unit}
                                  onChange={(e) => setFruitForm({ ...fruitForm, unit: e.target.value })}
                                  className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none font-bold"
                                  required
                                />
                              </div>

                              <div>
                                <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Stock Quota *</label>
                                <input
                                  type="number"
                                  value={fruitForm.stock}
                                  onChange={(e) => setFruitForm({ ...fruitForm, stock: parseInt(e.target.value) })}
                                  className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none font-bold"
                                  required
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
                              <div>
                                <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Discount (0 to 100) %</label>
                                <input
                                  type="number"
                                  min="0"
                                  max="99"
                                  value={fruitForm.discount}
                                  onChange={(e) => setFruitForm({ ...fruitForm, discount: parseInt(e.target.value) })}
                                  className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none font-bold"
                                />
                              </div>

                              <div>
                                <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Calories (kcal)</label>
                                <input
                                  type="number"
                                  value={fruitForm.calories}
                                  onChange={(e) => setFruitForm({ ...fruitForm, calories: parseInt(e.target.value) })}
                                  className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none font-bold"
                                />
                              </div>

                              <div>
                                <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Orchard Origin</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Florida Groves"
                                  value={fruitForm.origin}
                                  onChange={(e) => setFruitForm({ ...fruitForm, origin: e.target.value })}
                                  className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none font-bold"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Short Catalog Blurb *</label>
                              <input
                                type="text"
                                placeholder="A crisp, beautiful blurb of fruit characteristics..."
                                value={fruitForm.description}
                                onChange={(e) => setFruitForm({ ...fruitForm, description: e.target.value })}
                                className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Benefits (Comma-separated logs) *</label>
                              <input
                                type="text"
                                placeholder="e.g. Supports hydration, Dense in lycopene, Aids brain health"
                                value={fruitForm.benefits}
                                onChange={(e) => setFruitForm({ ...fruitForm, benefits: e.target.value })}
                                className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-[9px] font-mono uppercase tracking-wider text-brand-muted mb-1 font-bold">Dynamic visual URL (leave blank for default)</label>
                              <input
                                type="url"
                                placeholder="https://unsplash.com/..."
                                value={fruitForm.imageUrl}
                                onChange={(e) => setFruitForm({ ...fruitForm, imageUrl: e.target.value })}
                                className="w-full p-2.5 bg-[#FAF8F5]/50 border border-brand-border rounded-xl focus:border-brand-green focus:outline-none placeholder:lowercase"
                              />
                            </div>

                            <div className="flex gap-12 pt-1 uppercase font-bold text-[10px] text-brand-charcoal">
                              <label className="relative flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={fruitForm.isFeatured}
                                  onChange={(e) => setFruitForm({ ...fruitForm, isFeatured: e.target.checked })}
                                  className="w-4 h-4 text-brand-green bg-brand-cream border-brand-border focus:ring-brand-green rounded"
                                />
                                <span>Featured Item</span>
                              </label>

                              <label className="relative flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={fruitForm.isBestSeller}
                                  onChange={(e) => setFruitForm({ ...fruitForm, isBestSeller: e.target.checked })}
                                  className="w-4 h-4 text-brand-green bg-brand-cream border-brand-border focus:ring-brand-green rounded"
                                />
                                <span>Best Seller</span>
                              </label>
                            </div>

                            <button
                              type="submit"
                              className="w-full h-12 bg-brand-green hover:bg-brand-green-light text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
                              id="inventory-fruit-submit"
                            >
                              <CheckCircle className="w-5 h-5 text-brand-gold" />
                              <span>{editingFruit ? 'Deploy Modified Specifications' : 'Save Fresh Fruit Sourcing'}</span>
                            </button>
                          </form>
                        </motion.div>
                      )}

                      {/* LIVE HARVEST DATA LIST TABLE */}
                      <div className="bg-white rounded-3xl border border-brand-border shadow-sm overflow-hidden overflow-x-auto min-w-full">
                        <table className="min-w-full text-[11px] font-sans text-left uppercase font-semibold text-brand-charcoal border-collapse">
                          <thead className="bg-[#1E4E36] text-white text-[10px] font-black uppercase tracking-wider font-mono">
                            <tr>
                              <th className="py-4.5 px-6">Fruit Detail</th>
                              <th className="py-4.5 px-4 text-center">Group</th>
                              <th className="py-4.5 px-4 text-center">Value Price</th>
                              <th className="py-4.5 px-4 text-center">Off Deal</th>
                              <th className="py-4.5 px-4 text-center">Live Quota</th>
                              <th className="py-4.5 px-6 text-center">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-brand-border">
                            {fruits.map((fr) => (
                              <tr key={fr.id} className="hover:bg-brand-cream/40 transition-colors" id={`table-fruit-${fr.id}`}>
                                <td className="py-4 px-6 flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-lg overflow-hidden border border-brand-border flex-shrink-0 bg-brand-cream bg-cover">
                                    <img src={fr.imageUrl} alt={fr.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                                  </div>
                                  <div>
                                    <h5 className="font-display font-bold text-sm text-brand-green lowercase first-letter:uppercase leading-tight">{fr.name}</h5>
                                    <p className="text-[9px] text-brand-muted block font-mono">Sourced: {fr.origin}</p>
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-center text-brand-muted">{fr.category}</td>
                                <td className="py-4 px-4 text-center font-mono text-sm font-bold">₦{fr.price.toLocaleString()}<span className="text-[10px] lowercase text-brand-muted">/{fr.unit}</span></td>
                                <td className="py-4 px-4 text-center font-mono">
                                  {fr.discount ? (
                                    <span className="text-brand-red bg-brand-red/5 font-black px-2 py-0.5 rounded text-[10px]">-{fr.discount}%</span>
                                  ) : (
                                    <span className="text-brand-muted/40 font-normal">-</span>
                                  )}
                                </td>
                                <td className="py-4 px-4 text-center">
                                  <span className={`font-mono text-sm font-black px-2 py-0.5 rounded ${
                                    fr.stock === 0
                                      ? 'text-brand-red bg-brand-red/5 font-bold'
                                      : fr.stock <= 10
                                      ? 'text-brand-gold bg-brand-gold/5 font-bold'
                                      : 'text-brand-green'
                                  }`}>
                                    {fr.stock} {fr.stock === 0 ? 'RESTOCK!' : 'Active'}
                                  </span>
                                </td>
                                <td className="py-4 px-6 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      onClick={() => handleEditFruit(fr)}
                                      className="p-1.5 rounded-lg bg-[#FAF8F5] border border-brand-border text-brand-muted hover:text-brand-green cursor-pointer transition-colors"
                                      title="Edit details"
                                      id={`table-edit-${fr.id}`}
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteFruit(fr.id)}
                                      className="p-1.5 rounded-lg bg-[#FAF8F5] border border-brand-border text-brand-muted hover:text-brand-red cursor-pointer transition-colors"
                                      title="Delete item"
                                      id={`table-delete-${fr.id}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* RIGHT PANEL: LIVE INCOMING CUSTOMER ORDERS QUEUE (Span 4) */}
                    <div className="lg:col-span-4 space-y-6">
                      <div className="pb-4 border-b border-brand-border select-none">
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="w-5 h-5 text-brand-green" />
                          <h3 className="font-display font-extrabold text-lg text-brand-green uppercase tracking-tight">Checkout Orders Stream</h3>
                        </div>
                      </div>

                      {orders.length === 0 ? (
                        <div className="text-center py-16 border border-dashed border-brand-border/60 bg-white rounded-3xl space-y-3 shadow-sm select-none">
                          <Package className="w-10 h-10 text-brand-muted/35 mx-auto animate-pulse" />
                          <div className="space-y-0.5">
                            <h4 className="font-display font-semibold text-brand-green uppercase text-sm leading-tight">No incoming checkouts</h4>
                            <p className="text-[10px] text-brand-muted uppercase tracking-wide">Place order inside storefront to populate data streams in real-time!</p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {orders.map((ord) => (
                            <div 
                              key={ord.id} 
                              className={`bg-white border text-xs font-semibold uppercase rounded-2xl p-5 shadow-sm space-y-4 ${
                                ord.status === 'Cancelled' ? 'opacity-55' : ''
                              }`}
                              id={`order-log-${ord.id}`}
                            >
                              {/* Order upper strip */}
                              <div className="flex justify-between items-center border-b border-brand-border pb-2.5">
                                <div>
                                  <span className="text-[9px] font-mono text-brand-muted font-bold block">LOG KEY</span>
                                  <strong className="font-mono text-xs text-brand-green font-extrabold">{ord.id}</strong>
                                </div>
                                <div className="text-right">
                                  <span className="text-[9px] font-mono text-brand-muted font-bold block">ORDER STATUS</span>
                                  <button
                                    onClick={() => handleOrderStatusToggle(ord.id, ord.status)}
                                    className={`text-[9px] font-black tracking-widest px-2.5 py-1 rounded inline-block cursor-pointer uppercase transition-all ${
                                      ord.status === 'Delivered'
                                        ? 'bg-brand-green text-white hover:bg-brand-red hover:text-white'
                                        : ord.status === 'Cancelled'
                                        ? 'bg-brand-border text-brand-muted hover:bg-brand-green hover:text-white'
                                        : 'bg-brand-gold text-brand-green hover:bg-brand-green hover:text-white animate-pulse'
                                    }`}
                                    title="Click to cycle status"
                                    id={`status-toggle-${ord.id}`}
                                  >
                                    {ord.status}
                                  </button>
                                </div>
                              </div>

                              {/* Customer and phone specifications */}
                              <div className="space-y-1.5 text-brand-charcoal">
                                <div>
                                  <span className="text-[9px] text-brand-muted block font-extrabold">Recipient Identity</span>
                                  <p className="font-bold">{ord.customerName}</p>
                                  <p className="font-mono text-[10px] text-brand-muted lowercase font-normal">{ord.customerEmail} | {ord.phoneNumber}</p>
                                </div>
                                <div>
                                  <span className="text-[9px] text-brand-muted block font-extrabold pb-0.5">Delivery coordinate</span>
                                  <p className="text-[10px] leading-relaxed text-brand-muted lowercase first-letter:uppercase font-medium">{ord.deliveryAddress}</p>
                                </div>
                                {ord.notes && (
                                  <div className="bg-brand-cream/80 p-2 border border-brand-border/60 rounded">
                                    <span className="text-[8px] text-brand-red block font-extrabold">Dispatch memo</span>
                                    <p className="text-[9px] lowercase first-letter:uppercase leading-tight font-medium text-brand-charcoal">{ord.notes}</p>
                                  </div>
                                )}
                              </div>

                              {/* order contents list */}
                              <div className="space-y-1 bg-[#F9FBF9] border border-brand-green/5 rounded-xl p-3">
                                <span className="text-[9px] text-brand-muted block font-extrabold tracking-wider border-b border-brand-border/40 pb-1">Items Dispatching</span>
                                {ord.items.map((it, idx) => (
                                  <div key={idx} className="flex justify-between items-center text-[10px] pt-1">
                                    <span className="text-brand-charcoal font-medium">
                                      {it.name} <strong className="font-mono text-brand-green">x{it.quantity}</strong>
                                    </span>
                                    <span className="font-mono text-brand-muted">₦{(it.priceOnOrder * it.quantity).toLocaleString()}</span>
                                  </div>
                                ))}
                              </div>

                              {/* subtotal invoice footer */}
                              <div className="flex justify-between items-center pt-3 border-t border-brand-border text-brand-charcoal">
                                <span className="text-xs font-bold uppercase block text-brand-muted">Total Paid</span>
                                <span className="font-mono text-base font-black text-brand-green">₦{ord.total.toLocaleString()}</span>
                              </div>

                              {/* Log deletion controller */}
                              <div className="flex justify-end pt-1">
                                <button
                                  onClick={() => handleDeleteOrderLog(ord.id)}
                                  className="text-[10px] text-brand-muted hover:text-brand-red flex items-center gap-1 hover:underline cursor-pointer"
                                  id={`delete-ord-log-${ord.id}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Erase Record Log</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>

                  {/* SANDBOX CUSTOMER MESSAGING ARCHIVE VIEW BOARD */}
                  <div className="bg-white border border-brand-border rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
                    <div className="border-b border-brand-border pb-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-[#1E4E36]" />
                        <h4 className="font-display font-extrabold text-base text-brand-green uppercase tracking-tight">Logged Custom & Bulk Inquiries</h4>
                      </div>
                      <span className="font-mono text-xs font-bold text-brand-muted">Logged count: {customerMessages.length} inquiries</span>
                    </div>

                    {customerMessages.length === 0 ? (
                      <p className="text-center py-8 text-xs text-brand-muted font-bold uppercase tracking-wider">No customer queries currently logged.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
                        {customerMessages.map((msg) => (
                          <div key={msg.id} className="bg-brand-cream/40 border border-brand-border p-5 rounded-2xl relative text-xs font-semibold uppercase text-brand-charcoal space-y-3" id={`cust-msg-${msg.id}`}>
                            <button
                              onClick={() => {
                                const remain = customerMessages.filter((m) => m.id !== msg.id);
                                setCustomerMessages(remain);
                                localStorage.setItem('ecolive_customer_messages', JSON.stringify(remain));
                              }}
                              className="absolute top-4 right-4 text-brand-muted hover:text-brand-red cursor-pointer"
                              title="Delete inquiry record"
                              id={`delete-msg-${msg.id}`}
                            >
                              <X className="w-4.5 h-4.5" />
                            </button>

                            <div className="space-y-1">
                              <span className="text-[9px] text-[#1E4E36] bg-[#EEF6F2] font-mono px-2 py-0.5 rounded font-black inline-block uppercase pb-0.5">Focus: {msg.subject}</span>
                              <h5 className="font-bold text-sm text-brand-green font-display lowercase first-letter:uppercase">{msg.name}</h5>
                              <p className="font-mono text-[10px] text-brand-muted lowercase font-normal leading-relaxed">{msg.email}</p>
                            </div>

                            <p className="bg-white p-3 rounded-xl border border-brand-border/60 uppercase font-medium leading-relaxed tracking-wider text-[10px] text-brand-charcoal lowercase first-letter:uppercase">
                              "{msg.message}"
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* CORE MODAL DIALOGS OVERLAYS */}
      {/* 1. Fruit Modal Detailing Overlay */}
      <AnimatePresence>
        {selectedFruit && (
          <FruitModal 
            fruit={selectedFruit}
            onClose={() => setSelectedFruit(null)}
            onAddToCart={(qty) => handleAddToCart(selectedFruit, qty)}
            isWishlisted={wishlist.includes(selectedFruit.id)}
            onToggleWishlist={() => handleToggleWishlist(selectedFruit.id)}
          />
        )}
      </AnimatePresence>

      {/* 2. Side Cart Drawer Slide */}
      <AnimatePresence>
        {isCartOpen && (
          <CartDrawer 
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onCheckout={() => {
              setIsCartOpen(false);
              setIsCheckoutOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      {/* 3. Checkout Coordinate Overlay */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <CheckoutModal 
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            cartItems={cart}
            onOrderSuccess={handleOrderSuccess}
          />
        )}
      </AnimatePresence>

      {/* LIVE FOOTER DETAILS */}
      <footer className="w-full bg-[#1C2520] text-white py-16 px-6 md:px-12 border-t border-brand-green-light/25 select-none font-sans">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          
          {/* Brand footer descriptions */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-green flex items-center justify-center text-brand-gold font-bold">
                <Leaf className="w-4 h-4 text-brand-gold fill-brand-gold animate-bounce" />
              </div>
              <h4 className="font-display font-black text-xl tracking-tighter text-white">L.F.A<span className="text-brand-gold italic font-semibold text-base">fresh</span></h4>
            </div>
            
            <p className="text-xs text-white/50 leading-relaxed uppercase tracking-wider">
              L.F.A fresh represents the absolute peaks of fresh biodynamic sourcing. Cultivated without synthetic stimulants, handpicked in early-mornings, and safely packed in organic bundles. Sourcing you can trust.
            </p>

            <p className="font-mono text-[9px] text-[#FABD2F] uppercase tracking-widest font-bold">
              © 2026 L.F.A fresh Inc. All Sourcing Rights Reserved.
            </p>
          </div>

          {/* Quick linkages columns */}
          <div className="grid grid-cols-2 gap-8 md:col-span-5 text-xs font-semibold uppercase tracking-widest text-white/85">
            <div className="space-y-3">
              <h5 className="font-display font-extrabold text-[#FABD2F] tracking-wide text-[10px] opacity-90">Sourcing Indexes</h5>
              <div className="flex flex-col gap-2 text-white/60">
                <button onClick={() => { setView('store'); setSelectedCategory('Produce'); }} className="hover:underline hover:text-white transition-all text-left">Farmed Produce</button>
                <button onClick={() => { setView('store'); setSelectedCategory('Berries'); }} className="hover:underline hover:text-white transition-all text-left">Organic Berries</button>
                <button onClick={() => { setView('store'); setSelectedCategory('Citrus'); }} className="hover:underline hover:text-white transition-all text-left">Zesty Citrus</button>
                <button onClick={() => { setView('store'); setSelectedCategory('Tropical'); }} className="hover:underline hover:text-white transition-all text-left">Golden Tropical</button>
              </div>
            </div>

            <div className="space-y-3">
              <h5 className="font-display font-extrabold text-[#FABD2F] tracking-wide text-[10px] opacity-90">Owner / Client Gates</h5>
              <div className="flex flex-col gap-2 text-white/60">
                <button onClick={() => { setView('admin'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:underline hover:text-white transition-all text-left">Seller Control Desk</button>
                <button onClick={() => { setView('store'); setSelectedCategory('Deals'); }} className="hover:underline hover:text-white transition-all text-left">Promotional Harvests</button>
                <button onClick={() => { setView('store'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:underline hover:text-white transition-all text-left">Active Storefront</button>
              </div>
            </div>
          </div>

          {/* Hotline contacts block */}
          <div className="md:col-span-3 space-y-4 font-mono">
            <h5 className="font-display font-extrabold text-[#FABD2F] tracking-wide text-[10px] uppercase font-bold">L.F.A fresh Dispatched Hub</h5>
            
            <div className="space-y-2 text-xs uppercase text-white/60 font-semibold leading-relaxed">
              <p>📍 Sourcing Hubs: Nigeria and Northern States</p>
              <p>⏰ Log Dispatches: 24/7 Home delivery</p>
              <p className="text-white">✉️ contact: lawalfaruq51108@gmail.com</p>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-white/5">
              <PhoneCall className="w-4 h-4 text-brand-gold" />
              <strong className="text-sm font-black text-white">09041856373</strong>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
