import React, { useEffect, useMemo, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { Printer, X, Search } from 'lucide-react';
import { Product } from '../types';
import { formatMoney, effectivePrice } from '../utils/format';

interface BarcodeLabelModalProps {
  open: boolean;
  products: Product[];
  currencySymbol: string;
  businessName: string;
  onClose: () => void;
}

const BarcodeSvg: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!ref.current || !value) return;
    try {
      JsBarcode(ref.current, value, {
        format: 'CODE128',
        width: 1.5,
        height: 36,
        displayValue: true,
        fontSize: 10,
        margin: 2,
      });
    } catch {
      // ignore invalid barcode characters
    }
  }, [value]);
  return <svg ref={ref} className="w-full max-h-[54px]" />;
};

export const BarcodeLabelModal: React.FC<BarcodeLabelModalProps> = ({
  open,
  products,
  currencySymbol,
  businessName,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products.slice(0, 60);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode || '').toLowerCase().includes(q)
    );
  }, [products, search]);

  const labels = useMemo(() => {
    const out: { key: string; product: Product }[] = [];
    Object.entries(qtyMap).forEach(([pid, count]) => {
      const prod = products.find((p) => p.id === pid);
      if (!prod || count <= 0) return;
      for (let i = 0; i < Math.min(count, 60); i++) {
        out.push({ key: `${pid}-${i}`, product: prod });
      }
    });
    return out;
  }, [qtyMap, products]);

  if (!open) return null;

  const setCount = (id: string, val: number) => {
    setQtyMap((prev) => ({ ...prev, [id]: Math.max(0, Math.min(60, Math.floor(val) || 0)) }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#00291E]/60 no-print" onClick={onClose} />
      <div className="relative z-10 w-full max-w-5xl bg-[#FFFDF7] border border-[#D4AF37] rounded-xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#003B2B] text-[#FFFDF7] no-print">
          <div>
            <h3 className="font-serif-display text-lg font-semibold">Printable Barcode Sticker Sheet</h3>
            <p className="text-[11px] text-[#D4AF37]">Select label quantities for bakery packs & boxes, then click Print Sheet.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={labels.length === 0}
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#003B2B] rounded-lg hover:bg-[#e1c055] disabled:opacity-50"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Sheet ({labels.length})
            </button>
            <button onClick={onClose} className="p-1 text-[#FFFDF7]/80 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Selector Panel */}
          <div className="lg:col-span-5 border-r border-[#D4AF37]/30 p-4 space-y-3 no-print">
            <div className="relative">
              <Search className="w-4 h-4 text-[#003B2B]/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, SKU, barcode…"
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#222222]/20 rounded-lg"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const next: Record<string, number> = {};
                  filtered.slice(0, 12).forEach((p) => { next[p.id] = 2; });
                  setQtyMap(next);
                }}
                className="text-[11px] font-medium text-[#003B2B] hover:underline"
              >
                Quick fill 2 each (first 12)
              </button>
              <button
                type="button"
                onClick={() => setQtyMap({})}
                className="text-[11px] font-medium text-[#E85B16] hover:underline ml-auto"
              >
                Clear all
              </button>
            </div>
            <div className="space-y-1.5 max-h-[55vh] overflow-y-auto pr-1">
              {filtered.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2 bg-white border border-[#222222]/10 rounded-lg px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#222222] truncate">{p.name}</p>
                    <p className="text-[10px] font-mono text-[#666666]">
                      {p.barcode || p.sku} · {formatMoney(effectivePrice(p.salePrice, p.discountPrice), currencySymbol)}
                    </p>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={qtyMap[p.id] || ''}
                    placeholder="0"
                    onChange={(e) => setCount(p.id, Number(e.target.value))}
                    className="w-16 px-2 py-1 text-xs font-mono text-right border border-[#D4AF37]/60 rounded"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Printable Grid Preview */}
          <div className="lg:col-span-7 p-5 bg-white">
            {labels.length === 0 ? (
              <div className="h-full min-h-[260px] flex items-center justify-center text-sm text-[#666666] text-center">
                Enter label quantities on the left to preview printable Code 128 barcode stickers.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 print:grid-cols-3 print:gap-2">
                {labels.map(({ key, product }) => {
                  const code = product.barcode || product.sku;
                  const price = effectivePrice(product.salePrice, product.discountPrice);
                  return (
                    <div
                      key={key}
                      className="border border-dashed border-[#003B2B]/50 rounded-md p-2.5 text-center bg-white break-inside-avoid"
                    >
                      <p className="text-[9px] font-bold tracking-wider uppercase text-[#003B2B] truncate">
                        {businessName || "Earle's Cafe"}
                      </p>
                      <p className="text-[10px] font-semibold text-[#222222] line-clamp-1 mt-0.5">
                        {product.name}
                      </p>
                      <div className="my-1 flex justify-center">
                        <BarcodeSvg value={code} />
                      </div>
                      <p className="text-[11px] font-mono font-bold text-[#003B2B]">
                        {formatMoney(price, currencySymbol)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
