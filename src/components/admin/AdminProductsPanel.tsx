import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { CATEGORIES } from '../../data/products';
import { ProductFormInput } from '../../types/admin';
import { JewelleryCategory, MotifType, Product } from '../../types/store';
import {
  createAdminProduct,
  deleteAdminProduct,
  updateAdminProduct,
} from '../../utils/adminApi';
import { formatINR } from '../../utils/format';

interface AdminProductsPanelProps {
  products: Product[];
  adminToken: string;
  onCatalogMutated: () => Promise<void>;
  onToast: (msg: string) => void;
}

const STUDIO_IMAGE_PRESETS = Array.from({ length: 48 }, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return `/src/assets/images/jewellery_${num}.jpg`;
});

const CATEGORY_OPTIONS = CATEGORIES.filter((c) => c !== JewelleryCategory.All);
const MOTIF_OPTIONS: MotifType[] = ['lakshmi', 'peacock', 'mango', 'lotus', 'coin', 'kalash'];

function emptyFormState(): ProductFormInput {
  return {
    name: '',
    category: JewelleryCategory.GoldHarams,
    priceInr: 250000,
    weightGrams: 35.0,
    purity: '22K (916) BIS Hallmarked',
    origin: 'Chennai Flagship Workshop',
    craftStyle: 'Hand-Chiseled Temple Nakshi',
    stoneType: 'Kemp Rubies, Emeralds & Pearls',
    description: '',
    variants: ['Antique Temple Matte', 'Traditional 22K Polish'],
    inStock: true,
    featured: false,
    image: '/src/assets/images/jewellery_01.jpg',
    motifType: 'lakshmi',
    tag: '',
  };
}

