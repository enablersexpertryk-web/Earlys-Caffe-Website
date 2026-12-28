import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  Search,
  Camera,
  Plus,
  Minus,
  Trash2,
  Printer,
  Download,
  CheckCircle2,
  Receipt,
  PauseCircle,
  PlayCircle,
  Barcode,
  UtensilsCrossed,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { Product, Customer, Sale, PaymentMethod, LineItem, POSOrderType } from '../types';
import { useStore } from '../context/StoreContext';
import { completePOSSale } from '../services/firestoreService';
import { formatMoney, effectivePrice, formatDateTime, safeId } from '../utils/format';
import { downloadSaleInvoicePDF } from '../utils/pdf';
import { EarlesLogo } from './EarlesLogo';
import { BarcodeScannerModal } from './BarcodeScannerModal';
import { BarcodeLabelModal } from './BarcodeLabelModal';
import { useToast } from './Toast';

interface POSViewProps {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  onRefresh: () => Promise<void>;
}

interface POSCartRow {
  product: Product;
  quantity: number;
  discount: number;
}

interface HeldBill {
  id: string;
  label: string;
  savedAt: string;
  orderType: POSOrderType;
  tableNumber: string;
  customerId: string;
  billDiscount: number;
  notes: string;
  cart: POSCartRow[];
}

const HELD_BILLS_KEY = 'earles_pos_held_bills_v1';

const ORDER_TYPES: { key: POSOrderType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'dine_in', label: 'Dine-In', icon: UtensilsCrossed },
  { key: 'takeaway', label: 'Takeaway', icon: ShoppingBag },
  { key: 'delivery', label: 'Delivery', icon: Truck },
];

