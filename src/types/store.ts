export enum PageRoute {
  Home = 'home',
  Explore = 'explore',
  ProductDetails = 'product-details',
  Wishlist = 'wishlist',
  Cart = 'cart',
  DeliveryAddress = 'delivery-address',
  Checkout = 'checkout',
  OrderTracking = 'order-tracking',
  About = 'about',
  Contact = 'contact',
  AdminLogin = 'admin-login',
  AdminDashboard = 'admin-dashboard',
}

export enum JewelleryCategory {
  All = 'All',
  GoldHarams = 'Gold Harams',
  TempleNecklaces = 'Temple Necklaces',
  JhumkaEarrings = 'Jhumka & Earrings',
  GoldVaddanam = 'Gold Vaddanam',
  AntiqueBangles = 'Antique Bangles',
  BridalSets = 'Bridal Sets',
  BridalOrnaments = 'Bridal Ornaments',
}

export enum PaymentMethod {
  PayNow = 'pay_now',
  CashOnDelivery = 'cash_on_delivery',
}

export enum OrderTrackingStage {
  OrderConfirmed = 'Order Confirmed',
  HallmarkedAndPacked = 'Hallmarked & Sealed',
  Shipped = 'Shipped',
  InTransit = 'In Transit',
  OutForDelivery = 'Out for Delivery',
  Delivered = 'Delivered',
}

export type MotifType = 'lakshmi' | 'peacock' | 'mango' | 'lotus' | 'coin' | 'kalash';

export interface Product {
  id: string;
  name: string;
  category: JewelleryCategory;
  priceInr: number;
  weightGrams: number;
  purity: string;
  origin: string;
  craftStyle: string;
  stoneType: string;
  description: string;
  variants: string[];
  inStock: boolean;
  featured: boolean;
  image: string;
  motifType: MotifType;
  tag?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  variant: string;
}

export interface DeliveryAddress {
  id: string;
  fullName: string;
  mobile: string;
  alternateMobile?: string;
  streetAddress: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  addressType: 'Home' | 'Bridal Venue' | 'Boutique Pickup';
}

export interface TaxBreakdown {
  subtotal: number;
  cgst: number;
  sgst: number;
  transitFee: number;
  transitTax: number;
  totalGst: number;
  grandTotal: number;
}

export interface OrderTrackingCheckpoint {
  stage: OrderTrackingStage;
  location: string;
  hubDetail: string;
  timestamp: string;
  completed: boolean;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: Array<{
    productId: string;
    name: string;
    image: string;
    variant: string;
    quantity: number;
    unitPrice: number;
    weightGrams: number;
  }>;
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid Online' | 'Cash on Delivery (Due at Doorstep)';
  paymentReference?: string;
  totals: TaxBreakdown;
  currentStageIndex: number;
  checkpoints: OrderTrackingCheckpoint[];
  estimatedDelivery: string;
}

export interface RegisteredAccount {
  fullName: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface AuthSession {
  email: string;
  fullName: string;
  mobile: string;
  verifiedAt: string;
}
