export type DateValue = string | Date | { seconds?: number; toDate?: () => Date } | null | undefined;
type Timestamp = DateValue;

export type StaffRole =
  | 'super_admin'
  | 'admin'
  | 'manager'
  | 'cashier'
  | 'inventory_manager'
  | 'order_manager';

export type PermissionKey =
  | 'dashboard'
  | 'pos'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'purchases'
  | 'suppliers'
  | 'orders'
  | 'shipping'
  | 'customers'
  | 'sales'
  | 'expenses'
  | 'reports'
  | 'staff'
  | 'website'
  | 'settings';

export type OrderStatus =
  | 'new_order'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type ShipmentStatus =
  | 'preparing'
  | 'dispatched'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'returned';

export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'other';
export type POSOrderType = 'dine_in' | 'takeaway' | 'delivery';
export type OrderPaymentMethod = 'cod' | 'online_pending' | 'jazzcash' | 'easypaisa' | 'bank_transfer';

export interface PromoCode {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  active: boolean;
}

export interface StaffMember {
  id: string;
  uid: string;
  name: string;
  email: string;
  role: StaffRole;
  permissions: PermissionKey[];
  status: 'active' | 'inactive';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface BusinessSettings {
  businessName: string;
  logoUrl: string;
  tagline: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  workingHours: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  shippingFee: number;
  freeShippingThreshold: number;
  invoiceFooter: string;
  codEnabled: boolean;
  onlinePaymentNote: string;
  jazzCashTitle?: string;
  jazzCashNumber?: string;
  easyPaisaTitle?: string;
  easyPaisaNumber?: string;
  bankName?: string;
  bankAccountTitle?: string;
  bankAccountNumber?: string;
  bankIban?: string;
  promoCodes?: PromoCode[];
  updatedAt?: Timestamp;
}

export interface TestimonialItem {
  name: string;
  role: string;
  quote: string;
}

export interface WebsiteSettings {
  accentColor: string;
  promoBanner: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  collectionBannerUrl: string;
  aboutTitle: string;
  aboutText: string;
  aboutImageUrl: string;
  footerNote: string;
  seoTitle: string;
  seoDescription: string;
  socialInstagram: string;
  socialFacebook: string;
  socialX: string;
  testimonials: TestimonialItem[];
  updatedAt?: Timestamp;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  subcategories: string[];
  status: 'active' | 'inactive';
  sortOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProductVariant {
  label: string;
  value: string;
  priceDelta?: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  description: string;
  images: string[];
  categoryId: string;
  categoryName: string;
  subcategory: string;
  brand: string;
  salePrice: number;
  discountPrice: number;
  stock: number;
  minStockAlert: number;
  weight: string;
  variants: ProductVariant[];
  status: 'active' | 'inactive';
  featured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProductCost {
  productId: string;
  purchasePrice: number;
  updatedAt?: Timestamp;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: 'stock_in' | 'stock_out' | 'sale' | 'order' | 'purchase' | 'adjustment' | 'damage' | 'return';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  referenceId: string;
  userId: string;
  userName: string;
  createdAt?: Timestamp;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  status: 'active' | 'inactive';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number;
  lineTotal: number;
}

export interface Purchase {
  id: string;
  purchaseNumber: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseItem[];
  totalCost: number;
  paymentStatus: 'paid' | 'partial' | 'pending';
  notes: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
  outstandingBalance: number;
  notes: string;
  userId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface LineItem {
  productId: string;
  name: string;
  sku: string;
  barcode: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  unitCost?: number;
  lineTotal: number;
  variant?: string;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  items: LineItem[];
  subtotal: number;
  itemDiscountTotal: number;
  billDiscount: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  totalCost: number;
  grossProfit: number;
  paymentMethod: PaymentMethod;
  amountReceived: number;
  changeAmount: number;
  status: 'completed' | 'refunded' | 'cancelled';
  customerId: string;
  customerName: string;
  cashierId: string;
  cashierName: string;
  notes: string;
  orderType?: POSOrderType;
  tableNumber?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Order {
  id: string;
  orderNumber: string;
  trackingCode: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  items: LineItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  taxAmount: number;
  grandTotal: number;
  paymentMethod: OrderPaymentMethod;
  paymentStatus: 'pending' | 'confirmed' | 'refunded';
  paymentReference?: string;
  fulfillmentType?: 'delivery' | 'pickup';
  scheduledDate?: string;
  scheduledSlot?: string;
  promoCode?: string;
  status: OrderStatus;
  notes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PublicOrderStatus {
  orderNumber: string;
  status: OrderStatus;
  courierName?: string;
  trackingNumber?: string;
  itemCount: number;
  grandTotal: number;
  updatedAt?: Timestamp;
}

export interface Shipment {
  id: string;
  orderId: string;
  orderNumber: string;
  courierName: string;
  trackingNumber: string;
  shippingCharges: number;
  dispatchDate: string;
  deliveryDate: string;
  status: ShipmentStatus;
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  notes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  notes: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AuditLog {
  id: string;
  action: string;
  module: string;
  entityId: string;
  summary: string;
  actorUid: string;
  actorEmail: string;
  actorRole: string;
  createdAt?: Timestamp;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: string;
}

export const ROLE_PERMISSIONS: Record<StaffRole, PermissionKey[]> = {
  super_admin: ['dashboard', 'pos', 'products', 'categories', 'inventory', 'purchases', 'suppliers', 'orders', 'shipping', 'customers', 'sales', 'expenses', 'reports', 'staff', 'website', 'settings'],
  admin: ['dashboard', 'pos', 'products', 'categories', 'inventory', 'purchases', 'suppliers', 'orders', 'shipping', 'customers', 'sales', 'expenses', 'reports', 'staff', 'website', 'settings'],
  manager: ['dashboard', 'pos', 'products', 'categories', 'inventory', 'purchases', 'suppliers', 'orders', 'shipping', 'customers', 'sales', 'expenses', 'reports', 'website', 'settings'],
  cashier: ['dashboard', 'pos', 'sales', 'customers'],
  inventory_manager: ['dashboard', 'products', 'categories', 'inventory', 'purchases', 'suppliers'],
  order_manager: ['dashboard', 'orders', 'shipping', 'customers'],
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new_order: 'New Order',
  confirmed: 'Confirmed',
  processing: 'Processing',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  preparing: 'Preparing',
  dispatched: 'Dispatched',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  returned: 'Returned',
};

export const DEFAULT_GOOGLE_MAPS_URL =
  "https://www.google.com/maps/place/Earle's+Cafe+Dari+Sangi/@28.3898547,70.2900835,13.74z/data=!4m10!1m2!2m1!1searls+cafe!3m6!1s0x39375df1d41a76b9:0x7b0124aaca5c25b9!8m2!3d28.3931558!4d70.3315882!15sCgplYXJscyBjYWZlWgwiCmVhcmxzIGNhZmWSAQZiYWtlcnmaASRDaGREU1VoTk1HOW5TMFZQWDJ4M1pGOUhaM1p0T1cxblJSQULgAQD6AQQIABA1!16s%2Fg%2F11j24n2_cm";
export const DEFAULT_GOOGLE_MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=28.3931558,70.3315882&z=16&output=embed';
export const DEFAULT_LOGO_IMAGE = '/src/assets/images/earles_cafe_logo_1798392734999.jpg';
export const DEFAULT_HERO_IMAGE = '/assets/aistudio/Carle_s_Cafe_at_Dusk_1ab128df.png';
export const DEFAULT_ABOUT_IMAGE = '/src/assets/images/earles_bakery_interior_1798397118879.jpg';
export const DEFAULT_COLLECTION_IMAGE = '/src/assets/images/earles_mithai_cakes_banner_1798397118800.jpg';

export const EARLES_DEFAULT_CATEGORIES: string[] = [
  'Birthday Cakes',
  'Wedding Cakes',
  'Customized Cakes',
  'Pastries',
  'Cupcakes',
  'Donuts',
  'Cookies',
  'Biscuits',
  'Brownies',
  'Chocolates',
  'Traditional Sweets',
  'Bakery Items',
  'Desserts',
  'Ice Cream',
  'Coffee',
  'Tea',
  'Cold Drinks',
  'Cafe Menu',
  'Special Combos',
];

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: "Earle's Cafe",
  logoUrl: DEFAULT_LOGO_IMAGE,
  tagline: 'The Taste You Desire',
  address: 'Pull Dari Sangi, Rahim Yar Khan, Punjab, Pakistan',
  phone: '+92 303 2441113',
  whatsapp: '+92 303 2441113',
  email: 'earlescafe1@gmail.com',
  workingHours: 'Mon, Sat, Sun: 6:00 AM – 12:00 AM | Tue–Thu: 6:00 AM – 11:30 PM | Fri: 6:00 AM – 1:00 PM & 2:00 PM – 11:30 PM',
  googleMapsUrl: DEFAULT_GOOGLE_MAPS_URL,
  googleMapsEmbedUrl: DEFAULT_GOOGLE_MAPS_EMBED_URL,
  currency: 'PKR',
  currencySymbol: 'Rs.',
  taxRate: 0,
  shippingFee: 0,
  freeShippingThreshold: 0,
  invoiceFooter: "Thank you for visiting Earle's Cafe — The Taste You Desire.",
  codEnabled: true,
  onlinePaymentNote: 'Online payment gateway is not connected yet. Please use Cash on Delivery or manual wallet/bank transfer below.',
  jazzCashTitle: '',
  jazzCashNumber: '',
  easyPaisaTitle: '',
  easyPaisaNumber: '',
  bankName: '',
  bankAccountTitle: '',
  bankAccountNumber: '',
  bankIban: '',
  promoCodes: [],
};

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  accentColor: '#003B2B',
  promoBanner: '',
  heroTitle: 'The Taste You Desire.',
  heroSubtitle: "Handcrafted cakes, fine bakery items, traditional sweets, and freshly brewed cafe favorites at Earle's Cafe, Rahim Yar Khan.",
  heroImageUrl: DEFAULT_HERO_IMAGE,
  collectionBannerUrl: DEFAULT_COLLECTION_IMAGE,
  aboutTitle: 'Bakers · Sweets · Cafe',
  aboutText: "Serving Rahim Yar Khan from Pull Dari Sangi and Main Market Gulshan-e-Iqbal, Earle's Cafe crafts fresh celebration cakes, artisan pastries, pure traditional sweets, and specialty coffee every single day — ready for dine-in, takeaway, and doorstep delivery.",
  aboutImageUrl: DEFAULT_ABOUT_IMAGE,
  footerNote: "Earle's Cafe — Pull Dari Sangi, Rahim Yar Khan. The Taste You Desire.",
  seoTitle: "Earle's Cafe Rahim Yar Khan — Bakers · Sweets · Cafe",
  seoDescription: "Earle's Cafe Dari Sangi, Rahim Yar Khan — The Taste You Desire. Cakes, pastries, traditional sweets, bakery items, coffee & cafe menu.",
  socialInstagram: 'https://www.instagram.com/earles_cafe',
  socialFacebook: 'https://web.facebook.com/Earlescafee',
  socialX: '',
  testimonials: [],
};
