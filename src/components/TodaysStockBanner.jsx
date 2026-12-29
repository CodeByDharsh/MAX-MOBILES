import { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Smartphone,
  Headphones,
  Gamepad2,
  Laptop,
  PackageOpen,
  Clock,
  ShieldCheck,
  AlertCircle,
  X,
  Image as ImageIcon,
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

export default function TodaysStockBanner({
  selectedBrand = null,
  searchQuery = '',
  onClearBrand,
  onClearSearch,
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    setLoading(true);
    setError('');

    supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (!mounted) return;
        if (fetchError) {
          setError(fetchError.message);
        } else {
          setProducts(data || []);
        }
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (selectedBrand) {
        const productBrand = (product.brand || '').trim().toLowerCase();
        if (productBrand !== selectedBrand.toLowerCase()) {
          return false;
        }
      }

      if (normalizedQuery) {
        const haystack = [
          product.name,
          product.brand,
          product.category,
          product.storage,
          product.colour,
          product.condition,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [products, selectedBrand, normalizedQuery]);

  const hasActiveFilter = Boolean(selectedBrand || normalizedQuery);

  return (
    <section
      aria-labelledby="todays-stock-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 space-y-6 sm:space-y-8"
    >
      {/* Large Hero Thumbnail Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/30 bg-[#141414] shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
        {/* Dark-gold gradient showcase background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_80%_75%_at_80%_30%,rgba(212,175,55,0.22)_0%,rgba(166,131,30,0.08)_38%,rgba(13,13,13,0)_75%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(115deg,#0D0D0D_0%,#141414_48%,rgba(212,175,55,0.13)_100%)]"
        />
        <div aria-hidden="true" className="absolute inset-0 max-diagonal-pattern opacity-80" />
        {/* Top metallic sheen hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16 min-h-[290px] sm:min-h-[340px] lg:min-h-[390px]">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37]/12 border border-[#D4AF37]/35 px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#F3DA82]">
              <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>OMR Chennai • Daily Showcase</span>
            </div>

            <h1
              id="todays-stock-heading"
              className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-black uppercase tracking-tight leading-[1.03] gold-gradient-text"
            >
              TODAY&apos;S STOCK
            </h1>

            <p className="font-display text-lg sm:text-xl lg:text-2xl font-bold text-white tracking-wide">
              Fresh Pre-Owned Arrivals — Updated Daily
            </p>

            <p className="text-sm sm:text-base text-[#A1A1AA] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Handpicked second-hand smartphones, gaming consoles, laptops, and audio gear —
              quality checked and priced fairly at MAX MOBILES.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[#171717]/90 border border-white/10 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white">
                <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
                Quality Checked
              </span>
              <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[#171717]/90 border border-white/10 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white">
                <Clock className="h-4 w-4 text-[#D4AF37]" />
                Updated Daily
              </span>
            </div>
          </div>

          {/* Right Dark-Gold Showcase Graphic */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-[320px] sm:max-w-[360px] aspect-square flex items-center justify-center">
              {/* Outer subtle gold halo ring */}
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full border border-[#D4AF37]/20 bg-[radial-gradient(circle,rgba(212,175,55,0.14)_0%,transparent_70%)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-11 rounded-full border border-dashed border-[#D4AF37]/25"
              />

              {/* Center Emblem Card */}
              <div className="relative z-10 h-28 w-28 sm:h-32 sm:w-32 rounded-2xl overflow-hidden bg-[#101010] border border-[#D4AF37]/60 shadow-[0_0_45px_rgba(212,175,55,0.28)]">
                <img
                  src="/maxmobi.jpeg"
                  alt="MAX MOBILES Emblem"
                  className="h-full w-full object-cover scale-105"
                />
              </div>

              {/* Surrounding Category Tiles */}
              <div className="absolute top-3 left-6 sm:left-8 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[#171717]/95 border border-[#D4AF37]/30 text-[#F3DA82] shadow-lg backdrop-blur-sm">
                <Smartphone className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="absolute top-5 right-5 sm:right-6 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[#171717]/95 border border-[#D4AF37]/30 text-[#F3DA82] shadow-lg backdrop-blur-sm">
                <Laptop className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="absolute bottom-5 left-5 sm:left-6 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[#171717]/95 border border-[#D4AF37]/30 text-[#F3DA82] shadow-lg backdrop-blur-sm">
                <Gamepad2 className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="absolute bottom-3 right-6 sm:right-8 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[#171717]/95 border border-[#D4AF37]/30 text-[#F3DA82] shadow-lg backdrop-blur-sm">
                <Headphones className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Products Section */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              Available Mobiles &amp; Gadgets
            </h2>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5">
              {loading
                ? 'Loading latest arrivals...'
                : hasActiveFilter
                  ? `Showing ${filteredProducts.length} of ${products.length} item${products.length === 1 ? '' : 's'}`
                  : `${products.length} pre-owned item${products.length === 1 ? '' : 's'} available`}
            </p>
          </div>

          {hasActiveFilter && (
            <div className="flex flex-wrap items-center gap-2">
              {selectedBrand && (
                <button
                  type="button"
                  onClick={() => onClearBrand?.()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-3 py-1 text-xs font-semibold text-[#F3DA82] hover:bg-[#D4AF37]/25 transition-colors cursor-pointer"
                >
                  Brand: {selectedBrand}
                  <X className="h-3 w-3" />
                </button>
              )}
              {normalizedQuery && (
                <button
                  type="button"
                  onClick={() => onClearSearch?.()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] border border-white/15 px-3 py-1 text-xs font-medium text-white hover:border-[#D4AF37]/50 transition-colors cursor-pointer"
                >
                  Search: &ldquo;{searchQuery.trim()}&rdquo;
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className="rounded-2xl bg-[#171717] border border-white/[0.06] p-3 sm:p-4 animate-pulse"
              >
                <div className="aspect-[4/3] w-full rounded-xl bg-[#222222] mb-3.5" />
                <div className="h-2.5 w-1/3 rounded bg-[#D4AF37]/25 mb-2" />
                <div className="h-4 w-3/4 rounded bg-white/10 mb-3" />
                <div className="h-3 w-1/2 rounded bg-white/[0.06]" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl bg-[#171717] border border-red-500/30 px-6 py-8 text-center"
          >
            <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-2.5" />
            <p className="text-sm font-semibold text-white">Unable to load Today&apos;s Stock</p>
            <p className="text-xs text-[#A1A1AA] mt-1 max-w-md mx-auto">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="rounded-2xl bg-[#171717] border border-dashed border-[#D4AF37]/30 px-6 py-12 sm:py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D0D0D] border border-[#D4AF37]/30 text-[#D4AF37] mb-4">
              <PackageOpen className="h-7 w-7" />
            </div>

            <h3 className="font-display text-lg sm:text-xl font-bold text-white max-w-xl mx-auto">
              {hasActiveFilter
                ? 'No matching devices found'
                : 'No stock uploaded yet — fresh arrivals coming soon'}
            </h3>

            <p className="mt-2 text-sm text-[#A1A1AA] max-w-md mx-auto">
              {hasActiveFilter
                ? 'Try clearing the active brand or search filter to see all available arrivals.'
                : 'Daily pre-owned arrivals, prices, photos, and condition details will appear here automatically once added.'}
            </p>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  onClearBrand?.();
                  onClearSearch?.();
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-full gold-gradient-bg px-5 py-2 text-xs sm:text-sm font-bold text-[#0D0D0D] hover:brightness-110 transition-all cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>
        )}

        {/* Black-and-Gold Product Cards Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product) => {
              const stockCount = Number(product.stock ?? 0);
              const inStock = stockCount > 0;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-[#171717] border border-[#D4AF37]/20 hover:border-[#D4AF37]/65 transition-all duration-200 hover:-translate-y-0.5 shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
                >
                  {/* Image Container */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0D0D0D] border-b border-white/[0.06]">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#52525B]">
                        <ImageIcon className="h-10 w-10" />
                      </div>
                    )}

                    {/* Top Condition / Stock Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      {product.condition && (
                        <span className="rounded-full bg-[#0D0D0D]/85 backdrop-blur-sm border border-[#D4AF37]/45 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F3DA82]">
                          {product.condition}
                        </span>
                      )}
                      <span
                        className={`ml-auto rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm border ${
                          inStock
                            ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                            : 'bg-red-950/80 border-red-500/40 text-red-300'
                        }`}
                      >
                        {inStock ? `${stockCount} in stock` : 'Sold out'}
                      </span>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D4AF37]">
                        {product.brand}
                        {product.category ? ` • ${product.category}` : ''}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-white leading-snug group-hover:text-[#F3DA82] transition-colors">
                        {product.name}
                      </h3>

                      {(product.storage || product.colour) && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {product.storage && (
                            <span className="rounded-md bg-[#0D0D0D] border border-white/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-[#E4E4E7]">
                              {product.storage}
                            </span>
                          )}
                          {product.colour && (
                            <span className="rounded-md bg-[#0D0D0D] border border-white/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-[#A1A1AA]">
                              {product.colour}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-white/[0.06] flex items-end justify-between gap-2">
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                          Price
                        </span>
                        <span className="font-display text-xl font-black gold-gradient-text">
                          {formatPriceINR(product.price)}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#D4AF37]/80">
                        OMR Store
                      </span>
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
