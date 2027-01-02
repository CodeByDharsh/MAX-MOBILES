import { useState, useEffect, useRef, useMemo } from 'react';
import {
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
  FileText,
  Printer,
  Download,
  Search,
  LayoutGrid,
  List,
  Receipt,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import {
  formatPriceINR,
  parsePrice,
  getProductPricing,
  isAppleIphone,
  isProductInStock,
  isPlayStationProduct,
  matchesCategoryFilter,
  CATEGORY_PRESETS,
  getPresetBrandsForCategory,
} from '../lib/catalog.js';

const STORAGE_OPTIONS = ['64GB', '128GB', '256GB', '512GB', '1TB', '2TB', 'N/A'];
const CONDITIONS = [
  'Super (90% - 100%)',
  'Good (50% - 89%)',
  'Fair (< 45%)',
];
const STOCK_TYPES = ['Used', 'Sealed', 'Sealed Cut', 'Demo'];
const STORE_WARRANTY_FIXED = '1 Day Store Checking Warranty';
const BRAND_WARRANTY_OPTIONS = [
  'None',
  'Less than 1 Month',
  '1 Month',
  '2 Months',
  '3 Months',
  '6 Months',
  'Above 6 Months',
  '1 Year Brand Warranty',
];

const REPORT_STATUS_OPTIONS = [
  { id: 'all', label: 'All Stock' },
  { id: 'sold', label: 'Sold Only' },
  { id: 'in_stock', label: 'In Stock Only' },
];

function getTodayIso() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getMonthStartIso() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  return `${yyyy}-${mm}-01`;
}

function isWithinDateRange(dateValue, fromDateStr, toDateStr) {
  if (!dateValue) return false;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;

  if (fromDateStr) {
    const [fy, fm, fd] = fromDateStr.split('-').map(Number);
    const start = new Date(fy, fm - 1, fd, 0, 0, 0, 0);
    if (d < start) return false;
  }
  if (toDateStr) {
    const [ty, tm, td] = toDateStr.split('-').map(Number);
    const end = new Date(ty, tm - 1, td, 23, 59, 59, 999);
    if (d > end) return false;
  }
  return true;
}

