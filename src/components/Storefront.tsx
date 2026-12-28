import React, { useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ExternalLink,
  Menu,
  X,
  ArrowRight,
  Package,
  Instagram,
  Facebook,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  EARLES_DEFAULT_CATEGORIES,
  DEFAULT_GOOGLE_MAPS_URL,
  DEFAULT_GOOGLE_MAPS_EMBED_URL,
  Product,
} from '../types';
import { formatMoney, effectivePrice, isSafeHttpUrl } from '../utils/format';
import { EarlesLogo } from './EarlesLogo';
import { SafeImage } from './SafeImage';
import { CartDrawer } from './CartDrawer';
import { OrderTrackingModal } from './OrderTrackingModal';
import { ProductDetailModal } from './ProductDetailModal';

interface StorefrontProps {
  onOpenAdmin: () => void;
}

export const Storefront: React.FC<StorefrontProps> = ({ onOpenAdmin }) => {
  const {
    business,
    website,
    categories,
    products,
    catalogLoading,
    cartCount,
    setCartOpen,
    addToCart,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeCollection, setActiveCollection] = useState<'all' | 'featured' | 'new' | 'best' | 'offers'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const sym = business.currencySymbol || 'Rs.';
  const storeName = business.businessName || "Earle's Cafe";
  const mapsUrl = isSafeHttpUrl(business.googleMapsUrl)
    ? business.googleMapsUrl
    : DEFAULT_GOOGLE_MAPS_URL;
  const embedSrc = isSafeHttpUrl(business.googleMapsEmbedUrl)
    ? business.googleMapsEmbedUrl
    : DEFAULT_GOOGLE_MAPS_EMBED_URL;
  const whatsappClean = (business.whatsapp || '').replace(/[^\d]/g, '');

  const visibleCategories = useMemo(() => {
    if (categories.length > 0) return categories.map((c) => c.name);
    return EARLES_DEFAULT_CATEGORIES;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (activeCategory !== 'all' && p.categoryName !== activeCategory) return false;
      if (activeCollection === 'featured' && !p.featured) return false;
      if (activeCollection === 'new' && !p.isNewArrival) return false;
      if (activeCollection === 'best' && !p.isBestSeller) return false;
      if (activeCollection === 'offers' && !(p.discountPrice > 0 && p.discountPrice < p.salePrice)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.categoryName || '').toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, activeCategory, activeCollection, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF7] text-[#222222]">
      {/* Slim optional promo banner configured in Website Management */}
      {website.promoBanner && (
        <div className="bg-[#E85B16] text-white text-xs font-medium text-center py-2 px-4 tracking-wide">
          {website.promoBanner}
        </div>
      )}

      {/* Top Bar Contract: 3 clean single-row zones */}
      <header className="sticky top-0 z-40 bg-[#003B2B] text-[#FFFDF7] border-b border-[#D4AF37]/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand lockup (single-line) */}
          <a href="#top" className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <EarlesLogo src={business.logoUrl} size={38} />
            <span className="font-serif-display text-xl font-semibold tracking-tight text-[#FFFDF7]">
              {storeName}
            </span>
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#FFFDF7]/90">
            <a href="#menu" className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0">
              Menu
            </a>
            <a href="#categories" className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0">
              Categories
            </a>
            <a href="#about" className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0">
              About
            </a>
            <a href="#contact" className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0">
              Contact
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#003B2B] rounded-lg hover:bg-[#e1c055] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Cart ({cartCount})
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-[#FFFDF7] hover:text-[#D4AF37]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-[#00291E] border-t border-[#D4AF37]/30 px-5 py-4 space-y-2 text-sm">
            {[
              { label: 'Menu', href: '#menu' },
              { label: 'Categories', href: '#categories' },
              { label: 'About', href: '#about' },
              { label: 'Contact', href: '#contact' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-[#FFFDF7]/90 hover:text-[#D4AF37]"
              >
                {item.label}
              </a>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setTrackingOpen(true);
              }}
              className="block w-full text-left py-2 text-[#FFFDF7]/90 hover:text-[#D4AF37]"
            >
              Track Order
            </button>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="bg-[#003B2B] text-[#FFFDF7] border-b-2 border-[#D4AF37]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6 animate-rise">
            <div className="flex items-center gap-4">
              <EarlesLogo src={business.logoUrl} size={64} className="shadow-lg" />
              <div>
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D4AF37]">
                  Bakers · Sweets · Cafe
                </p>
                <p className="text-sm text-[#FFFDF7]/75 mt-0.5">
                  {business.tagline || 'The Taste You Desire'}
                </p>
              </div>
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#FFFDF7] [text-wrap:balance]">
              {website.heroTitle || 'The Taste You Desire.'}
            </h1>

            <div className="w-20 h-[2px] bg-[#D4AF37]" />

            <p className="text-base sm:text-lg text-[#FFFDF7]/85 leading-relaxed max-w-xl">
              {website.heroSubtitle ||
                "Handcrafted cakes, fine bakery items, traditional sweets, and freshly brewed cafe favorites at Earle's Cafe."}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#menu"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#E85B16] text-white text-sm font-semibold rounded-lg hover:bg-[#d15012] transition-colors whitespace-nowrap"
              >
                Explore Menu
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                onClick={() => setTrackingOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#D4AF37] border border-[#D4AF37]/60 rounded-lg hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap"
              >
                Track Order
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-[#D4AF37]/70 shadow-2xl bg-[#00291E]">
              <SafeImage
                src={website.heroImageUrl}
                alt={`${storeName} storefront`}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Menu & Live Catalog Section */}
      <section id="menu" className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D4AF37]/35 pb-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E85B16]">
              Live Storefront Catalog
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#003B2B]">
              Menu &amp; Bakery Selections
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#003B2B]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cakes, sweets, coffee…"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D4AF37]/50 rounded-lg focus:outline-none focus:border-[#003B2B]"
              />
            </div>
          </div>
        </div>

        {/* Interactive Collection Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#003B2B]/5 border border-[#D4AF37]/30 rounded-lg">
            {[
              { id: 'all', label: 'All Items' },
              { id: 'featured', label: 'Featured' },
              { id: 'new', label: 'New Arrivals' },
              { id: 'best', label: 'Best Sellers' },
              { id: 'offers', label: 'Special Offers' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCollection(tab.id as typeof activeCollection)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeCollection === tab.id
                    ? 'bg-[#003B2B] text-[#FFFDF7]'
                    : 'text-[#222222] hover:bg-[#003B2B]/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeCategory !== 'all' && (
            <button
              onClick={() => setActiveCategory('all')}
              className="text-xs font-medium text-[#E85B16] hover:underline"
            >
              Clear category filter ({activeCategory})
            </button>
          )}
        </div>

        {/* Products Grid or Clean Live Empty State */}
        {catalogLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-[#D4AF37]/25 rounded-xl overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-[#003B2B]/5" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-[#003B2B]/10 rounded" />
                  <div className="h-5 w-48 bg-[#003B2B]/10 rounded" />
                  <div className="h-4 w-20 bg-[#003B2B]/10 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const price = effectivePrice(product.salePrice, product.discountPrice);
              const hasOffer = product.discountPrice > 0 && product.discountPrice < product.salePrice;
              const inStock = product.stock > 0;
              return (
                <article
                  key={product.id}
                  className="group bg-white border border-[#D4AF37]/35 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="aspect-[4/3] w-full overflow-hidden bg-[#FFFDF7] border-b border-[#D4AF37]/20 block text-left"
                  >
                    <SafeImage
                      src={product.images?.[0]}
                      alt={product.name}
                      categoryName={product.categoryName}
                      sku={product.sku}
                      fallbackLabel={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-medium tracking-wide uppercase text-[#003B2B]/70">
                        {product.categoryName || 'Menu'}
                        {hasOffer ? ' · Special Offer' : !inStock ? ' · Out of Stock' : ''}
                      </p>
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="text-left block w-full"
                      >
                        <h3 className="font-serif-display text-lg font-semibold text-[#222222] group-hover:text-[#003B2B] leading-snug">
                          {product.name}
                        </h3>
                      </button>
                      {product.description && (
                        <p className="text-xs text-[#666666] line-clamp-2">{product.description}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#222222]/8 gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-base font-semibold tabular-nums text-[#003B2B]">
                          {formatMoney(price, sym)}
                        </span>
                        {hasOffer && (
                          <span className="font-mono text-xs line-through text-[#888888] tabular-nums">
                            {formatMoney(product.salePrice, sym)}
                          </span>
                        )}
                      </div>
                      <button
                        disabled={!inStock}
                        onClick={() => addToCart(product, 1)}
                        className="px-3.5 py-2 text-xs font-semibold bg-[#003B2B] text-[#FFFDF7] rounded-lg hover:bg-[#00291E] disabled:opacity-45 transition-colors whitespace-nowrap"
                      >
                        {inStock ? 'Add to Bag' : 'Sold Out'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white border border-[#D4AF37]/40 rounded-xl p-10 text-center space-y-3">
            <Package className="w-10 h-10 mx-auto text-[#003B2B]/35 stroke-[1.5]" />
            <div className="space-y-1">
              <h3 className="font-serif-display text-2xl font-semibold text-[#003B2B]">
                Menu Updating Soon
              </h3>
              <p className="text-sm text-[#555555] max-w-lg mx-auto leading-relaxed">
                No products are published yet. Add your menu items from Admin → Products to display them here.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#D4AF37]/40 rounded-xl p-10 text-center space-y-4">
            <Package className="w-10 h-10 mx-auto text-[#003B2B]/35 stroke-[1.5]" />
            <div className="space-y-1">
              <h3 className="font-serif-display text-2xl font-semibold text-[#003B2B]">
                No Matching Items Found
              </h3>
              <p className="text-sm text-[#555555] max-w-lg mx-auto leading-relaxed">
                Try clearing your search term or switching to another menu category.
              </p>
            </div>
            <div className="flex justify-center gap-3 pt-1">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                  setActiveCollection('all');
                }}
                className="px-5 py-2.5 text-sm font-medium border border-[#003B2B] text-[#003B2B] rounded-lg hover:bg-[#003B2B]/5"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Categories Directory Section (19 Earle's Cafe categories) */}
      <section id="categories" className="bg-[#003B2B]/[0.03] border-y border-[#D4AF37]/30 py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E85B16]">
                Browse By Category
              </p>
              <h2 className="font-serif-display text-3xl font-semibold text-[#003B2B]">
                Bakers, Sweets &amp; Cafe Departments
              </h2>
            </div>
            <p className="text-sm text-[#555555] max-w-md">
              All departments are configurable from Admin → Categories. Select any category to filter the menu above.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {visibleCategories.map((catName) => {
              const count = products.filter((p) => p.categoryName === catName).length;
              const isSelected = activeCategory === catName;
              return (
                <button
                  key={catName}
                  onClick={() => {
                    setActiveCategory(isSelected ? 'all' : catName);
                    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`text-left px-4 py-3.5 rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-[#003B2B] text-[#FFFDF7] border-[#003B2B]'
                      : 'bg-white text-[#222222] border-[#D4AF37]/40 hover:border-[#003B2B]'
                  }`}
                >
                  <p className="text-sm font-medium leading-snug">{catName}</p>
                  <p className={`text-xs mt-1 font-mono tabular-nums ${isSelected ? 'text-[#D4AF37]' : 'text-[#666666]'}`}>
                    {count} {count === 1 ? 'item' : 'items'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* About / Craftsmanship Section */}
      <section id="about" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="aspect-[4/3] sm:aspect-auto sm:h-full rounded-xl overflow-hidden border border-[#D4AF37]/45">
              <SafeImage
                src={website.aboutImageUrl}
                alt={`${storeName} patisserie studio`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] sm:aspect-auto sm:h-full rounded-xl overflow-hidden border border-[#D4AF37]/45">
              <SafeImage
                src={website.collectionBannerUrl}
                alt={`${storeName} sweets and confections`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <div className="flex items-center gap-3">
              <EarlesLogo src={business.logoUrl} size={42} />
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E85B16]">
                Our Story
              </p>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#003B2B] leading-tight">
              {website.aboutTitle || 'Bakers · Sweets · Cafe'}
            </h2>
            <div className="w-16 h-[2px] bg-[#D4AF37]" />
            <p className="text-base text-[#444444] leading-relaxed">
              {website.aboutText}
            </p>
            <div className="pt-2 flex flex-wrap gap-6 text-sm text-[#003B2B] font-medium">
              <span>Freshly Baked Daily</span>
              <span aria-hidden="true" className="text-[#D4AF37]">·</span>
              <span>Traditional &amp; Fine Sweets</span>
              <span aria-hidden="true" className="text-[#D4AF37]">·</span>
              <span>Specialty Cafe Bar</span>
            </div>
          </div>
        </div>

        {/* Testimonials (only rendered when configured by admin) */}
        {website.testimonials?.length > 0 && (
          <div className="pt-10 border-t border-[#D4AF37]/30 grid grid-cols-1 md:grid-cols-3 gap-6">
            {website.testimonials.slice(0, 3).map((t, idx) => (
              <blockquote
                key={idx}
                className="bg-white border border-[#D4AF37]/35 rounded-xl p-6 space-y-3"
              >
                <p className="text-sm text-[#333333] leading-relaxed">“{t.quote}”</p>
                <footer className="text-xs text-[#666666]">
                  <span className="font-semibold text-[#003B2B]">{t.name}</span>
                  {t.role ? ` · ${t.role}` : ''}
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </section>

      {/* Location & Contact Section */}
      <section id="contact" className="bg-white border-t border-[#D4AF37]/40 py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E85B16]">
                Visit Us
              </p>
              <h2 className="font-serif-display text-3xl font-semibold text-[#003B2B]">
                Location &amp; Contact
              </h2>
            </div>

            <div className="space-y-4 text-sm text-[#333333]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#003B2B] mt-1 shrink-0" />
                <div className="space-y-1.5">
                  <p className="font-semibold text-[#003B2B]">Dari Sangi Branch (Main)</p>
                  <p className="text-[#555555]">
                    {business.address || 'Pull Dari Sangi, Rahim Yar Khan, Punjab, Pakistan'}
                  </p>
                  <p className="text-xs text-[#666666]">
                    Also visit: <span className="font-medium text-[#003B2B]">Main Market, Gulshan-e-Iqbal, Rahim Yar Khan</span> ·{' '}
                    <a href="tel:+923252441113" className="font-mono hover:underline">+92 325 2441113</a>
                  </p>
                </div>
              </div>
              {business.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#003B2B] mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#003B2B]">Phone &amp; WhatsApp</p>
                    <a
                      href={`tel:${business.phone.replace(/[^\d+]/g, '')}`}
                      className="font-mono text-[#555555] hover:text-[#003B2B] hover:underline"
                    >
                      {business.phone}
                    </a>
                  </div>
                </div>
              )}
              {business.email && (
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#003B2B] mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#003B2B]">Email</p>
                    <a href={`mailto:${business.email}`} className="text-[#555555] hover:text-[#003B2B] hover:underline">
                      {business.email}
                    </a>
                  </div>
                </div>
              )}
              {business.workingHours && (
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#003B2B] mt-1 shrink-0" />
                  <div className="w-full">
                    <p className="font-semibold text-[#003B2B] mb-1">Opening Hours</p>
                    {business.workingHours.includes('|') ? (
                      <ul className="space-y-1 text-xs text-[#555555] bg-[#FFFDF7] border border-[#D4AF37]/30 rounded-lg p-3">
                        {business.workingHours.split('|').map((slot, idx) => (
                          <li key={idx} className="leading-snug">{slot.trim()}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[#555555]">{business.workingHours}</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E] transition-colors"
              >
                Get Directions
                <ExternalLink className="w-4 h-4" />
              </a>
              {whatsappClean && (
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E85B16] text-white text-sm font-semibold rounded-lg hover:bg-[#cf4e11] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              )}
              {isSafeHttpUrl(website.socialInstagram) && (
                <a
                  href={website.socialInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="p-2.5 border border-[#D4AF37]/60 text-[#003B2B] rounded-lg hover:bg-[#003B2B] hover:text-[#FFFDF7] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {isSafeHttpUrl(website.socialFacebook) && (
                <a
                  href={website.socialFacebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="p-2.5 border border-[#D4AF37]/60 text-[#003B2B] rounded-lg hover:bg-[#003B2B] hover:text-[#FFFDF7] transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full min-h-[300px] rounded-xl overflow-hidden border border-[#D4AF37]/50 bg-[#003B2B]/5 flex flex-col">
              {embedSrc ? (
                <iframe
                  title={`${storeName} map location`}
                  src={embedSrc}
                  className="w-full h-full min-h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <EarlesLogo src={business.logoUrl} size={64} />
                  <div className="space-y-1">
                    <h3 className="font-serif-display text-xl font-semibold text-[#003B2B]">
                      {storeName} — Official Location Pin
                    </h3>
                    <p className="text-sm text-[#555555] max-w-md">
                      Open our verified Google Maps location directly for live directions, or paste a Google Maps embed URL inside Admin → Business Settings to render an inline map frame.
                    </p>
                  </div>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#003B2B] text-[#003B2B] text-sm font-medium rounded-lg hover:bg-[#003B2B] hover:text-[#FFFDF7] transition-colors"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#003B2B] text-[#FFFDF7] border-t-2 border-[#D4AF37] py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4 flex items-center gap-4">
            <EarlesLogo src={business.logoUrl} size={52} />
            <div>
              <p className="font-serif-display text-xl font-semibold text-[#FFFDF7]">{storeName}</p>
              <p className="text-xs text-[#D4AF37] tracking-wider uppercase">Bakers · Sweets · Cafe</p>
              <p className="text-xs text-[#FFFDF7]/70 mt-0.5">{business.tagline || 'The Taste You Desire'}</p>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm text-[#FFFDF7]/80">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">Quick Menu</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <a href="#menu" className="hover:text-[#D4AF37]">Menu</a>
              <a href="#categories" className="hover:text-[#D4AF37]">Categories</a>
              <button onClick={() => setTrackingOpen(true)} className="hover:text-[#D4AF37]">Track Order</button>
              <a href="#contact" className="hover:text-[#D4AF37]">Contact</a>
              <button onClick={onOpenAdmin} className="text-[#D4AF37] hover:underline font-medium">Admin &amp; POS</button>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm text-[#FFFDF7]/85">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">Connect With Us</p>
            <div className="space-y-2">
              {business.phone && (
                <a
                  href={`tel:${business.phone.replace(/[^\d+]/g, '')}`}
                  className="flex items-center gap-2 hover:text-[#D4AF37] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span className="font-mono text-xs">{business.phone}</span>
                </a>
              )}
              {business.email && (
                <a
                  href={`mailto:${business.email}`}
                  className="flex items-center gap-2 hover:text-[#D4AF37] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span className="text-xs">{business.email}</span>
                </a>
              )}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                {isSafeHttpUrl(website.socialFacebook) && (
                  <a
                    href={website.socialFacebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs hover:text-[#D4AF37] transition-colors"
                  >
                    <Facebook className="w-4 h-4 text-[#D4AF37]" />
                    Facebook
                  </a>
                )}
                {isSafeHttpUrl(website.socialInstagram) && (
                  <a
                    href={website.socialInstagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs hover:text-[#D4AF37] transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-[#D4AF37]" />
                    Instagram
                  </a>
                )}
                {isSafeHttpUrl(website.socialX) && (
                  <a href={website.socialX} target="_blank" rel="noopener noreferrer" className="text-xs hover:text-[#D4AF37]">
                    X
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-8 pt-6 border-t border-[#D4AF37]/25 flex flex-col sm:flex-row justify-between gap-2 text-xs text-[#FFFDF7]/60">
          <p>{website.footerNote || `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`}</p>
          <p>The Taste You Desire</p>
        </div>
      </footer>

      {whatsappClean && (
        <a
          href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent("Assalam-o-Alaikum Earle's Cafe! I would like to place an order.")}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#25D366] text-white text-xs font-semibold shadow-lg hover:bg-[#1ebe5a] transition-transform hover:scale-105"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp Order</span>
        </a>
      )}

      <CartDrawer />
      <OrderTrackingModal open={trackingOpen} onClose={() => setTrackingOpen(false)} />
      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
};
