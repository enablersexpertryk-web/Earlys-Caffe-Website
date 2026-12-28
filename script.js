/* ==========================================================================
   Earle's Cafe — Pure Vanilla JavaScript Storefront, Checkout, Tracking & POS
   Zero frameworks · Zero build step · Direct Supabase REST API via fetch()
   ========================================================================== */
(() => {
  'use strict';

  // ==================== CONFIGURATION ====================
  // Public Supabase project URL & publishable browser key (protected by RLS policies).
  const SUPABASE_URL = 'https://kmkkzctnmrnfdosjifim.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_HIe3fjunw482bB8E8HGcUw_xzmK9RUZ';
  const BOOTSTRAP_ADMIN_EMAIL = 'enablersexpertryk@gmail.com';

  const DEFAULT_MAPS_URL =
    "https://www.google.com/maps/place/Earle's+Cafe+Dari+Sangi/@28.3898547,70.2900835,13.74z/data=!4m10!1m2!2m1!1searls+cafe!3m6!1s0x39375df1d41a76b9:0x7b0124aaca5c25b9!8m2!3d28.3931558!4d70.3315882!15sCgplYXJscyBjYWZlWgwiCmVhcmxzIGNhZmWSAQZiYWtlcnmaASRDaGREU1VoTk1HOW5TMFZQWDJ4M1pGOUhaM1p0T1cxblJSQULgAQD6AQQIABA1!16s%2Fg%2F11j24n2_cm";
  const DEFAULT_MAPS_EMBED =
    'https://maps.google.com/maps?q=28.3931558,70.3315882&z=16&output=embed';

  const DEFAULT_CATEGORIES = [
    'Birthday Cakes', 'Wedding Cakes', 'Customized Cakes', 'Pastries', 'Cupcakes',
    'Donuts', 'Cookies', 'Biscuits', 'Brownies', 'Chocolates',
    'Traditional Sweets', 'Bakery Items', 'Desserts', 'Ice Cream', 'Coffee',
    'Tea', 'Cold Drinks', 'Cafe Menu', 'Special Combos',
  ];

  const DEFAULT_BUSINESS = {
    businessName: "Earle's Cafe",
    logoUrl: './assets/logo.jpg',
    tagline: 'The Taste You Desire',
    address: 'Pull Dari Sangi, Rahim Yar Khan, Punjab, Pakistan',
    phone: '+92 303 2441113',
    whatsapp: '+92 303 2441113',
    email: 'earlescafe1@gmail.com',
    workingHours: 'Mon, Sat, Sun: 6:00 AM – 12:00 AM | Tue–Thu: 6:00 AM – 11:30 PM | Fri: 6:00 AM – 1:00 PM & 2:00 PM – 11:30 PM',
    googleMapsUrl: DEFAULT_MAPS_URL,
    googleMapsEmbedUrl: DEFAULT_MAPS_EMBED,
    currency: 'PKR',
    currencySymbol: 'Rs.',
    taxRate: 0,
    shippingFee: 0,
    freeShippingThreshold: 0,
    invoiceFooter: "Thank you for visiting Earle's Cafe — The Taste You Desire.",
    codEnabled: true,
    onlinePaymentNote: 'Online payment gateway is not connected yet. Please use Cash on Delivery or manual transfer below.',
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

  const DEFAULT_WEBSITE = {
    accentColor: '#003B2B',
    promoBanner: '',
    heroTitle: 'The Taste You Desire.',
    heroSubtitle: "Handcrafted cakes, fine bakery items, traditional sweets, and freshly brewed cafe favorites at Earle's Cafe, Rahim Yar Khan.",
    heroImageUrl: './assets/hero-dusk.png',
    collectionBannerUrl: './assets/collection-mithai.jpg',
    aboutTitle: 'Bakers · Sweets · Cafe',
    aboutText: "Serving Rahim Yar Khan from Pull Dari Sangi and Main Market Gulshan-e-Iqbal, Earle's Cafe crafts fresh celebration cakes, artisan pastries, pure traditional sweets, and specialty coffee every single day — ready for dine-in, takeaway, and doorstep delivery.",
    aboutImageUrl: './assets/about-interior.jpg',
    footerNote: "Earle's Cafe — Pull Dari Sangi, Rahim Yar Khan. The Taste You Desire.",
    seoTitle: "Earle's Cafe Rahim Yar Khan — Bakers · Sweets · Cafe",
    socialInstagram: 'https://www.instagram.com/earles_cafe',
    socialFacebook: 'https://web.facebook.com/Earlescafee',
    testimonials: [],
  };

  const SKU_IMAGE_MAP = {
    'EC-0001': './assets/prod-choc-fudge-cake.jpg',
    'EC-0004': './assets/prod-lotus-cake.jpg',
    'EC-0003': './assets/cat-cakes.jpg',
    'EC-0009': './assets/cat-pastries.jpg',
    'EC-0017': './assets/cat-donuts.jpg',
    'EC-0018': './assets/cat-cookies.jpg',
    'EC-0024': './assets/prod-walnut-brownie.jpg',
    'EC-0028': './assets/prod-gulab-jamun.jpg',
    'EC-0042': './assets/prod-spanish-latte.jpg',
    'EC-0047': './assets/prod-club-sandwich.jpg',
  };

  const ORDER_STATUS_LABELS = {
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

  const TIME_SLOTS = [
    '10:00 AM – 1:00 PM',
    '1:00 PM – 4:00 PM',
    '4:00 PM – 7:00 PM',
    '7:00 PM – 10:00 PM',
  ];

  const LEGACY_ASSET_REMAP = {
    '/src/assets/images/earles_cafe_logo_1798392734999.jpg': './assets/logo.jpg',
    '/src/assets/images/earles_hero_bakery_1798392735222.jpg': './assets/hero-dusk.png',
    '/src/assets/images/earles_flagship_hero_1798397118539.jpg': './assets/hero-dusk.png',
    '/assets/aistudio/Carle_s_Cafe_at_Dusk_1ab128df.png': './assets/hero-dusk.png',
    '/src/assets/images/earles_about_patisserie_1798392734437.jpg': './assets/about-interior.jpg',
    '/src/assets/images/earles_bakery_interior_1798397118879.jpg': './assets/about-interior.jpg',
    '/src/assets/images/earles_sweets_showcase_1798392735888.jpg': './assets/collection-mithai.jpg',
    '/src/assets/images/earles_mithai_cakes_banner_1798397118800.jpg': './assets/collection-mithai.jpg',
    '/src/assets/images/cat_cakes_1798393962555.jpg': './assets/cat-cakes.jpg',
    '/src/assets/images/cat_pastries_desserts_1798393962399.jpg': './assets/cat-pastries.jpg',
    '/src/assets/images/cat_donuts_bakery_1798393962384.jpg': './assets/cat-donuts.jpg',
    '/src/assets/images/cat_cookies_chocolates_1798393984327.jpg': './assets/cat-cookies.jpg',
    '/src/assets/images/cat_sweets_1798393984567.jpg': './assets/cat-sweets.jpg',
    '/src/assets/images/cat_cafe_drinks_1798393985207.jpg': './assets/cat-cafe.jpg',
  };

  // ==================== STATE ====================
  const state = {
    business: { ...DEFAULT_BUSINESS },
    website: { ...DEFAULT_WEBSITE },
    categories: [],
    products: [],
    loading: true,
    activeCategory: 'all',
    activeCollection: 'all',
    searchQuery: '',
    cart: loadJson('earles_static_cart', []),
    cartStep: 'cart',
    fulfillmentType: 'delivery',
    paymentMethod: 'cod',
    appliedPromo: null,
    promoInput: '',
    confirmedOrder: null,
    modal: null, // null | 'cart' | 'track' | 'product' | 'admin'
    selectedProduct: null,
    selectedImageIdx: 0,
    selectedVariant: '',
    detailQty: 1,
    // Admin & POS session
    auth: loadJson('earles_static_auth', null),
    adminTab: 'dashboard',
    adminProducts: [],
    adminOrders: [],
    adminSales: [],
    posCart: [],
    posSearch: '',
    editingProduct: null,
  };

  // ==================== SVG ICONS ====================
  const ICONS = {
    x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    minus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    bag: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    bagSm: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    pkg: '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    check: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    printer: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>',
    wa: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    tag: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>',
  };

  // ==================== UTILITIES ====================
  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      if (value === null || value === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function isSafeHttpUrl(url) {
    if (!url || typeof url !== 'string') return false;
    const t = url.trim();
    if (t.startsWith('./') || t.startsWith('../')) return true;
    try {
      const parsed = new URL(t);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function resolveAssetUrl(url, fallback) {
    if (!url || !url.trim()) return fallback;
    const trimmed = url.trim();
    if (LEGACY_ASSET_REMAP[trimmed]) return LEGACY_ASSET_REMAP[trimmed];
    if (trimmed.startsWith('./') || trimmed.startsWith('data:image/')) return trimmed;
    if (isSafeHttpUrl(trimmed)) return trimmed;
    return fallback;
  }

  function getCategoryImage(categoryName) {
    if (!categoryName) return './assets/cat-pastries.jpg';
    const key = categoryName.trim().toLowerCase();
    if (key.includes('cake')) return './assets/cat-cakes.jpg';
    if (key.includes('sweet') || key.includes('mithai')) return './assets/cat-sweets.jpg';
    if (key.includes('cookie') || key.includes('biscuit') || key.includes('choc')) return './assets/cat-cookies.jpg';
    if (key.includes('donut') || key.includes('bread') || key.includes('bakery')) return './assets/cat-donuts.jpg';
    if (key.includes('coffee') || key.includes('tea') || key.includes('drink') || key.includes('cafe') || key.includes('combo')) return './assets/cat-cafe.jpg';
    return './assets/cat-pastries.jpg';
  }

  function getProductImage(product, idx = 0) {
    const raw = Array.isArray(product?.images) ? product.images[idx] : '';
    if (raw && raw.trim()) return resolveAssetUrl(raw, './assets/cat-pastries.jpg');
    const skuKey = String(product?.sku || '').trim().toUpperCase();
    if (skuKey && SKU_IMAGE_MAP[skuKey]) return SKU_IMAGE_MAP[skuKey];
    return getCategoryImage(product?.categoryName);
  }

  function effectivePrice(salePrice, discountPrice) {
    const s = Number(salePrice) || 0;
    const d = Number(discountPrice) || 0;
    return d > 0 && d < s ? d : s;
  }

  function formatMoney(amount, sym) {
    const symbol = sym || state.business.currencySymbol || 'Rs.';
    const num = Number(amount) || 0;
    const hasDecimals = Math.abs(num % 1) > 0.004;
    const formatted = num.toLocaleString('en-PK', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: hasDecimals ? 2 : 0,
    });
    return `${symbol} ${formatted}`;
  }

  function formatDateTime(val) {
    if (!val) return '—';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleString('en-PK', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function safeId(prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}-${Date.now().toString(36)}-${rand}`;
  }

  function generateCode(prefix) {
    const d = new Date();
    const yy = String(d.getFullYear()).slice(-2);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const rand = String(Math.floor(1000 + Math.random() * 9000));
    return `${prefix}-${yy}${mm}${dd}-${rand}`;
  }

  function generateTrackingCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'TRK-';
    for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function toast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type === 'error' ? 'toast--error' : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 220ms ease';
      setTimeout(() => el.remove(), 240);
    }, 3400);
  }

  function copyText(text, label) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => toast(`${label} copied.`),
        () => toast(`Copy manually: ${text}`)
      );
    } else {
      toast(`Copy manually: ${text}`);
    }
  }

  // ==================== SUPABASE REST API HELPERS ====================
  function supabaseHeaders(useAuth = false, extra = {}) {
    const token = useAuth && state.auth?.access_token ? state.auth.access_token : SUPABASE_KEY;
    return {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...extra,
    };
  }

  async function sbFetch(path, options = {}) {
    const { useAuth = false, method = 'GET', body, prefer } = options;
    const headers = supabaseHeaders(useAuth, prefer ? { Prefer: prefer } : {});
    const res = await fetch(`${SUPABASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    if (text) {
      try { json = JSON.parse(text); } catch { json = text; }
    }
    if (!res.ok) {
      const msg = (json && (json.message || json.error_description || json.error)) || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return json;
  }

  function mapProduct(r) {
    return {
      id: String(r.id),
      name: String(r.name || ''),
      sku: String(r.sku || ''),
      barcode: String(r.barcode || ''),
      description: String(r.description || ''),
      images: Array.isArray(r.images) ? r.images : [],
      categoryId: String(r.category_id || ''),
      categoryName: String(r.category_name || ''),
      subcategory: String(r.subcategory || ''),
      brand: String(r.brand || "Earle's Cafe"),
      salePrice: Number(r.sale_price) || 0,
      discountPrice: Number(r.discount_price) || 0,
      stock: Number(r.stock) || 0,
      minStockAlert: Number(r.min_stock_alert) || 0,
      weight: String(r.weight || ''),
      variants: Array.isArray(r.variants) ? r.variants : [],
      status: r.status === 'inactive' ? 'inactive' : 'active',
      featured: Boolean(r.featured),
      isNewArrival: Boolean(r.is_new_arrival),
      isBestSeller: Boolean(r.is_best_seller),
    };
  }

  function mapOrder(r) {
    return {
      id: String(r.id),
      orderNumber: String(r.order_number || ''),
      trackingCode: String(r.tracking_code || ''),
      customerName: String(r.customer_name || ''),
      customerPhone: String(r.customer_phone || ''),
      customerEmail: String(r.customer_email || ''),
      deliveryAddress: String(r.delivery_address || ''),
      items: Array.isArray(r.items) ? r.items : [],
      grandTotal: Number(r.grand_total) || 0,
      paymentMethod: String(r.payment_method || 'cod'),
      paymentStatus: String(r.payment_status || 'pending'),
      status: String(r.status || 'new_order'),
      fulfillmentType: r.fulfillment_type === 'pickup' ? 'pickup' : 'delivery',
      scheduledDate: String(r.scheduled_date || ''),
      scheduledSlot: String(r.scheduled_slot || ''),
      notes: String(r.notes || ''),
      createdAt: r.created_at,
    };
  }

  function mapSale(r) {
    return {
      id: String(r.id),
      invoiceNumber: String(r.invoice_number || ''),
      items: Array.isArray(r.items) ? r.items : [],
      grandTotal: Number(r.grand_total) || 0,
      paymentMethod: String(r.payment_method || 'cash'),
      customerName: String(r.customer_name || 'Walk-in Customer'),
      createdAt: r.created_at,
    };
  }

  // ==================== DATA LOADING ====================
  async function loadPublicData() {
    state.loading = true;
    renderProducts();
    try {
      const [settingsRows, catRows, prodRows] = await Promise.all([
        sbFetch('/rest/v1/settings?select=id,data&id=in.(business,website)').catch(() => []),
        sbFetch('/rest/v1/categories?select=*&status=eq.active&order=sort_order.asc').catch(() => []),
        sbFetch('/rest/v1/products?select=*&status=eq.active&order=created_at.desc').catch(() => []),
      ]);

      if (Array.isArray(settingsRows)) {
        const bRow = settingsRows.find((r) => r.id === 'business')?.data;
        const wRow = settingsRows.find((r) => r.id === 'website')?.data;
        const nonEmpty = (v, fb) => (v && String(v).trim() ? String(v).trim() : fb);
        if (bRow) {
          state.business = {
            ...DEFAULT_BUSINESS,
            ...bRow,
            logoUrl: resolveAssetUrl(bRow.logoUrl, DEFAULT_BUSINESS.logoUrl),
            address: nonEmpty(bRow.address, DEFAULT_BUSINESS.address),
            phone: nonEmpty(bRow.phone, DEFAULT_BUSINESS.phone),
            whatsapp: nonEmpty(bRow.whatsapp, DEFAULT_BUSINESS.whatsapp),
            email: nonEmpty(bRow.email, DEFAULT_BUSINESS.email),
            workingHours: nonEmpty(bRow.workingHours, DEFAULT_BUSINESS.workingHours),
            googleMapsUrl:
              !bRow.googleMapsUrl || bRow.googleMapsUrl === 'https://maps.app.goo.gl/gEmF7QpX9UFWYYAWA'
                ? DEFAULT_BUSINESS.googleMapsUrl
                : bRow.googleMapsUrl,
            googleMapsEmbedUrl: nonEmpty(bRow.googleMapsEmbedUrl, DEFAULT_BUSINESS.googleMapsEmbedUrl),
          };
        }
        if (wRow) {
          state.website = {
            ...DEFAULT_WEBSITE,
            ...wRow,
            heroImageUrl: resolveAssetUrl(wRow.heroImageUrl, DEFAULT_WEBSITE.heroImageUrl),
            aboutImageUrl: resolveAssetUrl(wRow.aboutImageUrl, DEFAULT_WEBSITE.aboutImageUrl),
            collectionBannerUrl: resolveAssetUrl(wRow.collectionBannerUrl, DEFAULT_WEBSITE.collectionBannerUrl),
            socialInstagram: nonEmpty(wRow.socialInstagram, DEFAULT_WEBSITE.socialInstagram),
            socialFacebook: nonEmpty(wRow.socialFacebook, DEFAULT_WEBSITE.socialFacebook),
          };
        }
      }

      if (Array.isArray(catRows)) {
        state.categories = catRows.map((c) => ({ id: String(c.id), name: String(c.name || '') })).filter((c) => c.name);
      }

      if (Array.isArray(prodRows)) {
        state.products = prodRows.map(mapProduct);
      }
    } finally {
      state.loading = false;
      applySettingsToDOM();
      renderProducts();
      renderCategories();
      updateCartBadge();
    }
  }

  // ==================== DOM RENDERERS ====================
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function applySettingsToDOM() {
    const b = state.business;
    const w = state.website;
    const storeName = b.businessName || "Earle's Cafe";
    const phoneHref = `tel:${(b.phone || '').replace(/[^\d+]/g, '')}`;
    const waClean = (b.whatsapp || b.phone || '').replace(/[^\d]/g, '');

    if (w.seoTitle) document.title = w.seoTitle;

    const promoEl = document.getElementById('promo-banner');
    if (promoEl) {
      if (w.promoBanner && w.promoBanner.trim()) {
        promoEl.textContent = w.promoBanner.trim();
        promoEl.classList.remove('hidden');
      } else {
        promoEl.classList.add('hidden');
      }
    }

    ['header-logo', 'hero-logo', 'about-logo', 'footer-logo'].forEach((id) => {
      const img = document.getElementById(id);
      if (img) img.src = b.logoUrl || './assets/logo.jpg';
    });

    setText('header-brand-name', storeName);
    setText('footer-brand-name', storeName);
    setText('hero-tagline', b.tagline || 'The Taste You Desire');
    setText('footer-tagline', b.tagline || 'The Taste You Desire');
    setText('hero-title', w.heroTitle || 'The Taste You Desire.');
    setText('hero-subtitle', w.heroSubtitle || DEFAULT_WEBSITE.heroSubtitle);
    setText('about-title', w.aboutTitle || 'Bakers · Sweets · Cafe');
    setText('about-text', w.aboutText || DEFAULT_WEBSITE.aboutText);
    setText('footer-note', w.footerNote || `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`);

    const heroImg = document.getElementById('hero-image');
    if (heroImg) heroImg.src = w.heroImageUrl || './assets/hero-dusk.png';
    const aboutImg = document.getElementById('about-image');
    if (aboutImg) aboutImg.src = w.aboutImageUrl || './assets/about-interior.jpg';
    const colImg = document.getElementById('collection-image');
    if (colImg) colImg.src = w.collectionBannerUrl || './assets/collection-mithai.jpg';

    setText('contact-address', b.address || DEFAULT_BUSINESS.address);

    const cPhone = document.getElementById('contact-phone');
    if (cPhone) { cPhone.textContent = b.phone; cPhone.href = phoneHref; }
    const fPhone = document.getElementById('footer-phone');
    if (fPhone) { fPhone.href = phoneHref; fPhone.querySelector('span').textContent = b.phone; }

    const cEmail = document.getElementById('contact-email');
    if (cEmail) { cEmail.textContent = b.email; cEmail.href = `mailto:${b.email}`; }
    const fEmail = document.getElementById('footer-email');
    if (fEmail) { fEmail.href = `mailto:${b.email}`; fEmail.querySelector('span').textContent = b.email; }

    const hoursEl = document.getElementById('contact-hours');
    if (hoursEl && b.workingHours) {
      const slots = b.workingHours.split('|').map((s) => s.trim()).filter(Boolean);
      hoursEl.innerHTML = slots.map((s) => `<li>${esc(s)}</li>`).join('');
    }

    const dirLink = document.getElementById('directions-link');
    if (dirLink && isSafeHttpUrl(b.googleMapsUrl)) dirLink.href = b.googleMapsUrl;

    const mapIframe = document.getElementById('google-map-iframe');
    if (mapIframe && isSafeHttpUrl(b.googleMapsEmbedUrl)) mapIframe.src = b.googleMapsEmbedUrl;

    const waUrl = `https://wa.me/${waClean}`;
    const cWa = document.getElementById('contact-whatsapp-link');
    if (cWa) cWa.href = waUrl;
    const fWa = document.getElementById('whatsapp-float');
    if (fWa) {
      fWa.href = `${waUrl}?text=${encodeURIComponent(`Assalam-o-Alaikum ${storeName}! I would like to place an order.`)}`;
    }

    if (isSafeHttpUrl(w.socialFacebook)) {
      ['contact-facebook-link', 'footer-facebook'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.href = w.socialFacebook;
      });
    }
    if (isSafeHttpUrl(w.socialInstagram)) {
      ['contact-instagram-link', 'footer-instagram'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.href = w.socialInstagram;
      });
    }

    // Testimonials
    const testEl = document.getElementById('testimonials-grid');
    if (testEl) {
      const items = Array.isArray(w.testimonials) ? w.testimonials.slice(0, 3) : [];
      if (items.length > 0) {
        testEl.classList.remove('hidden');
        testEl.innerHTML = items.map((t) => `
          <blockquote class="testimonial-card">
            <p class="testimonial-quote">“${esc(t.quote)}”</p>
            <footer class="testimonial-author">
              <strong>${esc(t.name)}</strong>${t.role ? ` · ${esc(t.role)}` : ''}
            </footer>
          </blockquote>
        `).join('');
      } else {
        testEl.classList.add('hidden');
      }
    }
  }

  function getFilteredProducts() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.products.filter((p) => {
      if (state.activeCategory !== 'all' && p.categoryName !== state.activeCategory) return false;
      if (state.activeCollection === 'featured' && !p.featured) return false;
      if (state.activeCollection === 'new' && !p.isNewArrival) return false;
      if (state.activeCollection === 'best' && !p.isBestSeller) return false;
      if (state.activeCollection === 'offers' && !(p.discountPrice > 0 && p.discountPrice < p.salePrice)) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }

  function renderProducts() {
    const container = document.getElementById('products-container');
    const clearBtn = document.getElementById('clear-category-btn');
    if (!container) return;

    if (clearBtn) {
      if (state.activeCategory !== 'all') {
        clearBtn.textContent = `Clear category filter (${state.activeCategory})`;
        clearBtn.classList.remove('hidden');
      } else {
        clearBtn.classList.add('hidden');
      }
    }

    if (state.loading) {
      container.innerHTML = `<div class="products-grid">${[1, 2, 3].map(() => `
        <div class="skeleton-card">
          <div class="skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton-line skeleton-line--sm"></div>
            <div class="skeleton-line skeleton-line--lg"></div>
            <div class="skeleton-line skeleton-line--md"></div>
          </div>
        </div>
      `).join('')}</div>`;
      return;
    }

    if (state.products.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          ${ICONS.pkg}
          <h3>Menu Updating Soon</h3>
          <p>No products are published yet. Add your menu items from Admin &amp; POS to display them here.</p>
        </div>`;
      return;
    }

    const filtered = getFilteredProducts();
    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          ${ICONS.pkg}
          <h3>No Matching Items Found</h3>
          <p>Try clearing your search term or switching to another menu category.</p>
          <button id="reset-filters-btn" class="btn btn-emerald-outline" type="button">Reset Filters</button>
        </div>`;
      document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
        state.searchQuery = '';
        state.activeCategory = 'all';
        state.activeCollection = 'all';
        const inp = document.getElementById('search-input');
        if (inp) inp.value = '';
        updateCollectionTabButtons();
        renderCategories();
        renderProducts();
      });
      return;
    }

    const html = filtered.map((p) => {
      const price = effectivePrice(p.salePrice, p.discountPrice);
      const hasOffer = p.discountPrice > 0 && p.discountPrice < p.salePrice;
      const inStock = p.stock > 0;
      const imgUrl = getProductImage(p);
      return `
        <article class="product-card">
          <button class="product-media" type="button" data-open-product="${esc(p.id)}" aria-label="View ${esc(p.name)}">
            <img src="${esc(imgUrl)}" alt="${esc(p.name)}" loading="lazy" onerror="this.onerror=null;this.src='${esc(getCategoryImage(p.categoryName))}';" />
          </button>
          <div class="product-body">
            <div>
              <p class="product-meta">
                ${esc(p.categoryName || 'Menu')}${hasOffer ? ' · Special Offer' : !inStock ? ' · Out of Stock' : ''}
              </p>
              <button class="product-name" type="button" data-open-product="${esc(p.id)}">${esc(p.name)}</button>
              ${p.description ? `<p class="product-desc">${esc(p.description)}</p>` : ''}
            </div>
            <div class="product-footer">
              <div class="price-group">
                <span class="price-current">${esc(formatMoney(price))}</span>
                ${hasOffer ? `<span class="price-old">${esc(formatMoney(p.salePrice))}</span>` : ''}
              </div>
              <button class="btn btn-sm btn-emerald" type="button" ${!inStock ? 'disabled' : ''} data-add-cart="${esc(p.id)}">
                ${inStock ? 'Add to Cart' : 'Sold Out'}
              </button>
            </div>
          </div>
        </article>`;
    }).join('');

    container.innerHTML = `<div class="products-grid">${html}</div>`;
    container.querySelectorAll('[data-open-product]').forEach((el) => {
      el.addEventListener('click', () => openProductModal(el.getAttribute('data-open-product')));
    });
    container.querySelectorAll('[data-add-cart]').forEach((el) => {
      el.addEventListener('click', () => {
        const prod = state.products.find((x) => x.id === el.getAttribute('data-add-cart'));
        if (prod) addToCart(prod, 1);
      });
    });
  }

  function renderCategories() {
    const grid = document.getElementById('categories-grid');
    if (!grid) return;
    const names = state.categories.length > 0 ? state.categories.map((c) => c.name) : DEFAULT_CATEGORIES;
    grid.innerHTML = names.map((name) => {
      const count = state.products.filter((p) => p.categoryName === name).length;
      const active = state.activeCategory === name;
      return `
        <button class="category-card ${active ? 'is-active' : ''}" type="button" data-cat="${esc(name)}">
          <p class="category-card__name">${esc(name)}</p>
          <p class="category-card__count">${count} ${count === 1 ? 'item' : 'items'}</p>
        </button>`;
    }).join('');

    grid.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-cat');
        state.activeCategory = state.activeCategory === name ? 'all' : name;
        renderCategories();
        renderProducts();
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function updateCollectionTabButtons() {
    document.querySelectorAll('#collection-tabs .tab-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-collection') === state.activeCollection);
    });
  }

  // ==================== CART LOGIC ====================
  function persistCart() {
    saveJson('earles_static_cart', state.cart);
    updateCartBadge();
  }

  function updateCartBadge() {
    const count = state.cart.reduce((s, ci) => s + (Number(ci.quantity) || 0), 0);
    setText('header-cart-label', `Cart (${count})`);
  }

  function addToCart(product, qty = 1, variant = '') {
    const key = `${product.id}__${variant || ''}`;
    const existing = state.cart.find((c) => `${c.product.id}__${c.variant || ''}` === key);
    if (existing) {
      existing.quantity = Math.min(Math.max(1, product.stock || 99), existing.quantity + qty);
      existing.product = product;
    } else {
      state.cart.push({ product, quantity: qty, variant: variant || '' });
    }
    persistCart();
    toast(`Added ${product.name} to cart.`);
  }

  function updateCartQty(productId, variant, newQty) {
    const key = `${productId}__${variant || ''}`;
    if (newQty <= 0) {
      state.cart = state.cart.filter((c) => `${c.product.id}__${c.variant || ''}` !== key);
    } else {
      const item = state.cart.find((c) => `${c.product.id}__${c.variant || ''}` === key);
      if (item) item.quantity = newQty;
    }
    persistCart();
    renderModal();
  }

  function cartSubtotal() {
    return state.cart.reduce(
      (s, ci) => s + effectivePrice(ci.product.salePrice, ci.product.discountPrice) * ci.quantity,
      0
    );
  }

  function computeTotals() {
    const sub = cartSubtotal();
    let discount = 0;
    if (state.appliedPromo && sub >= (Number(state.appliedPromo.minOrder) || 0)) {
      if (state.appliedPromo.type === 'percent') {
        discount = Number(((sub * Math.min(100, Number(state.appliedPromo.value) || 0)) / 100).toFixed(2));
      } else {
        discount = Math.min(sub, Math.max(0, Number(state.appliedPromo.value) || 0));
      }
    }
    const afterDiscount = Math.max(0, sub - discount);
    const shipping =
      state.fulfillmentType === 'pickup'
        ? 0
        : state.business.freeShippingThreshold > 0 && afterDiscount >= state.business.freeShippingThreshold
        ? 0
        : Number(state.business.shippingFee) || 0;
    const tax = Number(((afterDiscount * (Number(state.business.taxRate) || 0)) / 100).toFixed(2));
    return { sub, discount, shipping, tax, total: afterDiscount + shipping + tax };
  }

  // ==================== MODAL ROUTER ====================
  function closeModal() {
    if (state.modal === 'cart' && state.cartStep === 'confirmed') {
      state.cartStep = 'cart';
      state.confirmedOrder = null;
      state.appliedPromo = null;
      state.promoInput = '';
    }
    state.modal = null;
    state.selectedProduct = null;
    state.editingProduct = null;
    document.body.style.overflow = '';
    renderModal();
  }

  function openProductModal(id) {
    const prod = state.products.find((p) => p.id === id);
    if (!prod) return;
    state.selectedProduct = prod;
    state.selectedImageIdx = 0;
    state.selectedVariant = '';
    state.detailQty = 1;
    state.modal = 'product';
    document.body.style.overflow = 'hidden';
    renderModal();
  }

  function openCartDrawer() {
    state.modal = 'cart';
    document.body.style.overflow = 'hidden';
    renderModal();
  }

  function openTrackModal() {
    state.modal = 'track';
    document.body.style.overflow = 'hidden';
    renderModal();
  }

  function openAdminModal() {
    state.modal = 'admin';
    document.body.style.overflow = 'hidden';
    renderModal();
    if (state.auth?.access_token) loadAdminData();
  }

  function renderModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    if (!state.modal) {
      root.innerHTML = '';
      return;
    }
    if (state.modal === 'product') return renderProductModal(root);
    if (state.modal === 'cart') return renderCartDrawer(root);
    if (state.modal === 'track') return renderTrackModal(root);
    if (state.modal === 'admin') return renderAdminModal(root);
  }

  // -------------------- PRODUCT DETAIL MODAL --------------------
  function renderProductModal(root) {
    const p = state.selectedProduct;
    if (!p) return;
    const images = p.images.length > 0 ? p.images : [''];
    const currentImg = getProductImage(p, state.selectedImageIdx);
    const price = effectivePrice(p.salePrice, p.discountPrice);
    const hasDiscount = p.discountPrice > 0 && p.discountPrice < p.salePrice;
    const inStock = p.stock > 0;

    root.innerHTML = `
      <div class="overlay">
        <div class="backdrop" data-close-modal></div>
        <div class="modal modal--wide">
          <div class="product-modal-grid">
            <button class="product-modal-close" type="button" data-close-modal aria-label="Close product details">${ICONS.x}</button>
            <div class="product-modal-media">
              <div class="product-modal-img-wrap">
                <img src="${esc(currentImg)}" alt="${esc(p.name)}" onerror="this.onerror=null;this.src='${esc(getCategoryImage(p.categoryName))}';" />
              </div>
              ${images.length > 1 ? `<div class="thumb-row">${images.map((im, i) => `
                <button class="thumb-btn ${i === state.selectedImageIdx ? 'is-active' : ''}" type="button" data-thumb="${i}">
                  <img src="${esc(resolveAssetUrl(im, getCategoryImage(p.categoryName)))}" alt="${esc(p.name)} ${i + 1}" />
                </button>`).join('')}</div>` : ''}
            </div>
            <div class="product-modal-info">
              <div class="form-stack" style="gap: 10px;">
                <p style="font-size:12px;font-weight:500;color:rgba(0,59,43,0.8);">${esc(p.categoryName || 'Menu')} · ${esc(p.sku)}</p>
                <h2 class="font-display" style="font-size:24px;color:var(--emerald);line-height:1.25;">${esc(p.name)}</h2>
                <div class="price-group">
                  <span class="font-mono tabular-nums" style="font-size:24px;font-weight:600;color:var(--charcoal);">${esc(formatMoney(price))}</span>
                  ${hasDiscount ? `<span class="price-old" style="font-size:14px;">${esc(formatMoney(p.salePrice))}</span>` : ''}
                </div>
                <p style="font-size:12px;color:var(--muted);">${inStock ? `Available (${p.stock} in stock)` : 'Currently out of stock'}${p.weight ? ` · ${esc(p.weight)}` : ''}</p>
                ${p.description ? `<p style="font-size:14px;color:#444;line-height:1.6;padding-top:8px;border-top:1px solid rgba(34,34,34,0.1);">${esc(p.description)}</p>` : ''}
                ${p.variants.length > 0 ? `
                  <div style="padding-top:6px;">
                    <p class="form-label">Select Option</p>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;">
                      ${p.variants.map((v) => {
                        const label = `${v.label}: ${v.value}`;
                        return `<button type="button" class="variant-chip ${state.selectedVariant === label ? 'is-active' : ''}" data-variant="${esc(label)}">${esc(label)}</button>`;
                      }).join('')}
                    </div>
                  </div>` : ''}
              </div>
              <div style="display:flex;align-items:center;gap:12px;padding-top:14px;border-top:1px solid rgba(34,34,34,0.1);">
                <div class="qty-stepper">
                  <button type="button" data-dqty="-1" aria-label="Decrease">${ICONS.minus}</button>
                  <span>${state.detailQty}</span>
                  <button type="button" data-dqty="1" aria-label="Increase">${ICONS.plus}</button>
                </div>
                <button class="btn btn-emerald" style="flex:1;" type="button" ${!inStock ? 'disabled' : ''} id="detail-add-btn">
                  ${ICONS.bagSm} ${inStock ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    root.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
    root.querySelectorAll('[data-thumb]').forEach((el) => el.addEventListener('click', () => {
      state.selectedImageIdx = Number(el.getAttribute('data-thumb')) || 0;
      renderProductModal(root);
    }));
    root.querySelectorAll('[data-variant]').forEach((el) => el.addEventListener('click', () => {
      state.selectedVariant = el.getAttribute('data-variant') || '';
      renderProductModal(root);
    }));
    root.querySelectorAll('[data-dqty]').forEach((el) => el.addEventListener('click', () => {
      const delta = Number(el.getAttribute('data-dqty')) || 0;
      state.detailQty = Math.min(Math.max(1, p.stock || 1), Math.max(1, state.detailQty + delta));
      renderProductModal(root);
    }));
    document.getElementById('detail-add-btn')?.addEventListener('click', () => {
      addToCart(p, state.detailQty, state.selectedVariant);
      closeModal();
    });
  }

  // -------------------- CART & CHECKOUT DRAWER --------------------
  function renderCartDrawer(root) {
    const b = state.business;
    const totals = computeTotals();
    const hasJC = Boolean((b.jazzCashNumber || '').trim());
    const hasEP = Boolean((b.easyPaisaNumber || '').trim());
    const hasBank = Boolean((b.bankAccountNumber || b.bankIban || '').trim());
    const waClean = (b.whatsapp || b.phone || '').replace(/[^\d]/g, '');

    let bodyHtml = '';
    let footerHtml = '';

    if (state.cartStep === 'confirmed' && state.confirmedOrder) {
      const ord = state.confirmedOrder;
      const waText =
        `Assalam-o-Alaikum ${b.businessName}!\nI just placed an order:\n` +
        `Order #: ${ord.orderNumber}\nTracking: ${ord.trackingCode}\n` +
        `Customer: ${ord.customerName}\nType: ${ord.fulfillmentType === 'pickup' ? 'Store Pickup' : 'Home Delivery'}\n` +
        `Slot: ${ord.scheduledDate} (${ord.scheduledSlot})\n` +
        `Payment: ${ord.paymentMethod.replace('_', ' ').toUpperCase()}${ord.paymentReference ? ` | Ref: ${ord.paymentReference}` : ''}\n` +
        `Total: ${formatMoney(ord.grandTotal)}\n\nItems:\n${ord.summaryItems}`;

      bodyHtml = `
        <div class="form-stack" style="text-align:center;padding-top:12px;">
          <div class="receipt-circle">${ICONS.check}</div>
          <div>
            <h3 class="font-display" style="font-size:24px;color:var(--emerald);">Thank You, ${esc(ord.customerName)}</h3>
            <p style="font-size:13px;color:var(--muted);margin-top:4px;">Your order has been received by ${esc(b.businessName)}.</p>
          </div>
          <div class="receipt-box">
            <div class="row-between" style="padding-bottom:8px;border-bottom:1px solid rgba(34,34,34,0.1);">
              <strong class="font-display" style="color:var(--emerald);">Order Receipt</strong>
              <span class="font-mono" style="font-size:12px;color:var(--muted);">${esc(ord.orderNumber)}</span>
            </div>
            <div class="row-between"><span style="color:var(--muted);">Tracking Code</span><strong class="font-mono" style="color:var(--emerald);">${esc(ord.trackingCode)}</strong></div>
            <div class="row-between"><span style="color:var(--muted);">${ord.fulfillmentType === 'pickup' ? 'Pickup Slot' : 'Delivery Slot'}</span><span style="font-size:12px;text-align:right;">${esc(ord.scheduledDate)}<br/>${esc(ord.scheduledSlot)}</span></div>
            <div class="row-between"><span style="color:var(--muted);">Total Payable</span><strong class="font-mono">${esc(formatMoney(ord.grandTotal))}</strong></div>
            <div class="row-between"><span style="color:var(--muted);">Payment</span><span style="color:var(--orange);font-weight:600;text-transform:uppercase;font-size:11px;">${esc(ord.paymentMethod.replace('_', ' '))}${ord.paymentReference ? ` (${esc(ord.paymentReference)})` : ''}</span></div>
          </div>
          ${waClean ? `<a class="btn btn-whatsapp-confirm" href="https://wa.me/${waClean}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener noreferrer">${ICONS.wa} Confirm Order on WhatsApp</a>` : ''}
          <div style="display:flex;gap:10px;">
            <button id="print-order-btn" class="btn btn-emerald-outline" style="flex:1;" type="button">${ICONS.printer} Print 80mm</button>
            <button class="btn btn-emerald" style="flex:1;" type="button" data-close-modal>Done</button>
          </div>
        </div>`;
    } else if (state.cart.length === 0) {
      bodyHtml = `
        <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:48px 16px;">
          <div style="color:rgba(0,59,43,0.3);">${ICONS.bag}</div>
          <p class="font-display" style="font-size:20px;color:var(--emerald);">Your cart is empty</p>
          <p style="font-size:13px;color:var(--muted-light);max-width:260px;">Explore our fresh bakery items, cakes, sweets, and cafe menu to add selections here.</p>
        </div>`;
    } else if (state.cartStep === 'cart') {
      bodyHtml = state.cart.map((item) => {
        const unit = effectivePrice(item.product.salePrice, item.product.discountPrice);
        return `
          <div class="cart-item">
            <div class="cart-item__img">
              <img src="${esc(getProductImage(item.product))}" alt="${esc(item.product.name)}" onerror="this.onerror=null;this.src='${esc(getCategoryImage(item.product.categoryName))}';" />
            </div>
            <div class="cart-item__info">
              <div class="cart-item__top">
                <div style="min-width:0;">
                  <p class="cart-item__name">${esc(item.product.name)}</p>
                  ${item.variant ? `<p class="cart-item__variant">${esc(item.variant)}</p>` : ''}
                  <p class="cart-item__price">${esc(formatMoney(unit))}</p>
                </div>
                <button class="cart-item__remove" type="button" data-rem-id="${esc(item.product.id)}" data-rem-var="${esc(item.variant)}" aria-label="Remove item">${ICONS.trash}</button>
              </div>
              <div class="cart-item__bottom">
                <div class="qty-stepper">
                  <button type="button" data-cqty="-1" data-cid="${esc(item.product.id)}" data-cvar="${esc(item.variant)}">${ICONS.minus}</button>
                  <span>${item.quantity}</span>
                  <button type="button" data-cqty="1" data-cid="${esc(item.product.id)}" data-cvar="${esc(item.variant)}">${ICONS.plus}</button>
                </div>
                <strong class="font-mono tabular-nums" style="font-size:13px;">${esc(formatMoney(unit * item.quantity))}</strong>
              </div>
            </div>
          </div>`;
      }).join('') + `
        <div style="padding-top:8px;">
          <label class="form-label" style="display:flex;align-items:center;gap:6px;">${ICONS.tag} Promo / Coupon Code</label>
          <div style="display:flex;gap:8px;">
            <input id="promo-input" class="input input--sm input--mono" style="text-transform:uppercase;" value="${esc(state.promoInput)}" placeholder="Enter code" />
            ${state.appliedPromo
              ? `<button id="remove-promo-btn" class="btn btn-sm btn-ghost-outline" style="color:var(--danger);" type="button">Remove</button>`
              : `<button id="apply-promo-btn" class="btn btn-sm btn-emerald" type="button">Apply</button>`}
          </div>
          ${state.appliedPromo ? `<p style="font-size:11px;color:var(--emerald);margin-top:4px;font-weight:500;">Applied ${esc(state.appliedPromo.code)}</p>` : ''}
        </div>`;
    } else {
      bodyHtml = `
        <form id="checkout-form" class="form-stack">
          <div class="form-grid-2">
            <button type="button" class="btn btn-sm ${state.fulfillmentType === 'delivery' ? 'btn-emerald' : 'btn-ghost-outline'}" data-ft="delivery">Home Delivery</button>
            <button type="button" class="btn btn-sm ${state.fulfillmentType === 'pickup' ? 'btn-emerald' : 'btn-ghost-outline'}" data-ft="pickup">Store Pickup (Free)</button>
          </div>
          <div class="form-grid-2">
            <div>
              <label class="form-label">Preferred Date *</label>
              <input id="co-date" class="input input--sm" type="date" required min="${todayISO()}" value="${todayISO()}" />
            </div>
            <div>
              <label class="form-label">Time Slot *</label>
              <select id="co-slot" class="select select--sm">
                ${TIME_SLOTS.map((sl, i) => `<option value="${esc(sl)}" ${i === 1 ? 'selected' : ''}>${esc(sl)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div>
            <label class="form-label">Full Name *</label>
            <input id="co-name" class="input" required placeholder="Your full name" />
          </div>
          <div class="form-grid-2">
            <div>
              <label class="form-label">Phone / WhatsApp *</label>
              <input id="co-phone" class="input input--sm" required placeholder="03XX-XXXXXXX" />
            </div>
            <div>
              <label class="form-label">Email (optional)</label>
              <input id="co-email" class="input input--sm" type="email" placeholder="you@email.com" />
            </div>
          </div>
          ${state.fulfillmentType === 'delivery' ? `
            <div>
              <label class="form-label">Delivery Address *</label>
              <textarea id="co-address" class="textarea" rows="2" required placeholder="House, street, area, landmark, city"></textarea>
            </div>` : ''}
          <div class="form-stack" style="gap:8px;">
            <label class="form-label">Payment Method</label>
            ${b.codEnabled ? `<label class="pay-option ${state.paymentMethod === 'cod' ? 'is-active' : ''}"><input type="radio" name="pay" value="cod" ${state.paymentMethod === 'cod' ? 'checked' : ''} /> <strong>Cash on ${state.fulfillmentType === 'pickup' ? 'Pickup' : 'Delivery'}</strong></label>` : ''}
            ${hasJC ? `<label class="pay-option ${state.paymentMethod === 'jazzcash' ? 'is-active' : ''}"><input type="radio" name="pay" value="jazzcash" ${state.paymentMethod === 'jazzcash' ? 'checked' : ''} /> <div style="flex:1;"><strong>JazzCash Transfer</strong><div class="row-between" style="color:var(--muted);"><span>${esc(b.jazzCashTitle)} · ${esc(b.jazzCashNumber)}</span><button type="button" data-copy="${esc(b.jazzCashNumber)}" data-copy-label="JazzCash">${ICONS.copy}</button></div></div></label>` : ''}
            ${hasEP ? `<label class="pay-option ${state.paymentMethod === 'easypaisa' ? 'is-active' : ''}"><input type="radio" name="pay" value="easypaisa" ${state.paymentMethod === 'easypaisa' ? 'checked' : ''} /> <div style="flex:1;"><strong>EasyPaisa Transfer</strong><div class="row-between" style="color:var(--muted);"><span>${esc(b.easyPaisaTitle)} · ${esc(b.easyPaisaNumber)}</span><button type="button" data-copy="${esc(b.easyPaisaNumber)}" data-copy-label="EasyPaisa">${ICONS.copy}</button></div></div></label>` : ''}
            ${hasBank ? `<label class="pay-option ${state.paymentMethod === 'bank_transfer' ? 'is-active' : ''}"><input type="radio" name="pay" value="bank_transfer" ${state.paymentMethod === 'bank_transfer' ? 'checked' : ''} /> <div style="flex:1;"><strong>Bank Transfer (${esc(b.bankName || 'Bank')})</strong><p style="color:var(--muted);">${esc(b.bankAccountTitle)} ${esc(b.bankAccountNumber)} ${esc(b.bankIban)}</p></div></label>` : ''}
            ${!hasJC && !hasEP && !hasBank ? `<label class="pay-option ${state.paymentMethod === 'online_pending' ? 'is-active' : ''}"><input type="radio" name="pay" value="online_pending" ${state.paymentMethod === 'online_pending' ? 'checked' : ''} /> <div><strong>Online / Wallet Transfer</strong><p style="color:var(--muted-light);">${esc(b.onlinePaymentNote)}</p></div></label>` : ''}
            ${state.paymentMethod !== 'cod' ? `<input id="co-payref" class="input input--sm input--mono" placeholder="Optional TID / Transaction Reference #" />` : ''}
          </div>
          <div>
            <label class="form-label">Cake Message / Notes</label>
            <textarea id="co-notes" class="textarea" rows="2" placeholder="Optional message on cake, allergies, or instructions"></textarea>
          </div>
        </form>`;
    }

    if (state.cart.length > 0 && state.cartStep !== 'confirmed') {
      footerHtml = `
        <div class="modal-footer">
          <div class="summary-lines">
            <div class="row-between"><span style="color:var(--muted);">Subtotal</span><span class="font-mono tabular-nums">${esc(formatMoney(totals.sub))}</span></div>
            ${totals.discount > 0 ? `<div class="row-between" style="color:var(--orange);"><span>Promo (${esc(state.appliedPromo?.code)})</span><span class="font-mono">-${esc(formatMoney(totals.discount))}</span></div>` : ''}
            <div class="row-between"><span style="color:var(--muted);">${state.fulfillmentType === 'pickup' ? 'Store Pickup' : 'Delivery Fee'}</span><span class="font-mono">${totals.shipping === 0 ? 'Free' : esc(formatMoney(totals.shipping))}</span></div>
            ${totals.tax > 0 ? `<div class="row-between"><span style="color:var(--muted);">Tax (${b.taxRate}%)</span><span class="font-mono">${esc(formatMoney(totals.tax))}</span></div>` : ''}
            <div class="row-between summary-total"><span>Total</span><span class="font-mono">${esc(formatMoney(totals.total))}</span></div>
          </div>
          ${state.cartStep === 'cart'
            ? `<button id="go-checkout-btn" class="btn btn-emerald w-full" style="padding:12px;" type="button">Proceed to Checkout ${ICONS.arrow}</button>`
            : `<div style="display:flex;gap:8px;">
                 <button id="back-cart-btn" class="btn btn-ghost-outline" type="button">Back</button>
                 <button id="submit-order-btn" class="btn btn-orange" style="flex:1;padding:12px;" type="submit" form="checkout-form">Confirm Order</button>
               </div>`}
        </div>`;
    }

    root.innerHTML = `
      <div class="overlay overlay--drawer">
        <div class="backdrop" data-close-modal></div>
        <aside class="drawer">
          <div class="modal-header">
            <div class="modal-header__left">
              <img class="brand-logo brand-logo--sm" src="${esc(b.logoUrl)}" alt="${esc(b.businessName)}" />
              <div>
                <h2>${state.cartStep === 'cart' ? 'Your Cart' : state.cartStep === 'checkout' ? 'Checkout' : 'Order Confirmed'}</h2>
                <p>${esc(b.businessName)}</p>
              </div>
            </div>
            <button class="modal-close" type="button" data-close-modal aria-label="Close cart">${ICONS.x}</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerHtml}
        </aside>
      </div>`;

    root.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
    root.querySelectorAll('[data-rem-id]').forEach((el) => el.addEventListener('click', () => {
      updateCartQty(el.getAttribute('data-rem-id'), el.getAttribute('data-rem-var') || '', 0);
    }));
    root.querySelectorAll('[data-cqty]').forEach((el) => el.addEventListener('click', () => {
      const id = el.getAttribute('data-cid');
      const v = el.getAttribute('data-cvar') || '';
      const delta = Number(el.getAttribute('data-cqty')) || 0;
      const item = state.cart.find((c) => c.product.id === id && (c.variant || '') === v);
      if (item) updateCartQty(id, v, item.quantity + delta);
    }));
    root.querySelectorAll('[data-ft]').forEach((el) => el.addEventListener('click', () => {
      state.fulfillmentType = el.getAttribute('data-ft');
      renderCartDrawer(root);
    }));
    root.querySelectorAll('input[name="pay"]').forEach((el) => el.addEventListener('change', () => {
      state.paymentMethod = el.value;
      renderCartDrawer(root);
    }));
    root.querySelectorAll('[data-copy]').forEach((el) => el.addEventListener('click', (e) => {
      e.preventDefault();
      copyText(el.getAttribute('data-copy'), el.getAttribute('data-copy-label'));
    }));
    document.getElementById('apply-promo-btn')?.addEventListener('click', () => {
      const val = (document.getElementById('promo-input')?.value || '').trim().toUpperCase();
      state.promoInput = val;
      const match = (b.promoCodes || []).find((pc) => pc.active && String(pc.code).trim().toUpperCase() === val);
      if (!match) return toast('Promo code not found or inactive.', 'error');
      if (cartSubtotal() < (Number(match.minOrder) || 0)) return toast(`Minimum order is ${formatMoney(match.minOrder)}.`, 'error');
      state.appliedPromo = match;
      toast(`Promo ${match.code} applied!`);
      renderCartDrawer(root);
    });
    document.getElementById('remove-promo-btn')?.addEventListener('click', () => {
      state.appliedPromo = null;
      state.promoInput = '';
      renderCartDrawer(root);
    });
    document.getElementById('go-checkout-btn')?.addEventListener('click', () => {
      state.cartStep = 'checkout';
      renderCartDrawer(root);
    });
    document.getElementById('back-cart-btn')?.addEventListener('click', () => {
      state.cartStep = 'cart';
      renderCartDrawer(root);
    });
    document.getElementById('print-order-btn')?.addEventListener('click', () => {
      if (state.confirmedOrder) print80mmReceipt(state.confirmedOrder);
    });
    document.getElementById('checkout-form')?.addEventListener('submit', handleCheckoutSubmit);
  }

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    const customerName = (document.getElementById('co-name')?.value || '').trim();
    const customerPhone = (document.getElementById('co-phone')?.value || '').trim();
    const customerEmail = (document.getElementById('co-email')?.value || '').trim();
    const deliveryAddress = (document.getElementById('co-address')?.value || '').trim();
    const scheduledDate = document.getElementById('co-date')?.value || todayISO();
    const scheduledSlot = document.getElementById('co-slot')?.value || TIME_SLOTS[1];
    const paymentReference = (document.getElementById('co-payref')?.value || '').trim();
    const notes = (document.getElementById('co-notes')?.value || '').trim();

    if (!customerName || !customerPhone) return toast('Please fill in your name and phone.', 'error');
    if (state.fulfillmentType === 'delivery' && !deliveryAddress) return toast('Please enter your delivery address.', 'error');

    const btn = document.getElementById('submit-order-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Placing Order…'; }

    const totals = computeTotals();
    const orderId = safeId('ord');
    const orderNumber = generateCode('ORD');
    const trackingCode = generateTrackingCode();
    const lineItems = state.cart.map((ci) => {
      const price = effectivePrice(ci.product.salePrice, ci.product.discountPrice);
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
    const summaryItems = state.cart.map((ci) => `• ${ci.product.name}${ci.variant ? ` (${ci.variant})` : ''} × ${ci.quantity}`).join('\n');

    try {
      await sbFetch('/rest/v1/orders', {
        method: 'POST',
        prefer: 'return=minimal',
        body: {
          id: orderId,
          order_number: orderNumber,
          tracking_code: trackingCode,
          user_id: 'guest',
          customer_name: customerName.slice(0, 120),
          customer_phone: customerPhone.slice(0, 60),
          customer_email: customerEmail.slice(0, 180),
          delivery_address: (state.fulfillmentType === 'pickup' ? "Store Pickup — Earle's Cafe" : deliveryAddress).slice(0, 400),
          items: lineItems,
          subtotal: totals.sub,
          shipping_fee: totals.shipping,
          discount: totals.discount,
          tax_amount: totals.tax,
          grand_total: totals.total,
          payment_method: state.paymentMethod,
          payment_status: 'pending',
          payment_reference: paymentReference.slice(0, 80),
          fulfillment_type: state.fulfillmentType,
          scheduled_date: scheduledDate,
          scheduled_slot: scheduledSlot,
          promo_code: state.appliedPromo?.code || '',
          status: 'new_order',
          notes: notes.slice(0, 500),
        },
      });
      await sbFetch('/rest/v1/public_order_status', {
        method: 'POST',
        prefer: 'return=minimal',
        body: {
          tracking_code: trackingCode,
          order_number: orderNumber,
          status: 'new_order',
          item_count: state.cart.reduce((s, i) => s + i.quantity, 0),
          grand_total: totals.total,
        },
      });

      state.confirmedOrder = {
        orderNumber,
        trackingCode,
        customerName,
        fulfillmentType: state.fulfillmentType,
        scheduledDate,
        scheduledSlot,
        paymentMethod: state.paymentMethod,
        paymentReference,
        grandTotal: totals.total,
        items: lineItems,
        summaryItems,
        createdAt: new Date().toISOString(),
      };
      state.cart = [];
      persistCart();
      state.cartStep = 'confirmed';
      toast(`Order ${orderNumber} placed successfully.`);
      renderModal();
    } catch (err) {
      toast(err.message || 'Unable to place order right now.', 'error');
      if (btn) { btn.disabled = false; btn.textContent = 'Confirm Order'; }
    }
  }

  // -------------------- ORDER TRACKING MODAL --------------------
  function renderTrackModal(root) {
    root.innerHTML = `
      <div class="overlay">
        <div class="backdrop" data-close-modal></div>
        <div class="modal">
          <div class="modal-header">
            <div class="modal-header__left">
              <img class="brand-logo brand-logo--sm" src="${esc(state.business.logoUrl)}" alt="${esc(state.business.businessName)}" />
              <div>
                <h2>Track Your Order</h2>
                <p>Live order &amp; delivery updates</p>
              </div>
            </div>
            <button class="modal-close" type="button" data-close-modal aria-label="Close">${ICONS.x}</button>
          </div>
          <div class="modal-body form-stack">
            <form id="track-form">
              <label class="form-label">Enter Tracking Code</label>
              <div style="display:flex;gap:8px;">
                <input id="track-input" class="input input--mono" style="text-transform:uppercase;" placeholder="TRK-XXXXXXXX" />
                <button id="track-submit-btn" class="btn btn-emerald" type="submit">${ICONS.search} Track</button>
              </div>
            </form>
            <div id="track-result"></div>
          </div>
        </div>
      </div>`;

    root.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
    document.getElementById('track-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const raw = (document.getElementById('track-input')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
      const resultEl = document.getElementById('track-result');
      if (!raw || !resultEl) return;
      resultEl.innerHTML = '<p style="font-size:13px;color:var(--muted);">Checking status…</p>';
      try {
        const rows = await sbFetch(`/rest/v1/public_order_status?select=*&tracking_code=eq.${encodeURIComponent(raw)}&limit=1`);
        const data = Array.isArray(rows) ? rows[0] : null;
        if (!data) {
          resultEl.innerHTML = '<p class="alert-box alert-box--warn">No order found matching that tracking code. Please double-check your receipt.</p>';
          return;
        }
        resultEl.innerHTML = `
          <div class="receipt-box">
            <div class="row-between">
              <div><p style="font-size:11px;color:var(--muted-light);">Order Number</p><strong class="font-mono" style="color:var(--emerald);">${esc(data.order_number)}</strong></div>
              <div style="text-align:right;"><p style="font-size:11px;color:var(--muted-light);">Current Status</p><strong style="color:var(--orange);">${esc(ORDER_STATUS_LABELS[data.status] || data.status)}</strong></div>
            </div>
            <div class="form-grid-2" style="padding-top:10px;border-top:1px solid rgba(34,34,34,0.1);">
              <div><p style="font-size:11px;color:var(--muted-light);">Items</p><span class="font-mono">${esc(data.item_count)}</span></div>
              <div><p style="font-size:11px;color:var(--muted-light);">Order Total</p><strong class="font-mono">${esc(formatMoney(data.grand_total))}</strong></div>
              ${data.courier_name ? `<div><p style="font-size:11px;color:var(--muted-light);">Courier</p><span>${esc(data.courier_name)}</span></div>` : ''}
              ${data.tracking_number ? `<div><p style="font-size:11px;color:var(--muted-light);">Waybill</p><span class="font-mono">${esc(data.tracking_number)}</span></div>` : ''}
            </div>
            <p style="font-size:12px;color:var(--muted-light);padding-top:8px;border-top:1px solid rgba(34,34,34,0.1);">Last updated: ${esc(formatDateTime(data.updated_at))}</p>
          </div>`;
      } catch {
        resultEl.innerHTML = '<p class="alert-box alert-box--error">Unable to reach tracking service right now. Please try again.</p>';
      }
    });
  }

  // -------------------- 80MM THERMAL PRINT --------------------
  function print80mmReceipt(doc) {
    const area = document.getElementById('thermal-print-area');
    if (!area) return;
    const b = state.business;
    const rows = (doc.items || []).map((i) => `
      <div class="thermal-row"><span>${esc(i.name)} × ${i.quantity}</span><span>${esc(formatMoney(i.lineTotal ?? i.unitPrice * i.quantity))}</span></div>
    `).join('');
    area.innerHTML = `
      <div class="thermal-center">
        <strong style="font-size:14px;">${esc(b.businessName)}</strong><br/>
        <span>Bakers · Sweets · Cafe</span><br/>
        <span>${esc(b.phone)}</span>
      </div>
      <div class="thermal-divider"></div>
      <div>Invoice / Order: <strong>${esc(doc.invoiceNumber || doc.orderNumber)}</strong></div>
      ${doc.trackingCode ? `<div>Tracking: <strong>${esc(doc.trackingCode)}</strong></div>` : ''}
      <div>Customer: ${esc(doc.customerName || 'Walk-in Customer')}</div>
      <div>Date: ${esc(formatDateTime(doc.createdAt || new Date()))}</div>
      <div class="thermal-divider"></div>
      ${rows}
      <div class="thermal-divider"></div>
      <div class="thermal-row" style="font-size:13px;"><strong>TOTAL</strong><strong>${esc(formatMoney(doc.grandTotal))}</strong></div>
      <div>Payment: ${esc(String(doc.paymentMethod || 'CASH').toUpperCase())}</div>
      <div class="thermal-divider"></div>
      <div class="thermal-center">${esc(b.invoiceFooter)}</div>`;
    document.body.classList.add('printing-receipt');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-receipt'), 500);
  }

  // -------------------- ADMIN & POS MODAL --------------------
  async function loadAdminData() {
    if (!state.auth?.access_token) return;
    try {
      const [prods, orders, sales] = await Promise.all([
        sbFetch('/rest/v1/products?select=*&order=created_at.desc', { useAuth: true }),
        sbFetch('/rest/v1/orders?select=*&order=created_at.desc&limit=50', { useAuth: true }).catch(() => []),
        sbFetch('/rest/v1/sales?select=*&order=created_at.desc&limit=50', { useAuth: true }).catch(() => []),
      ]);
      state.adminProducts = Array.isArray(prods) ? prods.map(mapProduct) : [];
      state.products = state.adminProducts.filter((p) => p.status === 'active');
      state.adminOrders = Array.isArray(orders) ? orders.map(mapOrder) : [];
      state.adminSales = Array.isArray(sales) ? sales.map(mapSale) : [];
      renderProducts();
      renderCategories();
      if (state.modal === 'admin') renderAdminModal(document.getElementById('modal-root'));
    } catch (err) {
      if (String(err.message).includes('401') || String(err.message).toLowerCase().includes('jwt')) {
        state.auth = null;
        saveJson('earles_static_auth', null);
        toast('Session expired. Please sign in again.', 'error');
        if (state.modal === 'admin') renderAdminModal(document.getElementById('modal-root'));
      }
    }
  }

  function renderAdminModal(root) {
    if (!root) return;
    if (!state.auth?.access_token) {
      const remembered = localStorage.getItem('earles_last_admin_email') || BOOTSTRAP_ADMIN_EMAIL;
      root.innerHTML = `
        <div class="overlay">
          <div class="backdrop" data-close-modal></div>
          <div class="modal" style="max-width:420px;">
            <div class="modal-header">
              <div class="modal-header__left">
                <img class="brand-logo brand-logo--sm" src="${esc(state.business.logoUrl)}" alt="Logo" />
                <div><h2>Admin &amp; POS Sign In</h2><p>Supabase Live Management</p></div>
              </div>
              <button class="modal-close" type="button" data-close-modal>${ICONS.x}</button>
            </div>
            <div class="modal-body">
              <form id="admin-login-form" class="form-stack">
                <div>
                  <label class="form-label">Admin Email</label>
                  <input id="admin-email" class="input" type="email" required value="${esc(remembered)}" />
                </div>
                <div>
                  <label class="form-label">Password</label>
                  <input id="admin-password" class="input" type="password" required placeholder="••••••••" />
                </div>
                <div id="admin-login-error"></div>
                <button id="admin-login-submit" class="btn btn-emerald w-full" style="padding:11px;" type="submit">Sign In to Admin &amp; POS</button>
              </form>
            </div>
          </div>
        </div>`;
      root.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
      document.getElementById('admin-login-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = (document.getElementById('admin-email')?.value || '').trim();
        const password = document.getElementById('admin-password')?.value || '';
        const errEl = document.getElementById('admin-login-error');
        const btn = document.getElementById('admin-login-submit');
        if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
        if (errEl) errEl.innerHTML = '';
        try {
          const data = await sbFetch('/auth/v1/token?grant_type=password', {
            method: 'POST',
            body: { email, password },
          });
          localStorage.setItem('earles_last_admin_email', email);
          state.auth = {
            access_token: data.access_token,
            email: data.user?.email || email,
            uid: data.user?.id || '',
          };
          saveJson('earles_static_auth', state.auth);
          toast('Signed in to Admin & POS.');
          await loadAdminData();
        } catch (err) {
          if (errEl) errEl.innerHTML = `<p class="alert-box alert-box--error">${esc(err.message)}</p>`;
          if (btn) { btn.disabled = false; btn.textContent = 'Sign In to Admin & POS'; }
        }
      });
      return;
    }

    const totalRev =
      state.adminSales.reduce((s, x) => s + x.grandTotal, 0) +
      state.adminOrders.filter((o) => o.status !== 'cancelled').reduce((s, x) => s + x.grandTotal, 0);
    const lowStock = state.adminProducts.filter((p) => p.stock <= p.minStockAlert).length;

    let tabHtml = '';
    if (state.adminTab === 'dashboard') {
      tabHtml = `
        <div class="kpi-grid">
          <div class="kpi-card"><p class="kpi-card__label">Combined Revenue</p><p class="kpi-card__value">${esc(formatMoney(totalRev))}</p></div>
          <div class="kpi-card"><p class="kpi-card__label">Online Orders</p><p class="kpi-card__value">${state.adminOrders.length}</p></div>
          <div class="kpi-card"><p class="kpi-card__label">POS Invoices</p><p class="kpi-card__value">${state.adminSales.length}</p></div>
          <div class="kpi-card"><p class="kpi-card__label">Products Listed</p><p class="kpi-card__value">${state.adminProducts.length}</p></div>
          <div class="kpi-card"><p class="kpi-card__label">Low Stock Alerts</p><p class="kpi-card__value" style="color:${lowStock > 0 ? 'var(--orange)' : 'var(--emerald)'};">${lowStock}</p></div>
        </div>
        <h3 class="font-display" style="font-size:18px;color:var(--emerald);margin-bottom:10px;">Recent Invoices (80mm Printable)</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Invoice</th><th>Customer</th><th>Payment</th><th class="num">Total</th><th class="num">Receipt</th></tr></thead>
            <tbody>
              ${state.adminSales.slice(0, 10).map((s) => `
                <tr>
                  <td class="font-mono">${esc(s.invoiceNumber)}</td>
                  <td>${esc(s.customerName)}</td>
                  <td><span class="badge">${esc(s.paymentMethod.toUpperCase())}</span></td>
                  <td class="num">${esc(formatMoney(s.grandTotal))}</td>
                  <td class="num"><button class="btn btn-sm btn-emerald-outline" type="button" data-print-sale="${esc(s.id)}">80mm</button></td>
                </tr>`).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted);">No POS sales yet.</td></tr>'}
            </tbody>
          </table>
        </div>`;
    } else if (state.adminTab === 'pos') {
      const pq = state.posSearch.toLowerCase();
      const posList = state.adminProducts.filter((p) => !pq || p.name.toLowerCase().includes(pq) || p.sku.toLowerCase().includes(pq));
      const posTotal = state.posCart.reduce((s, ci) => s + ci.unitPrice * ci.quantity, 0);
      tabHtml = `
        <div class="pos-grid">
          <div class="form-stack">
            <input id="pos-search" class="input input--sm" value="${esc(state.posSearch)}" placeholder="Search product name or SKU…" />
            <div class="pos-products">
              ${posList.map((p) => `
                <button class="pos-item-btn" type="button" data-pos-add="${esc(p.id)}">
                  <strong style="font-size:12px;color:var(--emerald);">${esc(p.name)}</strong>
                  <span class="font-mono" style="font-size:11px;color:var(--muted);">${esc(p.sku)} · Stock ${p.stock}</span>
                  <strong class="font-mono" style="font-size:13px;">${esc(formatMoney(effectivePrice(p.salePrice, p.discountPrice)))}</strong>
                </button>`).join('')}
            </div>
          </div>
          <div class="receipt-box">
            <strong class="font-display" style="font-size:16px;color:var(--emerald);">POS Counter Bill</strong>
            <div style="max-height:220px;overflow-y:auto;">
              ${state.posCart.map((ci, idx) => `
                <div class="row-between" style="padding:6px 0;border-bottom:1px solid rgba(34,34,34,0.08);font-size:12px;">
                  <span>${esc(ci.name)} × ${ci.quantity}</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <strong class="font-mono">${esc(formatMoney(ci.unitPrice * ci.quantity))}</strong>
                    <button type="button" data-pos-rem="${idx}" style="color:var(--danger);">${ICONS.trash}</button>
                  </div>
                </div>`).join('') || '<p style="font-size:12px;color:var(--muted);padding:16px 0;">Tap a product to add to bill.</p>'}
            </div>
            <div class="row-between summary-total"><span>Grand Total</span><span class="font-mono">${esc(formatMoney(posTotal))}</span></div>
            <select id="pos-payment" class="select select--sm">
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
            <input id="pos-customer" class="input input--sm" placeholder="Walk-in Customer" />
            <button id="pos-checkout-btn" class="btn btn-orange w-full" type="button" ${state.posCart.length === 0 ? 'disabled' : ''}>Complete Sale &amp; Print 80mm</button>
          </div>
        </div>`;
    } else if (state.adminTab === 'products') {
      const ep = state.editingProduct;
      tabHtml = `
        <div class="row-between" style="margin-bottom:14px;">
          <h3 class="font-display" style="font-size:18px;color:var(--emerald);">Products (${state.adminProducts.length})</h3>
          <button id="admin-new-prod-btn" class="btn btn-sm btn-emerald" type="button">${ICONS.plus} Add Product</button>
        </div>
        ${ep ? `
          <form id="admin-prod-form" class="receipt-box" style="margin-bottom:16px;">
            <strong style="color:var(--emerald);">${ep.id ? 'Edit Product' : 'New Product'}</strong>
            <div class="form-grid-2">
              <div><label class="form-label">Name *</label><input id="ap-name" class="input input--sm" required value="${esc(ep.name || '')}" /></div>
              <div><label class="form-label">SKU *</label><input id="ap-sku" class="input input--sm input--mono" required value="${esc(ep.sku || `EC-${Math.floor(1000 + Math.random() * 9000)}`)}" /></div>
              <div><label class="form-label">Category</label><select id="ap-cat" class="select select--sm">${DEFAULT_CATEGORIES.map((c) => `<option value="${esc(c)}" ${ep.categoryName === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
              <div><label class="form-label">Sale Price (PKR) *</label><input id="ap-price" class="input input--sm input--mono" type="number" required value="${esc(ep.salePrice ?? 0)}" /></div>
              <div><label class="form-label">Discount Price</label><input id="ap-discount" class="input input--sm input--mono" type="number" value="${esc(ep.discountPrice ?? 0)}" /></div>
              <div><label class="form-label">Stock</label><input id="ap-stock" class="input input--sm input--mono" type="number" value="${esc(ep.stock ?? 0)}" /></div>
            </div>
            <div><label class="form-label">Image URL (optional)</label><input id="ap-img" class="input input--sm input--mono" value="${esc(ep.images?.[0] || '')}" placeholder="https://..." /></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              <button id="ap-cancel-btn" class="btn btn-sm btn-ghost-outline" type="button">Cancel</button>
              <button class="btn btn-sm btn-emerald" type="submit">Save Product</button>
            </div>
          </form>` : ''}
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Product</th><th>SKU</th><th>Category</th><th class="num">Price</th><th class="num">Stock</th><th class="num">Actions</th></tr></thead>
            <tbody>
              ${state.adminProducts.map((p) => `
                <tr>
                  <td><strong>${esc(p.name)}</strong></td>
                  <td class="font-mono">${esc(p.sku)}</td>
                  <td>${esc(p.categoryName)}</td>
                  <td class="num">${esc(formatMoney(p.salePrice))}</td>
                  <td class="num">${p.stock}</td>
                  <td class="num" style="white-space:nowrap;">
                    <button class="btn btn-sm btn-emerald-outline" type="button" data-edit-prod="${esc(p.id)}">Edit</button>
                    <button class="btn btn-sm btn-ghost-outline" style="color:var(--danger);" type="button" data-del-prod="${esc(p.id)}">Delete</button>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } else if (state.adminTab === 'orders') {
      tabHtml = `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Order / Tracking</th><th>Customer</th><th>Type</th><th class="num">Total</th><th>Status</th></tr></thead>
            <tbody>
              ${state.adminOrders.map((o) => `
                <tr>
                  <td><strong class="font-mono">${esc(o.orderNumber)}</strong><div class="font-mono" style="font-size:11px;color:var(--muted);">${esc(o.trackingCode)}</div></td>
                  <td>${esc(o.customerName)}<div style="font-size:11px;color:var(--muted);">${esc(o.customerPhone)}</div></td>
                  <td><span class="badge">${esc(o.fulfillmentType)}</span></td>
                  <td class="num">${esc(formatMoney(o.grandTotal))}</td>
                  <td>
                    <select class="select select--sm" data-ord-status="${esc(o.id)}" data-ord-trk="${esc(o.trackingCode)}">
                      ${Object.entries(ORDER_STATUS_LABELS).map(([k, lbl]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}
                    </select>
                  </td>
                </tr>`).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted);">No online orders yet.</td></tr>'}
            </tbody>
          </table>
        </div>`;
    }

    root.innerHTML = `
      <div class="overlay">
        <div class="backdrop" data-close-modal></div>
        <div class="modal modal--xl">
          <div class="modal-header">
            <div class="modal-header__left">
              <img class="brand-logo brand-logo--sm" src="${esc(state.business.logoUrl)}" alt="Logo" />
              <div><h2>Admin &amp; POS</h2><p>${esc(state.auth.email)}</p></div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <button id="admin-logout-btn" class="btn btn-sm btn-gold-outline" type="button">Sign Out</button>
              <button class="modal-close" type="button" data-close-modal>${ICONS.x}</button>
            </div>
          </div>
          <div class="admin-tabs">
            ${['dashboard', 'pos', 'products', 'orders'].map((t) => `
              <button class="tab-btn ${state.adminTab === t ? 'is-active' : ''}" type="button" data-atab="${t}">${t === 'pos' ? 'POS Billing' : t[0].toUpperCase() + t.slice(1)}</button>
            `).join('')}
          </div>
          <div class="modal-body">${tabHtml}</div>
        </div>
      </div>`;

    root.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
    root.querySelectorAll('[data-atab]').forEach((el) => el.addEventListener('click', () => {
      state.adminTab = el.getAttribute('data-atab');
      renderAdminModal(root);
    }));
    document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
      state.auth = null;
      saveJson('earles_static_auth', null);
      toast('Signed out.');
      renderAdminModal(root);
    });
    root.querySelectorAll('[data-print-sale]').forEach((el) => el.addEventListener('click', () => {
      const s = state.adminSales.find((x) => x.id === el.getAttribute('data-print-sale'));
      if (s) print80mmReceipt(s);
    }));
    document.getElementById('pos-search')?.addEventListener('input', (e) => {
      state.posSearch = e.target.value;
      renderAdminModal(root);
      document.getElementById('pos-search')?.focus();
    });
    root.querySelectorAll('[data-pos-add]').forEach((el) => el.addEventListener('click', () => {
      const p = state.adminProducts.find((x) => x.id === el.getAttribute('data-pos-add'));
      if (!p) return;
      const ex = state.posCart.find((c) => c.productId === p.id);
      const price = effectivePrice(p.salePrice, p.discountPrice);
      if (ex) ex.quantity += 1;
      else state.posCart.push({ productId: p.id, name: p.name, sku: p.sku, unitPrice: price, quantity: 1, lineTotal: price });
      renderAdminModal(root);
    }));
    root.querySelectorAll('[data-pos-rem]').forEach((el) => el.addEventListener('click', () => {
      state.posCart.splice(Number(el.getAttribute('data-pos-rem')), 1);
      renderAdminModal(root);
    }));
    document.getElementById('pos-checkout-btn')?.addEventListener('click', async () => {
      if (state.posCart.length === 0) return;
      const total = state.posCart.reduce((s, ci) => s + ci.unitPrice * ci.quantity, 0);
      const paymentMethod = document.getElementById('pos-payment')?.value || 'cash';
      const customerName = (document.getElementById('pos-customer')?.value || '').trim() || 'Walk-in Customer';
      const inv = generateCode('INV');
      const items = state.posCart.map((c) => ({ ...c, lineTotal: c.unitPrice * c.quantity }));
      try {
        await sbFetch('/rest/v1/sales', {
          method: 'POST',
          useAuth: true,
          prefer: 'return=minimal',
          body: {
            id: safeId('sale'),
            invoice_number: inv,
            items,
            subtotal: total,
            item_discount_total: 0,
            bill_discount: 0,
            tax_rate: 0,
            tax_amount: 0,
            grand_total: total,
            total_cost: 0,
            gross_profit: total,
            payment_method: paymentMethod,
            amount_received: total,
            change_amount: 0,
            status: 'completed',
            customer_id: '',
            customer_name: customerName,
            cashier_id: state.auth.uid || '',
            cashier_name: state.auth.email,
            notes: '',
            order_type: 'takeaway',
          },
        });
        toast(`POS Invoice ${inv} saved!`);
        print80mmReceipt({ invoiceNumber: inv, items, grandTotal: total, paymentMethod, customerName, createdAt: new Date().toISOString() });
        state.posCart = [];
        await loadAdminData();
      } catch (err) {
        toast(err.message || 'POS checkout failed.', 'error');
      }
    });

    // Products CRUD
    document.getElementById('admin-new-prod-btn')?.addEventListener('click', () => {
      state.editingProduct = { id: '', name: '', sku: `EC-${Math.floor(1000 + Math.random() * 9000)}`, categoryName: DEFAULT_CATEGORIES[0], salePrice: 0, discountPrice: 0, stock: 10, images: [] };
      renderAdminModal(root);
    });
    document.getElementById('ap-cancel-btn')?.addEventListener('click', () => {
      state.editingProduct = null;
      renderAdminModal(root);
    });
    root.querySelectorAll('[data-edit-prod]').forEach((el) => el.addEventListener('click', () => {
      state.editingProduct = state.adminProducts.find((x) => x.id === el.getAttribute('data-edit-prod')) || null;
      renderAdminModal(root);
    }));
    root.querySelectorAll('[data-del-prod]').forEach((el) => el.addEventListener('click', async () => {
      const id = el.getAttribute('data-del-prod');
      if (!confirm('Delete this product?')) return;
      try {
        await sbFetch(`/rest/v1/products?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', useAuth: true });
        toast('Product deleted.');
        await loadAdminData();
      } catch (err) {
        toast(err.message, 'error');
      }
    }));
    document.getElementById('admin-prod-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = state.editingProduct?.id || safeId('prod');
      const imgUrl = (document.getElementById('ap-img')?.value || '').trim();
      const payload = {
        id,
        name: (document.getElementById('ap-name')?.value || '').trim(),
        sku: (document.getElementById('ap-sku')?.value || '').trim().toUpperCase(),
        category_name: document.getElementById('ap-cat')?.value || 'Bakery Items',
        sale_price: Number(document.getElementById('ap-price')?.value) || 0,
        discount_price: Number(document.getElementById('ap-discount')?.value) || 0,
        stock: Number(document.getElementById('ap-stock')?.value) || 0,
        images: imgUrl ? [imgUrl] : (state.editingProduct?.images || []),
        status: 'active',
        updated_at: new Date().toISOString(),
      };
      try {
        await sbFetch('/rest/v1/products', {
          method: 'POST',
          useAuth: true,
          prefer: 'resolution=merge-duplicates,return=minimal',
          body: payload,
        });
        toast(state.editingProduct?.id ? 'Product updated.' : 'Product added.');
        state.editingProduct = null;
        await loadAdminData();
      } catch (err) {
        toast(err.message, 'error');
      }
    });

    // Orders status change
    root.querySelectorAll('[data-ord-status]').forEach((el) => el.addEventListener('change', async () => {
      const id = el.getAttribute('data-ord-status');
      const trk = el.getAttribute('data-ord-trk');
      const status = el.value;
      const now = new Date().toISOString();
      try {
        await sbFetch(`/rest/v1/orders?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', useAuth: true, body: { status, updated_at: now } });
        if (trk) {
          await sbFetch(`/rest/v1/public_order_status?tracking_code=eq.${encodeURIComponent(trk)}`, { method: 'PATCH', useAuth: true, body: { status, updated_at: now } }).catch(() => {});
        }
        toast(`Order updated to ${ORDER_STATUS_LABELS[status] || status}.`);
      } catch (err) {
        toast(err.message, 'error');
      }
    }));
  }

  // ==================== BOOTSTRAP EVENT LISTENERS ====================
  function bindStaticEvents() {
    document.getElementById('open-cart-btn')?.addEventListener('click', openCartDrawer);
    document.getElementById('hero-track-btn')?.addEventListener('click', openTrackModal);
    document.getElementById('footer-track-btn')?.addEventListener('click', openTrackModal);
    document.getElementById('footer-admin-btn')?.addEventListener('click', openAdminModal);

    // Mobile drawer
    const toggle = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const icoOpen = document.getElementById('icon-menu-open');
    const icoClose = document.getElementById('icon-menu-close');
    const setDrawer = (open) => {
      drawer?.classList.toggle('hidden', !open);
      icoOpen?.classList.toggle('hidden', open);
      icoClose?.classList.toggle('hidden', !open);
      toggle?.setAttribute('aria-expanded', String(open));
    };
    toggle?.addEventListener('click', () => setDrawer(drawer?.classList.contains('hidden')));
    document.querySelectorAll('[data-close-mobile]').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
    document.getElementById('mobile-track-btn')?.addEventListener('click', () => {
      setDrawer(false);
      openTrackModal();
    });

    // Search & Filters
    document.getElementById('search-input')?.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderProducts();
    });
    document.querySelectorAll('#collection-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeCollection = btn.getAttribute('data-collection') || 'all';
        updateCollectionTabButtons();
        renderProducts();
      });
    });
    document.getElementById('clear-category-btn')?.addEventListener('click', () => {
      state.activeCategory = 'all';
      renderCategories();
      renderProducts();
    });

    // Escape closes active modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.modal) closeModal();
    });
  }

  // ==================== INIT ====================
  document.addEventListener('DOMContentLoaded', () => {
    bindStaticEvents();
    applySettingsToDOM();
    renderCategories();
    updateCartBadge();
    loadPublicData();
  });
})();
