import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  ScanBarcode,
  Package,
  Tags,
  Boxes,
  ShoppingCart,
  Factory,
  ClipboardList,
  Truck,
  Users,
  Receipt,
  Wallet,
  BarChart3,
  ShieldCheck,
  Globe,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  RefreshCw,
  Eye,
  EyeOff,
  Copy,
  Check,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  PermissionKey,
  Product,
  Category,
  StockMovement,
  Supplier,
  Purchase,
  Customer,
  Sale,
  Order,
  Shipment,
  Expense,
  StaffMember,
  AuditLog,
} from '../types';
import {
  fetchCategories,
  fetchProducts,
  fetchProductCosts,
  fetchTableList,
  subscribeCollection,
} from '../services/firestoreService';
import { BOOTSTRAP_ADMIN_EMAIL } from '../supabase';
import { useToast } from './Toast';
import { EarlesLogo } from './EarlesLogo';
import { DashboardOverview } from './admin/DashboardOverview';
import { POSView } from './POSView';
import { ProductsModule, CategoriesModule, InventoryModule } from './admin/CatalogModules';
import {
  SuppliersModule,
  PurchasesModule,
  OrdersModule,
  ShippingModule,
  CustomersModule,
  SalesModule,
} from './admin/OperationsModules';
import { ExpensesModule, ReportsModule } from './admin/ReportsAndFinance';
import {
  StaffModule,
  WebsiteManagementModule,
  BusinessSettingsModule,
} from './admin/AdminSettingsModules';

interface AdminPortalProps {
  onBackToStore: () => void;
}

const SIDEBAR_ITEMS: { key: PermissionKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'pos', label: 'POS Billing', icon: ScanBarcode },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'categories', label: 'Categories', icon: Tags },
  { key: 'inventory', label: 'Inventory', icon: Boxes },
  { key: 'purchases', label: 'Purchases', icon: ShoppingCart },
  { key: 'suppliers', label: 'Suppliers', icon: Factory },
  { key: 'orders', label: 'Online Orders', icon: ClipboardList },
  { key: 'shipping', label: 'Shipping', icon: Truck },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'sales', label: 'Sales', icon: Receipt },
  { key: 'expenses', label: 'Expenses', icon: Wallet },
  { key: 'reports', label: 'Reports', icon: BarChart3 },
  { key: 'staff', label: 'Staff Management', icon: ShieldCheck },
  { key: 'website', label: 'Website Management', icon: Globe },
  { key: 'settings', label: 'Business Settings', icon: Settings },
];

