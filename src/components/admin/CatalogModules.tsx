import React, { useMemo, useState, useRef } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Upload,
  Download,
  ArrowUpDown,
  X,
} from 'lucide-react';
import {
  Product,
  Category,
  StockMovement,
  EARLES_DEFAULT_CATEGORIES,
} from '../../types';
import {
  saveProduct,
  deleteProduct,
  saveCategory,
  deleteCategory,
  seedEarlesDefaultCategories,
  adjustProductStock,
  bulkUpdateStock,
  uploadStoreAsset,
} from '../../services/firestoreService';
import { useStore } from '../../context/StoreContext';
import { formatMoney, formatDateTime, slugify } from '../../utils/format';
import { exportToExcel, exportToCSV, parseSpreadsheetFile } from '../../utils/exportData';
import { SafeImage } from '../SafeImage';
import { useToast } from '../Toast';

// ==================== PRODUCTS MODULE ====================
interface ProductsModuleProps {
  products: Product[];
  productCosts: Record<string, number>;
  categories: Category[];
  onRefresh: () => Promise<void>;
}

export const ProductsModule: React.FC<ProductsModuleProps> = ({
  products,
  productCosts,
  categories,
  onRefresh,
}) => {
  const { business, actor, refreshCatalog } = useStore();
  const { notify } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    barcode: '',
    description: '',
    imageUrlsText: '',
    categoryId: '',
    categoryName: '',
    subcategory: '',
    brand: "Earle's Cafe",
    purchasePrice: 0,
    salePrice: 0,
    discountPrice: 0,
    stock: 0,
    minStockAlert: 5,
    weight: '',
    status: 'active' as 'active' | 'inactive',
    featured: false,
    isNewArrival: false,
    isBestSeller: false,
    variantsText: '',
  });

  const sym = business.currencySymbol || 'Rs.';

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      sku: `EC-${Math.floor(1000 + Math.random() * 9000)}`,
      barcode: '',
      description: '',
      imageUrlsText: '',
      categoryId: categories[0]?.id || '',
      categoryName: categories[0]?.name || '',
      subcategory: '',
      brand: "Earle's Cafe",
      purchasePrice: 0,
      salePrice: 0,
      discountPrice: 0,
      stock: 0,
      minStockAlert: 5,
      weight: '',
      status: 'active',
      featured: false,
      isNewArrival: true,
      isBestSeller: false,
      variantsText: '',
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      sku: p.sku,
      barcode: p.barcode || '',
      description: p.description || '',
      imageUrlsText: (p.images || []).join('\n'),
      categoryId: p.categoryId || '',
      categoryName: p.categoryName || '',
      subcategory: p.subcategory || '',
      brand: p.brand || "Earle's Cafe",
      purchasePrice: productCosts[p.id] ?? 0,
      salePrice: p.salePrice,
      discountPrice: p.discountPrice || 0,
      stock: p.stock,
      minStockAlert: p.minStockAlert,
      weight: p.weight || '',
      status: p.status,
      featured: Boolean(p.featured),
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      variantsText: (p.variants || []).map((v) => `${v.label}:${v.value}`).join(', '),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files).slice(0, 5)) {
        const url = await uploadStoreAsset(file, 'products');
        urls.push(url);
      }
      setForm((prev) => ({
        ...prev,
        imageUrlsText: [prev.imageUrlsText.trim(), ...urls].filter(Boolean).join('\n'),
      }));
      notify(`Uploaded ${urls.length} image(s).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image upload failed (check Firebase Storage rules).', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) {
      notify('Product name and SKU are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const cat = categories.find((c) => c.id === form.categoryId);
      const variants = form.variantsText
        .split(',')
        .map((pair) => pair.trim())
        .filter((pair) => pair.includes(':'))
        .map((pair) => {
          const [label, ...rest] = pair.split(':');
          return { label: label.trim(), value: rest.join(':').trim() };
        });

      await saveProduct(
        {
          name: form.name,
          sku: form.sku,
          barcode: form.barcode,
          description: form.description,
          images: form.imageUrlsText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          categoryId: form.categoryId,
          categoryName: cat?.name || form.categoryName,
          subcategory: form.subcategory,
          brand: form.brand,
          salePrice: Number(form.salePrice) || 0,
          discountPrice: Number(form.discountPrice) || 0,
          stock: Number(form.stock) || 0,
          minStockAlert: Number(form.minStockAlert) || 0,
          weight: form.weight,
          variants,
          status: form.status,
          featured: form.featured,
          isNewArrival: form.isNewArrival,
          isBestSeller: form.isBestSeller,
        },
        Number(form.purchasePrice) || 0,
        editing?.id || null,
        actor
      );
      setModalOpen(false);
      notify(editing ? 'Product updated.' : 'Product created.');
      await Promise.all([onRefresh(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleImportSpreadsheet = async (file: File | undefined) => {
    if (!file) return;
    try {
      const rows = await parseSpreadsheetFile(file);
      let imported = 0;
      for (const row of rows.slice(0, 50)) {
        const name = String(row.name || row.Name || '').trim();
        const sku = String(row.sku || row.SKU || `EC-${Math.floor(1000 + Math.random() * 9000)}`).trim();
        if (!name) continue;
        const catName = String(row.category || row.Category || '').trim();
        const cat = categories.find((c) => c.name.toLowerCase() === catName.toLowerCase());
        await saveProduct(
          {
            name,
            sku,
            barcode: String(row.barcode || row.Barcode || ''),
            description: String(row.description || row.Description || ''),
            images: [],
            categoryId: cat?.id || '',
            categoryName: cat?.name || catName,
            subcategory: '',
            brand: String(row.brand || row.Brand || "Earle's Cafe"),
            salePrice: Number(row.salePrice || row.SalePrice || row.Price || 0),
            discountPrice: Number(row.discountPrice || 0),
            stock: Number(row.stock || row.Stock || 0),
            minStockAlert: Number(row.minStockAlert || 5),
            weight: String(row.weight || ''),
            variants: [],
            status: 'active',
            featured: false,
            isNewArrival: false,
            isBestSeller: false,
          },
          Number(row.purchasePrice || row.PurchasePrice || row.Cost || 0),
          null,
          actor
        );
        imported++;
      }
      notify(`Imported ${imported} product(s).`);
      await Promise.all([onRefresh(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Import failed.', 'error');
    }
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryName !== catFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode || '').toLowerCase().includes(q)
      );
    });
  }, [products, catFilter, search]);

  const exportRows = () =>
    filtered.map((p) => ({
      Name: p.name,
      SKU: p.sku,
      Barcode: p.barcode || '',
      Category: p.categoryName || '',
      PurchasePrice: productCosts[p.id] ?? 0,
      SalePrice: p.salePrice,
      DiscountPrice: p.discountPrice || 0,
      Stock: p.stock,
      MinAlert: p.minStockAlert,
      Status: p.status,
    }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Products Catalog</h2>
          <p className="text-xs text-[#666666]">Manage pricing, barcodes, variants, stock, and private purchase costs.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => handleImportSpreadsheet(e.target.files?.[0])}
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D4AF37]/60 bg-white rounded-lg hover:border-[#003B2B]"
          >
            <Upload className="w-3.5 h-3.5" /> Import CSV/Excel
          </button>
          <button
            onClick={() => exportToExcel(exportRows(), 'earles-cafe-products', 'Products')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D4AF37]/60 bg-white rounded-lg hover:border-[#003B2B]"
          >
            <Download className="w-3.5 h-3.5" /> Excel
          </button>
          <button
            onClick={() => exportToCSV(exportRows(), 'earles-cafe-products')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D4AF37]/60 bg-white rounded-lg hover:border-[#003B2B]"
          >
            CSV
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#003B2B] text-[#FFFDF7] rounded-lg hover:bg-[#00291E]"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#003B2B]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, or barcode…"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D4AF37]/50 rounded-lg"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-white border border-[#D4AF37]/50 rounded-lg"
        >
          <option value="all">All Categories</option>
          {Array.from(new Set(products.map((p) => p.categoryName).filter(Boolean))).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4 font-medium">Product</th>
              <th className="py-3 px-4 font-medium">SKU / Barcode</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium text-right">Cost</th>
              <th className="py-3 px-4 font-medium text-right">Sale Price</th>
              <th className="py-3 px-4 font-medium text-right">Stock</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#FFFDF7]">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md overflow-hidden border border-[#D4AF37]/30 shrink-0">
                      <SafeImage src={p.images?.[0]} alt={p.name} categoryName={p.categoryName} sku={p.sku} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#222222] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#666666]">
                        {[p.featured ? 'Featured' : '', p.isNewArrival ? 'New' : '', p.isBestSeller ? 'Best Seller' : ''].filter(Boolean).join(' · ') || 'Standard'}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-xs text-[#555555]">
                  <div>{p.sku}</div>
                  {p.barcode && <div className="text-[11px] text-[#888888]">{p.barcode}</div>}
                </td>
                <td className="py-3 px-4 text-xs text-[#444444]">{p.categoryName || '—'}</td>
                <td className="py-3 px-4 font-mono text-right tabular-nums text-xs text-[#555555]">
                  {formatMoney(productCosts[p.id] ?? 0, sym)}
                </td>
                <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold text-[#003B2B]">
                  {formatMoney(p.salePrice, sym)}
                  {p.discountPrice > 0 && p.discountPrice < p.salePrice && (
                    <div className="text-[11px] text-[#E85B16]">Sale: {formatMoney(p.discountPrice, sym)}</div>
                  )}
                </td>
                <td className={`py-3 px-4 font-mono text-right tabular-nums font-semibold ${p.stock <= p.minStockAlert ? 'text-[#E85B16]' : 'text-[#222222]'}`}>
                  {p.stock}
                </td>
                <td className="py-3 px-4 text-xs capitalize text-[#444444]">{p.status}</td>
                <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                  <button onClick={() => openEdit(p)} className="p-1.5 text-[#003B2B] hover:bg-[#003B2B]/5 rounded" aria-label="Edit">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      await deleteProduct(p.id, actor);
                      notify('Product deleted.');
                      await Promise.all([onRefresh(), refreshCatalog()]);
                    }}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-10 text-center text-sm text-[#666666]">
                  No products yet. Click “Add Product” or import a CSV/Excel file to list your menu items.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#00291E]/55" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl bg-[#FFFDF7] border border-[#D4AF37] rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 bg-[#003B2B] text-[#FFFDF7] sticky top-0">
              <h3 className="font-serif-display text-lg font-semibold">{editing ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#444444] mb-1">Product Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">SKU *</label>
                  <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#222222]/20 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Barcode Number</label>
                  <input value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#222222]/20 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Category</label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full px-3 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg">
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Subcategory / Weight</label>
                  <input value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} placeholder="e.g. 2 lbs, 500g" className="w-full px-3 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Purchase Cost (Private)</label>
                  <input type="number" min="0" step="0.01" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#222222]/20 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Sale Price *</label>
                  <input required type="number" min="0" step="0.01" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#222222]/20 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Discount Price (optional)</label>
                  <input type="number" min="0" step="0.01" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#222222]/20 rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-[#444444] mb-1">Stock</label>
                    <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#222222]/20 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#444444] mb-1">Min Alert</label>
                    <input type="number" min="0" value={form.minStockAlert} onChange={(e) => setForm({ ...form, minStockAlert: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#222222]/20 rounded-lg" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#444444] mb-1">Description</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg" />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#444444] mb-1">
                  Product Image URLs (one per line) or Upload to Firebase Storage
                </label>
                <textarea rows={2} value={form.imageUrlsText} onChange={(e) => setForm({ ...form, imageUrlsText: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#222222]/20 rounded-lg" />
                <input type="file" multiple accept="image/*" onChange={(e) => handleImageUpload(e.target.files)} className="mt-1.5 text-xs" />
                {uploading && <p className="text-xs text-[#003B2B] mt-1">Uploading images…</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Variants (Label:Value, comma-separated)</label>
                  <input value={form.variantsText} onChange={(e) => setForm({ ...form, variantsText: e.target.value })} placeholder="Size:1 lb, Size:2 lb, Flavor:Chocolate" className="w-full px-3 py-2 text-xs bg-white border border-[#222222]/20 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#444444] mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })} className="w-full px-3 py-2 text-sm bg-white border border-[#222222]/20 rounded-lg">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-xs">
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-[#003B2B]" /> Featured</label>
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })} className="accent-[#003B2B]" /> New Arrival</label>
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} className="accent-[#003B2B]" /> Best Seller</label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#222222]/10">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-[#222222]/20 rounded-lg">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold bg-[#003B2B] text-[#FFFDF7] rounded-lg hover:bg-[#00291E] disabled:opacity-50">
                  {saving ? 'Saving…' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== CATEGORIES MODULE ====================
interface CategoriesModuleProps {
  categories: Category[];
  onRefresh: () => Promise<void>;
}

export const CategoriesModule: React.FC<CategoriesModuleProps> = ({ categories, onRefresh }) => {
  const { actor, refreshCatalog } = useStore();
  const { notify } = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [subcategories, setSubcategories] = useState('');
  const [sortOrder, setSortOrder] = useState(categories.length + 1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await saveCategory(
      {
        name,
        slug: slugify(name),
        description,
        subcategories: subcategories.split(',').map((s) => s.trim()).filter(Boolean),
        status: 'active',
        sortOrder,
      },
      editingId,
      actor
    );
    setName('');
    setDescription('');
    setSubcategories('');
    setEditingId(null);
    notify(editingId ? 'Category updated.' : 'Category created.');
    await Promise.all([onRefresh(), refreshCatalog()]);
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const added = await seedEarlesDefaultCategories(EARLES_DEFAULT_CATEGORIES, actor);
      notify(added > 0 ? `Added ${added} Earle's Cafe categories.` : 'All 19 default categories already exist.');
      await Promise.all([onRefresh(), refreshCatalog()]);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Product Categories</h2>
          <p className="text-xs text-[#666666]">Add, edit, delete, reorder, or initialize Earle's Cafe's 19 default categories.</p>
        </div>
        <button
          disabled={seeding}
          onClick={handleSeedDefaults}
          className="px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#003B2B] rounded-lg hover:bg-[#e1c055] disabled:opacity-60"
        >
          {seeding ? 'Initializing…' : "Initialize 19 Earle's Cafe Categories"}
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-[#444444] mb-1">Category Name *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" placeholder="e.g. Birthday Cakes" />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-[#444444] mb-1">Subcategories (comma-sep)</label>
          <input value={subcategories} onChange={(e) => setSubcategories(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" placeholder="Chocolate, Vanilla, Fruit" />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-[#444444] mb-1">Description</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        </div>
        <div className="md:col-span-1">
          <label className="block text-xs font-medium text-[#444444] mb-1">Order</label>
          <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="w-full px-2 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
        </div>
        <div className="md:col-span-2 flex gap-2">
          <button type="submit" className="flex-1 py-2 px-3 bg-[#003B2B] text-[#FFFDF7] text-xs font-semibold rounded-lg hover:bg-[#00291E]">
            {editingId ? 'Update' : 'Add'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setName(''); setDescription(''); setSubcategories(''); }} className="px-2 py-2 text-xs border rounded-lg">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4 font-medium">Order</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium">Slug</th>
              <th className="py-3 px-4 font-medium">Subcategories</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-[#FFFDF7]">
                <td className="py-3 px-4 font-mono text-xs">{c.sortOrder}</td>
                <td className="py-3 px-4 font-semibold text-[#003B2B]">{c.name}</td>
                <td className="py-3 px-4 font-mono text-xs text-[#666666]">{c.slug}</td>
                <td className="py-3 px-4 text-xs text-[#555555]">{c.subcategories?.join(', ') || '—'}</td>
                <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => {
                      setEditingId(c.id);
                      setName(c.name);
                      setDescription(c.description || '');
                      setSubcategories((c.subcategories || []).join(', '));
                      setSortOrder(c.sortOrder || 0);
                    }}
                    className="p-1.5 text-[#003B2B] hover:bg-[#003B2B]/5 rounded"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      await deleteCategory(c.id, actor);
                      notify('Category deleted.');
                      await Promise.all([onRefresh(), refreshCatalog()]);
                    }}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-[#666666]">
                  No categories configured yet. Click “Initialize 19 Earle's Cafe Categories” to create them in one click.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== INVENTORY MODULE ====================
interface InventoryModuleProps {
  products: Product[];
  productCosts: Record<string, number>;
  movements: StockMovement[];
  onRefresh: () => Promise<void>;
}

export const InventoryModule: React.FC<InventoryModuleProps> = ({
  products,
  productCosts,
  movements,
  onRefresh,
}) => {
  const { business, actor, refreshCatalog } = useStore();
  const { notify } = useToast();
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkSearch, setBulkSearch] = useState('');
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [costDrafts, setCostDrafts] = useState<Record<string, string>>({});
  const [savingBulk, setSavingBulk] = useState(false);
  const [productId, setProductId] = useState('');
  const [type, setType] = useState<StockMovement['type']>('stock_in');
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sym = business.currencySymbol || 'Rs.';
  const totalValuation = products.reduce((s, p) => s + (p.stock || 0) * (productCosts[p.id] ?? 0), 0);

  const filteredProducts = products.filter((p) => {
    if (filter === 'low' && !(p.stock > 0 && p.stock <= p.minStockAlert)) return false;
    if (filter === 'out' && p.stock > 0) return false;
    if (bulkSearch.trim()) {
      const q = bulkSearch.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.categoryName || '').toLowerCase().includes(q);
    }
    return true;
  });

  const handleSaveBulk = async () => {
    const updates: { productId: string; productName: string; sku: string; previousStock: number; newStock: number; purchasePrice?: number }[] = [];
    products.forEach((p) => {
      const stockRaw = stockDrafts[p.id];
      const costRaw = costDrafts[p.id];
      const hasStockEdit = stockRaw !== undefined && stockRaw !== '' && Number(stockRaw) !== p.stock;
      const hasCostEdit = costRaw !== undefined && costRaw !== '' && Number(costRaw) !== (productCosts[p.id] ?? 0);
      if (hasStockEdit || hasCostEdit) {
        updates.push({
          productId: p.id,
          productName: p.name,
          sku: p.sku,
          previousStock: p.stock,
          newStock: stockRaw !== undefined && stockRaw !== '' ? Math.max(0, Math.floor(Number(stockRaw) || 0)) : p.stock,
          purchasePrice: costRaw !== undefined && costRaw !== '' ? Math.max(0, Number(costRaw) || 0) : undefined,
        });
      }
    });
    if (updates.length === 0) {
      notify('No stock or cost changes entered.');
      return;
    }
    setSavingBulk(true);
    try {
      const count = await bulkUpdateStock(updates, 'Bulk opening stock count', actor);
      notify(`Updated ${count} product(s) in inventory.`);
      setStockDrafts({});
      setCostDrafts({});
      await Promise.all([onRefresh(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Bulk update failed.', 'error');
    } finally {
      setSavingBulk(false);
    }
  };

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || qty <= 0) return;
    setSubmitting(true);
    try {
      const negative = ['stock_out', 'damage', 'sale', 'order'].includes(type);
      const delta = negative ? -Math.abs(qty) : Math.abs(qty);
      await adjustProductStock(productId, delta, type, reason || type, actor);
      notify('Stock updated and logged.');
      setReason('');
      setQty(1);
      await Promise.all([onRefresh(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Stock adjustment failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl font-semibold text-[#003B2B]">Inventory Management</h2>
          <p className="text-xs text-[#666666]">Real-time stock control, adjustments, damage/returns, and movement history.</p>
        </div>
        <div className="bg-white border border-[#D4AF37]/50 rounded-xl px-4 py-2.5 text-right">
          <p className="text-[11px] text-[#666666]">Total Inventory Valuation (Cost)</p>
          <p className="font-mono text-lg font-semibold text-[#003B2B] tabular-nums">{formatMoney(totalValuation, sym)}</p>
        </div>
      </div>

      {/* Stock Adjustment Form */}
      <form onSubmit={handleAdjust} className="bg-white border border-[#D4AF37]/40 rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <label className="block text-xs font-medium text-[#444444] mb-1">Product *</label>
          <select required value={productId} onChange={(e) => setProductId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg bg-white">
            <option value="">Select product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.stock} in stock)</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-[#444444] mb-1">Movement Type</label>
          <select value={type} onChange={(e) => setType(e.target.value as StockMovement['type'])} className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg bg-white">
            <option value="stock_in">Stock In (+)</option>
            <option value="stock_out">Stock Out (-)</option>
            <option value="damage">Damaged (-)</option>
            <option value="return">Returned (+)</option>
            <option value="adjustment">Adjustment (+)</option>
          </select>
        </div>
        <div className="md:col-span-1">
          <label className="block text-xs font-medium text-[#444444] mb-1">Qty</label>
          <input type="number" min="1" value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="w-full px-2 py-2 text-sm font-mono border border-[#222222]/20 rounded-lg" />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-[#444444] mb-1">Reason / Note *</label>
          <input required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Fresh batch / Damaged box" className="w-full px-3 py-2 text-sm border border-[#222222]/20 rounded-lg" />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#003B2B] text-[#FFFDF7] text-xs font-semibold rounded-lg hover:bg-[#00291E]">
            <ArrowUpDown className="w-3.5 h-3.5" /> Record
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 p-1 bg-[#003B2B]/5 border border-[#D4AF37]/30 rounded-lg w-fit">
            {(['all', 'low', 'out'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                  filter === tab ? 'bg-[#003B2B] text-[#FFFDF7]' : 'text-[#222222]'
                }`}
              >
                {tab === 'all' ? 'All Stock' : tab === 'low' ? 'Low Stock' : 'Out of Stock'}
              </button>
            ))}
          </div>
          <input
            value={bulkSearch}
            onChange={(e) => setBulkSearch(e.target.value)}
            placeholder="Filter by name, SKU, category…"
            className="px-3 py-1.5 text-xs bg-white border border-[#D4AF37]/50 rounded-lg"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBulkMode((v) => !v)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border ${
              bulkMode ? 'bg-[#003B2B] text-[#FFFDF7] border-[#003B2B]' : 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#003B2B]'
            }`}
          >
            {bulkMode ? 'Exit Bulk Stock Entry' : 'Bulk Opening Stock Sheet'}
          </button>
          {bulkMode && (
            <button
              type="button"
              disabled={savingBulk}
              onClick={handleSaveBulk}
              className="px-4 py-1.5 text-xs font-semibold bg-[#E85B16] text-white rounded-lg hover:bg-[#cf4e11] disabled:opacity-60"
            >
              {savingBulk ? 'Saving…' : 'Save All Changes'}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003B2B] text-[#FFFDF7] text-left text-xs">
              <th className="py-3 px-4 font-medium">Product</th>
              <th className="py-3 px-4 font-medium">SKU</th>
              <th className="py-3 px-4 font-medium text-right">{bulkMode ? 'Current' : 'Stock'}</th>
              {bulkMode && <th className="py-3 px-4 font-medium text-right">New Stock</th>}
              <th className="py-3 px-4 font-medium text-right">Min Alert</th>
              <th className="py-3 px-4 font-medium text-right">{bulkMode ? 'Unit Cost (Rs.)' : 'Unit Cost'}</th>
              <th className="py-3 px-4 font-medium text-right">Stock Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {filteredProducts.map((p) => {
              const cost = productCosts[p.id] ?? 0;
              return (
                <tr key={p.id}>
                  <td className="py-2.5 px-4 font-medium text-[#222222]">{p.name}</td>
                  <td className="py-2.5 px-4 font-mono text-xs text-[#666666]">{p.sku}</td>
                  <td className={`py-2.5 px-4 font-mono text-right tabular-nums font-semibold ${p.stock <= p.minStockAlert ? 'text-[#E85B16]' : 'text-[#003B2B]'}`}>
                    {p.stock}
                  </td>
                  {bulkMode && (
                    <td className="py-2 px-4 text-right">
                      <input
                        type="number"
                        min="0"
                        value={stockDrafts[p.id] ?? ''}
                        placeholder={String(p.stock)}
                        onChange={(e) => setStockDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        className="w-20 px-2 py-1 text-xs font-mono text-right border border-[#D4AF37]/70 rounded bg-[#FFFDF7]"
                      />
                    </td>
                  )}
                  <td className="py-2.5 px-4 font-mono text-right tabular-nums text-[#666666]">{p.minStockAlert}</td>
                  <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                    {bulkMode ? (
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={costDrafts[p.id] ?? ''}
                        placeholder={String(cost)}
                        onChange={(e) => setCostDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        className="w-24 px-2 py-1 text-xs font-mono text-right border border-[#D4AF37]/70 rounded bg-[#FFFDF7]"
                      />
                    ) : (
                      formatMoney(cost, sym)
                    )}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-right tabular-nums font-semibold">{formatMoney(cost * p.stock, sym)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="bg-white border border-[#D4AF37]/40 rounded-xl overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#222222]/10">
          <h3 className="font-serif-display text-base font-semibold text-[#003B2B]">Recent Stock Movement History</h3>
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-[#003B2B]/5 text-left text-[#003B2B]">
              <th className="py-2.5 px-4 font-medium">Date</th>
              <th className="py-2.5 px-4 font-medium">Product</th>
              <th className="py-2.5 px-4 font-medium">Type</th>
              <th className="py-2.5 px-4 font-medium text-right">Change</th>
              <th className="py-2.5 px-4 font-medium text-right">Before / After</th>
              <th className="py-2.5 px-4 font-medium">Reason</th>
              <th className="py-2.5 px-4 font-medium">User</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]/8">
            {movements.slice(0, 60).map((m) => (
              <tr key={m.id}>
                <td className="py-2.5 px-4 text-[#666666] whitespace-nowrap">{formatDateTime(m.createdAt)}</td>
                <td className="py-2.5 px-4 font-medium text-[#222222]">{m.productName}</td>
                <td className="py-2.5 px-4 capitalize text-[#555555]">{m.type.replace('_', ' ')}</td>
                <td className={`py-2.5 px-4 font-mono text-right tabular-nums font-semibold ${m.quantity >= 0 ? 'text-[#003B2B]' : 'text-[#E85B16]'}`}>
                  {m.quantity >= 0 ? `+${m.quantity}` : m.quantity}
                </td>
                <td className="py-2.5 px-4 font-mono text-right tabular-nums text-[#666666]">
                  {m.previousStock} → {m.newStock}
                </td>
                <td className="py-2.5 px-4 text-[#555555]">{m.reason}</td>
                <td className="py-2.5 px-4 text-[#666666]">{m.userName}</td>
              </tr>
            ))}
            {movements.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center text-[#666666]">No stock movements logged yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
