import { useState, useEffect, useRef } from 'react';
import {
  Lock,
  LogOut,
  Plus,
  Pencil,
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
import { formatPriceINR, parsePrice, getProductPricing, isAppleIphone } from '../lib/catalog.js';

const ADMIN_BRAND_SUGGESTIONS = [
  'Apple',
  'Samsung',
  'OnePlus',
  'Xiaomi',
  'Vivo',
  'Oppo',
  'Realme',
  'Nothing',
  'Google',
  'Motorola',
  'iQOO',
  'Poco',
  'Redmi',
  'Dell',
  'HP',
  'Lenovo',
  'Sony',
  'JBL',
];

const CATEGORIES = ['Mobiles', 'Gadgets', 'Game', 'Accessories'];
const STORAGE_OPTIONS = ['64GB', '128GB', '256GB', '512GB', '1TB', '2TB', 'N/A'];
const CONDITIONS = [
  'Super (90% - 100%)',
  'Good (50% - 89%)',
  'Fair (< 45%)',
];
const STOCK_TYPES = ['Used', 'Sealed', 'Sealed Cut', 'Demo'];
const WARRANTY_OPTIONS = [
  'No Warranty',
  'Less than 1 Month',
  '1 Month Warranty',
  '2 Months Warranty',
  '3 Months Warranty',
  '6 Months Warranty',
  'Above 6 Months Warranty',
  '1 Year Brand Warranty',
  'Custom',
];

const INITIAL_FORM = {
  name: '',
  brand: 'Apple',
  category: 'Mobiles',
  storage: '128GB',
  colour: '',
  condition: 'Super (90% - 100%)',
  stock_type: 'Used',
  price: '',
  original_price: '',
  offer_price: '',
  emi_monthly: '',
  warranty: '6 Months Warranty',
  custom_warranty: '',
  extended_warranty: '',
  rating: '',
  review_count: '',
  battery_health: '',
  cycle_count: '',
  stock: '1',
};

async function compressImageForUpload(file, maxWidth = 1400, quality = 0.82) {
  if (!file || !file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const targetWidth = Math.round(img.width * scale);
      const targetHeight = Math.round(img.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '');
          resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }));
        },
        'image/webp',
        quality,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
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
  const [editingProduct, setEditingProduct] = useState(null);
  const [existingImageUrls, setExistingImageUrls] = useState([]);
  const [removedImageUrls, setRemovedImageUrls] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const fileInputRef = useRef(null);
  const formRef = useRef(null);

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

  useEffect(
    () => () => imagePreviews.forEach((preview) => URL.revokeObjectURL(preview)),
    [imagePreviews],
  );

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

  const handleImagesChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const totalCount = existingImageUrls.length + selectedFiles.length;

    if (!editingProduct && selectedFiles.length < 2) {
      setStatusMessage({ type: 'error', text: 'Choose at least 2 photos for a product gallery.' });
      e.target.value = '';
      return;
    }

    if (totalCount > 5) {
      setStatusMessage({
        type: 'error',
        text: `You can have at most 5 photos total (currently ${existingImageUrls.length} existing).`,
      });
      e.target.value = '';
      return;
    }

    if (selectedFiles.some((file) => !file.type.startsWith('image/'))) {
      setStatusMessage({ type: 'error', text: 'Please select valid image files (JPG, PNG, WebP).' });
      e.target.value = '';
      return;
    }

    if (selectedFiles.some((file) => file.size > 5 * 1024 * 1024)) {
      setStatusMessage({ type: 'error', text: 'Each image must be 5 MB or smaller.' });
      e.target.value = '';
      return;
    }

    setImageFiles(selectedFiles);
    setImagePreviews(selectedFiles.map((file) => URL.createObjectURL(file)));
    e.target.value = '';
    setStatusMessage({ type: '', text: '' });
  };

  const clearSelectedImages = () => {
    setImageFiles([]);
    setImagePreviews([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeSelectedImage = (index) => {
    setImageFiles((files) => files.filter((_, fileIndex) => fileIndex !== index));
    setImagePreviews((previews) =>
      previews.filter((_, previewIndex) => previewIndex !== index),
    );
  };

  const handleStartEdit = (product) => {
    const collected = [];
    const pushUrl = (url) => {
      if (typeof url === 'string' && url.trim() && !collected.includes(url.trim())) {
        collected.push(url.trim());
      }
    };
    pushUrl(product.image_url);
    if (Array.isArray(product.image_urls)) {
      product.image_urls.forEach(pushUrl);
    }

    const rawWarranty = (product.warranty || '').trim();
    const presetWarranties = WARRANTY_OPTIONS.filter((opt) => opt !== 'Custom');
    const isPresetWarranty = presetWarranties.includes(rawWarranty);

    setEditingProduct(product);
    setForm({
      name: product.name || '',
      brand: product.brand || 'Apple',
      category: product.category || 'Mobiles',
      storage: product.storage || '128GB',
      colour: product.colour || '',
      condition: CONDITIONS.includes(product.condition)
        ? product.condition
        : 'Super (90% - 100%)',
      stock_type: STOCK_TYPES.includes(product.stock_type) ? product.stock_type : 'Used',
      price: product.price != null ? String(product.price) : '',
      original_price: product.original_price != null ? String(product.original_price) : '',
      offer_price: product.offer_price != null ? String(product.offer_price) : '',
      emi_monthly: product.emi_monthly != null ? String(product.emi_monthly) : '',
      warranty: rawWarranty
        ? isPresetWarranty
          ? rawWarranty
          : 'Custom'
        : 'No Warranty',
      custom_warranty: rawWarranty && !isPresetWarranty ? rawWarranty : '',
      extended_warranty: product.extended_warranty || '',
      rating: product.rating != null ? String(product.rating) : '',
      review_count: product.review_count != null ? String(product.review_count) : '',
      battery_health: product.battery_health || '',
      cycle_count: product.cycle_count != null ? String(product.cycle_count) : '',
      stock: product.stock != null ? String(product.stock) : '1',
      ...(Object.prototype.hasOwnProperty.call(product, 'description')
        ? { description: product.description || '' }
        : {}),
    });
    setExistingImageUrls(collected);
    setRemovedImageUrls([]);
    clearSelectedImages();
    setConfirmDeleteId(null);
    setStatusMessage({ type: '', text: '' });
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setForm(INITIAL_FORM);
    setExistingImageUrls([]);
    setRemovedImageUrls([]);
    clearSelectedImages();
    setStatusMessage({ type: '', text: '' });
  };

  const handleRemoveExistingImage = (url) => {
    setExistingImageUrls((prev) => prev.filter((item) => item !== url));
    setRemovedImageUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!supabase) return;

    setStatusMessage({ type: '', text: '' });

    const trimmedName = form.name.trim();
    const hasPriceDigits = String(form.price ?? '').replace(/[^\d]/g, '').length > 0;
    const parsedPrice = parsePrice(form.price);
    const parsedStock = parseInt(String(form.stock ?? '').replace(/[^\d]/g, ''), 10);

    if (!trimmedName) {
      setStatusMessage({ type: 'error', text: 'Product name is required.' });
      return;
    }
    if (!hasPriceDigits || parsedPrice < 0) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid price.' });
      return;
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid stock count.' });
      return;
    }
    if (!editingProduct && imageFiles.length === 1) {
      setStatusMessage({
        type: 'error',
        text: 'Choose at least 2 photos for a product gallery, or remove the remaining photo.',
      });
      return;
    }

    setSubmitting(true);

    const uploadedPaths = [];

    try {
      const newlyUploadedUrls = [];

      for (const [index, rawImageFile] of imageFiles.entries()) {
        const imageFile = await compressImageForUpload(rawImageFile);
        const sanitizedName = imageFile.name
          .toLowerCase()
          .replace(/[^a-z0-9.\-_]/g, '-');
        const filePath = `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}-${sanitizedName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, imageFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Image upload failed: ${uploadError.message}`);
        }

        uploadedPaths.push(filePath);
        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        if (!publicUrlData?.publicUrl) {
          throw new Error(`Could not create a public URL for ${imageFile.name}.`);
        }
        newlyUploadedUrls.push(publicUrlData.publicUrl);
      }

      const finalImageUrls = [...existingImageUrls, ...newlyUploadedUrls];

      const parseOptionalNumber = (val) => {
        if (val === '' || val == null) return null;
        const cleaned = String(val).replace(/[^\d.]/g, '');
        if (!cleaned) return null;
        const num = parsePrice(cleaned);
        return num < 0 ? null : num;
      };

      const parseOptionalInt = (val) => {
        if (val === '' || val == null) return null;
        const num = parseInt(val, 10);
        return Number.isNaN(num) || num < 0 ? null : num;
      };

      const resolvedWarranty =
        form.warranty === 'Custom'
          ? form.custom_warranty.trim() || null
          : form.warranty.trim() || null;

      const isAppleDevice = isAppleIphone(form);

      const payload = {
        name: trimmedName,
        brand: form.brand.trim(),
        category: form.category,
        storage: form.storage && form.storage !== 'N/A' ? form.storage.trim() : form.storage || null,
        colour: form.colour.trim() || null,
        condition: form.condition,
        stock_type: form.stock_type || 'Used',
        price: parsedPrice,
        original_price: parseOptionalNumber(form.original_price),
        offer_price: parseOptionalNumber(form.offer_price),
        emi_monthly: parseOptionalNumber(form.emi_monthly),
        warranty: resolvedWarranty,
        extended_warranty: form.extended_warranty.trim() || null,
        rating: parseOptionalNumber(form.rating),
        review_count: parseOptionalInt(form.review_count),
        battery_health: isAppleDevice ? form.battery_health.trim() || null : null,
        cycle_count: isAppleDevice ? parseOptionalInt(form.cycle_count) : null,
        stock: parsedStock,
        image_url: finalImageUrls[0] || null,
        image_urls: finalImageUrls,
        ...(editingProduct && Object.prototype.hasOwnProperty.call(editingProduct, 'description')
          ? { description: (form.description || '').trim() || null }
          : {}),
      };

      if (editingProduct) {
        const { data: updated, error: updateError } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingProduct.id)
          .select()
          .single();

        if (updateError) {
          throw new Error(`Could not update product: ${updateError.message}`);
        }

        if (removedImageUrls.length > 0) {
          const pathsToRemove = removedImageUrls
            .map(getStoragePathFromUrl)
            .filter(Boolean);
          if (pathsToRemove.length > 0) {
            await supabase.storage.from('product-images').remove([...new Set(pathsToRemove)]);
          }
        }

        setProducts((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        setEditingProduct(null);
        setExistingImageUrls([]);
        setRemovedImageUrls([]);
        setForm(INITIAL_FORM);
        clearSelectedImages();
        setStatusMessage({
          type: 'success',
          text: `"${updated.name}" updated successfully.`,
        });
      } else {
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
        clearSelectedImages();
        setStatusMessage({
          type: 'success',
          text: `"${inserted.name}" added to Today's Stock.`,
        });
      }
    } catch (err) {
      let errorMessage = err.message || 'Something went wrong while saving the product.';
      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from('product-images')
          .remove(uploadedPaths);
        if (cleanupError) {
          errorMessage += ` Uploaded image cleanup failed: ${cleanupError.message}`;
        }
      }
      setStatusMessage({
        type: 'error',
        text: errorMessage,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!supabase) return;
    setDeletingId(product.id);
    setStatusMessage({ type: '', text: '' });
    let cleanupWarning = '';

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id);

      if (error) {
        throw new Error(`Delete failed: ${error.message}`);
      }

      // Attempt best-effort cleanup of all uploaded product images.
      const storagePaths = [
        product.image_url,
        ...(Array.isArray(product.image_urls) ? product.image_urls : []),
      ]
        .map(getStoragePathFromUrl)
        .filter(Boolean);
      if (storagePaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from('product-images')
          .remove([...new Set(storagePaths)]);
        if (cleanupError) {
          cleanupWarning = ` Image cleanup failed: ${cleanupError.message}`;
        }
      }

      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      setConfirmDeleteId(null);
      setStatusMessage({
        type: cleanupWarning ? 'error' : 'success',
        text: `"${product.name}" deleted.${cleanupWarning}`,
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
        <div className="rounded-3xl bg-[#F5F5F7] border border-red-200 p-8 text-center">
          <AlertCircle className="h-10 w-10 text-red-600 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-black">Supabase Not Configured</h1>
          <p className="mt-2 text-sm text-[#555555]">
            Add <code className="text-black font-semibold">VITE_SUPABASE_URL</code> and{' '}
            <code className="text-black font-semibold">VITE_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
            <code className="text-black font-semibold">.env.local</code> and restart Vite.
          </p>
        </div>
      </section>
    );
  }

  if (authLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-20 flex items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#1428A0]" />
      </section>
    );
  }

  // Logged-out view: Admin Login Form
  if (!session) {
    return (
      <section className="mx-auto max-w-md px-4 sm:px-6 py-14 sm:py-20">
        <div className="rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-8 sm:p-10">
          <div className="mx-auto mb-5 h-14 w-14 rounded-xl overflow-hidden bg-[#0D0D0D]">
            <img
              src="/maxmobi.jpeg"
              alt="MAX MOBILES Logo"
              className="h-full w-full object-cover scale-105"
            />
          </div>

          <div className="text-center mb-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1428A0] mb-1">
              MAX MOBILES
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-black">
              Admin Login
            </h1>
            <p className="mt-1.5 text-sm text-[#555555]">
              Sign in to manage daily device listings.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs sm:text-sm text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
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
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-4 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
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
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-4 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-black hover:bg-[#1428A0] py-3 text-sm font-semibold text-white disabled:opacity-60 transition-colors cursor-pointer"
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
    <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-xl overflow-hidden bg-[#0D0D0D] shrink-0">
            <img
              src="/maxmobi.jpeg"
              alt="MAX MOBILES Logo"
              className="h-full w-full object-cover scale-105"
            />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1428A0]">
              MAX MOBILES • Admin Console
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-black mt-0.5">
              Stock Management
            </h1>
            <p className="text-xs sm:text-sm text-[#555555] mt-0.5">
              Signed in as <span className="text-black font-medium">{session.user?.email}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-full bg-white border border-[#E5E5E5] hover:border-black px-5 py-2.5 text-sm font-semibold text-black transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      {/* Feedback Banner */}
      {statusMessage.text && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm animate-fade-in ${
            statusMessage.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-[#EEF2FF] border-[#1428A0]/25 text-[#1428A0]'
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            {statusMessage.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            {statusMessage.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage({ type: '', text: '' })}
            aria-label="Dismiss message"
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* + Add / Edit Gadget Form */}
      <div
        ref={formRef}
        className="scroll-mt-24 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white">
              {editingProduct ? <Pencil className="h-4 w-4" /> : <Plus className="h-5 w-5" />}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.015em] text-black">
              {editingProduct ? `Edit: ${editingProduct.name}` : '+ Add New Gadget'}
            </h2>
          </div>

          {editingProduct && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="rounded-full bg-white border border-[#E5E5E5] hover:border-black px-4 py-1.5 text-xs font-semibold text-black transition-colors cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSaveProduct} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Name */}
            <div className="sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="prod-name"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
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
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Brand */}
            <div>
              <label
                htmlFor="prod-brand"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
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
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
              <datalist id="brand-options">
                {ADMIN_BRAND_SUGGESTIONS.map((brand) => (
                  <option key={brand} value={brand} />
                ))}
              </datalist>
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="prod-category"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Category *
              </label>
              <select
                id="prod-category"
                name="category"
                value={form.category}
                onChange={handleFieldChange}
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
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
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Storage
              </label>
              <select
                id="prod-storage"
                name="storage"
                value={form.storage}
                onChange={handleFieldChange}
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              >
                {STORAGE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Colour */}
            <div>
              <label
                htmlFor="prod-colour"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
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
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Device Type (stock_type) */}
            <div>
              <label
                htmlFor="prod-stock-type"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Device Type *
              </label>
              <select
                id="prod-stock-type"
                name="stock_type"
                value={form.stock_type}
                onChange={handleFieldChange}
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              >
                {STOCK_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition */}
            <div>
              <label
                htmlFor="prod-condition"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Condition *
              </label>
              <select
                id="prod-condition"
                name="condition"
                value={form.condition}
                onChange={handleFieldChange}
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            {/* Selling Price */}
            <div>
              <label
                htmlFor="prod-price"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Selling Price (₹) *
              </label>
              <input
                id="prod-price"
                name="price"
                type="text"
                inputMode="numeric"
                required
                value={form.price}
                onChange={handleFieldChange}
                placeholder="e.g. 58000"
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Original MRP */}
            <div>
              <label
                htmlFor="prod-original-price"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                MRP / Strike Price (₹)
              </label>
              <input
                id="prod-original-price"
                name="original_price"
                type="text"
                inputMode="numeric"
                value={form.original_price}
                onChange={handleFieldChange}
                placeholder="e.g. 98900 (optional)"
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Offer Price */}
            <div>
              <label
                htmlFor="prod-offer-price"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Offer / Deal Price (₹)
              </label>
              <input
                id="prod-offer-price"
                name="offer_price"
                type="text"
                inputMode="numeric"
                value={form.offer_price}
                onChange={handleFieldChange}
                placeholder="Optional deal price"
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Monthly EMI */}
            <div>
              <label
                htmlFor="prod-emi"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Monthly EMI (₹/mo)
              </label>
              <input
                id="prod-emi"
                name="emi_monthly"
                type="text"
                inputMode="numeric"
                value={form.emi_monthly}
                onChange={handleFieldChange}
                placeholder="e.g. 3433 (optional)"
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Warranty */}
            <div>
              <label
                htmlFor="prod-warranty"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Warranty
              </label>
              <select
                id="prod-warranty"
                name="warranty"
                value={form.warranty}
                onChange={handleFieldChange}
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              >
                {WARRANTY_OPTIONS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
              {form.warranty === 'Custom' && (
                <input
                  id="prod-custom-warranty"
                  name="custom_warranty"
                  type="text"
                  value={form.custom_warranty}
                  onChange={handleFieldChange}
                  placeholder="e.g. 4 Months Remaining Brand Warranty"
                  aria-label="Custom warranty details"
                  className="mt-2 w-full rounded-xl bg-white border border-[#1428A0]/40 px-3.5 py-2 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
                />
              )}
            </div>

            {/* Extended Warranty Note */}
            <div>
              <label
                htmlFor="prod-ext-warranty"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Extended Warranty Note
              </label>
              <input
                id="prod-ext-warranty"
                name="extended_warranty"
                type="text"
                value={form.extended_warranty}
                onChange={handleFieldChange}
                placeholder="e.g. +6 months available in-store"
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Rating */}
            <div>
              <label
                htmlFor="prod-rating"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Rating (0–5)
              </label>
              <input
                id="prod-rating"
                name="rating"
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={handleFieldChange}
                placeholder="e.g. 4.9"
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Review Count */}
            <div>
              <label
                htmlFor="prod-reviews"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Review Count
              </label>
              <input
                id="prod-reviews"
                name="review_count"
                type="number"
                min="0"
                step="1"
                value={form.review_count}
                onChange={handleFieldChange}
                placeholder="e.g. 83"
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Stock */}
            <div>
              <label
                htmlFor="prod-stock"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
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
                className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
              />
            </div>

            {/* Apple / iPhone-Only Battery Fields */}
            {isAppleIphone(form) && (
              <>
                <div>
                  <label
                    htmlFor="prod-battery-health"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                  >
                    Battery Health (Apple)
                  </label>
                  <input
                    id="prod-battery-health"
                    name="battery_health"
                    type="text"
                    value={form.battery_health}
                    onChange={handleFieldChange}
                    placeholder="e.g., 92% or 100%"
                    className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-cycle-count"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                  >
                    Cycle Count (Apple)
                  </label>
                  <input
                    id="prod-cycle-count"
                    name="cycle_count"
                    type="number"
                    min="0"
                    step="1"
                    value={form.cycle_count}
                    onChange={handleFieldChange}
                    placeholder="e.g., 145"
                    className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
                  />
                </div>
              </>
            )}

            {/* Existing Photos (Edit Mode) */}
            {editingProduct && existingImageUrls.length > 0 && (
              <div className="sm:col-span-2 lg:col-span-3">
                <p className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-2">
                  Current Uploaded Photos ({existingImageUrls.length})
                </p>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {existingImageUrls.map((url, index) => (
                    <div
                      key={url}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E5E5E5] bg-white"
                    >
                      <img
                        src={url}
                        alt={`Current photo ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingImage(url)}
                        aria-label={`Remove current photo ${index + 1}`}
                        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/80 text-white hover:bg-red-600 transition-colors cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Image Upload */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="prod-images"
                className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                {editingProduct
                  ? `Add More Photos (up to ${Math.max(0, 5 - existingImageUrls.length)} more; uploads to `
                  : 'Product Photos (2–5 images, up to 5 MB each; uploads to '}
                <code className="text-[#1428A0]">product-images</code>
                {editingProduct ? ')' : ')'}
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <label
                  htmlFor="prod-images"
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-[#CCCCCC] bg-white px-4 py-5 text-sm text-[#555555] hover:border-[#1428A0] hover:text-black transition-colors"
                >
                  <Upload className="h-5 w-5 text-[#1428A0] shrink-0" />
                  <span className="truncate">
                    {imageFiles.length > 0
                      ? `${imageFiles.length} new photo${imageFiles.length === 1 ? '' : 's'} selected`
                      : editingProduct
                        ? 'Upload additional photos (optional)'
                        : 'Choose 2–5 photos (JPG, PNG, WebP — max 5 MB each)'}
                  </span>
                  <input
                    ref={fileInputRef}
                    id="prod-images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImagesChange}
                    className="sr-only"
                  />
                </label>

              </div>
              {imagePreviews.length > 0 && (
                <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                  {imagePreviews.map((preview, index) => (
                    <div
                      key={preview}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E5E5E5] bg-white"
                    >
                      <img
                        src={preview}
                        alt={`Product photo ${index + 1} preview`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeSelectedImage(index)}
                        aria-label={`Remove photo ${index + 1}`}
                        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/80 text-white hover:bg-black cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
            {editingProduct && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-white border border-[#E5E5E5] hover:border-black px-6 py-3 text-sm font-semibold text-black transition-colors cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-black hover:bg-[#1428A0] px-7 py-3 text-sm font-semibold text-white disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {editingProduct ? 'Saving Changes...' : 'Saving Product...'}
                </>
              ) : editingProduct ? (
                'Save Changes'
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
            <Package className="h-5 w-5 text-black" />
            <h2 className="font-display text-xl font-bold text-black">
              Existing Products ({products.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={fetchProducts}
            disabled={productsLoading}
            className="rounded-full bg-[#F5F5F7] border border-[#E5E5E5] hover:border-black px-4 py-1.5 text-xs font-semibold text-black transition-colors cursor-pointer disabled:opacity-50"
          >
            {productsLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {productsError && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            Could not load products: {productsError}
          </div>
        )}

        {productsLoading && products.length === 0 ? (
          <div className="flex items-center justify-center py-12 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5]">
            <Loader2 className="h-6 w-6 animate-spin text-[#1428A0]" />
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] px-6 py-12 text-center">
            <Smartphone className="h-8 w-8 text-[#555555] mx-auto mb-2.5" />
            <p className="text-sm font-semibold text-black">No products in inventory yet</p>
            <p className="text-xs text-[#555555] mt-1">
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
                  className="flex gap-4 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] hover:border-black/30 p-4 transition-colors"
                >
                  <div className="h-24 w-24 shrink-0 rounded-xl overflow-hidden bg-white border border-[#E5E5E5] flex items-center justify-center">
                    {product.image_url || product.image_urls?.[0] ? (
                      <img
                        src={product.image_url || product.image_urls[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-[#A1A1AA]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#1428A0]">
                            {product.brand} • {product.category}
                          </span>
                          <h3 className="font-display text-base font-bold text-black truncate">
                            {product.name}
                          </h3>
                        </div>
                        <span className="font-display text-sm sm:text-base font-bold text-black shrink-0 tabular-nums">
                          {formatPriceINR(getProductPricing(product).sellingPrice)}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-[#555555]">
                        {product.storage && (
                          <span className="rounded-full bg-white border border-[#E5E5E5] px-2.5 py-0.5">
                            {product.storage}
                          </span>
                        )}
                        {product.colour && (
                          <span className="rounded-full bg-white border border-[#E5E5E5] px-2.5 py-0.5">
                            {product.colour}
                          </span>
                        )}
                        {product.condition && (
                          <span className="rounded-full bg-white border border-[#E5E5E5] text-black font-medium px-2.5 py-0.5">
                            {product.condition}
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 border font-medium ${
                            Number(product.stock) > 0
                              ? 'bg-[#EEF2FF] border-[#1428A0]/20 text-[#1428A0]'
                              : 'bg-red-50 border-red-200 text-red-700'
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
                            className="rounded-full bg-white border border-[#E5E5E5] hover:border-black px-3.5 py-1.5 text-xs font-semibold text-black transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            disabled={isDeleting}
                            className="inline-flex items-center gap-1.5 rounded-full bg-red-600 hover:bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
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
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(product)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E5E5] hover:border-black px-3.5 py-1.5 text-xs font-semibold text-black transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-red-200 hover:bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </>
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
