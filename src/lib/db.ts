import { Fruit, Order } from '../types';

// Premium Unsplash fruit imagery for high-definition visual appeal
export const FRUIT_IMAGES = {
  mango: 'https://images.unsplash.com/photo-1553279768-865429fa0078?q=80&w=600&auto=format&fit=crop',
  strawberry: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?q=80&w=600&auto=format&fit=crop',
  watermelon: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=600&auto=format&fit=crop',
  lemon: 'https://images.unsplash.com/photo-1590502593747-42a996133562?q=80&w=600&auto=format&fit=crop',
  banana: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?q=80&w=600&auto=format&fit=crop',
  blueberry: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?q=80&w=600&auto=format&fit=crop',
  pineapple: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?q=80&w=600&auto=format&fit=crop',
  apple: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?q=80&w=600&auto=format&fit=crop',
  avocado: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?q=80&w=600&auto=format&fit=crop',
  dates: '/src/assets/images/dates_fruit_1779535002485.png',
  genericFruit: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?q=80&w=600&auto=format&fit=crop'
};

const INITIAL_FRUITS: Fruit[] = [
  {
    id: 'fruit-mango',
    name: 'Alphonso Sweet Mangoes',
    description: 'Direct from organic tropical orchards. Fiberless, aromatic, and buttery gold pulp.',
    longDescription: 'Renowned as the King of Mangoes, our premium Alphonsos are handpicked at optimal maturity from eco-certified coastal orchards. Characterized by an incredibly rich, sweet aroma, deep saffron flesh, and luxurious fiberless texture, they are a rich source of antioxidants and Vitamin A.',
    price: 22500,
    unit: '1 Kg',
    category: 'Tropical',
    imageUrl: FRUIT_IMAGES.mango,
    rating: 4.9,
    reviewsCount: 148,
    discount: 15,
    originalPrice: 26500,
    calories: 150,
    nutrition: { carbs: '37g', water: '83%', protein: '1.4g', vitaminC: '96%' },
    benefits: ['Supports immune health', 'Rich in powerful carotenoids', 'Aids digestive comfort'],
    origin: 'Maharashtra Orchards',
    stock: 24,
    isFeatured: true,
    isBestSeller: true
  },
  {
    id: 'fruit-strawberry',
    name: 'Organic Ruby Strawberries',
    description: 'Morning picked, plump, and thoroughly sweetened standard berries.',
    longDescription: 'Grown on high-altitude organic fields, these field-ripened alpine strawberries offer a pure taste. They are loaded with rich juice, high natural sucrose, and a vibrant crimson skin. Perfect for fresh recipes, parfaits, or paired with premium cream.',
    price: 10500,
    unit: '400g Pack',
    category: 'Berries',
    imageUrl: FRUIT_IMAGES.strawberry,
    rating: 4.8,
    reviewsCount: 94,
    discount: 10,
    originalPrice: 11600,
    calories: 120,
    nutrition: { carbs: '31g', water: '91%', protein: '0.8g', vitaminC: '120%' },
    benefits: ['Extremely high in antioxidants', 'Regulates blood glucose', 'Promotes skin elasticity'],
    origin: 'Oregon Farms',
    stock: 35,
    isFeatured: true,
    isBestSeller: true
  },
  {
    id: 'fruit-watermelon',
    name: 'Golden Crest Watermeleons',
    description: 'Extremely sweet, deeply hydrating seedless watermelons.',
    longDescription: 'Crisp and satisfyingly sweet, this seedless watermelon cultivar delivers instant hydration and recovery. Cultivated in rich soils with optimal sunlight exposure, every melon is tapped for acoustic maturity before being packed.',
    price: 13500,
    unit: '1 Piece (4-5kg)',
    category: 'Tropical',
    imageUrl: FRUIT_IMAGES.watermelon,
    rating: 4.7,
    reviewsCount: 61,
    discount: 20,
    originalPrice: 16800,
    calories: 180,
    nutrition: { carbs: '45g', water: '92%', protein: '2.0g', vitaminC: '42%' },
    benefits: ['Contains rich lycopene nutrients', 'Ultimate visual athletic hydration', 'Aids muscle recovery'],
    origin: 'Southern Valley Soils',
    stock: 12,
    isFeatured: true,
    isBestSeller: false
  },
  {
    id: 'fruit-lemon',
    name: 'Sun-Soaked California Lemons',
    description: 'Bright citrus bursts, highly aromatic skin, and nutrient rich.',
    longDescription: 'Untreated and wax-free lemons grown in coastal citrus forests. Yielding an impressive juice volume and highly pure volatile oils, they act as the ultimate flavor booster or everyday early-morning standard detoxifier.',
    price: 5200,
    unit: '1 Kg',
    category: 'Citrus',
    imageUrl: FRUIT_IMAGES.lemon,
    rating: 4.6,
    reviewsCount: 78,
    calories: 45,
    nutrition: { carbs: '11g', water: '89%', protein: '0.6g', vitaminC: '150%' },
    benefits: ['Excellent source of dietary fiber', 'Aids digestion and liver detox', 'Vibrant alkalizing properties'],
    origin: 'Ventura Citrus Grove',
    stock: 50,
    isFeatured: false,
    isBestSeller: true
  },
  {
    id: 'fruit-banana',
    name: 'Premium Cavendish Bananas',
    description: 'Naturally creamy bananas, sweet, and rich with essential potassium.',
    longDescription: 'Sustainably farmed, perfectly curved Cavendish bananas. Picked green and allowed to naturally color, they represent a secure source of active carbs, fibers, and essential mineral recovery for athletes and children.',
    price: 3700,
    unit: '1.2 Kg Bundle',
    category: 'Produce',
    imageUrl: FRUIT_IMAGES.banana,
    rating: 4.9,
    reviewsCount: 210,
    calories: 160,
    nutrition: { carbs: '42g', water: '75%', protein: '2.1g', vitaminC: '20%' },
    benefits: ['Provides robust instant energy', 'Maintains optimal heart pressure', 'Supports healthy stomach linings'],
    origin: 'Ecuador Valleys',
    stock: 65,
    isFeatured: true,
    isBestSeller: true
  },
  {
    id: 'fruit-blueberry',
    name: 'Wild Blueberry Premium Cups',
    description: 'Tiny dynamic forest berries packed with powerful anthocyanin.',
    longDescription: 'These sub-zero native blueberries are tiny but deliver an intense sweet-sour punch. Possessing thick dark blue skin sheets, they pack more nutritional density and skin-protecting antioxidant properties than standard cultivated blueberries.',
    price: 11900,
    unit: '300g Cup',
    category: 'Berries',
    imageUrl: FRUIT_IMAGES.blueberry,
    rating: 4.9,
    reviewsCount: 116,
    discount: 40,
    originalPrice: 19900,
    calories: 95,
    nutrition: { carbs: '21g', water: '84%', protein: '1.1g', vitaminC: '75%' },
    benefits: ['Promotes superb brain fitness', 'Incredible eye & nerve defenses', 'Excellent cardiorespiratory support'],
    origin: 'Maine Wildwoods',
    stock: 18,
    isFeatured: true,
    isBestSeller: true
  },
  {
    id: 'fruit-pineapple',
    name: 'Maui Gold Sweet Pineapples',
    description: 'Golden sweet pulp, low acidity, and aromatic tropical zest.',
    longDescription: 'Selected Maui Gold cultivar, celebrated for its naturally high sugar content, very low acidity, and gorgeous outer golden mesh. Infused with bromelain enzymes, it is perfect for assisting digestion and adding tropical sunshine to your table.',
    price: 7500,
    unit: '1 Piece',
    category: 'Tropical',
    imageUrl: FRUIT_IMAGES.pineapple,
    rating: 4.5,
    reviewsCount: 42,
    calories: 140,
    nutrition: { carbs: '35g', water: '86%', protein: '1.2g', vitaminC: '110%' },
    benefits: ['High anti-inflammatory bromelain', 'Speeds healing processes', 'Soothes throat irritation'],
    origin: 'Maui Farms, Hawaii',
    stock: 22,
    isFeatured: false,
    isBestSeller: false
  },
  {
    id: 'fruit-apple',
    name: 'Crimson Organic Gala Apples',
    description: 'Crisp bite, honey-like sweetness, and completely pesticide-free.',
    longDescription: 'Naturally crossbred Gala apples from biodynamic organic mountain-side fields. Their crispness remains intact for weeks when chilled. Their sweet flavor makes them the perfect snack, salad crunch, or standard kids lunchbox favorite.',
    price: 8900,
    unit: '1 Kg (approx 5-6 fruits)',
    category: 'Organic',
    imageUrl: FRUIT_IMAGES.apple,
    rating: 4.8,
    reviewsCount: 132,
    calories: 110,
    nutrition: { carbs: '28g', water: '86%', protein: '0.5g', vitaminC: '15%' },
    benefits: ['Excellent prebiotic pectin fiber', 'Regulates gut microbes', 'Cleans teeth naturally'],
    origin: 'Washington Orchards',
    stock: 45,
    isFeatured: true,
    isBestSeller: true
  },
  {
    id: 'fruit-avocado',
    name: 'Biodynamic Hass Avocados',
    description: 'Velvety smooth green flesh, rich in healthy fats.',
    longDescription: 'Rich and buttery smooth, our organic Hass avocados are packed with heart-healthy monounsaturated fatty acids and dietary fibers. Harvested with care in volcanic soils, they ripen beautifully on your counter within 3-4 days.',
    price: 9750,
    unit: '3 Pack',
    category: 'Organic',
    imageUrl: FRUIT_IMAGES.avocado,
    rating: 4.8,
    reviewsCount: 89,
    discount: 10,
    originalPrice: 10800,
    calories: 240,
    nutrition: { carbs: '12g', water: '73%', protein: '3.0g', vitaminC: '25%' },
    benefits: ['Absorbs fat-soluble vitamins', 'Supports stable cholesterol', 'Dense with vitamin E and potassium'],
    origin: 'Michoacán Highlands',
    stock: 28,
    isFeatured: true,
    isBestSeller: false
  },
  {
    id: 'fruit-dates',
    name: 'Premium Medjool Dates',
    description: 'Lusciously sweet, soft, maple-syrup rich organic amber dates.',
    longDescription: 'Known as the "Diamond of Dates", our USDA-certified organic Medjool dates are hand-selected from oasis palms. Offering a meaty texture, caramelized deep amber flesh, and natural, clean syrup notes, they serve as an excellent active restoration source loaded with natural sugar, potassium, and beneficial fibers.',
    price: 18500,
    unit: '1 Kg',
    category: 'Organic',
    imageUrl: FRUIT_IMAGES.dates,
    rating: 4.9,
    reviewsCount: 124,
    discount: 10,
    originalPrice: 20500,
    calories: 280,
    nutrition: { carbs: '75g', water: '21%', protein: '2.5g', vitaminC: '15%' },
    benefits: ['High in natural sweet energy', 'Source of natural dietary fiber', 'Dense in essential dietary trace minerals'],
    origin: 'Dutse Date Palms',
    stock: 40,
    isFeatured: true,
    isBestSeller: true
  }
];

