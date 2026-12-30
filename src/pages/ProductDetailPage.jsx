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
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

function formatPriceINR(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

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
  const [buyNotice, setBuyNotice] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    setActiveImageIndex(0);
    setBuyNotice(false);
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

  const specs = [
    { label: 'Brand', value: product.brand },
    { label: 'Category', value: product.category },
    { label: 'Storage', value: product.storage },
    { label: 'Colour', value: product.colour },
    { label: 'Condition', value: product.condition },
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

      {/* Two-Column Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div
            aria-label="Product image gallery"
            aria-roledescription="carousel"
            onTouchStart={(event) => {
              touchStartX.current = event.changedTouches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              const endX = event.changedTouches[0]?.clientX;
              if (touchStartX.current == null || endX == null) return;
              const swipeDistance = endX - touchStartX.current;
              if (Math.abs(swipeDistance) > 45 && hasMultipleImages) {
                if (swipeDistance < 0) handleNext();
                else handlePrev();
              }
              touchStartX.current = null;
            }}
            className="relative flex aspect-square w-full touch-pan-y items-center justify-center overflow-hidden rounded-3xl border border-[#E5E5E5] bg-[#F5F5F7] sm:aspect-[4/3]"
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

        {/* Right: Product Info & Full Specs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && (
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#1428A0]">
                  {product.brand}
                </span>
              )}
              {product.category && (
                <span className="text-xs text-[#555555]">
                  • {product.category}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-black leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="font-display text-3xl font-bold text-black">
                {formatPriceINR(product.price)}
              </span>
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

            {product.description && (
              <p className="pt-2 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
                {product.description}
              </p>
            )}
          </div>

          {/* Primary Pill CTAs */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => setBuyNotice(true)}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center rounded-full bg-black px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1428A0] disabled:bg-[#D4D4D8] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {inStock ? 'Buy now' : 'Out of stock'}
              </button>
              <a
                href={`https://wa.me/917305685950?text=${encodeURIComponent(
                  `Hi MAX MOBILES, I'm interested in ${product.name} (${formatPriceINR(product.price)}). Is it available?`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[140px] inline-flex items-center justify-center rounded-full bg-white border border-[#E5E5E5] hover:border-[#128C7E] hover:text-[#128C7E] px-6 py-3.5 text-sm font-semibold text-black transition-colors"
              >
                Enquire on WhatsApp
              </a>
            </div>

            {buyNotice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-2xl bg-[#F5F5F7] border border-[#1428A0]/25 px-4 py-3 text-xs sm:text-sm text-black animate-fade-in"
              >
                <CheckCircle2 className="h-4 w-4 text-[#1428A0] shrink-0 mt-0.5" />
                <span>
                  Online checkout is coming soon. Visit <strong>MAX MOBILES, OMR Chennai</strong>{' '}
                  to inspect and purchase <strong>{product.name}</strong>.
                </span>
              </div>
            )}
          </div>

          {/* Trust Micro-Row */}
          <div className="grid grid-cols-2 gap-3 pt-1">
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
