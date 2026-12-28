import React, { useState } from 'react';
import { Trash2, Download, Printer } from 'lucide-react';
import {
  Supplier,
  Purchase,
  Product,
  Order,
  Shipment,
  Customer,
  Sale,
  OrderStatus,
  ShipmentStatus,
  ORDER_STATUS_LABELS,
  SHIPMENT_STATUS_LABELS,
} from '../../types';
import {
  saveSupplier,
  deleteSupplier,
  recordPurchase,
  updatePurchasePaymentStatus,
  updateOrderStatus,
  saveShipment,
  saveCustomer,
  deleteCustomer,
  updateSaleStatus,
} from '../../services/firestoreService';
import { useStore } from '../../context/StoreContext';
import { formatMoney, formatDateTime } from '../../utils/format';
import { downloadOrderLabelPDF, downloadSaleInvoicePDF } from '../../utils/pdf';
import { exportToCSV } from '../../utils/exportData';
import { useToast } from '../Toast';

// ==================== SUPPLIERS ====================
export const SuppliersModule: React.FC<{ suppliers: Supplier[]; onRefresh: () => Promise<void> }> = ({
  suppliers,
  onRefresh,
}) => {
  const { actor } = useStore();
  const { notify } = useToast();
  const [form, setForm] = useState({ name: '', contactName: '', phone: '', email: '', address: '', notes: '' });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await saveSupplier({ ...form, status: 'active' }, null, actor);
    setForm({ name: '', contactName: '', phone: '', email: '', address: '', notes: '' });
    notify('Supplier added.');
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Suppliers</h2>
        <p className="text-xs text-[#666666]">Manage ingredient, packaging, and product suppliers.</p>
      </div>
      <form onSubmit={handleAdd} className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Supplier / Company Name *" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <input value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Contact Person" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Address" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <button type="submit" className="py-2 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E]">
          Add Supplier
        </button>
      </form>
      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4">Supplier</th>
              <th className="py-3 px-4">Contact</th>
              <th className="py-3 px-4">Phone</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Address</th>
              <th className="py-3 px-4 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {suppliers.map((s) => (
              <tr key={s.id}>
                <td className="py-3 px-4 font-semibold text-[#003B2B]">{s.name}</td>
                <td className="py-3 px-4 text-[#444444]">{s.contactName || '—'}</td>
                <td className="py-3 px-4 font-mono text-xs">{s.phone || '—'}</td>
                <td className="py-3 px-4 text-xs">{s.email || '—'}</td>
                <td className="py-3 px-4 text-xs text-[#666666]">{s.address || '—'}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={async () => { await deleteSupplier(s.id, actor); notify('Supplier removed.'); await onRefresh(); }} className="p-1.5 text-red-700 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {suppliers.length === 0 && (
              <tr><td colSpan={6} className="py-8 text-center text-[#666666]">No suppliers added yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== PURCHASES ====================