export const POSView: React.FC<POSViewProps> = ({ products, customers, sales, onRefresh }) => {
  const { business, actor } = useStore();
  const { notify } = useToast();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [queryText, setQueryText] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [labelsOpen, setLabelsOpen] = useState(false);
  const [heldModalOpen, setHeldModalOpen] = useState(false);

  const [orderType, setOrderType] = useState<POSOrderType>('takeaway');
  const [tableNumber, setTableNumber] = useState('');
  const [cart, setCart] = useState<POSCartRow[]>([]);
  const [billDiscount, setBillDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(business.taxRate || 0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountReceived, setAmountReceived] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [notes, setNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const [heldBills, setHeldBills] = useState<HeldBill[]>(() => {
    try {
      const raw = localStorage.getItem(HELD_BILLS_KEY);
      return raw ? (JSON.parse(raw) as HeldBill[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HELD_BILLS_KEY, JSON.stringify(heldBills));
    } catch {
      // ignore storage quota errors
    }
  }, [heldBills]);

  const sym = business.currencySymbol || 'Rs.';

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'active'),
    [products]
  );

  const matchingProducts = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return activeProducts.slice(0, 30);
    return activeProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.barcode || '').toLowerCase().includes(q)
      )
      .slice(0, 30);
  }, [activeProducts, queryText]);

  const addProductToCart = (product: Product) => {
    if (product.stock <= 0) {
      notify(`${product.name} added (0 stock warning — update Inventory when counted).`, 'info');
    }
    setCart((prev) => {
      const idx = prev.findIndex((r) => r.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { product, quantity: 1, discount: 0 }];
    });
  };

  const handleHoldBill = () => {
    if (cart.length === 0) {
      notify('Add at least one item before holding a bill.', 'error');
      return;
    }
    const labelParts = [
      orderType === 'dine_in' ? `Dine-In${tableNumber ? ` · T-${tableNumber}` : ''}` : orderType === 'delivery' ? 'Delivery' : 'Takeaway',
      new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }),
    ];
    const bill: HeldBill = {
      id: safeId('hold'),
      label: labelParts.join(' · '),
      savedAt: new Date().toISOString(),
      orderType,
      tableNumber,
      customerId: selectedCustomerId,
      billDiscount,
      notes,
      cart,
    };
    setHeldBills((prev) => [bill, ...prev]);
    setCart([]);
    setBillDiscount(0);
    setTableNumber('');
    setNotes('');
    setAmountReceived('');
    notify(`Bill held (${bill.label}).`);
    searchInputRef.current?.focus();
  };

  const handleResumeBill = (bill: HeldBill) => {
    if (cart.length > 0) {
      const autoHold: HeldBill = {
        id: safeId('hold'),
        label: `Auto-saved · ${new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}`,
        savedAt: new Date().toISOString(),
        orderType,
        tableNumber,
        customerId: selectedCustomerId,
        billDiscount,
        notes,
        cart,
      };
      setHeldBills((prev) => [autoHold, ...prev.filter((b) => b.id !== bill.id)]);
    } else {
      setHeldBills((prev) => prev.filter((b) => b.id !== bill.id));
    }
    setOrderType(bill.orderType);
    setTableNumber(bill.tableNumber);
    setSelectedCustomerId(bill.customerId);
    setBillDiscount(bill.billDiscount);
    setNotes(bill.notes);
    setCart(bill.cart);
    setHeldModalOpen(false);
    notify(`Resumed bill: ${bill.label}`);
  };

  const handleBarcodeOrSearchEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const code = queryText.trim().toLowerCase();
    if (!code) return;
    const exact = activeProducts.find(
      (p) => (p.barcode || '').toLowerCase() === code || p.sku.toLowerCase() === code
    );
    if (exact) {
      addProductToCart(exact);
      setQueryText('');
      notify(`Added ${exact.name}`);
    } else if (matchingProducts.length === 1) {
      addProductToCart(matchingProducts[0]);
      setQueryText('');
    }
  };

  const handleCameraDetected = (code: string) => {
    const clean = code.toLowerCase();
    const match = activeProducts.find(
      (p) => (p.barcode || '').toLowerCase() === clean || p.sku.toLowerCase() === clean
    );
    if (match) {
      addProductToCart(match);
      notify(`Scanned: ${match.name}`);
    } else {
      setQueryText(code);
      notify(`No product matched barcode ${code}`, 'error');
    }
  };

  const totals = useMemo(() => {
    let subtotal = 0;
    let itemDiscounts = 0;
    cart.forEach((row) => {
      const unit = effectivePrice(row.product.salePrice, row.product.discountPrice);
      subtotal += unit * row.quantity;
      itemDiscounts += Math.min(unit * row.quantity, Math.max(0, row.discount));
    });
    const afterItem = Math.max(0, subtotal - itemDiscounts);
    const safeBill = Math.min(afterItem, Math.max(0, Number(billDiscount) || 0));
    const taxable = Math.max(0, afterItem - safeBill);
    const taxAmount = Number(((taxable * Math.max(0, Number(taxRate) || 0)) / 100).toFixed(2));
    const grandTotal = Number((taxable + taxAmount).toFixed(2));
    const receivedNum = amountReceived === '' ? grandTotal : Math.max(0, Number(amountReceived) || 0);
    const change = Number((receivedNum - grandTotal).toFixed(2));
    return { subtotal, itemDiscounts, safeBill, taxAmount, grandTotal, receivedNum, change };
  }, [cart, billDiscount, taxRate, amountReceived]);

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;
    setProcessing(true);
    try {
      const customer = customers.find((c) => c.id === selectedCustomerId);
      const items: LineItem[] = cart.map((r) => {
        const unit = effectivePrice(r.product.salePrice, r.product.discountPrice);
        return {
          productId: r.product.id,
          name: r.product.name,
          sku: r.product.sku,
          barcode: r.product.barcode || '',
          quantity: r.quantity,
          unitPrice: unit,
          discount: r.discount,
          lineTotal: Math.max(0, unit * r.quantity - r.discount),
        };
      });

      const sale = await completePOSSale({
        items,
        billDiscount: totals.safeBill,
        taxRate,
        paymentMethod,
        amountReceived: totals.receivedNum,
        customerId: customer?.id || '',
        customerName: customer?.name || 'Walk-in Customer',
        notes,
        orderType,
        tableNumber: orderType === 'dine_in' ? tableNumber.trim() : '',
        actor,
      });

      setLastSale(sale);
      setCart([]);
      setBillDiscount(0);
      setAmountReceived('');
      setTableNumber('');
      setNotes('');
      notify(`Sale ${sale.invoiceNumber} completed.`);
      await onRefresh();
      searchInputRef.current?.focus();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to complete sale.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D4AF37]/40">
        <div className="flex items-center gap-3">
          <EarlesLogo src={business.logoUrl} size={40} />
          <div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">
              Point of Sale Billing
            </h2>
            <p className="text-xs text-[#666666]">
              Hold bills · Dine-In / Takeaway / Delivery · Zero-stock billing enabled · Barcode labels
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setLabelsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#D4AF37] bg-[#D4AF37]/15 text-[#003B2B] rounded-lg hover:bg-[#D4AF37]/30 whitespace-nowrap"
          >
            <Barcode className="w-4 h-4" />
            Barcode Labels
          </button>
          <button
            onClick={() => setHeldModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#003B2B] text-[#003B2B] rounded-lg hover:bg-[#003B2B]/5 whitespace-nowrap"
          >
            <PlayCircle className="w-4 h-4" />
            Held Bills ({heldBills.length})
          </button>
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#003B2B] text-[#003B2B] rounded-lg hover:bg-[#003B2B]/5 whitespace-nowrap"
          >
            <Receipt className="w-4 h-4" />
            {showHistory ? 'Back to Billing' : `Recent Bills (${sales.length})`}
          </button>
        </div>
      </div>

      {showHistory ? (
        <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
                <th className="py-3 px-4 font-medium">Invoice</th>
                <th className="py-3 px-4 font-medium">Order Type</th>
                <th className="py-3 px-4 font-medium">Date</th>
                <th className="py-3 px-4 font-medium">Customer</th>
                <th className="py-3 px-4 font-medium">Method</th>
                <th className="py-3 px-4 font-medium text-right">Total</th>
                <th className="py-3 px-4 font-medium text-right">Print / PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222222]/8">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-[#FFFDF7]">
                  <td className="py-3 px-4 font-mono text-xs text-[#003B2B] font-semibold">{s.invoiceNumber}</td>
                  <td className="py-3 px-4 text-xs capitalize text-[#444444]">
                    {(s.orderType || 'takeaway').replace('_', '-')}
                    {s.tableNumber ? ` · T-${s.tableNumber}` : ''}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#555555]">{formatDateTime(s.createdAt)}</td>
                  <td className="py-3 px-4 text-[#222222]">{s.customerName || 'Walk-in Customer'}</td>
                  <td className="py-3 px-4 text-xs capitalize text-[#555555]">{s.paymentMethod.replace('_', ' ')}</td>
                  <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold">
                    {formatMoney(s.grandTotal, sym)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => downloadSaleInvoicePDF(s, business, 'thermal')}
                      className="text-xs font-semibold text-[#003B2B] hover:text-[#E85B16] hover:underline"
                    >
                      80mm Invoice
                    </button>
                  </td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr><td colSpan={7} className="py-10 text-center text-sm text-[#666666]">No POS bills recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left: Search & product quick tiles */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#003B2B]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  onKeyDown={handleBarcodeOrSearchEnter}
                  placeholder="Scan barcode or search product name / SKU (press Enter to add)"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D4AF37]/60 rounded-lg focus:outline-none focus:border-[#003B2B]"
                  autoFocus
                />
              </div>
              <button
                onClick={() => setScannerOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#003B2B] text-[#FFFDF7] text-sm font-medium rounded-lg hover:bg-[#00291E] whitespace-nowrap"
              >
                <Camera className="w-4 h-4 text-[#D4AF37]" />
                Scan
              </button>
            </div>

            {matchingProducts.length === 0 ? (
              <div className="bg-white border border-[#D4AF37]/35 rounded-xl p-10 text-center text-sm text-[#666666]">
                {activeProducts.length === 0
                  ? 'No active products found. Add items or seed the 50 sample products under Products.'
                  : 'No products match that search or barcode.'}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {matchingProducts.map((p) => {
                  const price = effectivePrice(p.salePrice, p.discountPrice);
                  const isZero = p.stock <= 0;
                  const isLow = !isZero && p.stock <= p.minStockAlert;
                  return (
                    <button
                      key={p.id}
                      onClick={() => addProductToCart(p)}
                      className={`text-left p-3.5 bg-white border rounded-xl hover:border-[#003B2B] transition-colors space-y-1.5 ${
                        isZero ? 'border-[#E85B16]/50' : 'border-[#D4AF37]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        <span className="text-[#666666] font-mono truncate">{p.sku}</span>
                        {isZero ? (
                          <span className="text-[#E85B16] font-semibold whitespace-nowrap">0 stock</span>
                        ) : isLow ? (
                          <span className="text-[#b45309] font-semibold whitespace-nowrap">Low: {p.stock}</span>
                        ) : (
                          <span className="text-[#003B2B]/70 font-mono whitespace-nowrap">{p.stock}</span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[#222222] line-clamp-2 leading-snug">
                        {p.name}
                      </p>
                      <p className="font-mono text-sm font-semibold text-[#003B2B] tabular-nums">
                        {formatMoney(price, sym)}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Active Billing Cart */}
          <div className="xl:col-span-5 bg-white border border-[#D4AF37]/50 rounded-xl p-5 space-y-4 sticky top-20">
            {/* Order Type Toggle */}
            <div className="grid grid-cols-3 gap-1.5">
              {ORDER_TYPES.map((ot) => {
                const Icon = ot.icon;
                const active = orderType === ot.key;
                return (
                  <button
                    key={ot.key}
                    type="button"
                    onClick={() => setOrderType(ot.key)}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#003B2B] text-[#FFFDF7] border-[#003B2B]'
                        : 'bg-[#FFFDF7] text-[#222222] border-[#D4AF37]/40 hover:border-[#003B2B]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {ot.label}
                  </button>
                );
              })}
            </div>

            {orderType === 'dine_in' && (
              <input
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="Table # (e.g. T-04)"
                className="w-full px-3 py-1.5 text-sm font-mono bg-[#FFFDF7] border border-[#D4AF37]/60 rounded-lg"
              />
            )}

            <div className="flex items-center justify-between pb-2.5 border-b border-[#222222]/10">
              <h3 className="font-serif-display text-lg font-semibold text-[#003B2B]">
                Current Bill ({cart.reduce((s, r) => s + r.quantity, 0)})
              </h3>
              <div className="flex items-center gap-3">
                {cart.length > 0 && (
                  <>
                    <button
                      onClick={handleHoldBill}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#003B2B] hover:underline"
                    >
                      <PauseCircle className="w-3.5 h-3.5" />
                      Hold
                    </button>
                    <button onClick={() => setCart([])} className="text-xs text-[#E85B16] hover:underline">
                      Clear
                    </button>
                  </>
                )}
              </div>
            </div>

            {cart.length === 0 ? (
              <p className="text-sm text-[#666666] text-center py-7">
                Select products or scan a barcode to start a bill.
              </p>
            ) : (
              <div className="space-y-3 max-h-[240px] overflow-y-auto pr-1">
                {cart.map((row) => {
                  const unit = effectivePrice(row.product.salePrice, row.product.discountPrice);
                  const lineTotal = Math.max(0, unit * row.quantity - row.discount);
                  return (
                    <div key={row.product.id} className="pb-3 border-b border-[#222222]/8 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#222222] truncate">
                            {row.product.name}
                            {row.product.stock <= 0 && (
                              <span className="ml-1.5 text-[10px] font-semibold text-[#E85B16]">(0 stock)</span>
                            )}
                          </p>
                          <p className="text-xs font-mono text-[#666666] tabular-nums">
                            {formatMoney(unit, sym)} each
                          </p>
                        </div>
                        <button
                          onClick={() => setCart((p) => p.filter((x) => x.product.id !== row.product.id))}
                          className="text-[#888888] hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#D4AF37]/50 rounded-md">
                          <button
                            onClick={() =>
                              setCart((prev) =>
                                prev
                                  .map((x) => (x.product.id === row.product.id ? { ...x, quantity: x.quantity - 1 } : x))
                                  .filter((x) => x.quantity > 0)
                              )
                            }
                            className="p-1 text-[#003B2B]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums">{row.quantity}</span>
                          <button
                            onClick={() =>
                              setCart((prev) =>
                                prev.map((x) => (x.product.id === row.product.id ? { ...x, quantity: x.quantity + 1 } : x))
                              )
                            }
                            className="p-1 text-[#003B2B]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="number"
                          min="0"
                          value={row.discount || ''}
                          onChange={(e) =>
                            setCart((prev) =>
                              prev.map((x) =>
                                x.product.id === row.product.id
                                  ? { ...x, discount: Math.max(0, Number(e.target.value) || 0) }
                                  : x
                              )
                            )
                          }
                          placeholder="Disc."
                          className="w-20 px-2 py-1 text-xs font-mono border border-[#222222]/20 rounded-md text-right"
                        />
                        <span className="font-mono text-sm font-semibold tabular-nums text-[#003B2B]">
                          {formatMoney(lineTotal, sym)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#222222]/10">
              <div>
                <label className="block text-[11px] font-medium text-[#555555] mb-1">Bill Discount</label>
                <input
                  type="number"
                  min="0"
                  value={billDiscount || ''}
                  onChange={(e) => setBillDiscount(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 text-sm font-mono border border-[#222222]/20 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#555555] mb-1">Tax %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-sm font-mono border border-[#222222]/20 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#555555] mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#222222]/20 rounded-lg bg-white"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#555555] mb-1">Amount Received</label>
                <input
                  type="number"
                  min="0"
                  value={amountReceived}
                  onChange={(e) => setAmountReceived(e.target.value)}
                  placeholder={String(totals.grandTotal)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono border border-[#222222]/20 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm border border-[#222222]/20 rounded-lg bg-white"
              >
                <option value="">Walk-in Customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.phone ? `(${c.phone})` : ''}
                  </option>
                ))}
              </select>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={orderType === 'delivery' ? 'Delivery phone / address note' : 'Optional note on receipt'}
                className="w-full px-2.5 py-1.5 text-xs border border-[#222222]/20 rounded-lg"
              />
            </div>

            <div className="bg-[#003B2B]/[0.04] border border-[#D4AF37]/35 rounded-lg p-3.5 space-y-1.5 text-sm">
              <div className="flex justify-between text-[#555555]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatMoney(totals.subtotal, sym)}</span>
              </div>
              {totals.itemDiscounts + totals.safeBill > 0 && (
                <div className="flex justify-between text-[#E85B16]">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">-{formatMoney(totals.itemDiscounts + totals.safeBill, sym)}</span>
                </div>
              )}
              {totals.taxAmount > 0 && (
                <div className="flex justify-between text-[#555555]">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-mono tabular-nums">{formatMoney(totals.taxAmount, sym)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#D4AF37]/40 font-semibold text-base text-[#003B2B]">
                <span>Grand Total</span>
                <span className="font-mono tabular-nums">{formatMoney(totals.grandTotal, sym)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#555555]">
                <span>{totals.change >= 0 ? 'Change Return' : 'Balance Due'}</span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatMoney(Math.abs(totals.change), sym)}
                </span>
              </div>
            </div>

            <button
              disabled={cart.length === 0 || processing}
              onClick={handleCompleteSale}
              className="w-full py-3 px-4 bg-[#E85B16] text-white text-sm font-semibold rounded-lg hover:bg-[#cf4e11] disabled:opacity-45 transition-colors"
            >
              {processing ? 'Processing Sale…' : `Complete Sale · ${formatMoney(totals.grandTotal, sym)}`}
            </button>

            {lastSale && (
              <div className="p-3.5 bg-[#003B2B]/5 border border-[#003B2B]/25 rounded-lg space-y-2.5">
                <div className="flex items-center gap-2 text-[#003B2B] text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Last Invoice: {lastSale.invoiceNumber}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => downloadSaleInvoicePDF(lastSale, business, 'thermal')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-[#003B2B] text-[#FFFDF7] rounded-md hover:bg-[#00291E]"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Download 80mm Invoice
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Held Bills Modal */}
      {heldModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#00291E]/55" onClick={() => setHeldModalOpen(false)} />
          <div className="relative z-10 w-full max-w-lg bg-[#FFFDF7] border border-[#D4AF37] rounded-xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#003B2B] text-[#FFFDF7]">
              <h3 className="font-serif-display text-lg font-semibold">Held Bills ({heldBills.length})</h3>
              <button onClick={() => setHeldModalOpen(false)} className="text-sm hover:underline">Close</button>
            </div>
            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-3">
              {heldBills.length === 0 ? (
                <p className="text-sm text-[#666666] text-center py-6">No held bills at the counter right now.</p>
              ) : (
                heldBills.map((bill) => {
                  const total = bill.cart.reduce(
                    (s, r) => s + effectivePrice(r.product.salePrice, r.product.discountPrice) * r.quantity - r.discount,
                    0
                  ) - bill.billDiscount;
                  return (
                    <div key={bill.id} className="bg-white border border-[#D4AF37]/40 rounded-lg p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#003B2B] truncate">{bill.label}</p>
                        <p className="text-xs text-[#666666]">
                          {bill.cart.reduce((s, r) => s + r.quantity, 0)} items ·{' '}
                          <span className="font-mono font-semibold text-[#222222]">{formatMoney(Math.max(0, total), sym)}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleResumeBill(bill)}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#003B2B] text-[#FFFDF7] rounded-md"
                        >
                          Resume
                        </button>
                        <button
                          onClick={() => setHeldBills((prev) => prev.filter((b) => b.id !== bill.id))}
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      <BarcodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleCameraDetected}
      />
      <BarcodeLabelModal
        open={labelsOpen}
        products={activeProducts}
        currencySymbol={sym}
        businessName={business.businessName || "Earle's Cafe"}
        onClose={() => setLabelsOpen(false)}
      />
    </div>
  );
};
