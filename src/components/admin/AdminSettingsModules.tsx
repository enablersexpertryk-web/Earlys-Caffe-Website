import React, { useState } from 'react';
import { Trash2, Copy, Check } from 'lucide-react';
import {
  StaffMember,
  StaffRole,
  AuditLog,
  ROLE_PERMISSIONS,
  PermissionKey,
  TestimonialItem,
} from '../../types';
import {
  saveBusinessSettings,
  saveWebsiteSettings,
  saveStaffMember,
  deleteStaffMember,
} from '../../services/firestoreService';
import { useStore } from '../../context/StoreContext';
import { formatDateTime } from '../../utils/format';
import { EarlesLogo } from '../EarlesLogo';
import { useToast } from '../Toast';

// ==================== STAFF & AUDIT LOGS ====================
export const StaffModule: React.FC<{
  staff: StaffMember[];
  auditLogs: AuditLog[];
  onRefresh: () => Promise<void>;
}> = ({ staff, auditLogs, onRefresh }) => {
  const { actor } = useStore();
  const { notify } = useToast();
  const [saving, setSaving] = useState(false);
  const [staffError, setStaffError] = useState('');
  const [copiedFix, setCopiedFix] = useState(false);
  const [form, setForm] = useState({
    uid: '',
    name: '',
    email: '',
    role: 'cashier' as StaffRole,
    status: 'active' as 'active' | 'inactive',
  });

  const fixPermissionsSql = `grant usage on schema public to anon, authenticated;\ngrant all on all tables in schema public to authenticated;\ngrant all on all sequences in schema public to authenticated;\ngrant execute on function public.is_admin(), public.is_staff(), public.is_manager_or_admin() to anon, authenticated;`;

  const handleCopyFixSql = async () => {
    try {
      await navigator.clipboard.writeText(fixPermissionsSql);
      setCopiedFix(true);
      notify('SQL copied! Paste & Run in Supabase → SQL Editor.');
      window.setTimeout(() => setCopiedFix(false), 2500);
    } catch {
      notify('Select and copy the SQL command manually.', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.uid.trim() || !form.email.trim() || !form.name.trim()) return;
    setSaving(true);
    setStaffError('');
    try {
      const isExisting = staff.some((s) => s.uid === form.uid.trim());
      await saveStaffMember(
        {
          uid: form.uid.trim(),
          name: form.name,
          email: form.email,
          role: form.role,
          permissions: ROLE_PERMISSIONS[form.role] as PermissionKey[],
          status: form.status,
        },
        isExisting,
        actor
      );
      notify('Staff role saved.');
      setForm({ uid: '', name: '', email: '', role: 'cashier', status: 'active' });
      await onRefresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save staff role.';
      setStaffError(msg);
      notify(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStaff = async (uid: string) => {
    setStaffError('');
    try {
      await deleteStaffMember(uid, actor);
      notify('Staff removed.');
      await onRefresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to remove staff member.';
      setStaffError(msg);
      notify(msg, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Staff &amp; Role Management</h2>
        <p className="text-xs text-[#666666]">Assign Supabase User UIDs to Super Admin, Admin, Manager, Cashier, Inventory Manager, or Order Manager roles.</p>
      </div>

      {staffError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-800 space-y-2.5">
          <p className="font-semibold">{staffError}</p>
          {staffError.toLowerCase().includes('permission denied') && (
            <div className="space-y-2 pt-2 border-t border-red-200/70">
              <p className="text-[11px] leading-relaxed">
                Run this quick SQL once in Supabase Dashboard → <strong>SQL Editor</strong> to grant table access to signed-in users (RLS policies still protect every row):
              </p>
              <div className="flex items-start gap-2 bg-white border border-red-200 rounded-md p-2.5">
                <code className="text-[10px] font-mono text-[#003B2B] whitespace-pre-wrap break-all flex-1">
                  {fixPermissionsSql}
                </code>
                <button
                  type="button"
                  onClick={handleCopyFixSql}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold bg-[#003B2B] text-[#FFFDF7] rounded shrink-0 hover:bg-[#00291E]"
                >
                  {copiedFix ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedFix ? 'Copied' : 'Copy SQL'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <input required value={form.uid} onChange={(e) => setForm({ ...form, uid: e.target.value })} placeholder="Supabase User UID *" className="px-3 py-2 text-xs font-mono border border-[#222222]/20 rounded-lg" />
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full Name *" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email Address *" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })} className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg bg-white">
          <option value="super_admin">Super Admin</option>
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="cashier">Cashier</option>
          <option value="inventory_manager">Inventory Manager</option>
          <option value="order_manager">Order Manager</option>
        </select>
        <button type="submit" disabled={saving} className="py-2 px-4 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg disabled:opacity-60">
          {saving ? 'Saving…' : 'Save Role'}
        </button>
      </form>

      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4">Staff Member</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">UID</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {staff.map((m) => (
              <tr key={m.uid}>
                <td className="py-3 px-4">
                  <div className="font-semibold text-[#222222]">{m.name}</div>
                  <div className="text-xs text-[#666666]">{m.email}</div>
                </td>
                <td className="py-3 px-4 text-xs capitalize">{m.role.replace('_', ' ')}</td>
                <td className="py-3 px-4 font-mono text-xs text-[#666666]">{m.uid}</td>
                <td className="py-3 px-4 text-xs capitalize">{m.status}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => handleDeleteStaff(m.uid)} className="p-1.5 text-red-700 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {staff.length === 0 && (
              <tr><td colSpan={5} className="py-8 text-center text-[#666666]">Only the primary verified admin is active so far.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#222222]/10">
          <h3 className="font-serif-display text-base font-semibold text-[#003B2B]">Recent Admin Audit Log</h3>
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-[#003B2B]/5 text-left text-[#003B2B]">
              <th className="py-2.5 px-4">Time</th>
              <th className="py-2.5 px-4">Module</th>
              <th className="py-2.5 px-4">Action</th>
              <th className="py-2.5 px-4">Summary</th>
              <th className="py-2.5 px-4">Actor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {auditLogs.slice(0, 40).map((log) => (
              <tr key={log.id}>
                <td className="py-2 px-4 text-[#666666] whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                <td className="py-2 px-4 capitalize">{log.module}</td>
                <td className="py-2 px-4 font-mono">{log.action}</td>
                <td className="py-2 px-4">{log.summary}</td>
                <td className="py-2 px-4 text-[#666666]">{log.actorEmail}</td>
              </tr>
            ))}
            {auditLogs.length === 0 && (
              <tr><td colSpan={5} className="py-6 text-center text-[#666666]">Audit entries appear as staff perform actions.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== WEBSITE MANAGEMENT ====================
export const WebsiteManagementModule: React.FC = () => {
  const { website, actor, refreshSettings } = useStore();
  const { notify } = useToast();
  const [form, setForm] = useState({ ...website });
  const [testName, setTestName] = useState('');
  const [testRole, setTestRole] = useState('');
  const [testQuote, setTestQuote] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveWebsiteSettings(form, actor);
      await refreshSettings();
      notify('Website settings published live.');
    } finally {
      setSaving(false);
    }
  };

  const addTestimonial = () => {
    if (!testName.trim() || !testQuote.trim()) return;
    const item: TestimonialItem = { name: testName.trim(), role: testRole.trim(), quote: testQuote.trim() };
    setForm((prev) => ({ ...prev, testimonials: [...(prev.testimonials || []), item].slice(0, 10) }));
    setTestName('');
    setTestRole('');
    setTestQuote('');
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-4xl">
      <div>
        <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Website Management</h2>
        <p className="text-xs text-[#666666]">Control homepage banners, hero copy, About Us, testimonials, social links, and SEO without editing code.</p>
      </div>
      <div className="bg-white border border-[#D4AF37]/40 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Hero Headline</label>
            <input value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Promo Announcement Bar</label>
            <input value={form.promoBanner} onChange={(e) => setForm({ ...form, promoBanner: e.target.value })} placeholder="Optional slim top announcement" className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#444444] mb-1">Hero Subtitle</label>
            <textarea rows={2} value={form.heroSubtitle} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Hero Banner URL</label>
            <input value={form.heroImageUrl} onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })} className="w-full px-3 py-2 text-xs font-mono border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Accent Color</label>
            <input value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="w-full px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">About Us Title</label>
            <input value={form.aboutTitle} onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">About Image URL</label>
            <input value={form.aboutImageUrl} onChange={(e) => setForm({ ...form, aboutImageUrl: e.target.value })} className="w-full px-3 py-2 text-xs font-mono border border-[#222222]/20 rounded-lg" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#444444] mb-1">About Us Story</label>
            <textarea rows={3} value={form.aboutText} onChange={(e) => setForm({ ...form, aboutText: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">SEO Title</label>
            <input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">SEO Description</label>
            <input value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Instagram URL</label>
            <input value={form.socialInstagram} onChange={(e) => setForm({ ...form, socialInstagram: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Facebook URL</label>
            <input value={form.socialFacebook} onChange={(e) => setForm({ ...form, socialFacebook: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">X / Twitter URL</label>
            <input value={form.socialX} onChange={(e) => setForm({ ...form, socialX: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Footer Note</label>
            <input value={form.footerNote} onChange={(e) => setForm({ ...form, footerNote: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
        </div>

        <div className="pt-4 border-t border-[#222222]/10 space-y-3">
          <h3 className="text-sm font-semibold text-[#003B2B]">Customer Testimonials</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <input value={testName} onChange={(e) => setTestName(e.target.value)} placeholder="Customer Name" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
            <input value={testRole} onChange={(e) => setTestRole(e.target.value)} placeholder="Role / City" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
            <div className="flex gap-2">
              <input value={testQuote} onChange={(e) => setTestQuote(e.target.value)} placeholder="Quote" className="flex-1 px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
              <button type="button" onClick={addTestimonial} className="px-3 py-2 text-xs font-semibold bg-[#003B2B] text-white rounded-lg">Add</button>
            </div>
          </div>
          {(form.testimonials || []).map((t, i) => (
            <div key={i} className="flex items-center justify-between text-xs p-2.5 bg-[#FFFDF7] border border-[#D4AF37]/30 rounded-lg">
              <span><strong>{t.name}</strong>: “{t.quote}”</span>
              <button type="button" onClick={() => setForm((p) => ({ ...p, testimonials: p.testimonials.filter((_, idx) => idx !== i) }))} className="text-red-700">Remove</button>
            </div>
          ))}
        </div>

        <button type="submit" disabled={saving} className="px-6 py-2.5 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E]">
          {saving ? 'Publishing…' : 'Save & Publish Website Changes'}
        </button>
      </div>
    </form>
  );
};

// ==================== BUSINESS SETTINGS ====================
export const BusinessSettingsModule: React.FC = () => {
  const { business, actor, refreshSettings } = useStore();
  const { notify } = useToast();
  const [form, setForm] = useState({ ...business });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBusinessSettings(form, actor);
      await refreshSettings();
      notify('Business settings saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-4">
        <EarlesLogo src={form.logoUrl} size={52} />
        <div>
          <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Business Settings</h2>
          <p className="text-xs text-[#666666]">Configure Earle's Cafe identity, contact details, Google Maps pin, tax, delivery, and invoice footer.</p>
        </div>
      </div>
      <div className="bg-white border border-[#D4AF37]/40 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Business Name</label>
            <input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Tagline</label>
            <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#444444] mb-1">Logo URL</label>
            <input value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} className="w-full px-3 py-2 text-xs font-mono border border-[#222222]/20 rounded-lg" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#444444] mb-1">Official Street Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Enter store address" className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Phone Number</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+92 ..." className="w-full px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">WhatsApp Number</label>
            <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="923001234567" className="w-full px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Business Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Working Hours</label>
            <input value={form.workingHours} onChange={(e) => setForm({ ...form, workingHours: e.target.value })} placeholder="Mon–Sun, 9:00 AM – 11:00 PM" className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Google Maps Location URL</label>
            <input value={form.googleMapsUrl} onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })} className="w-full px-3 py-2 text-xs font-mono border border-[#222222]/20 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Google Maps Embed iframe URL (optional)</label>
            <input value={form.googleMapsEmbedUrl} onChange={(e) => setForm({ ...form, googleMapsEmbedUrl: e.target.value })} placeholder="https://www.google.com/maps/embed?..." className="w-full px-3 py-2 text-xs font-mono border border-[#222222]/20 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">Currency Code</label>
              <input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} className="w-full px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">Symbol</label>
              <input value={form.currencySymbol} onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })} className="w-full px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">Tax %</label>
              <input type="number" min="0" max="100" step="0.1" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} className="w-full px-2 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">Delivery Fee</label>
              <input type="number" min="0" value={form.shippingFee} onChange={(e) => setForm({ ...form, shippingFee: Number(e.target.value) })} className="w-full px-2 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">Free Above</label>
              <input type="number" min="0" value={form.freeShippingThreshold} onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })} className="w-full px-2 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#444444] mb-1">Invoice Thank-You Footer</label>
            <input value={form.invoiceFooter} onChange={(e) => setForm({ ...form, invoiceFooter: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
          <div className="md:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.codEnabled} onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })} className="accent-[#003B2B]" />
              Enable Cash on Delivery at checkout
            </label>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#444444] mb-1">Online Payment Status Note</label>
            <input value={form.onlinePaymentNote} onChange={(e) => setForm({ ...form, onlinePaymentNote: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
          </div>
        </div>

        {/* Pakistan Manual Wallet & Bank Transfer Accounts */}
        <div className="pt-4 border-t border-[#D4AF37]/30 space-y-3">
          <h3 className="font-serif-display text-base font-semibold text-[#003B2B]">Pakistan Payment Accounts (Shown at Checkout)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input value={form.jazzCashTitle || ''} onChange={(e) => setForm({ ...form, jazzCashTitle: e.target.value })} placeholder="JazzCash Account Title" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
            <input value={form.jazzCashNumber || ''} onChange={(e) => setForm({ ...form, jazzCashNumber: e.target.value })} placeholder="JazzCash Mobile Number (03XX-...)" className="px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
            <input value={form.easyPaisaTitle || ''} onChange={(e) => setForm({ ...form, easyPaisaTitle: e.target.value })} placeholder="EasyPaisa Account Title" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
            <input value={form.easyPaisaNumber || ''} onChange={(e) => setForm({ ...form, easyPaisaNumber: e.target.value })} placeholder="EasyPaisa Mobile Number (03XX-...)" className="px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
            <input value={form.bankName || ''} onChange={(e) => setForm({ ...form, bankName: e.target.value })} placeholder="Bank Name (e.g. Meezan / HBL)" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
            <input value={form.bankAccountTitle || ''} onChange={(e) => setForm({ ...form, bankAccountTitle: e.target.value })} placeholder="Bank Account Title" className="px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
            <input value={form.bankAccountNumber || ''} onChange={(e) => setForm({ ...form, bankAccountNumber: e.target.value })} placeholder="Bank Account Number" className="px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
            <input value={form.bankIban || ''} onChange={(e) => setForm({ ...form, bankIban: e.target.value })} placeholder="IBAN (PK...)" className="px-3 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
          </div>
        </div>

        {/* Promo & Coupon Codes Manager */}
        <div className="pt-4 border-t border-[#D4AF37]/30 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-display text-base font-semibold text-[#003B2B]">Promo & Coupon Codes</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  promoCodes: [
                    ...(form.promoCodes || []),
                    { code: `EARLES${(form.promoCodes || []).length + 1}`, type: 'percent', value: 10, minOrder: 1000, active: true },
                  ],
                })
              }
              className="px-3 py-1.5 text-xs font-semibold border border-[#003B2B] text-[#003B2B] rounded-lg hover:bg-[#003B2B]/5"
            >
              + Add Coupon
            </button>
          </div>
          {(form.promoCodes || []).length === 0 ? (
            <p className="text-xs text-[#666666]">No promo codes added yet.</p>
          ) : (
            <div className="space-y-2">
              {(form.promoCodes || []).map((pc, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-[#FFFDF7] border border-[#D4AF37]/35 rounded-lg p-2">
                  <input
                    value={pc.code}
                    onChange={(e) => {
                      const next = [...(form.promoCodes || [])];
                      next[idx] = { ...next[idx], code: e.target.value.toUpperCase() };
                      setForm({ ...form, promoCodes: next });
                    }}
                    placeholder="CODE"
                    className="col-span-3 px-2 py-1.5 text-xs font-mono uppercase bg-white border border-[#222222]/20 rounded"
                  />
                  <select
                    value={pc.type}
                    onChange={(e) => {
                      const next = [...(form.promoCodes || [])];
                      next[idx] = { ...next[idx], type: e.target.value as 'percent' | 'fixed' };
                      setForm({ ...form, promoCodes: next });
                    }}
                    className="col-span-2 px-2 py-1.5 text-xs bg-white border border-[#222222]/20 rounded"
                  >
                    <option value="percent">% Off</option>
                    <option value="fixed">Rs. Off</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    value={pc.value}
                    onChange={(e) => {
                      const next = [...(form.promoCodes || [])];
                      next[idx] = { ...next[idx], value: Number(e.target.value) || 0 };
                      setForm({ ...form, promoCodes: next });
                    }}
                    placeholder="Val"
                    className="col-span-2 px-2 py-1.5 text-xs font-mono bg-white border border-[#222222]/20 rounded"
                  />
                  <input
                    type="number"
                    min="0"
                    value={pc.minOrder}
                    onChange={(e) => {
                      const next = [...(form.promoCodes || [])];
                      next[idx] = { ...next[idx], minOrder: Number(e.target.value) || 0 };
                      setForm({ ...form, promoCodes: next });
                    }}
                    placeholder="Min Rs."
                    className="col-span-2 px-2 py-1.5 text-xs font-mono bg-white border border-[#222222]/20 rounded"
                  />
                  <label className="col-span-2 inline-flex items-center gap-1 text-[11px]">
                    <input
                      type="checkbox"
                      checked={pc.active}
                      onChange={(e) => {
                        const next = [...(form.promoCodes || [])];
                        next[idx] = { ...next[idx], active: e.target.checked };
                        setForm({ ...form, promoCodes: next });
                      }}
                      className="accent-[#003B2B]"
                    />
                    Active
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, promoCodes: (form.promoCodes || []).filter((_, i) => i !== idx) })
                    }
                    className="col-span-1 text-red-700 text-xs font-bold hover:underline"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={saving} className="px-6 py-2.5 bg-[#003B2B] text-[#FFFDF7] text-sm font-semibold rounded-lg hover:bg-[#00291E]">
          {saving ? 'Saving…' : 'Save Business Settings'}
        </button>
      </div>
    </form>
  );
};
