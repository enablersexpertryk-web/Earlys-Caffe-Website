import { supabase, SUPABASE_STORAGE_BUCKET, formatSupabaseError } from '../supabase';
import {
  BusinessSettings,
  WebsiteSettings,
  Category,
  Product,
  StockMovement,
  Supplier,
  Purchase,
  Customer,
  Sale,
  Order,
  OrderPaymentMethod,
  Shipment,
  Expense,
  StaffMember,
  AuditLog,
  PublicOrderStatus,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_WEBSITE_SETTINGS,
  EARLES_DEFAULT_CATEGORIES,
  OrderStatus,
  LineItem,
  PaymentMethod,
  POSOrderType,
} from '../types';
import {
  EARLES_SAMPLE_50_PRODUCTS,
  EARLES_FEATURED_10_PRODUCTS,
  SampleCatalogItem,
} from '../data/earlesSampleCatalog';
import { safeId, generateInvoiceNumber, generateTrackingCode, slugify } from '../utils/format';

// --- Snake_case <-> camelCase mappers ---
const mapCategory = (r: Record<string, unknown>): Category => ({
  id: String(r.id),
  name: String(r.name || ''),
  slug: String(r.slug || ''),
  description: String(r.description || ''),
  subcategories: Array.isArray(r.subcategories) ? (r.subcategories as string[]) : [],
  status: (r.status === 'inactive' ? 'inactive' : 'active'),
  sortOrder: Number(r.sort_order) || 0,
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapProduct = (r: Record<string, unknown>): Product => ({
  id: String(r.id),
  name: String(r.name || ''),
  sku: String(r.sku || ''),
  barcode: String(r.barcode || ''),
  description: String(r.description || ''),
  images: Array.isArray(r.images) ? (r.images as string[]) : [],
  categoryId: String(r.category_id || ''),
  categoryName: String(r.category_name || ''),
  subcategory: String(r.subcategory || ''),
  brand: String(r.brand || "Earle's Cafe"),
  salePrice: Number(r.sale_price) || 0,
  discountPrice: Number(r.discount_price) || 0,
  stock: Number(r.stock) || 0,
  minStockAlert: Number(r.min_stock_alert) || 0,
  weight: String(r.weight || ''),
  variants: Array.isArray(r.variants) ? (r.variants as Product['variants']) : [],
  status: (r.status === 'inactive' ? 'inactive' : 'active'),
  featured: Boolean(r.featured),
  isNewArrival: Boolean(r.is_new_arrival),
  isBestSeller: Boolean(r.is_best_seller),
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapStockMovement = (r: Record<string, unknown>): StockMovement => ({
  id: String(r.id),
  productId: String(r.product_id || ''),
  productName: String(r.product_name || ''),
  sku: String(r.sku || ''),
  type: (r.type as StockMovement['type']) || 'adjustment',
  quantity: Number(r.quantity) || 0,
  previousStock: Number(r.previous_stock) || 0,
  newStock: Number(r.new_stock) || 0,
  reason: String(r.reason || ''),
  referenceId: String(r.reference_id || ''),
  userId: String(r.user_id || ''),
  userName: String(r.user_name || ''),
  createdAt: r.created_at as string | undefined,
});

const mapSupplier = (r: Record<string, unknown>): Supplier => ({
  id: String(r.id),
  name: String(r.name || ''),
  contactName: String(r.contact_name || ''),
  phone: String(r.phone || ''),
  email: String(r.email || ''),
  address: String(r.address || ''),
  notes: String(r.notes || ''),
  status: (r.status === 'inactive' ? 'inactive' : 'active'),
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapPurchase = (r: Record<string, unknown>): Purchase => ({
  id: String(r.id),
  purchaseNumber: String(r.purchase_number || ''),
  supplierId: String(r.supplier_id || ''),
  supplierName: String(r.supplier_name || ''),
  items: Array.isArray(r.items) ? (r.items as Purchase['items']) : [],
  totalCost: Number(r.total_cost) || 0,
  paymentStatus: (r.payment_status as Purchase['paymentStatus']) || 'pending',
  notes: String(r.notes || ''),
  createdBy: String(r.created_by || ''),
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapCustomer = (r: Record<string, unknown>): Customer => ({
  id: String(r.id),
  name: String(r.name || ''),
  phone: String(r.phone || ''),
  email: String(r.email || ''),
  address: String(r.address || ''),
  totalOrders: Number(r.total_orders) || 0,
  totalSpent: Number(r.total_spent) || 0,
  outstandingBalance: Number(r.outstanding_balance) || 0,
  notes: String(r.notes || ''),
  userId: String(r.user_id || ''),
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapSale = (r: Record<string, unknown>): Sale => ({
  id: String(r.id),
  invoiceNumber: String(r.invoice_number || ''),
  items: Array.isArray(r.items) ? (r.items as LineItem[]) : [],
  subtotal: Number(r.subtotal) || 0,
  itemDiscountTotal: Number(r.item_discount_total) || 0,
  billDiscount: Number(r.bill_discount) || 0,
  taxRate: Number(r.tax_rate) || 0,
  taxAmount: Number(r.tax_amount) || 0,
  grandTotal: Number(r.grand_total) || 0,
  totalCost: Number(r.total_cost) || 0,
  grossProfit: Number(r.gross_profit) || 0,
  paymentMethod: (r.payment_method as PaymentMethod) || 'cash',
  amountReceived: Number(r.amount_received) || 0,
  changeAmount: Number(r.change_amount) || 0,
  status: (r.status as Sale['status']) || 'completed',
  customerId: String(r.customer_id || ''),
  customerName: String(r.customer_name || 'Walk-in Customer'),
  cashierId: String(r.cashier_id || ''),
  cashierName: String(r.cashier_name || ''),
  notes: String(r.notes || ''),
  orderType: (r.order_type as POSOrderType) || 'takeaway',
  tableNumber: String(r.table_number || ''),
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapOrder = (r: Record<string, unknown>): Order => ({
  id: String(r.id),
  orderNumber: String(r.order_number || ''),
  trackingCode: String(r.tracking_code || ''),
  userId: String(r.user_id || 'guest'),
  customerName: String(r.customer_name || ''),
  customerPhone: String(r.customer_phone || ''),
  customerEmail: String(r.customer_email || ''),
  deliveryAddress: String(r.delivery_address || ''),
  items: Array.isArray(r.items) ? (r.items as LineItem[]) : [],
  subtotal: Number(r.subtotal) || 0,
  shippingFee: Number(r.shipping_fee) || 0,
  discount: Number(r.discount) || 0,
  taxAmount: Number(r.tax_amount) || 0,
  grandTotal: Number(r.grand_total) || 0,
  paymentMethod: (r.payment_method as OrderPaymentMethod) || 'cod',
  paymentStatus: (r.payment_status as Order['paymentStatus']) || 'pending',
  paymentReference: String(r.payment_reference || ''),
  fulfillmentType: (r.fulfillment_type === 'pickup' ? 'pickup' : 'delivery'),
  scheduledDate: String(r.scheduled_date || ''),
  scheduledSlot: String(r.scheduled_slot || ''),
  promoCode: String(r.promo_code || ''),
  status: (r.status as OrderStatus) || 'new_order',
  notes: String(r.notes || ''),
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapShipment = (r: Record<string, unknown>): Shipment => ({
  id: String(r.id),
  orderId: String(r.order_id || ''),
  orderNumber: String(r.order_number || ''),
  courierName: String(r.courier_name || ''),
  trackingNumber: String(r.tracking_number || ''),
  shippingCharges: Number(r.shipping_charges) || 0,
  dispatchDate: String(r.dispatch_date || ''),
  deliveryDate: String(r.delivery_date || ''),
  status: (r.status as Shipment['status']) || 'preparing',
  recipientName: String(r.recipient_name || ''),
  recipientPhone: String(r.recipient_phone || ''),
  deliveryAddress: String(r.delivery_address || ''),
  notes: String(r.notes || ''),
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapExpense = (r: Record<string, unknown>): Expense => ({
  id: String(r.id),
  title: String(r.title || ''),
  category: String(r.category || ''),
  amount: Number(r.amount) || 0,
  date: String(r.date || ''),
  paymentMethod: (r.payment_method as PaymentMethod) || 'cash',
  notes: String(r.notes || ''),
  createdBy: String(r.created_by || ''),
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapStaff = (r: Record<string, unknown>): StaffMember => ({
  id: String(r.uid),
  uid: String(r.uid),
  name: String(r.name || ''),
  email: String(r.email || ''),
  role: (r.role as StaffMember['role']) || 'cashier',
  permissions: Array.isArray(r.permissions) ? (r.permissions as StaffMember['permissions']) : [],
  status: (r.status === 'inactive' ? 'inactive' : 'active'),
  createdAt: r.created_at as string | undefined,
  updatedAt: r.updated_at as string | undefined,
});

const mapAuditLog = (r: Record<string, unknown>): AuditLog => ({
  id: String(r.id),
  action: String(r.action || ''),
  module: String(r.module || ''),
  entityId: String(r.entity_id || ''),
  summary: String(r.summary || ''),
  actorUid: String(r.actor_uid || ''),
  actorEmail: String(r.actor_email || ''),
  actorRole: String(r.actor_role || ''),
  createdAt: r.created_at as string | undefined,
});

const COLLECTION_TO_TABLE: Record<string, { table: string; map: (r: Record<string, unknown>) => unknown; orderBy?: string }> = {
  stockMovements: { table: 'stock_movements', map: mapStockMovement, orderBy: 'created_at' },
  suppliers: { table: 'suppliers', map: mapSupplier, orderBy: 'created_at' },
  purchases: { table: 'purchases', map: mapPurchase, orderBy: 'created_at' },
  customers: { table: 'customers', map: mapCustomer, orderBy: 'created_at' },
  sales: { table: 'sales', map: mapSale, orderBy: 'created_at' },
  orders: { table: 'orders', map: mapOrder, orderBy: 'created_at' },
  shipments: { table: 'shipments', map: mapShipment, orderBy: 'created_at' },
  expenses: { table: 'expenses', map: mapExpense, orderBy: 'created_at' },
  staff: { table: 'staff', map: mapStaff, orderBy: 'created_at' },
  auditLogs: { table: 'audit_logs', map: mapAuditLog, orderBy: 'created_at' },
};

export async function fetchTableList<T>(colName: string, maxDocs = 150): Promise<T[]> {
  const cfg = COLLECTION_TO_TABLE[colName];
  if (!cfg) return [];
  const q = supabase.from(cfg.table).select('*').limit(maxDocs);
  const { data, error } = cfg.orderBy
    ? await q.order(cfg.orderBy, { ascending: false })
    : await q;
  if (error) {
    console.warn(`[Supabase] ${formatSupabaseError(error, cfg.table)}`);
    return [];
  }
  return (data || []).map((row) => cfg.map(row as Record<string, unknown>) as T);
}

// --- SETTINGS ---
export async function fetchPublicSettings(): Promise<{
  business: BusinessSettings;
  website: WebsiteSettings;
}> {
  const { data, error } = await supabase
    .from('settings')
    .select('id, data')
    .in('id', ['business', 'website']);

  if (error) {
    console.warn('[Supabase] Settings load:', formatSupabaseError(error, 'settings'));
    return {
      business: DEFAULT_BUSINESS_SETTINGS,
      website: DEFAULT_WEBSITE_SETTINGS,
    };
  }

  const bRow = (data || []).find((r) => r.id === 'business')?.data as Partial<BusinessSettings> | undefined;
  const wRow = (data || []).find((r) => r.id === 'website')?.data as Partial<WebsiteSettings> | undefined;

  const nonEmpty = (val: string | undefined, fallback: string) =>
    val && val.trim().length > 0 ? val : fallback;

  const oldHeroes = new Set([
    '/src/assets/images/earles_hero_bakery_1798392735222.jpg',
    '/src/assets/images/earles_flagship_hero_1798397118539.jpg',
  ]);
  const oldAbout = '/src/assets/images/earles_about_patisserie_1798392734437.jpg';
  const oldCollection = '/src/assets/images/earles_sweets_showcase_1798392735888.jpg';

  const upgradeImg = (val: string | undefined, oldPath: string, fallback: string) =>
    !val || val.trim() === '' || val === oldPath ? fallback : val;
  const upgradeHero = (val: string | undefined, fallback: string) =>
    !val || val.trim() === '' || oldHeroes.has(val) ? fallback : val;

  return {
    business: bRow
      ? {
          ...DEFAULT_BUSINESS_SETTINGS,
          ...bRow,
          address: nonEmpty(bRow.address, DEFAULT_BUSINESS_SETTINGS.address),
          phone: nonEmpty(bRow.phone, DEFAULT_BUSINESS_SETTINGS.phone),
          whatsapp: nonEmpty(bRow.whatsapp, DEFAULT_BUSINESS_SETTINGS.whatsapp),
          email: nonEmpty(bRow.email, DEFAULT_BUSINESS_SETTINGS.email),
          workingHours: nonEmpty(bRow.workingHours, DEFAULT_BUSINESS_SETTINGS.workingHours),
          googleMapsUrl:
            !bRow.googleMapsUrl || bRow.googleMapsUrl === 'https://maps.app.goo.gl/gEmF7QpX9UFWYYAWA'
              ? DEFAULT_BUSINESS_SETTINGS.googleMapsUrl
              : bRow.googleMapsUrl,
          googleMapsEmbedUrl: nonEmpty(bRow.googleMapsEmbedUrl, DEFAULT_BUSINESS_SETTINGS.googleMapsEmbedUrl),
        }
      : DEFAULT_BUSINESS_SETTINGS,
    website: wRow
      ? {
          ...DEFAULT_WEBSITE_SETTINGS,
          ...wRow,
          heroImageUrl: upgradeHero(wRow.heroImageUrl, DEFAULT_WEBSITE_SETTINGS.heroImageUrl),
          aboutImageUrl: upgradeImg(wRow.aboutImageUrl, oldAbout, DEFAULT_WEBSITE_SETTINGS.aboutImageUrl),
          collectionBannerUrl: upgradeImg(
            wRow.collectionBannerUrl,
            oldCollection,
            DEFAULT_WEBSITE_SETTINGS.collectionBannerUrl
          ),
          socialInstagram: nonEmpty(wRow.socialInstagram, DEFAULT_WEBSITE_SETTINGS.socialInstagram),
          socialFacebook: nonEmpty(wRow.socialFacebook, DEFAULT_WEBSITE_SETTINGS.socialFacebook),
        }
      : DEFAULT_WEBSITE_SETTINGS,
  };
}

export async function saveBusinessSettings(
  data: Partial<BusinessSettings>,
  actor: { uid: string; email: string; role: string }
) {
  const payload: Partial<BusinessSettings> = {
    businessName: (data.businessName ?? "Earle's Cafe").slice(0, 120),
    logoUrl: (data.logoUrl ?? '').slice(0, 500),
    tagline: (data.tagline ?? '').slice(0, 200),
    address: (data.address ?? '').slice(0, 300),
    phone: (data.phone ?? '').slice(0, 60),
    whatsapp: (data.whatsapp ?? '').slice(0, 60),
    email: (data.email ?? '').slice(0, 180),
    workingHours: (data.workingHours ?? '').slice(0, 200),
    googleMapsUrl: (data.googleMapsUrl ?? '').slice(0, 500),
    googleMapsEmbedUrl: (data.googleMapsEmbedUrl ?? '').slice(0, 1000),
    currency: (data.currency ?? 'PKR').slice(0, 10),
    currencySymbol: (data.currencySymbol ?? 'Rs.').slice(0, 8),
    taxRate: Math.min(100, Math.max(0, Number(data.taxRate) || 0)),
    shippingFee: Math.max(0, Number(data.shippingFee) || 0),
    freeShippingThreshold: Math.max(0, Number(data.freeShippingThreshold) || 0),
    invoiceFooter: (data.invoiceFooter ?? "Thank you for visiting Earle's Cafe — The Taste You Desire.").slice(0, 300),
    codEnabled: Boolean(data.codEnabled ?? true),
    onlinePaymentNote: (data.onlinePaymentNote ?? '').slice(0, 300),
    jazzCashTitle: (data.jazzCashTitle ?? '').slice(0, 120),
    jazzCashNumber: (data.jazzCashNumber ?? '').slice(0, 60),
    easyPaisaTitle: (data.easyPaisaTitle ?? '').slice(0, 120),
    easyPaisaNumber: (data.easyPaisaNumber ?? '').slice(0, 60),
    bankName: (data.bankName ?? '').slice(0, 120),
    bankAccountTitle: (data.bankAccountTitle ?? '').slice(0, 120),
    bankAccountNumber: (data.bankAccountNumber ?? '').slice(0, 80),
    bankIban: (data.bankIban ?? '').slice(0, 80),
    promoCodes: (data.promoCodes ?? []).slice(0, 30),
  };

  const { error } = await supabase.from('settings').upsert({
    id: 'business',
    data: payload,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(formatSupabaseError(error, 'settings'));
  await logAudit('update', 'settings', 'business', 'Updated business settings', actor);
}

export async function saveWebsiteSettings(
  data: Partial<WebsiteSettings>,
  actor: { uid: string; email: string; role: string }
) {
  const payload = {
    accentColor: (data.accentColor ?? '#003B2B').slice(0, 20),
    promoBanner: (data.promoBanner ?? '').slice(0, 200),
    heroTitle: (data.heroTitle ?? '').slice(0, 160),
    heroSubtitle: (data.heroSubtitle ?? '').slice(0, 360),
    heroImageUrl: (data.heroImageUrl ?? '').slice(0, 500),
    collectionBannerUrl: (data.collectionBannerUrl ?? '').slice(0, 500),
    aboutTitle: (data.aboutTitle ?? '').slice(0, 160),
    aboutText: (data.aboutText ?? '').slice(0, 2000),
    aboutImageUrl: (data.aboutImageUrl ?? '').slice(0, 500),
    footerNote: (data.footerNote ?? '').slice(0, 400),
    seoTitle: (data.seoTitle ?? '').slice(0, 160),
    seoDescription: (data.seoDescription ?? '').slice(0, 360),
    socialInstagram: (data.socialInstagram ?? '').slice(0, 300),
    socialFacebook: (data.socialFacebook ?? '').slice(0, 300),
    socialX: (data.socialX ?? '').slice(0, 300),
    testimonials: (data.testimonials ?? []).slice(0, 10),
  };

  const { error } = await supabase.from('settings').upsert({
    id: 'website',
    data: payload,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(formatSupabaseError(error, 'settings'));
  await logAudit('update', 'website', 'website', 'Updated website content & theme', actor);
}

// --- STORAGE ---
export async function uploadStoreAsset(file: File, folder = 'products'): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files are permitted.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be under 5 MB.');
  }
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${folder}/${Date.now()}-${cleanName}`;
  const { error } = await supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: true });
  if (error) throw new Error(formatSupabaseError(error, `storage:${SUPABASE_STORAGE_BUCKET}`));
  const { data } = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

// --- AUDIT LOG ---
export async function logAudit(
  action: string,
  module: string,
  entityId: string,
  summary: string,
  actor: { uid: string; email: string; role: string }
): Promise<void> {
  try {
    await supabase.from('audit_logs').insert({
      id: safeId('log'),
      action: action.slice(0, 80),
      module: module.slice(0, 80),
      entity_id: entityId.slice(0, 128),
      summary: summary.slice(0, 400),
      actor_uid: actor.uid,
      actor_email: actor.email.slice(0, 180),
      actor_role: actor.role.slice(0, 60),
    });
  } catch {
    // non-fatal
  }
}

// --- CATEGORIES ---
export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  let q = supabase.from('categories').select('*').order('sort_order', { ascending: true }).limit(100);
  if (!includeInactive) q = q.eq('status', 'active');
  const { data, error } = await q;
  if (error) {
    console.warn('[Supabase] Categories load:', formatSupabaseError(error, 'categories'));
    return [];
  }
  return (data || []).map((r) => mapCategory(r as Record<string, unknown>));
}

export async function saveCategory(
  input: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>,
  id: string | null,
  actor: { uid: string; email: string; role: string }
): Promise<string> {
  const catId = id || safeId('cat');
  const payload = {
    id: catId,
    name: input.name.trim().slice(0, 100),
    slug: slugify(input.slug || input.name),
    description: (input.description || '').slice(0, 400),
    subcategories: (input.subcategories || []).slice(0, 30),
    status: input.status,
    sort_order: Number(input.sortOrder) || 0,
    updated_at: new Date().toISOString(),
  };

  const { error } = id
    ? await supabase.from('categories').update(payload).eq('id', id)
    : await supabase.from('categories').insert(payload);
  if (error) throw new Error(formatSupabaseError(error, 'categories'));
  await logAudit(id ? 'update' : 'create', 'categories', catId, `${id ? 'Updated' : 'Created'} category ${input.name}`, actor);
  return catId;
}

export async function deleteCategory(id: string, actor: { uid: string; email: string; role: string }) {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(formatSupabaseError(error, 'categories'));
  await logAudit('delete', 'categories', id, `Deleted category ${id}`, actor);
}

// --- PRODUCTS & PRIVATE COSTS ---
export async function fetchProducts(includeInactive = false): Promise<Product[]> {
  let q = supabase.from('products').select('*').order('name', { ascending: true }).limit(300);
  if (!includeInactive) q = q.eq('status', 'active');
  const { data, error } = await q;
  if (error) {
    console.warn('[Supabase] Products load:', formatSupabaseError(error, 'products'));
    return [];
  }
  return (data || []).map((r) => mapProduct(r as Record<string, unknown>));
}

export async function fetchProductCosts(): Promise<Record<string, number>> {
  const { data, error } = await supabase.from('product_costs').select('product_id, purchase_price').limit(300);
  if (error) {
    console.warn('[Supabase] Product costs load:', formatSupabaseError(error, 'product_costs'));
    return {};
  }
  const map: Record<string, number> = {};
  (data || []).forEach((r) => {
    map[String(r.product_id)] = Number(r.purchase_price) || 0;
  });
  return map;
}

export async function saveProduct(
  input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
  purchasePrice: number,
  id: string | null,
  actor: { uid: string; email: string; name: string; role: string }
): Promise<string> {
  const prodId = id || safeId('prod');
  const stockVal = Math.max(0, Math.floor(Number(input.stock) || 0));
  const payload = {
    id: prodId,
    name: input.name.trim().slice(0, 160),
    sku: input.sku.trim().slice(0, 64),
    barcode: (input.barcode || '').trim().slice(0, 64),
    description: (input.description || '').slice(0, 2000),
    images: (input.images || []).filter(Boolean).slice(0, 10),
    category_id: (input.categoryId || '').slice(0, 128),
    category_name: (input.categoryName || '').slice(0, 100),
    subcategory: (input.subcategory || '').slice(0, 100),
    brand: (input.brand || "Earle's Cafe").slice(0, 100),
    sale_price: Math.max(0, Number(input.salePrice) || 0),
    discount_price: Math.max(0, Number(input.discountPrice) || 0),
    stock: stockVal,
    min_stock_alert: Math.max(0, Math.floor(Number(input.minStockAlert) || 0)),
    weight: (input.weight || '').slice(0, 40),
    variants: (input.variants || []).slice(0, 20),
    status: input.status,
    featured: Boolean(input.featured),
    is_new_arrival: Boolean(input.isNewArrival),
    is_best_seller: Boolean(input.isBestSeller),
    updated_at: new Date().toISOString(),
  };

  const { error } = id
    ? await supabase.from('products').update(payload).eq('id', id)
    : await supabase.from('products').insert(payload);
  if (error) throw new Error(formatSupabaseError(error, 'products'));

  const { error: costErr } = await supabase.from('product_costs').upsert({
    product_id: prodId,
    purchase_price: Math.max(0, Number(purchasePrice) || 0),
    updated_at: new Date().toISOString(),
  });
  if (costErr) throw new Error(formatSupabaseError(costErr, 'product_costs'));

  if (!id && stockVal > 0) {
    await supabase.from('stock_movements').insert({
      id: safeId('mov'),
      product_id: prodId,
      product_name: payload.name,
      sku: payload.sku,
      type: 'stock_in',
      quantity: stockVal,
      previous_stock: 0,
      new_stock: stockVal,
      reason: 'Initial opening stock',
      reference_id: prodId,
      user_id: actor.uid,
      user_name: actor.name.slice(0, 120),
    });
  }

  await logAudit(id ? 'update' : 'create', 'products', prodId, `${id ? 'Updated' : 'Created'} product ${payload.name}`, actor);
  return prodId;
}

export async function deleteProduct(id: string, actor: { uid: string; email: string; role: string }) {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw new Error(formatSupabaseError(error, 'products'));
  await logAudit('delete', 'products', id, `Deleted product ${id}`, actor);
}

// --- INVENTORY ADJUSTMENT & FAST BULK OPENING STOCK ---
export async function adjustProductStock(
  productId: string,
  delta: number,
  type: StockMovement['type'],
  reason: string,
  actor: { uid: string; email: string; name: string; role: string },
  referenceId = ''
): Promise<number> {
  const { data: prod, error: fetchErr } = await supabase
    .from('products')
    .select('id, name, sku, stock')
    .eq('id', productId)
    .single();
  if (fetchErr || !prod) throw new Error(fetchErr ? formatSupabaseError(fetchErr, 'products') : 'Product not found.');

  const previousStock = Number(prod.stock) || 0;
  const computed = previousStock + delta;
  if (computed < 0) {
    throw new Error(`Insufficient stock for ${prod.name}. Available: ${previousStock}.`);
  }

  const { error: updErr } = await supabase
    .from('products')
    .update({ stock: computed, updated_at: new Date().toISOString() })
    .eq('id', productId);
  if (updErr) throw new Error(formatSupabaseError(updErr, 'products'));

  await supabase.from('stock_movements').insert({
    id: safeId('mov'),
    product_id: productId,
    product_name: prod.name,
    sku: prod.sku || '',
    type,
    quantity: delta,
    previous_stock: previousStock,
    new_stock: computed,
    reason: reason.slice(0, 240) || type,
    reference_id: (referenceId || productId).slice(0, 128),
    user_id: actor.uid,
    user_name: actor.name.slice(0, 120),
  });

  await logAudit('stock_adjust', 'inventory', productId, `${type}: ${delta > 0 ? '+' : ''}${delta} (${reason})`, actor);
  return computed;
}

export async function bulkUpdateStock(
  updates: {
    productId: string;
    productName: string;
    sku: string;
    previousStock: number;
    newStock: number;
    purchasePrice?: number;
  }[],
  reason: string,
  actor: { uid: string; email: string; name: string; role: string }
): Promise<number> {
  if (updates.length === 0) return 0;
  const now = new Date().toISOString();
  const movements: Record<string, unknown>[] = [];
  const costRows: Record<string, unknown>[] = [];

  for (const u of updates) {
    const cleanStock = Math.max(0, Math.floor(Number(u.newStock) || 0));
    const { error } = await supabase
      .from('products')
      .update({ stock: cleanStock, updated_at: now })
      .eq('id', u.productId);
    if (error) throw new Error(formatSupabaseError(error, 'products'));

    const delta = cleanStock - u.previousStock;
    if (delta !== 0) {
      movements.push({
        id: safeId('mov'),
        product_id: u.productId,
        product_name: u.productName,
        sku: u.sku || '',
        type: delta > 0 ? 'stock_in' : 'adjustment',
        quantity: delta,
        previous_stock: u.previousStock,
        new_stock: cleanStock,
        reason: (reason || 'Bulk opening stock update').slice(0, 240),
        reference_id: u.productId,
        user_id: actor.uid,
        user_name: actor.name.slice(0, 120),
      });
    }

    if (typeof u.purchasePrice === 'number' && Number.isFinite(u.purchasePrice) && u.purchasePrice >= 0) {
      costRows.push({
        product_id: u.productId,
        purchase_price: Number(u.purchasePrice),
        updated_at: now,
      });
    }
  }

  if (movements.length > 0) {
    await supabase.from('stock_movements').insert(movements);
  }
  if (costRows.length > 0) {
    await supabase.from('product_costs').upsert(costRows);
  }
  await logAudit('bulk_stock', 'inventory', 'bulk', `Bulk updated ${updates.length} product(s)`, actor);
  return updates.length;
}

// --- POS CHECKOUT (allows billing zero-stock items, clamps floor to 0) ---
export async function completePOSSale(params: {
  items: LineItem[];
  billDiscount: number;
  taxRate: number;
  paymentMethod: PaymentMethod;
  amountReceived: number;
  customerId?: string;
  customerName?: string;
  notes?: string;
  orderType?: POSOrderType;
  tableNumber?: string;
  actor: { uid: string; email: string; name: string; role: string };
}): Promise<Sale> {
  const saleId = safeId('sale');
  const invoiceNumber = generateInvoiceNumber('INV');
  const productIds = Array.from(new Set(params.items.map((i) => i.productId)));

  const [{ data: prodRows, error: prodErr }, { data: costRows }] = await Promise.all([
    supabase.from('products').select('*').in('id', productIds),
    supabase.from('product_costs').select('product_id, purchase_price').in('product_id', productIds),
  ]);
  if (prodErr) throw new Error(formatSupabaseError(prodErr, 'products'));

  const prodMap = new Map<string, Product>((prodRows || []).map((r) => [String(r.id), mapProduct(r as Record<string, unknown>)]));
  const costMap = new Map<string, number>((costRows || []).map((r) => [String(r.product_id), Number(r.purchase_price) || 0]));

  let subtotal = 0;
  let itemDiscountTotal = 0;
  let totalCost = 0;
  const verifiedItems: LineItem[] = [];
  const movements: Record<string, unknown>[] = [];
  const now = new Date().toISOString();

  for (const reqItem of params.items) {
    const prod = prodMap.get(reqItem.productId);
    if (!prod) {
      throw new Error(`Product "${reqItem.name}" no longer exists.`);
    }
    const qty = Math.max(1, Math.floor(Number(reqItem.quantity) || 1));
    const unitPrice = prod.discountPrice > 0 && prod.discountPrice < prod.salePrice ? prod.discountPrice : prod.salePrice;
    const itemDiscount = Math.min(unitPrice * qty, Math.max(0, Number(reqItem.discount) || 0));
    const lineTotal = Math.max(0, unitPrice * qty - itemDiscount);
    const unitCost = costMap.get(prod.id) ?? 0;

    subtotal += unitPrice * qty;
    itemDiscountTotal += itemDiscount;
    totalCost += unitCost * qty;

    verifiedItems.push({
      productId: prod.id,
      name: prod.name,
      sku: prod.sku,
      barcode: prod.barcode,
      quantity: qty,
      unitPrice,
      discount: itemDiscount,
      unitCost,
      lineTotal,
    });

    const previousStock = Number(prod.stock) || 0;
    const newStock = Math.max(0, previousStock - qty);
    await supabase.from('products').update({ stock: newStock, updated_at: now }).eq('id', prod.id);
    prod.stock = newStock;

    movements.push({
      id: safeId('mov'),
      product_id: prod.id,
      product_name: prod.name,
      sku: prod.sku || '',
      type: 'sale',
      quantity: -qty,
      previous_stock: previousStock,
      new_stock: newStock,
      reason: previousStock < qty ? `POS Sale ${invoiceNumber} (billed at 0 stock)` : `POS Sale ${invoiceNumber}`,
      reference_id: saleId,
      user_id: params.actor.uid,
      user_name: params.actor.name.slice(0, 120),
    });
  }

  const afterItemDiscounts = Math.max(0, subtotal - itemDiscountTotal);
  const safeBillDiscount = Math.min(afterItemDiscounts, Math.max(0, Number(params.billDiscount) || 0));
  const taxable = Math.max(0, afterItemDiscounts - safeBillDiscount);
  const safeTaxRate = Math.min(100, Math.max(0, Number(params.taxRate) || 0));
  const taxAmount = Number(((taxable * safeTaxRate) / 100).toFixed(2));
  const grandTotal = Number((taxable + taxAmount).toFixed(2));
  const grossProfit = Number((taxable - totalCost).toFixed(2));
  const received = Math.max(0, Number(params.amountReceived) || grandTotal);
  const changeAmount = Number((received - grandTotal).toFixed(2));

  const row = {
    id: saleId,
    invoice_number: invoiceNumber,
    items: verifiedItems,
    subtotal: Number(subtotal.toFixed(2)),
    item_discount_total: Number(itemDiscountTotal.toFixed(2)),
    bill_discount: Number(safeBillDiscount.toFixed(2)),
    tax_rate: safeTaxRate,
    tax_amount: taxAmount,
    grand_total: grandTotal,
    total_cost: Number(totalCost.toFixed(2)),
    gross_profit: grossProfit,
    payment_method: params.paymentMethod,
    amount_received: received,
    change_amount: changeAmount,
    status: 'completed',
    customer_id: (params.customerId || '').slice(0, 128),
    customer_name: (params.customerName || 'Walk-in Customer').slice(0, 120),
    cashier_id: params.actor.uid,
    cashier_name: params.actor.name.slice(0, 120),
    notes: (params.notes || '').slice(0, 400),
    order_type: params.orderType || 'takeaway',
    table_number: (params.tableNumber || '').slice(0, 40),
    created_at: now,
    updated_at: now,
  };

  const { error: saleErr } = await supabase.from('sales').insert(row);
  if (saleErr) throw new Error(formatSupabaseError(saleErr, 'sales'));
  if (movements.length > 0) await supabase.from('stock_movements').insert(movements);

  if (params.customerId) {
    const { data: cust } = await supabase
      .from('customers')
      .select('total_orders, total_spent')
      .eq('id', params.customerId)
      .single();
    if (cust) {
      await supabase
        .from('customers')
        .update({
          total_orders: (Number(cust.total_orders) || 0) + 1,
          total_spent: Number(((Number(cust.total_spent) || 0) + grandTotal).toFixed(2)),
          updated_at: now,
        })
        .eq('id', params.customerId);
    }
  }

  await logAudit('pos_sale', 'pos', saleId, `Completed sale ${invoiceNumber} (${grandTotal})`, params.actor);
  return mapSale(row);
}

// --- ONLINE E-COMMERCE ORDER PLACEMENT ---
export async function placeOnlineOrder(params: {
  items: { product: Product; quantity: number; variant?: string }[];
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  paymentMethod: OrderPaymentMethod;
  paymentReference?: string;
  fulfillmentType?: 'delivery' | 'pickup';
  scheduledDate?: string;
  scheduledSlot?: string;
  promoCode?: string;
  discount?: number;
  notes: string;
  shippingFee: number;
  freeShippingThreshold: number;
  taxRate: number;
  userId: string;
}): Promise<{ orderNumber: string; trackingCode: string; grandTotal: number }> {
  const orderId = safeId('ord');
  const orderNumber = generateInvoiceNumber('ORD');
  const trackingCode = generateTrackingCode();
  const isPickup = params.fulfillmentType === 'pickup';

  const subtotal = params.items.reduce((sum, ci) => {
    const price =
      ci.product.discountPrice > 0 && ci.product.discountPrice < ci.product.salePrice
        ? ci.product.discountPrice
        : ci.product.salePrice;
    return sum + price * ci.quantity;
  }, 0);

  const safeDiscount = Math.min(subtotal, Math.max(0, Number(params.discount) || 0));
  const afterDiscount = Math.max(0, subtotal - safeDiscount);
  const shippingFee = isPickup
    ? 0
    : params.freeShippingThreshold > 0 && afterDiscount >= params.freeShippingThreshold
    ? 0
    : Math.max(0, Number(params.shippingFee) || 0);
  const taxAmount = Number(((afterDiscount * Math.max(0, params.taxRate || 0)) / 100).toFixed(2));
  const grandTotal = Number((afterDiscount + shippingFee + taxAmount).toFixed(2));

  const lineItems: LineItem[] = params.items.map((ci) => {
    const price =
      ci.product.discountPrice > 0 && ci.product.discountPrice < ci.product.salePrice
        ? ci.product.discountPrice
        : ci.product.salePrice;
    return {
      productId: ci.product.id,
      name: ci.product.name,
      sku: ci.product.sku,
      barcode: ci.product.barcode || '',
      quantity: ci.quantity,
      unitPrice: price,
      discount: 0,
      lineTotal: Number((price * ci.quantity).toFixed(2)),
      ...(ci.variant ? { variant: ci.variant } : {}),
    };
  });

  const { error: ordErr } = await supabase.from('orders').insert({
    id: orderId,
    order_number: orderNumber,
    tracking_code: trackingCode,
    user_id: params.userId || 'guest',
    customer_name: params.customerName.trim().slice(0, 120),
    customer_phone: params.customerPhone.trim().slice(0, 60),
    customer_email: params.customerEmail.trim().slice(0, 180),
    delivery_address: (isPickup ? 'Store Pickup — Earle\'s Cafe' : params.deliveryAddress.trim()).slice(0, 400),
    items: lineItems,
    subtotal: Number(subtotal.toFixed(2)),
    shipping_fee: shippingFee,
    discount: Number(safeDiscount.toFixed(2)),
    tax_amount: taxAmount,
    grand_total: grandTotal,
    payment_method: params.paymentMethod,
    payment_status: 'pending',
    payment_reference: (params.paymentReference || '').trim().slice(0, 80),
    fulfillment_type: params.fulfillmentType || 'delivery',
    scheduled_date: (params.scheduledDate || '').slice(0, 20),
    scheduled_slot: (params.scheduledSlot || '').slice(0, 60),
    promo_code: (params.promoCode || '').trim().toUpperCase().slice(0, 40),
    status: 'new_order',
    notes: (params.notes || '').slice(0, 500),
  });
  if (ordErr) throw new Error(formatSupabaseError(ordErr, 'orders'));

  await supabase.from('public_order_status').insert({
    tracking_code: trackingCode,
    order_number: orderNumber,
    status: 'new_order',
    item_count: params.items.reduce((s, i) => s + i.quantity, 0),
    grand_total: grandTotal,
  });

  return { orderNumber, trackingCode, grandTotal };
}

export async function lookupPublicOrderStatus(trackingCode: string): Promise<PublicOrderStatus | null> {
  const clean = trackingCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!clean) return null;
  const { data, error } = await supabase
    .from('public_order_status')
    .select('*')
    .eq('tracking_code', clean)
    .maybeSingle();
  if (error || !data) return null;
  return {
    orderNumber: String(data.order_number),
    status: data.status as OrderStatus,
    courierName: data.courier_name || '',
    trackingNumber: data.tracking_number || '',
    itemCount: Number(data.item_count) || 0,
    grandTotal: Number(data.grand_total) || 0,
    updatedAt: data.updated_at as string | undefined,
  };
}

export async function fetchCustomerOrders(uid: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', uid)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return [];
  return (data || []).map((r) => mapOrder(r as Record<string, unknown>));
}

export async function updateOrderStatus(
  order: Order,
  status: OrderStatus,
  paymentStatus: Order['paymentStatus'],
  notes: string,
  actor: { uid: string; email: string; role: string }
) {
  const now = new Date().toISOString();
  const { error } = await supabase
    .from('orders')
    .update({ status, payment_status: paymentStatus, notes: (notes ?? order.notes ?? '').slice(0, 500), updated_at: now })
    .eq('id', order.id);
  if (error) throw new Error(formatSupabaseError(error, 'orders'));

  await supabase
    .from('public_order_status')
    .update({ status, updated_at: now })
    .eq('tracking_code', order.trackingCode);

  await logAudit('update_order', 'orders', order.id, `Order ${order.orderNumber} -> ${status}`, actor);
}

// --- SHIPMENTS ---
export async function saveShipment(
  input: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt'>,
  id: string | null,
  trackingCode: string,
  actor: { uid: string; email: string; role: string }
): Promise<string> {
  const shipId = id || safeId('ship');
  const now = new Date().toISOString();
  const row = {
    id: shipId,
    order_id: input.orderId,
    order_number: input.orderNumber,
    courier_name: input.courierName.slice(0, 120),
    tracking_number: input.trackingNumber.slice(0, 120),
    shipping_charges: Math.max(0, Number(input.shippingCharges) || 0),
    dispatch_date: (input.dispatchDate || '').slice(0, 40),
    delivery_date: (input.deliveryDate || '').slice(0, 40),
    status: input.status,
    recipient_name: input.recipientName.slice(0, 120),
    recipient_phone: (input.recipientPhone || '').slice(0, 60),
    delivery_address: input.deliveryAddress.slice(0, 400),
    notes: (input.notes || '').slice(0, 400),
    updated_at: now,
  };

  const { error } = id
    ? await supabase.from('shipments').update(row).eq('id', id)
    : await supabase.from('shipments').insert(row);
  if (error) throw new Error(formatSupabaseError(error, 'shipments'));

  const mappedOrderStatus: OrderStatus | null =
    input.status === 'dispatched' || input.status === 'in_transit'
      ? 'shipped'
      : input.status === 'out_for_delivery'
      ? 'out_for_delivery'
      : input.status === 'delivered'
      ? 'delivered'
      : input.status === 'returned'
      ? 'returned'
      : null;

  if (trackingCode) {
    await supabase
      .from('public_order_status')
      .update({
        courier_name: input.courierName.slice(0, 120),
        tracking_number: input.trackingNumber.slice(0, 120),
        ...(mappedOrderStatus ? { status: mappedOrderStatus } : {}),
        updated_at: now,
      })
      .eq('tracking_code', trackingCode);
  }
  if (mappedOrderStatus && input.orderId) {
    await supabase.from('orders').update({ status: mappedOrderStatus, updated_at: now }).eq('id', input.orderId);
  }
  await logAudit(id ? 'update_shipment' : 'create_shipment', 'shipping', shipId, `Shipment for ${input.orderNumber} (${input.courierName})`, actor);
  return shipId;
}

// --- SUPPLIERS & PURCHASES ---
export async function saveSupplier(
  input: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>,
  id: string | null,
  actor: { uid: string; email: string; role: string }
): Promise<string> {
  const supId = id || safeId('sup');
  const row = {
    id: supId,
    name: input.name.trim().slice(0, 160),
    contact_name: (input.contactName || '').slice(0, 120),
    phone: (input.phone || '').slice(0, 60),
    email: (input.email || '').slice(0, 180),
    address: (input.address || '').slice(0, 300),
    notes: (input.notes || '').slice(0, 600),
    status: input.status,
    updated_at: new Date().toISOString(),
  };
  const { error } = id
    ? await supabase.from('suppliers').update(row).eq('id', id)
    : await supabase.from('suppliers').insert(row);
  if (error) throw new Error(formatSupabaseError(error, 'suppliers'));
  await logAudit(id ? 'update' : 'create', 'suppliers', supId, `Saved supplier ${row.name}`, actor);
  return supId;
}

export async function recordPurchase(
  input: Omit<Purchase, 'id' | 'purchaseNumber' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  actor: { uid: string; email: string; name: string; role: string }
): Promise<string> {
  const purId = safeId('pur');
  const purchaseNumber = generateInvoiceNumber('PO');
  const now = new Date().toISOString();

  for (const item of input.items) {
    const { data: prod } = await supabase.from('products').select('id, name, sku, stock').eq('id', item.productId).single();
    if (!prod) throw new Error(`Product ${item.productName} not found.`);
    const prev = Number(prod.stock) || 0;
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));

    await supabase.from('products').update({ stock: prev + qty, updated_at: now }).eq('id', item.productId);
    await supabase.from('product_costs').upsert({
      product_id: item.productId,
      purchase_price: Math.max(0, Number(item.unitCost) || 0),
      updated_at: now,
    });
    await supabase.from('stock_movements').insert({
      id: safeId('mov'),
      product_id: item.productId,
      product_name: prod.name,
      sku: prod.sku || '',
      type: 'purchase',
      quantity: qty,
      previous_stock: prev,
      new_stock: prev + qty,
      reason: `Purchase ${purchaseNumber} from ${input.supplierName}`,
      reference_id: purId,
      user_id: actor.uid,
      user_name: actor.name.slice(0, 120),
    });
  }

  const { error } = await supabase.from('purchases').insert({
    id: purId,
    purchase_number: purchaseNumber,
    supplier_id: input.supplierId,
    supplier_name: input.supplierName.slice(0, 160),
    items: input.items,
    total_cost: Number(input.totalCost.toFixed(2)),
    payment_status: input.paymentStatus,
    notes: (input.notes || '').slice(0, 500),
    created_by: actor.uid,
  });
  if (error) throw new Error(formatSupabaseError(error, 'purchases'));
  await logAudit('create', 'purchases', purId, `Recorded purchase ${purchaseNumber}`, actor);
  return purId;
}

// --- CUSTOMERS ---
export async function saveCustomer(
  input: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>,
  id: string | null,
  actor: { uid: string; email: string; role: string }
): Promise<string> {
  const custId = id || safeId('cust');
  const row = {
    id: custId,
    name: input.name.trim().slice(0, 120),
    phone: (input.phone || '').slice(0, 60),
    email: (input.email || '').slice(0, 180),
    address: (input.address || '').slice(0, 400),
    total_orders: Math.max(0, Number(input.totalOrders) || 0),
    total_spent: Math.max(0, Number(input.totalSpent) || 0),
    outstanding_balance: Math.max(0, Number(input.outstandingBalance) || 0),
    notes: (input.notes || '').slice(0, 500),
    user_id: (input.userId || '').slice(0, 128),
    updated_at: new Date().toISOString(),
  };
  const { error } = id
    ? await supabase.from('customers').update(row).eq('id', id)
    : await supabase.from('customers').insert(row);
  if (error) throw new Error(formatSupabaseError(error, 'customers'));
  await logAudit(id ? 'update' : 'create', 'customers', custId, `Saved customer ${row.name}`, actor);
  return custId;
}

// --- EXPENSES ---
export async function saveExpense(
  input: Omit<Expense, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  id: string | null,
  actor: { uid: string; email: string; role: string }
): Promise<string> {
  const expId = id || safeId('exp');
  const row = {
    id: expId,
    title: input.title.trim().slice(0, 160),
    category: input.category.trim().slice(0, 80),
    amount: Math.max(0, Number(input.amount) || 0),
    date: input.date.slice(0, 20),
    payment_method: input.paymentMethod,
    notes: (input.notes || '').slice(0, 500),
    created_by: actor.uid,
    updated_at: new Date().toISOString(),
  };
  const { error } = id
    ? await supabase.from('expenses').update(row).eq('id', id)
    : await supabase.from('expenses').insert(row);
  if (error) throw new Error(formatSupabaseError(error, 'expenses'));
  await logAudit(id ? 'update' : 'create', 'expenses', expId, `Saved expense ${row.title}`, actor);
  return expId;
}

// --- STAFF ---
export async function saveStaffMember(
  input: Omit<StaffMember, 'id' | 'createdAt' | 'updatedAt'>,
  isExisting: boolean,
  actor: { uid: string; email: string; role: string }
) {
  const uid = input.uid.trim();
  const row = {
    uid,
    name: input.name.trim().slice(0, 120),
    email: input.email.trim().slice(0, 180),
    role: input.role,
    permissions: input.permissions.slice(0, 30),
    status: input.status,
    updated_at: new Date().toISOString(),
  };
  const { error } = isExisting
    ? await supabase.from('staff').update(row).eq('uid', uid)
    : await supabase.from('staff').upsert(row);
  if (error) throw new Error(formatSupabaseError(error, 'staff'));

  if ((input.role === 'super_admin' || input.role === 'admin') && input.status === 'active') {
    const { error: adminErr } = await supabase.from('admins').upsert({
      uid,
      email: input.email.trim().slice(0, 180),
      added_by: actor.uid,
    });
    if (adminErr) throw new Error(formatSupabaseError(adminErr, 'admins'));
  }
  await logAudit(isExisting ? 'update' : 'create', 'staff', uid, `Configured staff ${input.email} (${input.role})`, actor);
}

// --- REALTIME ADMIN SUBSCRIPTIONS ---
export function subscribeCollection<T>(
  colName: string,
  callback: (items: T[]) => void,
  maxDocs = 150,
  _constraints: { orderByField?: string; whereEquals?: [string, string] } = {}
): () => void {
  const cfg = COLLECTION_TO_TABLE[colName];
  if (!cfg) return () => undefined;

  let active = true;
  const load = async () => {
    const items = await fetchTableList<T>(colName, maxDocs);
    if (active) callback(items);
  };
  load();

  const channel = supabase
    .channel(`realtime-${cfg.table}-${Math.random().toString(36).slice(2, 8)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: cfg.table }, () => {
      load();
    })
    .subscribe();

  return () => {
    active = false;
    supabase.removeChannel(channel);
  };
}

// --- INITIALIZE EARLE'S CAFE 19 DEFAULT CATEGORIES ---
export async function seedEarlesDefaultCategories(
  categoryNames: string[],
  actor: { uid: string; email: string; name: string; role: string }
): Promise<number> {
  const { data: existing, error } = await supabase.from('categories').select('slug').limit(100);
  if (error) throw new Error(formatSupabaseError(error, 'categories'));
  const existingSlugs = new Set((existing || []).map((r) => String(r.slug)));

  const rowsToInsert = categoryNames
    .map((name, idx) => {
      const slug = slugify(name);
      if (existingSlugs.has(slug)) return null;
      return {
        id: `cat-${slug}`,
        name,
        slug,
        description: `${name} from Earle's Cafe`,
        subcategories: [],
        status: 'active',
        sort_order: idx + 1,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  if (rowsToInsert.length > 0) {
    const { error: insErr } = await supabase.from('categories').insert(rowsToInsert);
    if (insErr) throw new Error(formatSupabaseError(insErr, 'categories'));
    await logAudit('seed_categories', 'categories', 'defaults', `Initialized ${rowsToInsert.length} Earle's Cafe categories`, actor);
  }
  return rowsToInsert.length;
}

// --- IDEMPOTENT CATALOG SEED HELPERS (PKR, stock=0, purchasePrice=0) ---
async function seedCatalogSubsetIdempotent(
  items: SampleCatalogItem[],
  auditTarget: string,
  actor: { uid: string; email: string; name: string; role: string }
): Promise<{ added: number; skipped: number; categoriesAdded: number }> {
  // 1. Ensure all 19 default categories exist
  const { data: catRows, error: catErr } = await supabase.from('categories').select('id, name, slug').limit(100);
  if (catErr) throw new Error(formatSupabaseError(catErr, 'categories'));

  const catBySlug = new Map<string, { id: string; name: string }>();
  (catRows || []).forEach((r) => {
    catBySlug.set(slugify(String(r.slug || r.name)), { id: String(r.id), name: String(r.name) });
  });

  const newCats: Record<string, unknown>[] = [];
  EARLES_DEFAULT_CATEGORIES.forEach((name, idx) => {
    const slug = slugify(name);
    if (catBySlug.has(slug)) return;
    const id = `cat-${slug}`;
    newCats.push({
      id,
      name,
      slug,
      description: `${name} from Earle's Cafe`,
      subcategories: [],
      status: 'active',
      sort_order: idx + 1,
    });
    catBySlug.set(slug, { id, name });
  });
  if (newCats.length > 0) {
    const { error } = await supabase.from('categories').insert(newCats);
    if (error) throw new Error(formatSupabaseError(error, 'categories'));
  }

  // 2. Check existing SKUs to guarantee idempotency
  const { data: existingProds, error: prodErr } = await supabase.from('products').select('id, sku').limit(300);
  if (prodErr) throw new Error(formatSupabaseError(prodErr, 'products'));

  const existingIds = new Set((existingProds || []).map((p) => String(p.id)));
  const existingSkus = new Set((existingProds || []).map((p) => String(p.sku || '').trim().toLowerCase()));

  const prodRows: Record<string, unknown>[] = [];
  const costRows: Record<string, unknown>[] = [];
  let skipped = 0;

  items.forEach((item, idx) => {
    const skuKey = item.sku.trim().toLowerCase();
    const prodId = `prod-${skuKey}`;
    if (existingIds.has(prodId) || existingSkus.has(skuKey)) {
      skipped++;
      return;
    }
    const catEntry = catBySlug.get(slugify(item.categoryName));
    prodRows.push({
      id: prodId,
      name: item.name.trim().slice(0, 160),
      sku: item.sku.trim().slice(0, 64),
      barcode: item.barcode.trim().slice(0, 64),
      description: item.description.slice(0, 2000),
      images: [],
      category_id: catEntry?.id || '',
      category_name: catEntry?.name || item.categoryName,
      subcategory: '',
      brand: "Earle's Cafe",
      sale_price: Math.max(0, Number(item.salePrice) || 0),
      discount_price: 0,
      stock: 0,
      min_stock_alert: 5,
      weight: item.weight.slice(0, 40),
      variants: item.variants.slice(0, 20),
      status: 'active',
      featured: idx < 10,
      is_new_arrival: idx < 12,
      is_best_seller: idx % 3 === 0,
    });
    costRows.push({
      product_id: prodId,
      purchase_price: 0,
    });
  });

  if (prodRows.length > 0) {
    const { error } = await supabase.from('products').insert(prodRows);
    if (error) throw new Error(formatSupabaseError(error, 'products'));
    const { error: cErr } = await supabase.from('product_costs').upsert(costRows);
    if (cErr) throw new Error(formatSupabaseError(cErr, 'product_costs'));
    await logAudit(
      'seed_products',
      'products',
      auditTarget,
      `Seeded ${prodRows.length} Earle's Cafe products (skipped ${skipped} existing; ${newCats.length} categories added)`,
      actor
    );
  }

  return { added: prodRows.length, skipped, categoriesAdded: newCats.length };
}

export async function seedEarles10ProductsIdempotent(
  actor: { uid: string; email: string; name: string; role: string }
): Promise<{ added: number; skipped: number; categoriesAdded: number }> {
  return seedCatalogSubsetIdempotent(EARLES_FEATURED_10_PRODUCTS, 'earles-10-featured', actor);
}

export async function seedEarlesProductsIdempotent(
  actor: { uid: string; email: string; name: string; role: string }
): Promise<{ added: number; skipped: number; categoriesAdded: number }> {
  return seedCatalogSubsetIdempotent(EARLES_SAMPLE_50_PRODUCTS, 'earles-50-catalog', actor);
}

export async function updateSaleStatus(
  saleId: string,
  status: Sale['status'],
  notes: string,
  actor: { uid: string; email: string; role: string }
) {
  const { error } = await supabase
    .from('sales')
    .update({ status, notes: notes.slice(0, 400), updated_at: new Date().toISOString() })
    .eq('id', saleId);
  if (error) throw new Error(formatSupabaseError(error, 'sales'));
  await logAudit('update_sale', 'sales', saleId, `Marked sale ${saleId} as ${status}`, actor);
}

export async function deleteExpense(id: string, actor: { uid: string; email: string; role: string }) {
  const { error } = await supabase.from('expenses').delete().eq('id', id);
  if (error) throw new Error(formatSupabaseError(error, 'expenses'));
  await logAudit('delete', 'expenses', id, `Deleted expense ${id}`, actor);
}

export async function deleteCustomer(id: string, actor: { uid: string; email: string; role: string }) {
  const { error } = await supabase.from('customers').delete().eq('id', id);
  if (error) throw new Error(formatSupabaseError(error, 'customers'));
  await logAudit('delete', 'customers', id, `Deleted customer ${id}`, actor);
}

export async function deleteSupplier(id: string, actor: { uid: string; email: string; role: string }) {
  const { error } = await supabase.from('suppliers').delete().eq('id', id);
  if (error) throw new Error(formatSupabaseError(error, 'suppliers'));
  await logAudit('delete', 'suppliers', id, `Deleted supplier ${id}`, actor);
}

export async function updatePurchasePaymentStatus(
  id: string,
  paymentStatus: Purchase['paymentStatus'],
  actor: { uid: string; email: string; role: string }
) {
  const { error } = await supabase
    .from('purchases')
    .update({ payment_status: paymentStatus, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(formatSupabaseError(error, 'purchases'));
  await logAudit('update', 'purchases', id, `Updated purchase payment status to ${paymentStatus}`, actor);
}

export async function deleteStaffMember(uid: string, actor: { uid: string; email: string; role: string }) {
  await supabase.from('staff').delete().eq('uid', uid);
  await supabase.from('admins').delete().eq('uid', uid);
  await logAudit('delete', 'staff', uid, `Removed staff ${uid}`, actor);
}
