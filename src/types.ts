export type ProductDeliveryFormat = 'key' | 'credentials' | 'note';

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
  productType?: ProductDeliveryFormat;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DeliveredCredential {
  productId?: string;
  productName: string;
  deliveryFormat: ProductDeliveryFormat;
  key: string;
  accountEmail?: string;
  accountPassword?: string;
  note?: string;
  deliveredAt?: string;
}

export interface Order {
  id: string;
  userId?: string;
  date: string;
  createdAt?: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: string;
  paymentNumber?: string;
  senderPhone?: string;
  trxId?: string;
  status: 'Completed' | 'Processing' | 'Pending' | 'Rejected';
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  licenseKeys: DeliveredCredential[];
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

export interface MaintenanceConfig {
  enabled: boolean;
  title: string;
  message: string;
  reasonTag: string;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  updatedAt: string;
  updatedBy: string;
}

export interface ResellerRequest {
  id: string;
  uid: string;
  name: string;
  shopName: string;
  phone: string;
  volume: string;
  amount: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  trxId?: string;
}
