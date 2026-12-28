import React, { useState } from 'react';
import { X, Search, Truck, PackageCheck } from 'lucide-react';
import { lookupPublicOrderStatus, fetchCustomerOrders } from '../services/firestoreService';
import { useStore } from '../context/StoreContext';
import { ORDER_STATUS_LABELS, PublicOrderStatus, Order } from '../types';
import { formatMoney, formatDateTime } from '../utils/format';
import { EarlesLogo } from './EarlesLogo';

interface OrderTrackingModalProps {
  open: boolean;
  onClose: () => void;
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({ open, onClose }) => {
  const { business, user, signInWithGoogle } = useStore();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PublicOrderStatus | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [myOrders, setMyOrders] = useState<Order[] | null>(null);

  if (!open) return null;

  const sym = business.currencySymbol || 'Rs.';

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setNotFound(false);
    setResult(null);
    try {
      const data = await lookupPublicOrderStatus(code);
      if (data) setResult(data);
      else setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMyOrders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await fetchCustomerOrders(user.uid);
      setMyOrders(list);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#00291E]/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-[#FFFDF7] border border-[#D4AF37]/50 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#003B2B] text-[#FFFDF7] border-b border-[#D4AF37]/40">
          <div className="flex items-center gap-3">
            <EarlesLogo src={business.logoUrl} size={32} />
            <div>
              <h2 className="font-serif-display text-lg font-semibold leading-tight">Track Your Order</h2>
              <p className="text-[11px] text-[#D4AF37]">Live order &amp; delivery updates</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#FFFDF7]/80 hover:text-white" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <form onSubmit={handleTrack} className="space-y-3">
            <label className="block text-xs font-medium text-[#444444]">Enter Tracking Code</label>
            <div className="flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="TRK-XXXXXXXX"
                className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-white border border-[#222222]/20 rounded-lg focus:outline-none focus:border-[#003B2B]"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#003B2B] text-[#FFFDF7] text-sm font-medium rounded-lg hover:bg-[#00291E] whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                Track
              </button>
            </div>
          </form>

          {notFound && (
            <p className="text-sm text-[#E85B16] bg-[#E85B16]/10 border border-[#E85B16]/30 rounded-lg px-4 py-3">
              No order found matching that tracking code. Please double-check your receipt.
            </p>
          )}

          {result && (
            <div className="bg-white border border-[#D4AF37]/45 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#666666]">Order Number</p>
                  <p className="font-mono font-semibold text-[#003B2B]">{result.orderNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#666666]">Current Status</p>
                  <p className="font-semibold text-[#E85B16]">{ORDER_STATUS_LABELS[result.status]}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#222222]/10 text-sm">
                <div>
                  <p className="text-xs text-[#666666]">Items</p>
                  <p className="font-mono tabular-nums">{result.itemCount}</p>
                </div>
                <div>
                  <p className="text-xs text-[#666666]">Order Total</p>
                  <p className="font-mono tabular-nums font-semibold">{formatMoney(result.grandTotal, sym)}</p>
                </div>
                {result.courierName && (
                  <div>
                    <p className="text-xs text-[#666666]">Courier</p>
                    <p className="inline-flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#003B2B]" />
                      {result.courierName}
                    </p>
                  </div>
                )}
                {result.trackingNumber && (
                  <div>
                    <p className="text-xs text-[#666666]">Courier Waybill</p>
                    <p className="font-mono">{result.trackingNumber}</p>
                  </div>
                )}
              </div>
              <p className="text-xs text-[#666666] pt-2 border-t border-[#222222]/10">
                Last updated: {formatDateTime(result.updatedAt)}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-[#222222]/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#003B2B]">Your Order History</h3>
              {user ? (
                <button
                  onClick={handleLoadMyOrders}
                  className="text-xs font-medium text-[#E85B16] hover:underline"
                >
                  Load My Orders
                </button>
              ) : (
                <button
                  onClick={() => signInWithGoogle()}
                  className="text-xs font-medium text-[#003B2B] hover:underline"
                >
                  Sign in with Google
                </button>
              )}
            </div>
            {myOrders && myOrders.length === 0 && (
              <p className="text-xs text-[#666666]">No orders placed under {user?.email} yet.</p>
            )}
            {myOrders && myOrders.length > 0 && (
              <div className="space-y-2">
                {myOrders.map((ord) => (
                  <div key={ord.id} className="flex items-center justify-between p-3 bg-white border border-[#222222]/10 rounded-lg text-sm">
                    <div>
                      <p className="font-mono font-medium text-[#003B2B]">{ord.orderNumber}</p>
                      <p className="text-xs text-[#666666]">
                        {ORDER_STATUS_LABELS[ord.status]} · {ord.trackingCode}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-semibold tabular-nums">{formatMoney(ord.grandTotal, sym)}</p>
                      <p className="text-xs text-[#666666] inline-flex items-center gap-1">
                        <PackageCheck className="w-3 h-3 text-[#003B2B]" />
                        {ord.items.reduce((s, i) => s + i.quantity, 0)} items
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
