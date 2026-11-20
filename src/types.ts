export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  soldCount: number;
  image: string;
  description: string;
  badge?: string;
  features: string[];
  inStock: boolean;
  warranty: string;
  deliveryType: 'Instant Automated' | 'Within 15 Mins' | 'Manual Verification';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: string;
  status: 'Completed' | 'Processing' | 'Pending';
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  licenseKeys: { productName: string; key: string }[];
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  content: string;
  image: string;
}

export interface Review {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  productName: string;
}