function formatDateInputLabel(isoDateStr) {
  if (!isoDateStr) return '—';
  const [y, m, d] = isoDateStr.split('-').map(Number);
  if (!y || !m || !d) return isoDateStr;
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getNextSequentialProductCode(productsList = []) {
  let maxNum = 0;
  for (const item of productsList) {
    const match = String(item?.product_code || '')
      .trim()
      .match(/^MM-(\d+)$/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  return `MM-${maxNum + 1}`;
}

function createInitialForm(nextCode = 'MM-1') {
  return {
    product_code: nextCode,
    imei_number: '',
    name: '',
    brand: 'Apple',
    category: 'Mobiles',
    storage: '128GB',
    colour: '',
    condition: 'Super (90% - 100%)',
    stock_type: 'Used',
    price: '',
    original_price: '',
    store_warranty: STORE_WARRANTY_FIXED,
    brand_warranty: 'None',
    existing_warranty: '',
    battery_health: '',
    cycle_count: '',
    stock: '1',
    in_stock: true,
  };
}

function isSameLocalDay(dateValue, referenceDate) {
  if (!dateValue) return false;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === referenceDate.getFullYear() &&
    d.getMonth() === referenceDate.getMonth() &&
    d.getDate() === referenceDate.getDate()
  );
}

function isSameLocalMonth(dateValue, referenceDate) {
  if (!dateValue) return false;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === referenceDate.getFullYear() &&
    d.getMonth() === referenceDate.getMonth()
  );
}

function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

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

function isAdminIphone(product) {
  const brand = (product?.brand || '').trim().toLowerCase();
  const name = (product?.name || '').trim().toLowerCase();
  return brand.includes('apple') && name.includes('iphone');
}

function isAdminGadgetGaming(product) {
  const cat = (product?.category || '').trim().toLowerCase();
  return (
    isPlayStationProduct(product) ||
    cat.includes('gadget') ||
    cat.includes('tablet') ||
    cat.includes('ipad') ||
    cat.includes('camera')
  );
}

function getAdminGroupKey(product) {
  if (isAdminIphone(product)) return 'iphones';
  if (matchesCategoryFilter(product, 'laptops')) return 'laptops';
  if (matchesCategoryFilter(product, 'airpods')) return 'airpods';
  if (isAdminGadgetGaming(product)) return 'gaming_gadgets';
  if (matchesCategoryFilter(product, 'mobiles')) return 'other_mobiles';
  return 'accessories';
}

const ADMIN_GROUPS = [
  { key: 'iphones', label: '📱 iPhones' },
  { key: 'other_mobiles', label: '📱 Other Mobiles' },
  { key: 'laptops', label: '💻 Laptops' },
  { key: 'airpods', label: '🎧 AirPods' },
  { key: 'gaming_gadgets', label: '🎮 Gadgets & Gaming' },
  { key: 'accessories', label: '⌚ Accessories' },
];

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

  // Admin Console Tab ('stock' | 'reports' | 'ebills')
  const [adminTab, setAdminTab] = useState('stock');
  const [reportFromDate, setReportFromDate] = useState(() => getMonthStartIso());
  const [reportToDate, setReportToDate] = useState(() => getTodayIso());
  const [reportStatus, setReportStatus] = useState('all');
  const [reportSearch, setReportSearch] = useState('');

  // Customer E-Bills (orders table) state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [selectedOrderForPrint, setSelectedOrderForPrint] = useState(null);

  // Form state
  const [form, setForm] = useState(() => createInitialForm());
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
  const [togglingStockId, setTogglingStockId] = useState(null);
  const [adminCategoryTab, setAdminCategoryTab] = useState('all');
  const [adminSearch, setAdminSearch] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState('all');
  const [adminViewMode, setAdminViewMode] = useState('cards');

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
      fetchOrders();
    }
  }, [session]);

  useEffect(() => {
    return () => {
      imagePreviews.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
    };
  }, [imagePreviews]);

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
      const loaded = data || [];
      setProducts(loaded);
      if (!editingProduct) {
        const nextCode = getNextSequentialProductCode(loaded);
        setForm((prev) => ({ ...prev, product_code: nextCode }));
      }
    }
    setProductsLoading(false);
  };

  const fetchOrders = async () => {
    if (!supabase) return;
    setOrdersLoading(true);
    setOrdersError('');

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setOrdersError(error.message);
    } else {
      setOrders(data || []);
    }
    setOrdersLoading(false);
  };

  const handlePrintOrder = (order) => {
    setSelectedOrderForPrint(order);
    setTimeout(() => {
      window.print();
    }, 120);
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
    let parsedBrandWarranty =
      product.brand_warranty && BRAND_WARRANTY_OPTIONS.includes(product.brand_warranty)
        ? product.brand_warranty
        : 'None';
    let parsedExistingWarranty = product.existing_warranty || '';

    if (parsedBrandWarranty === 'None' && rawWarranty) {
      if (rawWarranty.toLowerCase().startsWith('brand warranty - ')) {
        const dur = rawWarranty.slice('brand warranty - '.length).trim();
        if (BRAND_WARRANTY_OPTIONS.includes(dur)) {
          parsedBrandWarranty = dur;
        }
      } else if (BRAND_WARRANTY_OPTIONS.includes(rawWarranty)) {
        parsedBrandWarranty = rawWarranty;
      } else if (
        !parsedExistingWarranty &&
        rawWarranty !== STORE_WARRANTY_FIXED &&
        rawWarranty.toLowerCase() !== 'no warranty'
      ) {
        parsedExistingWarranty = rawWarranty;
      }
    }

    setAdminTab('stock');
    setEditingProduct(product);
    setForm({
      product_code: product.product_code || `MM-${product.id}`,
      imei_number: product.imei_number || '',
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
      store_warranty: product.store_warranty || STORE_WARRANTY_FIXED,
      brand_warranty: parsedBrandWarranty,
      existing_warranty: parsedExistingWarranty,
      battery_health: product.battery_health || '',
      cycle_count: product.cycle_count != null ? String(product.cycle_count) : '',
      stock: product.stock != null ? String(product.stock) : '1',
      in_stock: isProductInStock(product),
      ...(Object.prototype.hasOwnProperty.call(product, 'description')
        ? { description: product.description || '' }
        : {}),
    });
    setExistingImageUrls(collected);
    setRemovedImageUrls([]);
    clearSelectedImages();
    setConfirmDeleteId(null);
    setStatusMessage({ type: '', text: '' });
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setForm(createInitialForm(getNextSequentialProductCode(products)));
    setExistingImageUrls([]);
    setRemovedImageUrls([]);
    clearSelectedImages();
    setStatusMessage({ type: '', text: '' });
  };

  const handleRemoveExistingImage = (url) => {
    setExistingImageUrls((prev) => prev.filter((item) => item !== url));
    setRemovedImageUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  const handleToggleStockStatus = async (product) => {
    if (!supabase) return;
    const currentlyInStock = isProductInStock(product);
    const nextInStock = !currentlyInStock;
    const nowIso = new Date().toISOString();

    setTogglingStockId(product.id);
    setStatusMessage({ type: '', text: '' });

    try {
      const { data: updated, error } = await supabase
        .from('products')
        .update({
          in_stock: nextInStock,
          sold_at: nextInStock ? null : nowIso,
          updated_at: nowIso,
        })
        .eq('id', product.id)
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }

      setProducts((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      if (editingProduct && editingProduct.id === updated.id) {
        setEditingProduct(updated);
        setForm((prev) => ({ ...prev, in_stock: nextInStock }));
      }
      setStatusMessage({
        type: 'success',
        text: nextInStock
          ? `"${updated.name}" marked as In Stock.`
          : `"${updated.name}" marked as Sold (Out of Stock).`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: `Could not update stock status: ${err.message}`,
      });
    } finally {
      setTogglingStockId(null);
    }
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

      const storeWarrantyVal = form.store_warranty.trim() || STORE_WARRANTY_FIXED;
      const brandWarrantyVal =
        form.brand_warranty && form.brand_warranty !== 'None'
          ? form.brand_warranty
          : null;
      const existingWarrantyVal = form.existing_warranty.trim() || null;
      const resolvedWarrantySummary = [
        storeWarrantyVal,
        brandWarrantyVal
          ? brandWarrantyVal.toLowerCase().includes('warranty')
            ? brandWarrantyVal
            : `${brandWarrantyVal} Brand Warranty`
          : null,
        existingWarrantyVal,
      ]
        .filter(Boolean)
        .join(' · ');

      const isAppleDevice = isAppleIphone(form);
      const nowIso = new Date().toISOString();
      const nextInStock = Boolean(form.in_stock);

      const payload = {
        product_code: form.product_code.trim() || getNextSequentialProductCode(products),
        imei_number: form.imei_number.trim() || null,
        name: trimmedName,
        brand: form.brand.trim(),
        category: form.category.trim() || 'Mobiles',
        storage: form.storage && form.storage !== 'N/A' ? form.storage.trim() : form.storage || null,
        colour: form.colour.trim() || null,
        condition: form.condition,
        stock_type: form.stock_type || 'Used',
        price: parsedPrice,
        original_price: parseOptionalNumber(form.original_price),
        store_warranty: storeWarrantyVal,
        brand_warranty: brandWarrantyVal,
        existing_warranty: existingWarrantyVal,
        warranty: resolvedWarrantySummary,
        battery_health: isAppleDevice ? form.battery_health.trim() || null : null,
        cycle_count: isAppleDevice ? parseOptionalInt(form.cycle_count) : null,
        stock: parsedStock,
        in_stock: nextInStock,
        sold_at: nextInStock
          ? null
          : editingProduct?.sold_at || nowIso,
        updated_at: nowIso,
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

        const nextProducts = products.map((item) =>
          item.id === updated.id ? updated : item,
        );
        setProducts(nextProducts);
        setEditingProduct(null);
        setExistingImageUrls([]);
        setRemovedImageUrls([]);
        setForm(createInitialForm(getNextSequentialProductCode(nextProducts)));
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

        const nextProducts = [inserted, ...products];
        setProducts(nextProducts);
        setForm(createInitialForm(getNextSequentialProductCode(nextProducts)));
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

  // Date-Range Report Calculations
  const reportRows = useMemo(() => {
    const query = reportSearch.trim().toLowerCase();

    return products.filter((p) => {
      const inStock = isProductInStock(p);

      if (reportStatus === 'sold' && inStock) return false;
      if (reportStatus === 'in_stock' && !inStock) return false;

      const targetTimestamp =
        reportStatus === 'sold'
          ? p.sold_at || p.updated_at || p.created_at
          : !inStock && p.sold_at
            ? p.sold_at
            : p.updated_at || p.created_at;

      if (!isWithinDateRange(targetTimestamp, reportFromDate, reportToDate)) {
        return false;
      }

      if (query) {
        const haystack = [
          p.product_code,
          p.name,
          p.brand,
          p.imei_number,
          p.category,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [products, reportFromDate, reportToDate, reportStatus, reportSearch]);

  const reportSoldCount = useMemo(
    () => reportRows.filter((p) => !isProductInStock(p)).length,
    [reportRows],
  );
  const reportInStockCount = reportRows.length - reportSoldCount;

  const reportDateRangeLabel = useMemo(() => {
    if (reportFromDate && reportToDate) {
      return `${formatDateInputLabel(reportFromDate)} – ${formatDateInputLabel(reportToDate)}`;
    }
    if (reportFromDate) return `From ${formatDateInputLabel(reportFromDate)}`;
    if (reportToDate) return `Up to ${formatDateInputLabel(reportToDate)}`;
    return 'All Dates';
  }, [reportFromDate, reportToDate]);

  const reportTotalValue = useMemo(() => {
    return reportRows.reduce((sum, item) => sum + getProductPricing(item).sellingPrice, 0);
  }, [reportRows]);

  const adminCategoryTabs = useMemo(() => {
    const matchesTab = (p, tabId) => {
      if (tabId === 'all') return true;
      if (tabId === 'iphones') return isAdminIphone(p);
      if (tabId === 'mobiles') return matchesCategoryFilter(p, 'mobiles');
      if (tabId === 'laptops') return matchesCategoryFilter(p, 'laptops');
      if (tabId === 'airpods') return matchesCategoryFilter(p, 'airpods');
      if (tabId === 'gaming_gadgets') return isAdminGadgetGaming(p);
      if (tabId === 'accessories') {
        return (
          !isAdminGadgetGaming(p) &&
          (matchesCategoryFilter(p, 'watches') || matchesCategoryFilter(p, 'others'))
        );
      }
      if (tabId === 'sold') return !isProductInStock(p);
      return true;
    };

    const defs = [
      { id: 'all', label: 'All' },
      { id: 'iphones', label: 'iPhones' },
      { id: 'mobiles', label: 'Mobiles' },
      { id: 'laptops', label: 'Laptops' },
      { id: 'airpods', label: 'AirPods' },
      { id: 'gaming_gadgets', label: 'Gadgets / Gaming' },
      { id: 'accessories', label: 'Accessories' },
      { id: 'sold', label: 'Sold / Out of Stock' },
    ];

    return defs.map((def) => ({
      ...def,
      count: products.filter((p) => matchesTab(p, def.id)).length,
      matches: (p) => matchesTab(p, def.id),
    }));
  }, [products]);

  const filteredAdminProducts = useMemo(() => {
    const activeTabObj =
      adminCategoryTabs.find((t) => t.id === adminCategoryTab) || adminCategoryTabs[0];
    const query = adminSearch.trim().toLowerCase();

    return products.filter((p) => {
      if (!activeTabObj.matches(p)) return false;

      const inStock = isProductInStock(p);
      if (adminStatusFilter === 'in_stock' && !inStock) return false;
      if (adminStatusFilter === 'sold' && inStock) return false;

      if (query) {
        const haystack = [
          p.name,
          p.brand,
          p.product_code,
          p.imei_number,
          p.category,
          p.storage,
          p.colour,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [products, adminCategoryTabs, adminCategoryTab, adminStatusFilter, adminSearch]);

  const groupedAdminProducts = useMemo(() => {
    return ADMIN_GROUPS.map((group) => ({
      ...group,
      items: filteredAdminProducts.filter((p) => getAdminGroupKey(p) === group.key),
    })).filter((group) => group.items.length > 0);
  }, [filteredAdminProducts]);

  const handleDownloadCsv = () => {
    const headers = [
      'Product ID',
      'Product Name',
      'IMEI / Serial Number',
      'Category',
      'Brand',
      'Price (INR)',
      'Status',
      'Date',
    ];

    const escapeCsv = (val) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const lines = [
      headers.map(escapeCsv).join(','),
      ...reportRows.map((item) => {
        const inStock = isProductInStock(item);
        const dateVal = inStock
          ? item.updated_at || item.created_at
          : item.sold_at || item.updated_at || item.created_at;
        return [
          item.product_code || `MM-${item.id}`,
          item.name,
          item.imei_number || '—',
          item.category || '',
          item.brand || '',
          getProductPricing(item).sellingPrice,
          inStock ? 'In Stock' : 'Sold',
          formatShortDate(dateVal),
        ]
          .map(escapeCsv)
          .join(',');
      }),
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const rangeTag = `${reportFromDate || 'start'}_to_${reportToDate || 'end'}`;
    a.download = `max-mobiles-stock-report-${reportStatus}-${rangeTag}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage({
      type: 'success',
      text: `Downloaded CSV for Stock Report (${reportDateRangeLabel}).`,
    });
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
    <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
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

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-full bg-[#F5F5F7] border border-[#E5E5E5] p-1">
            <button
              type="button"
              onClick={() => setAdminTab('stock')}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                adminTab === 'stock'
                  ? 'bg-black text-white'
                  : 'text-[#555555] hover:text-black'
              }`}
            >
              Stock &amp; Inventory
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('reports')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                adminTab === 'reports'
                  ? 'bg-black text-white'
                  : 'text-[#555555] hover:text-black'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Generate E-Bill / Reports</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminTab('ebills');
                fetchOrders();
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                adminTab === 'ebills'
                  ? 'bg-black text-white'
                  : 'text-[#555555] hover:text-black'
              }`}
            >
              <Receipt className="h-3.5 w-3.5" />
              <span>Customer E-Bills ({orders.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white border border-[#E5E5E5] hover:border-black px-4 py-2 text-xs sm:text-sm font-semibold text-black transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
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

      {/* TAB 2: Generate E-Bill / Stock Reports (Custom Date-Range) */}
      {adminTab === 'reports' ? (
        <div className="space-y-6 animate-fade-in">
          {/* Date-Range Pickers + Status Toggle + Quick Search */}
          <div className="rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div>
                <label
                  htmlFor="report-from-date"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                >
                  From Date
                </label>
                <input
                  id="report-from-date"
                  type="date"
                  value={reportFromDate}
                  max={reportToDate || undefined}
                  onChange={(e) => setReportFromDate(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2 text-xs sm:text-sm text-black focus:outline-none focus:border-[#1428A0]"
                />
              </div>

              <div>
                <label
                  htmlFor="report-to-date"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                >
                  To Date
                </label>
                <input
                  id="report-to-date"
                  type="date"
                  value={reportToDate}
                  min={reportFromDate || undefined}
                  onChange={(e) => setReportToDate(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2 text-xs sm:text-sm text-black focus:outline-none focus:border-[#1428A0]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="report-search"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                >
                  Quick Search
                </label>
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="report-search"
                    type="search"
                    value={reportSearch}
                    onChange={(e) => setReportSearch(e.target.value)}
                    placeholder="Search by Product ID, name, brand, or IMEI..."
                    className="w-full rounded-xl bg-white border border-[#E5E5E5] pl-9 pr-3.5 py-2 text-xs sm:text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div
                role="tablist"
                aria-label="Filter report by stock status"
                className="flex flex-wrap items-center gap-2"
              >
                {REPORT_STATUS_OPTIONS.map((opt) => {
                  const isSelected = reportStatus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setReportStatus(opt.id)}
                      className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-black border-black text-white'
                          : 'bg-white border-[#E5E5E5] text-black hover:border-black'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setReportFromDate(getMonthStartIso());
                  setReportToDate(getTodayIso());
                  setReportStatus('all');
                  setReportSearch('');
                }}
                className="text-xs font-semibold text-[#1428A0] hover:underline cursor-pointer"
              >
                Reset to This Month
              </button>
            </div>
          </div>

          {/* Printable Report Card */}
          <div
            id="admin-stock-report"
            className="rounded-3xl bg-white border border-[#E5E5E5] p-5 sm:p-8 space-y-6 shadow-xs"
          >
            {/* Report Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E5E5]">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl overflow-hidden bg-[#0D0D0D] shrink-0">
                  <img
                    src="/maxmobi.jpeg"
                    alt="MAX MOBILES Logo"
                    className="h-full w-full object-cover scale-105"
                  />
                </div>
                <div>
                  <p className="font-logo text-base font-bold tracking-[0.04em] text-black">
                    MAX MOBILES
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#1428A0]">
                    Stock Report: {reportDateRangeLabel}
                  </p>
                  <p className="text-[11px] text-[#555555]">
                    {REPORT_STATUS_OPTIONS.find((o) => o.id === reportStatus)?.label} • Generated on{' '}
                    {new Date().toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
              </div>

              {/* Action Buttons (hidden in print) */}
              <div className="print:hidden flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full bg-black hover:bg-[#1428A0] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print / Save PDF Report</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F7] border border-[#E5E5E5] hover:border-black px-5 py-2.5 text-xs sm:text-sm font-semibold text-black transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Download CSV</span>
                </button>
              </div>
            </div>

            {/* Summary Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E5E5] p-4 sm:p-5">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#555555]">
                  Total Items
                </span>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-display text-2xl font-extrabold text-black tabular-nums">
                    {reportRows.length}
                  </span>
                  <span className="text-xs font-semibold text-[#555555] tabular-nums">
                    {reportSoldCount} Sold · {reportInStockCount} In Stock
                  </span>
                </div>
              </div>
              <div className="sm:text-right">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#555555]">
                  Total Value
                </span>
                <span className="font-display text-2xl font-extrabold text-black tabular-nums">
                  {formatPriceINR(reportTotalValue)}
                </span>
              </div>
            </div>

            {/* Clean Printable Table */}
            {reportRows.length === 0 ? (
              <div className="rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] py-12 text-center">
                <p className="text-sm font-semibold text-black">
                  No items match Stock Report ({reportDateRangeLabel}).
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] text-[11px] uppercase tracking-wider text-[#555555]">
                      <th className="py-3 pr-3 font-semibold">Product ID</th>
                      <th className="py-3 px-3 font-semibold">Product Name</th>
                      <th className="py-3 px-3 font-semibold">IMEI / Serial</th>
                      <th className="py-3 px-3 font-semibold">Category / Brand / Price</th>
                      <th className="py-3 pl-3 font-semibold text-right">Status &amp; Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F0]">
                    {reportRows.map((item) => {
                      const inStock = isProductInStock(item);
                      const displayDate = inStock
                        ? item.updated_at || item.created_at
                        : item.sold_at || item.updated_at || item.created_at;
                      return (
                        <tr key={item.id} className="hover:bg-[#FAFAFA]">
                          <td className="py-3 pr-3 font-mono text-xs font-semibold text-black whitespace-nowrap">
                            {item.product_code || `MM-${item.id}`}
                          </td>
                          <td className="py-3 px-3 font-semibold text-black">
                            {item.name}
                          </td>
                          <td className="py-3 px-3 font-mono text-xs text-[#555555] whitespace-nowrap">
                            {item.imei_number || '—'}
                          </td>
                          <td className="py-3 px-3 text-[#555555] whitespace-nowrap tabular-nums">
                            {[item.category, item.brand].filter(Boolean).join(' • ')} —{' '}
                            <strong className="text-black">
                              {formatPriceINR(getProductPricing(item).sellingPrice)}
                            </strong>
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase mr-2 ${
                                inStock
                                  ? 'bg-[#EEF2FF] text-[#1428A0]'
                                  : 'bg-red-50 text-red-700 border border-red-200'
                              }`}
                            >
                              {inStock ? 'In Stock' : 'Sold'}
                            </span>
                            <span className="text-xs text-[#555555]">
                              {formatShortDate(displayDate)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : adminTab === 'ebills' ? (
        /* TAB 3: Customer Reserved E-Bills (orders table) */
        <div className="space-y-6">
          <div className="rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-black">
                  Customer Reserved E-Bills ({orders.length})
                </h2>
                <p className="text-xs sm:text-sm text-[#555555] mt-0.5">
                  Every reservation generated on /cart is saved here with Product IDs and customer details.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchOrders}
                disabled={ordersLoading}
                className="rounded-full bg-white border border-[#E5E5E5] hover:border-black px-4 py-2 text-xs font-semibold text-black transition-colors cursor-pointer"
              >
                {ordersLoading ? 'Refreshing...' : 'Refresh E-Bills'}
              </button>
            </div>

            {ordersError && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{ordersError}</span>
              </div>
            )}

            {ordersLoading ? (
              <div className="flex items-center justify-center py-12 text-[#555555]">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Loading customer E-Bills...
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D5D5D5] bg-white p-10 text-center">
                <Receipt className="h-10 w-10 text-[#999999] mx-auto mb-3" />
                <p className="text-sm font-semibold text-black">No customer E-Bills yet</p>
                <p className="text-xs text-[#666666] mt-1">
                  When a customer reserves items from /cart, their E-Bill appears here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const orderItems = Array.isArray(order.items) ? order.items : [];
                  return (
                    <div
                      key={order.id || order.order_id}
                      className="rounded-2xl bg-white border border-[#E5E5E5] p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F0F0F0]">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-black px-2.5 py-0.5 text-xs font-mono font-semibold text-white">
                              {order.order_id}
                            </span>
                            <span className="text-xs text-[#666666]">
                              {order.created_at
                                ? new Date(order.created_at).toLocaleString('en-IN')
                                : '—'}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-black mt-1.5">
                            {order.customer_name || 'Customer'} •{' '}
                            <span className="font-mono text-[#444444]">
                              {order.customer_phone || '—'}
                            </span>
                          </p>
                          {order.customer_notes && (
                            <p className="text-xs text-[#555555] mt-1">
                              {order.customer_notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-[11px] uppercase tracking-wider text-[#666666]">
                              Total
                            </p>
                            <p className="text-lg font-bold text-black tabular-nums">
                              {formatPriceINR(order.total_amount)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handlePrintOrder(order)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-black hover:bg-[#1428A0] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            Print / Save PDF
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-[#EFEFEF] text-[10px] font-semibold uppercase tracking-wider text-[#666666]">
                              <th className="py-2 pr-3">Product ID</th>
                              <th className="py-2 pr-3">Product Name</th>
                              <th className="py-2 pr-3">Qty</th>
                              <th className="py-2 text-right">Price</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F5F5F5]">
                            {orderItems.map((it, idx) => (
                              <tr key={`${order.order_id}-${idx}`}>
                                <td className="py-2 pr-3 font-mono font-semibold text-[#111111]">
                                  {it.product_code || '—'}
                                </td>
                                <td className="py-2 pr-3 font-medium text-black">
                                  {it.name}
                                  {it.storage ? ` (${it.storage})` : ''}
                                </td>
                                <td className="py-2 pr-3 text-[#555555]">
                                  {it.qty || 1}
                                </td>
                                <td className="py-2 text-right font-semibold text-black tabular-nums">
                                  {formatPriceINR(parsePrice(it.price) * (it.qty || 1))}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {selectedOrderForPrint && (
            <div
              id="admin-ebill-print"
              className="hidden print:block rounded-2xl border border-[#E5E5E5] bg-white p-8 text-black"
            >
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4 mb-5">
                <div className="flex items-center gap-3">
                  <img
                    src="/maxmobi.jpeg"
                    alt="MAX MOBILES"
                    className="h-11 w-11 rounded-lg object-cover bg-[#0D0D0D]"
                  />
                  <div>
                    <h3 className="font-logo text-xl font-bold text-black">MAX MOBILES</h3>
                    <p className="text-xs text-[#555555]">
                      399A, OMR Main Road, Chennai – 600096 • +91 73056 85950
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#555555]">
                    Order Reservation E-Bill
                  </p>
                  <p className="text-sm font-mono font-bold text-black mt-0.5">
                    {selectedOrderForPrint.order_id}
                  </p>
                  <p className="text-xs text-[#555555]">
                    {selectedOrderForPrint.created_at
                      ? new Date(selectedOrderForPrint.created_at).toLocaleString('en-IN')
                      : ''}
                  </p>
                </div>
              </div>

              <div className="mb-5 text-xs space-y-1">
                <p>
                  <span className="font-semibold">Customer:</span>{' '}
                  {selectedOrderForPrint.customer_name} ({selectedOrderForPrint.customer_phone})
                </p>
                {selectedOrderForPrint.customer_notes && (
                  <p>
                    <span className="font-semibold">Details:</span>{' '}
                    {selectedOrderForPrint.customer_notes}
                  </p>
                )}
              </div>

              <table className="w-full text-left text-xs border-collapse mb-5">
                <thead>
                  <tr className="border-b border-black text-[10px] uppercase tracking-wider text-[#555555]">
                    <th className="py-2 pr-3">Product ID</th>
                    <th className="py-2 pr-3">Item</th>
                    <th className="py-2 pr-3">Qty</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {(Array.isArray(selectedOrderForPrint.items)
                    ? selectedOrderForPrint.items
                    : []
                  ).map((it, idx) => (
                    <tr key={`print-${idx}`}>
                      <td className="py-2 pr-3 font-mono">{it.product_code || '—'}</td>
                      <td className="py-2 pr-3">
                        {it.name}
                        {it.storage ? ` (${it.storage})` : ''}
                      </td>
                      <td className="py-2 pr-3">{it.qty || 1}</td>
                      <td className="py-2 text-right font-semibold tabular-nums">
                        {formatPriceINR(parsePrice(it.price) * (it.qty || 1))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end border-t border-black pt-3">
                <p className="text-base font-bold tabular-nums">
                  Total: {formatPriceINR(selectedOrderForPrint.total_amount)}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* TAB 1: Stock & Inventory Form + Existing Products List */
        <>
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
                  {editingProduct ? `Edit: ${editingProduct.name}` : '+ Add Stock'}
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
                {/* Store Product ID */}
                <div>
                  <label
                    htmlFor="prod-code"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                  >
                    Store Product ID
                  </label>
                  <input
                    id="prod-code"
                    name="product_code"
                    type="text"
                    value={form.product_code}
                    onChange={handleFieldChange}
                    placeholder="e.g. MM-1001"
                    className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm font-mono text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
                  />
                </div>

                {/* Name */}
                <div>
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

                {/* IMEI / Serial Number (Optional) */}
                <div>
                  <label
                    htmlFor="prod-imei"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                  >
                    IMEI / Serial Number (Optional)
                  </label>
                  <input
                    id="prod-imei"
                    name="imei_number"
                    type="text"
                    value={form.imei_number}
                    onChange={handleFieldChange}
                    placeholder="Optional IMEI or Serial No."
                    className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm font-mono text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
                  />
                </div>

                {/* Category */}
                <div>
                  <label
                    htmlFor="prod-category"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                  >
                    Category *
                  </label>
                  <input
                    id="prod-category"
                    name="category"
                    type="text"
                    required
                    list="category-options"
                    value={form.category}
                    onChange={handleFieldChange}
                    placeholder="Mobiles"
                    className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
                  />
                  <datalist id="category-options">
                    {CATEGORY_PRESETS.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                {/* Brand (category-aware) */}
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
                    {getPresetBrandsForCategory(form.category).map((brand) => (
                      <option key={brand} value={brand} />
                    ))}
                  </datalist>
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

                {/* Warranty (3 Simultaneous Fields) */}
                <div className="sm:col-span-2 lg:col-span-3 rounded-2xl bg-white border border-[#E5E5E5] p-4 space-y-3">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#555555]">
                    Warranty Coverage (All 3 Saved Simultaneously)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label
                        htmlFor="prod-store-warranty"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                      >
                        1. Store Warranty (Fixed)
                      </label>
                      <input
                        id="prod-store-warranty"
                        name="store_warranty"
                        type="text"
                        readOnly
                        value={form.store_warranty}
                        className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E5] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-black cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="prod-brand-warranty"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                      >
                        2. Brand Warranty
                      </label>
                      <select
                        id="prod-brand-warranty"
                        name="brand_warranty"
                        value={form.brand_warranty}
                        onChange={handleFieldChange}
                        className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-[#1428A0]"
                      >
                        {BRAND_WARRANTY_OPTIONS.map((dur) => (
                          <option key={dur} value={dur}>
                            {dur}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="prod-existing-warranty"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                      >
                        3. Existing Warranty (Optional)
                      </label>
                      <input
                        id="prod-existing-warranty"
                        name="existing_warranty"
                        type="text"
                        value={form.existing_warranty}
                        onChange={handleFieldChange}
                        placeholder="e.g., AppleCare+ till Dec 2027 (optional)"
                        className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Stock Count */}
                <div>
                  <label
                    htmlFor="prod-stock"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5"
                  >
                    Stock Qty *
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

                {/* Stock Status Toggle (In Stock / Sold) */}
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#555555] mb-1.5">
                    Availability Status
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, in_stock: true }))}
                      className={`rounded-xl px-3 py-2.5 text-xs font-semibold border transition-colors cursor-pointer ${
                        form.in_stock
                          ? 'bg-black border-black text-white'
                          : 'bg-white border-[#E5E5E5] text-black hover:border-black'
                      }`}
                    >
                      In Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, in_stock: false }))}
                      className={`rounded-xl px-3 py-2.5 text-xs font-semibold border transition-colors cursor-pointer ${
                        !form.in_stock
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'bg-white border-[#E5E5E5] text-red-600 hover:border-red-400'
                      }`}
                    >
                      Mark as Sold
                    </button>
                  </div>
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
                    <code className="text-[#1428A0]">product-images</code>)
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
                      Add Stock
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Existing Products List */}
          <div className="space-y-5">
            {/* Top Header + Quick Search, Status Filter, View Toggle & Refresh */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-black" />
                <h2 className="font-display text-xl font-bold text-black">
                  Existing Products ({products.length})
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Search Input */}
                <div className="relative flex-1 sm:flex-none sm:w-64">
                  <Search className="h-3.5 w-3.5 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder="Search name, brand, ID, IMEI..."
                    aria-label="Search existing products"
                    className="w-full rounded-full bg-[#F5F5F7] border border-[#E5E5E5] pl-9 pr-3.5 py-1.5 text-xs text-black placeholder-[#666666] focus:outline-none focus:border-[#1428A0] focus:bg-white"
                  />
                </div>

                {/* Status Filter */}
                <select
                  value={adminStatusFilter}
                  onChange={(e) => setAdminStatusFilter(e.target.value)}
                  aria-label="Filter by stock status"
                  className="rounded-full bg-[#F5F5F7] border border-[#E5E5E5] px-3.5 py-1.5 text-xs font-semibold text-black focus:outline-none focus:border-[#1428A0] cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="in_stock">In Stock Only</option>
                  <option value="sold">Sold Only</option>
                </select>

                {/* View Toggle: Cards | Compact List */}
                <div className="inline-flex rounded-full bg-[#F5F5F7] border border-[#E5E5E5] p-0.5">
                  <button
                    type="button"
                    onClick={() => setAdminViewMode('cards')}
                    aria-label="Card view"
                    title="Card view"
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      adminViewMode === 'cards'
                        ? 'bg-black text-white'
                        : 'text-[#555555] hover:text-black'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Cards</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminViewMode('list')}
                    aria-label="Compact list view"
                    title="Compact list view"
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      adminViewMode === 'list'
                        ? 'bg-black text-white'
                        : 'text-[#555555] hover:text-black'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Compact</span>
                  </button>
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
            </div>

            {/* Category Tabs with Live Stock Counts */}
            <div
              role="tablist"
              aria-label="Filter existing products by category"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {adminCategoryTabs.map((tab) => {
                const isSelected = adminCategoryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setAdminCategoryTab(tab.id)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                      isSelected
                        ? tab.id === 'sold'
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'bg-black border-black text-white'
                        : 'bg-[#F5F5F7] border-[#E5E5E5] text-black hover:border-black/40'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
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
            ) : filteredAdminProducts.length === 0 ? (
              <div className="rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] px-6 py-10 text-center">
                <p className="text-sm font-semibold text-black">
                  No matching products found in this view.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAdminCategoryTab('all');
                    setAdminSearch('');
                    setAdminStatusFilter('all');
                  }}
                  className="mt-3 inline-flex items-center rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1428A0] transition-colors cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              (() => {
                const renderProductItem = (product) => {
                  const isConfirming = confirmDeleteId === product.id;
                  const isDeleting = deletingId === product.id;
                  const inStock = isProductInStock(product);
                  const isToggling = togglingStockId === product.id;

                  if (adminViewMode === 'list') {
                    return (
                      <article
                        key={product.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] hover:border-black/30 px-3.5 py-2.5 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative h-12 w-12 shrink-0 rounded-xl overflow-hidden bg-white border border-[#E5E5E5] flex items-center justify-center">
                            {product.image_url || product.image_urls?.[0] ? (
                              <img
                                src={product.image_url || product.image_urls[0]}
                                alt={product.name}
                                className={`h-full w-full object-cover ${
                                  !inStock ? 'opacity-60 grayscale-[30%]' : ''
                                }`}
                              />
                            ) : (
                              <ImageIcon className="h-4 w-4 text-[#A1A1AA]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {product.product_code && (
                                <span className="rounded bg-white border border-[#E5E5E5] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1428A0]">
                                  {product.product_code}
                                </span>
                              )}
                              <h4 className="font-display text-sm font-bold text-black truncate">
                                {product.name}
                              </h4>
                            </div>
                            <p className="text-[11px] text-[#555555] truncate">
                              {[product.brand, product.storage, product.imei_number ? `IMEI: ${product.imei_number}` : null]
                                .filter(Boolean)
                                .join(' • ')}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
                          <span className="font-display text-sm font-bold text-black tabular-nums">
                            {formatPriceINR(getProductPricing(product).sellingPrice)}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                              inStock
                                ? 'bg-[#EEF2FF] border-[#1428A0]/20 text-[#1428A0]'
                                : 'bg-red-50 border-red-200 text-red-700'
                            }`}
                          >
                            {inStock ? `In Stock (${product.stock ?? 1})` : 'Sold'}
                          </span>
                          {isConfirming ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={isDeleting}
                                className="rounded-full bg-white border border-[#E5E5E5] px-2.5 py-1 text-[11px] font-semibold text-black cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product)}
                                disabled={isDeleting}
                                className="rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                              >
                                Confirm
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isToggling}
                                onClick={() => handleToggleStockStatus(product)}
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                  inStock
                                    ? 'bg-white border-amber-300 text-amber-800 hover:bg-amber-50'
                                    : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                                }`}
                              >
                                {inStock ? 'Sold' : 'In Stock'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartEdit(product)}
                                className="rounded-full bg-white border border-[#E5E5E5] hover:border-black px-2.5 py-1 text-[11px] font-semibold text-black cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                className="rounded-full bg-white border border-red-200 hover:bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600 cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={product.id}
                      className="flex gap-4 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] hover:border-black/30 p-4 transition-colors"
                    >
                      <div className="relative h-24 w-24 shrink-0 rounded-xl overflow-hidden bg-white border border-[#E5E5E5] flex items-center justify-center">
                        {product.image_url || product.image_urls?.[0] ? (
                          <img
                            src={product.image_url || product.image_urls[0]}
                            alt={product.name}
                            className={`h-full w-full object-cover ${
                              !inStock ? 'opacity-60 grayscale-[30%]' : ''
                            }`}
                          />
                        ) : (
                          <ImageIcon className="h-6 w-6 text-[#A1A1AA]" />
                        )}
                        {!inStock && (
                          <span className="absolute inset-x-1 bottom-1 rounded bg-red-600 py-0.5 text-center text-[8px] font-bold uppercase text-white">
                            Sold
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#1428A0]">
                                {product.product_code ? `${product.product_code} • ` : ''}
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
                            {product.imei_number && (
                              <span className="rounded-full bg-white border border-[#E5E5E5] px-2.5 py-0.5 font-mono">
                                IMEI: {product.imei_number}
                              </span>
                            )}
                            <span
                              className={`rounded-full px-2.5 py-0.5 border font-medium ${
                                inStock
                                  ? 'bg-[#EEF2FF] border-[#1428A0]/20 text-[#1428A0]'
                                  : 'bg-red-50 border-red-200 text-red-700'
                              }`}
                            >
                              {inStock ? `In Stock (${product.stock ?? 1})` : 'Sold / Out of Stock'}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                          {isConfirming ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={isDeleting}
                                className="rounded-full bg-white border border-[#E5E5E5] hover:border-black px-3 py-1.5 text-xs font-semibold text-black transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product)}
                                disabled={isDeleting}
                                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 hover:bg-red-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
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
                                disabled={isToggling}
                                onClick={() => handleToggleStockStatus(product)}
                                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                                  inStock
                                    ? 'bg-white border-amber-300 text-amber-800 hover:bg-amber-50'
                                    : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                                }`}
                              >
                                {isToggling ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : null}
                                <span>{inStock ? 'Mark as Sold' : 'Mark In Stock'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartEdit(product)}
                                className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E5E5E5] hover:border-black px-3 py-1.5 text-xs font-semibold text-black transition-colors cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                className="inline-flex items-center gap-1 rounded-full bg-white border border-red-200 hover:bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors cursor-pointer"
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
                };

                if (adminCategoryTab === 'all') {
                  return (
                    <div className="space-y-8">
                      {groupedAdminProducts.map((group) => (
                        <div key={group.key} className="space-y-3">
                          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-2">
                            <h3 className="font-display text-base sm:text-lg font-bold text-black">
                              {group.label}{' '}
                              <span className="text-sm font-semibold text-[#555555]">
                                ({group.items.length})
                              </span>
                            </h3>
                          </div>
                          <div
                            className={
                              adminViewMode === 'list'
                                ? 'space-y-2'
                                : 'grid grid-cols-1 md:grid-cols-2 gap-4'
                            }
                          >
                            {group.items.map(renderProductItem)}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                }

                return (
                  <div
                    className={
                      adminViewMode === 'list'
                        ? 'space-y-2'
                        : 'grid grid-cols-1 md:grid-cols-2 gap-4'
                    }
                  >
                    {filteredAdminProducts.map(renderProductItem)}
                  </div>
                );
              })()
            )}
          </div>
        </>
      )}
    </section>
  );
}
