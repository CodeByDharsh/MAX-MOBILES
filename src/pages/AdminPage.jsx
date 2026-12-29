import { useState, useEffect, useRef } from 'react';
import {
  Lock,
  LogOut,
  Plus,
  Trash2,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Package,
  Smartphone,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import { BRANDS } from '../components/BrandsRow.jsx';

const CATEGORIES = ['Mobiles', 'Gadgets', 'Game', 'Accessories'];
const CONDITIONS = ['Like New', 'Mint', 'Good', 'Fair', 'Box Piece'];

const INITIAL_FORM = {
  name: '',
  brand: 'Apple',
  category: 'Mobiles',
  storage: '',
  colour: '',
  condition: 'Like New',
  price: '',
  stock: '1',
};

function formatPriceINR(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

function getStoragePathFromUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const marker = '/storage/v1/object/public/product-images/';
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marker.length));
}

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Dashboard state
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const fileInputRef = useRef(null);

  // Products list state
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data?.session ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session && supabase) {
      fetchProducts();
    }
  }, [session]);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const fetchProducts = async () => {
    if (!supabase) return;
    setProductsLoading(true);
    setProductsError('');

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setProductsError(error.message);
    } else {
      setProducts(data || []);
    }
    setProductsLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginLoading(true);
    setLoginError('');

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setLoginError(error.message || 'Invalid email or password.');
    } else {
      setPassword('');
    }
    setLoginLoading(false);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProducts([]);
    setStatusMessage({ type: '', text: '' });
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setStatusMessage({ type: 'error', text: 'Please select a valid image file (JPG, PNG, WebP).' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setStatusMessage({ type: 'error', text: 'Image must be 5 MB or smaller.' });
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setStatusMessage({ type: '', text: '' });
  };

  const clearSelectedImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!supabase) return;

    setStatusMessage({ type: '', text: '' });

    const trimmedName = form.name.trim();
    const parsedPrice = Number(form.price);
    const parsedStock = parseInt(form.stock, 10);

    if (!trimmedName) {
      setStatusMessage({ type: 'error', text: 'Product name is required.' });
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid price.' });
      return;
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid stock count.' });
      return;
    }

    setSubmitting(true);

    try {
      let imageUrl = '';

      if (imageFile) {
        const sanitizedName = imageFile.name
          .toLowerCase()
          .replace(/[^a-z0-9.\-_]/g, '-');
        const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${sanitizedName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, imageFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Image upload failed: ${uploadError.message}`);
        }

        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        imageUrl = publicUrlData?.publicUrl || '';
      }

      const payload = {
        name: trimmedName,
        brand: form.brand.trim(),
        category: form.category,
        storage: form.storage.trim() || null,
        colour: form.colour.trim() || null,
        condition: form.condition,
        price: parsedPrice,
        stock: parsedStock,
        image_url: imageUrl || null,
      };

      const { data: inserted, error: insertError } = await supabase
        .from('products')
        .insert([payload])
        .select()
        .single();

      if (insertError) {
        throw new Error(`Could not save product: ${insertError.message}`);
      }

      setProducts((prev) => [inserted, ...prev]);
      setForm(INITIAL_FORM);
      clearSelectedImage();
      setStatusMessage({
        type: 'success',
        text: `"${inserted.name}" added to Today's Stock.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Something went wrong while adding the product.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!supabase) return;
    setDeletingId(product.id);
    setStatusMessage({ type: '', text: '' });

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id);

      if (error) {
        throw new Error(`Delete failed: ${error.message}`);
      }

      // Attempt best-effort cleanup of the uploaded file from storage
      const storagePath = getStoragePathFromUrl(product.image_url);
      if (storagePath) {
        await supabase.storage.from('product-images').remove([storagePath]);
      }

      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      setConfirmDeleteId(null);
      setStatusMessage({
        type: 'success',
        text: `"${product.name}" deleted.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Could not delete product.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <section className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-2xl bg-[#171717] border border-red-500/30 p-8 text-center">
          <AlertCircle className="h-10 w-10 text-red-400 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-white">Supabase Not Configured</h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Add <code className="text-[#F3DA82]">VITE_SUPABASE_URL</code> and{' '}
            <code className="text-[#F3DA82]">VITE_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
            <code className="text-[#F3DA82]">.env.local</code> and restart Vite.
          </p>
        </div>
      </section>
    );
  }

  if (authLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-20 flex items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#D4AF37]" />
      </section>
    );
  }

  // Logged-out view: Admin Login Form
  if (!session) {
    return (
      <section className="mx-auto max-w-md px-4 sm:px-6 py-12 sm:py-16">
        <div className="rounded-3xl bg-[#171717] border border-[#D4AF37]/30 p-7 sm:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D0D0D] border border-[#D4AF37]/40 text-[#D4AF37]">
            <Lock className="h-6 w-6" />
          </div>

          <div className="text-center mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37] mb-1">
              MAX MOBILES
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Admin Login
            </h1>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Sign in to manage daily pre-owned stock.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl bg-red-500/10 border border-red-500/35 px-3.5 py-2.5 text-xs sm:text-sm text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-4 py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#D4AF37]/70 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-4 py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#D4AF37]/70 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl gold-gradient-bg py-3 text-sm font-bold text-[#0D0D0D] hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>
      </section>
    );
  }

  // Logged-in Admin Dashboard
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
            MAX MOBILES • Admin Console
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
            Stock Management
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5">
            Signed in as <span className="text-white/90">{session.user?.email}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-full bg-[#171717] border border-white/15 hover:border-[#D4AF37]/60 hover:text-[#F3DA82] px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      {/* Feedback Banner */}
      {statusMessage.text && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm animate-fade-in ${
            statusMessage.type === 'error'
              ? 'bg-red-500/10 border-red-500/35 text-red-300'
              : 'bg-[#D4AF37]/10 border-[#D4AF37]/40 text-[#F3DA82]'
          }`}
        >
          <span className="flex items-center gap-2">
            {statusMessage.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4AF37]" />
            )}
            {statusMessage.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage({ type: '', text: '' })}
            aria-label="Dismiss message"
            className="text-current opacity-75 hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* + Add New Gadget Form */}
      <div className="rounded-2xl sm:rounded-3xl bg-[#171717] border border-[#D4AF37]/25 p-5 sm:p-8 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gold-gradient-bg text-[#0D0D0D]">
            <Plus className="h-5 w-5" />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            + Add New Gadget
          </h2>
        </div>

        <form onSubmit={handleAddProduct} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Name */}
            <div className="sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="prod-name"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Name *
              </label>
              <input
                id="prod-name"
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleFieldChange}
                placeholder="e.g. iPhone 15 Pro"
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#D4AF37]/70"
              />
            </div>

            {/* Brand */}
            <div>
              <label
                htmlFor="prod-brand"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Brand *
              </label>
              <input
                id="prod-brand"
                name="brand"
                type="text"
                required
                list="brand-options"
                value={form.brand}
                onChange={handleFieldChange}
                placeholder="Apple"
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#D4AF37]/70"
              />
              <datalist id="brand-options">
                {BRANDS.map((brand) => (
                  <option key={brand} value={brand} />
                ))}
              </datalist>
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="prod-category"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Category *
              </label>
              <select
                id="prod-category"
                name="category"
                value={form.category}
                onChange={handleFieldChange}
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]/70"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Storage */}
            <div>
              <label
                htmlFor="prod-storage"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Storage
              </label>
              <input
                id="prod-storage"
                name="storage"
                type="text"
                value={form.storage}
                onChange={handleFieldChange}
                placeholder="e.g. 256GB"
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#D4AF37]/70"
              />
            </div>

            {/* Colour */}
            <div>
              <label
                htmlFor="prod-colour"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Colour
              </label>
              <input
                id="prod-colour"
                name="colour"
                type="text"
                value={form.colour}
                onChange={handleFieldChange}
                placeholder="e.g. Natural Titanium"
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#D4AF37]/70"
              />
            </div>

            {/* Condition */}
            <div>
              <label
                htmlFor="prod-condition"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Condition *
              </label>
              <select
                id="prod-condition"
                name="condition"
                value={form.condition}
                onChange={handleFieldChange}
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]/70"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label
                htmlFor="prod-price"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Price (₹) *
              </label>
              <input
                id="prod-price"
                name="price"
                type="number"
                required
                min="0"
                step="1"
                value={form.price}
                onChange={handleFieldChange}
                placeholder="e.g. 64999"
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#D4AF37]/70"
              />
            </div>

            {/* Stock */}
            <div>
              <label
                htmlFor="prod-stock"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Stock *
              </label>
              <input
                id="prod-stock"
                name="stock"
                type="number"
                required
                min="0"
                step="1"
                value={form.stock}
                onChange={handleFieldChange}
                placeholder="1"
                className="w-full rounded-xl bg-[#0D0D0D] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#D4AF37]/70"
              />
            </div>

            {/* Image Upload */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="prod-image"
                className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-1.5"
              >
                Product Image (uploads to <code className="text-[#D4AF37]">product-images</code> bucket)
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <label
                  htmlFor="prod-image"
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-[#D4AF37]/40 bg-[#0D0D0D] px-4 py-5 text-sm text-[#A1A1AA] hover:border-[#D4AF37] hover:text-[#F3DA82] transition-colors"
                >
                  <Upload className="h-5 w-5 text-[#D4AF37] shrink-0" />
                  <span className="truncate">
                    {imageFile ? imageFile.name : 'Choose an image (JPG, PNG, WebP — max 5 MB)'}
                  </span>
                  <input
                    ref={fileInputRef}
                    id="prod-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>

                {imagePreview && (
                  <div className="relative h-24 w-24 shrink-0 rounded-xl overflow-hidden border border-[#D4AF37]/40 bg-[#0D0D0D]">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={clearSelectedImage}
                      aria-label="Remove selected image"
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#0D0D0D]/85 text-white hover:text-[#D4AF37] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl gold-gradient-bg px-7 py-3 text-sm font-bold text-[#0D0D0D] hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer shadow-[0_0_24px_rgba(212,175,55,0.22)]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Product...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add Gadget
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Existing Products List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Package className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="font-display text-xl font-bold text-white">
              Existing Products ({products.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={fetchProducts}
            disabled={productsLoading}
            className="text-xs font-semibold text-[#D4AF37] hover:text-[#F3DA82] transition-colors cursor-pointer disabled:opacity-50"
          >
            {productsLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {productsError && (
          <div
            role="alert"
            className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 text-sm text-red-300"
          >
            Could not load products: {productsError}
          </div>
        )}

        {productsLoading && products.length === 0 ? (
          <div className="flex items-center justify-center py-12 rounded-2xl bg-[#171717] border border-white/[0.06]">
            <Loader2 className="h-6 w-6 animate-spin text-[#D4AF37]" />
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl bg-[#171717] border border-dashed border-white/10 px-6 py-12 text-center">
            <Smartphone className="h-8 w-8 text-[#A1A1AA] mx-auto mb-2.5" />
            <p className="text-sm font-medium text-white">No products in inventory yet</p>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Use the &ldquo;+ Add New Gadget&rdquo; form above to publish today&apos;s stock.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((product) => {
              const isConfirming = confirmDeleteId === product.id;
              const isDeleting = deletingId === product.id;

              return (
                <article
                  key={product.id}
                  className="flex gap-4 rounded-2xl bg-[#171717] border border-white/[0.08] hover:border-[#D4AF37]/35 p-4 transition-colors"
                >
                  <div className="h-24 w-24 shrink-0 rounded-xl overflow-hidden bg-[#0D0D0D] border border-white/[0.06] flex items-center justify-center">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-[#52525B]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
                            {product.brand} • {product.category}
                          </span>
                          <h3 className="font-display text-base font-bold text-white truncate">
                            {product.name}
                          </h3>
                        </div>
                        <span className="font-display text-sm sm:text-base font-extrabold text-[#F3DA82] shrink-0">
                          {formatPriceINR(product.price)}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-[#A1A1AA]">
                        {product.storage && (
                          <span className="rounded-md bg-[#0D0D0D] border border-white/[0.06] px-2 py-0.5">
                            {product.storage}
                          </span>
                        )}
                        {product.colour && (
                          <span className="rounded-md bg-[#0D0D0D] border border-white/[0.06] px-2 py-0.5">
                            {product.colour}
                          </span>
                        )}
                        {product.condition && (
                          <span className="rounded-md bg-[#0D0D0D] border border-[#D4AF37]/25 text-[#F3DA82] px-2 py-0.5">
                            {product.condition}
                          </span>
                        )}
                        <span
                          className={`rounded-md px-2 py-0.5 border ${
                            Number(product.stock) > 0
                              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                              : 'bg-red-500/10 border-red-500/25 text-red-300'
                          }`}
                        >
                          Stock: {product.stock ?? 0}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            disabled={isDeleting}
                            className="rounded-lg bg-white/[0.06] hover:bg-white/[0.12] px-3 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            disabled={isDeleting}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                            Confirm Delete
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 px-3 py-1.5 text-xs font-semibold text-red-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
