import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase, BOOTSTRAP_ADMIN_EMAIL } from '../supabase';
import {
  BusinessSettings,
  WebsiteSettings,
  Category,
  Product,
  CartItem,
  StaffMember,
  StaffRole,
  PermissionKey,
  ROLE_PERMISSIONS,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_WEBSITE_SETTINGS,
} from '../types';
import {
  fetchPublicSettings,
  fetchCategories,
  fetchProducts,
} from '../services/firestoreService';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}

function toAppUser(u: SupabaseUser | null): AppUser | null {
  if (!u) return null;
  const email = u.email || '';
  const metaName =
    (u.user_metadata?.full_name as string | undefined) ||
    (u.user_metadata?.name as string | undefined) ||
    email.split('@')[0] ||
    'Staff';
  return {
    uid: u.id,
    email,
    displayName: metaName,
    emailVerified: Boolean(u.email_confirmed_at),
  };
}

interface StoreContextValue {
  authReady: boolean;
  user: AppUser | null;
  isStaff: boolean;
  isAdmin: boolean;
  staffRole: StaffRole | null;
  permissions: PermissionKey[];
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<{ needsConfirmation: boolean }>;
  resendConfirmationEmail: (email: string) => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  business: BusinessSettings;
  website: WebsiteSettings;
  categories: Category[];
  products: Product[];
  catalogLoading: boolean;
  refreshCatalog: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, variant?: string) => void;
  updateCartQty: (productId: string, quantity: number, variant?: string) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cartCount: number;
  cartSubtotal: number;
  actor: { uid: string; email: string; name: string; role: string };
  hasPermission: (key: PermissionKey) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_STORAGE_KEY = 'commerce_suite_cart_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);
  const [permissions, setPermissions] = useState<PermissionKey[]>([]);

  const [business, setBusiness] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
  const [website, setWebsite] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-color', website.accentColor || '#003B2B');
    if (website.seoTitle) {
      document.title = website.seoTitle;
    } else if (business.businessName) {
      document.title = business.businessName;
    }
  }, [website.accentColor, website.seoTitle, business.businessName]);

  const refreshSettings = useCallback(async () => {
    try {
      const s = await fetchPublicSettings();
      setBusiness(s.business);
      setWebsite(s.website);
    } catch (e) {
      console.error('Failed loading public settings:', e);
    }
  }, []);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [cats, prods] = await Promise.all([
        fetchCategories(false),
        fetchProducts(false),
      ]);
      setCategories(cats);
      setProducts(prods);
    } catch (e) {
      console.error('Failed loading catalog:', e);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
    refreshCatalog();
  }, [refreshSettings, refreshCatalog]);

  const resolveUserRole = useCallback(async (u: AppUser | null) => {
    setUser(u);
    if (!u) {
      setIsAdmin(false);
      setStaffRole(null);
      setPermissions([]);
      setAuthReady(true);
      return;
    }

    try {
      if (u.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
        setIsAdmin(true);
        setStaffRole('super_admin');
        setPermissions(ROLE_PERMISSIONS.super_admin);
        setAuthReady(true);
        return;
      }

      const [{ data: adminRow }, { data: staffRow }] = await Promise.all([
        supabase.from('admins').select('uid').eq('uid', u.uid).maybeSingle(),
        supabase.from('staff').select('*').eq('uid', u.uid).maybeSingle(),
      ]);

      if (adminRow) {
        setIsAdmin(true);
        setStaffRole('admin');
        setPermissions(ROLE_PERMISSIONS.admin);
      } else if (staffRow) {
        const member = staffRow as unknown as StaffMember;
        if (member.status === 'active') {
          setIsAdmin(member.role === 'super_admin' || member.role === 'admin');
          setStaffRole(member.role);
          setPermissions(
            Array.isArray(member.permissions) && member.permissions.length > 0
              ? member.permissions
              : ROLE_PERMISSIONS[member.role] || []
          );
        } else {
          setIsAdmin(false);
          setStaffRole(null);
          setPermissions([]);
        }
      } else {
        setIsAdmin(false);
        setStaffRole(null);
        setPermissions([]);
      }
    } catch (e) {
      console.error('Role resolution error:', e);
      setIsAdmin(false);
      setStaffRole(null);
      setPermissions([]);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      resolveUserRole(toAppUser(data.session?.user ?? null));
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      resolveUserRole(toAppUser(session?.user ?? null));
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [resolveUserRole]);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/admin` },
    });
    if (error) throw new Error(error.message);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(error.message);
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/admin`,
      },
    });
    if (error) throw new Error(error.message);
    return { needsConfirmation: !data.session };
  }, []);

  const resendConfirmationEmail = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/admin` },
    });
    if (error) throw new Error(error.message);
  }, []);

  const resetPasswordForEmail = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin`,
    });
    if (error) throw new Error(error.message);
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const addToCart = useCallback((product: Product, quantity = 1, variant?: string) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && (item.variant || '') === (variant || '')
      );
      if (idx >= 0) {
        const next = [...prev];
        const newQty = Math.min(Math.max(1, product.stock || 99), next[idx].quantity + quantity);
        next[idx] = { ...next[idx], quantity: newQty };
        return next;
      }
      return [...prev, { product, quantity: Math.max(1, quantity), variant }];
    });
    setCartOpen(true);
  }, []);

  const updateCartQty = useCallback((productId: string, quantity: number, variant?: string) => {
    if (quantity <= 0) {
      setCart((prev) =>
        prev.filter((item) => !(item.product.id === productId && (item.variant || '') === (variant || '')))
      );
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId && (item.variant || '') === (variant || '')
          ? { ...item, quantity: Math.min(Math.max(1, item.product.stock || 99), quantity) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string, variant?: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && (item.variant || '') === (variant || '')))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((s, item) => s + item.quantity, 0);
  const cartSubtotal = cart.reduce((s, item) => {
    const unit =
      item.product.discountPrice > 0 && item.product.discountPrice < item.product.salePrice
        ? item.product.discountPrice
        : item.product.salePrice;
    return s + unit * item.quantity;
  }, 0);

  const isStaff = isAdmin || staffRole !== null;
  const actor = {
    uid: user?.uid || 'guest',
    email: user?.email || 'guest',
    name: user?.displayName || user?.email || 'Staff',
    role: staffRole || 'customer',
  };

  const hasPermission = useCallback(
    (key: PermissionKey) => {
      if (isAdmin) return true;
      return permissions.includes(key);
    },
    [isAdmin, permissions]
  );

  return (
    <StoreContext.Provider
      value={{
        authReady,
        user,
        isStaff,
        isAdmin,
        staffRole,
        permissions,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resendConfirmationEmail,
        resetPasswordForEmail,
        logout,
        business,
        website,
        categories,
        products,
        catalogLoading,
        refreshCatalog,
        refreshSettings,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartOpen,
        setCartOpen,
        cartCount,
        cartSubtotal,
        actor,
        hasPermission,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