class DatabaseEngine {
  private fruits: Fruit[] = [];
  private orders: Order[] = [];
  private initialized = false;

  constructor() {
    this.reload();
  }

  private reload() {
    try {
      const storedFruits = localStorage.getItem('ecolive_fruits_v3');
      if (storedFruits) {
        this.fruits = JSON.parse(storedFruits);
      } else {
        this.fruits = [...INITIAL_FRUITS];
        localStorage.setItem('ecolive_fruits_v3', JSON.stringify(this.fruits));
      }

      const storedOrders = localStorage.getItem('ecolive_orders_v2');
      if (storedOrders) {
        this.orders = JSON.parse(storedOrders);
      } else {
        this.orders = [];
        localStorage.setItem('ecolive_orders_v2', JSON.stringify([]));
      }
    } catch (e) {
      this.fruits = [...INITIAL_FRUITS];
      this.orders = [];
    }
    this.initialized = true;
  }

  // Fruit CRUD operations for the Fruit Seller control panel
  public getFruits(): Fruit[] {
    if (!this.initialized) this.reload();
    return [...this.fruits];
  }

  public addFruit(fruitData: Omit<Fruit, 'id'>): Fruit {
    if (!this.initialized) this.reload();
    const id = 'fruit_' + Math.random().toString(36).substr(2, 9);
    const newFruit: Fruit = {
      ...fruitData,
      id
    };
    this.fruits.push(newFruit);
    localStorage.setItem('ecolive_fruits_v3', JSON.stringify(this.fruits));
    return newFruit;
  }

