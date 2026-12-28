import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Sale, Order, Product, Customer, Expense } from '../../types';
import { formatMoney, toDateObj } from '../../utils/format';

interface DashboardOverviewProps {
  sales: Sale[];
  orders: Order[];
  products: Product[];
  productCosts: Record<string, number>;
  customers: Customer[];
  expenses: Expense[];
  currencySymbol: string;
  onNavigate: (tab: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  sales,
  orders,
  products,
  productCosts,
  customers,
  expenses,
  currencySymbol,
  onNavigate,
}) => {
  const metrics = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - 6);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let salesToday = 0;
    let salesWeek = 0;
    let salesMonth = 0;
    let grossProfit = 0;
    let totalRevenue = 0;

    const validSales = sales.filter((s) => s.status === 'completed');
    validSales.forEach((s) => {
      const d = toDateObj(s.createdAt);
      const amt = Number(s.grandTotal) || 0;
      totalRevenue += amt;
      grossProfit += Number(s.grossProfit) || 0;
      if (!d) return;
      if (d >= startOfToday) salesToday += amt;
      if (d >= startOfWeek) salesWeek += amt;
      if (d >= startOfMonth) salesMonth += amt;
    });

    const deliveredOrders = orders.filter((o) => o.status === 'delivered');
    deliveredOrders.forEach((o) => {
      const d = toDateObj(o.createdAt);
      const amt = Number(o.grandTotal) || 0;
      totalRevenue += amt;
      if (!d) return;
      if (d >= startOfToday) salesToday += amt;
      if (d >= startOfWeek) salesWeek += amt;
      if (d >= startOfMonth) salesMonth += amt;
    });

    const pendingOrders = orders.filter((o) =>
      ['new_order', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery'].includes(o.status)
    ).length;

    const inventoryValue = products.reduce((sum, p) => {
      const unitCost = productCosts[p.id] ?? 0;
      return sum + (Number(p.stock) || 0) * unitCost;
    }, 0);

    const lowStockProducts = products.filter((p) => p.stock <= (p.minStockAlert || 0)).length;
    const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const netProfit = grossProfit - totalExpenses;

    // 7-day trend chart
    const dailyMap = new Map<string, { label: string; pos: number; online: number }>();
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(startOfToday);
      dt.setDate(dt.getDate() - i);
      const key = dt.toISOString().slice(0, 10);
      dailyMap.set(key, {
        label: dt.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric' }),
        pos: 0,
        online: 0,
      });
    }
    validSales.forEach((s) => {
      const d = toDateObj(s.createdAt);
      if (!d) return;
      const key = d.toISOString().slice(0, 10);
      const bucket = dailyMap.get(key);
      if (bucket) bucket.pos += Number(s.grandTotal) || 0;
    });
    orders
      .filter((o) => o.status !== 'cancelled' && o.status !== 'returned')
      .forEach((o) => {
        const d = toDateObj(o.createdAt);
        if (!d) return;
        const key = d.toISOString().slice(0, 10);
        const bucket = dailyMap.get(key);
        if (bucket) bucket.online += Number(o.grandTotal) || 0;
      });

    return {
      salesToday,
      salesWeek,
      salesMonth,
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      deliveredCount: deliveredOrders.length,
      totalProducts: products.length,
      totalCustomers: customers.length,
      inventoryValue,
      lowStockProducts,
      totalExpenses,
      grossProfit,
      netProfit,
      chartData: Array.from(dailyMap.values()),
    };
  }, [sales, orders, products, productCosts, customers, expenses]);

  const kpis = [
    { label: 'Sales Today', value: formatMoney(metrics.salesToday, currencySymbol), tab: 'sales' },
    { label: 'Sales This Week', value: formatMoney(metrics.salesWeek, currencySymbol), tab: 'sales' },
    { label: 'Sales This Month', value: formatMoney(metrics.salesMonth, currencySymbol), tab: 'reports' },
    { label: 'Online Orders', value: String(metrics.totalOrders), tab: 'orders' },
    { label: 'Pending Orders', value: String(metrics.pendingOrders), tab: 'orders', highlight: metrics.pendingOrders > 0 },
    { label: 'Delivered Orders', value: String(metrics.deliveredCount), tab: 'orders' },
    { label: 'Total Products', value: String(metrics.totalProducts), tab: 'products' },
    { label: 'Total Customers', value: String(metrics.totalCustomers), tab: 'customers' },
    { label: 'Inventory Value (Cost)', value: formatMoney(metrics.inventoryValue, currencySymbol), tab: 'inventory' },
    { label: 'Low Stock Items', value: String(metrics.lowStockProducts), tab: 'inventory', highlight: metrics.lowStockProducts > 0 },
    { label: 'Total Expenses', value: formatMoney(metrics.totalExpenses, currencySymbol), tab: 'expenses' },
    { label: 'POS Gross Profit', value: formatMoney(metrics.grossProfit, currencySymbol), tab: 'reports' },
    { label: 'Estimated Net Profit', value: formatMoney(metrics.netProfit, currencySymbol), tab: 'reports' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">
            Business Overview
          </h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Live metrics calculated directly from Firestore records.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onNavigate('pos')}
            className="px-4 py-2 text-xs font-semibold bg-[#E85B16] text-white rounded-lg hover:bg-[#cf4e11]"
          >
            Open POS Billing
          </button>
          <button
            onClick={() => onNavigate('products')}
            className="px-4 py-2 text-xs font-semibold bg-[#003B2B] text-[#FFFDF7] rounded-lg hover:bg-[#00291E]"
          >
            Manage Catalog
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {kpis.map((item) => (
          <button
            key={item.label}
            onClick={() => onNavigate(item.tab)}
            className="text-left bg-white border border-[#D4AF37]/40 rounded-xl p-4 hover:border-[#003B2B] transition-colors"
          >
            <p className="text-[11px] font-medium text-[#666666]">{item.label}</p>
            <p
              className={`font-mono text-lg font-semibold tabular-nums mt-1.5 ${
                item.highlight ? 'text-[#E85B16]' : 'text-[#003B2B]'
              }`}
            >
              {item.value}
            </p>
          </button>
        ))}
      </div>

      {/* 7-Day Revenue Chart */}
      <div className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif-display text-lg font-semibold text-[#003B2B]">
              7-Day Sales Breakdown
            </h3>
            <p className="text-xs text-[#666666]">POS billing vs Online storefront orders</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#555555]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#003B2B]" /> POS
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#E85B16]" /> Online
            </span>
          </div>
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#555555' }} />
              <YAxis tick={{ fontSize: 11, fill: '#555555' }} />
              <Tooltip
                formatter={(v) => formatMoney(Number(v) || 0, currencySymbol)}
                contentStyle={{
                  borderRadius: 8,
                  border: '1px solid #D4AF37',
                  fontSize: 12,
                }}
              />
              <Bar dataKey="pos" name="POS Sales" fill="#003B2B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="online" name="Online Orders" fill="#E85B16" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Low Stock Watchlist */}
      {metrics.lowStockProducts > 0 && (
        <div className="bg-white border border-[#E85B16]/40 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-display text-base font-semibold text-[#E85B16]">
              Low Stock &amp; Out-of-Stock Alerts
            </h3>
            <button onClick={() => onNavigate('inventory')} className="text-xs font-medium text-[#003B2B] hover:underline">
              Open Inventory
            </button>
          </div>
          <div className="divide-y divide-[#222222]/8 text-sm">
            {products
              .filter((p) => p.stock <= (p.minStockAlert || 0))
              .slice(0, 6)
              .map((p) => (
                <div key={p.id} className="py-2 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-[#222222]">{p.name}</p>
                    <p className="text-xs text-[#666666]">{p.sku} · Alert below {p.minStockAlert}</p>
                  </div>
                  <span className="font-mono font-semibold text-[#E85B16] tabular-nums">
                    {p.stock} left
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