export const AdminPortal: React.FC<AdminPortalProps> = ({ onBackToStore }) => {
  const {
    authReady,
    user,
    isStaff,
    isAdmin,
    staffRole,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resendConfirmationEmail,
    resetPasswordForEmail,
    logout,
    business,
    hasPermission,
  } = useStore();
  const { notify } = useToast();

  const [activeTab, setActiveTab] = useState<PermissionKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [loginEmail, setLoginEmail] = useState(() => {
    try {
      return localStorage.getItem('earles_last_admin_email') || BOOTSTRAP_ADMIN_EMAIL;
    } catch {
      return BOOTSTRAP_ADMIN_EMAIL;
    }
  });
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginName, setLoginName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [copiedSql, setCopiedSql] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const [products, setProducts] = useState<Product[]>([]);
  const [productCosts, setProductCosts] = useState<Record<string, number>>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const safeFetchList = useCallback(async <T,>(colName: string, allowed: boolean, max = 150): Promise<T[]> => {
    if (!allowed) return [];
    return fetchTableList<T>(colName, max);
  }, []);

  const loadAll = useCallback(async () => {
    if (!isStaff) return;
    setLoading(true);
    try {
      const [prods, costs, cats, movs, sups, purs, custs, sls, ships, exps, stf, logs] =
        await Promise.all([
          fetchProducts(true),
          fetchProductCosts(),
          fetchCategories(true),
          safeFetchList<StockMovement>('stockMovements', true, 120),
          safeFetchList<Supplier>('suppliers', hasPermission('suppliers'), 100),
          safeFetchList<Purchase>('purchases', hasPermission('purchases'), 100),
          safeFetchList<Customer>('customers', hasPermission('customers'), 150),
          safeFetchList<Sale>('sales', hasPermission('sales') || hasPermission('pos'), 150),
          safeFetchList<Shipment>('shipments', hasPermission('shipping'), 120),
          safeFetchList<Expense>('expenses', hasPermission('expenses') || hasPermission('reports'), 120),
          safeFetchList<StaffMember>('staff', hasPermission('staff'), 60),
          safeFetchList<AuditLog>('auditLogs', isAdmin, 80),
        ]);
      setProducts(prods);
      setProductCosts(costs);
      setCategories(cats);
      setMovements(movs);
      setSuppliers(sups);
      setPurchases(purs);
      setCustomers(custs);
      setSales(sls);
      setShipments(ships);
      setExpenses(exps);
      setStaff(stf);
      setAuditLogs(logs);
    } catch (e) {
      console.error('Admin load error:', e);
    } finally {
      setLoading(false);
    }
  }, [isStaff, isAdmin, hasPermission, safeFetchList]);

  useEffect(() => {
    if (!authReady || !isStaff) return;
    loadAll();
  }, [authReady, isStaff, loadAll]);

  // Live subscription to online orders so new storefront orders appear automatically
  useEffect(() => {
    if (!authReady || !isStaff || !hasPermission('orders')) return;
    const unsub = subscribeCollection<Order>('orders', (items) => {
      setOrders(items);
    }, 150);
    return unsub;
  }, [authReady, isStaff, hasPermission]);

  // Countdown timer when Supabase rate-limits confirmation/reset emails
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7]">
        <div className="flex flex-col items-center gap-3">
          <EarlesLogo src={business.logoUrl} size={64} />
          <p className="text-sm text-[#003B2B]">Loading Earle's Cafe Admin…</p>
        </div>
      </div>
    );
  }

  // Branded Earle's Cafe Supabase Login Screen
  if (!user) {
    const lowerErr = authError.toLowerCase();
    const isEmailUnconfirmed = lowerErr.includes('email not confirmed');
    const isRateLimited =
      lowerErr.includes('only request this after') || lowerErr.includes('rate limit');
    const showConfirmHelper = isEmailUnconfirmed || isRateLimited;
    const normalizedEmail = loginEmail.trim().toLowerCase();
    const safeSqlEmail = (normalizedEmail || BOOTSTRAP_ADMIN_EMAIL).replace(/'/g, "''");
    const confirmSql = `UPDATE auth.users SET email_confirmed_at = now() WHERE email = '${safeSqlEmail}';`;
    const isLikelyAdminTypo =
      normalizedEmail.startsWith('enablersexp') &&
      normalizedEmail.endsWith('@gmail.com') &&
      normalizedEmail !== BOOTSTRAP_ADMIN_EMAIL;

    const applyRateLimitIfPresent = (msg: string) => {
      const m = msg.match(/after\s+(\d+)\s*seconds?/i);
      if (m) {
        setCooldown(Math.max(1, Number(m[1])));
      } else if (msg.toLowerCase().includes('rate limit')) {
        setCooldown(60);
      }
    };

    const handleEmailSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError('');
      setAuthNotice('');
      setAuthBusy(true);
      try {
        try {
          localStorage.setItem('earles_last_admin_email', loginEmail.trim());
        } catch {
          // ignore storage quota errors
        }
        if (authMode === 'login') {
          await signInWithEmail(loginEmail, loginPassword);
          notify('Signed in successfully.');
        } else {
          const res = await signUpWithEmail(loginEmail, loginPassword, loginName);
          if (res.needsConfirmation) {
            setCooldown(60);
            setAuthNotice('Account created. Confirm the user using the email link OR run the 1-line SQL below in Supabase Dashboard → SQL Editor, then sign in.');
            notify('Account created! Confirm email to sign in.');
            setAuthMode('login');
          } else {
            notify('Account created and signed in.');
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Authentication failed.';
        applyRateLimitIfPresent(msg);
        setAuthError(msg);
      } finally {
        setAuthBusy(false);
      }
    };

    const handleResendConfirmation = async () => {
      if (!loginEmail.trim() || cooldown > 0) return;
      setResendBusy(true);
      setAuthError('');
      setAuthNotice('');
      try {
        await resendConfirmationEmail(loginEmail);
        setCooldown(60);
        setAuthNotice(`Confirmation email sent to ${loginEmail.trim()}. Check inbox and spam.`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to resend confirmation email.';
        applyRateLimitIfPresent(msg);
        setAuthError(msg);
      } finally {
        setResendBusy(false);
      }
    };

    const handleForgotPassword = async () => {
      if (!loginEmail.trim()) {
        setAuthError('Please enter your email address first.');
        return;
      }
      if (cooldown > 0) return;
      setResetBusy(true);
      setAuthError('');
      setAuthNotice('');
      try {
        await resetPasswordForEmail(loginEmail);
        setCooldown(60);
        setAuthNotice(`Password reset link sent to ${loginEmail.trim()}.`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to send password reset email.';
        applyRateLimitIfPresent(msg);
        setAuthError(msg);
      } finally {
        setResetBusy(false);
      }
    };

    const handleCopyConfirmSql = async () => {
      try {
        await navigator.clipboard.writeText(confirmSql);
        setCopiedSql(true);
        notify('SQL copied! Paste & Run in Supabase → SQL Editor.');
        window.setTimeout(() => setCopiedSql(false), 2500);
      } catch {
        notify('Select and copy the SQL command manually.', 'error');
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#003B2B] p-6">
        <div className="max-w-md w-full bg-[#FFFDF7] border-2 border-[#D4AF37] rounded-2xl p-8 space-y-5 shadow-2xl">
          <div className="flex flex-col items-center text-center space-y-3">
            <EarlesLogo src={business.logoUrl} size={88} className="shadow-md" />
            <div>
              <h1 className="font-serif-display text-3xl font-semibold text-[#003B2B]">
                {business.businessName || "Earle's Cafe"}
              </h1>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#E85B16] mt-1">
                Bakers · Sweets · Cafe
              </p>
              <p className="text-xs text-[#666666] mt-1">{business.tagline || 'The Taste You Desire'}</p>
            </div>
          </div>

          <form onSubmit={handleEmailSubmit} className="pt-3 space-y-3 border-t border-[#D4AF37]/35">
            <div className="flex rounded-lg bg-[#003B2B]/5 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthError(''); }}
                className={`flex-1 py-1.5 rounded-md ${authMode === 'login' ? 'bg-[#003B2B] text-[#FFFDF7]' : 'text-[#003B2B]'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('signup'); setAuthError(''); }}
                className={`flex-1 py-1.5 rounded-md ${authMode === 'signup' ? 'bg-[#003B2B] text-[#FFFDF7]' : 'text-[#003B2B]'}`}
              >
                Create Account
              </button>
            </div>

            {authMode === 'signup' && (
              <input
                required
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#222222]/20 rounded-lg focus:outline-none focus:border-[#003B2B]"
              />
            )}
            <input
              required
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Email address"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#222222]/20 rounded-lg focus:outline-none focus:border-[#003B2B]"
            />
            <div className="space-y-1.5">
              <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  minLength={6}
                  autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Password (min 6 characters)"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-[#222222]/20 rounded-lg focus:outline-none focus:border-[#003B2B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#666666] hover:text-[#003B2B]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {authMode === 'login' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={resetBusy || cooldown > 0}
                    onClick={handleForgotPassword}
                    className="text-[11px] font-medium text-[#003B2B]/80 hover:text-[#003B2B] hover:underline disabled:opacity-50"
                  >
                    {resetBusy
                      ? 'Sending reset link…'
                      : cooldown > 0
                        ? `Wait ${cooldown}s`
                        : 'Forgot password?'}
                  </button>
                </div>
              )}
            </div>

            {isLikelyAdminTypo && (
              <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span>
                  Did you mean <strong>{BOOTSTRAP_ADMIN_EMAIL}</strong>?
                </span>
                <button
                  type="button"
                  onClick={() => setLoginEmail(BOOTSTRAP_ADMIN_EMAIL)}
                  className="font-semibold underline text-[#003B2B] shrink-0"
                >
                  Fix email
                </button>
              </div>
            )}

            {authNotice && (
              <p className="text-xs text-[#003B2B] bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 leading-relaxed">
                {authNotice}
              </p>
            )}

            {authError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 space-y-2">
                <p className="font-semibold">
                  {isRateLimited
                    ? `Email limit reached — please wait ${cooldown > 0 ? `${cooldown}s` : 'a moment'} before sending another email.`
                    : authError}
                </p>
                {showConfirmHelper && (
                  <div className="space-y-2 pt-1 border-t border-red-200/70">
                    <p className="text-[11px] text-red-800/90 leading-relaxed">
                      <strong>Fastest fix (no email wait):</strong> Run this 1 line in Supabase Dashboard → <strong>SQL Editor</strong> to confirm your account immediately, then click <strong>Sign In to Admin</strong>:
                    </p>
                    <div className="flex items-start gap-2 bg-white border border-red-200 rounded-md p-2">
                      <code className="text-[10px] font-mono text-[#003B2B] break-all flex-1 leading-snug">
                        {confirmSql}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyConfirmSql}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold bg-[#003B2B] text-[#FFFDF7] rounded shrink-0 hover:bg-[#00291E]"
                      >
                        {copiedSql ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedSql ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={resendBusy || cooldown > 0}
                      onClick={handleResendConfirmation}
                      className="inline-flex items-center px-2.5 py-1 text-[11px] font-semibold bg-white border border-red-300 text-red-800 rounded-md hover:bg-red-100/60 disabled:opacity-55"
                    >
                      {resendBusy
                        ? 'Sending…'
                        : cooldown > 0
                          ? `Resend Email (${cooldown}s)`
                          : 'Resend Confirmation Email'}
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy || (authMode === 'signup' && cooldown > 0)}
              className="w-full py-2.5 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E] disabled:opacity-60 transition-colors"
            >
              {authBusy
                ? 'Please wait…'
                : authMode === 'login'
                  ? 'Sign In to Admin'
                  : cooldown > 0
                    ? `Create Account (${cooldown}s)`
                    : 'Create Admin Account'}
            </button>

            <button
              type="button"
              onClick={async () => {
                setAuthError('');
                try {
                  await signInWithGoogle();
                } catch (err) {
                  setAuthError(err instanceof Error ? err.message : 'Google sign-in not enabled in Supabase.');
                }
              }}
              className="w-full py-2.5 px-4 border border-[#003B2B]/40 text-[#003B2B] text-xs font-semibold rounded-lg hover:bg-[#003B2B]/5 transition-colors"
            >
              Continue with Google (OAuth)
            </button>

            <button
              type="button"
              onClick={onBackToStore}
              className="w-full py-2 px-4 text-xs font-medium text-[#003B2B] hover:underline"
            >
              ← Return to Public Storefront
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Signed in, but not assigned a staff role
  if (!isStaff) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7] p-6">
        <div className="max-w-md w-full bg-white border border-[#D4AF37] rounded-xl p-8 text-center space-y-4">
          <EarlesLogo src={business.logoUrl} size={72} className="mx-auto" />
          <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Staff Access Required</h2>
          <p className="text-sm text-[#555555]">
            You are signed in as <strong>{user.email}</strong>, which is not yet assigned a staff role in {business.businessName || "Earle's Cafe"}.
          </p>
          <p className="text-xs font-mono bg-[#003B2B]/5 p-2.5 rounded-lg text-[#003B2B] break-all">
            UID: {user.uid}
          </p>
          <p className="text-xs text-[#666666]">
            Share this UID with a Super Admin to grant role access under Staff Management.
          </p>
          <div className="flex gap-2 pt-2">
            <button onClick={onBackToStore} className="flex-1 py-2.5 text-sm border border-[#003B2B] text-[#003B2B] rounded-lg">
              Storefront
            </button>
            <button onClick={() => logout()} className="flex-1 py-2.5 text-sm bg-[#003B2B] text-[#FFFDF7] rounded-lg">
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const allowedNav = SIDEBAR_ITEMS.filter((item) => hasPermission(item.key));

  return (
    <div className="min-h-screen flex bg-[#FFFDF7] text-[#222222]">
      {/* Desktop Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#003B2B] text-[#FFFDF7] border-r border-[#D4AF37]/40 flex flex-col transform transition-transform lg:translate-x-0 lg:static ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-5 py-4 border-b border-[#D4AF37]/30 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <EarlesLogo src={business.logoUrl} size={40} />
            <div className="min-w-0">
              <p className="font-serif-display text-base font-semibold truncate">{business.businessName || "Earle's Cafe"}</p>
              <p className="text-[10px] tracking-[0.14em] uppercase text-[#D4AF37] truncate">
                {staffRole?.replace('_', ' ')}
              </p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-[#FFFDF7]/80">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#D4AF37] text-[#003B2B] font-semibold'
                    : 'text-[#FFFDF7]/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#D4AF37]/30 space-y-1">
          <button
            onClick={onBackToStore}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs font-medium text-[#D4AF37] hover:bg-white/10 rounded-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            View Public Website
          </button>
          <button
            onClick={async () => {
              await logout();
              onBackToStore();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs font-medium text-[#FFFDF7]/80 hover:bg-white/10 rounded-lg"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#D4AF37]/40 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-[#003B2B]">
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm font-medium text-[#003B2B] truncate">
              {SIDEBAR_ITEMS.find((i) => i.key === activeTab)?.label || 'Dashboard'}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={loadAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D4AF37]/60 rounded-lg hover:border-[#003B2B] text-[#003B2B]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <span className="hidden sm:inline text-xs text-[#666666] truncate max-w-[180px]">{user.email}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardOverview
              sales={sales}
              orders={orders}
              products={products}
              productCosts={productCosts}
              customers={customers}
              expenses={expenses}
              currencySymbol={business.currencySymbol || 'Rs.'}
              onNavigate={(tab) => setActiveTab(tab as PermissionKey)}
            />
          )}
          {activeTab === 'pos' && (
            <POSView products={products} customers={customers} sales={sales} onRefresh={loadAll} />
          )}
          {activeTab === 'products' && (
            <ProductsModule products={products} productCosts={productCosts} categories={categories} onRefresh={loadAll} />
          )}
          {activeTab === 'categories' && (
            <CategoriesModule categories={categories} onRefresh={loadAll} />
          )}
          {activeTab === 'inventory' && (
            <InventoryModule products={products} productCosts={productCosts} movements={movements} onRefresh={loadAll} />
          )}
          {activeTab === 'suppliers' && (
            <SuppliersModule suppliers={suppliers} onRefresh={loadAll} />
          )}
          {activeTab === 'purchases' && (
            <PurchasesModule purchases={purchases} suppliers={suppliers} products={products} onRefresh={loadAll} />
          )}
          {activeTab === 'orders' && (
            <OrdersModule orders={orders} shipments={shipments} onRefresh={loadAll} />
          )}
          {activeTab === 'shipping' && (
            <ShippingModule orders={orders} shipments={shipments} onRefresh={loadAll} />
          )}
          {activeTab === 'customers' && (
            <CustomersModule customers={customers} onRefresh={loadAll} />
          )}
          {activeTab === 'sales' && (
            <SalesModule sales={sales} onRefresh={loadAll} />
          )}
          {activeTab === 'expenses' && (
            <ExpensesModule expenses={expenses} onRefresh={loadAll} />
          )}
          {activeTab === 'reports' && (
            <ReportsModule sales={sales} orders={orders} products={products} productCosts={productCosts} expenses={expenses} />
          )}
          {activeTab === 'staff' && (
            <StaffModule staff={staff} auditLogs={auditLogs} onRefresh={loadAll} />
          )}
          {activeTab === 'website' && <WebsiteManagementModule />}
          {activeTab === 'settings' && <BusinessSettingsModule />}
        </main>
      </div>
    </div>
  );
};
