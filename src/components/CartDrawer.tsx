import React, { useMemo, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
  ArrowRight,
  Printer,
  Copy,
  MessageCircle,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatMoney, effectivePrice } from '../utils/format';
import { placeOnlineOrder } from '../services/firestoreService';
import { OrderPaymentMethod, PromoCode } from '../types';
import { SafeImage } from './SafeImage';
import { EarlesLogo } from './EarlesLogo';
import { useToast } from './Toast';

const TIME_SLOTS = [
  '10:00 AM – 1:00 PM',
  '1:00 PM – 4:00 PM',
  '4:00 PM – 7:00 PM',
  '7:00 PM – 10:00 PM',
];

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    business,
    user,
  } = useStore();
  const { notify } = useToast();

  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [scheduledDate, setScheduledDate] = useState(todayISO);
  const [scheduledSlot, setScheduledSlot] = useState(TIME_SLOTS[1]);
  const [paymentMethod, setPaymentMethod] = useState<OrderPaymentMethod>('cod');
  const [paymentReference, setPaymentReference] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    orderNumber: string;
    trackingCode: string;
    grandTotal: number;
    customerName: string;
    customerEmail: string;
    paymentMethod: OrderPaymentMethod;
    paymentReference: string;
    fulfillmentType: 'delivery' | 'pickup';
    scheduledDate: string;
    scheduledSlot: string;
    summaryItems: string;
  } | null>(null);

  const sym = business.currencySymbol || 'Rs.';
  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (cartSubtotal < (appliedPromo.minOrder || 0)) return 0;
    if (appliedPromo.type === 'percent') {
      return Number(((cartSubtotal * Math.min(100, appliedPromo.value)) / 100).toFixed(2));
    }
    return Math.min(cartSubtotal, Math.max(0, appliedPromo.value));
  }, [appliedPromo, cartSubtotal]);

  if (!cartOpen) return null;

  const afterDiscount = Math.max(0, cartSubtotal - discountAmount);
  const shippingFee =
    fulfillmentType === 'pickup'
      ? 0
      : business.freeShippingThreshold > 0 && afterDiscount >= business.freeShippingThreshold
      ? 0
      : business.shippingFee || 0;
  const taxAmount = Number(((afterDiscount * (business.taxRate || 0)) / 100).toFixed(2));
  const grandTotal = afterDiscount + shippingFee + taxAmount;

  const hasJazzCash = Boolean(business.jazzCashNumber?.trim());
  const hasEasyPaisa = Boolean(business.easyPaisaNumber?.trim());
  const hasBank = Boolean(business.bankAccountNumber?.trim() || business.bankIban?.trim());
  const whatsappClean = (business.whatsapp || business.phone || '').replace(/[^\d]/g, '');

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const match = (business.promoCodes || []).find(
      (p) => p.active && p.code.trim().toUpperCase() === code
    );
    if (!match) {
      notify('Promo code not found or inactive.', 'error');
      return;
    }
    if (cartSubtotal < (match.minOrder || 0)) {
      notify(`Minimum order for ${match.code} is ${formatMoney(match.minOrder, sym)}.`, 'error');
      return;
    }
    setAppliedPromo(match);
    notify(`Promo code ${match.code} applied!`);
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => notify(`${label} copied.`),
      () => notify(`Copy manually: ${text}`)
    );
  };

  const closeAll = () => {
    setCartOpen(false);
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmed(null);
      setAppliedPromo(null);
      setPromoInput('');
      setPaymentReference('');
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      notify('Please fill in your name and phone number.', 'error');
      return;
    }
    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      notify('Please enter your delivery address.', 'error');
      return;
    }
    if (cart.length === 0) return;

    const summaryItems = cart
      .map((ci) => `• ${ci.product.name}${ci.variant ? ` (${ci.variant})` : ''} × ${ci.quantity}`)
      .join('\n');

    setSubmitting(true);
    try {
      const res = await placeOnlineOrder({
        items: cart,
        customerName,
        customerPhone,
        customerEmail,
        deliveryAddress,
        paymentMethod,
        paymentReference,
        fulfillmentType,
        scheduledDate,
        scheduledSlot,
        promoCode: appliedPromo?.code || '',
        discount: discountAmount,
        notes,
        shippingFee: business.shippingFee || 0,
        freeShippingThreshold: business.freeShippingThreshold || 0,
        taxRate: business.taxRate || 0,
        userId: user?.uid || 'guest',
      });
      setConfirmed({
        ...res,
        customerName,
        customerEmail,
        paymentMethod,
        paymentReference,
        fulfillmentType,
        scheduledDate,
        scheduledSlot,
        summaryItems,
      });
      clearCart();
      setStep('confirmed');
      notify(`Order ${res.orderNumber} placed successfully.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to place order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappConfirmUrl = confirmed && whatsappClean
    ? `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
        `Assalam-o-Alaikum ${business.businessName || "Earle's Cafe"}!\n` +
          `I just placed an order:\n` +
          `Order #: ${confirmed.orderNumber}\n` +
          `Tracking: ${confirmed.trackingCode}\n` +
          `Customer: ${confirmed.customerName}\n` +
          `Type: ${confirmed.fulfillmentType === 'pickup' ? 'Store Pickup' : 'Home Delivery'}\n` +
          `Slot: ${confirmed.scheduledDate} (${confirmed.scheduledSlot})\n` +
          `Payment: ${confirmed.paymentMethod.replace('_', ' ').toUpperCase()}${confirmed.paymentReference ? ` | Ref: ${confirmed.paymentReference}` : ''}\n` +
          `Total: ${formatMoney(confirmed.grandTotal, sym)}\n\n` +
          `Items:\n${confirmed.summaryItems}`
      )}`
    : '';

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div className="absolute inset-0 bg-[#00291E]/50 backdrop-blur-[2px]" onClick={closeAll} />
      <aside className="relative z-10 w-full max-w-md bg-[#FFFDF7] h-full flex flex-col border-l border-[#D4AF37]/40 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 bg-[#003B2B] text-[#FFFDF7] border-b border-[#D4AF37]/50">
          <div className="flex items-center gap-3">
            <EarlesLogo src={business.logoUrl} size={32} />
            <div>
              <h2 className="font-serif-display text-lg font-semibold leading-tight">
                {step === 'cart' ? 'Your Bag' : step === 'checkout' ? 'Checkout' : 'Order Confirmed'}
              </h2>
              <p className="text-[11px] text-[#D4AF37]">{business.businessName || "Earle's Cafe"}</p>
            </div>
          </div>
          <button onClick={closeAll} className="p-2 text-[#FFFDF7]/80 hover:text-white rounded-lg" aria-label="Close bag">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' && confirmed ? (
            <div className="space-y-5 text-center py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#003B2B]/10 flex items-center justify-center text-[#003B2B]">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif-display text-2xl font-semibold text-[#003B2B]">
                  Thank You, {confirmed.customerName}
                </h3>
                <p className="text-sm text-[#555555]">
                  Your order has been received by {business.businessName || "Earle's Cafe"}.
                </p>
              </div>
              <div className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 text-left space-y-2.5 text-sm">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#222222]/10">
                  <span className="font-serif-display font-semibold text-[#003B2B]">Order Receipt</span>
                  <span className="font-mono text-xs text-[#222222]/70">{confirmed.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555555]">Tracking Code</span>
                  <span className="font-mono font-semibold text-[#003B2B]">{confirmed.trackingCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555555]">{confirmed.fulfillmentType === 'pickup' ? 'Pickup Slot' : 'Delivery Slot'}</span>
                  <span className="text-xs font-medium text-[#222222] text-right">
                    {confirmed.scheduledDate}<br />{confirmed.scheduledSlot}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555555]">Total Payable</span>
                  <span className="font-mono font-semibold tabular-nums text-[#222222]">
                    {formatMoney(confirmed.grandTotal, sym)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555555]">Payment</span>
                  <span className="font-medium text-[#E85B16] uppercase text-xs">
                    {confirmed.paymentMethod.replace('_', ' ')}
                    {confirmed.paymentReference ? ` (${confirmed.paymentReference})` : ''}
                  </span>
                </div>
              </div>

              {whatsappConfirmUrl && (
                <a
                  href={whatsappConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#128C7E] text-white text-sm font-semibold rounded-lg hover:bg-[#0e7367] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Confirm Order on WhatsApp
                </a>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-[#003B2B] text-[#003B2B] text-sm font-medium rounded-lg hover:bg-[#003B2B]/5"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button onClick={closeAll} className="flex-1 py-2.5 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-medium rounded-lg hover:bg-[#00291E]">
                  Done
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <ShoppingBag className="w-10 h-10 text-[#003B2B]/30 stroke-[1.5]" />
              <p className="font-serif-display text-lg font-medium text-[#003B2B]">Your bag is empty</p>
              <p className="text-sm text-[#666666] max-w-xs">
                Explore our fresh bakery items, cakes, sweets, and cafe menu to add selections here.
              </p>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {cart.map((item) => {
                const unit = effectivePrice(item.product.salePrice, item.product.discountPrice);
                const key = `${item.product.id}-${item.variant || ''}`;
                return (
                  <div key={key} className="flex gap-4 pb-4 border-b border-[#D4AF37]/25">
                    <div className="w-20 h-20 rounded-lg overflow-hidden border border-[#D4AF37]/30 shrink-0 bg-white">
                      <SafeImage
                        src={item.product.images?.[0]}
                        alt={item.product.name}
                        categoryName={item.product.categoryName}
                        sku={item.product.sku}
                        fallbackLabel={item.product.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#222222] truncate">{item.product.name}</h3>
                          {item.variant && <p className="text-xs text-[#666666]">{item.variant}</p>}
                          <p className="text-xs font-mono text-[#003B2B] mt-0.5 tabular-nums">{formatMoney(unit, sym)}</p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.product.id, item.variant)}
                          className="text-[#888888] hover:text-red-700 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#D4AF37]/50 rounded-md bg-white">
                          <button onClick={() => updateCartQty(item.product.id, item.quantity - 1, item.variant)} className="p-1.5 text-[#003B2B]">
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-mono tabular-nums">{item.quantity}</span>
                          <button onClick={() => updateCartQty(item.product.id, item.quantity + 1, item.variant)} className="p-1.5 text-[#003B2B]">
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-mono font-semibold tabular-nums text-[#222222]">
                          {formatMoney(unit * item.quantity, sym)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Promo Code Box */}
              <div className="pt-2 space-y-1.5">
                <label className="text-xs font-medium text-[#444444] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#003B2B]" /> Promo / Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    className="flex-1 px-3 py-2 text-xs font-mono uppercase bg-white border border-[#222222]/20 rounded-lg"
                  />
                  {appliedPromo ? (
                    <button
                      type="button"
                      onClick={() => { setAppliedPromo(null); setPromoInput(''); }}
                      className="px-3 py-2 text-xs font-medium border border-red-200 text-red-700 rounded-lg"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-3.5 py-2 text-xs font-semibold bg-[#003B2B] text-[#FFFDF7] rounded-lg"
                    >
                      Apply
                    </button>
                  )}
                </div>
                {appliedPromo && (
                  <p className="text-[11px] text-[#003B2B] font-medium">
                    Applied {appliedPromo.code}: -{appliedPromo.type === 'percent' ? `${appliedPromo.value}%` : formatMoney(appliedPromo.value, sym)}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
              {/* Fulfillment Type */}
              <div className="grid grid-cols-2 gap-2">
                {(['delivery', 'pickup'] as const).map((ft) => (
                  <button
                    key={ft}
                    type="button"
                    onClick={() => setFulfillmentType(ft)}
                    className={`py-2 text-xs font-semibold rounded-lg border ${
                      fulfillmentType === ft
                        ? 'bg-[#003B2B] text-[#FFFDF7] border-[#003B2B]'
                        : 'bg-white text-[#222222] border-[#D4AF37]/40'
                    }`}
                  >
                    {ft === 'delivery' ? 'Home Delivery' : 'Store Pickup (Free)'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Preferred Date *</label>
                  <input
                    required
                    type="date"
                    min={todayISO()}
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#222222]/20 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Time Slot *</label>
                  <select
                    value={scheduledSlot}
                    onChange={(e) => setScheduledSlot(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-white border border-[#222222]/20 rounded-lg"
                  >
                    {TIME_SLOTS.map((sl) => (
                      <option key={sl} value={sl}>{sl}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#444444] mb-1">Full Name *</label>
                <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" placeholder="Your full name" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Phone / WhatsApp *</label>
                  <input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full px-3 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" placeholder="03XX-XXXXXXX" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Email (optional)</label>
                  <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="w-full px-3 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" />
                </div>
              </div>

              {fulfillmentType === 'delivery' && (
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Delivery Address *</label>
                  <textarea required rows={2} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" placeholder="House, street, area, landmark, city" />
                </div>
              )}

              {/* Pakistan Payment Options */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#444444]">Payment Method</label>
                {business.codEnabled && (
                  <label className={`flex items-start gap-2.5 p-2.5 bg-white border rounded-lg cursor-pointer ${paymentMethod === 'cod' ? 'border-[#003B2B]' : 'border-[#222222]/15'}`}>
                    <input type="radio" name="pay" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="mt-0.5 accent-[#003B2B]" />
                    <div className="text-xs">
                      <p className="font-semibold text-[#222222]">Cash on {fulfillmentType === 'pickup' ? 'Pickup' : 'Delivery'}</p>
                    </div>
                  </label>
                )}

                {hasJazzCash && (
                  <label className={`flex items-start gap-2.5 p-2.5 bg-white border rounded-lg cursor-pointer ${paymentMethod === 'jazzcash' ? 'border-[#003B2B]' : 'border-[#222222]/15'}`}>
                    <input type="radio" name="pay" checked={paymentMethod === 'jazzcash'} onChange={() => setPaymentMethod('jazzcash')} className="mt-0.5 accent-[#003B2B]" />
                    <div className="text-xs flex-1">
                      <p className="font-semibold text-[#222222]">JazzCash Transfer</p>
                      <div className="flex items-center justify-between text-[#555555] mt-0.5">
                        <span>{business.jazzCashTitle} · <span className="font-mono">{business.jazzCashNumber}</span></span>
                        <button type="button" onClick={() => copyText(business.jazzCashNumber || '', 'JazzCash number')} className="text-[#003B2B] p-0.5"><Copy className="w-3 h-3" /></button>
                      </div>
                    </div>
                  </label>
                )}

                {hasEasyPaisa && (
                  <label className={`flex items-start gap-2.5 p-2.5 bg-white border rounded-lg cursor-pointer ${paymentMethod === 'easypaisa' ? 'border-[#003B2B]' : 'border-[#222222]/15'}`}>
                    <input type="radio" name="pay" checked={paymentMethod === 'easypaisa'} onChange={() => setPaymentMethod('easypaisa')} className="mt-0.5 accent-[#003B2B]" />
                    <div className="text-xs flex-1">
                      <p className="font-semibold text-[#222222]">EasyPaisa Transfer</p>
                      <div className="flex items-center justify-between text-[#555555] mt-0.5">
                        <span>{business.easyPaisaTitle} · <span className="font-mono">{business.easyPaisaNumber}</span></span>
                        <button type="button" onClick={() => copyText(business.easyPaisaNumber || '', 'EasyPaisa number')} className="text-[#003B2B] p-0.5"><Copy className="w-3 h-3" /></button>
                      </div>
                    </div>
                  </label>
                )}

                {hasBank && (
                  <label className={`flex items-start gap-2.5 p-2.5 bg-white border rounded-lg cursor-pointer ${paymentMethod === 'bank_transfer' ? 'border-[#003B2B]' : 'border-[#222222]/15'}`}>
                    <input type="radio" name="pay" checked={paymentMethod === 'bank_transfer'} onChange={() => setPaymentMethod('bank_transfer')} className="mt-0.5 accent-[#003B2B]" />
                    <div className="text-xs flex-1 space-y-0.5">
                      <p className="font-semibold text-[#222222]">Bank Transfer ({business.bankName || 'Bank'})</p>
                      <p className="text-[#555555]">{business.bankAccountTitle}</p>
                      {business.bankAccountNumber && (
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span>Acc: {business.bankAccountNumber}</span>
                          <button type="button" onClick={() => copyText(business.bankAccountNumber || '', 'Account number')} className="text-[#003B2B]"><Copy className="w-3 h-3" /></button>
                        </div>
                      )}
                      {business.bankIban && (
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="truncate">{business.bankIban}</span>
                          <button type="button" onClick={() => copyText(business.bankIban || '', 'IBAN')} className="text-[#003B2B] shrink-0"><Copy className="w-3 h-3" /></button>
                        </div>
                      )}
                    </div>
                  </label>
                )}

                {!hasJazzCash && !hasEasyPaisa && !hasBank && (
                  <label className={`flex items-start gap-2.5 p-2.5 bg-white border rounded-lg cursor-pointer ${paymentMethod === 'online_pending' ? 'border-[#003B2B]' : 'border-[#222222]/15'}`}>
                    <input type="radio" name="pay" checked={paymentMethod === 'online_pending'} onChange={() => setPaymentMethod('online_pending')} className="mt-0.5 accent-[#003B2B]" />
                    <div className="text-xs">
                      <p className="font-semibold text-[#222222]">Online / Wallet Transfer Request</p>
                      <p className="text-[#666666]">{business.onlinePaymentNote || 'Account details will be shared on WhatsApp confirmation.'}</p>
                    </div>
                  </label>
                )}

                {paymentMethod !== 'cod' && (
                  <input
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="Optional TID / Transaction Reference #"
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#D4AF37]/60 rounded-lg"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#444444] mb-1">Cake Message / Notes</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" placeholder="Optional message on cake, allergies, or instructions" />
              </div>
            </form>
          )}
        </div>

        {cart.length > 0 && step !== 'confirmed' && (
          <div className="p-6 bg-white border-t border-[#D4AF37]/40 space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#555555]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatMoney(cartSubtotal, sym)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#E85B16]">
                  <span>Promo ({appliedPromo?.code})</span>
                  <span className="font-mono tabular-nums">-{formatMoney(discountAmount, sym)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#555555]">
                <span>{fulfillmentType === 'pickup' ? 'Store Pickup' : 'Delivery Fee'}</span>
                <span className="font-mono tabular-nums">{shippingFee === 0 ? 'Free' : formatMoney(shippingFee, sym)}</span>
              </div>
              {taxAmount > 0 && (
                <div className="flex justify-between text-[#555555]">
                  <span>Tax ({business.taxRate}%)</span>
                  <span className="font-mono tabular-nums">{formatMoney(taxAmount, sym)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#222222]/10 font-semibold text-[#003B2B]">
                <span>Total</span>
                <span className="font-mono tabular-nums text-base">{formatMoney(grandTotal, sym)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                onClick={() => setStep('checkout')}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E] transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex gap-2">
                <button type="button" onClick={() => setStep('cart')} className="px-4 py-3 text-sm font-medium border border-[#222222]/20 rounded-lg hover:bg-slate-50">
                  Back
                </button>
                <button type="submit" form="checkout-form" disabled={submitting} className="flex-1 py-3 px-4 bg-[#E85B16] text-white text-sm font-semibold rounded-lg hover:bg-[#cf4e11] disabled:opacity-60">
                  {submitting ? 'Placing Order…' : 'Confirm Order'}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
