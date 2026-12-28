import React, { useMemo, useState } from 'react';
import { Trash2, Download } from 'lucide-react';
import { Expense, PaymentMethod, Sale, Order, Product } from '../../types';
import { saveExpense, deleteExpense } from '../../services/firestoreService';
import { useStore } from '../../context/StoreContext';
import { formatMoney, toDateObj } from '../../utils/format';
import { downloadReportPDF } from '../../utils/pdf';
import { exportToExcel, exportToCSV } from '../../utils/exportData';
import { useToast } from '../Toast';

// ==================== EXPENSES ====================
export const ExpensesModule: React.FC<{ expenses: Expense[]; onRefresh: () => Promise<void> }> = ({
  expenses,
  onRefresh,
}) => {
  const { business, actor } = useStore();
  const { notify } = useToast();
  const sym = business.currencySymbol || 'Rs.';

  const [form, setForm] = useState({
    title: '',
    category: 'Supplies',
    amount: 0,
    date: new Date().toISOString().slice(0, 10),
    paymentMethod: 'cash' as PaymentMethod,
    notes: '',
  });

  const total = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || form.amount <= 0) return;
    await saveExpense(form, null, actor);
    setForm({ ...form, title: '', amount: 0, notes: '' });
    notify('Expense recorded.');
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Expenses</h2>
          <p className="text-xs text-[#666666]">Track rent, utilities, salaries, ingredients, and packaging costs for accurate net profit.</p>
        </div>
        <div className="bg-white border border-[#D4AF37]/50 rounded-xl px-4 py-2 text-right">
          <p className="text-[11px] text-[#666666]">Total Recorded Expenses</p>
          <p className="font-mono text-lg font-semibold text-[#E85B16] tabular-nums">{formatMoney(total, sym)}</p>
        </div>
      </div>
      <form onSubmit={handleAdd} className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Expense Title *" className="md:col-span-2 px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg bg-white">
          <option>Supplies</option>
          <option>Rent</option>
          <option>Utilities</option>
          <option>Salaries</option>
          <option>Packaging</option>
          <option>Marketing</option>
          <option>Maintenance</option>
          <option>Other</option>
        </select>
        <input required type="number" min="0.01" step="0.01" value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) || 0 })} placeholder="Amount" className="px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
        <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <button type="submit" className="py-2 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E]">
          Add Expense
        </button>
      </form>
      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Title</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Method</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {expenses.map((ex) => (
              <tr key={ex.id}>
                <td className="py-3 px-4 font-mono text-xs text-[#666666]">{ex.date}</td>
                <td className="py-3 px-4 font-medium">{ex.title}</td>
                <td className="py-3 px-4 text-xs text-[#555555]">{ex.category}</td>
                <td className="py-3 px-4 text-xs capitalize text-[#555555]">{ex.paymentMethod.replace('_', ' ')}</td>
                <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold text-[#E85B16]">{formatMoney(ex.amount, sym)}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={async () => { await deleteExpense(ex.id, actor); notify('Expense deleted.'); await onRefresh(); }} className="p-1.5 text-red-700 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {expenses.length === 0 && (
              <tr><td colSpan={6} className="py-8 text-center text-[#666666]">No expenses recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== REPORTS ====================
type DatePreset = 'today' | 'yesterday' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'this_year' | 'custom';

export const ReportsModule: React.FC<{
  sales: Sale[];
  orders: Order[];
  products: Product[];
  productCosts: Record<string, number>;
  expenses: Expense[];
}> = ({ sales, orders, products, productCosts, expenses }) => {
  const { business } = useStore();
  const sym = business.currencySymbol || 'Rs.';

  const [preset, setPreset] = useState<DatePreset>('this_month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [reportTab, setReportTab] = useState<'sales' | 'profit' | 'products' | 'orders' | 'inventory'>('sales');

  const range = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    if (preset === 'today') return { start: todayStart, end: tomorrowStart };
    if (preset === 'yesterday') {
      const y = new Date(todayStart);
      y.setDate(y.getDate() - 1);
      return { start: y, end: todayStart };
    }
    if (preset === 'this_week') {
      const s = new Date(todayStart);
      s.setDate(s.getDate() - s.getDay());
      return { start: s, end: tomorrowStart };
    }
    if (preset === 'last_week') {
      const e = new Date(todayStart);
      e.setDate(e.getDate() - e.getDay());
      const s = new Date(e);
      s.setDate(s.getDate() - 7);
      return { start: s, end: e };
    }
    if (preset === 'this_month') {
      return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: tomorrowStart };
    }
    if (preset === 'last_month') {
      return {
        start: new Date(now.getFullYear(), now.getMonth() - 1, 1),
        end: new Date(now.getFullYear(), now.getMonth(), 1),
      };
    }
    if (preset === 'this_year') {
      return { start: new Date(now.getFullYear(), 0, 1), end: tomorrowStart };
    }
    return {
      start: customStart ? new Date(customStart) : new Date(2000, 0, 1),
      end: customEnd ? new Date(`${customEnd}T23:59:59`) : tomorrowStart,
    };
  }, [preset, customStart, customEnd]);

  const inRange = (d: Date | null) => d && d >= range.start && d < range.end;

  const filteredSales = useMemo(
    () => sales.filter((s) => inRange(toDateObj(s.createdAt))),
    [sales, range]
  );
  const filteredOrders = useMemo(
    () => orders.filter((o) => inRange(toDateObj(o.createdAt))),
    [orders, range]
  );
  const filteredExpenses = useMemo(
    () => expenses.filter((e) => inRange(new Date(`${e.date}T12:00:00`))),
    [expenses, range]
  );

  const summary = useMemo(() => {
    const completedSales = filteredSales.filter((s) => s.status === 'completed');
    const refundedSales = filteredSales.filter((s) => s.status === 'refunded').reduce((sum, s) => sum + s.grandTotal, 0);
    const cancelledSales = filteredSales.filter((s) => s.status === 'cancelled').reduce((sum, s) => sum + s.grandTotal, 0);
    const posRevenue = completedSales.reduce((sum, s) => sum + s.grandTotal, 0);
    const posCost = completedSales.reduce((sum, s) => sum + (s.totalCost || 0), 0);
    const cashSales = completedSales.filter((s) => s.paymentMethod === 'cash').reduce((sum, s) => sum + s.grandTotal, 0);
    const productsSold = completedSales.reduce((sum, s) => sum + s.items.reduce((q, i) => q + i.quantity, 0), 0)
      + filteredOrders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.items.reduce((q, i) => q + i.quantity, 0), 0);

    const activeOrders = filteredOrders.filter((o) => o.status !== 'cancelled' && o.status !== 'returned');
    const onlineRevenue = activeOrders.reduce((sum, o) => sum + o.grandTotal, 0);
    const onlineCost = activeOrders.reduce(
      (sum, o) => sum + o.items.reduce((ic, item) => ic + (productCosts[item.productId] ?? 0) * item.quantity, 0),
      0
    );

    const totalRevenue = posRevenue + onlineRevenue;
    const totalCost = posCost + onlineCost;
    const grossProfit = totalRevenue - totalCost;
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = grossProfit - totalExpenses;
    const txCount = completedSales.length + activeOrders.length;
    const avgOrder = txCount > 0 ? totalRevenue / txCount : 0;

    // Product-wise sales
    const productStats = new Map<string, { name: string; category: string; qty: number; revenue: number }>();
    completedSales.forEach((s) =>
      s.items.forEach((i) => {
        const cur = productStats.get(i.productId) || { name: i.name, category: 'POS', qty: 0, revenue: 0 };
        cur.qty += i.quantity;
        cur.revenue += i.lineTotal;
        productStats.set(i.productId, cur);
      })
    );
    activeOrders.forEach((o) =>
      o.items.forEach((i) => {
        const cur = productStats.get(i.productId) || { name: i.name, category: 'Online', qty: 0, revenue: 0 };
        cur.qty += i.quantity;
        cur.revenue += i.lineTotal;
        productStats.set(i.productId, cur);
      })
    );

    return {
      totalRevenue,
      posRevenue,
      onlineRevenue,
      cashSales,
      refundedSales,
      cancelledSales,
      totalCost,
      grossProfit,
      totalExpenses,
      netProfit,
      txCount,
      productsSold,
      avgOrder,
      productRows: Array.from(productStats.values()).sort((a, b) => b.revenue - a.revenue),
    };
  }, [filteredSales, filteredOrders, filteredExpenses, productCosts]);

  const exportCurrentReport = (fmt: 'pdf' | 'xlsx' | 'csv') => {
    const label = `${reportTab.toUpperCase()} REPORT (${preset.replace('_', ' ')})`;
    const rows: Record<string, string | number>[] =
      reportTab === 'products'
        ? summary.productRows.map((p) => ({ Product: p.name, UnitsSold: p.qty, Revenue: p.revenue }))
        : reportTab === 'inventory'
        ? products.map((p) => ({ Product: p.name, SKU: p.sku, Stock: p.stock, MinAlert: p.minStockAlert, CostValue: (productCosts[p.id] ?? 0) * p.stock }))
        : [
            { Metric: 'Total Revenue', Value: summary.totalRevenue },
            { Metric: 'POS Sales Revenue', Value: summary.posRevenue },
            { Metric: 'Online Sales Revenue', Value: summary.onlineRevenue },
            { Metric: 'Total Purchase Cost', Value: summary.totalCost },
            { Metric: 'Gross Profit', Value: summary.grossProfit },
            { Metric: 'Total Expenses', Value: summary.totalExpenses },
            { Metric: 'Net Profit', Value: summary.netProfit },
          ];

    if (fmt === 'xlsx') exportToExcel(rows, `earles-cafe-${reportTab}-report`, 'Report');
    else if (fmt === 'csv') exportToCSV(rows, `earles-cafe-${reportTab}-report`);
    else {
      const cols = Object.keys(rows[0] || { Metric: '', Value: '' });
      downloadReportPDF(
        label,
        `${range.start.toLocaleDateString('en-PK')} to ${range.end.toLocaleDateString('en-PK')}`,
        cols,
        rows.map((r) => cols.map((c) => r[c] ?? '')),
        `earles-cafe-${reportTab}-report`,
        business
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Business Reports</h2>
          <p className="text-xs text-[#666666]">Revenue, actual purchase cost, gross profit, expenses, and net profit analysis.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportCurrentReport('pdf')} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#003B2B] text-[#FFFDF7] rounded-lg">
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
          <button onClick={() => exportCurrentReport('xlsx')} className="px-3 py-2 text-xs font-medium bg-white border border-[#D4AF37]/60 rounded-lg">Excel</button>
          <button onClick={() => exportCurrentReport('csv')} className="px-3 py-2 text-xs font-medium bg-white border border-[#D4AF37]/60 rounded-lg">CSV</button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select value={preset} onChange={(e) => setPreset(e.target.value as DatePreset)} className="px-3 py-2 text-sm bg-white border border-[#D4AF37]/60 rounded-lg">
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="this_week">This Week</option>
          <option value="last_week">Last Week</option>
          <option value="this_month">This Month</option>
          <option value="last_month">Last Month</option>
          <option value="this_year">This Year</option>
          <option value="custom">Custom Date Range</option>
        </select>
        {preset === 'custom' && (
          <>
            <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="px-3 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" />
            <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="px-3 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" />
          </>
        )}
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-[#003B2B]/5 border border-[#D4AF37]/30 rounded-lg w-fit">
        {(['sales', 'profit', 'products', 'orders', 'inventory'] as const).map((t) => (
          <button key={t} onClick={() => setReportTab(t)} className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize ${reportTab === t ? 'bg-[#003B2B] text-[#FFFDF7]' : 'text-[#222222]'}`}>
            {t} Reports
          </button>
        ))}
      </div>

      {reportTab === 'sales' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['Total Sales Revenue', formatMoney(summary.totalRevenue, sym)],
            ['Total Transactions', String(summary.txCount)],
            ['Total Units Sold', String(summary.productsSold)],
            ['Average Order Value', formatMoney(summary.avgOrder, sym)],
            ['Cash Sales (POS)', formatMoney(summary.cashSales, sym)],
            ['Online Sales', formatMoney(summary.onlineRevenue, sym)],
            ['Cancelled Sales', formatMoney(summary.cancelledSales, sym)],
            ['Refunds', formatMoney(summary.refundedSales, sym)],
          ].map(([label, val]) => (
            <div key={label} className="bg-white border border-[#D4AF37]/40 rounded-xl p-4">
              <p className="text-xs text-[#666666]">{label}</p>
              <p className="font-mono text-xl font-semibold text-[#003B2B] tabular-nums mt-1">{val}</p>
            </div>
          ))}
        </div>
      )}

      {reportTab === 'profit' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            ['Total Revenue', formatMoney(summary.totalRevenue, sym), 'text-[#003B2B]'],
            ['Purchase Cost (COGS)', formatMoney(summary.totalCost, sym), 'text-[#555555]'],
            ['Gross Profit', formatMoney(summary.grossProfit, sym), 'text-[#003B2B]'],
            ['Operating Expenses', formatMoney(summary.totalExpenses, sym), 'text-[#E85B16]'],
            ['Net Profit', formatMoney(summary.netProfit, sym), summary.netProfit >= 0 ? 'text-[#003B2B]' : 'text-red-700'],
          ].map(([label, val, cls]) => (
            <div key={label} className="bg-white border border-[#D4AF37]/40 rounded-xl p-4">
              <p className="text-xs text-[#666666]">{label}</p>
              <p className={`font-mono text-xl font-semibold tabular-nums mt-1 ${cls}`}>{val}</p>
            </div>
          ))}
        </div>
      )}

      {reportTab === 'products' && (
        <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4 text-right">Units Sold</th>
                <th className="py-3 px-4 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222222]/8">
              {summary.productRows.map((r, i) => (
                <tr key={i}>
                  <td className="py-3 px-4 font-medium">{r.name}</td>
                  <td className="py-3 px-4 font-mono text-right tabular-nums">{r.qty}</td>
                  <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold text-[#003B2B]">{formatMoney(r.revenue, sym)}</td>
                </tr>
              ))}
              {summary.productRows.length === 0 && (
                <tr><td colSpan={3} className="py-8 text-center text-[#666666]">No product sales in selected date range.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {reportTab === 'orders' && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            ['Online Orders', filteredOrders.length],
            ['POS Orders', filteredSales.length],
            ['Pending Online', filteredOrders.filter((o) => !['delivered', 'cancelled', 'returned'].includes(o.status)).length],
            ['Delivered Orders', filteredOrders.filter((o) => o.status === 'delivered').length],
            ['Cancelled Orders', filteredOrders.filter((o) => o.status === 'cancelled').length],
            ['Returned Orders', filteredOrders.filter((o) => o.status === 'returned').length],
          ].map(([l, v]) => (
            <div key={String(l)} className="bg-white border border-[#D4AF37]/40 rounded-xl p-4">
              <p className="text-xs text-[#666666]">{l}</p>
              <p className="font-mono text-2xl font-semibold text-[#003B2B] tabular-nums mt-1">{v}</p>
            </div>
          ))}
        </div>
      )}

      {reportTab === 'inventory' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['Total SKUs', String(products.length)],
            ['Total Units Available', String(products.reduce((s, p) => s + p.stock, 0))],
            ['Low Stock Items', String(products.filter((p) => p.stock > 0 && p.stock <= p.minStockAlert).length)],
            ['Out of Stock', String(products.filter((p) => p.stock <= 0).length)],
          ].map(([l, v]) => (
            <div key={l} className="bg-white border border-[#D4AF37]/40 rounded-xl p-4">
              <p className="text-xs text-[#666666]">{l}</p>
              <p className="font-mono text-2xl font-semibold text-[#003B2B] tabular-nums mt-1">{v}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
