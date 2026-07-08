export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  type: string; // e.g., 'Descartável', 'Recarregável', 'Juice', etc.
  puffs?: number;
  flavors: string[]; // Grouped flavors under same product
  price: number; // Current local price
  avgPrice: number; // Calculated average price from Brazilian market
  stock: { [flavor: string]: number }; // stock count per flavor
  description: string;
  specs: { [key: string]: string };
  image: string;
  images?: string[]; // Multiple photos for gallery
  minPrice?: number; // Minimum price found in Brazilian market
  maxPrice?: number; // Maximum price found in Brazilian market
  nicotine?: string; // e.g. "5%", "50mg", "3mg"
  battery?: string; // e.g. "650mAh", "1000mAh"
  capacity?: string; // e.g. "15ml", "2ml"
  resistance?: string; // e.g. "0.8 ohm", "1.2 ohm"
  reviews: Review[];
  featured?: boolean;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Brand {
  id: string;
  name: string;
  logoUrl?: string;
  featured?: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  total: number;
  paymentMethod: 'pix' | 'mercadopago' | 'card' | 'whatsapp';
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  flavor: string;
  quantity: number;
  price: number;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  ordersCount: number;
  totalSpent: number;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue?: number;
  active: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  link?: string;
  active: boolean;
}

export interface ScraperLog {
  id: string;
  timestamp: string;
  productsChecked: number;
  productsUpdated: number;
  productsAdded: number;
  details: string;
}