export const PurchasesModule: React.FC<{
  purchases: Purchase[];
  suppliers: Supplier[];
  products: Product[];
  onRefresh: () => Promise<void>;
}> = ({ purchases, suppliers, products, onRefresh }) => {
  const { business, actor, refreshCatalog } = useStore();
  const { notify } = useToast();
  const sym = business.currencySymbol || 'Rs.';

  const [supplierId, setSupplierId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitCost, setUnitCost] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState<Purchase['paymentStatus']>('paid');
  const [notes, setNotes] = useState('');

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    const sup = suppliers.find((s) => s.id === supplierId);
    const prod = products.find((p) => p.id === productId);
    if (!sup || !prod) return;
    const totalCost = quantity * unitCost;
    await recordPurchase(
      {
        supplierId: sup.id,
        supplierName: sup.name,
        items: [{ productId: prod.id, productName: prod.name, sku: prod.sku, quantity, unitCost, lineTotal: totalCost }],
        totalCost,
        paymentStatus,
        notes,
      },
      actor
    );
    notify('Purchase recorded & stock increased.');
    setQuantity(1);
    setUnitCost(0);
    setNotes('');
    await Promise.all([onRefresh(), refreshCatalog()]);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Purchases</h2>
        <p className="text-xs text-[#666666]">Every purchase entry updates product stock and latest purchase cost atomically.</p>
      </div>
      <form onSubmit={handleRecord} className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="block text-xs text-[#555555] mb-1">Supplier *</label>
          <select required value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg bg-white">
            <option value="">Select supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[#555555] mb-1">Product *</label>
          <select required value={productId} onChange={(e) => setProductId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg bg-white">
            <option value="">Select product</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#555555] mb-1">Qty</label>
          <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))} className="w-full px-2 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs text-[#555555] mb-1">Unit Cost</label>
          <input type="number" min="0" step="0.01" value={unitCost} onChange={(e) => setUnitCost(Math.max(0, Number(e.target.value) || 0))} className="w-full px-2 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[#555555] mb-1">Payment Status</label>
          <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as Purchase['paymentStatus'])} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg bg-white">
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs text-[#555555] mb-1">Note</label>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Invoice ref / delivery note" className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        </div>
        <button type="submit" className="py-2 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E]">
          Record Purchase
        </button>
      </form>
      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4">PO #</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Supplier</th>
              <th className="py-3 px-4">Items</th>
              <th className="py-3 px-4 text-right">Total Cost</th>
              <th className="py-3 px-4">Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {purchases.map((pur) => (
              <tr key={pur.id}>
                <td className="py-3 px-4 font-mono text-xs font-semibold text-[#003B2B]">{pur.purchaseNumber}</td>
                <td className="py-3 px-4 text-xs text-[#666666]">{formatDateTime(pur.createdAt)}</td>
                <td className="py-3 px-4">{pur.supplierName}</td>
                <td className="py-3 px-4 text-xs text-[#555555]">{pur.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}</td>
                <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold">{formatMoney(pur.totalCost, sym)}</td>
                <td className="py-3 px-4">
                  <select
                    value={pur.paymentStatus}
                    onChange={async (e) => {
                      await updatePurchasePaymentStatus(pur.id, e.target.value as Purchase['paymentStatus'], actor);
                      notify('Updated payment status.');
                      await onRefresh();
                    }}
                    className="px-2 py-1 text-xs border border-[#222222]/20 rounded bg-white"
                  >
                    <option value="paid">Paid</option>
                    <option value="partial">Partial</option>
                    <option value="pending">Pending</option>
                  </select>
                </td>
              </tr>
            ))}
            {purchases.length === 0 && (
              <tr><td colSpan={6} className="py-8 text-center text-[#666666]">No purchase entries recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== ONLINE ORDERS ====================
export const OrdersModule: React.FC<{ orders: Order[]; shipments: Shipment[]; onRefresh: () => Promise<void> }> = ({
  orders,
  shipments,
  onRefresh,
}) => {
  const { business, actor } = useStore();
  const { notify } = useToast();
  const sym = business.currencySymbol || 'Rs.';
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Online Orders</h2>
        <p className="text-xs text-[#666666]">Live storefront orders synchronized with customer tracking codes.</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setFilter('all')} className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${filter === 'all' ? 'bg-[#003B2B] text-[#FFFDF7] border-[#003B2B]' : 'bg-white border-[#D4AF37]/40'}`}>
          All ({orders.length})
        </button>
        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
          <button key={st} onClick={() => setFilter(st)} className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${filter === st ? 'bg-[#003B2B] text-[#FFFDF7] border-[#003B2B]' : 'bg-white border-[#D4AF37]/40'}`}>
            {ORDER_STATUS_LABELS[st]}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4">Order / Tracking</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Items</th>
              <th className="py-3 px-4 text-right">Total</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Label</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {filtered.map((ord) => {
              const ship = shipments.find((s) => s.orderId === ord.id);
              return (
                <tr key={ord.id} className="align-top">
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs font-semibold text-[#003B2B]">{ord.orderNumber}</div>
                    <div className="font-mono text-[11px] text-[#666666]">{ord.trackingCode}</div>
                    <div className="text-[11px] text-[#888888]">{formatDateTime(ord.createdAt)}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#222222]">{ord.customerName}</div>
                    <div className="text-xs font-mono text-[#666666]">{ord.customerPhone}</div>
                    <div className="text-xs text-[#666666] max-w-[220px]">{ord.deliveryAddress}</div>
                    {(ord.scheduledDate || ord.scheduledSlot) && (
                      <div className="text-[11px] font-medium text-[#003B2B] mt-1">
                        {ord.fulfillmentType === 'pickup' ? 'Pickup' : 'Delivery'}: {ord.scheduledDate} · {ord.scheduledSlot}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#444444]">
                    {ord.items.map((i, idx) => (
                      <div key={idx}>{i.name} × {i.quantity}</div>
                    ))}
                    {ord.promoCode && (
                      <div className="text-[11px] text-[#E85B16] font-mono mt-1">Promo: {ord.promoCode} (-{formatMoney(ord.discount || 0, sym)})</div>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold">{formatMoney(ord.grandTotal, sym)}</td>
                  <td className="py-3 px-4 text-xs">
                    <div className="uppercase font-medium text-[#003B2B]">{ord.paymentMethod.replace('_', ' ')}</div>
                    {ord.paymentReference && (
                      <div className="text-[10px] font-mono text-[#666666]">Ref: {ord.paymentReference}</div>
                    )}
                    <select
                      value={ord.paymentStatus}
                      onChange={async (e) => {
                        await updateOrderStatus(ord, ord.status, e.target.value as Order['paymentStatus'], ord.notes, actor);
                        notify('Payment status updated.');
                        await onRefresh();
                      }}
                      className="mt-1 px-2 py-1 text-[11px] border border-[#222222]/20 rounded bg-white"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={ord.status}
                      onChange={async (e) => {
                        await updateOrderStatus(ord, e.target.value as OrderStatus, ord.paymentStatus, ord.notes, actor);
                        notify(`Order ${ord.orderNumber} updated.`);
                        await onRefresh();
                      }}
                      className="px-2 py-1 text-xs border border-[#D4AF37]/60 rounded bg-white"
                    >
                      {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                        <option key={st} value={st}>{ORDER_STATUS_LABELS[st]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => downloadOrderLabelPDF(ord, ship, business)} className="inline-flex items-center gap-1 text-xs font-medium text-[#003B2B] hover:underline">
                      <Printer className="w-3.5 h-3.5" /> PDF
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="py-10 text-center text-[#666666]">No orders found in this status.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== SHIPPING & COURIERS ====================
export const ShippingModule: React.FC<{
  orders: Order[];
  shipments: Shipment[];
  onRefresh: () => Promise<void>;
}> = ({ orders, shipments, onRefresh }) => {
  const { business, actor } = useStore();
  const { notify } = useToast();
  const sym = business.currencySymbol || 'Rs.';

  const [form, setForm] = useState({
    orderId: '',
    courierName: '',
    trackingNumber: '',
    shippingCharges: 0,
    dispatchDate: new Date().toISOString().slice(0, 10),
    status: 'dispatched' as ShipmentStatus,
    notes: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const ord = orders.find((o) => o.id === form.orderId);
    if (!ord) return;
    await saveShipment(
      {
        orderId: ord.id,
        orderNumber: ord.orderNumber,
        courierName: form.courierName,
        trackingNumber: form.trackingNumber,
        shippingCharges: Number(form.shippingCharges) || 0,
        dispatchDate: form.dispatchDate,
        deliveryDate: '',
        status: form.status,
        recipientName: ord.customerName,
        recipientPhone: ord.customerPhone,
        deliveryAddress: ord.deliveryAddress,
        notes: form.notes,
      },
      null,
      ord.trackingCode,
      actor
    );
    notify('Shipment created & tracking synced.');
    setForm({ ...form, orderId: '', courierName: '', trackingNumber: '', notes: '' });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Shipping &amp; Courier Management</h2>
        <p className="text-xs text-[#666666]">
          Manual shipment dispatch &amp; tracking updates. Live courier API credentials can be added server-side when ready.
        </p>
      </div>
      <form onSubmit={handleCreate} className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="block text-xs text-[#555555] mb-1">Select Order *</label>
          <select required value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg bg-white">
            <option value="">Choose order to ship</option>
            {orders.map((o) => <option key={o.id} value={o.id}>{o.orderNumber} — {o.customerName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#555555] mb-1">Courier Company *</label>
          <input required value={form.courierName} onChange={(e) => setForm({ ...form, courierName: e.target.value })} placeholder="e.g. TCS, Leopards, In-House Rider" className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs text-[#555555] mb-1">Tracking Number *</label>
          <input required value={form.trackingNumber} onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })} className="w-full px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs text-[#555555] mb-1">Shipping Charge</label>
          <input type="number" min="0" value={form.shippingCharges} onChange={(e) => setForm({ ...form, shippingCharges: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs text-[#555555] mb-1">Dispatch Date</label>
          <input type="date" value={form.dispatchDate} onChange={(e) => setForm({ ...form, dispatchDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs text-[#555555] mb-1">Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ShipmentStatus })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg bg-white">
            {(Object.keys(SHIPMENT_STATUS_LABELS) as ShipmentStatus[]).map((st) => (
              <option key={st} value={st}>{SHIPMENT_STATUS_LABELS[st]}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="py-2 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E]">
          Create Shipment
        </button>
      </form>

      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4">Order</th>
              <th className="py-3 px-4">Recipient</th>
              <th className="py-3 px-4">Courier / Tracking</th>
              <th className="py-3 px-4 text-right">Charges</th>
              <th className="py-3 px-4">Dispatch</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Label</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {shipments.map((s) => {
              const ord = orders.find((o) => o.id === s.orderId);
              return (
                <tr key={s.id}>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[#003B2B]">{s.orderNumber}</td>
                  <td className="py-3 px-4">
                    <div className="font-medium">{s.recipientName}</div>
                    <div className="text-xs text-[#666666]">{s.deliveryAddress}</div>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <div className="font-medium">{s.courierName}</div>
                    <div className="font-mono text-[#666666]">{s.trackingNumber}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-right tabular-nums">{formatMoney(s.shippingCharges, sym)}</td>
                  <td className="py-3 px-4 text-xs">{s.dispatchDate || '—'}</td>
                  <td className="py-3 px-4">
                    <select
                      value={s.status}
                      onChange={async (e) => {
                        await saveShipment(
                          { ...s, status: e.target.value as ShipmentStatus, deliveryDate: e.target.value === 'delivered' ? new Date().toISOString().slice(0, 10) : s.deliveryDate },
                          s.id,
                          ord?.trackingCode || '',
                          actor
                        );
                        notify('Shipment updated.');
                        await onRefresh();
                      }}
                      className="px-2 py-1 text-xs border border-[#D4AF37]/50 rounded bg-white"
                    >
                      {(Object.keys(SHIPMENT_STATUS_LABELS) as ShipmentStatus[]).map((st) => (
                        <option key={st} value={st}>{SHIPMENT_STATUS_LABELS[st]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {ord && (
                      <button onClick={() => downloadOrderLabelPDF(ord, s, business)} className="text-xs font-medium text-[#003B2B] hover:underline">
                        Print Label
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {shipments.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center text-[#666666]">No shipments created yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== CUSTOMERS ====================
export const CustomersModule: React.FC<{ customers: Customer[]; onRefresh: () => Promise<void> }> = ({
  customers,
  onRefresh,
}) => {
  const { business, actor } = useStore();
  const { notify } = useToast();
  const sym = business.currencySymbol || 'Rs.';
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', outstandingBalance: 0, notes: '' });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await saveCustomer({ ...form, totalOrders: 0, totalSpent: 0, userId: '' }, null, actor);
    setForm({ name: '', phone: '', email: '', address: '', outstandingBalance: 0, notes: '' });
    notify('Customer saved.');
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Customers</h2>
          <p className="text-xs text-[#666666]">Customer directory, order totals, and outstanding balances.</p>
        </div>
        <button
          onClick={() => exportToCSV(customers.map((c) => ({ Name: c.name, Phone: c.phone, Email: c.email, Address: c.address, Orders: c.totalOrders, TotalSpent: c.totalSpent, Balance: c.outstandingBalance })), 'earles-cafe-customers')}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#D4AF37]/60 rounded-lg"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>
      <form onSubmit={handleSave} className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Customer Name *" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Address" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <input type="number" min="0" value={form.outstandingBalance} onChange={(e) => setForm({ ...form, outstandingBalance: Number(e.target.value) })} placeholder="Outstanding Balance" className="px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
        <button type="submit" className="py-2 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E]">
          Add Customer
        </button>
      </form>
      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Phone / Email</th>
              <th className="py-3 px-4">Address</th>
              <th className="py-3 px-4 text-right">Orders</th>
              <th className="py-3 px-4 text-right">Total Spent</th>
              <th className="py-3 px-4 text-right">Balance</th>
              <th className="py-3 px-4 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-4 font-semibold text-[#003B2B]">{c.name}</td>
                <td className="py-3 px-4 text-xs"><div>{c.phone || '—'}</div><div className="text-[#666666]">{c.email}</div></td>
                <td className="py-3 px-4 text-xs text-[#666666]">{c.address || '—'}</td>
                <td className="py-3 px-4 font-mono text-right tabular-nums">{c.totalOrders}</td>
                <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold">{formatMoney(c.totalSpent, sym)}</td>
                <td className="py-3 px-4 font-mono text-right tabular-nums text-[#E85B16]">{formatMoney(c.outstandingBalance, sym)}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={async () => { await deleteCustomer(c.id, actor); notify('Customer deleted.'); await onRefresh(); }} className="p-1.5 text-red-700 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center text-[#666666]">No customers added yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== SALES LEDGER ====================
export const SalesModule: React.FC<{ sales: Sale[]; onRefresh: () => Promise<void> }> = ({ sales, onRefresh }) => {
  const { business, actor } = useStore();
  const { notify } = useToast();
  const sym = business.currencySymbol || 'Rs.';

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Sales &amp; Invoices</h2>
        <p className="text-xs text-[#666666]">Reprint A4 or 80mm thermal PDF receipts, or record refunds.</p>
      </div>
      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4">Invoice</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Customer / Cashier</th>
              <th className="py-3 px-4 text-right">Total</th>
              <th className="py-3 px-4 text-right">Gross Profit</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Print / PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {sales.map((s) => (
              <tr key={s.id}>
                <td className="py-3 px-4 font-mono text-xs font-semibold text-[#003B2B]">{s.invoiceNumber}</td>
                <td className="py-3 px-4 text-xs text-[#666666]">{formatDateTime(s.createdAt)}</td>
                <td className="py-3 px-4 text-xs">
                  <div className="font-medium text-[#222222]">{s.customerName || 'Walk-in Customer'}</div>
                  <div className="text-[#666666]">{s.cashierName}</div>
                </td>
                <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold">{formatMoney(s.grandTotal, sym)}</td>
                <td className="py-3 px-4 font-mono text-right tabular-nums text-[#003B2B]">{formatMoney(s.grossProfit || 0, sym)}</td>
                <td className="py-3 px-4">
                  <select
                    value={s.status}
                    onChange={async (e) => {
                      await updateSaleStatus(s.id, e.target.value as Sale['status'], s.notes || '', actor);
                      notify('Sale status updated.');
                      await onRefresh();
                    }}
                    className="px-2 py-1 text-xs border border-[#222222]/20 rounded bg-white"
                  >
                    <option value="completed">Completed</option>
                    <option value="refunded">Refunded</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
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
              <tr><td colSpan={7} className="py-8 text-center text-[#666666]">No completed sales yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