export function AdminProductsPanel({
  products,
  adminToken,
  onCatalogMutated,
  onToast,
}: AdminProductsPanelProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<JewelleryCategory>(JewelleryCategory.All);
  const [stockFilter, setStockFilter] = useState<'all' | 'in-stock' | 'out-of-stock'>('all');

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<ProductFormInput>(emptyFormState());
  const [variantsText, setVariantsText] = useState('Antique Temple Matte, Traditional 22K Polish');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [confirmDeleteProduct, setConfirmDeleteProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyStockId, setBusyStockId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== JewelleryCategory.All && p.category !== categoryFilter) return false;
      if (stockFilter === 'in-stock' && !p.inStock) return false;
      if (stockFilter === 'out-of-stock' && p.inStock) return false;
      if (q) {
        const hay = `${p.id} ${p.name} ${p.category} ${p.origin} ${p.purity}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, categoryFilter, stockFilter]);

  const openCreateModal = () => {
    const fresh = emptyFormState();
    setModalMode('create');
    setEditingId(null);
    setFormState(fresh);
    setVariantsText(fresh.variants.join(', '));
    setFormError(null);
  };

  const openEditModal = (product: Product) => {
    setModalMode('edit');
    setEditingId(product.id);
    setFormState({
      id: product.id,
      name: product.name,
      category: product.category,
      priceInr: product.priceInr,
      weightGrams: product.weightGrams,
      purity: product.purity,
      origin: product.origin,
      craftStyle: product.craftStyle,
      stoneType: product.stoneType,
      description: product.description,
      variants: product.variants,
      inStock: product.inStock,
      featured: product.featured,
      image: product.image,
      motifType: product.motifType,
      tag: product.tag || '',
    });
    setVariantsText(product.variants.join(', '));
    setFormError(null);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedVariants = variantsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: ProductFormInput = {
      ...formState,
      variants: parsedVariants.length > 0 ? parsedVariants : ['Antique Temple Matte'],
      tag: formState.tag?.trim() ? formState.tag.trim() : undefined,
    };

    setSaving(true);
    try {
      if (modalMode === 'create') {
        await createAdminProduct(adminToken, payload);
        onToast(`Added "${payload.name}" to catalogue`);
      } else if (modalMode === 'edit' && editingId) {
        await updateAdminProduct(adminToken, editingId, payload);
        onToast(`Updated "${payload.name}"`);
      }
      await onCatalogMutated();
      setModalMode(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStock = async (product: Product) => {
    setBusyStockId(product.id);
    try {
      await updateAdminProduct(adminToken, product.id, {
        ...product,
        inStock: !product.inStock,
      });
      await onCatalogMutated();
      onToast(
        `${product.name} marked ${!product.inStock ? 'In Stock' : 'Out of Stock'}`
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update stock status.');
    } finally {
      setBusyStockId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteProduct) return;
    setDeleting(true);
    try {
      await deleteAdminProduct(adminToken, confirmDeleteProduct.id);
      await onCatalogMutated();
      onToast(`Removed "${confirmDeleteProduct.name}" from catalogue`);
      setConfirmDeleteProduct(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#241418]">
            Jewellery Catalogue Management
          </h2>
          <p className="text-sm text-[#66544E] mt-1">
            Add, edit, or delete ornaments and manage prices, images, descriptions, gold weight, purity, and stock.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Jewellery</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, name, category, or workshop..."
            className="w-full pl-10 pr-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/25 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as JewelleryCategory)}
            aria-label="Filter products by category"
            className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/25 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
            aria-label="Filter products by stock"
            className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/25 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
          >
            <option value="all">All Stock States</option>
            <option value="in-stock">In Stock Only</option>
            <option value="out-of-stock">Out of Stock Only</option>
          </select>
        </div>
      </div>

      {/* Catalogue Table */}
      <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F3ECE0] border-b border-[#B8862D]/20 text-xs font-semibold text-[#66544E]">
                <th className="py-3 px-4">Jewellery</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Weight / Purity</th>
                <th className="py-3 px-4 text-right">Price (INR)</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B8862D]/15 text-sm">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center text-[#66544E]">
                    No jewellery items match your current filter.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-[#FAF6EE]/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-10 rounded-md object-cover bg-[#F3ECE0] shrink-0 border border-[#B8862D]/20"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#241418] truncate max-w-[240px]">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#66544E] tabular-nums">
                            {product.id} · {product.origin}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#66544E] whitespace-nowrap">
                      {product.category}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <p className="text-sm font-medium text-[#241418] tabular-nums">
                        {product.weightGrams} g
                      </p>
                      <p className="text-xs text-[#66544E]">{product.purity}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#6A1222] tabular-nums whitespace-nowrap">
                      {formatINR(product.priceInr)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={busyStockId === product.id}
                        onClick={() => handleToggleStock(product)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                          product.inStock
                            ? 'bg-[#2E5A36]/10 border-[#2E5A36]/30 text-[#2E5A36]'
                            : 'bg-[#8B1A2B]/10 border-[#8B1A2B]/30 text-[#8B1A2B]'
                        }`}
                      >
                        {busyStockId === product.id
                          ? 'Updating...'
                          : product.inStock
                            ? 'In Stock'
                            : 'Out of Stock'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.name}`}
                          className="p-2 rounded-lg border border-[#B8862D]/30 text-[#241418] hover:border-[#6A1222] hover:text-[#6A1222] transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProduct(product)}
                          aria-label={`Delete ${product.name}`}
                          className="p-2 rounded-lg border border-[#8B1A2B]/25 text-[#8B1A2B] hover:bg-[#8B1A2B]/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 bg-[#241418]/60 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFDF8] border border-[#B8862D]/30 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#B8862D]/20">
              <h3 className="font-display text-2xl font-semibold text-[#241418]">
                {modalMode === 'create' ? 'Add New Jewellery Creation' : `Edit ${formState.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-[#66544E] hover:bg-[#F3ECE0]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="mt-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    placeholder="e.g., Kanchipuram Lakshmi Haram"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Category *
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, category: e.target.value as JewelleryCategory }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Price (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={500}
                    step={100}
                    value={formState.priceInr}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, priceInr: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm tabular-nums focus:border-[#6A1222] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Gold Weight (Grams) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0.5}
                    step={0.1}
                    value={formState.weightGrams}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, weightGrams: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm tabular-nums focus:border-[#6A1222] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Purity *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.purity}
                    onChange={(e) => setFormState((s) => ({ ...s, purity: e.target.value }))}
                    placeholder="22K (916) BIS Hallmarked"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Atelier Origin
                  </label>
                  <input
                    type="text"
                    value={formState.origin}
                    onChange={(e) => setFormState((s) => ({ ...s, origin: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Craft Style
                  </label>
                  <input
                    type="text"
                    value={formState.craftStyle}
                    onChange={(e) => setFormState((s) => ({ ...s, craftStyle: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Stones & Accents
                  </label>
                  <input
                    type="text"
                    value={formState.stoneType}
                    onChange={(e) => setFormState((s) => ({ ...s, stoneType: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#241418] mb-1">
                  Image URL or Studio Asset Path *
                </label>
                <div className="flex gap-3 items-center">
                  <img
                    src={formState.image}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    className="w-16 h-12 rounded-lg object-cover bg-[#F3ECE0] border border-[#B8862D]/30 shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      required
                      value={formState.image}
                      onChange={(e) => setFormState((s) => ({ ...s, image: e.target.value }))}
                      placeholder="/src/assets/images/jewellery_01.jpg"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                    />
                    <select
                      value={STUDIO_IMAGE_PRESETS.includes(formState.image) ? formState.image : ''}
                      onChange={(e) => {
                        if (e.target.value) {
                          setFormState((s) => ({ ...s, image: e.target.value }));
                        }
                      }}
                      aria-label="Choose studio photograph preset"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#F3ECE0] border border-[#B8862D]/25 text-xs text-[#241418]"
                    >
                      <option value="">Or pick a studio image from src/assets/images...</option>
                      {STUDIO_IMAGE_PRESETS.map((imgPath) => (
                        <option key={imgPath} value={imgPath}>
                          {imgPath.split('/').pop()}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#241418] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formState.description}
                  onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
                  placeholder="Describe craftsmanship, motifs, and bridal styling..."
                  className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Variants (comma separated)
                  </label>
                  <input
                    type="text"
                    value={variantsText}
                    onChange={(e) => setVariantsText(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Motif Blueprint
                  </label>
                  <select
                    value={formState.motifType}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, motifType: e.target.value as MotifType }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                  >
                    {MOTIF_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Optional Tag
                  </label>
                  <input
                    type="text"
                    value={formState.tag || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, tag: e.target.value }))}
                    placeholder="e.g., Signature Piece"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm focus:border-[#6A1222] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-[#241418] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.inStock}
                    onChange={(e) => setFormState((s) => ({ ...s, inStock: e.target.checked }))}
                    className="accent-[#6A1222]"
                  />
                  <span>In Stock (Available for Purchase)</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-[#241418] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.featured}
                    onChange={(e) => setFormState((s) => ({ ...s, featured: e.target.checked }))}
                    className="accent-[#6A1222]"
                  />
                  <span>Featured on Homepage</span>
                </label>
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#8B1A2B] bg-[#8B1A2B]/8 border border-[#8B1A2B]/20 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="pt-4 border-t border-[#B8862D]/20 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2.5 rounded-lg border border-[#B8862D]/35 text-sm font-medium text-[#241418] hover:bg-[#F3ECE0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : modalMode === 'create'
                      ? 'Create Jewellery Item'
                      : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeleteProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#241418]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFDF8] border border-[#B8862D]/30 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#241418]">
              Delete Jewellery Piece?
            </h3>
            <p className="text-sm text-[#66544E] leading-relaxed">
              This will permanently remove <strong className="text-[#241418]">{confirmDeleteProduct.name}</strong> ({confirmDeleteProduct.id}) from your Swarna Mahal catalogue.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteProduct(null)}
                className="px-4 py-2 rounded-lg border border-[#B8862D]/35 text-sm font-medium text-[#241418] hover:bg-[#F3ECE0]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-[#8B1A2B] text-[#FAF6EE] text-sm font-medium hover:bg-[#6A1222] disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
