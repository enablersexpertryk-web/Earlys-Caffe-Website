import React, { useState } from 'react';
import { X, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatMoney, effectivePrice } from '../utils/format';
import { SafeImage } from './SafeImage';

interface Props {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<Props> = ({ product, onClose }) => {
  const { business, addToCart } = useStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const sym = business.currencySymbol || 'Rs.';
  const unitPrice = effectivePrice(product.salePrice, product.discountPrice);
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.salePrice;
  const images = product.images?.length ? product.images : [''];
  const inStock = product.stock > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#00291E]/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl bg-[#FFFDF7] border border-[#D4AF37]/50 rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col md:flex-row">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/90 text-[#222222] hover:bg-white border border-[#D4AF37]/40"
          aria-label="Close product details"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="md:w-1/2 bg-white border-b md:border-b-0 md:border-r border-[#D4AF37]/25 p-5 flex flex-col gap-3">
          <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#FFFDF7] border border-[#222222]/10">
            <SafeImage src={images[selectedImage]} alt={product.name} categoryName={product.categoryName} sku={product.sku} fallbackLabel={product.name} />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-16 h-16 rounded-md overflow-hidden border shrink-0 ${
                    selectedImage === i ? 'border-[#003B2B] ring-1 ring-[#D4AF37]' : 'border-[#222222]/15'
                  }`}
                >
                  <SafeImage src={img} alt={`${product.name} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:w-1/2 p-6 overflow-y-auto flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#003B2B]/80">
              {product.categoryName || 'Menu'} {product.brand ? `· ${product.brand}` : ''} · {product.sku}
            </p>
            <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B] leading-snug">
              {product.name}
            </h2>
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#222222]">
                {formatMoney(unitPrice, sym)}
              </span>
              {hasDiscount && (
                <span className="font-mono text-sm line-through text-[#888888] tabular-nums">
                  {formatMoney(product.salePrice, sym)}
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-[#555555]">
              {inStock ? `Available (${product.stock} in stock)` : 'Currently out of stock'}
              {product.weight ? ` · ${product.weight}` : ''}
            </p>
            {product.description && (
              <p className="text-sm text-[#444444] leading-relaxed pt-2 border-t border-[#222222]/10">
                {product.description}
              </p>
            )}

            {product.variants?.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-medium text-[#444444]">Select Option</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => {
                    const label = `${v.label}: ${v.value}`;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedVariant(label)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          selectedVariant === label
                            ? 'bg-[#003B2B] text-[#FFFDF7] border-[#003B2B]'
                            : 'bg-white text-[#222222] border-[#D4AF37]/50 hover:border-[#003B2B]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#222222]/10">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#D4AF37]/60 rounded-lg bg-white">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-2.5 text-[#003B2B] hover:bg-[#003B2B]/5"
                  aria-label="Decrease"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-mono tabular-nums">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(Math.max(1, product.stock), qty + 1))}
                  className="p-2.5 text-[#003B2B] hover:bg-[#003B2B]/5"
                  aria-label="Increase"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                disabled={!inStock}
                onClick={() => {
                  addToCart(product, qty, selectedVariant || undefined);
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E] disabled:opacity-50 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {inStock ? 'Add to Bag' : 'Out of Stock'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