  public updateFruit(id: string, updatedData: Partial<Fruit>): Fruit {
    if (!this.initialized) this.reload();
    this.fruits = this.fruits.map((f) => {
      if (f.id === id) {
        const product = { ...f, ...updatedData };
        // Recalculate original price if price or discount changes
        if (updatedData.price !== undefined || updatedData.discount !== undefined) {
          const discountPct = product.discount || 0;
          if (discountPct > 0) {
            product.originalPrice = Number((product.price / (1 - discountPct / 100)).toFixed(2));
          } else {
            product.originalPrice = undefined;
          }
        }
        return product;
      }
      return f;
    });
    localStorage.setItem('ecolive_fruits_v3', JSON.stringify(this.fruits));
    const fruit = this.fruits.find((f) => f.id === id);
    if (!fruit) throw new Error('Fruit not found');
    return fruit;
  }

  public deleteFruit(id: string): void {
    if (!this.initialized) this.reload();
    this.fruits = this.fruits.filter((f) => f.id !== id);
    localStorage.setItem('ecolive_fruits_v3', JSON.stringify(this.fruits));
  }

  // Order Operations
  public getOrders(): Order[] {
    if (!this.initialized) this.reload();
    return [...this.orders].sort((a, b) => b.createdAt - a.createdAt);
  }

