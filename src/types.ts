export interface Service {
  id: string;
  name: string;
  category: 'manicure' | 'pedicure' | 'alongamento' | 'blindagem' | 'all';
  price: number;
  duration: number; // in minutes
  description: string;
  imageUrl: string;
}

export interface Appointment {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  serviceId: string;
  serviceName: string;
  price: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: 'pending' | 'confirmed' | 'cancelled';
  paid: boolean;
  paymentMethod?: 'pix' | 'card';
  couponCode?: string;
  notes?: string;
}

export interface Review {
  id: string;
  clientId?: string;
  userName: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  comment: string;
  date: string;
  serviceName: string;
}

export interface Coupon {
  code: string;
  discountType: 'fixed' | 'percent';
  value: number;
  active: boolean;
  minPurchase?: number;
}

export interface LoyaltyCard {
  userId: string;
  points: number; // every 10 points = a free manicure simple or 40 BRL discount
  totalStamps: number; // 1 to 10 stamps
}

export interface AppNotification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'booking' | 'payment' | 'system' | 'promotion';
}

export interface FinancialRecord {
  id: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  afterUrl: string;
  beforeUrl?: string; // for before & after view
}

export type AppView = 
  | 'home' 
  | 'services' 
  | 'gallery' 
  | 'booking' 
  | 'profile' 
  | 'ai-suggester' 
  | 'reviews' 
  | 'admin';
