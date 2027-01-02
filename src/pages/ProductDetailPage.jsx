import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Image as ImageIcon,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  ShoppingBag,
  Check,
  Star,
  CreditCard,
  Award,
  BatteryCharging,
  RefreshCw,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import {
  formatPriceINR,
  getProductPricing,
  CONDITION_GRADES,
  resolveConditionGrade,
  isAppleIphone,
} from '../lib/catalog.js';
import { addToCart } from '../hooks/useCart.js';

function extractProductImages(product) {
  if (!product) return [];
  const collected = [];

  const pushUrl = (candidate) => {
    if (typeof candidate === 'string' && candidate.trim()) {
      const trimmed = candidate.trim();
      if (!collected.includes(trimmed)) collected.push(trimmed);
    }
  };

  pushUrl(product.image_url);

  for (const field of ['images', 'image_urls', 'gallery']) {
    const value = product[field];
    if (Array.isArray(value)) {
      value.forEach(pushUrl);
    } else if (typeof value === 'string' && value.trim()) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) parsed.forEach(pushUrl);
      } catch {
        value.split(',').forEach(pushUrl);
      }
    }
  }

  return collected;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const initialProduct =
    location.state?.product && String(location.state.product.id) === String(id)
      ? location.state.product
      : null;

  const [product, setProduct] = useState(initialProduct);
  const [loading, setLoading] = useState(!initialProduct && isSupabaseConfigured);
  const [error, setError] = useState('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    setActiveImageIndex(0);
    setAddedToCart(false);
    if (!supabase || !id) {
      setLoading(false);
      return;
    }

    let mounted = true;
    if (!initialProduct) setLoading(true);
    setError('');

    supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data, error: fetchError }) => {
        if (!mounted) return;
        if (fetchError) {
          if (!initialProduct) {
            setError(fetchError.message || 'Product not found.');
          }
        } else {
          setProduct(data);
        }
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  const images = useMemo(() => extractProductImages(product), [product]);
  const hasMultipleImages = images.length > 1;
  const activeImage = images[activeImageIndex] || images[0] || null;

  const handlePrev = () => {
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 flex items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#1428A0]" />
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="mx-auto max-w-xl px-4 sm:px-6 py-20 text-center">
        <div className="rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-10">
          <AlertCircle className="h-9 w-9 text-[#555555] mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-black">
            Product not found
          </h1>
          <p className="mt-2 text-sm text-[#555555]">
            {error || 'This device may have been sold or removed from stock.'}
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1428A0] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Today&apos;s Stock
          </Link>
        </div>
      </section>
    );
  }

  const stockCount = Number(product.stock ?? 0);
  const inStock = stockCount > 0;
  const { sellingPrice, originalPrice, discountPercent } = getProductPricing(product);
  const activeCondition = resolveConditionGrade(product.condition);
  const hasRating =
    product.rating != null && product.rating !== '' && Number(product.rating) > 0;
  const hasEmi =
    product.emi_monthly != null &&
    product.emi_monthly !== '' &&
    Number(product.emi_monthly) > 0;
  const hasBatteryHealth = Boolean(product.battery_health?.trim());
  const hasCycleCount =
    product.cycle_count != null && product.cycle_count !== '' && Number(product.cycle_count) >= 0;
  const showAppleBatteryStats =
    isAppleIphone(product) && (hasBatteryHealth || hasCycleCount);

  const specs = [
    { label: 'Brand', value: product.brand },
    { label: 'Category', value: product.category },
    { label: 'Device Type', value: product.stock_type || 'Used' },
    { label: 'Storage', value: product.storage },
    { label: 'Colour', value: product.colour },
    { label: 'Condition', value: product.condition || activeCondition.value },
    {
      label: 'Availability',
      value: inStock ? `${stockCount} unit${stockCount === 1 ? '' : 's'} in stock` : 'Sold out',
    },
  ].filter((spec) => spec.value);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb & Back */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#555555]">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-medium text-black hover:text-[#1428A0] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Today&apos;s Stock
        </Link>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
          <Link to="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <span>/</span>
          {product.category && (
            <>
              <span>{product.category}</span>
              <span>/</span>
            </>
          )}
          <span className="text-black font-medium truncate max-w-[180px] sm:max-w-xs">
            {product.name}
          </span>
        </nav>
      </div>

      {/* Two-Column Studio + Cashify Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current == null || !hasMultipleImages) return;
              const diff = touchStartX.current - e.changedTouches[0].clientX;
              if (Math.abs(diff) > 40) {
                if (diff > 0) handleNext();
                else handlePrev();
              }
              touchStartX.current = null;
            }}
            className="relative aspect-square sm:aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] flex items-center justify-center"
          >
            {activeImage ? (
              <img
                src={activeImage}
                alt={`${product.name} — view ${activeImageIndex + 1}`}
                className="h-full w-full object-contain sm:object-cover"
              />
            ) : (
              <ImageIcon className="h-14 w-14 text-[#A1A1AA]" />
            )}

            {hasMultipleImages && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-[#E5E5E5] text-black shadow-sm hover:border-black transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-[#E5E5E5] text-black shadow-sm hover:border-black transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-3 py-1 text-[11px] font-medium text-white">
                  {activeImageIndex + 1} / {images.length}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {hasMultipleImages && (
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
              {images.map((url, idx) => {
                const isActive = idx === activeImageIndex;
                return (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F5F5F7] border transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#1428A0] ring-2 ring-[#1428A0]/25'
                        : 'border-[#E5E5E5] hover:border-black/40 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Cashify-Style Product Info, Condition Tiers, Warranty & Specs */}
        <div className="lg:col-span-6 space-y-6">
          {/* Brand + Badges Row */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && (
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#1428A0]">
                  {product.brand}
                </span>
              )}
              {product.stock_type && (
                <span className="rounded-full bg-[#F5F5F7] border border-[#E5E5E5] px-2.5 py-0.5 text-[11px] font-semibold text-black">
                  {product.stock_type}
                </span>
              )}
              {product.storage && (
                <span className="rounded-full bg-[#F5F5F7] border border-[#E5E5E5] px-2.5 py-0.5 text-[11px] font-semibold text-black">
                  {product.storage}
                </span>
              )}
              {hasRating && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <span>{Number(product.rating).toFixed(1)}</span>
                  <Star className="h-3 w-3 fill-white text-white" />
                  {product.review_count ? (
                    <span className="font-medium text-white/90">
                      | {product.review_count} reviews
                    </span>
                  ) : null}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-black leading-tight">
              {product.name}
            </h1>

            {/* Cashify-Style Pricing */}
            <div className="pt-1 space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display text-3xl sm:text-4xl font-extrabold text-black tabular-nums">
                  {formatPriceINR(sellingPrice)}
                </span>
                {originalPrice && (
                  <span className="text-base sm:text-lg text-[#888888] line-through tabular-nums">
                    {formatPriceINR(originalPrice)}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    -{discountPercent}%
                  </span>
                )}
                <span
                  className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold ${
                    inStock
                      ? 'bg-[#EEF2FF] text-[#1428A0]'
                      : 'bg-[#F5F5F7] text-[#555555]'
                  }`}
                >
                  {inStock ? 'In stock' : 'Sold out'}
                </span>
              </div>

              {hasEmi && (
                <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#1428A0]">
                  <CreditCard className="h-4 w-4 shrink-0" />
                  <span>
                    {formatPriceINR(product.emi_monthly)}/month EMI available
                  </span>
                </p>
              )}
            </div>

            {product.description && (
              <p className="pt-2 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
                {product.description}
              </p>
            )}
          </div>

          {/* Primary Pill CTAs */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => {
                  addToCart(product, 1);
                  setAddedToCart(true);
                  setTimeout(() => setAddedToCart(false), 1800);
                }}
                className={`flex-1 min-w-[155px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white disabled:bg-[#D4D4D8] disabled:cursor-not-allowed transition-colors cursor-pointer ${
                  addedToCart ? 'bg-[#1428A0]' : 'bg-black hover:bg-[#1428A0]'
                }`}
              >
                {addedToCart ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>{inStock ? 'Add to Cart' : 'Out of stock'}</span>
                  </>
                )}
              </button>
              <a
                href={`https://wa.me/917305685950?text=${encodeURIComponent(
                  `Hi MAX MOBILES, I'm interested in ${product.name} (${formatPriceINR(sellingPrice)}). Is it available?`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[155px] inline-flex items-center justify-center rounded-full bg-white border border-[#E5E5E5] hover:border-[#128C7E] hover:text-[#128C7E] px-6 py-3.5 text-sm font-semibold text-black transition-colors"
              >
                Order on WhatsApp
              </a>
            </div>

            {addedToCart && (
              <div
                role="status"
                className="flex items-center justify-between gap-2.5 rounded-2xl bg-[#EEF2FF] border border-[#1428A0]/25 px-4 py-3 text-xs sm:text-sm text-black animate-fade-in"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#1428A0] shrink-0" />
                  <span>
                    <strong>{product.name}</strong> added to your cart.
                  </span>
                </span>
                <Link
                  to="/cart"
                  className="font-semibold text-[#1428A0] hover:underline shrink-0"
                >
                  View Cart →
                </Link>
              </div>
            )}
          </div>

          {/* 3-Tier Condition Card */}
          <div className="rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-black">
                Device Condition
              </h2>
              <span className="rounded-full bg-black px-3 py-0.5 text-[11px] font-semibold text-white">
                {activeCondition.shortLabel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {CONDITION_GRADES.map((grade) => {
                const isSelected = grade.value === activeCondition.value;
                return (
                  <div
                    key={grade.value}
                    className={`rounded-2xl border px-2.5 py-2.5 text-center transition-colors ${
                      isSelected
                        ? 'bg-white border-black ring-1 ring-black text-black'
                        : 'bg-white/60 border-[#E5E5E5] text-[#888888]'
                    }`}
                  >
                    <p className="text-[11px] sm:text-xs font-bold leading-tight">
                      {grade.shortLabel}
                    </p>
                  </div>
                );
              })}
            </div>

            <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#555555]">
              {activeCondition.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Apple / iPhone Battery Stats Pill Row */}
          {showAppleBatteryStats && (
            <div className="flex flex-wrap items-center gap-2.5 rounded-2xl bg-[#F5F5F7] border border-[#E5E5E5] px-4 py-3 text-xs sm:text-sm">
              {hasBatteryHealth && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-black">
                  <BatteryCharging className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Battery Health: {product.battery_health}</span>
                </span>
              )}
              {hasBatteryHealth && hasCycleCount && (
                <span aria-hidden="true" className="text-[#A1A1AA]">
                  •
                </span>
              )}
              {hasCycleCount && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-black tabular-nums">
                  <RefreshCw className="h-3.5 w-3.5 text-[#1428A0] shrink-0" />
                  <span>Cycle Count: {product.cycle_count}</span>
                </span>
              )}
            </div>
          )}

          {/* Warranty Box (hidden or minimal when No Warranty / empty) */}
          {((product.warranty && product.warranty.trim().toLowerCase() !== 'no warranty') ||
            product.extended_warranty) && (
            <div className="rounded-3xl bg-white border border-[#E5E5E5] p-5 flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[#1428A0]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-sm font-bold text-black">
                  {product.warranty}
                </p>
                {product.extended_warranty && (
                  <p className="text-xs text-[#555555]">{product.extended_warranty}</p>
                )}
              </div>
            </div>
          )}

          {/* Trust Micro-Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#F5F5F7] border border-[#E5E5E5] px-4 py-3">
              <ShieldCheck className="h-4 w-4 text-[#1428A0] shrink-0" />
              <span className="text-xs font-medium text-black">Quality inspected</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#F5F5F7] border border-[#E5E5E5] px-4 py-3">
              <MapPin className="h-4 w-4 text-[#1428A0] shrink-0" />
              <span className="text-xs font-medium text-black">OMR Chennai store</span>
            </div>
          </div>

          {/* Full Specifications Table */}
          <div className="rounded-3xl bg-[#F7F7F7] border border-[#E5E5E5] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E5E5]">
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-black">
                Specifications
              </h2>
            </div>
            <dl className="divide-y divide-[#E5E5E5]">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
                >
                  <dt className="text-[#555555]">{spec.label}</dt>
                  <dd className="font-semibold text-black text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