  public addOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): Order {
    if (!this.initialized) this.reload();
    const id = 'order_' + Math.random().toString(36).substr(2, 9);
    const newOrder: Order = {
      ...orderData,
      id,
      createdAt: Date.now(),
      status: 'Pending'
    };
    
    // Deduct stock levels for purchased items
    this.fruits = this.fruits.map((fruit) => {
      const orderItem = newOrder.items.find((item) => item.productId === fruit.id);
      if (orderItem) {
        return {
          ...fruit,
          stock: Math.max(0, fruit.stock - orderItem.quantity)
        };
      }
      return fruit;
    });
    localStorage.setItem('ecolive_fruits_v3', JSON.stringify(this.fruits));

    this.orders.push(newOrder);
    localStorage.setItem('ecolive_orders_v2', JSON.stringify(this.orders));
    return newOrder;
  }

  public updateOrderStatus(id: string, status: 'Pending' | 'Delivered' | 'Cancelled'): Order {
    if (!this.initialized) this.reload();
    this.orders = this.orders.map((ord) => {
      if (ord.id === id) {
        return { ...ord, status };
      }
      return ord;
    });
    localStorage.setItem('ecolive_orders_v2', JSON.stringify(this.orders));
    const updated = this.orders.find((ord) => ord.id === id);
    if (!updated) throw new Error('Order not found');
    return updated;
  }

  public deleteOrder(id: string): void {
    if (!this.initialized) this.reload();
    this.orders = this.orders.filter((ord) => ord.id !== id);
    localStorage.setItem('ecolive_orders_v2', JSON.stringify(this.orders));
  }
}

export const db = new DatabaseEngine();
