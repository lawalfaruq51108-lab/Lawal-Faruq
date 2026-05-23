export type FruitCategory = 'Produce' | 'Berries' | 'Tropical' | 'Citrus' | 'Organic' | 'Deals';

export interface Fruit {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  price: number; // e.g. 12.01
  unit: string; // e.g. "Kg", "900g Pack", "Piece"
  category: FruitCategory;
  imageUrl: string;
  rating: number; // e.g. 4.8
  reviewsCount: number;
  discount?: number; // percentage discount (e.g. 40 for 40% off)
  originalPrice?: number; // computed or explicit original price
  calories?: number;
  nutrition?: {
    carbs: string;
    water: string;
    protein: string;
    vitaminC: string;
  };
  benefits: string[];
  origin: string;
  stock: number;
  isFeatured: boolean;
  isBestSeller: boolean;
}

export interface CartItem {
  product: Fruit;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  deliveryAddress: string;
  phoneNumber: string;
  notes?: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    priceOnOrder: number;
  }[];
  subtotal: number;
  shippingFee: number;
  total: number;
  createdAt: number;
  status: 'Pending' | 'Delivered' | 'Cancelled';
}
